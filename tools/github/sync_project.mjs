#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {lookup} from 'node:dns/promises';
import {mkdir, mkdtemp, readFile, rename, rm, writeFile} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import {refreshVerification,verificationProfiles} from './verification_checklists.mjs';
import {publishedTicketStatus,synchronizeTicket,validateIntent} from './ticket_status.mjs';

const owner='vinupalackal', repo='vinupalackal/drawbuddy';
const title='Draw Buddy — Product Development';
const repositoryURL='https://github.com/'+repo;
const here=dirname(fileURLToPath(import.meta.url));
const selects={
  Status:['Todo','In Progress','In Review','Blocked','Done','Deferred'],
  Priority:['P0','P1','P2','P3'],
  Workstream:['Native Acceptance','Cross-platform MVP','Web','Android','AI Foundation','AI Implementation','Security and Privacy','Release','Deferred Research'],
  Platform:['Web','iOS','Android','Backend','Cross-platform'],
  Acceptance:['NOT_RUN','PASS','FAIL','BLOCKED','NOT_APPLICABLE'],
  'Owner Approval':['Approved','Pending','Not Required'],
};
const texts=['Tracking ID','OpenSpec Change','OpenSpec Task','Evidence','Dependencies'];
const workstreamLabels=['native','mvp','web','android','ai','ai','security','release','mvp'];
const classifications=['bug','enhancement','testing','documentation','architecture','blocked','environment','owner-approval','deferred'];
const labelColor='586069';
const marker=id=>`<!-- drawbuddy-tracking: ${id} -->`;
const norm=s=>s.trim().toLowerCase();
const sensitive=/(?:\/Users\/|\/private\/|file:\/\/|github_pat_|gh[pousr]_|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})/i;
const sanitize=s=>String(s).replace(/(?:github_pat_|gh[pousr]_)[\w]+/gi,'[redacted]').replace(/(?:authorization:\s*(?:bearer|token)\s+)\S+/gi,'Authorization: [redacted]');

function invariant(ok,message) { if (!ok) throw Error(message); }
function unique(items,message) {
  invariant(items.length<=1,message);
  return items[0];
}
export function validate(data) {
  invariant(data.schemaVersion===1 && Array.isArray(data.issues) && data.issues.length,'Invalid manifest');
  invariant(!data.projectNumber || Number.isInteger(data.projectNumber) && data.projectNumber>0,'Invalid pinned project number');
  const milestones=data.milestones??[];
  invariant(Array.isArray(milestones) && new Set(milestones).size===milestones.length &&
    milestones.every(name=>typeof name==='string' && /^M\d{2} [\w &-]+$/.test(name)),'Invalid milestones');
  const ids=new Set();
  const byId=new Map();
  for (const row of data.issues) {
    const id=row.trackingId;
    invariant(typeof id==='string' && /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(id) && !ids.has(id),`Invalid or duplicate tracking ID: ${id}`);
    ids.add(id);
    byId.set(id,row);
    for (const key of ['title','description','closure','change','blocker','evidence']) {
      const value=row[key];
      invariant(typeof value==='string' && !sensitive.test(value) && !/[<>]/.test(value) &&
        (value.trim() || ['blocker','evidence'].includes(key)),`${id} invalid or unsafe ${key}`);
    }
    for (const [key, values] of Object.entries({
      priority:selects.Priority,status:selects.Status,workstream:selects.Workstream,platform:selects.Platform,
      acceptance:selects.Acceptance,ownerApproval:selects['Owner Approval'],
    })) invariant(values.includes(row[key]),`${id} invalid ${key}`);
    for (const [key, pattern] of Object.entries({tasks:/^[A-Z0-9]+\.\d+$/,scenarios:/^N(?:0[1-9]|1[0-9]|2[0-6])$/,dependencies:/^[A-Z0-9-]+$/})) {
      invariant(Array.isArray(row[key]) && row[key].every(value=>typeof value==='string' && pattern.test(value)) &&
        new Set(row[key]).size===row[key].length,`${id} invalid ${key}`);
    }
    invariant(row.status!=='Done' || (row.acceptance==='PASS' && row.evidence.trim()),`${id} Done requires passing evidence`);
    if (data.verificationPolicyVersion) {
      invariant(data.verificationPolicyVersion===1 && verificationProfiles.includes(row.verificationProfile),
        `${id} missing or invalid verification policy profile`);
      invariant(!row.verificationFocus || typeof row.verificationFocus==='string' &&
        !sensitive.test(row.verificationFocus) && !/[<>\r\n]/.test(row.verificationFocus),`${id} invalid verification focus`);
    }
    if (milestones.length) {
      invariant(milestones.includes(row.milestone),`${id} invalid milestone`);
      invariant(['Approved','Proposed','Deferred'].includes(row.scope) &&
        ['Umbrella','Delivery','Regression'].includes(row.kind),`${id} invalid scope or tracking kind`);
      invariant(row.scope!=='Proposed' || (row.ownerApproval==='Pending' && ['Blocked','Deferred'].includes(row.status)),
        `${id} proposed work must remain gated`);
    }
  }
  for (const row of data.issues) for (const dep of row.dependencies) {
    invariant(ids.has(dep) && dep!==row.trackingId,`${row.trackingId} invalid dependency ${dep}`);
  }
  const active=new Set(), seen=new Set();
  function visit(id) {
    invariant(!active.has(id),`Tracking relationship cycle at ${id}`);
    if (seen.has(id)) return;
    active.add(id);
    const row=byId.get(id);
    if (row.parent) {
      invariant(byId.get(row.parent)?.kind==='Umbrella',`${id} parent must be a tracked umbrella`);
      visit(row.parent);
    }
    row.dependencies.forEach(visit);
    active.delete(id);
    seen.add(id);
  }
  ids.forEach(visit);
  invariant(Object.entries(data.pinnedIssues??{}).every(([id,number])=>ids.has(id) && Number.isInteger(number) && number>0) &&
    new Set(Object.values(data.pinnedIssues??{})).size===Object.keys(data.pinnedIssues??{}).length,'Invalid pinned issue identity');
  if (data.priorityScheme) {
    invariant(Object.keys(data.priorityScheme).join(',')===selects.Priority.join(','),'Priority scheme must be ordered P0–P3');
    for (const [name, config] of Object.entries(data.priorityScheme)) {
      invariant(typeof config.description==='string' && config.description.trim() && config.description.length<=100 &&
        !sensitive.test(config.description) && /^[A-F0-9]{6}$/.test(config.labelColor) &&
        ['RED','ORANGE','BLUE','GRAY'].includes(config.fieldColor) &&
        Number.isInteger(config.count) && data.issues.filter(row=>row.priority===name).length===config.count,
      `Priority scheme or manifest count is invalid for ${name}`);
    }
  }
  return data.issues;
}
function gh(args,input, text=false) {
  const proc=spawnSync('gh',args,{input:input===undefined?undefined:JSON.stringify(input),
    encoding:'utf8',maxBuffer:64*1024*1024,timeout:90000,env:{...process.env,GH_PROMPT_DISABLED:'1',GH_DEBUG:''}});
  if (proc.error || proc.status!==0) throw Error(sanitize(proc.error?.message || proc.stderr || 'GitHub CLI failed').trim());
  if (text) return proc.stdout;
  if (!proc.stdout.trim()) return null;
  try { return JSON.parse(proc.stdout); }
  catch { throw Error('GitHub CLI returned an unreadable response after execution'); }
}
function labelsFor(row) {
  return [`priority:${row.priority}`,`workstream:${workstreamLabels[selects.Workstream.indexOf(row.workstream)]}`,
    ...(row.status==='Blocked'?['blocked']:row.status==='Deferred'?['deferred']:[]),
    ...(row.ownerApproval==='Pending'?['owner-approval']:[])];
}
function fieldsFor(row) {
  return {
    Status:row.status, Priority:row.priority, Workstream:row.workstream, Platform:row.platform,
    Acceptance:row.acceptance,'Owner Approval':row.ownerApproval,'Tracking ID':row.trackingId,
    'OpenSpec Change':row.change,'OpenSpec Task':[...row.tasks,...row.scenarios].join(', '),
    Evidence:row.evidence, Dependencies:row.dependencies.join(', '),
  };
}
const beginning='<!-- drawbuddy-managed:begin -->', ending='<!-- drawbuddy-managed:end -->';
function managed(row,parent,children=[]) {
  const roadmap=[
    row.milestone && `- Milestone: ${row.milestone}`,
    row.scope && `- Scope: ${row.scope}. Tracking this work does not grant implementation approval.`,
    row.parent && `- Parent: ${parent?`#${parent.number} (${row.parent})`:row.parent}`,
    children.length && `- Child tracking IDs: ${children.join(', ')}`,
  ].filter(Boolean).join('\n');
  return [beginning,`## Objective\n${row.description}`,`## Implementation and verification\n- [ ] ${row.description}\n- [ ] ${row.closure}`,
    `## Acceptance and traceability\n- Change: \`${row.change}\`\n- Tasks and scenarios: ${[...row.tasks,...row.scenarios].join(', ') || 'No canonical task assigned'}\n- Verdict: ${row.acceptance}\n- Evidence: ${row.evidence || 'Pending'}\n- Dependencies: ${row.dependencies.join(', ') || 'None recorded'}\n- Blocker: ${row.blocker || 'None recorded'}\n- Owner approval: ${row.ownerApproval}${roadmap?'\n'+roadmap:''}`,ending].join('\n\n');
}
function reconcileIssue(issues,row) {
  const matches=issues.filter(issue=>issue.body?.includes(marker(row.trackingId)) ||
    issue.title?.startsWith(`[${row.trackingId}] `));
  const issue=unique(matches,`Duplicate matching issues for ${row.trackingId}: ${matches.map(i=>i.number).join(', ')}`);
  if (issue) {
    const tags=[...(issue.body??'').matchAll(/<!-- drawbuddy-tracking: ([A-Z0-9-]+) -->/g)].map(m=>m[1]);
    invariant(tags.length<=1 && tags.every(tag=>tag===row.trackingId),`Conflicting issue marker for ${row.trackingId}`);
  } else {
    invariant(!issues.some(i=>norm(i.title??'')===norm(row.title)),
      `Existing issue title matches ${row.trackingId} without a tracking ID; reconcile manually before creating`);
  }
  return issue;
}
const gqlFields=`id name dataType`;
const itemQuery=`
query($id:ID!, $cursor:String) {
  node(id:$id) { ... on ProjectV2 {
    items(first:50,after:$cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { id content { ... on Issue { id number url } }
        fieldValues(first:50) { totalCount nodes {
          ... on ProjectV2ItemFieldTextValue { text field { ... on ProjectV2FieldCommon { name } } }
          ... on ProjectV2ItemFieldSingleSelectValue { name optionId field { ... on ProjectV2FieldCommon { name } } }
        } }
      }
    }
  } }
}`;
const projectQuery=`
query($id:ID!, $cursor:String) {
  node(id:$id) { ... on ProjectV2 {
    id number title url public closed viewerCanUpdate owner { ... on User { login } ... on Organization { login } }
    repositories(first:100,after:$cursor) { pageInfo { hasNextPage endCursor } nodes { nameWithOwner } }
  } }
}`;
const fieldQuery=`
query($id:ID!, $cursor:String) {
  node(id:$id) { ... on ProjectV2 {
    fields(first:50,after:$cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { ... on ProjectV2FieldCommon { ${gqlFields} }
        ... on ProjectV2SingleSelectField { databaseId options { id name color description } }
      }
    }
  } }
}`;
const viewQuery=`
query($id:ID!, $cursor:String) {
  node(id:$id) { ... on ProjectV2 {
    views(first:50,after:$cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { id number name layout filter
        verticalGroupByFields(first:5) { nodes { ... on ProjectV2FieldCommon { id name } } }
      }
    }
  } }
}`;

function transient(error) {
  const message=error.message;
  if (/\b(?:401|403|404|422|429)\b(?=[: )]|$)|permission|forbidden|unauthoriz|rate.limit|validation|invalid|unprocessable/i.test(message)) return false;
  return /something went wrong while executing|internal server error|\b(?:HTTP|status(?: code)?)\s*[:=]?\s*50[0234]\b|temporar(?:y|ily)|timed?\s*out|ETIMEDOUT|ECONNRESET|EPIPE|unexpected EOF|unreadable response after execution/i.test(message);
}
function diagnostics(error) {
  const message=sanitize(error.message);
  const requestId=message.match(/\b[A-F0-9]{4}:[A-F0-9]{4,}:[A-F0-9]{4,}:[A-F0-9]{4,}:[A-F0-9]{4,}\b/i)?.[0];
  return {message,...(requestId?{requestId}:{}),transient:transient(error)};
}

export async function synchronize(mode,rows,{call=gh,report,save=async()=>{},dns=lookup,sleep=wait,
  milestones=[],projectNumber,pinnedIssues={},priorityScheme,checklistsOnly=false,
  ticket,intent,canonicalComplete=canonicalTasksComplete}={}) {
  const write=mode==='apply';
  const endpoint=`repos/${repo}`;
  const graphql=(query,variables={})=>{
    const reply=call(['api','graphql','--method','POST','--input','-'],{query,variables});
    invariant(reply?.data && !reply.errors?.length,
      `GraphQL failed: ${sanitize(reply?.errors?.map(error=>error.message).join('; ') || 'no data')}`);
    return reply.data;
  };
  const rest=(method,path,body)=>call(['api','--method',method,path,...(body?['--input','-']:[])],body);
  const pages=path=>call(['api','--paginate','--slurp',path]).flat();
  async function readAgain(run) {
    for (let attempt=0;;attempt++) {
      try { return await run(); }
      catch(error) {
        if (attempt===2 || !transient(error)) throw error;
        await sleep(500*2**attempt);
      }
    }
  }
  async function step(action,run,{mutating=false,reconcile,retryWrite=false,operation,target}={}) {
    const entry={action,status:'PLANNED',...(operation?{operation}:{}),...(target?{target}:{})};
    report.operations.push(entry);
    if (mutating && !write) return;
    const complete=async(result)=>{
      entry.status='COMPLETE';
      if (result && typeof result==='object') for (const key of ['id','number','url','html_url','node_id']) {
        if (result[key]!==undefined) (entry.identifiers??={})[key]=result[key];
      }
      await save();
      return result;
    };
    for (let attempt=0;attempt<3;attempt++) {
      entry.status='RUNNING';
      entry.attempts=attempt+1;
      await save();
      let result;
      try { result=await run(); }
      catch(error) {
        const detail=diagnostics(error);
        (entry.errors??=[]).push(detail);
        entry.error=detail.message;
        entry.status=mutating && detail.transient?'OUTCOME_UNKNOWN':'FAILED';
        await save();
        if (!detail.transient) throw error;
        if (!mutating) {
          if (attempt===2) throw error;
          await sleep(500*2**attempt);
          continue;
        }
        if (!reconcile) throw error;
        // Observe the server before any replay. Creates are never replayed in this run.
        try {
          for (let probe=0;probe<3;probe++) {
            await sleep(500*2**probe);
            const observed=await readAgain(reconcile);
            if (observed) {
              entry.recovery='VERIFIED_BY_READBACK';
              delete entry.error;
              return await complete(observed);
            }
          }
          entry.recovery='DESIRED_STATE_NOT_OBSERVED';
        } catch(readError) {
          entry.recovery='READBACK_FAILED';
          entry.readbackError=diagnostics(readError);
          await save();
          throw error;
        }
        await save();
        if (!retryWrite || attempt===2) throw error;
        continue;
      }
      return complete(result);
    }
  }
  function connections(query,id,field) {
    const nodes=[];
    let cursor=null, root;
    do {
      root=graphql(query,{id,cursor}).node;
      invariant(root?.[field],`Could not read project ${field}`);
      const connection=root[field];
      nodes.push(...connection.nodes.filter(Boolean));
      cursor=connection.pageInfo.hasNextPage?connection.pageInfo.endCursor:null;
      invariant(!connection.pageInfo.hasNextPage || cursor,`Missing pagination cursor for ${field}`);
    } while (cursor);
    return {root,nodes};
  }
  await step('GitHub CLI version',()=>{ report.preflight.cli=call(['--version'],undefined,true).split('\n')[0]; });
  await step('GitHub DNS',async()=>{ await dns('api.github.com'); report.preflight.dns='PASS'; });
  await step('GitHub HTTPS and authentication',()=>{
    const identity=call(['api','user']);
    report.preflight.login=identity.login;
    invariant(norm(identity.login)===owner,`Expected authenticated account ${owner}`);
  });
  await step('Repository visibility and issue write role',()=>{
    const actual=rest('GET',endpoint);
    report.preflight.repository={url:actual.html_url,visibility:actual.visibility,permissions:actual.permissions};
    invariant(actual.full_name.toLowerCase()===repo && actual.has_issues,`Issues disabled or wrong repository`);
    invariant(actual.permissions?.push || actual.permissions?.maintain || actual.permissions?.admin,
      'Missing repository issue write role (Write, Maintain or Admin)');
  });
  async function readProject() {
    const projects=call(['project','list','--owner',owner,'--closed','--limit','1000','--format','json']);
    invariant(projects.totalCount<=projects.projects.length,'GitHub project inventory truncated');
    const found=unique(projects.projects.filter(p=>norm(p.title)===norm(title)),'Duplicate matching project titles');
    if (!found) return null;
    const {root,nodes}=connections(projectQuery,found.id,'repositories');
    invariant(root.id===found.id && Number.isInteger(root.number) &&
      root.url===`https://github.com/users/${owner}/projects/${root.number}`, 'Project identity or URL did not match the owner');
    return {...root,repositories:nodes.map(r=>r.nameWithOwner)};
  }
  let project=await step('Projects access and project lookup',readProject);
  if (projectNumber) invariant(project?.number===projectNumber,`Required project #${projectNumber} was not found by exact identity; no project was created`);
  if (project) {
    invariant(norm(project.owner.login)===owner,'Wrong project owner');
    report.project=project;
    if (project.closed) throw Error('Matching project is closed; review it before synchronizing.');
    report.preflight.projectsWrite=project.viewerCanUpdate?'PROJECT_ROLE_CONFIRMED':'DENIED';
  } else {
    report.preflight.projectsWrite='UNVERIFIED_UNTIL_CREATE';
  }
  // Classic tokens report scopes in HTTP headers. Capture only the allowlisted scope names.
  await step('Inspect reported token scopes',()=>{
    const raw=call(['api','--include','user'],undefined,true);
    const scope=/^x-oauth-scopes:[ \t]*([^\r\n]*)/im.exec(raw);
    if (!scope || !scope[1].trim()) { report.preflight.tokenScopes='NOT_REPORTED'; return; }
    const granted=scope[1].split(/,\s*/);
    report.preflight.tokenScopes=['repo','public_repo','project','read:project'].filter(s=>granted.includes(s));
    const missing=[];
    if (!granted.includes('project')) missing.push('project');
    if (!granted.includes('repo') && !(report.preflight.repository.visibility==='public' && granted.includes('public_repo'))) {
      missing.push(report.preflight.repository.visibility==='public'?'repo or public_repo':'repo');
    }
    if (missing.length) {
      report.preflight.missingScopes=missing;
      if (mode==='apply'||mode==='preflight') throw Error(`Missing classic token scope(s): ${missing.join(', ')}`);
    }
  });
  if ((mode==='preflight'||mode==='apply') && project) invariant(project.viewerCanUpdate===true,'Missing Projects write access to the matching project');
  if (mode==='preflight') return;
  const readIssues=()=>pages(`${endpoint}/issues?state=all&per_page=100`).filter(item=>!item.pull_request);
  const issues=await step('Read repository issues',readIssues);
  const byTracking=new Map(rows.map(row=>[row.trackingId,reconcileIssue(issues,row)]));
  for (const [id,number] of Object.entries(pinnedIssues)) {
    invariant(byTracking.get(id)?.number===number,`Tracking ID ${id} must resolve to existing issue #${number}`);
  }
  if (checklistsOnly) {
    // Validate every target before the first mutation.
    const plans=rows.filter(row=>row.status!=='Done').map(row=>{
      const issue=byTracking.get(row.trackingId);
      invariant(issue?.html_url===`${repositoryURL}/issues/${issue?.number}`,`Existing issue required for ${row.trackingId}`);
      const body=issue.body??'';
      invariant(body.indexOf(beginning)>=0 && body.indexOf(ending)>body.indexOf(beginning) &&
        body.split(beginning).length===2 && body.split(ending).length===2,`Invalid managed issue section for ${row.trackingId}`);
      return {issue,body,next:refreshVerification(body,row,ending)};
    });
    for (const {issue,body,next} of plans) {
      if (body===next) continue;
      if (mode==='verify') {
        report.discrepancies.push(`Managed test checklist differs on #${issue.number}`);
      } else {
        const path=`${endpoint}/issues/${issue.number}`;
        await step(`Update managed test checklist on #${issue.number}`,()=>{
          const current=rest('GET',path);
          invariant(current.body===body,`Issue #${issue.number} changed during checklist sync; rerun dry run`);
          return rest('PATCH',path,{body:next});
        },{mutating:true,reconcile:()=>{
          const observed=rest('GET',path);
          return observed.body===next?observed:null;
        }});
      }
    }
    report.checklists={reviewed:rows.length,active:plans.length,acceptedHistoryPreserved:rows.length-plans.length};
    return;
  }
  const readItems=()=>connections(itemQuery,project.id,'items').nodes;
  const existingItems=project?await step('Read project items and values',readItems,{operation:'ProjectV2.items'}):[];
  for (const row of rows) {
    const issue=byTracking.get(row.trackingId);
    unique(existingItems.filter(item=>item.content?.url===issue?.html_url && issue),
      `Duplicate project items for ${row.trackingId}`);
  }
  const trackedItems=new Map();
  for (const item of existingItems) {
    invariant(item.fieldValues.totalCount<=item.fieldValues.nodes.length,'Project item field values truncated');
    const value=item.fieldValues.nodes.find(field=>field.field?.name==='Tracking ID')?.text;
    if (!value) continue;
    invariant(!trackedItems.has(value),`Duplicate project Tracking ID: ${value}`);
    trackedItems.set(value,item);
  }
  for (const [id,issue] of byTracking) {
    invariant(!trackedItems.has(id) || (issue && trackedItems.get(id).content?.url===issue.html_url),
      `Project Tracking ID ${id} belongs to a different item`);
  }
  if (ticket) {
    invariant(project?.number===projectNumber && project?.repositories.includes(repo),'Ticket sync requires the pinned linked project');
    await synchronizeTicket({mode,rows,project,byTracking,existingItems,intent,target:ticket,report,step,rest,pages,
      readItems,readFields:()=>connections(fieldQuery,project.id,'fields').nodes,call,endpoint,
      canonicalComplete,login:report.preflight.login});
    return;
  }
  if (priorityScheme) {
    invariant(project?.number===projectNumber && project?.repositories.includes(repo),
      'Priority sync requires the existing pinned project linked to the target repository');
    await synchronizePriorities({mode,rows,project,byTracking,existingItems,priorityScheme,
      report,step,graphql,rest,pages,connections,readItems,endpoint,call});
    return;
  }

  if (mode==='verify') invariant(project,'Matching project was not found');
  if (!project) {
    const created=await step('Create private-default project',()=>call(['project','create','--owner',owner,'--title',title,'--format','json']),
      {mutating:true,reconcile:readProject,operation:'createProjectV2',target:{owner,title}});
    if (write) {
      project=await step('Read back created project',readProject,{operation:'ProjectV2.repositories'});
      invariant(project && project.id===created.id,'Created project cannot be verified');
      report.project=project;
    }
  }
  const flags=project?[String(project.number),'--owner',owner]:[];
  if (project?.public) {
    if (mode==='verify') report.discrepancies.push('Project is public');
    else await step('Set project visibility to private',()=>call(['project','edit',...flags,'--visibility','PRIVATE','--format','json']),
      {mutating:true,retryWrite:true,operation:'updateProjectV2',reconcile:async()=>{
        const found=await readProject();
        return found?.id===project.id && !found.public?found:null;
      }});
  }
  if (!project?.repositories.includes(repo)) {
    if (mode==='verify') report.discrepancies.push('Repository is not linked');
    else await step('Link project to repository',()=>call(['project','link',...flags,'--repo',repo],undefined,true),
      {mutating:true,operation:'linkProjectV2ToRepository',reconcile:async()=>{
        const found=await readProject();
        return found?.id===project.id && found.repositories.includes(repo)?found:null;
      }});
  }
  const readFields=()=>connections(fieldQuery,project.id,'fields').nodes;
  const fields=project?await step('Read project fields',readFields,{operation:'ProjectV2.fields'}):[];
  const byField=new Map();
  for (const name of [...Object.keys(selects),...texts]) {
    let field=unique(fields.filter(f=>f.name && norm(f.name)===norm(name)),`Duplicate project field ${name}`);
    const options=selects[name];
    const type=options?'SINGLE_SELECT':'TEXT';
    if (!field && name!=='Status' && mode!=='verify') {
      const created=await step(`Create field ${name}`,()=>call(['project','field-create',...flags,
        '--name',name,'--data-type',type,...(options?['--single-select-options',options.join(',')]:[]),'--format','json']),
        {mutating:true,operation:'createProjectV2Field',target:{projectId:project?.id,field:name},reconcile:()=>{
          const found=unique(readFields().filter(f=>f.name && norm(f.name)===norm(name)),`Duplicate project field ${name}`);
          return found?.name===name && found.dataType===type?found:null;
        }});
      if (created) field=(await readAgain(readFields)).find(f=>f.id===created.id);
    }
    if (!field && !write && mode!=='verify') {
      if (name==='Status') report.discrepancies.push('Ensure built-in Status has all required options before item updates');
      continue;
    }
    if (!field || field.dataType!==type || field.name!==name) {
      report.discrepancies.push(`Missing or incompatible field: ${name}`);
      continue;
    }
    let missing=options?.filter(option=>field.options?.filter(o=>o.name===option).length!==1)??[];
    if (missing.length && mode!=='verify' && !existingItems.length && field.options &&
        new Set(field.options.map(option=>option.name)).size===field.options.length) {
      const schema=graphql('query { __type(name:"UpdateProjectV2FieldInput"){ inputFields { name } } __schema { mutationType { fields { name } } } }');
      if (schema.__schema?.mutationType.fields.some(field=>field.name==='updateProjectV2Field') &&
          schema.__type?.inputFields.some(input=>input.name==='singleSelectOptions')) {
        const updated=await step(`Add missing options to empty project field ${name}`,()=>graphql(
          'mutation($input:UpdateProjectV2FieldInput!){updateProjectV2Field(input:$input){projectV2Field{... on ProjectV2FieldCommon{id}}}}',
          {input:{fieldId:field.id,singleSelectOptions:[
            ...field.options.map(({name,color,description})=>({name,color,description:description??''})),
            ...missing.map(name=>({name,color:'GRAY',description:''})),
          ]}}),{mutating:true,operation:'updateProjectV2Field',target:{projectId:project.id,fieldId:field.id},
          reconcile:()=>{
            const found=readFields().find(candidate=>candidate.id===field.id);
            return options.every(option=>found?.options?.filter(o=>o.name===option).length===1)?found:null;
          }});
        if (updated) {
          field=(await readAgain(readFields)).find(f=>f.id===field.id);
          missing=options.filter(option=>field.options?.filter(o=>o.name===option).length!==1);
        }
      }
    }
    if (missing.length) report.discrepancies.push(`Field ${name} requires distinct options: ${missing.join(', ')}`);
    byField.set(name,field);
  }

  const readLabels=()=>pages(`${endpoint}/labels?per_page=100`);
  const labels=await step('Read repository labels',readLabels);
  const aliases={testing:['test'],documentation:['docs'],blocked:['status:blocked'],'owner-approval':['needs approval']};
  const labelNames=new Map();
  const desiredLabels=[...selects.Priority.map(p=>`priority:${p}`),...new Set(workstreamLabels.map(w=>`workstream:${w}`)),...classifications];
  for (const name of desiredLabels) {
    const field=labels.find(label=>[name,...(aliases[name]??[])].some(alternative=>norm(label.name)===norm(alternative)));
    labelNames.set(name,field?.name??name);
    if (!field && mode!=='verify') await step(`Create label ${name}`,()=>rest('POST',`${endpoint}/labels`,{name,color:labelColor}),
      {mutating:true,reconcile:()=>readLabels().find(label=>norm(label.name)===norm(name))});
    if (!field && mode==='verify') report.discrepancies.push(`Missing label: ${name}`);
  }
  const milestoneMap=new Map();
  if (milestones.length) {
    const readMilestones=()=>pages(`${endpoint}/milestones?state=all&per_page=100`);
    const existing=await step('Read repository milestones',readMilestones);
    for (const name of milestones) {
      const find=items=>unique(items.filter(item=>norm(item.title)===norm(name)),`Duplicate milestone ${name}`);
      let milestone=find(existing);
      if (!milestone && mode!=='verify') milestone=await step(`Create milestone ${name}`,
        ()=>rest('POST',`${endpoint}/milestones`,{title:name}),{
          mutating:true,target:{milestone:name},reconcile:()=>find(readMilestones()),
        });
      if (!milestone && mode==='verify') report.discrepancies.push(`Missing milestone: ${name}`);
      if (milestone) {
        invariant(Number.isInteger(milestone.number) && milestone.title===name,`Incompatible milestone ${name}`);
        if (milestone.state==='closed') report.discrepancies.push(`Milestone is closed: ${name}`);
        milestoneMap.set(name,milestone);
      }
    }
    report.milestones=[...milestoneMap.values()].map(({number,title,state,html_url})=>({number,title,state,url:html_url}));
  }
  const ordered=[...rows.filter(row=>!row.parent),...rows.filter(row=>row.parent)];
  for (const manifestRow of ordered) {
    const row={...manifestRow,...publishedTicketStatus(byTracking.get(manifestRow.trackingId)?.body)};
    let issue=byTracking.get(row.trackingId);
    let item=issue?existingItems.find(i=>i.content?.url===issue.html_url):undefined;
    const requiredLabels=labelsFor(row).map(name=>labelNames.get(name));
    const parent=byTracking.get(row.parent);
    const children=rows.filter(candidate=>candidate.parent===row.trackingId).map(candidate=>candidate.trackingId);
    const milestone=milestoneMap.get(row.milestone);
    let section=refreshVerification(managed(row,parent,children),row,ending,issue?.body);
    if (row.status==='Done' && issue?.state==='closed' && issue.state_reason==='completed') {
      const original=issue.body?.split(beginning)[1]?.split(ending)[0];
      if (original!==undefined) section=beginning+original+ending;
    }
    if (row.parent && write) invariant(parent,`Missing verified parent ${row.parent}`);
    const milestoneChanged=!!row.milestone && (!milestone || issue?.milestone?.number!==milestone.number);
    if (mode==='verify') {
      if (!issue || !item) report.discrepancies.push(`Missing issue or item: ${row.trackingId}`);
      if (issue) {
        if (issue.state!=='open' && row.status!=='Done') report.discrepancies.push(`Issue state requires review: ${row.trackingId}`);
        if (!issue.body?.includes(marker(row.trackingId))) report.discrepancies.push(`Issue marker missing: ${row.trackingId}`);
        const managedContent=issue.body?.split(beginning)[1]?.split(ending)[0];
        if (row.parent && (!parent || !managedContent?.split('\n').includes(`- Parent: #${parent.number} (${row.parent})`))) {
          report.discrepancies.push(`Parent reference missing or inconsistent: ${row.trackingId}`);
        }
        if (children.length && !managedContent?.split('\n').includes(`- Child tracking IDs: ${children.join(', ')}`)) {
          report.discrepancies.push(`Child tracking references missing or inconsistent: ${row.trackingId}`);
        }
        if (milestoneChanged) report.discrepancies.push(`Issue milestone missing or inconsistent: ${row.trackingId}`);
        if (requiredLabels.some(name=>!issue.labels.some(label=>label.name===name))) report.discrepancies.push(`Issue labels incomplete: ${row.trackingId}`);
      }
    } else {
      if (!issue) issue=await step(`Create issue ${row.trackingId}`,()=>rest('POST',`${endpoint}/issues`,
        {title:`[${row.trackingId}] ${row.title}`,body:`${marker(row.trackingId)}\n\n${section}`,labels:requiredLabels,
          ...(milestone && milestone.state!=='closed'?{milestone:milestone.number}:{})}),
        {mutating:true,target:{trackingId:row.trackingId},reconcile:()=>reconcileIssue(readIssues(),row)});
      else {
        const body=issue.body??'';
        const start=body.indexOf(beginning), end=body.indexOf(ending);
        invariant((start===-1 && end===-1) || (start>=0 && end>start &&
          body.indexOf(beginning,start+1)===-1 && body.indexOf(ending,end+1)===-1),`Malformed managed section on #${issue.number}`);
        let next=start<0?(row.milestone?`${body}\n\n${section}`:body):body.slice(0,start)+section+body.slice(end+ending.length);
        if (!next.includes(marker(row.trackingId))) next=`${marker(row.trackingId)}\n\n${next}`;
        if (next!==body) await step(`Update managed content on #${issue.number}`,()=>rest('PATCH',`${endpoint}/issues/${issue.number}`,{body:next}),
          {mutating:true,reconcile:()=>{
            const found=readIssues().find(candidate=>candidate.number===issue.number);
            return found?.body===next?found:null;
          }});
        const missing=requiredLabels.filter(name=>!issue.labels.some(label=>label.name===name));
        if (missing.length) await step(`Add missing labels on #${issue.number}`,()=>rest('POST',`${endpoint}/issues/${issue.number}/labels`,{labels:missing}),
          {mutating:true,retryWrite:true,reconcile:()=>{
            const found=readIssues().find(candidate=>candidate.number===issue.number);
            return found && missing.every(name=>found.labels.some(label=>label.name===name))?found:null;
          }});
        if (milestoneChanged && (!write || (milestone && milestone.state!=='closed'))) {
          await step(`Assign ${row.milestone} to #${issue.number}`,
            ()=>rest('PATCH',`${endpoint}/issues/${issue.number}`,{milestone:milestone.number}),{
              mutating:true,retryWrite:true,target:{issueNumber:issue.number,milestone:row.milestone},
              reconcile:()=>{
                const found=readIssues().find(candidate=>candidate.number===issue.number);
                return found?.milestone?.number===milestone.number?found:null;
              },
            });
        }
      }
      if (issue) byTracking.set(row.trackingId,issue);
      if (!item) item=await step(`Add project item ${row.trackingId}`,()=>call(['project','item-add',...flags,'--url',issue.html_url,'--format','json']),
        {mutating:true,operation:'addProjectV2ItemById',target:{projectId:project?.id,issueNumber:issue?.number},
          reconcile:()=>unique(readItems().filter(candidate=>candidate.content?.url===issue.html_url),
            `Duplicate project items for ${row.trackingId}`)});
    }

    if (item?.fieldValues) invariant(item.fieldValues.totalCount<=item.fieldValues.nodes.length,'Project item field values truncated');
    const values=new Map((item?.fieldValues?.nodes??[]).filter(v=>v.field).map(v=>[v.field.name,v.text??v.name]));
    for (const [name,value] of Object.entries(fieldsFor(row))) {
      const actual=values.get(name)??'';
      if (actual===value) continue;
      if (mode==='verify') {
        if (item) report.discrepancies.push(`${row.trackingId}: ${name} is inconsistent`);
        continue;
      }
      const field=byField.get(name);
      const option=field?.options?.find(o=>o.name===value);
      if (write && (!field || (selects[name] && !option))) continue;
      await step(`Set ${row.trackingId} ${name} to ${value||'(empty)'}`,()=>call(['project','item-edit',
        '--id',item.id,'--project-id',project.id,'--field-id',field.id,
        ...(option?['--single-select-option-id',option.id]:value?['--text',value]:['--clear'])]),{
        mutating:true,retryWrite:true,operation:value?'updateProjectV2ItemFieldValue':'clearProjectV2ItemFieldValue',
        target:{projectId:project?.id,itemId:item?.id,fieldId:field?.id,field:name,issueNumber:issue?.number},
        reconcile:()=>{
          const found=unique(readItems().filter(candidate=>candidate.content?.url===issue.html_url),
            `Duplicate project items for ${row.trackingId}`);
          invariant(found?.id===item.id,'Project item identity changed during mutation recovery');
          invariant(found.fieldValues.totalCount<=found.fieldValues.nodes.length,'Project item field values truncated');
          const current=found.fieldValues.nodes.find(v=>v.field?.name===name);
          return (current?.text??current?.name??'')===value?{id:item.id,url:issue.html_url}:null;
        },
      });
    }
    if (mode==='verify' && issue && item) {
      invariant(Number.isInteger(issue.number) && issue.html_url===`${repositoryURL}/issues/${issue.number}` && item.id,
        `Unverified issue or item identifier: ${row.trackingId}`);
      report.tracking.push({trackingId:row.trackingId,issueNumber:issue.number,issueURL:issue.html_url,projectItemId:item.id,
        change:row.change,tasks:row.tasks,scenarios:row.scenarios,status:values.get('Status'),acceptance:values.get('Acceptance'),evidence:values.get('Evidence'),
        milestone:issue.milestone?.title,milestoneNumber:issue.milestone?.number,
        parentTrackingId:row.parent,parentIssueNumber:parent?.number,scope:row.scope,workstream:row.workstream,priority:row.priority});
    }
  }
}

async function synchronizePriorities({mode,rows,project,byTracking,existingItems,priorityScheme,
  report,step,graphql,rest,pages,connections,readItems,endpoint,call}) {
  const order=Object.keys(priorityScheme);
  const labelName=priority=>`priority:${priority}`;
  const managedNames=new Set(order.map(priority=>norm(labelName(priority))));
  const managedLabels=issue=>issue.labels.filter(label=>managedNames.has(norm(label.name)));
  const readLabels=()=>pages(`${endpoint}/labels?per_page=100`);
  const readFields=()=>connections(fieldQuery,project.id,'fields').nodes;
  const readViews=()=>connections(viewQuery,project.id,'views').nodes;
  const readIssue=number=>rest('GET',`${endpoint}/issues/${number}`);
  const labels=await step('Read repository labels for priority configuration',readLabels);
  const resolvedLabels=new Map(order.map(priority=>{
    const name=labelName(priority);
    const label=unique(labels.filter(l=>norm(l.name)===norm(name)),`Duplicate managed repository label ${name}`);
    invariant(label,`Missing existing repository label ${name}`);
    return [priority,label];
  }));
  const fields=await step('Read Project Priority field and option IDs',readFields,{operation:'ProjectV2.fields'});
  const field=unique(fields.filter(f=>f.name && norm(f.name)==='priority'),'Duplicate Project Priority fields');
  invariant(field?.name==='Priority' && field.dataType==='SINGLE_SELECT','Existing Priority single-select field required');
  invariant(field.options.length===order.length && new Set(field.options.map(o=>o.id)).size===order.length &&
    order.every(priority=>field.options.some(option=>option.name===priority && option.id)),
  'Priority field must already contain exactly one identified option for each of P0–P3');
  const desiredOptions=order.map(name=>({
    id:field.options.find(option=>option.name===name).id,name,
    color:priorityScheme[name].fieldColor,description:priorityScheme[name].description,
  }));
  const optionMatches=(target,index)=>target?.options[index]?.id===desiredOptions[index].id &&
    ['name','color','description'].every(key=>target.options[index][key]===desiredOptions[index][key]);
  const valuesAt=item=>{
    invariant(item.fieldValues.totalCount<=item.fieldValues.nodes.length,'Project item field values truncated');
    return item.fieldValues.nodes.filter(v=>v.field?.name==='Priority');
  };
  const targets=rows.map(row=>{
    const issue=byTracking.get(row.trackingId);
    invariant(issue && Number.isInteger(issue.number) && issue.html_url===`${repositoryURL}/issues/${issue.number}`,
      `Missing existing issue for ${row.trackingId}; priority sync never creates it`);
    const item=unique(existingItems.filter(i=>i.content?.url===issue.html_url),`Duplicate project items for ${row.trackingId}`);
    invariant(item?.id,`Missing existing project item for ${row.trackingId}; priority sync never adds it`);
    const expected=desiredOptions.find(option=>option.name===row.priority);
    const value=unique(valuesAt(item),`Duplicate Project Priority values for ${row.trackingId}`);
    return {row,issue,item,expected,value,assigned:managedLabels(issue)};
  });
  const labelCompliant=(label,config)=>label?.color?.toUpperCase()===config.labelColor && label.description===config.description;
  const valueCompliant=(value,expected)=>value?.optionId===expected.id && value.name===expected.name;
  const views=await step('Read existing project board views',readViews,{operation:'ProjectV2.views'});
  const statusField=fields.find(f=>f.name==='Status');
  const viewSpecs=[
    {name:'Priority Board',layout:'board',field},
    {name:'Development Board',layout:'board',field:statusField},
    {name:'Product Roadmap',layout:'roadmap'},
    {name:'Critical Tasks',layout:'table',filter:'priority:P0'},
    {name:'AI Development',layout:'table',filter:'workstream:"AI Foundation","AI Implementation"'},
    {name:'Blocked Tasks',layout:'table',filter:'status:Blocked'},
    {name:'Completed Tasks',layout:'table',filter:'status:Done'},
  ];
  const lookupView=(inventory,name)=>unique(inventory.filter(view=>norm(view.name)===norm(name)),
    `Duplicate project views named ${name}`);
  for (const spec of viewSpecs) lookupView(views,spec.name);
  const priorityCounts=Object.fromEntries(order.map(key=>[key,{
    expected:priorityScheme[key].count,
    issueLabels:targets.filter(t=>t.assigned.length===1 && norm(t.assigned[0].name)===norm(labelName(key))).length,
    projectItems:targets.filter(t=>valueCompliant(t.value,desiredOptions.find(option=>option.name===key))).length,
  }]));
  report.priority={
    counts:priorityCounts,options:field.options,
    labels:[...resolvedLabels.values()].map(({name,color,description})=>({name,color,description})),
    items:targets.map(({row,issue,item,assigned,value})=>({trackingId:row.trackingId,issueNumber:issue.number,
      projectItemId:item.id,expected:row.priority,labels:assigned.map(label=>label.name),projectPriority:value?.name??null,
      duplicateManagedLabels:assigned.length>1})),
    views:views.map(view=>({id:view.id,number:view.number,name:view.name,layout:view.layout,filter:view.filter,
      columns:view.verticalGroupByFields?.nodes.map(group=>group.name)})),
  };

  if (!desiredOptions.every((_,i)=>optionMatches(field,i))) {
    if (mode==='verify') report.discrepancies.push('Priority option colors, descriptions or order differ from the manifest');
    else {
      const schema=await step('Check option identity support',()=>graphql(`query {
        option: __type(name:"ProjectV2SingleSelectFieldOptionInput"){inputFields{name}}
        update: __type(name:"UpdateProjectV2FieldInput"){inputFields{name}}
        __schema{mutationType{fields{name}}}
      }`));
      invariant(schema.option?.inputFields.some(input=>input.name==='id') &&
        schema.update?.inputFields.some(input=>input.name==='singleSelectOptions') &&
        schema.__schema?.mutationType?.fields.some(m=>m.name==='updateProjectV2Field'),
      'Live API cannot preserve Priority option IDs. Edit existing options in Project settings.');
      const getUpdated=()=>readFields().find(f=>f.id===field.id);
      await step('Recolor and order Priority options in place',()=>graphql(
        'mutation ConfigurePriority($input:UpdateProjectV2FieldInput!){updateProjectV2Field(input:$input){projectV2Field{... on ProjectV2FieldCommon{id}}}}',
        {input:{fieldId:field.id,singleSelectOptions:desiredOptions}}),{
          mutating:true,operation:'updateProjectV2Field',target:{fieldId:field.id},
          reconcile:()=>{const actual=getUpdated();return desiredOptions.every((_,i)=>optionMatches(actual,i))?actual:null;},
        });
      if (mode==='apply') {
        const actual=await step('Verify Priority option IDs and colors after update',getUpdated,{operation:'ProjectV2.fields'});
        invariant(desiredOptions.every((_,i)=>optionMatches(actual,i)),'Priority option identity, color or order changed unexpectedly');
      }
    }
  }
  for (const [priority,label] of resolvedLabels) {
    const config=priorityScheme[priority];
    if (labelCompliant(label,config)) continue;
    if (mode==='verify') { report.discrepancies.push(`Repository label styling mismatch: ${label.name}`); continue; }
    await step(`Set repository label color and description for ${label.name}`,()=>rest('PATCH',
      `${endpoint}/labels/${encodeURIComponent(label.name)}`,{color:config.labelColor,description:config.description}),{
      mutating:true,retryWrite:true,reconcile:()=>{
        const observed=readLabels().find(l=>l.name===label.name);
        return labelCompliant(observed,config)?observed:null;
      },
    });
  }
  for (const {row,issue,item,expected,value,assigned} of targets) {
    const correct=resolvedLabels.get(row.priority).name;
    const extras=assigned.filter(label=>norm(label.name)!==norm(correct));
    if (mode==='verify') {
      if (assigned.length!==1 || extras.length) report.discrepancies.push(`Expected exactly one managed priority label on #${issue.number}: ${correct}`);
      if (!valueCompliant(value,expected)) report.discrepancies.push(`Project Priority mismatch for ${row.trackingId}`);
      continue;
    }
    if (!assigned.some(label=>norm(label.name)===norm(correct))) {
      await step(`Add ${correct} to #${issue.number}`,()=>rest('POST',`${endpoint}/issues/${issue.number}/labels`,{labels:[correct]}),{
        mutating:true,retryWrite:true,reconcile:()=>{
          const observed=readIssue(issue.number);
          return observed.labels.some(label=>norm(label.name)===norm(correct))?observed:null;
        },
      });
    }
    for (const label of extras) {
      const readAbsent=()=>{
        const observed=readIssue(issue.number);
        return observed.labels.some(l=>norm(l.name)===norm(correct)) &&
          !observed.labels.some(l=>norm(l.name)===norm(label.name))?observed:null;
      };
      await step(`Remove conflicting managed label ${label.name} from #${issue.number}`,()=>{
        try { return rest('DELETE',`${endpoint}/issues/${issue.number}/labels/${encodeURIComponent(label.name)}`); }
        catch(error) {
          if (/\b404\b/.test(error.message)) { const observed=readAbsent(); if (observed) return observed; }
          throw error;
        }
      },{mutating:true,retryWrite:true,reconcile:readAbsent});
    }
    if (!valueCompliant(value,expected)) {
      await step(`Set Project Priority for ${row.trackingId} to ${row.priority}`,()=>call(['project','item-edit',
        '--id',item.id,'--project-id',project.id,'--field-id',field.id,'--single-select-option-id',expected.id]),{
          mutating:true,retryWrite:true,operation:'updateProjectV2ItemFieldValue',target:{itemId:item.id,fieldId:field.id},
          reconcile:()=>{
            const observed=unique(readItems().filter(candidate=>candidate.content?.url===issue.html_url),
              `Duplicate project items for ${row.trackingId}`);
            invariant(observed?.id===item.id,'Project item identity changed during priority recovery');
            return valuesAt(observed).some(actual=>valueCompliant(actual,expected))?observed:null;
          },
        });
    }
  }
  const viewPath=`users/${owner}/projectsV2/${project.number}/views`;
  let createUnavailable=false;
  for (const {name,layout,filter,field:column} of viewSpecs) {
    const existing=lookupView(views,name);
    const compatible=view=>view?.layout===`${layout.toUpperCase()}_LAYOUT` &&
      (view.filter??'')===(filter??'') &&
      (!column || (view.verticalGroupByFields?.nodes.length===1 && view.verticalGroupByFields.nodes[0]?.id===column.id));
    if (compatible(existing)) continue;
    const manual=`Review or configure ${name} in the existing project`;
    if (mode==='verify' || existing || createUnavailable || (layout==='board' && !Number.isInteger(column?.databaseId))) {
      report.discrepancies.push(manual);
      continue;
    }
    // GitHub supports view creation with column grouping. Never replace an existing view.
    try {
      await step(`Create ${name} view`,()=>call(['api','--method','POST',viewPath,
        '-H','X-GitHub-Api-Version: 2026-03-10','--input','-'],
      {name,layout,...(filter?{filter}:{}),...(column?{vertical_group_by:[column.databaseId]}:{})}),{
        mutating:true,target:{projectId:project.id,view:name},reconcile:()=>{
          const observed=lookupView(readViews(),name);
          return compatible(observed)?observed:null;
        },
      });
    } catch(error) {
      if (!/\b(?:403|404|422)\b/.test(error.message)) throw error;
      if (/\b(?:403|404)\b/.test(error.message)) createUnavailable=true;
      report.discrepancies.push(manual+' (GitHub rejected view creation)');
    }
  }

}

export function verifiedIndex(report, count) {
  const verified=report.verification??report;
  if (verified.discrepancies.length || verified.tracking.length!==count || !verified.project?.id) return null;
  return {schemaVersion:1,repository:repositoryURL,project:verified.project,
    milestones:verified.milestones??[],items:verified.tracking};
}

async function canonicalTasksComplete(row,intent) {
  if (!row.tasks.length) return intent.completion.noCanonicalTask===true;
  if (!/^[a-z0-9-]+$/.test(row.change)) return false;
  const path=join(here,'../../openspec/changes',row.change,'tasks.md');
  const tasks=await readFile(path,'utf8').catch(error=>{ if (error.code==='ENOENT') return ''; throw error; });
  const completed=new Set([...tasks.matchAll(/^- \[x\] ([A-Z0-9]+\.\d+)\b/gim)].map(match=>match[1]));
  return row.tasks.every(task=>completed.has(task));
}

const modes=['validate','preflight','dry-run','apply','verify'];
const usage='Usage: node tools/github/sync_project.mjs validate|preflight|dry-run|apply|verify [--priorities-only | --checklists-only | --ticket ID --intent FILE] [--output DIR]';
async function main(args) {
  if (args.length===1 && args[0]==='--help') { console.log(usage); return; }
  const [mode,...options]=args;
  let priorityOnly=false,checklistsOnly=false,destination,ticket,intentPath;
  while (options.length) {
    const flag=options.shift();
    if (flag==='--priorities-only' && !priorityOnly && !checklistsOnly) priorityOnly=true;
    else if (flag==='--checklists-only' && !checklistsOnly && !priorityOnly) checklistsOnly=true;
    else if (flag==='--ticket' && !ticket) {
      ticket=options.shift();
      invariant(ticket && /^(?:[A-Z][A-Z0-9-]*|#?\d+)$/.test(ticket),usage);
    } else if (flag==='--intent' && !intentPath) {
      intentPath=options.shift();
      invariant(intentPath && !intentPath.startsWith('-'),usage);
    } else if (flag==='--output' && !destination) {
      destination=options.shift();
      invariant(destination && !destination.startsWith('-'),usage);
    } else throw Error(usage);
  }
  invariant(modes.includes(mode) && !!ticket===!!intentPath && !(ticket && (priorityOnly||checklistsOnly)),usage);
  const root=resolve(destination??join(here,'results'));
  await mkdir(root,{recursive:true,mode:0o700});
  const directory=await mkdtemp(join(root,mode+'-'));
  const report={schemaVersion:1,mode,scope:ticket?'ticket':priorityOnly?'priority':checklistsOnly?'checklists':'backlog',createdAt:new Date().toISOString(),repository:repositoryURL,
    preflight:{},operations:[],discrepancies:[],tracking:[]};
  const save=async()=>{
    const staged=join(directory,'report.json.pending');
    await writeFile(staged,JSON.stringify(report,null,2)+'\n',{mode:0o600});
    await rename(staged,join(directory,'report.json'));
  };
  const lock=join(here,'.apply-lock');
  let locked=false;
  try {
    const manifest=JSON.parse(await readFile(join(here,'backlog.json'),'utf8'));
    const rows=validate(manifest);
    const intent=intentPath?validateIntent(JSON.parse(await readFile(intentPath,'utf8'))):undefined;
    if (intent) {
      invariant(rows.some(row=>row.trackingId===intent.trackingId),'Pending intent is not tracked');
      if (!/^#?\d+$/.test(ticket)) invariant(ticket===intent.trackingId,'Ticket selector differs from the pending intent');
      report.intent={id:intent.id,trackingId:intent.trackingId,status:intent.status,acceptance:intent.acceptance};
    }
    if (priorityOnly) invariant(manifest.priorityScheme,'Missing priority scheme');
    if (checklistsOnly) invariant(manifest.verificationPolicyVersion===1,'Missing verification policy');
    report.validation={status:'PASS',count:rows.length,milestones:manifest.milestones?.length??0};
    if (mode==='apply') {
      try { await mkdir(lock,{mode:0o700}); locked=true; }
      catch(error) { if (error.code==='EEXIST') throw Error('Another local apply is active or was interrupted. See runbook.'); throw error; }
    }
    if (mode!=='validate') {
      const roadmap={milestones:manifest.milestones,projectNumber:manifest.projectNumber,pinnedIssues:manifest.pinnedIssues,priorityScheme:priorityOnly?manifest.priorityScheme:undefined,checklistsOnly,ticket,intent};
      await synchronize(mode,rows,{...roadmap,report,save});
      if (mode==='apply' && (!report.discrepancies.length || priorityOnly)) {
        const verification={preflight:{},operations:[],discrepancies:[],tracking:[]};
        report.verification=verification;
        await synchronize('verify',rows,{...roadmap,report:verification,save});
        report.discrepancies.push(...verification.discrepancies);
        report.tracking=verification.tracking;
      }
      const index=!priorityOnly && !checklistsOnly && ['apply','verify'].includes(mode)?verifiedIndex(report,ticket?1:rows.length):null;
      if (index) await writeFile(join(directory,'tracking-index.json'),JSON.stringify(index,null,2)+'\n',{mode:0o600});
    }
    report.status=report.discrepancies.length?mode==='dry-run'?'PREVIEW_WITH_ACTIONS':'INCOMPLETE':'COMPLETE';
    if (report.status==='INCOMPLETE') process.exitCode=1;
  } catch(error) {
    report.status='FAILED';
    report.error=sanitize(error.message);
    console.error(report.error);
    process.exitCode=1;
  } finally {
    if (locked) await rm(lock,{recursive:true,force:true});
    await save();
    console.log(directory);
  }
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2)).catch(error=>{console.error(sanitize(error.message));process.exitCode=2;});
}
