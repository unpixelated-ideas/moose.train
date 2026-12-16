const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { gunzipSync } = require('node:zlib');
const html = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8');
const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>')).replace('    init();', '');
const context = vm.createContext({ document: { getElementById: () => ({}), querySelector() {} }, window: {}, console, Date });
vm.runInContext(script, context);
const run = code => vm.runInContext(code, context);
run('currentLanguage = "ko"');
const stations = run('stationIndex.map(station => station.name)');
for (const name of stations) {
  const label = run(`displayStationName(${JSON.stringify(name)})`);
  assert.match(label, /[가-힣]/, `${name} needs a Korean transliteration`);
  assert(label.startsWith(`${name} (`), `${name} retains its English name`);
}
for (const language of ['en', 'es']) {
  run(`currentLanguage = ${JSON.stringify(language)}`);
  for (const name of stations) {
    assert.equal(run(`displayStationName(${JSON.stringify(name)})`), name);
  }
}
console.log(`Verified Korean labels and English/Spanish names for all ${stations.length} stations.`);

const chineseLocale = fs.readFileSync(path.resolve(__dirname, '../assets/locales/zh.js'), 'utf8');
run(chineseLocale);
run('currentLanguage = "zh"; stations = initialStations()');
const schedule = JSON.parse(gunzipSync(fs.readFileSync(path.resolve(__dirname, '../assets/schedule/search.json.gz'))));
const nameIndex = schedule.metadataFields.indexOf('station_name');
const scheduleNames = new Set(schedule.metadata.map(row => schedule.strings[row[nameIndex][0]]));
for (const name of scheduleNames) {
  const label = run(`displayStationName(${JSON.stringify(name)})`);
  assert(label.startsWith(`${name} (`), `${name} retains its English name`);
  assert.match(label.slice(name.length), /\p{Script=Han}/u, `${name} needs a Chinese label`);
}
assert.equal(run('findStation("纽黑文", { fuzzy: false }).id'), 'NHV');
assert.equal(run('findStation("New Haven (纽黑文)", { fuzzy: false }).id'), 'NHV');
assert.equal(run('findStation("百老汇 (NJ Transit)", { fuzzy: false }).id'), 'NJT_25');
assert.equal(run('findStation("百老汇 (LIRR)", { fuzzy: false }).id'), 'LIRR_11');
assert.equal(run('findStation("百老汇", { fuzzy: false })'), null);
assert.equal(run('displayStationName("Grand Central Madison — LIRR")'), 'Grand Central Madison (大中央麦迪逊站) — LIRR');
assert.equal(run('compactStationName("New Haven")'), '纽黑文');
console.log(`Verified Simplified Chinese aliases and bilingual labels for all ${scheduleNames.size} scheduled station names.`);

// An older cached locale script still has the UI strings but lacks station names.
run('delete MooseChinese.stationNames');
assert.equal(run('stations.filter(station => stationMatchesQuery(station, "")).length'), run('stations.length'));
assert.equal(run('displayStationName("New Haven Union Station")'), 'New Haven Union Station');
assert.equal(run('findStation("New Haven", { fuzzy: false }).id'), 'NHV');
