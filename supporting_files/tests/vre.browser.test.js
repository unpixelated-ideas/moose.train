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
    const vre=trips.filter(t=>t.agency==='VRE');
    const ids=[...new Set(vre.flatMap(t=>t.stops.map(s=>s.id)))];
    const bad=ids.filter(id=>{
     const s=stations.find(x=>x.id===id);
     return !s || findStation(stationPickerLabel(s))?.id!==id || !stationMatchesQuery(s,localizedStationName(s.name)||s.name);
    });
    els.origin.value='Spotsylvania';els.destination.value='Washington Union Station';
    els.date.value='2026-12-18';els.time.value='4:30 AM';
    await renderSearch({requireSchedule:true});
    const routes=(a,b,day=18)=>findRoutes(a,b,0,'leave',dateFromIso('2026-12-'+day));
    const missing=[['VRE_SPOT','WAS'],['VRE_BROAD','WAS'],['VRE_LORTON','ALX'],['MSS','VRE_CRYSTAL'],['VRE_LENFANT','FBG']].filter(([a,b])=>!routes(a,b).some(r=>r.legs.length===1&&r.legs[0].trip.agency==='VRE'));
    const mixed=routes('VRE_BROAD','BAL').some(r=>r.legs.map(l=>l.trip.agency).join()==='VRE,Amtrak');
    const january=vre.filter(t=>serviceApplies(t,new Date(2027,0,4)));
    const train335=january.find(t=>t.train==='335');
    const verified=january.length===26&&train335.stops[0].id==='ALX'&&train335.stops[0].departure===1128&&
      !january.some(t=>['314','315','321','334','336','337'].includes(t.train))&&
      stations.some(s=>s.id==='LOR')&&findStation("L'Enfant Plaza")?.id==='VRE_LENFANT';
    return {ids,verified,bad,missing,mixed,results:document.querySelectorAll('.result').length,lang:currentLanguage,
     counts:[18,19,20,24,25,28,31].map(d=>vre.filter(t=>serviceApplies(t,new Date(2026,11,d))).length),
     width:document.documentElement.scrollWidth<=innerWidth};
   });
   const {ids,...stats}=result;
   console.log(lang,stats);
   assert.equal(ids.length,19);
   assert.deepEqual(stats.bad,[]);assert.deepEqual(stats.missing,[]);
   assert(stats.verified&&stats.width&&stats.mixed&&stats.results&&stats.lang===lang);
   assert.deepEqual(stats.counts,[32,0,0,0,0,16,16]);
   await page.goto(base+'/moose.train-departure-board.html?station=washington-union-station&lang='+lang);
   await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
   const board=await page.evaluate(ids=>{
    const options=stationOptions();
    const ok=ids.every(id=>options.filter(x=>x.id===id).length===1);
    const rows=d=>upcoming(stationTrips,new Date(2026,11,d));
    const agencies=[...new Set(rows(18).map(r=>r.trip.agency))].sort();
    const lines=d=>[...new Set(rows(d).filter(r=>r.trip.agency==='VRE').map(r=>r.trip.service))].sort();
    const checks=[ok,agencies,lines(18),lines(19),lines(28),lines(25),document.documentElement.scrollWidth<=innerWidth];
    selectStation(options.find(x=>x.id==='VRE_LORTON'));
    const januaryBoard=upcoming(stationTrips,new Date(2027,0,4));
    return [...checks,rows(18).length>0&&rows(18).every(r=>r.trip.agency==='VRE'),rows(25).length===0,
     januaryBoard.some(r=>r.trip.train==='312'&&r.stop.departure===505)&&!januaryBoard.some(r=>r.trip.train==='314')];
   },ids);
   const all=['Fredericksburg Line','Manassas Line'];
   assert.deepEqual(board,[true,['Amtrak','MARC','VRE'],all,[],all,[],true,true,true,true]);
   await page.reload();await page.waitForFunction(()=>boardUrlReady&&selectedStation.id==='VRE_LORTON');
   assert.equal(await page.evaluate(()=>preferences.language),lang);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
