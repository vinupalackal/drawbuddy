import {mkdtemp,mkdir,readFile,writeFile,rm,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {executeNative} from './native_drivers.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crc32} from 'node:zlib';
import {validateOperatorPan, collectOperatorPan, cleanupOperatorPan} from './n07_operator.mjs';
import {validateN07Trace} from './n07_gestures.mjs';
import {parseArgs} from './native_acceptance_core.mjs';

const identity='app.drawbuddy.acceptance.r123456789abc';
const project='1'.repeat(32);
const baselineID='2'.repeat(32), finalID='3'.repeat(32), secondID='5'.repeat(32);
function envelope(revision,strokes) {
  const logical=JSON.stringify({schema:1,id:project,revision,layers:[{id:'layer',strokes}]});
  return JSON.stringify({project:logical,crc32:crc32(Buffer.from(logical)).toString(16).padStart(8,'0')});
}
const originals=[{id:baselineID,points:[[10,10]]},{id:secondID,points:[[20,20]]}];
const previous=envelope(2,originals);
const head=envelope(3,[...originals,{id:finalID,points:[[80,100],[84,105]]}]);
const checksum=JSON.parse(previous).crc32;
const frame=[10,20,200,200];
function fixture() {
  const before={frame,project,revision:2,saved:1,checksum,ink:2,hash:10,strokeIDs:[baselineID,secondID],
    originX:0,originY:0,panX:0,panY:0,scale:1,zoom:1,activeTouches:0,contacts:2,gestures:8,cancels:6,dpr:3};
  const after={...before,originX:20,panX:20,gestures:9,cancels:7};
  const drawn={...after,revision:3,checksum:JSON.parse(head).crc32,ink:3,priorHash:10,strokeIDs:[baselineID,secondID,finalID],
    pointX:100,pointY:100,lastX:80,lastY:100};
  const raw=[[1,'began',1,80],[2,'began',2,140],[1,'moved',3,100],[2,'moved',3,160],
    [1,'ended',4,100],[2,'ended',4,160]];
  return {identity,before,after,drawn,scriptedControl:before,
    trace:{identity,session:identity+'.n07-pan',space:'UIKit screen points',stop:'released',pairs:[{time:3,contacts:[{id:1,x:100,y:120},{id:2,x:160,y:120}]}],events:raw.map(([id,phase,time,x])=>
      ({id,phase,time,x,y:120,type:'direct'}))},
    row:{id:project,revision:3,previous,text:head}};
}

test('operator mode is restricted to focused iOS N07',()=>{
  const args=['--platform','ios','--scenario','N07','--operator-pan'];
  assert.equal(parseArgs(args).operatorPan,true);
  assert.throws(()=>parseArgs([...args,'--batch']));
  assert.throws(()=>parseArgs(['--platform','android','--scenario','N07','--operator-pan']));
});

test('operator pan accepts overlapping direct touch translation and durable exact append',()=>{
  const evidence=validateOperatorPan(fixture());
  assert.deepEqual(evidence.midpointDelta,[20,0]);
  assert.deepEqual(evidence.strokePoint.expected,[80,100]);
});
test('operator pan rejects invalid contacts, geometry, state and isolation',()=>{
  for (const change of [
    x=>x.trace.events=x.trace.events.filter(e=>e.id===1),
    x=>x.trace.events[1].id=1,
    x=>x.trace.events.shift(),
    x=>x.trace.events.pop(),
    x=>x.trace.events[2].time=0,
    x=>x.trace.events[1].time=5,
    x=>x.trace.events[0].type='indirect',
    x=>x.trace.events[4].phase='cancelled',
    x=>x.trace.events.forEach(e=>{e.x=e.id===1?80:140;}),
    x=>x.trace.events[5].x=120,
    x=>x.trace.events[5].x=170,
    x=>x.trace.pairs[0].contacts[1].x+=10,
    x=>x.after.scale=1.2,
    x=>x.after.originX=50,
    x=>x.after.panX=50,
    x=>x.after.hash=90,
    x=>x.after.ink=3,
    x=>x.drawn.priorHash=90,
    x=>x.drawn.lastX=60,
    x=>x.trace.session='stale',
    x=>x.row.id='4'.repeat(32),
    x=>x.row.previous=head,
    x=>delete x.drawn,
  ]) {
    const input=fixture();
    change(input);
    assert.throws(()=>validateOperatorPan(input));
  }
});

test('operator orchestration preserves timeout, cancellation and evidence failures',async()=>{
  const x=fixture();
  const options={identity,writeLog:async()=>{},run:async()=>({code:1,stdout:'',stderr:'missing'}),
    recover:async()=>{throw Error('missing trace');}};
  for (const [message,status] of [['cancelled','NOT_RUN'],['timeout','BLOCKED_UNAVAILABLE'],
    ['probe-unavailable','BLOCKED_ENVIRONMENT']]) {
    const result=await collectOperatorPan({...options,log:'N07_PAN_OUTCOME '+message});
    assert.equal(result.status,status);
  }
  const result=await collectOperatorPan({...options,
    log:'N07_PAN_OUTCOME completed\nN07 control-zoom '+JSON.stringify(x.before)+'\nN07_PAN before '+JSON.stringify(x.before)});
  assert.equal(result.status,'FAIL');
  assert.match(result.reason,/missing trace/);
});

test('operator orchestration replays transcript, raw trace, and independent repository readback',async()=>{
  const x=fixture();
  const log=['N07_PAN_OUTCOME completed','N07 control-zoom '+JSON.stringify(x.before),
    ...['before','after','drawn'].map(stage=>'N07_PAN '+stage+' '+JSON.stringify(x[stage]))].join('\n');
  const result=await collectOperatorPan({identity,log,writeLog:async()=>{},recover:async()=>({trace:x.trace,row:x.row})});
  assert.equal(result.status,'PASS');
  assert.deepEqual(result.evidence.midpointDelta,[20,0]);
  x.trace.events=x.trace.events.filter(event=>event.id===1);
  const unsupported=await collectOperatorPan({identity,log,writeLog:async()=>{},recover:async()=>({trace:x.trace,row:x.row})});
  assert.equal(unsupported.status,'BLOCKED_UNSUPPORTED');
});

test('cleanup removes only the exact owned app and runner and detects residual installations',async()=>{
  const runner=identity+'.uitests.xctrunner';
  const unrelated=identity+'.unrelated';
  for (const leaveRunner of [false,true]) {
    const ids=new Set([identity,runner,unrelated]);
    const outcome=await cleanupOperatorPan({identity,device:'sim',run:async (_label,tool,args)=>{
      if (tool==='plutil') return {code:0,stdout:JSON.stringify(Object.fromEntries([...ids].map(id=>[id,{}])))};
      if (args[1]==='uninstall' && (args[3]!==runner || !leaveRunner)) ids.delete(args[3]);
      return {code:0,stdout:'{}'};
    }});
    assert.equal(outcome.status,leaveRunner?'FAIL':'PASS');
    assert.equal(ids.has(unrelated),true);
  }
});

test('complete driver replay binds the scripted and operator stages and verifies installed bytes and cleanup',async t=>{
  const recorded=JSON.parse(await readFile(new URL('./fixtures/n07/iB1nwF.json',import.meta.url),'utf8'));
  const input=fixture();
  const lines=recorded.observations.map(([stage,record])=>{
    const checkpoint={...record,project,checksum:record.revision===1?'11111111':input.before.checksum,
      strokeIDs:record.revision===1?[baselineID]:[baselineID,secondID]};
    if (stage==='control-zoom') {
      Object.assign(input.before,checkpoint);
      Object.assign(input.after,checkpoint,{panX:checkpoint.panX+20,originX:checkpoint.originX+20,
        gestures:checkpoint.gestures+1,cancels:checkpoint.cancels+1});
      Object.assign(input.drawn,{panX:input.after.panX,panY:input.after.panY,
        originX:input.after.originX,originY:input.after.originY,scale:checkpoint.scale,zoom:checkpoint.zoom,
        gestures:input.after.gestures,cancels:input.after.cancels,priorHash:checkpoint.hash});
    }
    return 'N07 '+stage+' '+JSON.stringify(checkpoint);
  });
  input.drawn.lastX=(input.drawn.pointX-input.after.originX)/input.after.scale;
  input.drawn.lastY=(input.drawn.pointY-input.after.originY)/input.after.scale;
  const row={...input.row,text:envelope(3,[...originals,{id:finalID,points:[
    [input.drawn.lastX,input.drawn.lastY],[input.drawn.lastX+1,input.drawn.lastY+1],
  ]}])};
  input.drawn.checksum=JSON.parse(row.text).crc32;
  const transcript=[...lines,'N07_PAN_OUTCOME completed',
    ...['before','after','drawn'].map(stage=>'N07_PAN '+stage+' '+JSON.stringify(input[stage]))].join('\n');
  for (const variant of ['pass','binary-drift','native-failure','cancelled','timeout']) {
    const temp=await realpath(await mkdtemp(join(tmpdir(),'operator-pan-replay-')));
    t.after(()=>rm(temp,{recursive:true,force:true}));
    const put=async (path,contents)=>{await mkdir(join(path,'..'),{recursive:true});await writeFile(path,contents);};
    const logs={};
    const root=join(temp,'build/native-acceptance-xcode/Build/Products/Debug-iphonesimulator');
    const appPaths=['Runner','Frameworks/App.framework/App'];
    const testPaths=['NativeAcceptanceUITests-Runner','PlugIns/NativeAcceptanceUITests.xctest/NativeAcceptanceUITests'];
    const runner=identity+'.uitests.xctrunner';
    const ids=new Set([identity,runner,identity+'.other']);
    const installedApp=join(temp,'installed/Runner.app');
    const installedTest=join(temp,'installed/NativeAcceptanceUITests-Runner.app');
    const support=join(temp,'data/Library/Application Support');
    await put(join(temp,'ios/Runner/AppDelegate.swift'),'GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)');
    await put(join(temp,'tool/native_drivers/ios/AcceptanceOperatorPan.swift'),'// probe fixture');
    await put(join(temp,'tool/native_drivers/ios/NativeAcceptanceUITests.swift'),'private let operatorPanEnabled = false');
    const trace=variant==='timeout'?{...input.trace,events:[],activeIDs:[],stop:'timeout',armedAt:1,finishedAt:61}:input.trace;
    await put(join(support,'acceptance-n07-pan.json'),JSON.stringify(trace));
    await put(join(support,'draw-buddy-projects',project+'.project'),JSON.stringify(row));
    for (const [bundle,installed,paths] of [
      ['Runner.app',installedApp,appPaths],['NativeAcceptanceUITests-Runner.app',installedTest,testPaths],
    ]) for (const path of paths) {
      await put(join(root,bundle,path),'fixture-'+path);
      await put(join(installed,path),variant==='binary-drift' && path===testPaths[1]?'other':'fixture-'+path);
    }
    const abort=new AbortController();
    const verdict=await executeNative({platform:'ios',app:temp,device:'sim',identity,id:'N07',
      operatorPan:true,abort:abort.signal,resultBundle:join(temp,'test.xcresult'),
      writeLog:async (label,data)=>{logs[label]=data;},
      command:async (tool,args)=>{
        const ok=stdout=>({code:0,stdout,stderr:''});
        if (tool==='ruby' && args[0].endsWith('configure_ui_test.rb')) {
          const source=await readFile(join(temp,'tool/native_drivers/ios/NativeAcceptanceUITests.swift'),'utf8');
          assert.match(source,/operatorPanEnabled = true/);
          await put(join(temp,'ios/NativeAcceptanceUITests.swift'),source);
        }
        if (args[0]==='xcodebuild') {
          if (variant==='cancelled') abort.abort();
          if (variant==='native-failure') return {code:65,stdout:'XCTAssertTrue failed - original native assertion',stderr:''};
          if (variant==='timeout') return ok([...lines,'N07_PAN_OUTCOME timeout'].join('\n'));
          return ok(transcript);
        }
        if (args[1]==='get_app_container') return ok(args.at(-1)==='data'?join(temp,'data'):args.at(-2)===runner?installedTest:installedApp);
        if (args[1]==='listapps') return ok('{}');
        if (args[1]==='uninstall') ids.delete(args[3]);
        if (tool==='plutil') return ok(JSON.stringify(Object.fromEntries([...ids].map(id=>[id,{}]))));
        return ok('');
      }});
    if (variant==='pass') {
      assert.equal(verdict.status,'PASS',verdict.reason);
      assert.equal(verdict.scripted.status,'BLOCKED_UNSUPPORTED');
      assert.equal(verdict.evidence.binaries.xctest[testPaths[1]].length,64);
    } else if (variant==='binary-drift') {
      assert.equal(verdict.status,'FAIL');
      assert.match(verdict.reason,/Built and installed pan binaries differ/);
      assert.ok(logs['operator-pan-contacts']);
    } else if (variant==='native-failure') {
      assert.equal(verdict.status,'FAIL');
      assert.match(verdict.reason,/original native assertion/);
    } else if (variant==='timeout') {
      assert.equal(verdict.status,'BLOCKED_UNAVAILABLE');
      assert.equal(verdict.operatorPan.directContacts,0);
      assert.ok(logs['operator-pan-contacts']);
    } else assert.equal(verdict.status,'NOT_RUN');
    assert.equal(verdict.cleanup.status,'PASS');
    assert.deepEqual([...ids],[identity+'.other']);
  }
});

test('jnBpWl replay attempts timeout evidence collection without upgrading missing evidence to zero contacts',async()=>{
  const saved=JSON.parse(await readFile(new URL('./fixtures/n07/jnBpWl.json',import.meta.url),'utf8'));
  const log=saved.transcript.join('\n');
  assert.equal(saved.traceArtifactPresent,false);
  assert.equal(validateN07Trace(log).evidence.nativePinch,'PASS');
  let attempted=0;
  const result=await collectOperatorPan({identity:saved.identity,log,writeLog:async()=>{},
    recover:async()=>{attempted++;throw Error('ENOENT operator pan contact trace');}});
  assert.equal(attempted,1);
  assert.equal(result.status,saved.status);
  assert.match(result.secondaryError,/ENOENT/);
  assert.equal(result.evidence?.directContacts,undefined);
});

test('timed-out sessions preserve zero, single active, and two partial direct contacts without passing',async()=>{
  for (let count=0;count<=2;count++) {
    const x=fixture();
    x.trace.stop='timeout';
    x.trace.events=x.trace.events.filter(event=>event.phase==='began').slice(0,count);
    x.trace.activeIDs=x.trace.events.map(event=>event.id);
    x.trace.armedAt=0;
    x.trace.finishedAt=60;
    const logs={};
    const result=await collectOperatorPan({identity,log:'N07_PAN_OUTCOME timeout',
      writeLog:async(name,data)=>{logs[name]=JSON.parse(data);},recover:async()=>({trace:x.trace})});
    assert.equal(result.status,'BLOCKED_UNAVAILABLE');
    assert.equal(result.evidence.directContacts,count);
    assert.equal(result.evidence.eventCount,count);
    assert.equal(result.evidence.armedAt,0);
    assert.equal(result.evidence.finishedAt,60);
    assert.equal(result.evidence.checks.find(check=>check.id==='pan').verdict,'NOT_RUN');
    assert.deepEqual(logs['operator-pan-contacts'].activeIDs,x.trace.activeIDs);
  }
});
