import {crc32} from 'node:zlib';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawnSync} from 'node:child_process';
import {mkdtemp,readFile,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parseArgs,chooseDevice,testIdentity,makeShadow,interpretFlutter,unsuccessful,junit,executionFailure,markdownReport,layoutScreenshot,corruptFixtureHead} from './native_acceptance_core.mjs';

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
