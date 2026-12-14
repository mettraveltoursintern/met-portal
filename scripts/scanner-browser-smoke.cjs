// Opt-in local Playwright acceptance script. No network service or real data.
// Install Playwright in an isolated directory; set SCANNER_PLAYWRIGHT to its module path.
// Start the built app locally (npm run start -- --port 3100) before running.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.SCANNER_PLAYWRIGHT||"playwright");
const base=process.env.SCANNER_BASE_URL||"http://localhost:3100";
const origin=new URL(base).origin;
if(!["localhost","127.0.0.1","[::1]"].includes(new URL(base).hostname))throw Error("Smoke script accepts localhost only; no remote document uploads.");
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:1366,height:900},acceptDownloads:true});
  const page=await ctx.newPage(),external=[],pageErrors=[];
  // The app may request unrelated remote assets outside the scan. Block all remote traffic
  // from the outset, then assert no remote request is attempted during scanner operation.
  let scanning=false;
  await ctx.route("**/*",async route=>{const url=route.request().url();if(url.startsWith("data:")||url.startsWith("blob:")||new URL(url).origin===origin){await route.continue();}else{if(scanning)external.push(url);await route.abort();}});
  page.on("pageerror",e=>pageErrors.push(e.message));
  await page.goto(base+"/corporate/documents");
  await page.getByRole("button",{name:"Try document scanner"}).click();
  const dialog=page.getByRole("dialog",{name:"Scan document"});
  scanning=true;
  await dialog.getByRole("button",{name:"Sample PDF",exact:true}).click();
  await dialog.getByRole("button",{name:"Extract information"}).click();
  await dialog.getByRole("heading",{name:"Review extracted information"}).waitFor({timeout:120000});
  assert.equal(await dialog.getByLabel("Grand total",{exact:false}).inputValue(),"850.00");
  assert.equal(await dialog.getByRole("button",{name:"Confirm information"}).isEnabled(),false);
  const boxes=dialog.getByRole("checkbox");for(let i=0;i<await boxes.count();i++)await boxes.nth(i).check();
  assert.equal(await dialog.getByRole("button",{name:"Confirm information"}).isEnabled(),true);
  await dialog.getByLabel("Grand total",{exact:false}).fill("851.00");
  assert.equal(await dialog.getByRole("button",{name:"Confirm information"}).isEnabled(),false);
  await dialog.getByLabel("Grand total",{exact:false}).fill("850.00");
  for(let i=0;i<await boxes.count();i++)await boxes.nth(i).check();
  await dialog.getByRole("button",{name:"Confirm information"}).click();
  await dialog.getByRole("heading",{name:"Information confirmed"}).waitFor();
  await dialog.getByRole("button",{name:"Scan another"}).click();
  await dialog.getByRole("button",{name:"Sample PDF",exact:true}).click();
  await dialog.getByRole("button",{name:"Extract information"}).click();
  await dialog.getByText(/Same source fingerprint already scanned/).waitFor({timeout:120000});
  await dialog.getByRole("button",{name:"Start over"}).click();
  await dialog.getByRole("button",{name:"Sample image",exact:true}).click();
  await dialog.getByRole("button",{name:"Extract information"}).click();
  await dialog.getByRole("heading",{name:"Review extracted information"}).waitFor({timeout:150000});
  assert.equal(await dialog.getByLabel("Grand total",{exact:false}).inputValue(),"850.00");
  await page.keyboard.press("Escape");
  await page.getByRole("button",{name:"Synthetic benchmark"}).click();
  const bench=page.getByRole("dialog",{name:"Synthetic scanner benchmark"});
  await bench.getByRole("button",{name:"Run actual browser benchmark"}).click();
  await bench.getByText("Finished. · 5/5",{exact:true}).waitFor({timeout:300000});
  const downloadPromise=page.waitForEvent("download");
  await bench.getByRole("button",{name:"Download results JSON"}).click();
  const download=await downloadPromise;const fs=require("node:fs");const json=JSON.parse(fs.readFileSync(await download.path(),"utf8"));
  assert.equal(json.kind,"actual_browser");assert.equal(json.complete,true);assert.equal(json.summary.documents,5);assert.equal(json.summary.failures,0);assert.equal(json.summary.confirmationBlocked,5);
  assert.deepEqual(external,[],"Unexpected external request during synthetic scan");
  assert.deepEqual(pageErrors,[],"Unhandled page errors");
  console.log("SCANNER_BROWSER_SMOKE",JSON.stringify(json.summary));await page.keyboard.press("Escape");
  await page.setViewportSize({width:390,height:844});
  await page.getByRole("button",{name:"Try document scanner"}).click();
  await dialog.getByRole("button",{name:"Sample PDF",exact:true}).click();
  await dialog.getByRole("button",{name:"Extract information"}).click();
  await dialog.getByRole("heading",{name:"Review extracted information"}).waitFor({timeout:120000});
  const bounds=await dialog.boundingBox();assert.ok(bounds&&bounds.x>=-1&&bounds.x+bounds.width<=391,"Mobile dialog extends beyond viewport");
  console.log("SCANNER_MOBILE_SMOKE passed");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
