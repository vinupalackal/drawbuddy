import {isDeepStrictEqual} from 'node:util';
import {crc32} from 'node:zlib';

const checksum = text => crc32(Buffer.from(text)).toString(16).padStart(8,'0');
const writer = value => typeof value==='string' && /^writer-[1-9]\d*$/.test(value);
const collision = 'Editing ownership expired or changed.';

export function documentEvidence(text) {
  const envelope = JSON.parse(text);
  if (checksum(envelope.project) !== envelope.crc32) {
    throw Error('Invalid lease evidence document checksum');
  }
  const document = JSON.parse(envelope.project);
  if (document.schema !== 1) throw Error('Invalid lease evidence document schema');
  return {
    project:document.id, revision:document.revision, checksum:envelope.crc32, name:document.name,
    strokes:document.layers.flatMap(layer=>layer.strokes.map(stroke=>stroke.id)),
  };
}

export function verifyNativeLease({identity, scenario, checkpoints, events, final}) {
  const checks=[];
  const check=(id,condition,expected)=>{
    checks.push({id,expected,verdict:condition?'PASS':'FAIL'});
    return condition;
  };
  const report={requirements:['DB-AS-032','DB-AS-040'],task:'E.1',scenario,
    identity,checks};
  const blocked=reason=>({status:'BLOCKED_UNAVAILABLE',reason,leaseEvidence:report});
  if (!events?.length) return blocked('Isolated native lease artifact missing or empty');
  const stages=scenario==='N15'?['baseline','resumed-1','resumed-2']:
    scenario==='N16'?['baseline','resumed-1','edited']:[];
  if (!check('LEASE-NATIVE-CHECKPOINTS',stages.length===3 && checkpoints?.length===3 &&
      checkpoints.every((item,index)=>item.stage===stages[index]) && final,
      'All native checkpoints and independent final readback are present')) {
    return {status:'FAIL',reason:'Missing native lease checkpoints or durable readback',leaseEvidence:report};
  }
  const [baseline,...remaining]=checkpoints;
  if (!check('LEASE-PROJECT',events.every(event=>event.identity===identity &&
      event.project===baseline.project && event.before?.project===baseline.project &&
      event.after?.project===baseline.project),'All events belong to the exact isolated application and project')) {
    return {status:'FAIL',reason:'Lease evidence identity mismatch',leaseEvidence:report};
  }
  const relevant=events.filter(event=>event.after.revision>0);
  if (!check('LEASE-SEQUENCE',relevant.map(event=>event.op).join(',')===
      (scenario==='N15'?'save,acquire,acquire':'save,acquire,save'),
      'Baseline save, required native reacquisitions and N16 edit in order')) {
    return {status:'FAIL',reason:'Unexpected native lease checkpoint sequence',leaseEvidence:report};
  }
  const appWriter=relevant[0].writer;
  const verifyAttempt=(attempt,snapshot,token,expired)=>{
    if (!attempt) return false;
    let candidate;
    try { candidate=documentEvidence(attempt.candidate); } catch { return false; }
    return writer(attempt.writer) && (expired?attempt.writer===token:attempt.writer!==token) &&
      candidate.project===snapshot.project && candidate.revision===snapshot.revision+1 &&
      candidate.checksum!==snapshot.checksum && typeof snapshot.name==='string' &&
      typeof candidate.name==='string' && candidate.name!==snapshot.name &&
      isDeepStrictEqual(candidate.strokes,snapshot.strokes) &&
      Number.isSafeInteger(attempt.at) && (expired?attempt.at>=snapshot.until:attempt.at<snapshot.until) &&
      attempt.status==='conflict' && attempt.reason===collision && attempt.identicalBytes===true &&
      isDeepStrictEqual(attempt.before,snapshot) && isDeepStrictEqual(attempt.after,snapshot);
  };
  for (const [index,event] of relevant.entries()) {
    const checkpoint=[baseline,...remaining][index];
    const {before,after}=event;
    const id=checkpoint.stage;
    check('LEASE-ATTR:'+id,writer(appWriter) && event.writer===appWriter &&
      after.owner===appWriter && event.status==='ok' &&
      Number.isSafeInteger(event.started) && Number.isSafeInteger(event.finished) &&
      event.finished>=event.started && Number.isSafeInteger(after.until) &&
      after.until>event.finished && after.until>=event.started+30000 &&
      after.until<=event.finished+30000,
    'Persisted owner matches request token; lease expiry falls inside acquisition window plus 30s');
    check('LEASE-HEAD:'+id,after.revision===checkpoint.revision &&
      after.checksum===checkpoint.checksum && Array.isArray(after.strokes) &&
      after.strokes.length===checkpoint.ink &&
      (event.op==='acquire'?before.revision===after.revision && before.checksum===after.checksum &&
        before.previous===after.previous && isDeepStrictEqual(before.strokes,after.strokes):
        before.revision+1===after.revision && after.previous===before.checksum),
    'Persisted head agrees with XCTest; authorized acquisition preserves head and predecessor');
    check('LEASE-COMPETE:'+id,verifyAttempt(event.competing,after,appWriter,false),
      'Different writer submits a valid next revision, receives ownership conflict, and leaves exact bytes unchanged');
    if (index===1 && scenario==='N15') {
      check('LEASE-EXP',before.owner===appWriter && Number.isSafeInteger(before.until) &&
        event.started>=before.until && after.until>before.until &&
        verifyAttempt(event.expired,before,appWriter,true),
      'Real expiry and rejection of the expired token precede reacquisition by the native writer');
    }
  }
  const last=relevant.at(-1).after;
  check('LEASE-FINAL',final.project===last.project && final.revision===last.revision &&
    final.checksum===last.checksum && final.name===last.name && isDeepStrictEqual(final.strokes,last.strokes) &&
    final.previous===last.previous && final.ownerPresent===true && Number.isSafeInteger(final.until) && final.until>=last.until,
  'Independent final readback matches post-fencing head and predecessor');
  return checks.every(check=>check.verdict==='PASS')?{status:'PASS',leaseEvidence:report}:
    {status:'FAIL',reason:'Native writer lease or fencing evidence failed validation',leaseEvidence:report};
}
