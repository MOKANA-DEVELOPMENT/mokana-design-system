import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {chromium,expect} from '@playwright/test';

const consumer=resolve('tests/fixtures/consumer'),port=3057;
const server=spawn(process.execPath,[resolve(consumer,'node_modules/vite/bin/vite.js'),'preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{cwd:consumer,stdio:'pipe'});
let browser;
try{
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Frame preview did not start')),20000);server.stdout.on('data',data=>{if(String(data).includes(String(port))){clearTimeout(timer);resolve();}});server.once('error',reject);});
  browser=await chromium.launch({channel:'msedge',headless:true});
  const page=await browser.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const box=locator=>locator.boundingBox();
  for(const [width,height]of [[1280,40],[390,44]])for(const theme of ['light','dark']){
    await page.setViewportSize({width,height:900});
    await page.goto(`http://127.0.0.1:${port}/frame.html?theme=${theme}`);
    const tickets=page.getByRole('region',{name:'Tickets',exact:true}),expenses=page.getByRole('region',{name:'Gastos',exact:true});
    await expect(tickets).toBeVisible();
    await expect(tickets.getByText('1 registro')).toHaveCount(1);
    await expect(tickets.getByText('Solicitudes de las apps.')).toBeVisible();
    await expect(tickets.getByRole('table',{name:'Lista de tickets'})).toBeVisible();
    assert.ok((await box(tickets.locator('caption'))).height<=1,'The caption is for assistive technology only');

    // Inside label: same row as the select, one frame of the shared control height.
    const state=tickets.getByRole('combobox',{name:'Estado'}),control=state.locator('..');
    const label=control.locator('label');
    await expect(label).toHaveText('Estado');
    const [c,l,s]=[await box(control),await box(label),await box(state)];
    assert.equal(Math.round(c.height),height,`${width}: inside control height`);
    assert.ok(l.x>=c.x&&l.x+l.width<=s.x+1,'The label sits before the value');
    assert.ok(s.x+s.width<=c.x+c.width+1,'The select stays inside its frame');
    assert.equal(Math.round((await box(tickets.locator('.mk-input-control'))).height),height);
    const search=await box(tickets.locator('.mk-work-table-toolbar>.mk-input'));
    if(width===1280){
      assert.ok(search.width<=321,`The search stays compact: ${search.width}`);
      assert.ok(Math.abs((await box(tickets.locator('.mk-input-control'))).y-c.y)<=1,'Search and filters share one row');
    }else{
      assert.ok(Math.abs(c.width-search.width)<=1,`${width}: filters use the full row (${c.width} vs ${search.width})`);
    }
    const invalid=tickets.getByRole('combobox',{name:'Responsable'});
    await expect(invalid).toHaveAttribute('aria-invalid','true');
    await expect(invalid).toHaveAccessibleDescription('Elige otro.');

    // The table goes edge to edge.
    const frame=await box(tickets),table=await box(tickets.locator('.mk-table-scroll'));
    assert.ok(Math.abs(table.width-(frame.width-2))<=1,`${width}: table width ${table.width} in ${frame.width}`);

    await expect(expenses.locator('.mk-work-table-head')).toHaveCount(0);
    await expect(expenses.locator('.mk-work-table-toolbar').getByRole('button',{name:'Registrar gasto'})).toBeVisible();
    await expect(expenses.getByText('Aún no hay gastos')).toBeVisible();
    await expect(expenses.getByRole('button',{name:'Registrar el primero'})).toBeVisible();

    // A select without a set width, in a row, keeps room for its value and chevron.
    const loose=page.getByRole('combobox',{name:'Suelto'});
    assert.equal(await loose.evaluate(node=>node.scrollWidth<=node.clientWidth+1),true,`${width}: the chevron stays inside a select without width`);
    const border=locator=>locator.evaluate(node=>getComputedStyle(node).borderTopColor);
    assert.equal(await border(state.locator('..')),await border(tickets.locator('.mk-input-control')),'Filters share the field border');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${width}: overflow`);
    await page.addScriptTag({path:resolve('node_modules/axe-core/axe.min.js')});
    const violations=await page.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations);
    assert.deepEqual(violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],`${width} ${theme}`);
    await page.screenshot({path:`verification/frame-${width}-${theme}.png`,fullPage:true});
  }
  assert.deepEqual(errors,[]);
  console.log('TableFrame: names, count, inside labels, edge-to-edge table, hidden title, empty state, loose select, themes and mobile passed.');
}finally{await browser?.close();server.kill();}
