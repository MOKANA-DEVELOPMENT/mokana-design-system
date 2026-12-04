import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {chromium} from '@playwright/test';

// One control family: same height, text, inline padding and corner per size.
const consumer=resolve('tests/fixtures/consumer'),port=3056;
const server=spawn(process.execPath,[resolve(consumer,'node_modules/vite/bin/vite.js'),'preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{cwd:consumer,stdio:'pipe'});
let browser;
try{
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Controls preview did not start')),20000);server.stdout.on('data',data=>{if(String(data).includes(String(port))){clearTimeout(timer);resolve();}});server.once('error',reject);});
  browser=await chromium.launch({channel:'msedge',headless:true});
  const page=await browser.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const failures=[];
  const check=(actual,expected,label)=>{if(actual!==expected)failures.push(`${label}: ${actual} != ${expected}`);};
  for(const [width,heights]of [[1280,{sm:32,md:40,lg:48}],[390,{sm:36,md:44,lg:48}]]){
    await page.setViewportSize({width,height:900});
    await page.goto(`http://127.0.0.1:${port}/controls.html`);
    await page.getByTestId('fields').waitFor();await page.evaluate(()=>document.fonts.ready);
    const controls=await page.locator('[data-size] :is(.mk-input-control,.mk-clearable-control,.mk-address-search-control,select,.mk-combobox input,.mk-multi-select-trigger,.mk-destructive-field>input,.mk-input-file-control,.mk-button)').evaluateAll(nodes=>nodes
      // A select or input inside a bordered frame is measured by its frame.
      .filter(node=>node.offsetParent&&!node.parentElement.closest('.mk-input-control,.mk-clearable-control,.mk-address-search-control'))
      .map(node=>{const style=getComputedStyle(node),text=node.querySelector(':scope>input')??node;return {name:`${node.tagName.toLowerCase()}.${node.className.toString().split(' ')[0]} "${node.closest('[data-size]').dataset.size}"`,size:node.closest('[data-size]').dataset.size,button:node.classList.contains('mk-button'),height:Math.round(node.getBoundingClientRect().height),radius:style.borderTopLeftRadius,font:getComputedStyle(text).fontSize,padding:getComputedStyle(text).paddingLeft,file:node.classList.contains('mk-input-file-control')};}));
    assert.ok(controls.length>=25,`Only ${controls.length} controls were measured`);
    for(const control of controls){
      const label=`${width} ${control.name}`;
      check(control.height,heights[control.size],`${label} height`);
      check(control.radius,'8px',`${label} radius`);
      if(control.size==='md'&&!control.file){
        check(control.font,'14px',`${label} font`);
        check(control.padding,control.button?(control.name.includes('mk-button')&&control.padding==='0px'?'0px':'16px'):'12px',`${label} padding`);
      }
    }
    const icon=await page.locator('[data-testid=fields] .mk-input-message svg').first().evaluate(node=>{const box=node.getBoundingClientRect();return [Math.round(box.width),getComputedStyle(node.closest('.mk-input-message')).fontSize];});
    check(icon.join(' '),'14 12px',`${width} error icon and message`);
    check(await page.getByRole('button',{name:'Píldora'}).evaluate(node=>getComputedStyle(node).borderTopLeftRadius),'999px',`${width} explicit pill`);
    check(await page.getByRole('button',{name:'Círculo'}).evaluate(node=>getComputedStyle(node).borderTopLeftRadius),'999px',`${width} explicit circle`);
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${width} overflow`);
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(failures,[]);
  console.log('Controls: one height, text, padding and corner per size on desktop and mobile; explicit shapes preserved.');
}finally{await browser?.close();server.kill();}
