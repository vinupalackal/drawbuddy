import {crc32} from 'node:zlib';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawnSync} from 'node:child_process';
import {mkdtemp,readFile,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parseArgs,chooseDevice,testIdentity,makeShadow,interpretFlutter,unsuccessful,junit,executionFailure,markdownReport,layoutScreenshot,corruptFixtureHead,validateLifecycleCheckpoints,summarizeSemanticsProbe} from './native_acceptance_core.mjs';
import {iosSemanticsBuildSettings,collectSemanticsProbe} from "./native_drivers.mjs";


test('CLI expands only supported focus scopes and rejects ambiguous arguments',()=>{
  assert.deepEqual(parseArgs(['--platform','all','--scenario','layout']).selected,['N08','N09','N10','N11']);
  assert.deepEqual(parseArgs(['--platform','ios','--scenario','N07','--preflight']).selected,['N07']);
  for (const args of [[],['--platform','ios','--scenario','N27'],['--platform','all','--device','one'],
    ['--platform','ios','--platform','ios'],['--platform','ios','--device','--preflight']]) {
    assert.throws(()=>parseArgs(args));
  }
});

test('device selection rejects physical, offline and ambiguous targets',()=>{
  const rejected={id:'owner-phone',virtual:false,ready:true};
  const eligible={id:'emulator-5554',virtual:true,ready:true};
  assert.equal(chooseDevice('android',rejected.id,[rejected,eligible]),null);
  assert.equal(chooseDevice('android',null,[eligible]),eligible);
  assert.throws(()=>chooseDevice('android',null,[eligible,{...eligible,id:'emulator-5556'}]),/Multiple/);
});

test('shadow project changes test identity and preserves owner source',async ()=>{
  const root=await mkdtemp(join(tmpdir(),'native-isolation-test-'));
  try {
    const source=join(root,'repo');
    const work=join(root,'work');
    const config='android/app/build.gradle.kts';
    await mkdir(join(source,'app','android','app'),{recursive:true});
    await mkdir(join(source,'packages'),{recursive:true});
    const file=join(source,'app',config);
    const original='applicationId = "app.drawbuddy.draw_buddy"';
    await writeFile(file,original);
    await assert.rejects(makeShadow(source,work,'android','app.drawbuddy.draw_buddy'));
    const id=testIdentity('android','001122334455');
    const shadow=await makeShadow(source,work,'android',id);
    assert.match(await readFile(join(shadow,config),'utf8'),/app\.drawbuddy\.acceptance\.r001122334455/);
    assert.equal(await readFile(file,'utf8'),original);
  } finally {
    await rm(root,{recursive:true,force:true});
  }
});

test('unrelated markers and missing evidence cannot pass; blocked records fail aggregate',()=>{
  const id=testIdentity('ios','001122334455');
  const log='NATIVE_ACCEPTANCE '+JSON.stringify({scenario:'N08',completed:true,applicationId:id});
  assert.equal(interpretFlutter(0,log,'N08',id).status,'PASS');
  assert.equal(interpretFlutter(0,log,'N08',id+'a').status,'FAIL');
  assert.equal(interpretFlutter(1,log,'N08',id).status,'FAIL');
  assert.equal(interpretFlutter(0,'','N08',id).status,'FAIL');
  const rows=[{id:'N07',platform:'ios',selected:true,status:'BLOCKED_UNSUPPORTED',reason:'a < b'}];
  assert.equal(unsuccessful(rows,false),true);
  assert.match(junit(rows),/a &lt; b/);
  assert.equal(unsuccessful([{...rows[0],status:'NOT_RUN'}],true),false);
});

test('actual runner responds to help and rejects unsupported flags',()=>{
  const help=spawnSync(process.execPath,['app/tool/native_acceptance.mjs','--help'],{encoding:'utf8'});
  assert.equal(help.status,0);
  assert.match(help.stdout,/--scenario/);
  const invalid=spawnSync(process.execPath,['app/tool/native_acceptance.mjs','--platform','mobile'],{encoding:'utf8'});
  assert.equal(invalid.status,2);
});


test('duplicate XCTest product is reported as a build failure before interaction',()=>{
  const result=executionFailure([
    'error: Multiple commands produce /Runner.app/PlugIns/.xctest',
    'Testing cancelled because the build failed.',
  ].join('\n'),{driver:'XCUITest',stage:'XCTest execution',evidenceFile:'ios-N07-xctest.log',exitCode:65});
  assert.equal(result.diagnostic.classification,'build infrastructure');
  assert.equal(result.diagnostic.interactionReached,false);
  assert.match(result.reason,/Multiple commands produce/);
  assert.match(markdownReport([{platform:'ios',id:'N07',selected:true,...result}],{}),/ios-N07-xctest.log/);
});

test('landscape prerequisites and actual layout assertions have distinct verdicts',()=>{
  const error='EXCEPTION CAUGHT BY FLUTTER TEST FRAMEWORK\nExpected: portrait\nActual: landscape';
  const interpret=log=>interpretFlutter(1,log,'N08','isolated');
  assert.equal(interpret('NATIVE_ACCEPTANCE_PREREQUISITE portrait still pending\n'+error).status,'BLOCKED_ENVIRONMENT');
  const layout=interpret('NATIVE_ACCEPTANCE_INTERACTION layout assertions started\n'+error);
  assert.equal(layout.status,'FAIL');
  assert.equal(layout.diagnostic.interactionReached,true);
  assert.match(layout.reason,/Expected: portrait Actual: landscape/);
});


test('layout screenshot survives uninstall and rejects missing or foreign chunks',()=>{
  const id='app.drawbuddy.acceptance.r123456789abc';
  const png=Buffer.from('89504e470d0a1a0a','hex');
  const encoded=png.toString('base64');
  const first=`NATIVE_ACCEPTANCE_PNG ${id} N08 0/2 ${encoded.slice(0,4)}`;
  const second=`NATIVE_ACCEPTANCE_PNG ${id} N08 1/2 ${encoded.slice(4)}`;
  assert.deepEqual(layoutScreenshot(second+'\n'+first,'N08',id),png);
  assert.throws(()=>layoutScreenshot(first,'N08',id),/incomplete/);
  assert.throws(()=>layoutScreenshot(first+'\n'+second,'N09',id),/incomplete/);
});


test('batch selection includes all canonical scenarios and preserves focused scopes',()=>{
  const defaults=parseArgs(['--platform','ios','--batch']);
  assert.ok(defaults.selected.includes('N26'));
  assert.equal(defaults.selected.length,26);
  assert.ok(defaults.selected.includes('N19'));
  assert.deepEqual(parseArgs(['--platform','ios','--batch','--scenario','N08']).selected,['N08']);
  assert.throws(()=>parseArgs(['--platform','ios','--batch','--preflight']));
});

test('native recovery fault mutates only the verified isolated head checksum',()=>{
  const project='ab'.repeat(16);
  const envelope=revision=>{
    const data=JSON.stringify({id:project,schema:1,revision});
    return {project:data,crc32:crc32(Buffer.from(data)).toString(16).padStart(8,'0')};
  };
  const [head,predecessor]=[envelope(2),envelope(1)];
  const original={owner:'fixture',until:0,row:{id:project,revision:2,text:JSON.stringify(head),previous:JSON.stringify(predecessor)}};
  const identity={project,head:head.crc32,predecessor:predecessor.crc32};
  const damaged=JSON.parse(corruptFixtureHead(JSON.stringify(original),identity,crc32));
  assert.notEqual(JSON.parse(damaged.row.text).crc32,head.crc32);
  assert.equal(JSON.parse(damaged.row.text).project,head.project);
  damaged.row.text=original.row.text;
  assert.deepEqual(damaged,original);
  assert.throws(()=>corruptFixtureHead(JSON.stringify(original),{...identity,project:'cd'.repeat(16)},crc32),/identity/);
  assert.throws(()=>corruptFixtureHead(JSON.stringify(original),{...identity,predecessor:'ffffffff'},crc32),/checksum/);
});

test('lifecycle evidence rejects reused counters and separates N15 from N16 edits',()=>{
  const project='a'.repeat(32);
  const observation=(stage,revision=1,pauses=0,resumes=0,checksum='abcd1234',ink=1)=>
    ({stage,project,revision,pauses,resumes,checksum,ink,hash:revision*10,saved:1});
  const baseline=observation('baseline');
  const first=observation('resumed-1',1,1,1);
  const second=observation('resumed-2',1,2,2);
  assert.equal(validateLifecycleCheckpoints('N15',[baseline,first,second]).last.revision,1);
  assert.throws(()=>validateLifecycleCheckpoints('N15',[baseline,first,{...second,pauses:1,resumes:1}]),/transition counters/);
  assert.throws(()=>validateLifecycleCheckpoints('N15',[baseline,first,{...second,project:'b'.repeat(32)}]),/single isolated project/);
  assert.throws(()=>validateLifecycleCheckpoints('N15',[baseline,first,{...second,checksum:'deadbeef'}]),/committed drawing/);
  const edited=observation('edited',2,1,1,'badccafe',2);
  assert.equal(validateLifecycleCheckpoints('N16',[baseline,first,edited]).last.revision,2);
  assert.throws(()=>validateLifecycleCheckpoints('N16',[baseline,first,{...edited,revision:1}]),/new committed revision/);
  assert.throws(()=>validateLifecycleCheckpoints('N15',[baseline,first,edited]),/sequence/);
});

test('XCTest explicit foreground failure is an assertion, not an infrastructure failure',()=>{
  const log=[
    "Test Case '-[NativeAcceptanceUITests.NativeAcceptanceUITests testBackgroundRecovery]' started.",
    'NATIVE_ACCEPTANCE_INTERACTION background and foreground cycle 2',
    '/tmp/NativeAcceptanceUITests.swift:136: error: -[NativeAcceptanceUITests.NativeAcceptanceUITests testBackgroundRecovery] : failed - Foreground Studio canvas missing',
  ].join('\n');
  const verdict=executionFailure(log,{driver:'XCUITest',stage:'XCTest execution',evidenceFile:'xctest.log',exitCode:65});
  assert.equal(verdict.status,'FAIL');
  assert.equal(verdict.diagnostic.classification,'test assertion');
  assert.equal(verdict.diagnostic.interactionReached,true);
});

test('semantics probe distinguishes Flutter canvas publication from missing foreground frames',()=>{
  const identity='app.drawbuddy.acceptance.r123456789abc';
  const record=(stage,semanticsEnabled=true,canvas=true)=>
    ({identity,stage,semanticsEnabled,platformSemanticsEnabled:false,canvas,home:false});
  const parse=rows=>summarizeSemanticsProbe(rows.map(row=>JSON.stringify(row)).join('\n'),identity);
  assert.equal(parse([record('retained'),record('resumed:before-frame'),record('resumed:after-frame')]).foreground[0],
    'FLUTTER_CANVAS_PRESENT');
  assert.equal(parse([record('retained'),record('resumed:before-frame')]).foreground[0],
    'NO_POST_RESUME_FRAME_OBSERVED');
  assert.equal(parse([record('retained'),record('resumed:before-frame'),record('resumed:after-frame',true,false)]).foreground[0],
    'FLUTTER_CANVAS_ABSENT');
  assert.throws(()=>parse([{...record('retained'),identity:'app.drawbuddy.drawBuddy'}]),/identity/);
});

test('native container sample separates absent root, absent canvas, and truncated traversal',()=>{
  const identity='app.drawbuddy.acceptance.r123456789abc';
  const frame={identity,semanticsEnabled:true,platformSemanticsEnabled:true,canvas:true,home:false};
  const parse=nativeAX=>summarizeSemanticsProbe([
    {...frame,stage:'resumed:before-frame'},
    {...frame,stage:'resumed:after-frame',nativeAX},
  ].map(JSON.stringify).join('\n'),identity).nativeForeground;
  assert.deepEqual(parse(undefined),undefined);
  assert.deepEqual(parse('ROOT_ABSENT'),['ROOT_ABSENT']);
  assert.deepEqual(parse('CANVAS_ABSENT'),['CANVAS_ABSENT']);
  assert.deepEqual(parse('CANVAS_PRESENT'),['CANVAS_PRESENT']);
  assert.deepEqual(parse('TRAVERSAL_LIMIT'),['TRAVERSAL_LIMIT']);
  assert.throws(()=>parse('PASS'),/Invalid semantics probe/);
});

test('only isolated iOS lifecycle builds explicitly compile the Swift semantics recorder',()=>{
  const enabled=['SWIFT_ACTIVE_COMPILATION_CONDITIONS=$(inherited) DRAW_BUDDY_ACCEPTANCE_PROBE'];
  assert.deepEqual(iosSemanticsBuildSettings('N15'),[enabled[0]+' DRAW_BUDDY_N15_LOOKUP']);
  assert.deepEqual(iosSemanticsBuildSettings('N16'),enabled);
  for (const id of ['N13','N14','N17','N18','N26']) assert.deepEqual(iosSemanticsBuildSettings(id),[]);
});

test('isolated probe can be collected after failed XCTest and identifies a missing artifact stage',async()=>{
  const identity='app.drawbuddy.acceptance.r123456789abc';
  const args={id:'N15',identity,device:'owned-simulator',
    run:async (_label,_exe,command)=>{
      assert.equal(command.at(-2),identity);
      return {code:0,stdout:'/isolated-container\n'};
    },
    stat:async path=>{
      assert.match(path,/^\/isolated-container\/Library\/Application Support\/acceptance-semantics.ndjson$/);
      return {size:100,isFile:()=>true};
    },
    read:async()=>JSON.stringify({identity,stage:'retained',semanticsEnabled:true,
      platformSemanticsEnabled:false,canvas:false,home:false}),
    writeLog:async label=>assert.equal(label,'semantics-probe'),
  };
  const failure=executionFailure("Test Case '-[Suite testBackgroundRecovery]' started.\n/tmp/test.swift:136: error: -[Suite testBackgroundRecovery] : failed - Foreground Studio canvas missing",
    {driver:'XCTest',stage:'test',evidenceFile:'test.log',exitCode:65});
  const combined={...failure,semanticsProbe:await collectSemanticsProbe(args)};
  assert.equal(combined.status,'FAIL');
  assert.equal(combined.semanticsProbe.retentionObserved,true);
  assert.deepEqual(await collectSemanticsProbe({...args,stat:async()=>{throw Object.assign(Error('missing'),{code:'ENOENT'});}}),
    {stage:'read-artifact',error:'ENOENT'});
});

test('failed N15 preserves identity-bound lease observations separately from acceptance',async()=>{
  const {collectFailedN15Lease}=await import('./native_drivers.mjs');
  const identity='app.drawbuddy.acceptance.r123456789abc', project='a'.repeat(32);
  const record={identity,project,before:{project},after:{project}};
  const log='NATIVE_ACCEPTANCE_LIFECYCLE '+JSON.stringify({stage:'baseline',project});
  const args={identity,device:'owned-simulator',log,
    run:async (_label,_exe,command)=>{
      assert.equal(command.at(-2),identity);
      return {code:0,stdout:'/isolated-container\n'};
    },
    stat:async()=>({isFile:()=>true,size:100}),
    read:async path=>{
      assert.match(path,/^\/isolated-container\/Library\/Application Support\/acceptance-lease.ndjson$/);
      return JSON.stringify(record);
    },
    writeLog:async (label,raw)=>{
      assert.equal(label,'failed-lifecycle-lease');
      assert.deepEqual(JSON.parse(raw),record);
    },
  };
  const partialLease=await collectFailedN15Lease(args);
  assert.deepEqual(partialLease,{kind:'partial-diagnostic',project,eventCount:1,artifact:'ios-N15-failed-lifecycle-lease.log'});
  const report=markdownReport([{platform:'ios',id:'N15',status:'FAIL',reason:'Canvas missing',partialLease}],{});
  assert.match(report,/N15 FAIL/);
  assert.match(report,/ios-N15-failed-lifecycle-lease\.log/);
  assert.equal((await collectFailedN15Lease({...args,log:''})).stage,'identify-baseline');
  assert.equal((await collectFailedN15Lease({...args,read:async()=>JSON.stringify({...record,project:'b'.repeat(32)})})).stage,'validate-artifact');
  assert.equal((await collectFailedN15Lease({...args,stat:async()=>({isFile:()=>true,size:256001})})).stage,'read-artifact');
  assert.equal((await collectFailedN15Lease({...args,stat:async()=>{throw Object.assign(Error(),{code:'ENOENT'});}})).error,'ENOENT');
});
