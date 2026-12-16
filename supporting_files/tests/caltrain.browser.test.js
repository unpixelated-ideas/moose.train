const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
  for (const [i,lang] of ['en','ko','es','zh','ga','fr','jje'].entries()){
   const page=await browser.newPage({viewport:{width:[1440,320,390,375,768,1024,360][i],height:900},
     timezoneId:'America/New_York',colorScheme:i%2?'dark':'light'});
   await page.route('https://**/*',r=>r.abort());
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/?lang='+lang);
   const result=await page.evaluate(async()=>{
    await ensureScheduleLoaded();
    els.origin.value='San Francisco';els.destination.value='San Jose Diridon';updateSearchZone();
    els.date.value='2026-12-18';els.time.value='6:00 AM';await renderSearch({requireSchedule:true});
    const trains=trips.filter(t=>t.agency==='Caltrain');
    const ids=[...new Set(trains.flatMap(t=>t.stops.map(s=>s.id)))];
    const bad=ids.filter(id=>{
     const s=stations.find(item=>item.id===id);
     return !s||findStation(stationPickerLabel(s))?.id!==id||!stationMatchesQuery(s,localizedStationName(s.name)||s.name);
    });
    const routes=(a,b,day=18,time=0,mode='leave')=>findRoutes(a,b,time,mode,new Date(2026,11,day));
    const sf='CAL_SAN_FRANCISCO',sj='AMT_SJC',gil='CAL_GILROY';
    const direct=routes(sf,sj);
    const mixed=routes(sf,'AMT_SAC').find(r=>r.legs.map(l=>l.trip.agency).join()==='Caltrain,Amtrak');
    const check=[currentLanguage,ids.length,bad,document.documentElement.scrollWidth<=innerWidth,
     document.querySelectorAll('.result').length>0,searchZone,
     ...['2026-12-18','2026-12-19','2026-12-24','2026-12-25','2027-01-01','2027-01-18','2027-01-27'].map(d=>trains.filter(t=>serviceApplies(t,dateFromIso(d))).length),
     direct.some(r=>r.legs[0].trip.train==='102'&&r.legs[0].localDeparture===295),
     direct.some(r=>r.legs[0].trip.train==='176'&&r.legs[0].localDeparture===5),
     routes(gil,sf).some(r=>r.legs.map(l=>l.trip.train).join()==='807,507'),
     routes(sf,gil).some(r=>r.legs.map(l=>l.trip.train).join()==='514,814'),
     routes(gil,sj,19).length===0,routes('CAL_BROADWAY',sf,19).length>0,
     routes('CAL_BROADWAY',sf,18).length===0,
     routes(gil,sj,18,439,'arrive').some(r=>r.legs.at(-1).localArrival===439),
     !!mixed,findStation('4th & King')?.id,findStation('Mountain View, CA')?.id,
     findStation('San Antonio')?.id,findStation('San Antonio, CA')?.id];
    return {ids,check};
   });
   console.log(lang,JSON.stringify(result.check));
   assert.deepEqual(result.check,[lang,30,[],true,true,'America/Los_Angeles',112,66,79,66,66,79,112,true,true,true,true,true,true,true,true,true,'CAL_SAN_FRANCISCO','CAL_MOUNTAIN_VIEW','AMT_SAS','CAL_SAN_ANTONIO']);
   await page.goto(base+'/moose.train-departure-board.html?station=san-jose-diridon&lang='+lang);
   await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
   const checks=await page.evaluate(ids=>{
    const options=stationOptions(),date=new Date(2026,11,18,3);
    const verify=[preferences.language,boardZone(),ids.every(id=>options.filter(s=>s.id===id).length===1),
      document.documentElement.scrollWidth<=innerWidth];
    for(const id of ['AMT_SJC','AMT_SCC']){
     selectStation(options.find(s=>s.id===id));
     const all=upcoming(stationTrips,date);
     verify.push([...new Set(all.map(r=>r.trip.agency))].sort().join());
     const [key]=railroadSettings(id);
     preferences[key]='Caltrain';
     verify.push(upcoming(stationTrips,date).every(r=>r.trip.agency==='Caltrain'));
     preferences[key]='both';
    }
    selectStation(options.find(s=>s.id==='CAL_SAN_FRANCISCO'));
    verify.push(upcoming(stationTrips,date).some(r=>r.trip.train==='102'&&r.localTime===295));
    selectStation(options.find(s=>s.id==='AMT_SJC'));
    return verify;
   },result.ids);
   console.log(lang,JSON.stringify(checks));
   assert.deepEqual(checks,[lang,'America/Los_Angeles',true,true,'Amtrak,Caltrain',true,'Amtrak,Caltrain',true,true]);
   await page.click('#board-settings-button');
   await page.selectOption('#board-railroad','Caltrain');
   await page.selectOption('#board-direction','west');
   await page.click('#board-settings-save');
   await page.waitForFunction(()=>location.search.includes('direction=N')&&location.search.includes('railroad=caltrain'));
   await page.reload();
   await page.waitForFunction(()=>boardUrlReady&&!busy&&selectedStation.id==='AMT_SJC');
   assert.deepEqual(await page.evaluate(()=>[preferences.language,preferences.diridonRailroad,preferences.direction]),[lang,'Caltrain','west']);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
