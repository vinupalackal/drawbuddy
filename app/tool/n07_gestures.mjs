import assert from 'node:assert/strict';

export function inverseFocal([x,y],state) {
  assert(state.scale>0,'Viewport scale must be positive');
  return [(x-state.originX)/state.scale,(y-state.originY)/state.scale];
}

function nearPoint(first,last,scale,label) {
  // Reuse the native drawing oracle's one-input-point quantization.
  assert(first.every((value,index)=>Math.abs(value-last[index])<=1/scale),label);
}

export function validateN07Trace(log) {
  const rows=[...log.matchAll(/^N07 ([\w-]+) (.+)$/gm)].map(([,stage,raw])=>({stage,...JSON.parse(raw)}));
  const baseline=rows[0], drawn=rows.at(-2), control=rows.at(-1);
  const moves=rows.slice(1,-2);
  assert(baseline?.stage==='baseline' && drawn?.stage==='drawn' && control?.stage==='control-zoom' && moves.length>=4 &&
    moves[0].stage==='pinch-out' && moves[1].stage==='pinch-in','Incomplete native gesture trace');
  assert(baseline.saved===1 && baseline.revision===1 && baseline.ink===1 && baseline.activeTouches===0 &&
    /^[a-f0-9]{32}$/.test(baseline.project) && /^[a-f0-9]{8}$/.test(baseline.checksum),'Missing committed baseline');
  assert(baseline.strokeIDs?.length===1 && /^[a-f0-9]{32}$/.test(baseline.strokeIDs[0]),
    'Missing committed stroke identity');
  const limits=moves.slice(2).map(({stage})=>stage).join(' ');
  assert(/^(?:max-\d+ )*max (?:min-\d+ )*min$/.test(limits),'Incomplete zoom boundary trace');
  assert(moves[0].zoom>baseline.zoom && moves[1].zoom<moves[0].zoom &&
    moves.find(({stage})=>stage==='max').zoom===4 && moves.at(-1).zoom===.5,'Pinch direction or boundary not reached');
  assert(moves[0].cancels===baseline.cancels+1,
    'Second contact did not cancel the first unfinished stroke');
  let before=baseline;
  const gestures=moves.map(after=>{
    assert(after.zoom>=.5 && after.zoom<=4 && after.scale>0 &&
      after.activeTouches===0 && after.contacts>=2 && after.gestures===before.gestures+1 &&
      [before.cancels,before.cancels+1].includes(after.cancels),
      'Required two-contact cancellation or lifecycle evidence missing');
    assert(after.hash===baseline.hash && after.ink===1 && after.project===baseline.project &&
      after.revision===1 && after.checksum===baseline.checksum && after.saved===1,
      'Navigation changed committed drawing');
    assert.deepEqual(after.strokeIDs,baseline.strokeIDs,'Navigation changed stroke identities');
    assert([after.firstFocalX,after.firstFocalY,after.lastFocalX,after.lastFocalY,
      after.panX,after.panY,before.panX,before.panY].every(Number.isFinite),'Missing focal or translation observation');
    const start=inverseFocal([after.firstFocalX,after.firstFocalY],before);
    const end=inverseFocal([after.lastFocalX,after.lastFocalY],after);
    nearPoint(start,end,after.scale,'Pinch did not preserve the focal document point');
    const result={stage:after.stage,zoom:[before.zoom,after.zoom],
      scale:[before.scale,after.scale],translation:[[before.panX,before.panY],[after.panX,after.panY]],
      focal:[[after.firstFocalX,after.firstFocalY],[after.lastFocalX,after.lastFocalY]],
      documentFocal:[start,end],cancelled:after.cancels,hash:after.hash};
    before=after;
    return result;
  });
  assert(drawn.ink===2 && drawn.priorHash===baseline.hash && drawn.activeTouches===0 &&
    drawn.saved===1 && drawn.project===baseline.project && drawn.revision===2 &&
    /^[a-f0-9]{8}$/.test(drawn.checksum) && drawn.checksum!==baseline.checksum &&
    [drawn.pointX,drawn.pointY,drawn.lastX,drawn.lastY].every(Number.isFinite),
    'Subsequent committed stroke or original layer preservation not proved');
  assert(drawn.strokeIDs?.length===2 && drawn.strokeIDs[0]===baseline.strokeIDs[0] &&
    drawn.strokeIDs[1]!==drawn.strokeIDs[0] && /^[a-f0-9]{32}$/.test(drawn.strokeIDs[1]),
    'Post-transform stroke identities do not preserve the baseline');
  assert(['zoom','scale','originX','originY','panX','panY'].every(key=>drawn[key]===before[key]),
    'Single-finger drawing changed the viewport');
  const expectedPoint=inverseFocal([drawn.pointX,drawn.pointY],before);
  nearPoint(expectedPoint,[drawn.lastX,drawn.lastY],before.scale,'Post-transform drawing mapped incorrectly');
  assert(control.zoom>drawn.zoom && control.zoom<=4 && control.hash===drawn.hash &&
    control.ink===2 && control.project===drawn.project && control.revision===2 &&
    control.checksum===drawn.checksum && control.saved===1 && control.activeTouches===0 &&
    control.gestures===drawn.gestures && control.cancels===drawn.cancels,
    'Explicit zoom control changed committed ink or was mistaken for two-contact input');
  assert.deepEqual(control.strokeIDs,drawn.strokeIDs,'Explicit control changed stroke identities');
  return {status:'BLOCKED_UNSUPPORTED',blockerKind:'PLATFORM_CAPABILITY',
    reason:'Native pinch and drawing assertions passed. Public XCTest APIs do not expose independently movable simultaneous contacts for the standalone two-finger pan; trackpad and physical input are separate.',
    evidence:{nativePinch:'PASS',explicitZoomControl:{status:'PASS',zoom:[drawn.zoom,control.zoom]},twoFingerPan:'NOT_RUN',trackpad:'NOT_RUN',physical:'NOT_RUN',
      gestures,baseline:{project:baseline.project,checksum:baseline.checksum,hash:baseline.hash,strokeIDs:baseline.strokeIDs},
      drawn:{checksum:drawn.checksum,strokeIDs:drawn.strokeIDs,expectedPoint,observedPoint:[drawn.lastX,drawn.lastY]}}};
}
