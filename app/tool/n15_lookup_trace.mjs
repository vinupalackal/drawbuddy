// Correlation is diagnostic only. A/UIKit endpoints cannot certify an XCTest result.
const keys=/^c[12]\.(?:lookup-start|lookup-end|hierarchy-start|hierarchy-end)$/;
const nativeStates=new Set(['ROOT_ABSENT','CANVAS_ABSENT','CANVAS_PRESENT','TRAVERSAL_LIMIT']);

export function correlateN15Lookup(log,text,identity) {
  const marks=[...log.matchAll(/^NATIVE_ACCEPTANCE_LOOKUP (.+)$/gm)]
    .map(match=>JSON.parse(match[1]));
  const samples=text.trim().split('\n').filter(Boolean).map(line=>JSON.parse(line));
  if ([...marks,...samples].some(row=>row.identity!==identity ||
      !Number.isFinite(row.uptime) || row.uptime<0)) throw Error('Invalid N15 lookup identity or timestamp');
  const byMark=new Map();
  for (const mark of marks) {
    if (!keys.test(mark.key) || byMark.has(mark.key) ||
        (mark.key.endsWith('lookup-end') && typeof mark.exists!=='boolean')) {
      throw Error('Invalid or duplicate N15 XCTest checkpoint');
    }
    byMark.set(mark.key,mark);
  }
  const bySample=new Map();
  for (const sample of samples) {
    const index=sample.kind+':'+sample.key;
    if (bySample.has(index) ||
        (sample.kind==='recovery'?!/^c[12]\.recovery$/.test(sample.key):
          !keys.test(sample.key) || !['uikit','dart'].includes(sample.kind)) ||
        (sample.kind==='uikit' && !nativeStates.has(sample.nativeAX))) {
      throw Error('Invalid or duplicate N15 application checkpoint');
    }
    bySample.set(index,sample);
  }
  return [1,2].flatMap(cycle=>{
    const start=byMark.get(`c${cycle}.lookup-start`);
    const end=byMark.get(`c${cycle}.lookup-end`);
    if (!start && !end) return [];
    if (start && end && end.uptime<start.uptime) throw Error('N15 XCTest checkpoints out of order');
    const checkpoints=['lookup-start','lookup-end','hierarchy-start','hierarchy-end'].map(phase=>{
      const key=`c${cycle}.${phase}`;
      const mark=byMark.get(key);
      const uikit=bySample.get('uikit:'+key);
      const dart=bySample.get('dart:'+key);
      const lag=mark && uikit?uikit.uptime-mark.uptime:null;
      return {phase,mark,uikit,dart,lagSeconds:lag};
    });
    const [before,after]=checkpoints;
    // Information only: an endpoint more than 250 ms from its request isn't
    // used to infer the state near XCTest's lookup.
    const near=entry=>entry.lagSeconds!==null && entry.lagSeconds>=0 && entry.lagSeconds<=0.25;
    const snapshot=entry=>entry.uikit?.sceneState===0 && entry.uikit?.window &&
      entry.uikit?.view && entry.uikit.nativeAX!=='TRAVERSAL_LIMIT' && entry.uikit.viewHidden===false && entry.uikit.accessibilityHidden===false;
    let observation='INCONCLUSIVE';
    if (near(before) && near(after) && before.uikit.uptime<=end.uptime &&
        snapshot(before) && snapshot(after)) {
      if (before.uikit.window!==after.uikit.window || before.uikit.view!==after.uikit.view) {
        observation='WINDOW_OR_VIEW_CHANGED';
      } else if (before.uikit.root!==after.uikit.root) {
        observation='ROOT_IDENTITY_CHANGED';
      } else if (before.uikit.nativeAX==='CANVAS_PRESENT' &&
          ['CANVAS_ABSENT','ROOT_ABSENT'].includes(after.uikit.nativeAX)) {
        observation='CANVAS_LOST_BETWEEN_ENDPOINTS';
      } else if (end.exists===false &&
          [before,after].every(point=>point.uikit.nativeAX==='CANVAS_PRESENT')) {
        observation='UIKIT_PRESENT_AT_ENDPOINTS_XCTEST_MISSED';
      } else {
        observation='ENDPOINTS_CAPTURED';
      }
    }
    // A lookup may start while Dart is still inactive, as in lIN6lT. That
    // does not invalidate a closely paired terminal observation.
    if (observation==='INCONCLUSIVE' && end?.exists===false && near(after) &&
        snapshot(after) && after.uikit.root && after.uikit.nativeAX==='CANVAS_ABSENT' &&
        after.dart?.tree?.canvas===true && after.dart.tree.lifecycle==='resumed' &&
        after.dart.uptime>=after.uikit.uptime && after.dart.uptime-end.uptime<=0.25) {
      observation='UIKIT_CANVAS_ABSENT_AT_FAILED_LOOKUP';
    }
    return {cycle,xctest:end?.exists===true?'OBSERVED':end?.exists===false?'MISSING':'NOT_REPORTED',
      observation,checkpoints,recovery:bySample.get(`recovery:c${cycle}.recovery`)};
  });
}
