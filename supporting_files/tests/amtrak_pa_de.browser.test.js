const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
const ids = 'ALT ARD COT COV CWH DOW ELT ERI EXT GNB AMT_HAR HGD JST LAB LEW LNC MID MJY NRK PAO PAR PGH PHL PHN TYR WIL'.split(' ');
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
        els.origin.value='Philadelphia 30th Street';els.destination.value='Harrisburg';
        els.date.value='2026-12-18';els.time.value='8:00 AM';
        await renderSearch({requireSchedule:true});
        const routes=(a,b)=>findRoutes(a,b,0,'leave',dateFromIso('2026-12-18'));
        const pairs=[['PGH','PHL'],['PHL','WIL'],['COV','PGH'],['ERI','BUF'],['PHN','NYP'],['NRK','NYP']];
        const missing=pairs.filter(([a,b])=>!routes(a,b).some(r=>r.legs.length===1));
        const start=performance.now();
        const direct=routes('PHL','AMT_HAR').some(r=>r.legs.length===1);
        const mid=performance.now();
        const mixed=routes('NJT_124','PHL').some(r=>r.legs.map(l=>l.trip.agency).join()==='NJ Transit,Amtrak');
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
      await page.goto(base+'/moose.train-departure-board.html?station=wilmington-amtrak&lang='+lang);
      await page.waitForFunction(()=>boardUrlReady && !busy && lastSuccess);
      const board=await page.evaluate(ids=>{
        const options=stationOptions();
        const date=new Date(2026,11,18,0);
        const checks=[preferences.language,selectedStation.id,ids.every(id=>options.some(s=>s.id===id)),
          upcoming(stationTrips,date).length>0,document.documentElement.scrollWidth<=innerWidth];
        selectStation(options.find(s=>s.id==='ERI'));
        const erie=upcoming(stationTrips,date);
        checks.push(erie.filter(r=>r.trip.direction==='To Chicago Union Station').map(r=>r.trip.train));
        checks.push(erie.some(r=>r.relative<1440 && r.stop.departure>=1440));
        return checks;
      },ids);
      console.log(lang,JSON.stringify(board));
      assert.deepEqual(board,[lang,'WIL',true,true,true,['49/449'],true]);
      await page.reload();
      await page.waitForFunction(()=>boardUrlReady && selectedStation.id==='ERI');
      assert.equal(await page.evaluate(()=>preferences.language),lang);
      if(!i){
        await page.goto(base+'/moose.train-departure-board.html?station=wilmington');
        await page.waitForFunction(()=>boardUrlReady && selectedStation.id==='MBTA_NHRML-0152');
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
