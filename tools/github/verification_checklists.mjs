const checks={
  implementation:[
    'Map the ticket acceptance criteria to automated feature or defect cases and isolated fixtures. Reproduce a confirmed defect first where feasible.',
    'Develop the tests with the implementation. Exercise applicable positive, negative, boundary, and recovery cases.',
    'Execute focused automated tests during development, then run applicable integration and end-to-end cases on the required platforms and the relevant regression suite.',
    'Record expected and actual results, test IDs, source and build identity, platform, verdict, and evidence links. Keep blocked or unexecuted gates open.',
  ],
  exploration:[
    'Map applicable requirements to proposed test cases, fixtures, environments, expected outcomes, and acceptance and regression gates.',
    'Execute independently available investigations or prototype checks, and record evidence, limitations, and decisions still needed.',
  ],
  research:[
    'Define investigation questions, methods, and observable outcomes. Run authorized independent checks when available and record evidence and limitations.',
  ],
  approval:[
    'Verify the decision or approval against its source and record the exact scope, remaining gates, and supporting evidence.',
  ],
  documentation:[
    'Verify the deliverable against authoritative sources and applicable evidence. Run relevant document, link, or traceability checks and record results.',
  ],
  environment:[
    'Run applicable toolchain, target-readiness, or build and launch probes. Record versions, identities, outcomes, and exact blockers.',
  ],
  acceptance:[
    'Map the ticket criteria to existing scenario IDs and add missing verification cases where needed.',
    'Execute the applicable platform scenarios and relevant regressions with isolated fixtures or controlled manual procedures where required.',
    'Record expected and actual outcomes, target and build identity, evidence links, and any blocked or unexecuted criteria.',
  ],
  rollup:[
    'Reconcile each applicable child or delivery gate against its requirement-to-test mapping, executed regression evidence, platform coverage, and unresolved blockers.',
  ],
};

export const verificationProfiles=Object.keys(checks);
const start='<!-- drawbuddy-verification:begin -->';
const end='<!-- drawbuddy-verification:end -->';

export function refreshVerification(body,row,managedEnd,priorBody=body) {
  if (!row.verificationProfile || row.status==='Done') return body;
  const index=body.indexOf(start), finish=body.indexOf(end);
  if ((index<0)!==(finish<0) || (index>=0 &&
      (finish<=index || body.indexOf(start,index+1)>=0 || body.indexOf(end,finish+1)>=0))) {
    throw Error(`Malformed verification checklist on ${row.trackingId}`);
  }
  const ownerStart=priorBody.indexOf(start);
  const ownerEnd=priorBody.indexOf(end);
  const prior=ownerStart<0?'':priorBody.slice(ownerStart,ownerEnd);
  const criteria=[...(row.verificationFocus?[row.verificationFocus]:[]),...checks[row.verificationProfile]];
  const section=[start,'### Test and evidence checklist',
    ...criteria.map(check=>
      `- [${prior.split('\n').some(line=>line===`- [x] ${check}`||line===`- [X] ${check}`)?'x':' '}] ${check}`),
    end].join('\n');
  const begin=body.indexOf('<!-- drawbuddy-managed:begin -->');
  const limit=body.indexOf(managedEnd);
  if (index>=0 && !(begin>=0 && begin<index && finish<limit)) throw Error(`Verification checklist lies outside managed content on ${row.trackingId}`);
  if (index>=0) return body.slice(0,index)+section+body.slice(finish+end.length);
  const insertion=body.indexOf(managedEnd);
  if (insertion<0) throw Error(`Missing managed issue section on ${row.trackingId}`);
  return body.slice(0,insertion)+section+'\n\n'+body.slice(insertion);
}
