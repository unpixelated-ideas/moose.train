const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
const ids = 'BLF AMT_BRA BRK BTN CLA CNV DHM DOV ESX EXR FRE MBY MPR AMT_POR RPH RUD SAB SAO VRN WAB WEM WNM WRJ'.split(' ');
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for (const [i,lang] of ['en','ko','es','fr','zh','ga','jje'].entries()) {
      const page = await browser.newPage({
        viewport:{width:[1440,390,768,320,1024,1280,375][i],height:900},
        colorScheme:i%2?'dark':'light'
      });
      const errors=[];
      page.on('pageerror', e=>errors.push(e.message));
      await page.route('https://**/*', route=>route.abort());
      await page.goto(base+'/?lang='+lang);
      const result=await page.evaluate(async ids=>{
        await ensureScheduleLoaded();
        const bad=ids.filter(id=>{
          const station=stations.find(s=>s.id===id);
          return !station || findStation(stationPickerLabel(station))?.id!==id ||
            !stationMatchesQuery(station,localizedStationName(station.name)||station.name);
        });
        els.origin.value='Boston North Station';els.destination.value='Portland, ME';
        els.date.value='2026-12-18';els.time.value='8:00 AM';
        await renderSearch({requireSchedule:true});
        const routes=(a,b)=>findRoutes(a,b,0,'leave',dateFromIso('2026-12-18'));
        const pairs=[['BON','BRK'],['DOV','AMT_POR'],['NYP','BTN'],['AMT_BRA','SAB'],['WRJ','NHV'],['MBY','RUD'],['CLA','WAB']];
        const missing=pairs.filter(([a,b])=>!routes(a,b).some(r=>r.legs.length===1));
        const start=performance.now();
        const direct=routes('BON','AMT_POR').some(r=>r.legs.length===1);
        const mid=performance.now();
        const mixed=routes('MBTA_WR-0264','AMT_POR').some(r=>r.legs.map(l=>l.trip.agency).join()==='MBTA,Amtrak');
        return {bad,missing,direct,mixed,directMs:mid-start,mixedMs:performance.now()-mid,
          selection:['Branford','Brattleboro','Port Chester','Portland Maine','Dover, NH','Brunswick, ME','Burlington Vermont','Vergennes'].map(s=>findStation(s)?.id||null),
          language:currentLanguage,results:document.querySelectorAll('.result').length,
          overflow:document.documentElement.scrollWidth>innerWidth};
      },ids);
      console.log(lang,JSON.stringify(result));
      assert.deepEqual(result.selection,['BRA','AMT_BRA','POR','AMT_POR','DOV','BRK','BTN','VRN']);
      assert.deepEqual(result.bad,[]);
      assert.deepEqual(result.missing,[]);
      assert(result.direct && result.mixed && result.results && !result.overflow);
      assert.equal(result.language,lang);
      await page.goto(base+'/moose.train-departure-board.html?station=portland-me&lang='+lang);
      await page.waitForFunction(()=>boardUrlReady && !busy && lastSuccess);
      const board=await page.evaluate(ids=>{
        const options=stationOptions();
        const date=new Date(2026,11,18,0);
        const checks=[preferences.language,selectedStation.id,ids.every(id=>options.some(s=>s.id===id)),
          upcoming(stationTrips,date).length>0,document.documentElement.scrollWidth<=innerWidth];
        checks.push([19,25].every(d=>upcoming(stationTrips,new Date(2026,11,d,23,45)).length>0));
        checks.push(upcoming(stationTrips,date).some(r=>r.trip.direction==='To Boston North Station'));
        checks.push(upcoming(stationTrips,date).some(r=>r.trip.direction==='To Brunswick, ME'));
        selectStation(options.find(s=>s.id==='BTN'));
        checks.push(upcoming(stationTrips,date).some(r=>r.trip.service==='Ethan Allen Express'));
        return checks;
      },ids);
      console.log(lang,JSON.stringify(board));
      assert.deepEqual(board,[lang,'AMT_POR',true,true,true,true,true,true,true]);
      await page.reload();
      await page.waitForFunction(()=>boardUrlReady && selectedStation.id==='BTN');
      assert.equal(await page.evaluate(()=>preferences.language),lang);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
