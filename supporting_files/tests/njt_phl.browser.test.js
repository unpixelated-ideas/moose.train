const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
const ids = 'PHL NJT_43298 NJT_28 NJT_71 NJT_9 NJT_55 NJT_39 NJT_2 NJT_10'.split(' ');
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
        els.origin.value='Philadelphia 30th Street';els.destination.value='Atlantic City';
        els.date.value='2026-12-18';els.time.value='8:00 AM';
        await renderSearch({requireSchedule:true});
        const routes=(a,b)=>findRoutes(a,b,0,'leave',dateFromIso('2026-12-18'));
        const pairs=ids.slice(1).flatMap(id=>[['PHL',id],[id,'PHL']]);
        const missing=pairs.filter(([a,b])=>!routes(a,b).some(r=>r.legs.length===1));
        const start=performance.now();
        const direct=routes('PHL','NJT_10').some(r=>r.legs.length===1);
        const mid=performance.now();
        const mixed=routes('NJT_10','AMT_HAR').some(r=>r.legs[0].toId==='PHL' && r.legs[1]?.fromId==='PHL' && r.legs.map(l=>l.trip.agency).join()==='NJ Transit,Amtrak');
        return {bad,missing,direct,mixed,directMs:mid-start,mixedMs:performance.now()-mid,
          selection:['Harrison','Harrisburg','Wilmington','Wilmington, DE','30th Street Station'].map(s=>findStation(s)?.id||null),
          language:currentLanguage,results:document.querySelectorAll('.result').length,
          overflow:document.documentElement.scrollWidth>innerWidth};
      },ids);
      console.log(lang,JSON.stringify(result));
      assert.deepEqual(result.selection,['HAR','AMT_HAR',null,'WIL','PHL']);
      assert.deepEqual(result.bad,[]);
      assert.deepEqual(result.missing,[]);
      assert(result.direct && result.mixed && result.results && !result.overflow);
      assert.equal(result.language,lang);
      await page.goto(base+'/moose.train-departure-board.html?station=philadelphia-30th-street&lang='+lang);
      await page.waitForFunction(()=>boardUrlReady && !busy && lastSuccess);
      const board=await page.evaluate(ids=>{
        const options=stationOptions();
        const date=new Date(2026,11,18,0);
        const checks=[preferences.language,selectedStation.id,ids.every(id=>options.some(s=>s.id===id)),
          upcoming(stationTrips,date).length>0,document.documentElement.scrollWidth<=innerWidth];
        for(const day of [18,19,25]){
          const rows=upcoming(stationTrips,new Date(2026,11,day,0));
          const acl=rows.filter(r=>r.trip.agency==='NJ Transit');
          if(!rows.some(r=>r.trip.agency==='Amtrak') || !acl.length ||
             !acl.every(r=>r.trip.stops.at(-1).id==='NJT_10' && boardTravelDirection(r.trip)==='east') ||
             new Set(acl.map(r=>r.trip.train)).size!==acl.length) throw Error('Invalid departures '+day);
        }
        selectStation(options.find(s=>s.id==='NJT_10'));
        const inbound=upcoming(stationTrips,date);
        checks.push(inbound.length>0 && inbound.every(r=>r.trip.direction==='To Philadelphia 30th Street' &&
          boardTravelDirection(r.trip)==='west'));
        return checks;
      },ids);
      console.log(lang,JSON.stringify(board));
      assert.deepEqual(board,[lang,'PHL',true,true,true,true]);
      await page.reload();
      await page.waitForFunction(()=>boardUrlReady && selectedStation.id==='NJT_10');
      assert.equal(await page.evaluate(()=>preferences.language),lang);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
