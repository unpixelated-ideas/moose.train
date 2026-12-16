const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
const ids = 'BBY BON BOS FRA GFD HHL HLK KIN NHT PIT PVD RTE WOB WOR'.split(' ');
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for (const [i, lang] of ['en','ko','es','fr','zh','ga','jje'].entries()) {
      const width = [390,768,1440,320,1024,1280,375][i];
      const page = await browser.newPage({viewport:{width,height:900},colorScheme:i%2?'dark':'light'});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('https://**/*', r => r.abort());
      await page.goto(base+'/?lang='+lang);
      const result = await page.evaluate(async ids => {
        await ensureScheduleLoaded();
        els.origin.value='Providence';
        els.destination.value='Boston South Station';
        els.date.value='2026-12-18';
        els.time.value='9:00 AM';
        await renderSearch({requireSchedule:true});
        const routes = (a,b) => findRoutes(a,b,240,'depart',dateFromIso('2026-12-18'));
        return [currentLanguage, ids.every(id=>findStation(id)?.id===id),
          stationSearchIds(findStation('Boston')), !!document.querySelector('.result'),
          routes('BON','HHL').some(r=>r.legs.length===1),
          routes('BOS','BON').length, routes('STM','HLK').some(r=>r.legs.length===2),
          document.documentElement.scrollWidth<=innerWidth];
      },ids);
      console.log(lang,result);
      assert.deepEqual(result,[lang,true,['BOS','BBY','BON'],true,true,0,true,true]);
      await page.goto(base+'/moose.train-departure-board.html?station=providence&lang='+lang);
      await page.waitForFunction(()=>boardUrlReady && !busy && lastSuccess);
      const board = await page.evaluate(ids=>[preferences.language,selectedStation.id,
        ids.every(id=>stationOptions().some(s=>s.id===id)),
        upcoming(stationTrips,new Date(2026,11,18,8)).length>0,
        document.documentElement.scrollWidth<=innerWidth],ids);
      assert.deepEqual(board,[lang,'PVD',true,true,true]);
      await page.evaluate(()=>selectStation(stationOptions().find(s=>s.id==='BON')));
      await page.reload();
      await page.waitForFunction(()=>boardUrlReady && selectedStation.id==='BON');
      assert.equal(await page.evaluate(()=>preferences.language),lang);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
