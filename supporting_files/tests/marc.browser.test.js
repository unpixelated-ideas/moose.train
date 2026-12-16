const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const [i,lang] of ['en','es','ko','fr','ga','jje','zh'].entries()){
   const page=await browser.newPage({viewport:{width:[1440,390,320,768,1024,375,1280][i],height:880},colorScheme:i%2?'dark':'light'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://**/*',route=>route.abort());
   await page.goto(base+'/?lang='+lang);
   const result=await page.evaluate(async()=>{
    await ensureScheduleLoaded();
    const marc=trips.filter(t=>t.agency==='MARC');
    const ids=[...new Set(marc.flatMap(t=>t.stops.map(s=>s.id)))];
    const bad=ids.filter(id=>{
     const s=stations.find(x=>x.id===id);
     return !s || findStation(stationPickerLabel(s))?.id!==id || !stationMatchesQuery(s,localizedStationName(s.name)||s.name);
    });
    els.origin.value='Odenton';els.destination.value='Washington Union Station';
    els.date.value='2026-12-18';els.time.value='5:00 AM';
    await renderSearch({requireSchedule:true});
    const routes=(a,b,day=18)=>findRoutes(a,b,0,'leave',dateFromIso('2026-12-'+day));
    const missing=[['MARC_11944','WAS'],['MARC_11976','WAS'],['MARC_12006','WAS'],['MARC_11943','MARC_12006'],['MRB','WAS']].filter(([a,b])=>!routes(a,b).some(r=>r.legs.length===1&&r.legs[0].trip.agency==='MARC'));
    const mixed=routes('MARC_11985','PHL').some(r=>r.legs.map(l=>l.trip.agency).join()==='MARC,Amtrak');
    return {ids,bad,missing,mixed,results:document.querySelectorAll('.result').length,lang:currentLanguage,
     counts:[18,19,20,24,25,31].map(d=>marc.filter(t=>serviceApplies(t,new Date(2026,11,d))).length),
     width:document.documentElement.scrollWidth<=innerWidth};
   });
   const {ids,...stats}=result;
   console.log(lang,stats);
   assert.equal(ids.length,42);
   assert.deepEqual(stats.bad,[]);assert.deepEqual(stats.missing,[]);
   assert(stats.width&&stats.mixed&&stats.results&&stats.lang===lang);
   assert.deepEqual(stats.counts,[97,18,12,43,0,43]);
   await page.goto(base+'/moose.train-departure-board.html?station=washington-union-station&lang='+lang);
   await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
   const board=await page.evaluate(ids=>{
    const options=stationOptions();
    const ok=ids.every(id=>options.filter(x=>x.id===id).length===1);
    const rows=d=>upcoming(stationTrips,new Date(2026,11,d));
    const agencies=[...new Set(rows(18).map(r=>r.trip.agency))].sort();
    const lines=d=>[...new Set(rows(d).filter(r=>r.trip.agency==='MARC').map(r=>r.trip.service))].sort();
    const checks=[ok,agencies,lines(18),lines(19),lines(24),lines(25),document.documentElement.scrollWidth<=innerWidth];
    selectStation(options.find(x=>x.id==='MARC_11985'));
    return [...checks,rows(18).length>0,rows(25).length===0];
   },ids);
   const all=['Brunswick Line','Camden Line','Penn Line'];
   assert.deepEqual(board,[true,['Amtrak','MARC','VRE'],all,['Penn Line'],all,[],true,true,true]);
   await page.reload();await page.waitForFunction(()=>boardUrlReady&&selectedStation.id==='MARC_11985');
   assert.equal(await page.evaluate(()=>preferences.language),lang);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
