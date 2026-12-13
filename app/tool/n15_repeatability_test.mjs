import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {executeNative} from './native_drivers.mjs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {parseArgs} from './native_acceptance_core.mjs';
import {repeatN15} from './n15_repeatability.mjs';

const recorded=JSON.parse(readFileSync(new URL('./fixtures/n15-repeatability/recorded.json',import.meta.url),'utf8'));
const identity='app.drawbuddy.acceptance.r123456789abc';

function fixture({reuse=false,stale=false,drift=false,failed=false,reusedProject=false,replace=false,extraProject=false,foreignReadback=false,previousContainer=false,cleanupFailure=false,readbackError=false,postDrift=false,leftover=false,badInventory=false,runnerDrift=false,replay}={}) {
  const calls=[];
  const unrelated='app.drawbuddy.acceptance.r000000000000.uitests.xctrunner';
  const installed=new Set([unrelated]);
  const runner=identity+'.uitests.xctrunner';
  let installation=0,executed=false;
  const data=()=>replay && installation===1?(executed?replay.executed:replay.preinstall):'/installed/data-'+(reuse || (previousContainer && executed)?1:installation)+
    (replace && executed?'-xcode':'');
  const project=cycle=>replay && cycle===1?replay.store.project:String(reusedProject?1:cycle).repeat(32);
  return {calls,app:'/isolated/build',device:'simulator',identity,
    command:async (tool,args,{input}={})=>{
      if (tool==='plutil' && replay) {
        const result=spawnSync(tool,args,{input,encoding:'utf8'});
        return {...result,code:result.status};
      }
      if (tool==='plutil') {
        const ids=[...input.matchAll(/^ {4}"([^"]+)" =/gm)].map(match=>match[1]);
        return {code:badInventory?1:0,stdout:JSON.stringify(Object.fromEntries(ids.map(id=>[id,{}])))};
      }
      const verb=args[1];
      calls.push(verb);
      if (verb==='install') { installation++; executed=false; installed.add(identity); }
      if (verb==='uninstall') {
        assert.ok([runner,identity].includes(args.at(-1)));
        if (cleanupFailure && installation===2) return {code:1,stdout:'',stderr:'uninstall failed'};
        if (!leftover) installed.delete(args.at(-1));
      }
      if (verb==='listapps' && replay?.afterAppUninstall && installation===1 && executed) {
        // The captured inventory was taken after target removal while Xcode's
        // separate runner remained registered.
        if (installed.has(runner) && installed.delete(identity)) {
          return {code:0,stdout:replay.afterAppUninstall,stderr:''};
        }
      }
      const value=verb==='listapps'?'{\n'+[...installed].map(id=>
        `    "${id}" = { CFBundleIdentifier = "${id}"; };`).join('\n')+'\n}':verb==='get_app_container'
        ?(args.at(-1)==='app'?(args.at(-2)===runner?'/installed/NativeAcceptanceUITests-Runner.app':'/installed/Runner.app'):data()):'';
      return {code:0,stdout:value,stderr:''};
    },
    writeLog:async()=>{},
    list:async()=>executed?['.projects.lock',project(installation)+'.project',...(extraProject?['prior.project']:[])]:stale?['prior.project']:[],
    digest:async path=>{
      const changed=(drift || (postDrift && executed)) && installation===2 ||
        runnerDrift && path.startsWith('/installed/');
      if (changed && path.includes('.xctest/')) return 'changed';
      if (replay) {
        const entries=Object.entries({...replay.hashes.app,...replay.hashes.xctest});
        const basename=path.split('/').at(-1);
        const record=entries.find(([file])=>file.split('/').at(-1)===basename);
        assert.ok(record,'Unexpected replay executable');
        return record[1];
      }
      return 'original';
    },
    runCase:async (cycle,options)=>{
      calls.push(options.buildOnly?'build':'execute-'+cycle);
      assert.deepEqual(options,cycle?{prebuilt:true}:{buildOnly:true});
      if (!cycle) return {status:'PASS'};
      executed=true;
      installed.add(runner);
      return {status:cycle===failed?'FAIL':'PASS'};
    },
    readProject:async cycle=>{
      if (readbackError && cycle===2) throw Error('missing lifecycle artifact');
      return {project:project(cycle),container:foreignReadback?'/foreign':replay && cycle===1?replay.readback:data()};
    },
  };
}

test('same-binary mode only accepts the focused iOS N15 command',()=>{
  const options=['--platform','ios','--scenario','N15','--repeat-n15'];
  assert.equal(parseArgs(options).repeat,true);
  assert.throws(()=>parseArgs([...options,'--batch']));
  assert.throws(()=>parseArgs(['--platform','ios','--scenario','N16','--repeat-n15']));
});

test('one build runs three executions with distinct empty stores and unchanged hashes',async()=>{
  const input=fixture();
  const result=await repeatN15(input);
  assert.equal(result.status,'PASS');
  assert.deepEqual(input.calls.filter(call=>call==='build'||call.startsWith('execute-')),
    ['build','execute-1','execute-2','execute-3']);
  assert.equal(input.calls.filter(call=>call==='uninstall').length,6);
  assert.equal(new Set(result.repeatability.runs.map(row=>row.project)).size,3);
  assert.ok(result.repeatability.runs.every(row=>row.emptyProjectStore &&
    JSON.stringify(row.before)===JSON.stringify(row.after)));
  for (const row of result.repeatability.runs) {
    assert.deepEqual(row.installedAppBefore,result.repeatability.expected.app);
    assert.deepEqual(row.installedAppAfter,result.repeatability.expected.app);
  }
});

test('repeatability rejects binary drift, reused projects or data containers, and nonempty stores',async()=>{
  for (const [config,pattern] of [
    [{drift:true},/binary changed/],[{reuse:true},/container was reused/],
    [{badInventory:true},/inventory could not be decoded/],[{runnerDrift:true},/Executed XCTest binary changed/],
    [{previousContainer:true},/Executed data container was reused/],
    [{foreignReadback:true},/different data container/],
    [{stale:true},/not empty/],[{reusedProject:true},/project was reused/],
  ]) {
    const result=await repeatN15(fixture(config));
    assert.equal(result.status,'FAIL');
    assert.match(result.reason,pattern);
  }
  const result=await repeatN15(fixture({failed:2}));
  assert.equal(result.status,'FAIL');
  assert.deepEqual(result.repeatability.runs.map(row=>row.status),['PASS','FAIL','PASS']);
});

test('XCTest may replace the preinstalled container with a fresh one',async()=>{
  const result=await repeatN15(fixture({replace:true}));
  assert.equal(result.status,'PASS');
  assert.ok(result.repeatability.runs.every(row=>row.executedContainer!==row.container));
  const dirty=await repeatN15(fixture({replace:true,extraProject:true}));
  assert.equal(dirty.status,'FAIL');
  assert.match(dirty.reason,/exactly the test project/);
});

test('complete sequence preserves each native failure and verifies cleanup',async()=>{
  for (const failed of [1,2,3]) {
    const result=await repeatN15(fixture({failed,replace:true}));
    assert.equal(result.status,'FAIL');
    assert.deepEqual(result.repeatability.runs.map(row=>row.verdict.status),
      [1,2,3].map(cycle=>cycle===failed?'FAIL':'PASS'));
    assert.ok(result.repeatability.runs.every(row=>row.cleanup.status==='PASS'));
  }
});

test('readback, post-execution drift and cleanup failures preserve collected verdicts',async()=>{
  for (const [options,reason] of [[{readbackError:true},/missing lifecycle artifact/],
    [{postDrift:true},/binary changed during/],[{cleanupFailure:true},/uninstall/]]) {
    const result=await repeatN15(fixture(options));
    assert.equal(result.status,'FAIL');
    assert.match(result.reason,reason);
    const [first,second]=result.repeatability.runs;
    assert.equal(first.status,'PASS');
    assert.equal(second.verdict.status,'PASS');
    assert.notEqual(second.status,'PASS');
  }
  assert.match((await repeatN15(fixture({leftover:true}))).reason,/still installed/);
});

test('recorded cold-build timeout gets a separate bounded budget and blocks installation on timeout',async()=>{
  const saved=recorded.Z1Cp6E;
  for (const durationMs of [600001,1200001]) {
    const input=fixture();
    const commands=[];
    const runCase=input.runCase;
    input.runCase=(cycle,settings)=>cycle?runCase(cycle,settings):executeNative({
      platform:'ios',id:'N15',identity,app:input.app,device:input.device,
      resultBundle:'/isolated/build.xcresult',...settings,writeLog:input.writeLog,
      command:async (_tool,args,{limit}={})=>{
        commands.push(args);
        if (!args.includes('build-for-testing')) return {code:0,stdout:'',stderr:''};
        const timedOut=durationMs>limit && saved.timedOut;
        return {code:timedOut?1:0,stdout:'PrecompileModule '+saved.lastBuildLine,
          stderr:'',timedOut,durationMs,signal:timedOut?'SIGKILL':null};
      },
    });
    const result=await repeatN15(input);
    assert.equal(commands.filter(args=>args.includes('build-for-testing')).length,1);
    if (durationMs<1200000) {
      assert.equal(result.status,'PASS');
      assert.equal(result.repeatability.buildExecution.durationMs,durationMs);
      assert.equal(result.repeatability.runs.length,3);
    } else {
      assert.equal(result.status,'BLOCKED_ENVIRONMENT');
      assert.match(result.reason,/exceeded its 20-minute deadline/);
      assert.equal(result.buildExecution.signal,'SIGKILL');
      assert.deepEqual(result.repeatability.runs,[]);
      assert.deepEqual(input.calls,[]);
    }
  }
});


test('recorded simulator paths and residual runner inventory replay through all three runs',()=>{
  const saved=recorded.phGzAZ;
  assert.ok(saved.afterAppUninstall.includes(identity)); // Old substring check failed here.
  const decoded=spawnSync('plutil',['-convert','json','-o','-','--','-'],
    {input:saved.afterAppUninstall,encoding:'utf8'});
  assert.equal(decoded.status,0);
  const inventory=JSON.parse(decoded.stdout);
  assert.equal(Object.hasOwn(inventory,identity),false);
  assert.equal(Object.hasOwn(inventory,identity+'.uitests.xctrunner'),true);
  return Promise.all([recorded.hKbeWg,saved].map(async replay=>{
    assert.notEqual(replay.preinstall,replay.executed); // Old path equality check failed here.
    const result=await repeatN15(fixture({replay}));
    assert.equal(result.status,'PASS',result.reason);
    assert.equal(result.repeatability.runs[0].readbackContainer,replay.readback);
    assert.equal(result.repeatability.runs[0].project,replay.store.project);
    assert.deepEqual(result.repeatability.runs.map(row=>row.cleanup.status),['PASS','PASS','PASS']);
  }));
});
