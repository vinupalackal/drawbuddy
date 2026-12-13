import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateN07Trace, inverseFocal} from './n07_gestures.mjs';

const base={zoom:1,scale:.25,originX:0,originY:0,panX:0,panY:0,ink:1,hash:37,
  contacts:1,cancels:0,activeTouches:0,gestures:0,saved:1,revision:1,project:'1'.repeat(32),checksum:'12345678',strokeIDs:['a'.repeat(32)]};
const centered=(zoom,other)=>({...base,zoom,scale:.25*zoom,originX:100*(1-zoom),
  originY:100*(1-zoom),...other});
const trace=[
  ['baseline',base],
  ['pinch-out',centered(2,{contacts:2,gestures:1,cancels:1})],
  ['pinch-in',centered(1.25,{contacts:2,gestures:2,cancels:2})],
  ['max',centered(4,{contacts:2,gestures:4,cancels:4})],
  ['min',centered(.5,{contacts:2,gestures:8,cancels:8})],
];
for (const [,state] of trace.slice(1)) Object.assign(state,{firstFocalX:100,firstFocalY:100,lastFocalX:100,lastFocalY:100});
trace.push(['max-1',centered(4,{contacts:2,gestures:3,cancels:3})]);
trace.push(['min-1',centered(2,{contacts:2,gestures:5,cancels:5})]);
trace.push(['min-2',centered(1,{contacts:2,gestures:6,cancels:6})]);
trace.push(['min-3',centered(.6,{contacts:2,gestures:7,cancels:7})]);
for (const [,state] of trace.slice(-4)) Object.assign(state,{firstFocalX:100,firstFocalY:100,lastFocalX:100,lastFocalY:100});
trace.sort((a,b)=>a[1].gestures-b[1].gestures);
trace.push(['drawn',{...trace.at(-1)[1],ink:2,priorHash:37,hash:81,lastX:400,lastY:400,revision:2,checksum:'87654321',strokeIDs:['a'.repeat(32),'b'.repeat(32)],pointX:100,pointY:100}]);
trace.push(['control-zoom',{...trace.at(-1)[1],zoom:.7}]);
const log=rows=>rows.map(([stage,state])=>'N07 '+stage+' '+JSON.stringify(state)).join('\n');

test('N07 accepts complete pinch evidence as partial, with unsupported input visible',()=>{
  assert.equal(validateN07Trace(log(trace)).status,'BLOCKED_UNSUPPORTED');
  assert.deepEqual(inverseFocal([104,96],base),[416,384]);
});
test('N07 rejects false focal, boundary, contact, cancellation, and drawing proofs',()=>{
  for (const [index,field,value] of [[1,'lastFocalX',110],[1,'contacts',1],[1,'cancels',0],
    [2,'activeTouches',1],[4,'zoom',3.9],[8,'zoom',.51],[9,'lastX',420],[9,'priorHash',12],[9,'strokeIDs',['c'.repeat(32),'b'.repeat(32)]],[10,'hash',12]]) {
    const bad=structuredClone(trace);
    bad[index][1][field]=value;
    assert.throws(()=>validateN07Trace(log(bad)), `${index} ${field}`);
  }
});

test('qBLajj replay retains pinch, cancellation and ink observations without overstating acceptance',async()=>{
  const recorded=JSON.parse(await readFile(new URL('./fixtures/n07/qBLajj.json',import.meta.url),'utf8'));
  const [before,out,inside,drawn]=recorded.states;
  assert.ok(out.zoom>before.zoom && inside.zoom<out.zoom);
  assert.equal(out.contacts,2);
  assert.equal(inside.cancels-before.cancels,2);
  assert.equal(out.hash,before.hash);
  assert.equal(inside.hash,before.hash);
  assert.equal(drawn.ink,before.ink+1);
  assert.equal(before.saved,0);
  assert.throws(()=>validateN07Trace(log([
    ['baseline',before],['pinch-out',out],['pinch-in',inside],['drawn',drawn],
  ])),/Incomplete native gesture trace/);
});

test('iB1nwF replay preserves all executable passes and only reports standalone pan unexecuted',async()=>{
  const fixture=JSON.parse(await readFile(new URL('./fixtures/n07/iB1nwF.json',import.meta.url),'utf8'));
  const parsed=validateN07Trace(log(fixture.observations));
  assert.equal(parsed.status,fixture.expectedStatus);
  assert.equal(parsed.blockerKind,'PLATFORM_CAPABILITY');
  assert.equal(parsed.evidence.nativePinch,'PASS');
  assert.equal(parsed.evidence.twoFingerPan,'NOT_RUN');
  assert.equal(parsed.evidence.explicitZoomControl.status,'PASS');
  assert.equal(parsed.evidence.gestures.length,8);
  assert.equal(parsed.evidence.gestures.at(-1).cancelled,6);
  assert.equal(parsed.evidence.gestures.find(g=>g.stage==='max').zoom[1],4);
  assert.equal(parsed.evidence.gestures.at(-1).zoom[1],.5);

  const falsePan=structuredClone(fixture.observations);
  falsePan[1][1].lastFocalX+=12;
  assert.throws(()=>validateN07Trace(log(falsePan)),/did not preserve the focal/);
});
