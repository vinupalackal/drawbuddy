import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptanceFailed, acceptanceStage, errorDetails, recordUnrun } from './acceptance_diagnostics.mjs';
import { webdriverResponse } from '../../benchmarks/react-canvas/capture.mjs';

test('startup steps retain the original failure and its stack', async () => {
  const stages=[];
  assert.equal(await acceptanceStage(stages,'browser-launch',async()=>true),true);
  const error=Error('Target page, context or browser has been closed');
  await assert.rejects(acceptanceStage(stages,'flutter-bootstrap',async()=>{throw error;}),
    actual=>actual===error);
  assert.deepEqual(stages.map(stage=>stage.status),['PASS','FAIL']);
  assert.equal(stages[1].error.stack,error.stack);
});

test('failed acceptance and cleanup fail the exit verdict while intentional omission does not', () => {
  const run={tests:[{status:'PASS'},{status:'NOT_RUN',reason:'Startup-only mode'}]};
  const report={browsers:{safari:run}};
  assert.equal(acceptanceFailed(report),false);
  run.tests[0].status='FAIL';
  assert.equal(acceptanceFailed(report),true);
  run.tests[0].status='PASS';
  run.cleanupError=errorDetails(Error('session cleanup failed'));
  assert.equal(acceptanceFailed(report),true);
  assert.equal(acceptanceFailed({browsers:{},infrastructureFailure:{message:'listen failed'}}),true);
});

test('SafariDriver errors retain status, command, WebDriver code and stack with an empty message', () => {
  const payload={value:{message:'',error:'invalid session id',stacktrace:'remote stack',data:'omit'}};
  assert.throws(()=>webdriverResponse('DELETE','/session/private-id',404,JSON.stringify(payload)),error=>{
    assert.match(error.message,/404: invalid session id/);
    assert.deepEqual(error.protocol,{command:'DELETE /session/[session]',status:404,
      response:{message:'',error:'invalid session id',stacktrace:'remote stack'}});
    return true;
  });
  assert.throws(()=>webdriverResponse('GET','/status',502,'not JSON'),/GET \/status HTTP 502/);
  assert.deepEqual(webdriverResponse('GET','/status',200,'{"value":{"ready":true}}'),{ready:true});
});

test('dependent tests retain NOT_RUN while the failed test keeps its original diagnosis', () => {
  const failed={name:'startup-theme',status:'FAIL',error:{message:'Navigation timeout'}};
  const tests=[failed];
  recordUnrun(tests,['startup-theme','draw-save'],'Earlier stage failed');
  assert.deepEqual(tests,[failed,{name:'draw-save',status:'NOT_RUN',reason:'Earlier stage failed'}]);
});

test('a hung browser command fails on its deadline instead of passing or retrying', async () => {
  const {withDeadline}=await import('./acceptance_diagnostics.mjs');
  let calls=0;
  await assert.rejects(withDeadline(()=>{
    calls++;
    return new Promise(()=>{});
  },10,'browser evaluation'),/Deadline exceeded: browser evaluation/);
  assert.equal(calls,1);
  assert.equal(await withDeadline(()=>42,100,'browser evaluation'),42);
});

test('focused functional runs omit theme but preserve scenario prerequisites', async () => {
  const {scenarioPlan,isSessionFailure}=await import('./acceptance_diagnostics.mjs');
  const names=['startup-theme','draw-save','tools-history-layers','image-exports'];
  assert.deepEqual(scenarioPlan(names,'image-exports'),names.slice(1));
  assert.deepEqual(scenarioPlan(names,'startup-theme'),['startup-theme']);
  assert.throws(()=>scenarioPlan(names,'missing'),/Unknown scenario/);
  assert.equal(isSessionFailure(Error('Timed out: visible semantics: Dark theme')),false);
  assert.equal(isSessionFailure(Error('Target page, context or browser has been closed')),true);
  assert.equal(isSessionFailure({protocol:{response:{error:'no such window'}}}),true);
});

test('semantic inventory finds overlay controls and retains rejected candidates', async () => {
  const {runInNewContext}=await import('node:vm');
  const {semanticInventory}=await import('./browser_semantics.mjs');
  function element(textContent,{role,label,left=10,right=100,hidden=false,shadowRoot}={}) {
    const attributes={role,'aria-label':label};
    return {textContent,tagName:'FLT-SEMANTICS',shadowRoot,
      getAttribute:key=>attributes[key]??null,closest:()=>hidden,
      getBoundingClientRect:()=>({left,right,top:30,bottom:60,width:right-left,height:30})};
  }
  const actual=element('ignored',{role:'radio',label:'Dark  theme'});
  const overlay={querySelectorAll:()=>[element('Dark theme',{left:200,right:220}),actual]};
  const document={querySelectorAll:()=>[
    element('Dark theme',{right:30}),
    element('Dark theme',{role:'radio',hidden:true}),
    element('',{shadowRoot:overlay}),
  ]};
  const context={document,innerWidth:120,innerHeight:110,devicePixelRatio:2,getComputedStyle:()=>({})};
  const inventory=runInNewContext(`(${semanticInventory})({label:'Dark theme'})`,context);
  assert.equal(inventory.target.role,'radio');
  assert.equal(inventory.target.x,55);
  assert.ok(inventory.controls.some(control=>control.rejection==='outside viewport'));
  assert.ok(inventory.controls.some(control=>control.rejection==='hidden semantics'));
  assert.equal(runInNewContext(`(${semanticInventory})({label:'Missing'})`,context).target,null);
});

test('restoration rejects missing projects, changed revisions and altered logical content', async () => {
  const {assertRestored}=await import('./acceptance_diagnostics.mjs');
  const row={id:'one',name:'Untitled',revision:2,modified:'2026-12-09',text:'canonical'};
  assert.doesNotThrow(()=>assertRestored(row,{...row}));
  assert.throws(()=>assertRestored(row,null),/missing/);
  assert.throws(()=>assertRestored(row,{...row,revision:1}),/revision changed/);
  assert.throws(()=>assertRestored(row,{...row,text:'altered'}),/text changed/);
});

test('project discovery excludes similarly named management actions and a different project', async () => {
  const {runInNewContext}=await import('node:vm');
  const {semanticInventory}=await import('./browser_semantics.mjs');
  const element=(name,role)=>({
    tagName:'FLT-SEMANTICS',textContent:name,closest:()=>null,
    getAttribute:key=>key==='role'?role:null,
    getBoundingClientRect:()=>({left:10,top:20,right:100,bottom:60,width:90,height:40}),
  });
  const project=element('UntitledSaved revision 2 · 12/9', 'button');
  const elements=[element('Manage Untitled','button'),element('Untitled copySaved revision 0','button'),project];
  const context={document:{querySelectorAll:()=>elements},innerWidth:120,innerHeight:100,
    devicePixelRatio:1,getComputedStyle:()=>({})};
  const evaluate=options=>runInNewContext(`(${semanticInventory})(${JSON.stringify(options)})`,context);
  assert.equal(evaluate({label:'Untitled',projectRow:true}).target.name,project.textContent);
  assert.equal(evaluate({label:'Missing',projectRow:true}).target,null);
});

test('toolbar discovery excludes groups and waits for an exact button to settle', async () => {
  const {runInNewContext}=await import('node:vm');
  const {semanticInventory,settledButton}=await import('./browser_semantics.mjs');
  const rectangle=(name,role,left,width)=>({
    tagName:'FLT-SEMANTICS',textContent:name,closest:()=>null,
    getAttribute:key=>key==='role'?role:null,
    getBoundingClientRect:()=>({left,top:8,right:left+width,bottom:48,width,height:40}),
  });
  let elements=[rectangle('BackUntitledExport imageExport editable backup',null,288,1200)];
  const context={document:{querySelectorAll:()=>elements},innerWidth:1200,innerHeight:900,
    devicePixelRatio:1,getComputedStyle:()=>({})};
  const lookup=label=>runInNewContext(`(${semanticInventory})(${JSON.stringify({label,button:true})})`,context);
  assert.equal(lookup('Export image').target,null);
  elements.push(rectangle('Export image','button',1120,40));
  assert.equal(lookup('Export image').target.x,1140);
  elements=[rectangle('Back','button',37,40)];
  const moving=lookup('Back');
  elements=[rectangle('Back','button',8,40)];
  const settled=lookup('Back');
  assert.equal(settledButton(moving.target,settled.target,settled.viewport),null);
  assert.equal(settledButton(settled.target,settled.target,settled.viewport).x,28);
});

test('original and same-name restored copy are distinguished by listed revision', async () => {
  const {runInNewContext}=await import('node:vm');
  const {semanticInventory}=await import('./browser_semantics.mjs');
  const context={innerWidth:900,innerHeight:600,devicePixelRatio:1,getComputedStyle:()=>({}),
    document:{querySelectorAll:()=>[9,0].map((revision,index)=>({
      tagName:'FLT-SEMANTICS',textContent:`Untitled Saved revision ${revision} · Dec 12, 2026`,
      closest:()=>null,getAttribute:key=>key==='role'?'button':null,
      getBoundingClientRect:()=>({left:20,top:100+index*64,right:700,bottom:160+index*64,width:680,height:60}),
    }))}};
  const evaluate=revision=>runInNewContext(
    `(${semanticInventory})({label:'Untitled',projectRow:true,revision:${revision}})`,context);
  assert.match(evaluate(0).target.name,/Saved revision 0/);
  assert.match(evaluate(9).target.name,/Saved revision 9/);
  assert.equal(evaluate(1).target,null);
});
