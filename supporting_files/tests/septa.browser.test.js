const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for (const [i,lang] of ['en','ko','es','fr','zh','ga','jje'].entries()) {
      const page = await browser.newPage({viewport:{width:[1400,375,768,390,1024,1280,320][i],height:900},
        colorScheme:i%2?'dark':'light'});
      const errors=[];
      page.on('pageerror', error=>errors.push(error.message));
      await page.route('https://**/*',route=>route.abort());
      await page.goto(base+'/?lang='+lang);
      const result = await page.evaluate(async () => {
        await ensureScheduleLoaded();
        const septa = trips.filter(t=>t.agency==='SEPTA');
        const ids = [...new Set(septa.flatMap(t=>t.stops.map(s=>s.id)))];
        const bad = ids.filter(id=>{
          const s=stations.find(x=>x.id===id);
          return !s || findStation(stationPickerLabel(s))?.id!==id || !stationMatchesQuery(s,s.name);
        });
        const day=dateFromIso('2026-12-18');
        const routes=(a,b)=>findRoutes(a,b,300,'depart',day);
        els.origin.value='West Trenton';els.destination.value='Jefferson Station';
        els.date.value='2026-12-18';els.time.value='8:00 AM';
        await renderSearch({requireSchedule:true});
        const start=performance.now();
        const direct=routes('SEPTA_90327','SEPTA_90006').some(r=>r.legs.length===1);
        const mid=performance.now();
        const mixed=routes('NYP','SEPTA_90401').some(r=>r.legs.map(l=>l.trip.agency).join()==='Amtrak,SEPTA');
        const end=performance.now();
        for(const [a,b] of [['NRK','PHL'],['WIL','SEPTA_90006'],['TRE','SEPTA_90005'],
            ['SEPTA_90300','SEPTA_90531'],['SEPTA_90001','PHL']]){
          if(!routes(a,b).some(r=>r.legs.length===1 && r.legs[0].trip.agency==='SEPTA')) throw Error(a+' to '+b);
        }
        const sample=routes('SEPTA_90300','SEPTA_90531').find(r=>r.legs.length===1);
        const saved=snapshotShortlistedTrip(sample,{date:day,queryTime:300,mode:'depart'});
        if(saved.route.legs[0].trip.service!=='Media/Wawa Line' || saved.route.legs[0].trip.route!=='Lansdale/Doylestown Line')
          throw Error('through trip shortlist');
        if (ids.length!==156 || findStation('West Trenton')?.id!=='SEPTA_90327' ||
            findStation('Trenton')?.id!=='TRE') throw Error('station identity');
        return {currentLanguage,ids,bad,direct,mixed,directMs:mid-start,mixedMs:end-mid,
          results:document.querySelectorAll('.result').length,
          ambiguous:!!findStation('Wallingford'),overflow:document.documentElement.scrollWidth>innerWidth};
      });
      const {ids,...report}=result;
      console.log(lang,ids.length,report);
      assert.equal(result.currentLanguage,lang);
      assert.deepEqual(result.bad,[]);
      assert(result.direct && result.mixed && result.results && !result.ambiguous && !result.overflow);
      await page.goto(base+'/moose.train-departure-board.html?station=philadelphia-30th-street&lang='+lang);
      await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
      const board = await page.evaluate(ids=>{
        const options=stationOptions();
        const rows=upcoming(stationTrips,new Date(2026,11,18,5));
        const through=rows.find(r=>r.trip.train==='3538' && r.trip.agency==='SEPTA');
        if(!through || through.trip.stops.at(-1).id!=='SEPTA_90531') throw Error('through train');
        const junction=through.trip.stops.findIndex(s=>s.id==='SEPTA_90005');
        if(through.trip.service!=='Media/Wawa Line' || through.trip.route!=='Lansdale/Doylestown Line' ||
            junction<1) throw Error('line assignment');
        if(new Set(options.map(s=>stationUrlSlug(s,options))).size!==options.length)
          throw Error('duplicate station URL');
        const missing=ids.filter(id=>!options.some(s=>s.id===id));
        const weekend=allTrips.filter(t=>t.agency==='SEPTA'&&serviceApplies(t,new Date(2026,11,19)));
        const holiday=allTrips.filter(t=>t.agency==="SEPTA").some(t=>serviceApplies(t,new Date(2026,11,25)));
        return [preferences.language,selectedStation.id,missing,[...new Set(rows.map(x=>x.trip.agency))].sort(),
          new Set(rows.map(x=>[x.trip.agency,x.trip.train,x.relative].join())).size===rows.length,
          weekend.some(t=>t.stops.some(s=>s.departure>1440)),holiday,document.documentElement.scrollWidth<=innerWidth];
      },ids);
      assert.deepEqual(board,[lang,'PHL',[],['Amtrak','NJ Transit','SEPTA'],true,true,true,true]);
      await page.evaluate(()=>selectStation(stationOptions().find(s=>s.id==='SEPTA_90304')));
      assert.match(page.url(),/station=wallingford-septa/);
      await page.reload();
      await page.waitForFunction(()=>boardUrlReady && selectedStation.id==='SEPTA_90304');
      assert.equal(await page.evaluate(()=>preferences.language),lang);
      if(i===0){
        await page.goto(base+'/moose.train-departure-board.html?station=wallingford');
        await page.waitForFunction(()=>boardUrlReady && selectedStation.id==='WFD');
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
