// Run after updating the CSV or trip preparation logic: node supporting_files/scripts/build_search_schedule.js
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const {packSchedule,unpackSchedule} = require('./pack_schedule');
const root = path.resolve(__dirname, '../..');
const htmlPath = path.join(root, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const duplicateRailroads = JSON.parse(fs.readFileSync(
  path.join(root, 'supporting_files/reference/duplicate_station_railroads.json'), 'utf8',
));
function updateStationQualifiers(page) {
  const declaration = /const duplicateStationRailroads = \{[^}]*\};/;
  if (!declaration.test(page)) throw new Error('Missing embedded station qualifier declaration');
  const decoder = /\/\/ BEGIN compact decoder[\s\S]*?\/\/ END compact decoder/;
  if (!decoder.test(page)) throw Error('Missing compact decoder');
  return page.replace(decoder, () => '// BEGIN compact decoder\n'+unpackSchedule.toString()+'\n// END compact decoder').replace(declaration, `const duplicateStationRailroads = ${JSON.stringify(duplicateRailroads)};`);
}
const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>')).replace('    init();', '');
const context = vm.createContext({ document: { getElementById: () => ({}), querySelector() {} }, window: {}, console });
vm.runInContext(script, context);
const compressedCsv = path.join(root, 'moose_train_schedule.csv.gz');
const csv = fs.existsSync(compressedCsv)
  ? zlib.gunzipSync(fs.readFileSync(compressedCsv)).toString('utf8')
  : fs.readFileSync(path.join(root, 'moose_train_schedule.csv'), 'utf8');
context.csv = csv;
const started = performance.now();
const prepared = vm.runInContext(`(() => {
  const builder = createTripBuilder();
  const metadata = new Map();
  const parser = createCsvParser(row => {
    builder.addRow(row);
    const key = [row.station_id, row.source_pdf, row.service_name, row.timetable_effective_date].join('|');
    if (!metadata.has(key)) metadata.set(key, {
      station_id: row.station_id, station_name: row.station_name,
      source_pdf: row.source_pdf, source_original_filename: row.source_original_filename,
      service_name: row.service_name, timetable_effective_date: row.timetable_effective_date,
    });
  });
  parser.push(csv);
  parser.finish();
  return { trips: builder.finish(), metadata: Array.from(metadata.values()) };
})()`, context);
const strings = [];
const stringIds = new Map();
function encode(value) {
  if (typeof value !== 'string') return value;
  if (!stringIds.has(value)) { stringIds.set(value, strings.length); strings.push(value); }
  return [stringIds.get(value)];
}
const tripFields = Object.keys(prepared.trips[0]).filter(key => key !== 'stops');
const stopFields = Object.keys(prepared.trips[0].stops[0]);
const metadataFields = Object.keys(prepared.metadata[0]);
const row = (item, fields) => fields.map(key => encode(item[key]));
const payload = {
  version: 1, strings, tripFields, stopFields, metadataFields,
  trips: prepared.trips.map(trip => [...row(trip, tripFields), trip.stops.map(stop => row(stop, stopFields))]),
  metadata: prepared.metadata.map(item => row(item, metadataFields)),
};
const json = Buffer.from(JSON.stringify(payload));
const compressed = zlib.gzipSync(json, { level: 9 });
const version = crypto.createHash('sha256').update(json).digest('hex').slice(0, 16);
const mobile = packSchedule(prepared, version);
const mobileJson = Buffer.from(JSON.stringify(mobile));
const mobileGzip = zlib.gzipSync(mobileJson, {level:9});
const restored = unpackSchedule(JSON.parse(mobileJson));
if (JSON.stringify(restored)!==JSON.stringify(prepared)) throw Error('Compact schedule round-trip mismatch');
// Keep pre-load suggestions consistent with the current Amtrak archive.
const seasonalDowneaster = prepared.metadata.some(row => row.station_id === 'ORB')
  ? [{id:'ORB',name:'Old Orchard Beach'}] : [];
const stanford = prepared.metadata.some(row => row.station_id === 'CAL_STANFORD')
  ? [{id:'CAL_STANFORD',name:'Stanford Stadium'}] : [];
const updatedHtml = updateStationQualifiers(html)
  .replace(/\.\.\.\[.*\], \/\/ Stanford event stops/, `...${JSON.stringify(stanford)}, // Stanford event stops`)
  .replace(/\.\.\.\[.*\], \/\/ Seasonal Downeaster stops/, `...${JSON.stringify(seasonalDowneaster)}, // Seasonal Downeaster stops`)
  .replace(/const SEARCH_SCHEDULE_VERSION = "[^"]*";/, `const SEARCH_SCHEDULE_VERSION = "${version}";`);
const outputs = [
  [htmlPath, Buffer.from(updatedHtml)],
  [path.join(root, 'supporting_files/assets/schedule/compact/search.json.gz'), mobileGzip],
  [path.join(root, 'supporting_files/assets/schedule/version.txt'), Buffer.from(version)],
  [path.join(root, 'supporting_files/assets/schedule/search.json'), json],
  [path.join(root, 'supporting_files/assets/schedule/search.json.gz'), compressed],
];
// Keep the standalone station page usable when opened directly from disk.
const boardPath = path.join(root, 'moose.train-departure-board.html');
function normalizeEmbeddedSchedule(contents) {
  return contents.toString('utf8').replace(
    /(<script id="all-stations-schedule" type="application\/octet-stream">)([\s\S]*?)(<\/script>)/,
    (_match, open, encoded, close) => open + zlib.gunzipSync(Buffer.from(encoded.trim(), 'base64')).toString('base64') + close,
  );
}
if (fs.existsSync(boardPath)) {
  const stationTrips = prepared.trips.filter(trip => trip.stops.some(stop => stop.id === 'OSB'));
  const embedded = JSON.stringify(packSchedule({trips:stationTrips,metadata:[]},version)).replace(/</g, '\\u003c');
  const board = updateStationQualifiers(fs.readFileSync(boardPath, 'utf8'))
    .replace(/const EMBEDDED_VERSION='[a-f0-9]+';/, `const EMBEDDED_VERSION='${version}';`)
    .replace(
    /(<script id="station-schedule" type="application\/json">)[\s\S]*?(<\/script>)/,
    (_match, open, close) => open + embedded + close,
  );
  const completeBoard = board.replace(
    /(<script id="all-stations-schedule" type="application\/octet-stream">)[\s\S]*?(<\/script>)/,
    (_match, open, close) => open + mobileGzip.toString('base64') + close,
  );
  outputs.push([boardPath, Buffer.from(completeBoard)]);
}
// Check the browser decoder against the exact CSV-derived trips, including all stop times and keys.
context.payload = payload;
const decoded = vm.runInContext('decodeSearchSchedule(payload)', context);
if (JSON.stringify(decoded) !== JSON.stringify(prepared)) throw new Error('Schedule round-trip mismatch');
for (const [file, contents] of outputs) {
  if (process.argv.includes('--check')) {
    const existing = fs.existsSync(file) ? fs.readFileSync(file) : null;
    // gzip byte streams can differ across zlib versions; their content must match.
    const matches = existing && (file.endsWith('.gz')
      ? zlib.gunzipSync(existing).equals(zlib.gunzipSync(contents))
      : file === boardPath
        ? normalizeEmbeddedSchedule(existing) === normalizeEmbeddedSchedule(contents)
        : existing.equals(contents));
    if (!matches) {
      throw new Error(`Stale schedule output: ${path.relative(root, file)}. Run the schedule builder.`);
    }
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, contents);
  }
}
console.log(JSON.stringify({ trips: prepared.trips.length, csvBytes: Buffer.byteLength(csv), jsonBytes: json.length, gzipBytes: compressed.length, compactBytes: mobileGzip.length, preparationMs: Math.round(performance.now() - started), version }));
