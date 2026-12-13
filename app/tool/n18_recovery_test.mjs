import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,realpath} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {crc32} from 'node:zlib';
import {executeN18, verifyAcquisition, verifyDelivery, verifyFixture, verifyRepository, preserveRecoveryFailure} from './n18_recovery.mjs';

const project='1'.repeat(32), neighbor='2'.repeat(32);
function envelope(id, revision) {
  const document=JSON.stringify({schema:1,id,revision,layers:[{strokes:Array.from({length:revision},
    (_,i)=>({id:String(i),points:[[i,i]]}))}]});
  return JSON.stringify({project:document,crc32:crc32(Buffer.from(document)).toString(16).padStart(8,'0')});
}
const previous=envelope(project,1), text=envelope(project,2);
const original=JSON.stringify({row:{id:project,revision:2,previous,text},owner:'old',until:1000});
const fixture={project,neighbor,predecessor:JSON.parse(previous).crc32,head:JSON.parse(text).crc32,
  neighborChecksum:JSON.parse(envelope(neighbor,1)).crc32};
const neighborBytes=JSON.stringify({row:{id:neighbor,revision:1,text:envelope(neighbor,1)}});
const files={[project]:original,[neighbor]:neighborBytes};

test('N18-DISC: app and simulator paths must match within each stage, and may move between stages',()=>{
  verifyRepository('/current','/current/Library/Application Support/draw-buddy-projects');
  verifyRepository('/replacement','/replacement/Library/Application Support/draw-buddy-projects');
  assert.throws(()=>verifyRepository('/replacement','/current/Library/Application Support/draw-buddy-projects'));
  assert.throws(()=>verifyRepository('/current','/current/elsewhere'));
});

test('N18-FAULT: require a verified independent neighbor and adjacent valid revisions',()=>{
  assert.equal(verifyFixture(files,fixture).previous,previous);
  assert.throws(()=>verifyFixture({[project]:original},fixture));
  assert.throws(()=>verifyFixture({...files,[neighbor]:original},fixture));
  assert.throws(()=>verifyFixture(files,{...fixture,head:'00000000'}));
});

test('N18-DURABLE: lease-only changes must follow the active or expired ownership contract',()=>{
  const renewed=JSON.stringify({...JSON.parse(original),owner:'new',until:31200});
  verifyAcquisition(original,original,800,900);
  verifyAcquisition(original,renewed,1100,1300);
  assert.throws(()=>verifyAcquisition(original,renewed,800,900));
  assert.throws(()=>verifyAcquisition(original,original,1100,1300));
  assert.throws(()=>verifyAcquisition(original,JSON.stringify({...JSON.parse(renewed),extra:true}),1100,1300));
  assert.throws(()=>verifyAcquisition(original,JSON.stringify({...JSON.parse(renewed),row:{id:project}}),1100,1300));
});

test('N18-DELIVER: require a single completed file with exact predecessor data',()=>{
  const name='draw-buddy-'+project+'.drawbuddy';
  verifyDelivery([name,'complete'],'received',previous,name,previous);
  assert.throws(()=>verifyDelivery([name],'',previous,name,previous));
  assert.throws(()=>verifyDelivery([name,'complete'],'received',text,name,previous));
  assert.throws(()=>verifyDelivery([name,'complete','extra'],'received',previous,name,previous));
});

test('N18-RESULT: secondary evidence failure cannot replace the first XCTest failure',async()=>{
  const primary={status:'FAIL',reason:'read-only assertion'};
  const result=await preserveRecoveryFailure(primary,async()=>{throw Error('ENOENT');});
  assert.equal(result.reason,primary.reason);
  assert.equal(result.secondaryError,'ENOENT');
});

async function simulate(t, mode) {
  const scratch=await realpath(await mkdtemp(join(tmpdir(),'n18-replay-')));
  t.after(()=>rm(scratch,{force:true,recursive:true}));
  const identity='app.drawbuddy.acceptance.r123456789abc';
  const initial=join(scratch,'initial'), replacement=join(scratch,'replacement');
  const app=join(scratch,'app');
  const logs={};
  let phase='initial';
  const support=container=>join(container,'Library/Application Support');
  const store=container=>join(support(container),'draw-buddy-projects');
  const writeStore=async (container,rows)=>{
    await mkdir(store(container),{recursive:true});
    for (const [id,bytes] of Object.entries(rows)) await writeFile(join(store(container),id+'.project'),bytes);
  };
  const snapshot=async (container,phase,rows,observed)=>{
    const root=join(support(container),'acceptance-n18');
    await mkdir(root,{recursive:true});
    await writeFile(join(root,phase+'.json'),JSON.stringify({phase,identity,observed,
      repository:store(container),files:Object.fromEntries(Object.entries(rows).map(([id,bytes])=>
        [id,Buffer.from(bytes).toString('base64')]))}));
  };
  await mkdir(join(app,'ios'),{recursive:true});
  await writeFile(join(app,'ios/NativeAcceptanceUITests.swift'),'NATIVE_DAMAGE_PLACEHOLDER');
  const binary=join(app,'build/native-acceptance-xcode/Build/Products/Debug-iphonesimulator/Runner.app');
  await mkdir(binary,{recursive:true});
  await writeFile(join(binary,'Runner'),'replay');
  const commandResult=stdout=>({code:0,stdout,stderr:''});
  const verdict=await executeN18({app,device:'replay',identity,resultBundle:join(scratch,'N18.xcresult'),
    writeLog:async (name,contents)=>{logs[name]=contents;},
    run:async (name,_exe,args)=>{
      assert.deepEqual(args,['simctl','get_app_container','replay',identity,'data']);
      const container=name==='recovery-container-before-fault' && mode==='stale'?replacement:
        phase==='initial'?initial:replacement;
      return commandResult(container);
    },
    test:async (name)=>{
      if (name==='prepare-recovery') {
        await writeStore(initial,files);
        await snapshot(initial,'prepared',files,800);
        return commandResult('NATIVE_ACCEPTANCE_DAMAGE_FIXTURE '+JSON.stringify(fixture));
      }
      phase='recovery';
      if (mode==='primary') return {code:65,stdout:'XCTAssertEqual failed: read-only assertion',stderr:''};
      const damaged=await readFile(join(store(initial),project+'.project'),'utf8');
      assert.notEqual(damaged,original);
      assert.equal(await readFile(join(store(initial),neighbor+'.project'),'utf8'),neighborBytes);
      const acquired=JSON.stringify({...JSON.parse(damaged),owner:'next',until:31200});
      const rows={[project]:acquired,[neighbor]:neighborBytes};
      await writeStore(replacement,rows);
      await snapshot(replacement,'acquired',rows,1300);
      await snapshot(replacement,'drawn',mode==='drawing'?{...rows,[project]:damaged}:rows,1400);
      if (mode==='receiver') return {code:65,stdout:
        'NATIVE_ACCEPTANCE_RECOVERY_OPEN 1100\nXCTAssertTrue failed - Isolated receiver missing from native share sheet',stderr:''};
      await snapshot(replacement,'exported',rows,1500);
      const destination=join(support(replacement),'acceptance-received');
      await mkdir(destination);
      await writeFile(join(destination,'draw-buddy-'+project+'.drawbuddy'),previous);
      if (mode!=='delivery') await writeFile(join(destination,'complete'),'received');
      return commandResult('NATIVE_ACCEPTANCE_RECOVERY_OPEN 1100');
    },
  });
  return {verdict,logs};
}

test('N18 host flow accepts authoritative container replacement and delivers the predecessor',async t=>{
  const {verdict,logs}=await simulate(t,'pass');
  assert.equal(verdict.status,'PASS',verdict.reason);
  assert.equal(verdict.evidence.lease,'acquired');
  assert.equal(verdict.evidence.containerChanged,true);
  assert.equal(verdict.evidence.neighbor,neighbor);
  assert.ok(logs['recovery-readback']);
});

test('N18 host flow rejects stale paths, read-only mutations and missing delivery, preserving primary failures',async t=>{
  for (const [mode,pattern] of [
    ['stale',/ENOENT|Container changed before fault/],['drawing',/Rejected drawing changed durable store/],
    ['delivery',/ENOENT|delivery/i],['primary',/read-only assertion/i],
  ]) {
    const {verdict}=await simulate(t,mode);
    assert.equal(verdict.status,'FAIL');
    assert.match(verdict.reason,pattern);
    if (mode==='primary') assert.match(verdict.secondaryError,/ENOENT/);
  }
});

test('recorded 85xyoY notice failure stays primary over missing stage evidence',async()=>{
  const recorded=JSON.parse(await readFile(new URL('./fixtures/n18-recovery/85xyoY.json',import.meta.url),'utf8'));
  assert.equal(recorded.containerChanged,true);
  assert.equal(recorded.damagedHash,recorded.finalTargetHash);
  assert.equal(recorded.neighborHash,recorded.finalNeighborHash);
  assert.equal(recorded.hasCanvas,true);
  assert.equal(recorded.readOnlyLabel,true);
  assert.equal(recorded.recoveryExplanation,false);
  const replay=await preserveRecoveryFailure(
    {status:recorded.status,reason:recorded.firstError},
    async()=>{throw Error(recorded.secondaryError);},
  );
  assert.match(replay.reason,/Expected user-visible predecessor recovery notice/);
  assert.equal(replay.secondaryError,'ENOENT acquired.json');
});

test('recorded AHIT4d receiver is an action cell, distinct from its text and adjacent actions',async()=>{
  const replay=JSON.parse(await readFile(new URL('./fixtures/n18-recovery/AHIT4d.json',import.meta.url),'utf8'));
  const title='Acceptance local receiver';
  assert.ok(replay.nodes.some(node=>node.identifier==='studio.recovery-notice'));
  assert.equal(replay.containerChanged,true);
  assert.equal(replay.target[0],replay.target[1]);
  assert.equal(replay.neighbor[0],replay.neighbor[1]);
  assert.equal(replay.nodes.filter(node=>node.type==='Button' && node.label===title).length,0);
  assert.equal(replay.nodes.filter(node=>
    node.type==='Cell' && node.identifier==='actionGroupCell' && node.label===title).length,1);
  assert.equal(replay.nodes.filter(node=>node.label===title).length,2);
  const driver=await readFile(new URL('./native_drivers/ios/NativeAcceptanceUITests.swift',import.meta.url),'utf8');
  assert.match(driver,/\.cells\.matching\(NSPredicate\(\s*format: "identifier == %@ AND label == %@", "actionGroupCell", title\)/);
});

test('N18 validates and records acquisition and post-draw evidence before a missing export snapshot',async t=>{
  const {verdict,logs}=await simulate(t,'receiver');
  assert.equal(verdict.status,'FAIL');
  assert.match(verdict.reason,/Isolated receiver missing/);
  assert.match(verdict.secondaryError,/exported\.json/);
  assert.deepEqual(JSON.parse(logs['recovery-checkpoints']).checkpoints.map(stage=>stage.phase),['acquired','drawn']);
});
