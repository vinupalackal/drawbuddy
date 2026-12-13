import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat,readFile,readdir,realpath,rename,writeFile} from 'node:fs/promises';
import {isAbsolute,join} from 'node:path';
import {crc32} from 'node:zlib';
import {corruptFixtureHead,executionFailure} from './native_acceptance_core.mjs';

const idPattern=/^[a-f0-9]{32}$/;
const sha=value=>createHash('sha256').update(value).digest('hex');

export function verifyRepository(container,reported) {
  assert(isAbsolute(container) && reported===join(container,'Library/Application Support/draw-buddy-projects'),
    'App repository does not match authoritative simulator container');
}

export function verifyFixture(files,fixture) {
  const {project,neighbor,neighborChecksum}=fixture;
  assert(idPattern.test(project) && idPattern.test(neighbor) && project!==neighbor,
    'Expected independent target and neighbor IDs');
  assert.deepEqual(Object.keys(files).sort(),[project,neighbor].sort(),'Expected exact target and neighbor rows');
  const damaged=corruptFixtureHead(files[project],fixture,crc32);
  const row=JSON.parse(files[project]).row;
  const neighborRow=JSON.parse(files[neighbor]).row;
  const neighborEnvelope=JSON.parse(neighborRow.text);
  const neighborDocument=JSON.parse(neighborEnvelope.project);
  assert(neighborRow.id===neighbor && neighborRow.revision===1 && neighborDocument.id===neighbor &&
    neighborDocument.revision===1 && neighborDocument.schema===1 && neighborEnvelope.crc32===neighborChecksum &&
    crc32(Buffer.from(neighborEnvelope.project)).toString(16).padStart(8,'0')===neighborChecksum &&
    neighborDocument.layers.flatMap(layer=>layer.strokes).length===1,'Invalid durable neighbor');
  const decode=text=>JSON.parse(JSON.parse(text).project).layers.flatMap(layer=>layer.strokes);
  const headStrokes=decode(row.text), predecessorStrokes=decode(row.previous);
  assert(predecessorStrokes.length===1 && headStrokes.length===2 &&
    predecessorStrokes[0].id!==headStrokes[1].id,'Expected two distinct target revisions with appended ink');
  assert.deepEqual(headStrokes.slice(0,1),predecessorStrokes,'Head lost predecessor drawing');
  return {damaged,previous:row.previous,strokes:predecessorStrokes.map(stroke=>stroke.id),headStrokes:headStrokes.map(stroke=>stroke.id)};
}

export function verifyAcquisition(damaged,acquired,started,observed) {
  const before=JSON.parse(damaged),after=JSON.parse(acquired);
  assert(Number.isSafeInteger(started) && Number.isSafeInteger(observed) && started<=observed,
    'Invalid acquisition time window');
  if (damaged===acquired) {
    assert(typeof before.owner==='string' && before.owner && Number.isSafeInteger(before.until) && before.until>started,
      'Expired or absent lease was not acquired');
    return 'existing-owner-protected';
  }
  assert.deepEqual(after,{row:before.row,owner:after.owner,until:after.until},'Acquisition changed durable row or unexpected metadata');
  assert(typeof after.owner==='string' && after.owner && after.owner!==before.owner &&
    Number.isSafeInteger(after.until) && after.until>=Math.max(started,before.until??0)+30000 &&
    after.until<=observed+30000,'Unexpected lease acquisition');
  return 'acquired';
}

export function verifyDelivery(entries,marker,bytes,filename,predecessor) {
  assert.deepEqual([...entries].sort(),['complete',filename].sort(),'Invalid delivery inventory');
  assert.equal(marker,'received','Delivery did not complete');
  assert.deepEqual(JSON.parse(bytes),JSON.parse(predecessor),'Delivered backup differs from validated predecessor');
}

export async function preserveRecoveryFailure(primary,collect) {
  try {
    const evidence=await collect();
    return primary?{...primary,evidence}:evidence;
  } catch (error) {
    return primary?{...primary,secondaryError:error.message}:{status:'FAIL',reason:error.message};
  }
}

async function regular(path,root,limit=256000) {
  const info=await lstat(path);
  assert(info.isFile() && info.size<=limit && await realpath(path)===join(root,path.split('/').at(-1)),
    'Unsafe isolated recovery artifact');
  return readFile(path,'utf8');
}

export async function executeN18({app,device,identity,run,test,resultBundle,writeLog}) {
  assert(/^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$/.test(identity),'Unsafe recovery identity');
  const bundle=phase=>resultBundle.replace(/\.xcresult$/, `-${phase}.xcresult`);
  const failure=(result,stage,file)=>({...executionFailure(result.stdout+'\n'+result.stderr,
    {driver:'XCUITest',stage,evidenceFile:file,exitCode:result.code}),timedOut:result.timedOut});
  const prepare=await test('prepare-recovery','testPrepareDamagedHead',bundle('prepare'));
  if (prepare.code!==0) return failure(prepare,'Recovery fixture setup','ios-N18-prepare-recovery.log');

  async function discover(label) {
    const result=await run(label,'xcrun',['simctl','get_app_container',device,identity,'data']);
    if (result.code!==0 || !isAbsolute(result.stdout.trim())) throw Error('Authoritative simulator container unavailable');
    const container=await realpath(result.stdout.trim());
    const support=join(container,'Library/Application Support');
    const repository=join(support,'draw-buddy-projects');
    for (const directory of [support,repository]) assert(await realpath(directory)===directory,'Unsafe repository path');
    return {container,support,repository};
  }
  async function snapshot(location,phase) {
    const root=join(location.support,'acceptance-n18');
    assert(await realpath(root)===root,'Unsafe snapshot directory');
    const raw=await regular(join(root,phase+'.json'),root,700000);
    const snapshot=JSON.parse(raw);
    assert(snapshot.identity===identity && snapshot.phase===phase,'Unbound recovery snapshot');
    verifyRepository(location.container,snapshot.repository);
    return {...snapshot,files:Object.fromEntries(Object.entries(snapshot.files).map(([id,bytes])=>
      [id,Buffer.from(bytes,'base64').toString('utf8')]))};
  }
  async function projectFiles({repository}) {
    const names=(await readdir(repository)).filter(name=>name!=='.projects.lock');
    assert(names.every(name=>/^[a-f0-9]{32}\.project$/.test(name)),'Unexpected recovery store contents');
    return Object.fromEntries(await Promise.all(names.map(async name=>
      [name.slice(0,-8),await regular(join(repository,name),repository)])));
  }

  try {
    const matches=[...prepare.stdout.matchAll(/^NATIVE_ACCEPTANCE_DAMAGE_FIXTURE (.+)$/gm)];
    assert(matches.length===1,'Missing unique terminated fixture');
    const fixture=JSON.parse(matches[0][1]);
    const {project,neighbor,predecessor}=fixture;
    const initial=await discover('recovery-container');
    const prepared=await snapshot(initial,'prepared');
    const files=await projectFiles(initial);
    assert.deepEqual(files,prepared.files,'Prepared snapshot changed after termination');
    const {damaged,previous,strokes,headStrokes}=verifyFixture(files,fixture);
    assert.deepEqual(await discover('recovery-container-before-fault'),initial,'Container changed before fault');
    const file=join(initial.repository,project+'.project');
    const pending=file+'.acceptance-fault';
    await writeFile(pending,damaged,{flag:'wx'});
    await rename(pending,file);
    const injected={...files,[project]:damaged};
    assert.deepEqual(await projectFiles(initial),injected,'Fault modified unexpected storage');
    await writeLog('fault',JSON.stringify({identity,fixture,initial,strokes,headStrokes,
      headBefore:sha(files[project]),damaged:sha(damaged),previous:sha(previous),neighbor:sha(files[neighbor])},null,2));

    const source=join(app,'ios/NativeAcceptanceUITests.swift');
    const driver=await readFile(source,'utf8');
    assert(driver.includes('NATIVE_DAMAGE_PLACEHOLDER'),'Missing isolated fixture marker');
    await writeFile(source,driver.replace('NATIVE_DAMAGE_PLACEHOLDER',`${project} ${predecessor}`));
    const recover=await test('recover-predecessor','testRecoverDamagedHead',bundle('recover'));
    const primary=recover.code===0?null:failure(recover,'Damaged head recovery','ios-N18-recover-predecessor.log');
    return await preserveRecoveryFailure(primary,async()=>{
      const finalLocation=await discover('recovery-container-after');
      const finalFiles=await projectFiles(finalLocation);
      await writeLog('recovery-readback',JSON.stringify({finalLocation,
        containerChanged:finalLocation.container!==initial.container,
        hashes:Object.fromEntries(Object.entries(finalFiles).map(([id,bytes])=>[id,sha(bytes)]))},null,2));
      const acquired=await snapshot(finalLocation,'acquired');
      const drawn=await snapshot(finalLocation,'drawn');
      const start=[...recover.stdout.matchAll(/^NATIVE_ACCEPTANCE_RECOVERY_OPEN (\d+)$/gm)];
      assert(start.length===1 && acquired.observed<=drawn.observed,
        'Missing ordered recovery checkpoints');
      const lease=verifyAcquisition(damaged,acquired.files[project],Number(start[0][1]),acquired.observed);
      assert.deepEqual(acquired.files,{...injected,[project]:acquired.files[project]},'Neighbor or inventory changed at recovery');
      assert.deepEqual(drawn.files,acquired.files,'Rejected drawing changed durable store');
      const recordCheckpoints=stages=>writeLog('recovery-checkpoints',JSON.stringify({
        identity,project,neighbor,lease,started:Number(start[0][1]),checkpoints:stages.map(stage=>({
          phase:stage.phase,observed:stage.observed,repository:stage.repository,
          hashes:Object.fromEntries(Object.entries(stage.files).map(([id,bytes])=>[id,sha(bytes)])),
        })),
      },null,2));
      await recordCheckpoints([acquired,drawn]);
      const exported=await snapshot(finalLocation,'exported');
      assert(drawn.observed<=exported.observed,'Export checkpoint precedes post-draw checkpoint');
      assert.deepEqual(exported.files,drawn.files,'Export changed durable store');
      assert.deepEqual(finalFiles,exported.files,'Final durable readback differs from exported state');
      const destination=join(finalLocation.support,'acceptance-received');
      assert(await realpath(destination)===destination,'Unsafe delivery destination');
      const filename=`draw-buddy-${project}.drawbuddy`;
      const bytes=await regular(join(destination,filename),destination);
      verifyDelivery(await readdir(destination),await regular(join(destination,'complete'),destination),bytes,filename,previous);
      await recordCheckpoints([acquired,drawn,exported]);
      const artifact=resultBundle.replace(/\.xcresult$/,'-recovered.drawbuddy');
      await writeFile(artifact,bytes,{flag:'wx'});
      const binary=await readFile(join(app,'build/native-acceptance-xcode/Build/Products/Debug-iphonesimulator/Runner.app/Runner'));
      return {status:'PASS',binarySha256:sha(binary),evidence:{project,neighbor,predecessor,strokes,headStrokes,lease,
        containerChanged:initial.container!==finalLocation.container,finalHeadSha256:sha(finalFiles[project]),
        damagedHeadEnvelopeSha256:sha(JSON.parse(damaged).row.text),predecessorSha256:sha(previous),
        neighborSha256:sha(finalFiles[neighbor]),artifact:artifact.split('/').at(-1),artifactSha256:sha(bytes)}};
    });
  } catch (error) {
    return {status:'FAIL',reason:error.message};
  }
}
