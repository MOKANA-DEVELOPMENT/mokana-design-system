import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {chromium,expect} from '@playwright/test';

const consumer=resolve('tests/fixtures/consumer');
const dist=resolve(consumer,'node_modules/@mokanadev/design-system/dist');
for(const file of ['inter','figtree','hanken-grotesk','geist','dm-sans','public-sans']){
  const css=readFileSync(resolve(dist,`fonts/${file}.css`),'utf8');
  assert.match(css,/@font-face/,file);assert.doesNotMatch(css,/data:/,file);
  const assets=[...css.matchAll(/url\(\.\/([^\s)]+)\)/g)];
  assert.ok(assets.length>0,file);
  for(const match of assets)assert.ok(existsSync(resolve(dist,'fonts',match[1])),`${file}: falta ${match[1]}`);
  assert.ok(existsSync(resolve(dist,`fonts/${file}-OFL.txt`)),`${file}: falta la licencia`);
}

const port=3054;
const server=spawn(process.execPath,[resolve(consumer,'node_modules/vite/bin/vite.js'),'preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{cwd:consumer,stdio:'pipe'});
let browser;
try{
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('Consumer preview did not start')),20000);
    server.stdout.on('data',data=>{if(data.toString().includes(String(port))){clearTimeout(timer);resolve();}});
    server.once('error',reject);
  });
  browser=await chromium.launch({channel:'msedge',headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const fontRequests=[];page.on('request',request=>{if(request.resourceType()==='font')fontRequests.push(request.url());});
  await page.goto(`http://127.0.0.1:${port}/fonts.html`);
  await page.getByRole('heading',{name:'Producto con Geist'}).waitFor();
  const family=selector=>page.locator(selector).first().evaluate(node=>getComputedStyle(node).fontFamily);
  for(const selector of ['#geist h1','#geist button','#nested p','#nested-provider p'])assert.match(await family(selector),/^"?Geist Variable"?, sans-serif$/,selector);
  assert.match(await family('#plain button'),/Inter Variable/);
  assert.equal(await page.locator('#plain').getAttribute('data-mk-font'),null);
  assert.equal(await page.locator('#plain').evaluate(node=>node.getAttribute('style')?.includes('--font')??false),false);
  assert.match(await family('#custom button'),/No Cargada.*sans-serif$/);
  assert.equal(await family('#override p'),'monospace');
  await page.getByRole('button',{name:'Abrir diálogo'}).click();
  assert.match(await family('#geist dialog h2'),/Geist Variable/);
  await page.keyboard.press('Escape');
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(fontRequests.length>0,'La fuente importada no se descargó');
  for(const url of fontRequests)assert.match(url,/geist-/);
  assert.deepEqual(errors,[]);
  console.log('Fonts: packaged files, provider scope, dialogs, nested scope, overrides and opt-in downloads passed.');
}finally{await browser?.close();server.kill();}
