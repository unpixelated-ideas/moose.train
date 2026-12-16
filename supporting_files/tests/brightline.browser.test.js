const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
  for (const [i,lang] of ['en','ko','es','zh','ga','fr','jje'].entries()){
   const page=await browser.newPage({viewport:{width:[1440,320,390,375,768,1024,360][i],height:900},
     timezoneId:'America/Los_Angeles',colorScheme:i%2?'dark':'light'});
   await page.route('https://**/*',r=>r.abort());
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/?lang='+lang);
   const result=await page.evaluate(async()=>{
    await ensureScheduleLoaded();
    els.origin.value='MiamiCentral';els.destination.value='Orlando International Airport';updateSearchZone();
    els.date.value='2026-12-18';els.time.value='6:00 AM';await renderSearch({requireSchedule:true});
    const trains=trips.filter(t=>t.agency==='Brightline');
    const ids=[...new Set(trains.flatMap(t=>t.stops.map(s=>s.id)))];
    const bad=ids.filter(id=>{
     const s=stations.find(item=>item.id===id);
     return !s||findStation(stationPickerLabel(s))?.id!==id||!stationMatchesQuery(s,localizedStationName(s.name)||s.name);
    });
    const routes=(a,b,day=18,time=0,mode='leave')=>findRoutes(a,b,time,mode,new Date(2026,11,day));
    const a='BL_EKW',b='BL_MCO';
    const check=[currentLanguage,ids.length,bad,document.documentElement.scrollWidth<=innerWidth,
      document.querySelectorAll('.result').length>0,searchZone,
      routes(a,b).some(r=>r.legs[0].trip.train==='5304'&&r.departure===345),
      routes(b,a,19).length>0,routes(a,b,18,1390,'arrive').length>0,
      routes(a,'AMT_MIA').length===0,routes('AMT_ORL',a).length===0,
      findStation('MCO')?.id,findStation('Miami Central')?.id,findStation('Miami')?.id,
      findStation('Orlando')?.id];
    return {ids,check};
   });
   console.log(lang,JSON.stringify(result.check));
   assert.deepEqual(result.check,[lang,6,[],true,true,'America/New_York',true,true,true,true,true,'BL_MCO','BL_EKW','AMT_MIA','AMT_ORL']);
   await page.goto(base+'/moose.train-departure-board.html?station=fort-lauderdale-brightline&lang='+lang);
   await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
   const checks=await page.evaluate(ids=>{
    const options=stationOptions(),date=new Date(2026,11,18,3);
    const verify=[preferences.language,boardZone(),ids.every(id=>options.filter(s=>s.id===id).length===1),
      document.documentElement.scrollWidth<=innerWidth];
    verify.push(selectedStation.id);
    const all=upcoming(stationTrips,date);
    verify.push(all.length>0&&all.every(r=>r.trip.agency==='Brightline'));
    for(const dir of ['west','east']){
     preferences.direction=dir;
     const filtered=upcoming(stationTrips,date);
     verify.push(filtered.length>0&&filtered.every(r=>r.trip.staticDirectionId===(dir==='west'?'0':'1')));
    }
    preferences.direction='both';
    return verify;
   },result.ids);
   console.log(lang,JSON.stringify(checks));
   assert.deepEqual(checks,[lang,'America/New_York',true,true,'BL_FBT',true,true,true]);
   await page.click('#board-settings-button');
   await page.selectOption('#board-direction','west');
   await page.click('#board-settings-save');
   await page.waitForFunction(()=>location.search.includes('direction=N'));
   await page.reload();
   await page.waitForFunction(()=>boardUrlReady&&!busy&&selectedStation.id==='BL_FBT');
   assert.deepEqual(await page.evaluate(()=>[preferences.language,preferences.direction]),[lang,'west']);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
