import assert from 'node:assert/strict';

export function errorDetails(error) {
  return {name:error?.name ?? 'Error', message:error?.message || String(error),
    stack:error?.stack, protocol:error?.protocol, cleanup:error?.cleanup};
}

export async function acceptanceStage(stages, name, work) {
  const entry={name,status:'RUNNING'};
  stages.push(entry);
  try {
    const result=await work();
    entry.status='PASS';
    return result;
  } catch (error) {
    entry.status='FAIL';
    entry.error=errorDetails(error);
    throw error;
  }
}

export function acceptanceFailed(report) {
  return Boolean(report.infrastructureFailure ||
    Object.values(report.browsers).some(run=>run.failure || run.cleanupError ||
      run.tests.some(test=>test.status==='FAIL')));
}

export function recordUnrun(tests, names, reason) {
  const attempted=new Set(tests.map(test=>test.name));
  for (const name of names) {
    if (!attempted.has(name)) tests.push({name,status:'NOT_RUN',reason});
  }
}

// A deadline ends the attempt. The caller must tear down its owned browser session.
export async function withDeadline(work, milliseconds, label) {
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(work),
      new Promise((_, reject)=>{
        timer=setTimeout(()=>reject(Error(`Deadline exceeded: ${label}`)),milliseconds);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export function scenarioPlan(names, through) {
  if (!through) return [...names];
  const end=names.indexOf(through);
  if (end<0) throw Error(`Unknown scenario: ${through}`);
  if (end===0 || through==='responsive') return [through];
  return names.slice(1,end+1);
}

export function isSessionFailure(error) {
  return ['invalid session id','no such window'].includes(error?.protocol?.response?.error) ||
    /target page, context or browser has been closed|page crashed|browser disconnected|deadline exceeded: browser evaluation/i
      .test(error?.message ?? '');
}

export function assertRestored(before, after) {
  assert(before && after,'Expected committed project missing');
  for (const field of ['id','name','modified','revision','text']) {
    assert.equal(after[field],before[field],`Committed project ${field} changed`);
  }
}
