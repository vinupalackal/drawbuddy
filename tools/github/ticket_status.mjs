const states=['Todo','In Progress','In Review','Blocked','Done','Deferred'];
const verdicts=['NOT_RUN','PASS','FAIL','BLOCKED','NOT_APPLICABLE'];
const unsafe=/(?:\/Users\/|\/private\/|file:\/\/|github_pat_|gh[pousr]_|\bBearer\s+\S+|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}|[<>])/i;
const allowedText=value=>typeof value==='string' && value.trim() && value.length<=2500 && !/[\r\n]/.test(value) && !unsafe.test(value);
const statusStart='<!-- drawbuddy-status:begin -->';
const statusEnd='<!-- drawbuddy-status:end -->';
const parentStart='<!-- drawbuddy-child-progress:begin -->';
const parentEnd='<!-- drawbuddy-child-progress:end -->';
function requireThat(condition,message) { if (!condition) throw Error(message); }
function one(values,message) { requireThat(values.length===1,message); return values[0]; }

export function validateIntent(intent) {
  requireThat(intent?.schemaVersion===1 && /^[A-Z0-9-]+$/.test(intent.trackingId??'') &&
    /^[a-z0-9][a-z0-9-]{0,79}$/.test(intent.id??''),'Invalid ticket synchronization identity');
  requireThat(states.includes(intent.status) && verdicts.includes(intent.acceptance) &&
    allowedText(intent.summary) && Array.isArray(intent.evidence) && intent.evidence.length &&
    intent.evidence.every(allowedText),'Status intent requires public-safe progress and evidence');
  requireThat(intent.status!=='Blocked' || allowedText(intent.blocker),'Blocked status requires an explicit blocker');
  requireThat(!intent.blocker || allowedText(intent.blocker),'Invalid blocker text');
  requireThat(intent.status!=='In Review' || intent.implementationComplete===true,'In Review requires completed implementation');
  if (intent.checklist!==undefined) {
    requireThat(Array.isArray(intent.checklist) && intent.checklist.length>0 &&
      intent.checklist.every(item=>item && /^[A-Z0-9-]+$/.test(item.id??'') &&
        allowedText(item.text) && verdicts.includes(item.verdict)) &&
      new Set(intent.checklist.map(item=>item.id)).size===intent.checklist.length,
    'Invalid or duplicate ticket progress checklist entry');
  }
  if (intent.status==='Done') {
    const c=intent.completion;
    requireThat(intent.implementationComplete===true && intent.acceptance==='PASS' &&
      c?.criteriaPassed===true && c?.runtimeEvidenceReviewed===true &&
      ['files','requirements','testCases','executedTests','regression','platforms','limitations'].every(key=>allowedText(c[key])),
    'Done requires reviewed acceptance, runtime evidence and a complete public-safe summary');
    requireThat(c.counts && ['PASS','FAIL','BLOCKED','NOT_RUN'].every(key=>Number.isInteger(c.counts[key]) && c.counts[key]>=0) &&
      c.counts.PASS>0 && c.counts.FAIL===0 && c.counts.BLOCKED===0 && c.counts.NOT_RUN===0,
    'Completed acceptance requires passing applicable checks and zero failed, blocked or unexecuted required tests');
    requireThat((intent.checklist??[]).every(item=>['PASS','NOT_APPLICABLE'].includes(item.verdict)),
      'Completed acceptance requires each listed verification gate to be resolved');
  }
  return intent;
}

function replaceSection(body,start,end,text) {
  const from=body.indexOf(start), to=body.indexOf(end);
  requireThat((from<0 && to<0) || (from>=0 && to>from && body.split(start).length===2 && body.split(end).length===2),
    'Malformed managed ticket status section');
  const section=`${start}\n${text}\n${end}`;
  return from<0?`${body}\n\n${section}`:body.slice(0,from)+section+body.slice(to+end.length);
}
function checkAcceptedBody(body,intent) {
  let next=replaceSection(body,statusStart,statusEnd,[
    '### Current implementation and acceptance',intent.summary,
    `- Project status: ${intent.status}`,`- Acceptance: ${intent.acceptance}`,
    ...(intent.blocker?[`- Blocker: ${intent.blocker}`]:[]),
    ...intent.evidence.map(e=>`- Evidence: ${e}`),
    ...(intent.checklist?.length?['','#### Verification progress',...intent.checklist.map(item=>
      `- [${item.verdict==='PASS'?'x':' '}] ${item.id}: ${item.text} (${item.verdict})`)]:[]),
  ].join('\n'));
  if (intent.status==='Done') {
    const start=next.indexOf('<!-- drawbuddy-managed:begin -->');
    const end=next.indexOf('<!-- drawbuddy-managed:end -->');
    requireThat(start>=0 && end>start,'Completed issue requires an existing managed acceptance checklist');
    next=next.slice(0,start)+next.slice(start,end)
      .replace(/^-( +)\[ \](?= )/gm,'-$1[x]')
      .replace(/^- Verdict: (?:NOT_RUN|PASS|FAIL|BLOCKED|NOT_APPLICABLE)$/m,'- Verdict: PASS')+next.slice(end);
  }
  return next;
}
const fieldValue=(item,name)=>item.fieldValues.nodes.find(value=>value.field?.name===name);
const completed=(issue,item)=>issue?.state==='closed' && issue.state_reason==='completed' &&
  !!item && fieldValue(item,'Status')?.name==='Done' && fieldValue(item,'Acceptance')?.name==='PASS';

function commentBody(intent,row) {
  const c=intent.completion;
  return [`<!-- drawbuddy-completion: ${intent.trackingId} ${intent.id} -->`,'## Implementation and acceptance summary',
    intent.summary,`- Changed components: ${c.files}`,`- Requirements: ${c.requirements}`,
    `- OpenSpec: ${row.change} ${row.tasks.join(', ')}`,`- Automated cases: ${c.testCases}`,
    `- Executed tests: ${c.executedTests}`,`- Results: ${Object.entries(c.counts).map(([key,n])=>`${key} ${n}`).join(', ')}`,
    `- Regression: ${c.regression}`,`- Platforms: ${c.platforms}`,'- Acceptance: PASS',
    ...intent.evidence.map(e=>`- Evidence: ${e}`),`- Limitations: ${c.limitations}`].join('\n');
}

export async function synchronizeTicket({mode,rows,project,byTracking,existingItems,intent,target,report,
  step,rest,pages,readItems,readFields,call,endpoint,canonicalComplete,login}) {
  validateIntent(intent);
  const row=one(rows.filter(candidate=>target===candidate.trackingId ||
    (/^#?\d+$/.test(target) && byTracking.get(candidate.trackingId)?.number===Number(target.replace(/^#/,'')))),
  'Ticket selector did not resolve uniquely to an existing tracked issue');
  requireThat(row.trackingId===intent.trackingId,'Ticket selector differs from the pending intent');
  const issue=byTracking.get(row.trackingId);
  requireThat(issue?.html_url===`https://github.com/${endpoint.slice(6)}/issues/${issue?.number}`,'Missing verified target issue');
  const itemsFor=(list,issue)=>list.filter(item=>item.content?.url===issue?.html_url && issue);
  const item=one(itemsFor(existingItems,issue),'Missing or duplicate target project item');
  requireThat(fieldValue(item,'Tracking ID')?.text===row.trackingId,'Project item Tracking ID does not match the issue');
  const fields=await step('Read existing ticket status fields',readFields);
  const readIssue=number=>rest('GET',`${endpoint}/issues/${number}`);
  const done=intent.status==='Done';
  const children=rows.filter(candidate=>candidate.parent===row.trackingId);
  if (done) {
    requireThat(row.ownerApproval!=='Pending' && !['Proposed','Deferred'].includes(row.scope),
      'Ticket implementation or scope has not been approved');
    requireThat(await canonicalComplete(row,intent),'Canonical OpenSpec task completion or scope-specific closure evidence is missing');
    requireThat(children.every(child=>{
      const childIssue=byTracking.get(child.trackingId);
      const childItems=itemsFor(existingItems,childIssue);
      return childItems.length===1 && completed(childIssue,childItems[0]);
    }),'Cannot close a parent with incomplete mandatory children');
  }
  requireThat(issue.state==='open' || (done && issue.state_reason==='completed'),'Existing issue is closed and will not be reopened or reclassified');
  requireThat(done || fieldValue(item,'Status')?.name!=='Done','Accepted project item cannot be transitioned back');
  const next=checkAcceptedBody(issue.body??'',intent);
  const path=`${endpoint}/issues/${issue.number}`;
  async function bodyUpdate(label,current,desired) {
    if (current.body===desired) return;
    if (mode==='verify') { report.discrepancies.push(label); return; }
    const url=`${endpoint}/issues/${current.number}`;
    await step(label,()=>{
      requireThat(readIssue(current.number).body===current.body,'Issue body changed during synchronization; retry after review');
      return rest('PATCH',url,{body:desired});
    },{mutating:true,reconcile:()=>{
      const observed=readIssue(current.number);
      return observed.body===desired?observed:null;
    }});
  }
  // Resolve all requested options before any writes.
  const fieldTargets=Object.entries({Acceptance:intent.acceptance,Status:intent.status}).map(([name,value])=>{
    const field=one(fields.filter(f=>f.name===name && f.dataType==='SINGLE_SELECT'),`Missing or duplicate ${name} field`);
    const option=one(field.options.filter(o=>o.name===value),`Missing or duplicate ${name} option ${value}`);
    return {field,option};
  });
  if (done) {
    const body=commentBody(intent,row);
    const readComment=()=>{
      const markerLine=body.split('\n')[0];
      const prefix=`<!-- drawbuddy-completion: ${intent.trackingId} `;
      const matches=pages(`${path}/comments?per_page=100`).filter(c=>c.body?.split('\n')[0]?.startsWith(prefix));
      requireThat(matches.length<=1,'Duplicate completion comment marker');
      const found=matches[0];
      requireThat(!found || (found.user?.login===login && found.body.split('\n')[0]===markerLine && found.body===body),
        'Existing completion comment differs from the intended evidence');
      return found;
    };
    const found=await step('Read completion comment',readComment);
    if (!found && mode==='verify') report.discrepancies.push('Completion comment is missing');
    else if (!found) await step('Post the acceptance summary comment',()=>rest('POST',`${path}/comments`,{body}),
      {mutating:true,reconcile:readComment,target:{issueNumber:issue.number,intentId:intent.id}});
  }
  await bodyUpdate(`Update status and evidence on #${issue.number}`,issue,next);
  for (const {field,option} of fieldTargets) {
    if (fieldValue(item,field.name)?.name===option.name) continue;
    if (mode==='verify') { report.discrepancies.push(`Project ${field.name} differs from the intent`); continue; }
    await step(`Set Project ${field.name} to ${option.name}`,()=>call(['project','item-edit','--id',item.id,
      '--project-id',project.id,'--field-id',field.id,'--single-select-option-id',option.id]),{
        mutating:true,retryWrite:true,operation:'updateProjectV2ItemFieldValue',
        target:{projectItemId:item.id,fieldId:field.id},
        reconcile:()=>{
          const observed=one(itemsFor(readItems(),issue),'Project item unavailable during readback');
          requireThat(observed.id===item.id,'Project item identity changed');
          return fieldValue(observed,field.name)?.name===option.name?observed:null;
        },
      });
  }
  if (done && issue.state!=='closed') {
    if (mode==='verify') report.discrepancies.push('Issue is still open');
    else await step('Close accepted issue with the Completed reason',()=>{
      const currentItems=readItems();
      requireThat(children.every(child=>{
        const prior=byTracking.get(child.trackingId);
        const remote=prior && readIssue(prior.number);
        const matches=itemsFor(currentItems,remote);
        return matches.length===1 && completed(remote,matches[0]);
      }),'Mandatory child state changed before closure');
      return rest('PATCH',path,{state:'closed',state_reason:'completed'});
    },{mutating:true,retryWrite:true,reconcile:()=>{
      const observed=readIssue(issue.number);
      return observed.state==='closed' && observed.state_reason==='completed'?observed:null;
    }});
  }
  if (done && row.parent) {
    const parent=byTracking.get(row.parent);
    requireThat(parent?.state==='open' || (issue.state==='closed' && parent?.state_reason==='completed'),
      'Expected an open parent to record progress');
    const siblings=rows.filter(candidate=>candidate.parent===row.parent);
    // Dry run previews the current child's expected completion; apply uses readback.
    const freshestItems=mode==='apply'?await step('Read project items for parent progress',readItems):existingItems;
    const accepted=siblings.filter(sibling=>{
      if (mode==='dry-run' && sibling.trackingId===row.trackingId) return true;
      const prior=byTracking.get(sibling.trackingId);
      if (!prior) return false;
      const child=mode==='apply'?readIssue(prior.number):prior;
      const matches=itemsFor(freshestItems,child);
      return matches.length===1 && completed(child,matches[0]);
    });
    const progress=replaceSection(parent.body??'',parentStart,parentEnd,
      `### Child acceptance progress\n${accepted.length}/${siblings.length} tracked child issues accepted. Parent and milestone acceptance are reviewed separately.`);
    if (parent.state==='open') await bodyUpdate(`Reconcile child acceptance on #${parent.number}`,parent,progress);
    else requireThat(accepted.length===siblings.length,'Closed parent has incomplete mandatory children');
  }
  if (mode==='verify' && !report.discrepancies.length) report.tracking.push({
    trackingId:row.trackingId,issueNumber:issue.number,issueURL:issue.html_url,issueState:issue.state,
    issueStateReason:issue.state_reason,projectItemId:item.id,status:fieldValue(item,'Status').name,
    acceptance:fieldValue(item,'Acceptance').name,evidence:intent.evidence,change:row.change,tasks:row.tasks,scenarios:row.scenarios,
    parentIssueNumber:byTracking.get(row.parent)?.number,
    milestone:issue.milestone?.title,milestoneState:issue.milestone?.state,
  });
}

export function publishedTicketStatus(body) {
  if (!body?.includes(statusStart)) return null;
  requireThat(body.split(statusStart).length===2 && body.split(statusEnd).length===2,
    'Malformed published ticket status section');
  const content=body.split(statusStart)[1].split(statusEnd)[0];
  const status=content.match(/^- Project status: (.+)$/m)?.[1];
  const acceptance=content.match(/^- Acceptance: (.+)$/m)?.[1];
  requireThat(states.includes(status) && verdicts.includes(acceptance),'Invalid published ticket status');
  return {status,acceptance};
}
