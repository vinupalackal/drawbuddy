import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyInputClock, correlateOperations, verifyBrowser } from '../react-canvas/capture.mjs';

import { calibrationCrop, flatTarget, integerDeviceCrop, safariOffsetY } from '../shared/calibration.js';

test('actual Chrome requires the installed app and a matching Chrome version', () => {
  const identity = {name:'chrome', version:'156.0.0.0', userAgent:'Mozilla Chrome/156.0.0.0 Safari/537.36',
    executable:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'};
  assert.doesNotThrow(() => verifyBrowser('chrome', identity));
  assert.throws(() => verifyBrowser('chrome', {...identity, executable:'/cache/chromium'}), /identity/);
  assert.throws(() => verifyBrowser('chrome', {...identity, version:'155.0'}), /identity/);
});

test('Safari identity rejects Chromium compatibility tokens', () => {
  const identity = {name:'safari', version:'21624.5.1.11.3', installedVersion:'26.0', userAgent:'AppleWebKit Version/26.0 Safari/605.1.15',
    executable:'/usr/bin/safaridriver'};
  assert.doesNotThrow(() => verifyBrowser('safari', identity));
  assert.throws(() => verifyBrowser('safari', {...identity, userAgent:'Chrome/156 Safari/537.36'}), /identity/);
});

test('calibration rejects an unverified event clock while retaining raw timestamps', () => {
  assert.equal(classifyInputClock({started:139, eventMs:816442538870, receiptMs:220}), 'CLOCK_UNVERIFIED');
  assert.equal(classifyInputClock({started:119.4, eventMs:160.9, receiptMs:168.3}), 'CONSISTENT_WITH_CAPTURE_CLOCK');
  assert.equal(classifyInputClock({started:119.4, receiptMs:168.3}), 'MISSING_TIMESTAMP');
});

test('calibration geometry rejects the observed fractional border row and accepts DPR 1 and 2', () => {
  const bounds = {x:0, y:0, width:512, height:512};
  assert.deepEqual(integerDeviceCrop(bounds,1,[1200,900]), [0,0,512,512]);
  assert.deepEqual(integerDeviceCrop(bounds,2,[1200,848]), [0,0,1024,1024]);
  assert.throws(() => integerDeviceCrop({...bounds,y:180.375},1,[1200,900]), /aligned/);
  assert.throws(() => integerDeviceCrop(bounds,2,[500,848]), /aligned/);
  assert.equal(flatTarget.patches.length,flatTarget.columns*flatTarget.rows);
  assert.equal(flatTarget.patches[flatTarget.composite.index],'#0000ff');
});

test('isolated operations correlate common monotonic clocks and retain invalid observations', () => {
  const inputs = [
    {type:'pointerdown',operation:1,id:1,timeOrigin:300,receiptMs:5},
    {type:'pointerup',operation:1,id:2,timeOrigin:300,receiptMs:10,eventMs:816442538870},
  ];
  const paints = [
    {operation:1,timeOrigin:300,monotonicMs:8},
    {operation:1,timeOrigin:500,monotonicMs:11},
    {operation:1,timeOrigin:300,monotonicMs:12},
  ];
  assert.equal(correlateOperations(inputs,paints)[0].receiptToSubmissionMs,2);
  assert.equal(correlateOperations(inputs,paints.slice(0,2))[0].status,'INVALID_OR_MISSING');
  assert.equal(correlateOperations(inputs,paints)[1].status,'INVALID_OR_MISSING');
});

test('Safari v4 late paint cannot be credited to a later gesture', async () => {
  const {readFile} = await import('node:fs/promises');
  for (const candidate of ['a','b']) {
    const trace = JSON.parse(await readFile(new URL(
      `../results/runtime/session-20261204T040251447750Z/safari-${candidate}/runtime.json`, import.meta.url)));
    assert.deepEqual(correlateOperations(trace.inputs,trace.paints).map(row=>row.status),
      Array(3).fill('INVALID_OR_MISSING'));
    const release = trace.inputs.find(row=>row.operation===1 && row.type==='pointerup');
    const simulatedPaint = {operation:1,timeOrigin:release.timeOrigin,monotonicMs:release.receiptMs+15};
    assert.equal(correlateOperations(trace.inputs,[...trace.paints,simulatedPaint])[0].receiptToSubmissionMs,15);
  }
});

test('approved Safari offset preserves the complete device-pixel drawing surface', () => {
  const bounds = {x:0,y:64,width:512,height:512};
  assert.deepEqual(calibrationCrop(bounds,2,[1200,848],safariOffsetY),[0,128,1024,1152]);
  assert.deepEqual(calibrationCrop(bounds,1.5,[1200,848],safariOffsetY),[0,96,768,864]);
  assert.throws(()=>calibrationCrop(bounds,1.333,[1200,848],safariOffsetY),/aligned/);
  assert.throws(()=>calibrationCrop(bounds,2,[1200,575],safariOffsetY),/bounds/);
  assert.throws(()=>calibrationCrop({...bounds,y:65},2,[1200,848],safariOffsetY),/layout/);
});
