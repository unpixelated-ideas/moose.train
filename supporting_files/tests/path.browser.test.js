const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for (const [i,lang] of ['en','ko','es','fr','zh','ga','jje'].entries()) {
      const page = await browser.newPage({viewport:{width:[1400,375,768,390,1024,1280,320][i],height:900},
        colorScheme:i%2?'dark':'light'});
      const errors=[];
      page.on('pageerror', e=>errors.push(e.message));
      await page.route('https://**/*',route=>route.abort());
      await page.goto(base+'/?lang='+lang);
      const result=await page.evaluate(async ()=>{
        await ensureScheduleLoaded();
        const path=trips.filter(t=>t.agency==='PATH');
        const ids=[...new Set(path.flatMap(t=>t.stops.map(s=>s.id)))];
        const bad=ids.filter(id=>{
          const s=stations.find(x=>x.id===id);
          return !s || findStation(stationPickerLabel(s))?.id!==id ||
            !stationMatchesQuery(s,localizedStationName(s.name)||s.name);
        });
        const day=dateFromIso('2026-12-18');
        const routes=(a,b,date=day)=>findRoutes(a,b,420,'depart',date);
        els.origin.value='Newark Penn';els.destination.value='World Trade Center';
        els.date.value='2026-12-18';els.time.value='7:00 AM';
        await renderSearch({requireSchedule:true});
        const start=performance.now();
        const direct=routes('NWK','PATH_WTC');
        const mid=performance.now();
        const mixed=routes('TRE','PATH_WTC').some(r=>r.legs.length===2 && r.legs[0].toId==='NWK' &&
          r.legs[1].trip.agency==='PATH');
        const end=performance.now();
        const sample=direct.find(r=>r.legs.length===1);
        const saved=snapshotShortlistedTrip(sample,{date:day,queryTime:420,mode:'depart'});
        const aliases=['WTC','JSQ','Harrison','Harrison NJ','Hoboken PATH','33 St'].map(n=>findStation(n)?.id);
        const overnight=path.some(t=>t.stops.some(s=>s.departure>=1440));
        const via=routes('PATH_JSQ','PATH_33S').some(r=>r.legs.length===1 && r.legs[0].trip.staticRouteId==='ATW');
        const after=addDays(dateFromIso(maxIsoDate(...path.map(maxServiceDateForTrip))),3);
        return {ids,bad,aliases,mixed,direct:direct.length,directMs:mid-start,mixedMs:end-mid,overnight,via,
          saved:!!saved.route.legs[0].trip.staticTripId,language:currentLanguage,
          expired:routes('NWK','PATH_WTC',after).length,
          results:document.querySelectorAll('.result').length,overflow:document.documentElement.scrollWidth>innerWidth};
      });
      const {ids,...report}=result;
      console.log(lang,JSON.stringify(report));
      assert.equal(ids.length,13);
      assert.deepEqual(report.bad,[]);
      assert.equal(report.language,lang);
      assert.deepEqual(report.aliases,['PATH_WTC','PATH_JSQ','HAR','PATH_HAR','NJT_63','PATH_33S']);
      assert(report.direct && report.mixed && report.saved && report.via && report.overnight && report.results && !report.expired && !report.overflow);
      await page.goto(base+'/moose.train-departure-board.html?station=journal-square&lang='+lang);
      await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
      const board=await page.evaluate(ids=>{
        const options=stationOptions();
        const stats={};
        const initial=selectedStation.id;
        const bad=ids.filter(id=>!options.some(s=>s.id===id));
        const samples=[18,19,25].map(d=>upcoming(stationTrips,new Date(2026,11,d,23,45)));
        const overnight=samples.every(rows=>rows.length && rows.some(r=>r.tomorrow));
        const unique=samples.every(rows=>new Set(rows.map(r=>[r.relative,r.trip.direction,r.trip.service].join())).size===rows.length);
        const last=stationTrips.map(t=>t.serviceEndDate).sort().pop();
        const after=new Date(last+'T12:00:00');
        after.setDate(after.getDate()+3);
        if(!boardEmptyMessage(stationTrips,after).includes(last))throw Error('Missing PATH end date');
        if(boardEmptyMessage(stationTrips,new Date(last+'T12:00:00'))!==words().empty)throw Error('Early expiry');
        const outside=upcoming(stationTrips,after).length;
        const width=document.documentElement.scrollWidth<=innerWidth;
        for(const id of ['NWK','NJT_63']){
          selectStation(options.find(s=>s.id===id));
          const rows=upcoming(stationTrips,new Date(2026,11,18,0));
          const peak=rows.filter(r=>r.relative>=480).slice(0,8);
          const windows=rows.map((r,j)=>rows.slice(j,j+8)).filter(w=>w.length===8);
          stats[id]={agencies:[...new Set(rows.map(r=>r.trip.agency))].sort(),peak:peak.map(r=>r.trip.agency),
            max:Math.max(...windows.map(w=>w.filter(r=>r.trip.agency==='PATH').length))};
        }
        selectStation(options.find(s=>s.id==='PATH_HAR'));
        return {initial,bad,overnight,unique,outside,width,stats};
      },ids);
      console.log(lang,JSON.stringify(board));
      assert.equal(board.initial,'PATH_JSQ');
      assert.deepEqual(board.bad,[]);
      assert(board.overnight && board.unique && !board.outside && board.width);
      assert.deepEqual(board.stats.NWK.agencies,['Amtrak','NJ Transit','PATH']);
      assert.deepEqual(board.stats.NJT_63.agencies,['NJ Transit','PATH']);
      assert.match(page.url(),/station=harrison-nj/);
      await page.reload();
      await page.waitForFunction(()=>boardUrlReady && selectedStation.id==='PATH_HAR');
      assert.equal(await page.evaluate(()=>preferences.language),lang);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
