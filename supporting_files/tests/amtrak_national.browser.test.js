const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const reference = require('../reference/amtrak_national.json');
const ids = Object.keys(reference).filter(k=>k!=='LKL').map(k=>'AMT_'+k).concat('LOR');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
  for(const [i,lang] of ['en','ko','es','zh','fr','ga','jje'].entries()){
   const page=await browser.newPage({viewport:{width:[1440,320,390,375,768,1024,360][i],height:900},colorScheme:i%2?'dark':'light',timezoneId:'America/Los_Angeles'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://**/*',r=>r.abort());
   await page.goto(base+'/?lang='+lang);
   const result=await page.evaluate(async ids=>{
    await ensureScheduleLoaded();
    els.origin.value='Chicago Union Station';els.destination.value='Emeryville';updateSearchZone();
    els.date.value='2026-12-18';els.time.value='8:00 AM';
    await renderSearch({requireSchedule:true});
    const date=dateFromIso('2026-12-18');
    const routes=(a,b,m=0,mode='leave')=>findRoutes(a,b,m,mode,date);
    const direct=(a,b)=>routes(a,b).some(r=>r.legs.length===1);
    const bad=ids.filter(id=>{
     const s=stations.find(item=>item.id===id);
     return !s || findStation(stationPickerLabel(s))?.id!==id || !stationMatchesQuery(s,localizedStationName(s.name)||s.name);
    });
    const journey=routes('AMT_CHI','AMT_EMY').find(r=>r.legs.length===1);
    const leg=journey.legs[0];
    return [currentLanguage,bad,document.documentElement.scrollWidth<=innerWidth,
      els.results.innerText.includes(formatDisplayDate('2026-12-20')) && validShortlistedTrip(snapshotShortlistedTrip(journey,{date,queryTime:480,mode:'leave'})),leg.localDeparture,leg.localArrival,journey.duration,
      routes('AMT_CHI','AMT_EMY',840).some(r=>r.legs.length===1&&r.departure===900),
      routes('AMT_CHI','AMT_EMY',841).every(r=>r.departure!==900),
      routes('AMT_CHI','AMT_EMY',1034,'arrive').some(r=>r.legs.at(-1).localArrival===1034),
      direct('NYP','AMT_MTR'),direct('AMT_TWO','NYP'),direct('NYP','AMT_OKL'),direct('AMT_SEA','AMT_VAC'),
      direct('LOR','AMT_SFA'),stationMinute('AMT_FLG',date,720),stationMinute('AMT_FLG',new Date(2027,6,1),720),
      routes('AMT_MKE','AMT_EMY').some(r=>r.legs.length===2&&r.legs[0].toId==='AMT_CHI')];
   },ids);
   console.log(lang,JSON.stringify(result));
   assert.deepEqual(result,[lang,[],true,true,840,3914,3194,true,true,true,true,true,true,true,true,600,540,true]);
   await page.goto(base+'/moose.train-departure-board.html?station=chicago-union-station&lang='+lang);
   await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
   const board=await page.evaluate(ids=>{
    const options=stationOptions(),date=new Date(2026,11,18,0);
    const checks=[preferences.language,boardZone(),ids.every(id=>options.some(s=>s.id===id)),
      upcoming(stationTrips,date).some(r=>r.trip.train==='5'&&r.localTime===840),document.documentElement.scrollWidth<=innerWidth];
    selectStation(options.find(s=>s.id==='AMT_MRC'));
    // Train 421 left Chicago three service days earlier. Its local date
    // in Maricopa is still December 17 at 11:02 pm.
    checks.push(upcoming(stationTrips,date).some(r=>r.trip.train==='421'&&r.localTime===-58&&!r.tomorrow));
    selectStation(options.find(s=>s.id==='AMT_TWO'));
    checks.push(upcoming(stationTrips,date).some(r=>r.trip.train==='64'));
    selectStation(options.find(s=>s.id==='AMT_VAC'));
    checks.push(upcoming(stationTrips,date).some(r=>r.localTime===505 && r.trip.train==='517'));
    selectStation(options.find(s=>s.id==='AMT_SEA'));
    checks.push(boardZone(),upcoming(stationTrips,date).some(r=>r.trip.direction==='To Vancouver, BC'));
    return checks;
   },ids);
   console.log(lang,JSON.stringify(board));
   assert.deepEqual(board,[lang,'America/Chicago',true,true,true,true,true,true,'America/Los_Angeles',true]);
   await page.reload();
   await page.waitForFunction(()=>boardUrlReady&&selectedStation.id==='AMT_SEA');
   assert.equal(await page.evaluate(()=>preferences.language),lang);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
