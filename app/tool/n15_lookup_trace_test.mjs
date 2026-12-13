import assert from 'node:assert/strict';
import {test} from 'node:test';
import {correlateN15Lookup} from './n15_lookup_trace.mjs';
import {markdownReport} from './native_acceptance_core.mjs';

const identity='app.drawbuddy.acceptance.r123456789abc';
const mark=(phase,uptime,fields={})=>({identity,key:'c1.'+phase,uptime,...fields});
const uikit=(phase,uptime,fields={})=>mark(phase,uptime,{kind:'uikit',sceneState:0,
  window:'w',view:'v',root:'r',viewHidden:false,accessibilityHidden:false,
  nativeAX:'CANVAS_PRESENT',...fields});
const log=marks=>marks.map(value=>'NATIVE_ACCEPTANCE_LOOKUP '+JSON.stringify(value)).join('\n');
const trace=rows=>rows.map(JSON.stringify).join('\n');
const marks=[mark('lookup-start',10),mark('lookup-end',20,{exists:false})];
const rows=[uikit('lookup-start',10.02),uikit('lookup-end',20.01)];
const read=(result=marks,samples=rows)=>correlateN15Lookup(log(result),trace(samples),identity)[0];

test('UIKit endpoint observations preserve the failed XCTest verdict',()=>{
  const cycle=read();
  assert.equal(cycle.observation,'UIKIT_PRESENT_AT_ENDPOINTS_XCTEST_MISSED');
  assert.equal(cycle.xctest,'MISSING');
  assert.match(markdownReport([{platform:'ios',id:'N15',status:'FAIL',
    lookupTrace:{artifact:'lookup.log',cycles:[cycle]}}],{}),/N15 FAIL[\s\S]+XCTEST_MISSED/);
});

test('diagnostic distinguishes disappearance and changed objects without inferring a cause',()=>{
  assert.equal(read(marks,[rows[0],uikit('lookup-end',20.01,{nativeAX:'CANVAS_ABSENT'})]).observation,
    'CANVAS_LOST_BETWEEN_ENDPOINTS');
  assert.equal(read(marks,[rows[0],uikit('lookup-end',20.01,{view:'different'})]).observation,
    'WINDOW_OR_VIEW_CHANGED');
  assert.equal(read(marks,[rows[0],uikit('lookup-end',20.01,{root:'different'})]).observation,
    'ROOT_IDENTITY_CHANGED');
  assert.equal(read([marks[0],mark('lookup-end',20,{exists:true})]).xctest,'OBSERVED');
});

test('missing, late, hidden or truncated samples are inconclusive; foreign and duplicate data are rejected',()=>{
  for (const samples of [[rows[0]],[rows[0],uikit('lookup-end',20.5)],
    [rows[0],uikit('lookup-end',20.01,{viewHidden:true})]]) {
    assert.equal(read(marks,samples).observation,'INCONCLUSIVE');
  }
  assert.notEqual(read(marks,[rows[0],uikit('lookup-end',20.01,{nativeAX:'TRAVERSAL_LIMIT'})]).observation,
    'UIKIT_PRESENT_AT_ENDPOINTS_XCTEST_MISSED');
  assert.throws(()=>read(marks,[{...rows[0],identity:'foreign'}]),/identity/);
  assert.throws(()=>read(marks,[rows[0],rows[0]]),/duplicate/);
});

test('collector keeps the marked XCTest result and reports absent app-side telemetry',async()=>{
  const {collectN15Lookup}=await import('./native_drivers.mjs');
  const args={identity,device:'booted-sim',log:log(marks),
    run:async (_label,_tool,argv)=>{
      assert.equal(argv.at(-2),identity);
      return {code:0,stdout:'/isolated-container\n'};
    },
    stat:async()=>({isFile:()=>true,size:300}),
    read:async path=>{
      assert.match(path,/isolated-container\/Library\/Application Support\/acceptance-lookup\.ndjson$/);
      return trace(rows);
    },
    writeLog:async label=>assert.equal(label,'lookup-trace'),
  };
  assert.equal((await collectN15Lookup(args)).cycles[0].xctest,'MISSING');
  const missing=await collectN15Lookup({...args,stat:async()=>{throw Object.assign(Error(),{code:'ENOENT'});}});
  assert.deepEqual(missing,{stage:'read-artifact',error:'ENOENT'});
});

test('terminal active UIKit absence with a fresh Dart canvas classifies lIN6lT',async()=>{
  const {readFileSync}=await import('node:fs');
  const file=name=>readFileSync(new URL('../../app/results/native-acceptance-lIN6lT/'+name,import.meta.url),'utf8');
  const report=JSON.parse(file('report.json'));
  const ownerIdentity=report.results.find(row=>row.selected).applicationIdentity;
  const raw=file('ios-N15-lookup-trace.log');
  const xctest=file('ios-N15-xctest.log');
  const [first,second]=correlateN15Lookup(xctest,raw,ownerIdentity);
  assert.equal(first.xctest,'OBSERVED');
  assert.equal(second.xctest,'MISSING');
  assert.equal(second.observation,'UIKIT_CANVAS_ABSENT_AT_FAILED_LOOKUP');
  const samples=raw.trim().split('\n').map(line=>JSON.parse(line));
  for (const change of [
    list=>list.filter(row=>!(row.kind==='dart' && row.key==='c2.lookup-end')),
    list=>list.map(row=>row.kind==='dart' && row.key==='c2.lookup-end'?{...row,uptime:row.uptime+1}:row),
    list=>list.map(row=>row.kind==='uikit' && row.key==='c2.lookup-end'?{...row,nativeAX:'TRAVERSAL_LIMIT'}:row),
  ]) {
    const result=correlateN15Lookup(xctest,trace(change(samples)),ownerIdentity);
    assert.equal(result[1].observation,'INCONCLUSIVE');
  }
});
