import assert from 'node:assert/strict';
import {readFileSync} from "node:fs";
import {test} from 'node:test';
import {compareVariants,options,summarize} from '../run.mjs';

const device='6E81BFF0-034D-48E3-A4FE-4F233166C534';
const identity='app.drawbuddy.acceptance.r123456789abc';
test('experiment is bounded and requires an explicit simulator UUID',()=>{
  assert.deepEqual(options(['--device',device]),{device,cycles:6,firstDwell:32,preflight:false});
  assert.equal(options(['--device',device,'--cycles','12','--first-dwell','0']).cycles,12);
  for(const args of [[],['--device','physical-phone'],['--device',device,'--cycles','0'],
    ['--device',device,'--cycles','13'],['--device',device,'--first-dwell','61'],
    ['--device',device,'--device',device]]) assert.throws(()=>options(args));
});
const trace=(cycles, missing)=>cycles.map(cycle=>'REPRO_XCTEST '+JSON.stringify({cycle,uptime:cycle===0?2:38,elements:{
  'repro.button':true,'repro.canvas':cycle!==missing,'repro.uikit':true,
}})).join('\n');
const samples=[{identity,stage:'initial:after-frame',scene:0,generation:0},
  {identity,stage:'resumed:after-frame',scene:0,generation:5,uptime:36.5}].map(JSON.stringify).join('\n');
test('retains first failure and refuses to treat missing Dart frames as complete',()=>{
  assert.equal(summarize(trace([0,1]),samples,identity,1).complete,false);
  assert.equal(summarize(trace([0,1],1),samples,identity,1).firstMissing.cycle,1);
  assert.equal(summarize(trace([0,1]),'',identity,1).complete,false);
  assert.equal(summarize(trace([0,1]),samples,identity,2).complete,false);
  assert.throws(()=>summarize(trace([0,2]),samples,identity,2),/sequence/);
  assert.throws(()=>summarize(trace([0]),samples,'foreign',1),/Foreign/);
});

test('launch and unsolicited resume cannot certify a deliberate foreground cycle',()=>{
  const baseline=trace([0]);
  const publication={dartButton:true,dartCanvas:true,uikitButton:true,uikitCanvas:true,rootPresent:true,
    truncated:false,keyWindow:true,flutterViewHidden:false};
  const early=[{identity,...publication,stage:'initial:after-frame',scene:0,generation:0,uptime:1},
    {identity,stage:'resumed:after-frame',scene:0,generation:1,uptime:2},
    {identity,stage:'resumed:after-frame',scene:0,generation:7,uptime:5}].map(JSON.stringify).join('\n');
  const checkpoint=(stage,uptime,background)=>'REPRO_LIFECYCLE '+JSON.stringify({cycle:1,stage,uptime,background,foreground:stage==='foreground'});
  const interrupted=[baseline,checkpoint('background',3,true),checkpoint('dwell-end',35,false)].join('\n');
  const result=summarize(interrupted,early,identity,1);
  assert.equal(result.interruptedCycle,1);
  assert.equal(result.complete,false);
  assert.equal(result.completedCycles,0);
  const fakeComplete=[trace([0,1]),checkpoint('background',3,true),
    checkpoint('activate-request',36,false),checkpoint('foreground',37,false)].join('\n');
  assert.equal(summarize(fakeComplete,early,identity,1).complete,false);
  const timely=early+'\n'+JSON.stringify({identity,...publication,stage:'resumed:after-frame',scene:0,generation:9,uptime:36.5});
  assert.equal(summarize(fakeComplete,timely,identity,1).complete,true);
});

test('variant comparison rejects missing UIKit or recovery and keeps independent failures',()=>{
  assert.deepEqual(options(['--device',device,'--variants','route,paint,recovery']).variants,
    ['route','paint','recovery']);
  assert.throws(()=>options(['--device',device,'--variants','route,route']));
  assert.throws(()=>options(['--device',device,'--variants','route,unknown']));
  const events=['background','activate-request','foreground'].map((stage,index)=>
    'REPRO_LIFECYCLE '+JSON.stringify({cycle:1,stage,uptime:index+3,
      background:index===0,foreground:index===2})).join('\n');
  const output=trace([0,1])+'\n'+events;
  const publication={identity,variant:'recovery',scene:0,generation:1,dartButton:true,dartCanvas:true,
    uikitButton:true,uikitCanvas:true,rootPresent:true,truncated:false,keyWindow:true,flutterViewHidden:false};
  const rows=[{...publication,stage:'initial:after-frame',uptime:1},
    {...publication,stage:'resumed:after-frame',uptime:6}];
  const run=()=>summarize(output,rows.map(JSON.stringify).join('\n'),identity,1,'recovery');
  assert.equal(run().complete,false);
  rows.push({...publication,stage:'recovery:done',uptime:7});
  assert.equal(run().complete,true);
  rows[1].uikitCanvas=false;
  assert.equal(run().comparisons[0].published,false);
  assert.equal(run().complete,false);
  const variants=[{variant:'route',status:'PASS'},{variant:'paint',status:'FAIL'},
    {variant:'recovery',status:'PASS'}];
  assert.deepEqual(compareVariants(variants),{status:'INCOMPLETE',runs:variants});
});

test('route baseline is bound to completed entry and precedes background',()=>{
  const id='app.drawbuddy.acceptance.r1671321718c7';
  const publication={identity:id,variant:'route',scene:0,generation:0,dartButton:true,dartCanvas:true,
    uikitButton:true,uikitCanvas:true,rootPresent:true,truncated:false,keyWindow:true,flutterViewHidden:false};
  const events=['background','activate-request','foreground'].map((stage,index)=>
    'REPRO_LIFECYCLE '+JSON.stringify({cycle:1,stage,uptime:index+3,
      background:index===0,foreground:index===2})).join('\n');
  const output=trace([0,1])+'\n'+events;
  const rows=[{...publication,stage:'initial:after-frame',uptime:1,dartCanvas:false,uikitCanvas:false},
    {...publication,stage:'resumed:after-frame',uptime:6}];
  const run=()=>summarize(output,rows.map(JSON.stringify).join('\n'),id,1,'route');
  assert.equal(run().complete,false);
  assert.equal(run().firstEvidenceFailure,'Missing published route baseline before first background transition');
  rows.splice(1,0,{...publication,stage:'route:after-transition',uptime:2.5});
  assert.equal(run().complete,true);
  rows[1].uptime=3.1;
  assert.equal(run().complete,false);
  rows[1].uptime=2.5;
  rows[1].uikitCanvas=false;
  assert.equal(run().complete,false);
  rows[1].uikitCanvas=true;
  assert.equal(summarize(trace([0,1],1)+'\n'+events,rows.map(JSON.stringify).join('\n'),id,1,'route').complete,false);
});

test('route departure can establish publication when the transition sample is early',()=>{
  const file=name=>readFileSync(new URL('../../../app/results/accessibility-evidence-hTikzO/'+name,import.meta.url),'utf8');
  const report=JSON.parse(file('report.json'));
  const rows=file('probe.ndjson').trim().split('\n').map(line=>JSON.parse(line));
  const check=samples=>summarize(file('xctest.log'),samples.map(JSON.stringify).join('\n'),
    report.identity,report.config.cycles,'route');
  assert.equal(check(rows).complete,true);
  assert.equal(check(rows).baseline.stage,'inactive:before-frame');
  const departure=rows.findIndex(row=>row.stage==='inactive:before-frame');
  for(const change of [
    sample=>{sample.uptime=report.comparison.observations[0].uptime-1;},
    sample=>{sample.uptime=report.comparison.lifecycle[0].uptime+1;},
    sample=>{sample.scene=0;},
    sample=>{sample.uikitCanvas=false;},
  ]) {
    const invalid=structuredClone(rows);
    change(invalid[departure]);
    assert.equal(check(invalid).complete,false);
  }
});
