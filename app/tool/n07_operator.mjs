import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstat,readFile,realpath} from 'node:fs/promises';
import {isAbsolute,join} from 'node:path';
import {crc32} from 'node:zlib';
import {inverseFocal} from './n07_gestures.mjs';

const input='operator-assisted native simulator touch';
const idPattern=/^[a-f0-9]{32}$/;
const identityPattern=/^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$/;
// The existing N07 oracle uses one logical input point for quantization.
// Apply the same bound in screen space before converting to document units.
const inputPoint=1;
const sub=(a,b)=>a.map((value,i)=>value-b[i]);
const midpoint=(a,b)=>a.map((value,i)=>(value+b[i])/2);
const length=point=>Math.hypot(...point);
const point=event=>[event.x,event.y];
const within=(a,b,tolerance)=>Array.isArray(a) && Array.isArray(b) &&
  a.length===b.length && a.every((value,i)=>Number.isFinite(value) &&
    Number.isFinite(b[i]) && Math.abs(value-b[i])<=tolerance);

function contactsFrom(events,frame) {
  assert(Array.isArray(events) && events.length>0 && events.length<=4096,'Missing or excessive contact evidence');
  const [x,y,w,h]=frame;
  const tracks=new Map();
  let clock=-Infinity;
  for (const event of events) {
    assert(event.type==='direct' && Number.isSafeInteger(event.id) && event.id>0 &&
      Number.isFinite(event.time) && event.time>=clock && Number.isFinite(event.x) &&
      Number.isFinite(event.y),'Invalid direct contact sample or time order');
    clock=event.time;
    assert(event.x>=x && event.x<=x+w && event.y>=y && event.y<=y+h,'Touch left the observed canvas');
    if (event.phase==='began') {
      assert(!tracks.has(event.id),'Duplicate contact start');
      tracks.set(event.id,[event]);
    } else {
      const samples=tracks.get(event.id);
      assert(samples && ['began','moved'].includes(samples.at(-1).phase) &&
        ['moved','ended'].includes(event.phase),'Missing contact start or valid release');
      samples.push(event);
    }
  }
  assert(tracks.size===2,'Exactly two independent direct contacts are required');
  const samples=[...tracks.values()];
  assert(samples.every(track=>track.at(-1).phase==='ended' && track.some(event=>event.phase==='moved')),
    'Both contacts must move and release');
  const start=Math.max(...samples.map(track=>track[0].time));
  const end=Math.min(...samples.map(track=>track.at(-1).time));
  assert(start<end && samples.every(track=>track.some(event=>
    event.phase==='moved' && event.time>=start && event.time<=end)), 'Contact translation did not occur during overlap');
  // Capture samples must bracket the common interval. A first finger that
  // moves before the other joins or after it lifts cannot supply pan evidence.
  return samples.map(track=>{
    const initial=track.filter(sample=>sample.time<=start).at(-1);
    const final=track.filter(sample=>sample.time<=end).at(-1);
    assert(within(point(initial),point(track[0]),inputPoint) &&
      within(point(final),point(track.at(-1)),inputPoint),'Translation occurred outside the concurrent interval');
    return {id:track[0].id,initial:point(initial),final:point(final),displacement:sub(point(final),point(initial))};
  });
}

function decode(text,project,revision,checksum) {
  const wrapper=JSON.parse(text);
  const document=JSON.parse(wrapper.project);
  assert(wrapper.crc32===checksum &&
    crc32(Buffer.from(wrapper.project)).toString(16).padStart(8,'0')===checksum &&
    document.id===project && document.revision===revision && document.schema===1,
    'Durable project checksum, schema or revision mismatch');
  return document;
}

export function validateOperatorPan({identity,trace,before,after,drawn,row,scriptedControl}) {
  assert(identityPattern.test(identity) && trace?.identity===identity &&
    trace.session===identity+'.n07-pan' && trace.space==='UIKit screen points','Stale or mismatched capture session');
  assert(before && after && drawn && row && scriptedControl,'Incomplete pan evidence');
  assert(idPattern.test(before.project) && before.project===scriptedControl.project &&
    before.project===after.project && before.project===drawn.project && before.project===row.id,
    'Pan project was reused or did not match the isolated scripted fixture');
  for (const key of ['revision','checksum','hash','ink','zoom','scale','panX','panY','originX','originY','gestures','cancels','saved']) {
    assert.equal(before[key],scriptedControl[key], 'Pan baseline differs from scripted checkpoint: '+key);
  }
  assert.deepEqual(before.strokeIDs,scriptedControl.strokeIDs);
  assert(before.revision===2 && before.ink===2 && before.saved===1 && before.strokeIDs?.length===2 &&
    new Set(before.strokeIDs).size===2 && before.strokeIDs.every(id=>idPattern.test(id)),
    'Expected freshly committed isolated baseline');
  assert(before.frame?.length===4 && before.frame.every(Number.isFinite) &&
    before.frame[2]>0 && before.frame[3]>0 && before.dpr>0 &&
    before.scale>0 && before.zoom>=.5 && before.zoom<=4,'Invalid canvas geometry');
  for (const snapshot of [before,after,drawn]) {
    assert.deepEqual(snapshot.frame,before.frame,'Canvas geometry changed');
    assert(snapshot.dpr===before.dpr && snapshot.activeTouches===0,'Contact release or stable DPR is unverified');
  }
  const contacts=contactsFrom(trace.events,before.frame);
  const [first,second]=contacts;
  assert(trace.stop==='released' && Array.isArray(trace.pairs) && trace.pairs.length>0,
    'Missing complete simultaneous contact observations');
  assert(contacts.every(contact=>length(contact.displacement)>inputPoint) &&
    first.displacement.reduce((dot,value,i)=>dot+value*second.displacement[i],0)>0 &&
    within(first.displacement,second.displacement,inputPoint),'Contacts did not translate together');
  const spacing=[length(sub(first.initial,second.initial)),length(sub(first.final,second.final))];
  assert(spacing[0]>inputPoint && Math.abs(spacing[1]-spacing[0])<=inputPoint,'Contact spacing changed');
  const ids=contacts.map(contact=>contact.id).sort((a,b)=>a-b);
  const firstConcurrent=Math.max(...trace.events.filter(event=>event.phase==='began').map(event=>event.time));
  const lastConcurrent=Math.min(...trace.events.filter(event=>event.phase==='ended').map(event=>event.time));
  let pairTime=firstConcurrent;
  for (const pair of trace.pairs) {
    const samples=pair.contacts;
    assert(Number.isFinite(pair.time) && pair.time>=pairTime && pair.time<=lastConcurrent && Array.isArray(samples) && samples.length===2 &&
      samples.every(sample=>Number.isFinite(sample.x) && Number.isFinite(sample.y)),
      'Malformed simultaneous contact sample');
    pairTime=pair.time;
    assert.deepEqual(samples.map(sample=>sample.id).sort((a,b)=>a-b),ids,'Contact identity changed during pan');
    assert(Math.abs(length(sub(point(samples[0]),point(samples[1])))-spacing[0])<=inputPoint,
      'Contact spacing changed during pan');
  }
  const initial=midpoint(first.initial,second.initial), final=midpoint(first.final,second.final);
  const midpointDelta=sub(final,initial);
  const panDelta=sub([after.panX,after.panY],[before.panX,before.panY]);
  const scaleDelta=after.scale-before.scale;
  assert(length(midpointDelta)>inputPoint && length(panDelta)>inputPoint &&
    within(midpointDelta,panDelta,inputPoint) &&
    Math.abs(after.scale/before.scale-1)*spacing[0]<=inputPoint &&
    Math.abs(after.zoom/before.zoom-1)*spacing[0]<=inputPoint &&
    after.zoom>=.5 && after.zoom<=4,'Viewport did not translate at preserved scale');
  const initialDoc=inverseFocal(sub(initial,before.frame.slice(0,2)),before);
  const finalDoc=inverseFocal(sub(final,before.frame.slice(0,2)),after);
  assert(within(initialDoc,finalDoc,inputPoint/after.scale),'Document focal point moved during pan');
  for (const key of ['revision','checksum','hash','ink','saved']) {
    assert.equal(after[key],before[key],'Pan changed committed drawing: '+key);
  }
  assert.deepEqual(after.strokeIDs,before.strokeIDs);
  assert(after.gestures===before.gestures+1 && after.contacts>=2 &&
    after.cancels===before.cancels+1,'Expected native second contact and unfinished-ink cancellation');

  assert(drawn.saved===1 && drawn.revision===before.revision+1 && row.revision===drawn.revision &&
    drawn.ink===before.ink+1 && drawn.priorHash===before.hash && drawn.strokeIDs?.length===3 &&
    new Set(drawn.strokeIDs).size===3,'Expected one new durable stroke');
  assert.deepEqual(drawn.strokeIDs.slice(0,-1),before.strokeIDs);
  for (const key of ['scale','zoom','panX','panY','originX','originY','gestures','cancels']) {
    assert.equal(drawn[key],after[key],'Single-finger drawing changed viewport or gesture state');
  }
  const expected=inverseFocal([drawn.pointX,drawn.pointY],after);
  const observed=[drawn.lastX,drawn.lastY];
  assert(within(expected,observed,inputPoint/after.scale),'Post-pan stroke coordinate mismatch');
  const predecessor=decode(row.previous,before.project,before.revision,before.checksum);
  const current=decode(row.text,before.project,drawn.revision,drawn.checksum);
  const appendedID=drawn.strokeIDs.at(-1);
  const appended=current.layers.flatMap(layer=>layer.strokes).filter(stroke=>stroke.id===appendedID);
  assert(appended.length===1 && (appended[0].points?.length??0)>=2 &&
    within(expected,appended[0].points[0],inputPoint/after.scale),'Durable stroke differs from observed stroke');
  const {revision:_previous,modified:_oldTimestamp,...oldContents}=predecessor;
  const {revision:_current,modified:_newTimestamp,...newContents}=current;
  newContents.layers=newContents.layers.map(layer=>{
    if (layer.strokes.at(-1)?.id!==appendedID) return layer;
    return {...layer,strokes:layer.strokes.slice(0,-1)};
  });
  assert.deepEqual(newContents,oldContents,'Durable original layers or artwork were changed');
  return {input,session:trace.session,contacts,spacing,initialMidpoint:initial,finalMidpoint:final,midpointDelta,
    viewportDelta:panDelta,scaleDelta,documentFocal:[initialDoc,finalDoc],before,after,drawn,
    strokePoint:{expected,observed,durable:appended[0].points[0]},durable:{project:row.id,
      revision:row.revision,predecessor:before.checksum,head:drawn.checksum,
      predecessorSha256:createHash('sha256').update(row.previous).digest('hex'),
      headSha256:createHash('sha256').update(row.text).digest('hex')},
    checks:['identity','contacts','translation','scale','focal','release','ink','transformed-drawing','durable-readback']
      .map(id=>({id,verdict:'PASS'}))};
}

export async function collectOperatorPan({identity,log,writeLog,recover}) {
  const outcomes=[...log.matchAll(/^N07_PAN_OUTCOME ([\w-]+)$/gm)];
  const block={cancelled:'NOT_RUN','probe-unavailable':'BLOCKED_ENVIRONMENT'};
  if (outcomes.length!==1) return {status:'FAIL',reason:'Missing unique operator capture outcome'};
  const outcome=outcomes[0][1];
  if (outcome==='timeout') {
    const verdict={status:'BLOCKED_UNAVAILABLE',reason:'Operator pan capture timeout'};
    try {
      const {trace}=await recover();
      await writeLog('operator-pan-contacts',JSON.stringify(trace,null,2));
      assert(trace?.identity===identity && trace.session===identity+'.n07-pan' &&
        trace.space==='UIKit screen points' && ['timeout','released','overflow','no-screen'].includes(trace.stop) &&
        Number.isFinite(trace.armedAt) && Number.isFinite(trace.finishedAt) && trace.finishedAt>=trace.armedAt &&
        Array.isArray(trace.activeIDs) && Array.isArray(trace.events),'Missing or mismatched timeout snapshot');
      const contacts=new Set(trace.events.filter(event=>event.phase==='began').map(event=>event.id));
      const direct=new Set(trace.events.filter(event=>event.phase==='began' && event.type==='direct').map(event=>event.id));
      const after=log.match(/^N07_PAN timeout (.+)$/m);
      verdict.evidence={input,session:trace.session,stop:trace.stop,armedAt:trace.armedAt,finishedAt:trace.finishedAt,
        eventCount:trace.events.length,contactCount:contacts.size,directContacts:direct.size,activeIDs:trace.activeIDs,
        phases:Object.fromEntries(Object.entries(Object.groupBy(trace.events,event=>event.phase)).map(([phase,events])=>[phase,events.length])),after:after?JSON.parse(after[1]):undefined,
        artifact:'ios-N07-operator-pan-contacts.log',checks:[{id:'pan',verdict:'NOT_RUN'}]};
    } catch (error) { verdict.secondaryError=error.message; }
    return verdict;
  }
  if (Object.hasOwn(block,outcome)) return {status:block[outcome],reason:'Operator pan capture '+outcome};
  try {
    assert(outcome==='completed','Unknown operator capture outcome');
    const matches=[...log.matchAll(/^N07_PAN (before|after|drawn) (.+)$/gm)];
    const snapshots=Object.fromEntries(matches.map(([,stage,value])=>[stage,JSON.parse(value)]));
    assert(matches.length===Object.keys(snapshots).length,'Duplicate pan checkpoints');
    const control=[...log.matchAll(/^N07 control-zoom (.+)$/gm)];
    assert(control.length===1,'Missing unique scripted control checkpoint');
    const {trace,row,container,binaries}=await recover(snapshots.before,snapshots.drawn);
    await writeLog('operator-pan-contacts',JSON.stringify(trace,null,2));
    assert(trace?.identity===identity && trace.session===identity+'.n07-pan' &&
      trace.space==='UIKit screen points' && trace.stop==='released','Incomplete or mismatched native capture');
    const direct=new Set(trace.events?.filter(event=>event.type==='direct' && event.phase==='began').map(event=>event.id));
    if (direct.size===1) {
      return {status:'BLOCKED_UNSUPPORTED',reason:'Simulator delivered only one direct contact',
        evidence:{input,session:trace.session,directContacts:1,artifact:'ios-N07-operator-pan-contacts.log'}};
    }
    if (trace.events?.length>0 && direct.size===0) {
      return {status:'BLOCKED_UNSUPPORTED',reason:'Simulator did not deliver direct multi-touch contacts'};
    }
    const evidence=validateOperatorPan({identity,trace,row,scriptedControl:JSON.parse(control[0][1]),...snapshots});
    await writeLog('operator-pan-validation',JSON.stringify({...evidence,container,binaries},null,2));
    return {status:'PASS',evidence:{...evidence,container,binaries,artifact:'ios-N07-operator-pan-contacts.log'}};
  } catch (error) {
    return {status:'FAIL',reason:error.message};
  }
}

export async function readOperatorPan({app,device,identity,run,before,drawn,writeLog}) {
  assert(identityPattern.test(identity),'Unsafe operator pan identity');
  const sim=async (label,id,kind)=>{
    const result=await run(label,'xcrun',['simctl','get_app_container',device,id,kind]);
    assert(result.code===0 && isAbsolute(result.stdout.trim()),'Isolated simulator '+kind+' path unavailable');
    return realpath(result.stdout.trim());
  };
  const container=await sim('operator-pan-data',identity,'data');
  const support=join(container,'Library/Application Support');
  const tracePath=join(support,'acceptance-n07-pan.json');
  const read=async path=>{
    const info=await lstat(path);
    assert(info.isFile() && info.size<=1024*1024 && await realpath(path)===path,'Unsafe or oversized pan evidence');
    return readFile(path,'utf8');
  };
  const trace=JSON.parse(await read(tracePath));
  if (writeLog) await writeLog('operator-pan-contacts',JSON.stringify(trace,null,2));
  if (!drawn) return {trace,container};
  assert(idPattern.test(before?.project),'Invalid durable fixture project');
  const row=JSON.parse(await read(join(support,'draw-buddy-projects',before.project+'.project')));
  const products=join(app,'build/native-acceptance-xcode/Build/Products/Debug-iphonesimulator');
  const runner=identity+'.uitests.xctrunner';
  const installedApp=await sim('operator-pan-installed-app',identity,'app');
  const installedTest=await sim('operator-pan-installed-xctest',runner,'app');
  const buildPair=async (built,installed,paths)=>{
    const result={};
    for (const path of paths) {
      const sha=async root=>createHash('sha256').update(await readFile(join(root,path))).digest('hex');
      const digest=await sha(built);
      assert.equal(await sha(installed),digest,'Built and installed pan binaries differ: '+path);
      result[path]=digest;
    }
    return result;
  };
  const binaries={app:await buildPair(join(products,'Runner.app'),installedApp,['Runner','Frameworks/App.framework/App']),
    xctest:await buildPair(join(products,'NativeAcceptanceUITests-Runner.app'),installedTest,
      ['NativeAcceptanceUITests-Runner','PlugIns/NativeAcceptanceUITests.xctest/NativeAcceptanceUITests'])};
  return {trace,row,container,binaries};
}

export async function cleanupOperatorPan({run,device,identity}) {
  assert(identityPattern.test(identity),'Unsafe operator pan cleanup identity');
  const owned=[identity,identity+'.uitests.xctrunner'];
  const inventory=async label=>{
    const listed=await run(label,'xcrun',['simctl','listapps',device]);
    assert.equal(listed.code,0,'Could not read simulator application inventory');
    const decoded=await run(label+'-decoded','plutil',['-convert','json','-o','-','--','-'],{input:listed.stdout});
    assert.equal(decoded.code,0,'Could not decode simulator application inventory');
    const apps=JSON.parse(decoded.stdout);
    assert(apps && typeof apps==='object' && !Array.isArray(apps),'Malformed simulator inventory');
    return apps;
  };
  const errors=[];
  try {
    const apps=await inventory('operator-pan-cleanup-before');
    for (const id of owned) {
      if (!Object.hasOwn(apps,id)) continue;
      const result=await run(id===identity?'operator-pan-uninstall-app':'operator-pan-uninstall-runner',
        'xcrun',['simctl','uninstall',device,id]);
      if (result.code!==0) errors.push('Uninstall failed for '+id);
    }
    const remaining=await inventory('operator-pan-cleanup-after');
    if (owned.some(id=>Object.hasOwn(remaining,id))) errors.push('Owned acceptance installation remains');
  } catch (error) { errors.push(error.message); }
  return {status:errors.length?'FAIL':'PASS',owned,errors};
}
