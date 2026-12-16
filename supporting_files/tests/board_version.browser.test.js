const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage();
    const requests = [];
    page.on('request', request => requests.push(request.url()));
    const downloads = () => requests.filter(url => url.includes('/schedule/search.json'));
    await page.route('https://**/*', route=>route.abort());
    await page.goto(base+'/moose.train-departure-board.html?station=journal-square&lang=ko');
    await page.waitForFunction(()=>boardUrlReady && lastSuccess && !busy);
    assert.equal(downloads().length,0);
    assert(requests.some(url=>url.endsWith('/schedule/version.txt')));
    await page.evaluate(()=>refresh());
    assert.equal(downloads().length,0);
    await page.route('**/schedule/version.txt', route=>route.fulfill({body:'changed'}));
    const changed=await page.evaluate(async ()=>{
      const original=allTrips;
      await refresh();
      return [original!==allTrips,selectedStation.id,preferences.language,stationTrips.length>0];
    });
    assert.deepEqual(changed,[true,'PATH_JSQ','ko',true]);
    assert.equal(downloads().length,1);
    await page.route('**/schedule/version.txt', route=>route.abort());
    await page.route('**/schedule/search.json*', route=>route.abort());
    await page.reload();
    await page.waitForFunction(()=>boardUrlReady && lastSuccess && !busy);
    assert.deepEqual(await page.evaluate(()=>[selectedStation.id,preferences.language,stationTrips.length>0]),
      ['PATH_JSQ','ko',true]);
    assert.equal(downloads().length,3);
    console.log('Embedded reuse, newer schedule, failed version and asset fallback passed.');
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e);process.exitCode=1; });
