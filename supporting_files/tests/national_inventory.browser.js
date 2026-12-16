const { chromium } = require('playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
 for(const lang of ['en','ko','zh','es','ga','jje','fr']){
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.route('https://**/*',r=>r.abort());
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/?lang='+lang);
  const result=await page.evaluate(async()=>{
    await ensureScheduleLoaded();
    const ids=[...new Set(trips.flatMap(t=>t.stops.map(s=>s.id)))].sort();
    const bad=[],missing=[],labels=[];
    const weekend = new Date(2026,11,19);
    for (const [id,time] of [['NHV',553],['STS',555]]) {
      if(!findRoutes(id,'NLC',540,'leave',weekend).some(r=>r.departure===time&&r.legs[0].trip.train==='3604'))
        bad.push([id,'Shore Line East 3604']);
    }
    for(const s of stations){
      const label=stationPickerLabel(s);
      if(!ids.includes(s.id))continue;
      if(['ko','jje','zh'].includes(currentLanguage)&&!localizedStationName(s.name))missing.push(s.name);
      const found=findStation(label)?.id;
      if(found!==s.id)bad.push([s.id,label,found]);
      labels.push(s.id);
    }
    return {ids,lang:currentLanguage,bad,missing,absent:ids.filter(id=>!labels.includes(id)),extra:stations.filter(s=>!ids.includes(s.id)).map(s=>s.id)};
  });
  await page.goto(base+'/moose.train-departure-board.html?station=fort-lauderdale-brightline&lang='+lang);
  await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
  const board=await page.evaluate(ids=>{
   const opts=stationOptions(),keys=new Set(opts.map(s=>s.id));
   for (const [id,time] of [['NHV',553],['STS',555]]) {
     selectStation(opts.find(s=>s.id===id));
     if(!upcoming(stationTrips,new Date(2026,11,19,9)).some(r=>r.localTime===time&&r.trip.train==='3604'))
       throw Error('Shore Line East board time at '+id);
   }
   const missing=opts.filter(s=>localizedStationNamesEnabled()&&stationName(s.name)===s.name).map(s=>s.name);
   return {lang:preferences.language,count:opts.length,absent:ids.filter(id=>!keys.has(id)),unique:new Set(opts.map(s=>stationUrlSlug(s,opts))).size,missing};
  },result.ids);
  const n=result.ids.length;
  delete result.ids;
  console.log(JSON.stringify({n,result,board,errors}));
  if(errors.length||result.lang!==lang||board.lang!==lang||result.bad.length||result.absent.length||board.absent.length||board.count!==n||board.unique!==n||result.missing.length||board.missing.length)process.exitCode=1;
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
