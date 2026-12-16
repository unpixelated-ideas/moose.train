const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage();
  await page.route('https://**/*',r=>r.abort());
  const open=async slug=>{
   await page.goto((process.env.TEST_URL||'http://127.0.0.1:8765')+'/moose.train-departure-board.html?station='+slug);
   await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
   await page.click('#board-settings-button');
  };
  for(const [slug,choices,agency] of [['hoboken',['NJ Transit','PATH'],'PATH'],['newark-penn',['NJ Transit','PATH','Amtrak'],'Amtrak'],['grand-central',['Metro-North','LIRR'],'LIRR']]){
   await open(slug);
   assert.deepEqual(await page.locator('#board-railroad option').evaluateAll(os=>os.map(o=>o.value)),['both',...choices]);
   assert.equal(await page.inputValue('#board-railroad'),'both');
   await page.selectOption('#board-railroad',agency);
   await page.locator('#board-size').press('ArrowRight');
   await page.click('#board-settings-save');
   await page.waitForFunction(()=>new URL(location.href).searchParams.has('railroad'));
   await page.reload();
   await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
   assert.deepEqual(await page.evaluate(()=>[...new Set(upcoming(stationTrips,new Date(2026,11,18,8)).map(r=>r.trip.agency))]),[agency]);
  }
  await open('hoboken');
  assert.equal(await page.inputValue('#board-railroad'),'PATH');
 }finally{await browser.close()}
})();
