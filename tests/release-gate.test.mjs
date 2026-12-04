import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

test('the publication hook runs every verification stage and stops on failure',()=>{
  const {scripts}=JSON.parse(fs.readFileSync('package.json','utf8'));
  const required=['tokens:check','docs:check','typecheck','build','build:lib','test:ui','test:checks','test:consumer','test:visual'];
  const stageNames=[...scripts.verify.matchAll(/npm run ([\w:]+)/g)].map(match=>match[1]);
  for(const name of required)assert.ok(stageNames.includes(name),`Missing release check: ${name}`);
  const directory=path.resolve('verification',`release-gate-${process.pid}`);
  fs.mkdirSync(directory,{recursive:true});
  const fixture={type:'module',scripts:{prepublishOnly:scripts.prepublishOnly,verify:scripts.verify,...Object.fromEntries(stageNames.map(name=>[name,`node stage.mjs ${name}`]))}};
  fs.writeFileSync(path.join(directory,'package.json'),JSON.stringify(fixture));
  fs.writeFileSync(path.join(directory,'stage.mjs'),"import fs from 'node:fs'; const name=process.argv[2]; fs.appendFileSync('stages.log',name+'\\n'); if(name===process.env.MOK_FAILED_STAGE)process.exit(17);\n");
  const npm=process.env.npm_execpath??path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js');
  for(const failed of [undefined,...required]){
    fs.writeFileSync(path.join(directory,'stages.log'),'');
    const result=spawnSync(process.execPath,[npm,'run','prepublishOnly'],{cwd:directory,encoding:'utf8',env:{...process.env,MOK_FAILED_STAGE:failed??''}});
    assert.ifError(result.error);
    const visited=fs.readFileSync(path.join(directory,'stages.log'),'utf8').trim().split('\n');
    assert.deepEqual(visited,failed?stageNames.slice(0,stageNames.indexOf(failed)+1):stageNames,`Stage order / fail-fast: ${failed??'all passing'}`);
    if(failed)assert.notEqual(result.status,0,`Publication must fail when ${failed} fails`);
    else assert.equal(result.status,0,result.stderr);
  }
});

test('the publish workflow verifies before publishing',()=>{
  // The workflow publishes with --ignore-scripts, so prepublishOnly does not protect it.
  const workflow=fs.readFileSync('.github/workflows/publish.yml','utf8');
  const verify=workflow.search(/run: npm run verify\s*$/m);
  const publish=workflow.search(/run: npm publish\b/);
  assert.ok(publish>-1,'Missing publish step');
  assert.ok(verify>-1&&verify<publish,'npm run verify must run before npm publish');
  assert.ok(workflow.indexOf('playwright install')>-1&&workflow.indexOf('playwright install')<verify,'The browser must be installed before verifying');
  assert.doesNotMatch(workflow,/continue-on-error/);
});

// npm provenance rejects the upload when repository.url differs from the repository that publishes.
test('repository.url names the repository running the workflow',{skip:!process.env.GITHUB_REPOSITORY&&'Only GitHub Actions knows the repository'},()=>{
  const {repository}=JSON.parse(fs.readFileSync('package.json','utf8'));
  assert.equal(repository.url,`git+https://github.com/${process.env.GITHUB_REPOSITORY}.git`);
});
