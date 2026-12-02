const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const config=require('../lab.json');
async function main(){
  const chrome=execFileSync('which',['google-chrome'],{encoding:'utf8'}).trim();
  const browser=await chromium.launch({executablePath:chrome,args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const url=new URL(process.env.PUBLIC_URL);
    url.searchParams.set('revision',process.env.GITHUB_SHA);
    let fresh=false;
    for(let attempt=0;attempt<20&&!fresh;attempt++){
      await page.goto(url.href,{waitUntil:'domcontentloaded'});
      fresh=(await page.locator('meta[name="revision"]').getAttribute('content',{timeout:2000}).catch(()=>null))===process.env.GITHUB_SHA;
      if(!fresh)await new Promise(resolve=>setTimeout(resolve,3000));
    }
    assert(fresh,'Expected commit is not live');
    await page.locator('#scene h1').waitFor();
    assert.equal(await page.title(),config.title);
    assert.equal(await page.locator('#project').textContent(),config.title);
    const source=page.getByRole('link',{name:'Source ↗'});
    const expected='https://github.com/'+process.env.GITHUB_REPOSITORY;
    assert.equal(await source.getAttribute('href'),expected);
    const [header,link]=await Promise.all([page.locator('#project').boundingBox(),source.boundingBox()]);
    assert(header&&link&&header.x+header.width<=link.x+1&&link.x+link.width<=391,'Overlapping header');
    const scenarios=[];
    for(let i=0;i<3;i++){
      await page.getByRole('button',{name:'Test scenarios'}).click();
      const test=page.locator('[data-case="'+i+'"]');
      scenarios.push(await test.locator('strong').innerText()); await test.click();
      assert.equal(await page.locator('#result').getAttribute('data-pass'),'true');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=390),'Horizontal overflow');
    }
    await page.locator('#record').click();
    await page.locator('#dialogBody tbody tr').first().waitFor();
    assert.equal(await page.locator('#dialogBody tbody tr').count(),config.sampleCount);
    assert.match(await page.locator('#dialogBody').innerText(),/Icarus Verilog/);
    await page.locator('#close').click();
    const samples=await (await page.request.get(new URL('samples.json',url).href)).json();
    assert.equal(samples.revision,process.env.GITHUB_SHA);
    assert.equal(samples.rows.length,config.sampleCount);
    await page.locator('#all').click();
    assert.equal(await page.locator('button[data-go]').count(),10);
    await page.locator('#close').click();
    const sourceCheck=await page.request.get(expected);
    assert.equal(sourceCheck.status(),200,'GitHub repository must be publicly reachable');
    assert.deepEqual(errors,[]);
    const report={url:url.origin+url.pathname,revision:samples.revision,viewport:390,scenarios,source:expected,sampleRows:samples.rows.length};
    fs.writeFileSync('public-check.json',JSON.stringify(report,null,2));
    console.log(report);
  } finally {await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
