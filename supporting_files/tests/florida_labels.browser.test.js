const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8765';
const cases=[
 ['BL_EKW','MiamiCentral','miamicentral-brightline'],
 ['BL_MCO','Orlando International Airport','orlando-airport-brightline'],
 ['BL_FBT','Fort Lauderdale (Brightline)','fort-lauderdale-brightline'],
 ['AMT_FTL','Fort Lauderdale (Amtrak)','fort-lauderdale'],
 ['BL_WPT','West Palm Beach (Brightline)','west-palm-beach-brightline'],
 ['AMT_WPB','West Palm Beach (Amtrak)','west-palm-beach'],
 ['AMT_ORL','Orlando','orlando'],['AMT_MIA','Miami','miami']
];
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:375,height:812}});
  await page.route('https://**/*',r=>r.abort());
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/?lang=en');
  await page.waitForFunction(()=>trips.length>0);
  for(const [id,label,slug] of cases){
   const actual=await page.evaluate(id=>{
    const text=stationPickerLabel(stations.find(s=>s.id===id));
    return [text,findStation(text)?.id];
   },id);
   assert.deepEqual(actual,[label,id]);
  }
  for(const [id,label,slug] of cases){
   await page.goto(base+'/moose.train-departure-board.html?station='+slug+'&lang=en');
   await page.waitForFunction(()=>boardUrlReady&&!busy&&lastSuccess);
   const actual=await page.evaluate(()=>[selectedStation.id,document.querySelector('#station-title').textContent.trim()]);
   assert.deepEqual(actual,[id,label]);
  }
  assert.deepEqual(errors,[]);
  console.log('Florida station labels, selection and legacy board links passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
