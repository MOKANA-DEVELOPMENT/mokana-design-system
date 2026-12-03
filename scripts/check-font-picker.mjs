import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium,expect} from '@playwright/test';

const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','vite.website.config.ts','--port','3055'],{stdio:'pipe'});
let browser;
try{
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('Preview did not start')),15000);
    server.stdout.on('data',data=>{if(data.toString().includes('3055')){clearTimeout(timer);resolve();}});
    server.once('error',reject);
  });
  browser=await chromium.launch({channel:'msedge',headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  await page.goto('http://localhost:3055/components/font-picker');
  const heading=()=>page.locator('#main-content h1').evaluate(node=>getComputedStyle(node).fontFamily);
  for(const name of ['Figtree','Hanken Grotesk','Geist','DM Sans','Public Sans','Inter']){
    await page.getByRole('radio',{name,exact:true}).check();
    assert.match(await heading(),new RegExp(name+' Variable'));
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.evaluate(family=>document.fonts.check(`16px "${family}"`),`${name} Variable`),true,name);
    for(const width of [390,1280]){
      await page.setViewportSize({width,height:900});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,`${name} desborda a ${width}px`);
    }
  }
  await page.getByRole('radio',{name:'Geist',exact:true}).check();
  const main=page.locator('#main-content');
  await expect(main).toContainText('font={mokFonts.geist}');
  await expect(main).toContainText('@mokanadev/design-system/fonts/geist.css');
  await page.locator('#website-navigation a[href="/components/button"]').click();
  await expect(page.locator('#main-content h1')).toHaveText('Button');
  assert.match(await heading(),/Geist Variable/);
  await page.reload();
  await expect(page.locator('#main-content h1')).toHaveText('Button');
  assert.match(await heading(),/Inter Variable/);
  assert.deepEqual(errors,[]);
  console.log('Font picker page: six fonts, mobile width, copyable code, navigation and reset passed.');
}finally{await browser?.close();server.kill();}
