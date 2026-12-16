// Lossless transport for the browser. Each repeated stopping pattern, timetable
// and service calendar is stored once. The builder compares every decoded field.
function dictionary() {
  const ids = new Map(), rows = [];
  function add(row) {
    const key = JSON.stringify(row);
    if (!ids.has(key)) {
      ids.set(key, rows.length);
      rows.push(row);
    }
    return ids.get(key);
  }
  return {rows,add};
}

function packSchedule({trips,metadata}, version) {
  const places=dictionary(), patterns=dictionary(), clocks=dictionary();
  const calendars=dictionary(), services=dictionary(), notes=dictionary();
  const columns=Array.from({length:9},()=>[]);
  for (const t of trips) {
    const stops=[], times=[];
    let previous=0;
    for (const s of t.stops) {
      stops.push(places.add([s.id,s.name,s.sequence,s.pickupType,s.dropOffType]));
      times.push(s.arrival===null?null:s.arrival-previous,
                 s.departure===null?null:s.departure-(s.arrival??previous));
      previous=s.departure??s.arrival??previous;
    }
    const prefix=[t.agency,t.service,t.route,t.train,t.direction,t.serviceDays,t.serviceDates,
                  t.serviceStartDate,t.serviceEndDate,t.sourcePdf,''].join('|');
    const suffix=t.key.startsWith(prefix)?t.key.slice(prefix.length):null;
    const key=suffix===null?t.key:suffix===t.staticTripId+'|run:0'?1:suffix==='|run:0'?0:suffix;
    const note=t.rawNotes.replace(/gtfs_trip_id=[^;]*/g,'gtfs_trip_id=\u0001')
                         .replace(/gtfs_service_id=[^;]*/g,'gtfs_service_id=\u0002');
    const row=[
      services.add([t.agency,t.service,t.route,t.direction,t.sourcePdf,t.staticRouteId,t.staticDirectionId,t.farePeakStatus]),
      t.train,calendars.add([t.serviceDays,t.serviceDates,t.serviceStartDate,t.serviceEndDate]),
      t.staticTripId,t.staticServiceId,patterns.add(stops),clocks.add(times),
      notes.add(note),suffix===null?[key]:key
    ];
    row.forEach((v,i)=>columns[i].push(v));
  }
  return {version:2,revision:version,places:places.rows,patterns:patterns.rows,clocks:clocks.rows,
          services:services.rows,calendars:calendars.rows,notes:notes.rows,columns,metadata};
}

// Copied into both HTML files by the schedule builder for standalone use.
function unpackSchedule(data) {
  const {places,patterns,clocks,services,calendars,notes,columns,metadata}=data;
  const [lines,numbers,dates,ids,serviceIds,paths,times,info,keys]=columns;
  if (!lines.length || columns.length!==9 || columns.some(c=>c.length!==lines.length) ||
      !Array.isArray(metadata)) throw Error('Invalid compact timetable');
  const stopLists=new Map();
  const trips=lines.map((line,i)=>{
    const [agency,service,route,direction,sourcePdf,staticRouteId,staticDirectionId,farePeakStatus]=services[line];
    const [serviceDays,serviceDates,serviceStartDate,serviceEndDate]=calendars[dates[i]];
    const train=numbers[i],staticTripId=ids[i],staticServiceId=serviceIds[i],suffix=keys[i];
    const key=Array.isArray(suffix)?suffix[0]:[agency,service,route,train,direction,serviceDays,serviceDates,
      serviceStartDate,serviceEndDate,sourcePdf,suffix===1?staticTripId+'|run:0':suffix===0?'|run:0':suffix].join('|');
    const rawNotes=notes[info[i]].replace('\u0001',()=>staticTripId).replace('\u0002',()=>staticServiceId);
    const token=paths[i]*clocks.length+times[i];
    let stops=stopLists.get(token);
    if(!stops){
      let previous=0;
      const ticks=clocks[times[i]];
      stops=patterns[paths[i]].map((p,index)=>{
        const [id,name,sequence,pickupType,dropOffType]=places[p];
        const a=ticks[index*2],d=ticks[index*2+1];
        const arrival=a===null?null:previous+a,departure=d===null?null:(arrival??previous)+d;
        previous=departure??arrival??previous;
        return {index,id,name,arrival,departure,sequence,pickupType,dropOffType};
      });
      stopLists.set(token,stops);
    }
    return {key,agency,service,route,train,direction,serviceDays,serviceDates,serviceStartDate,
      serviceEndDate,rawNotes,farePeakStatus,staticTripId,staticServiceId,staticRouteId,staticDirectionId,sourcePdf,stops};
  });
  return {trips,metadata};
}
module.exports={packSchedule,unpackSchedule};
