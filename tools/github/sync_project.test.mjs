import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {synchronize,validate,verifiedIndex} from './sync_project.mjs';

const manifest=JSON.parse(await readFile(new URL('backlog.json',import.meta.url),'utf8'));
const baseline=manifest.issues.slice(0,30).map(({milestone,scope,kind,...row})=>row);
const one={...baseline.find(i=>i.trackingId==='NA-N15'),status:'In Progress',acceptance:'FAIL'};
const repo='vinupalackal/drawbuddy';
const key='Draw Buddy — Product Development';
const options=names=>names.map(name=>({id:name,name,color:'GRAY',description:''}));
function mock() {
  let project=null, issues=[], labels=[], items=[], fields=[], milestones=[], views=[], comments=[];
  let serial=0;
  const writes=[];
  const result=(nodes)=>({nodes,pageInfo:{hasNextPage:false}});
  const version=['gh version 2'];
  const state={
    writes, get issues(){return issues;}, get project(){return project;},
    get fields(){return fields;}, get items(){return items;}, get milestones(){return milestones;}, get labels(){return labels;}, get views(){return views;}, get comments(){return comments;},
  };
  const call=(args,input)=>{
    if (args[0]==='--version') return version.join('\n');
    if (args.join(' ')==='api user') return {login:'vinupalackal'};
    if (args.join(' ')==='api --include user') return 'X-OAuth-Scopes: public_repo, project\r\n';
    if (args[0]==='api' && args[1]==='graphql') {
      const {query,variables}=input;
      if (query.startsWith('mutation')) {
        writes.push('status-options');
        const field=fields.find(f=>f.id===variables.input.fieldId);
        field.options=variables.input.singleSelectOptions.map(o=>({id:o.name,...o}));
        return {data:{updateProjectV2Field:{projectV2Field:{id:field.id}}}};
      }
      if (query.includes('option: __type')) return {data:{
        option:{inputFields:state.noOptionId?[]:[{name:'id'}]},update:{inputFields:[{name:'singleSelectOptions'}]},
        __schema:{mutationType:{fields:[{name:'updateProjectV2Field'}]}}}};
      if (query.includes('views(')) return {data:{node:{views:result(views)}}};
      if (query.includes('__type')) return {data:{__type:{inputFields:[{name:'singleSelectOptions'}]},
        __schema:{mutationType:{fields:[{name:'updateProjectV2Field'}]}}}};
      if (query.includes('repositories(')) return {data:{node:{...project,repositories:result(project.linked?[{nameWithOwner:repo}]:[])}}};
      if (query.includes('fields(')) return {data:{node:{fields:result(fields)}}};
      if (query.includes('items(')) {
        const start=Number(variables.cursor??0);
        const end=start+50;
        return {data:{node:{items:{nodes:items.slice(start,end),
          pageInfo:{hasNextPage:end<items.length,endCursor:String(end)}}}}};
      }
    }
    if (args[0]==='api' && args[1]==='--paginate') {
      const comment=args.at(-1).match(/issues\/(\d+)\/comments/);
      if (comment) {
        if (state.commentReadError) throw Error('HTTP 503');
        return [comments.filter(c=>c.issueNumber===Number(comment[1]))];
      }
      return [args.at(-1).includes('/issues?')?issues:args.at(-1).includes('/milestones?')?milestones:labels];
    }
    const fieldValue=flag=>args[args.indexOf(flag)+1];
    if (args[0]==='project') {
      const verb=args[1];
      if (verb==='list') return {totalCount:project?1:0,projects:project?[project]:[]};
      writes.push(verb);
      if (state.fail===verb) throw Error('HTTP 403: denied in mock');
      if (verb==='create') {
        fields=[{id:'status',name:'Status',dataType:'SINGLE_SELECT',options:options(['Todo','In Progress','Done'])}];
        return project={id:'mock-project',number:91,title:key,public:false,viewerCanUpdate:true,owner:{login:'vinupalackal'},url:'https://github.com/users/vinupalackal/projects/91'};
      }
      if (verb==='link') { project.linked=true; return ''; }
      if (verb==='field-create') {
        const field={id:'field-'+(++serial),databaseId:serial,name:fieldValue('--name'),dataType:fieldValue('--data-type')};
        if (field.dataType==='SINGLE_SELECT') field.options=options(fieldValue('--single-select-options').split(','));
        fields.push(field); return field;
      }
      if (verb==='item-add') {
        const issue=issues.find(i=>i.html_url===fieldValue('--url'));
        const item={id:'mock-item-'+issue.number,content:{id:issue.node_id,url:issue.html_url},fieldValues:{nodes:[],totalCount:0}};
        items.push(item);return item;
      }
      if (verb==='item-edit') {
        const item=items.find(i=>i.id===fieldValue('--id'));
        const field=fields.find(f=>f.id===fieldValue('--field-id'));
        const problem=state.itemError?.({item,field,value:fieldValue('--text')});
        if (problem && !problem.after) throw Error(problem.message);
        const nodes=item.fieldValues.nodes.filter(v=>v.field.name!==field.name);
        if (!args.includes('--clear')) nodes.push({field:{name:field.name},
          ...(args.includes('--text')?{text:fieldValue('--text')}:{name:field.options.find(o=>o.id===fieldValue('--single-select-option-id')).name,optionId:fieldValue('--single-select-option-id')})});
        item.fieldValues={nodes,totalCount:nodes.length};
        if (problem?.after) throw Error(problem.message);
        return null;
      }
    }
    if (args[0]==='api' && args[1]==='--method') {
      const [, ,method,path]=args;
      if (method==='GET' && path==='repos/'+repo) return {full_name:repo,html_url:'https://github.com/'+repo,visibility:'public',has_issues:true,permissions:{push:!state.noWrite}};
      if (method==='GET' && /\/issues\/\d+$/.test(path)) return issues.find(i=>i.number===Number(path.split('/').at(-1)));
      writes.push(method+' '+path);
      if (method==='POST' && path.endsWith('/comments')) {
        const comment={id:comments.length+1,issueNumber:Number(path.split('/').at(-2)),body:input.body,user:{login:'vinupalackal'}};
        comments.push(comment);
        if (state.commentError) {
          if (state.commentError==='unavailable') state.commentReadError=true;
          throw Error('HTTP 503');
        }
        return comment;
      }
      if (method==='POST' && path.endsWith('/views')) {
        const view={id:'mock-view-'+(views.length+1),number:views.length+1,name:input.name,layout:input.layout.toUpperCase()+'_LAYOUT',filter:input.filter,
          verticalGroupByFields:{nodes:fields.filter(field=>input.vertical_group_by?.includes(field.databaseId))}};
        views.push(view);return view;
      }
      if (method==='PATCH' && /\/labels\/[^/]+$/.test(path)) {
        return Object.assign(labels.find(l=>l.name===decodeURIComponent(path.split('/').at(-1))),input);
      }
      if (method==='DELETE' && /\/issues\/\d+\/labels\//.test(path)) {
        const issue=issues.find(i=>i.number===Number(path.split('/').at(-3)));
        issue.labels=issue.labels.filter(l=>l.name!==decodeURIComponent(path.split('/').at(-1)));
        return null;
      }
      if (method==='POST' && path.endsWith('/milestones')) {
        const number=milestones.length+1;
        const entry={...input,number,state:'open',html_url:`https://github.com/${repo}/milestone/${number}`};
        milestones.push(entry);
        if (state.milestoneError===input.title) throw Error('HTTP 503');
        return entry;
      }
      if (path.endsWith('/labels')) {
        if (input.name) {labels.push({name:input.name});return labels.at(-1);}
        const number=Number(path.split('/').at(-2));
        issues.find(i=>i.number===number).labels.push(...input.labels.map(name=>({name})));return [];
      }
      if (method==='POST' && path.endsWith('/issues')) {
        const number=issues.length+1;
        const issue={...input,number,node_id:'mock-issue-'+number,state:'open',
          html_url:`https://github.com/${repo}/issues/${number}`,labels:input.labels.map(name=>({name}))};
        const problem=state.issueError?.(issue);
        if (problem && !problem.after) throw Error(problem.message);
        if (input.milestone) issue.milestone=milestones.find(m=>m.number===input.milestone);
        issues.push(issue);
        if (problem?.after) throw Error(problem.message);
        return issue;
      }
      if (method==='PATCH') {
        const issue=issues.find(i=>i.number===Number(path.split('/').at(-1)));
        const {milestone,...changes}=input;
        if (milestone) issue.milestone=milestones.find(m=>m.number===milestone);
        return Object.assign(issue,changes);
      }
    }
    throw Error('Unhandled mock operation: '+args.join(' '));
  };
  state.call=call;
  return state;
}
const report=()=>({preflight:{},operations:[],discrepancies:[],tracking:[]});
const run=async(state,mode,output=report(),dns=async()=>{})=>{
  await synchronize(mode,[one],{call:state.call,report:output,dns});
  return output;
};

test('manifest validates and rejects duplicates, private identifiers and unsupported closure',()=>{
  assert.equal(validate(manifest).length,120);
  assert.throws(()=>validate({schemaVersion:1,issues:[one,one]}),/duplicate/);
  assert.throws(()=>validate({schemaVersion:1,issues:[{...one,evidence:'/Users/private'}]}),/unsafe/);
  assert.throws(()=>validate({schemaVersion:1,issues:[{...one,status:'Done'}]}),/passing evidence/);
});
test('dry run reports proposed project, issue and field operations without writes',async()=>{
  const state=mock();
  const result=await run(state,'dry-run');
  assert.equal(state.writes.length,0);
  assert.ok(result.operations.some(o=>o.action.includes('Create issue')&&o.status==='PLANNED'));
  assert.equal(result.tracking.length,0);
});
test('apply creates, verifies, then reuses the project, fields, labels, issue and item',async()=>{
  const state=mock();
  await run(state,'apply');
  const verified=await run(state,'verify');
  assert.deepEqual(verified.discrepancies,[]);
  assert.equal(verified.tracking[0].projectItemId,'mock-item-1');
  assert.equal(verified.tracking[0].status,'In Progress');
  const index=verifiedIndex(verified,1);
  assert.equal(index.items[0].issueURL,'https://github.com/'+repo+'/issues/1');
  assert.equal(verifiedIndex(verified,2),null);
  state.writes.length=0;
  await run(state,'apply');
  assert.deepEqual(state.writes,[]);
});
test('duplicate remote markers and project items stop before mutation',async()=>{
  const state=mock();
  await run(state,'apply');
  state.writes.length=0;
  state.issues.push({...state.issues[0],number:2});
  await assert.rejects(run(state,'apply'),/Duplicate matching issues/);
  state.issues.pop();
  state.items.push({...state.items[0],id:'duplicate'});
  await assert.rejects(run(state,'apply'),/Duplicate project items/);
  assert.deepEqual(state.writes,[]);
});
test('retry reconciles completed operations after item-add permission failure',async()=>{
  const state=mock();
  const first=report();
  state.fail='item-add';
  await assert.rejects(run(state,'apply',first),/403/);
  assert.ok(first.operations.some(o=>o.action==='Create issue NA-N15'&&o.identifiers.number===1));
  assert.ok(first.operations.some(o=>o.action==='Add project item NA-N15'&&o.status==='FAILED'));
  delete state.fail;
  await run(state,'apply');
  assert.equal(state.issues.length,1);
  assert.equal(state.items.length,1);
});
test('DNS failure and missing repository write role stop before mutation',async()=>{
  const state=mock();
  await assert.rejects(run(state,'apply',report(),async()=>{throw Error('ENOTFOUND api.github.com');}),/ENOTFOUND/);
  state.noWrite=true;
  await assert.rejects(run(state,'preflight'),/issue write role/);
  assert.deepEqual(state.writes,[]);
});
test('existing populated fields with missing options are reported and preserved',async()=>{
  const state=mock();
  await run(state,'apply');
  const field=state.fields.find(f=>f.name==='Status');
  field.options=field.options.filter(o=>o.name!=='Blocked');
  state.writes.length=0;
  const result=await run(state,'apply');
  assert.ok(result.discrepancies.some(d=>d.includes('Blocked')));
  assert.deepEqual(state.writes,[]);
});
test('unmanaged issue prose and closed state survive an update',async()=>{
  const state=mock();
  await run(state,'apply');
  const [issue]=state.issues;
  issue.body+='\n\nOwner note outside managed section.';
  issue.state='closed';
  await synchronize('apply',[{...one,description:'Revised objective.'}],
    {call:state.call,report:report(),dns:async()=>{}});
  assert.equal(issue.state,'closed');
  assert.match(issue.body,/Owner note outside managed section/);
  assert.match(issue.body,/Revised objective/);
});

const ownerFailure='GraphQL: Something went wrong while executing your query. Please include 32DD:295F90:58E851:F97641:6B1D84FB.';
const fullRun=(state,mode,output=report(),sleep=async()=>{})=>
  synchronize(mode,baseline,{call:state.call,report:output,dns:async()=>{},sleep});

test('post-commit tracking ID failure after two issues reconciles without replay and completes all 30',async()=>{
  const state=mock();
  let hits=0;
  state.itemError=({field,value})=>field.name==='Tracking ID' && value==='NA-N18'
    && (++hits,{message:ownerFailure,after:true});
  const output=report();
  await fullRun(state,'apply',output);
  assert.equal(hits,1);
  const recovered=output.operations.find(o=>o.action==='Set NA-N18 Tracking ID to NA-N18');
  assert.equal(recovered.status,'COMPLETE');
  assert.equal(recovered.operation,'updateProjectV2ItemFieldValue');
  assert.equal(recovered.target.issueNumber,2);
  assert.equal(recovered.recovery,'VERIFIED_BY_READBACK');
  assert.equal(recovered.errors[0].requestId,'32DD:295F90:58E851:F97641:6B1D84FB');
  assert.equal(state.issues.length,30);
  assert.equal(state.items.length,30);
  const verified=report();
  await fullRun(state,'verify',verified);
  const index=verifiedIndex(verified,30);
  assert.equal(index.items.length,30);
  assert.equal(new Set(index.items.map(i=>i.trackingId)).size,30);
  assert.equal(new Set(index.items.map(i=>i.projectItemId)).size,30);
  assert.equal(new Set(index.items.map(i=>i.issueNumber)).size,30);
  assert.deepEqual(index.items.slice(0,2).map(i=>i.issueNumber),[1,2]);
  state.writes.length=0;
  await fullRun(state,'apply');
  assert.deepEqual(state.writes,[]);
});

test('transient pre-commit field failure checks readback before one bounded replay',async()=>{
  const state=mock();
  const delays=[];
  let hits=0;
  state.itemError=({field,value})=>field.name==='Tracking ID' && value==='NA-N18' && ++hits===1
    ?{message:ownerFailure}:null;
  const output=report();
  await fullRun(state,'apply',output,async delay=>{delays.push(delay);});
  assert.equal(hits,2);
  assert.deepEqual(delays,[500,1000,2000]);
  assert.equal(output.operations.find(o=>o.action==='Set NA-N18 Tracking ID to NA-N18').attempts,2);
});

test('post-commit issue creation error reuses the verified issue number',async()=>{
  const state=mock();
  let hits=0;
  state.issueError=({title})=>title.startsWith('[NA-N18]') && (++hits,{message:'HTTP 503',after:true});
  const output=report();
  await fullRun(state,'apply',output);
  assert.equal(hits,1);
  assert.equal(output.operations.find(o=>o.action==='Create issue NA-N18').identifiers.number,2);
  assert.equal(state.issues.length,30);
});

test('validation error after issue two stops immediately, then a fresh apply resumes safely',async()=>{
  const state=mock();
  let hits=0;
  state.itemError=({field,value})=>field.name==='Tracking ID' && value==='NA-N18'
    && (++hits,{message:'GraphQL: invalid field value (HTTP 422)'});
  const first=report();
  await assert.rejects(fullRun(state,'apply',first,async()=>assert.fail('invalid mutation must not sleep')),/invalid field/);
  assert.equal(hits,1);
  assert.deepEqual(state.issues.map(i=>i.number),[1,2]);
  assert.equal(state.items.length,2);
  assert.ok(first.operations.filter(o=>o.action.startsWith('Create issue')).every(o=>o.status==='COMPLETE'));
  delete state.itemError;
  await fullRun(state,'apply');
  assert.equal(state.issues.length,30);
  assert.equal(state.items.length,30);
});

test('uncertain create with no readback is not replayed and is checkpointed as unknown',async()=>{
  const state=mock();
  let hits=0;
  state.issueError=({title})=>title.startsWith('[NA-N18]') && (++hits,{message:'HTTP 502'});
  const first=report();
  await assert.rejects(fullRun(state,'apply',first),/HTTP 502/);
  assert.equal(hits,1);
  assert.equal(state.issues.length,1);
  const operation=first.operations.find(item=>item.action==='Create issue NA-N18');
  assert.equal(operation.status,'OUTCOME_UNKNOWN');
  assert.equal(operation.recovery,'DESIRED_STATE_NOT_OBSERVED');
});

const roadmapRun=async(state,mode,output=report(),settings={})=>{
  await synchronize(mode,validate(manifest),{call:state.call,report:output,dns:async()=>{},sleep:async()=>{},
    milestones:manifest.milestones,projectNumber:91,pinnedIssues:manifest.pinnedIssues,...settings});
  return output;
};
async function seedHistorical(state) {
  await synchronize('apply',baseline.slice(0,2),{call:state.call,report:report(),dns:async()=>{}});
  state.writes.length=0;
}
test('expanded apply reuses pinned project and issues, then verifies all 120 rows and all 14 milestones',async()=>{
  const state=mock();
  await seedHistorical(state);
  const preview=await roadmapRun(state,'dry-run');
  assert.deepEqual(state.writes,[]);
  assert.equal(preview.operations.filter(o=>o.action.startsWith('Create milestone ')).length,14);
  await roadmapRun(state,'apply');
  assert.equal(state.issues.length,120);
  assert.equal(state.items.length,120);
  assert.equal(state.milestones.length,14);
  assert.ok(!state.milestones.some(m=>m.due_on));
  assert.ok(!state.writes.includes('create'));
  const verified=await roadmapRun(state,'verify');
  const index=verifiedIndex(verified,120);
  assert.equal(index.items.length,120);
  for (const id of ['NA-N15','NA-N18']) {
    const entry=index.items.find(item=>item.trackingId===id);
    assert.ok([1,2].includes(entry.issueNumber));
    assert.equal(entry.milestone,'M01 Native Acceptance');
  }
  const child=index.items.find(item=>item.trackingId==='NA-N09');
  const parent=index.items.find(item=>item.trackingId==='NA-N09-N11');
  assert.equal(child.parentIssueNumber,parent.issueNumber);
  assert.match(state.issues[parent.issueNumber-1].body,/Child tracking IDs: NA-N09, NA-N11/);
  assert.equal(new Set(index.items.map(item=>item.projectItemId)).size,120);
  state.writes.length=0;
  await roadmapRun(state,'apply');
  assert.deepEqual(state.writes,[]);
});
test('ambiguous milestone create is reconciled and not replayed',async()=>{
  const state=mock();
  await seedHistorical(state);
  state.milestoneError=manifest.milestones[1];
  const output=await roadmapRun(state,'apply');
  assert.equal(output.operations.find(op=>op.action===`Create milestone ${state.milestoneError}`).recovery,'VERIFIED_BY_READBACK');
  assert.equal(state.milestones.length,14);
});
test('missing pinned project or pinned issue prevents remote writes',async()=>{
  const state=mock();
  await assert.rejects(roadmapRun(state,'apply'),/Required project #91/);
  await seedHistorical(state);
  await assert.rejects(roadmapRun(state,'apply',report(),{pinnedIssues:{'NA-N15':3}}),/existing issue #3/);
  assert.deepEqual(state.writes,[]);
});
test('invalid milestone, parent, dependency and dependency cycles are rejected offline',()=>{
  const clone=()=>structuredClone(manifest);
  let data=clone(); data.issues[0].milestone='missing'; assert.throws(()=>validate(data),/invalid milestone/);
  data=clone(); data.issues[0].parent='NA-N18'; assert.throws(()=>validate(data),/tracked umbrella/);
  data=clone(); data.issues[0].dependencies=['MISSING']; assert.throws(()=>validate(data),/invalid dependency/);
  data=clone(); data.issues[0].dependencies=['NA-N18']; data.issues[1].dependencies=['NA-N15'];
  assert.throws(()=>validate(data),/cycle/);
});

test('priority-only sync styles and orders existing options, repairs labels and item values, and is idempotent',async()=>{
  const state=mock();
  await seedHistorical(state);
  await roadmapRun(state,'apply');
  const field=state.fields.find(f=>f.name==='Priority');
  // IDs in production are opaque. Keep these separate from displayed priority names.
  const ids=Object.fromEntries(field.options.map(o=>[o.name,'opaque-'+o.name]));
  for (const option of field.options) option.id=ids[option.name];
  for (const item of state.items) {
    const value=item.fieldValues.nodes.find(v=>v.field.name==='Priority');
    value.optionId=ids[value.name];
  }
  field.options.reverse();
  const originalStatuses=state.items.map(item=>item.fieldValues.nodes.find(v=>v.field.name==='Status').name);
  const originalMilestones=state.issues.map(issue=>issue.milestone.number);
  const originalBodies=state.issues.map(issue=>issue.body);
  const issue=state.issues[0];
  issue.labels.push({name:'priority:P2'},{name:'unrelated'});
  const value=state.items[0].fieldValues.nodes.find(v=>v.field.name==='Priority');
  Object.assign(value,{name:'P3',optionId:ids.P3});
  const development={id:'development',number:1,name:'Development Board',layout:'BOARD_LAYOUT',
    verticalGroupByFields:{nodes:[state.fields.find(f=>f.name==='Status')]}};
  state.views.push(development);
  const settings={priorityScheme:manifest.priorityScheme};
  state.writes.length=0;
  const preview=await roadmapRun(state,'dry-run',report(),settings);
  assert.equal(state.writes.length,0);
  assert.equal(preview.priority.items[0].duplicateManagedLabels,true);
  await roadmapRun(state,'apply',report(),settings);
  assert.deepEqual(field.options.map(o=>[o.name,o.id,o.color]),[
    ['P0',ids.P0,'RED'],['P1',ids.P1,'ORANGE'],['P2',ids.P2,'BLUE'],['P3',ids.P3,'GRAY'],
  ]);
  assert.equal(state.labels.find(l=>l.name==='priority:P0').color,'D73A4A');
  assert.equal(state.labels.find(l=>l.name==='priority:P2').description,'Medium — Planned capabilities');
  assert.ok(issue.labels.some(l=>l.name==='unrelated'));
  assert.deepEqual(issue.labels.filter(l=>l.name.startsWith('priority:')).map(l=>l.name),['priority:P0']);
  assert.equal(state.views[0],development);
  assert.equal(state.views[1].verticalGroupByFields.nodes[0].id,field.id);
  assert.equal(state.views.length,7);
  assert.deepEqual(state.items.map(item=>item.fieldValues.nodes.find(v=>v.field.name==='Status').name),originalStatuses);
  assert.deepEqual(state.issues.map(i=>i.milestone.number),originalMilestones);
  assert.deepEqual(state.issues.map(i=>i.body),originalBodies);
  const verified=await roadmapRun(state,'verify',report(),settings);
  assert.deepEqual(verified.discrepancies,[]);
  assert.deepEqual(Object.values(verified.priority.counts).map(v=>[v.expected,v.issueLabels,v.projectItems]),
    [[7,7,7],[55,55,55],[43,43,43],[15,15,15]]);
  state.writes.length=0;
  await roadmapRun(state,'apply',report(),settings);
  assert.deepEqual(state.writes,[]);
});

test('priority-only sync blocks missing existing identities, duplicate label definitions and unsafe option updates',async()=>{
  const state=mock();
  await seedHistorical(state);
  const settings={priorityScheme:manifest.priorityScheme};
  await assert.rejects(roadmapRun(state,'apply',report(),settings),/never creates/);
  assert.deepEqual(state.writes,[]);
  await roadmapRun(state,'apply');
  state.writes.length=0;
  state.labels.push({name:'PRIORITY:P0'});
  await assert.rejects(roadmapRun(state,'apply',report(),settings),/Duplicate managed repository label/);
  state.labels.pop();
  state.noOptionId=true;
  await assert.rejects(roadmapRun(state,'apply',report(),settings),/cannot preserve Priority option IDs/);
  assert.deepEqual(state.writes,[]);
});

test('manifest prevents priority distribution drift before remote reconciliation',()=>{
  const changed=structuredClone(manifest);
  changed.issues[0].priority='P3';
  assert.throws(()=>validate(changed),/invalid for P0/);
});

test('checklist-only sync updates existing issues without changing evidence, issue state or project items',async()=>{
  const state=mock();
  await seedHistorical(state);
  await roadmapRun(state,'apply');
  const issue=state.issues[0];
  const accepted=state.issues.find(i=>i.title.startsWith('[AI-DECISIONS]'));
  const exploration=state.issues.find(i=>i.title.startsWith('[AI-EXPLORE]'));
  assert.match(exploration.body,/proposed test cases/);
  assert.doesNotMatch(exploration.body,/end-to-end cases on the required platforms/);
  assert.doesNotMatch(accepted.body,/drawbuddy-verification:begin/);
  assert.match(issue.body,/Reproduce the N15 setup failure/);
  issue.body=issue.body.replace(/<!-- drawbuddy-verification:begin -->[\s\S]*?<!-- drawbuddy-verification:end -->\n\n/,'')+'\nOwner note.';
  const before=structuredClone(issue);
  const projectItems=structuredClone(state.items);
  state.writes.length=0;
  await roadmapRun(state,'dry-run',report(),{checklistsOnly:true});
  assert.deepEqual(state.writes,[]);
  await roadmapRun(state,'apply',report(),{checklistsOnly:true});
  assert.deepEqual(state.writes,[`PATCH repos/${repo}/issues/1`]);
  assert.deepEqual(state.items,projectItems);
  assert.equal(issue.state,before.state);
  assert.equal(issue.milestone.number,before.milestone.number);
  assert.match(issue.body,/Owner note\.$/);
  assert.match(issue.body,/N15 setup failure/);
  issue.body=issue.body.replace('- [ ] Reproduce the N15 setup failure','- [x] Reproduce the N15 setup failure');
  state.writes.length=0;
  const verified=await roadmapRun(state,'verify',report(),{checklistsOnly:true});
  assert.deepEqual(verified.discrepancies,[]);
  assert.deepEqual(verified.checklists,{reviewed:120,active:119,acceptedHistoryPreserved:1});
  await roadmapRun(state,'apply',report(),{checklistsOnly:true});
  assert.deepEqual(state.writes,[]);
  assert.match(issue.body,/- \[x\] Reproduce the N15 setup failure/);
});

test('manifest validation requires a verification profile for every policy-enabled issue',()=>{
  const data=structuredClone(manifest);
  delete data.issues.at(-1).verificationProfile;
  assert.throws(()=>validate(data),/verification policy profile/);
});

const n15Intent={
  schemaVersion:1,id:'n15-pending-test-fixture',trackingId:'NA-N15',
  status:'In Progress',acceptance:'FAIL',implementationComplete:false,
  summary:'Fixture lifecycle review.',blocker:'Fixture runtime gate pending.',evidence:['Synthetic verification fixture'],
  checklist:[
    {id:'N15-STORAGE-OFFLINE',text:'Verify store checks',verdict:'PASS'},
    {id:'N15-LIFECYCLE',text:'Verify native lifecycle',verdict:'FAIL'},
    {id:'N15-LEASE',text:'Verify native ownership',verdict:'NOT_RUN'},
  ],
};
const doneIntent=(trackingId)=>({
  schemaVersion:1,id:'accepted-fixture-v1',trackingId,status:'Done',acceptance:'PASS',implementationComplete:true,
  summary:'Synthetic acceptance fixture.',evidence:['Reviewed fixture acceptance report'],
  completion:{criteriaPassed:true,runtimeEvidenceReviewed:true,files:'Fixture components',requirements:'Mapped fixture requirements',
    testCases:'Fixture geometry and persistence',executedTests:'Focused and regression suites',
    counts:{PASS:3,FAIL:0,BLOCKED:0,NOT_RUN:0},regression:'Passed',platforms:'Isolated simulator',limitations:'None observed'},
});
const ticketRun=(state,mode,intent,settings={},output=report())=>roadmapRun(state,mode,output,
  {ticket:intent.trackingId,intent,canonicalComplete:async()=>true,...settings});

test('targeted status transitions by issue number preserve all unrelated issues and fields',async()=>{
  const state=mock();
  await seedHistorical(state);
  await roadmapRun(state,'apply');
  const blocked={...n15Intent,status:'Blocked',acceptance:'FAIL'};
  const sibling=structuredClone(state.issues[1]);
  const itemSibling=structuredClone(state.items[1]);
  state.writes.length=0;
  await ticketRun(state,'dry-run',blocked,{ticket:'1'});
  assert.deepEqual(state.writes,[]);
  await ticketRun(state,'apply',blocked,{ticket:'1'});
  const verify=await ticketRun(state,'verify',blocked,{ticket:'1'});
  const index=verifiedIndex(verify,1);
  assert.equal(index.items[0].issueState,'open');
  assert.equal(index.items[0].status,'Blocked');
  assert.equal(index.items[0].acceptance,'FAIL');
  assert.deepEqual(index.items[0].tasks,['E.1']);
  assert.deepEqual(state.issues[1],sibling);
  assert.deepEqual(state.items[1],itemSibling);
  assert.equal(state.comments.length,0);
  const current=manifest.issues.find(row=>row.trackingId===n15Intent.trackingId);
  const reconciled={...n15Intent,status:current.status,acceptance:current.acceptance,implementationComplete:true};
  await ticketRun(state,'apply',reconciled);
  const readback=(await ticketRun(state,'verify',reconciled)).tracking[0];
  assert.equal(readback.status,current.status);
  assert.equal(readback.acceptance,current.acceptance);
  state.writes.length=0;
  await roadmapRun(state,'apply');
  assert.deepEqual(state.writes,[]);
  await assert.rejects(ticketRun(state,'apply',n15Intent,{ticket:'2'}),/selector differs/);
});

test('unsafe completion, missing canonical evidence and incomplete children prevent any writes',async()=>{
  const state=mock();
  await seedHistorical(state);
  await roadmapRun(state,'apply');
  state.writes.length=0;
  const invalid=doneIntent('NA-N15'); invalid.completion.counts.BLOCKED=1;
  await assert.rejects(ticketRun(state,'apply',invalid),/zero failed, blocked/);
  await assert.rejects(ticketRun(state,'apply',doneIntent('NA-N15'),{canonicalComplete:async()=>false}),/Canonical OpenSpec/);
  await assert.rejects(ticketRun(state,'apply',doneIntent('NA-N09-N11')), /incomplete mandatory children/);
  await assert.rejects(ticketRun(state,'apply',{...n15Intent,status:'In Review'}),/requires completed implementation/);
  assert.deepEqual(state.writes,[]);
});

test('completion reconciles a lost comment response, closes as completed and updates parent progress',async()=>{
  const state=mock();
  await seedHistorical(state);
  await roadmapRun(state,'apply');
  state.commentError='after commit';
  const completed=doneIntent('NA-N09');
  const output=await ticketRun(state,'apply',completed);
  assert.equal(output.operations.find(o=>o.action==='Post the acceptance summary comment').recovery,'VERIFIED_BY_READBACK');
  assert.equal(state.comments.length,1);
  const issue=state.issues.find(i=>i.title.startsWith('[NA-N09]'));
  const parent=state.issues.find(i=>i.title.startsWith('[NA-N09-N11]'));
  assert.equal(issue.state_reason,'completed');
  assert.match(issue.body,/- \[x\]/);
  assert.equal(parent.state,'open');
  assert.match(parent.body,/1\/2 tracked child issues accepted/);
  assert.ok(state.milestones.every(m=>m.state==='open'));
  const verified=await ticketRun(state,'verify',completed);
  assert.equal(verifiedIndex(verified,1).items[0].issueStateReason,'completed');
  state.writes.length=0;
  await ticketRun(state,'apply',completed);
  assert.deepEqual(state.writes,[]);
  await assert.rejects(ticketRun(state,'apply',{...completed,id:'changed-intent'}),/Existing completion comment differs/);
  assert.equal(state.comments.length,1);
});

test('an uncertain comment stays checkpointed and a later run reuses it',async()=>{
  const state=mock();
  await seedHistorical(state);
  await roadmapRun(state,'apply');
  state.commentError='unavailable';
  const completed=doneIntent('NA-N15');
  const interrupted=report();
  await assert.rejects(ticketRun(state,'apply',completed,{},interrupted),/503/);
  assert.equal(interrupted.operations.find(o=>o.action==='Post the acceptance summary comment').status,'OUTCOME_UNKNOWN');
  assert.equal(state.issues[0].state,'open');
  assert.equal(state.comments.length,1);
  delete state.commentError;
  delete state.commentReadError;
  await ticketRun(state,'apply',completed);
  assert.equal(state.comments.length,1);
  assert.equal((await ticketRun(state,'verify',completed)).tracking[0].issueState,'closed');
});

test('ticket verify reports drift without mutating remote state',async()=>{
  const state=mock();
  await seedHistorical(state);
  await roadmapRun(state,'apply');
  state.writes.length=0;
  const verified=await ticketRun(state,'verify',n15Intent);
  assert.ok(verified.discrepancies.length);
  assert.equal(verifiedIndex(verified,1),null);
  assert.deepEqual(state.writes,[]);
});

test('parent closes only after its mandatory children, and a closed child remains repeatable',async()=>{
  const state=mock();
  await seedHistorical(state);
  await roadmapRun(state,'apply');
  const parent=doneIntent('NA-N09-N11');
  const first=doneIntent('NA-N09');
  await ticketRun(state,'apply',first);
  await assert.rejects(ticketRun(state,'apply',parent),/incomplete mandatory children/);
  await ticketRun(state,'apply',doneIntent('NA-N11'));
  await ticketRun(state,'apply',parent);
  const verified=await ticketRun(state,'verify',parent);
  assert.equal(verified.tracking[0].issueStateReason,'completed');
  state.writes.length=0;
  await ticketRun(state,'apply',first);
  await roadmapRun(state,'apply');
  assert.deepEqual(state.writes,[]);
  assert.ok(state.milestones.every(m=>m.state==='open'));
});

test('targeted open ticket renders verified checks and leaves blocked gates unchecked',async()=>{
  const state=mock();
  await seedHistorical(state);
  await roadmapRun(state,'apply');
  const failedLifecycle={...n15Intent,id:'fixture-n15-failed-lifecycle',acceptance:'FAIL',
    checklist:n15Intent.checklist.map(check=>check.id==='N15-LIFECYCLE'?{...check,verdict:'FAIL'}:check)};
  await ticketRun(state,'apply',failedLifecycle);
  const issue=state.issues[0];
  assert.match(issue.body,/- \[x\] N15-STORAGE-OFFLINE: [^\n]+\(PASS\)/);
  assert.match(issue.body,/- \[ \] N15-LIFECYCLE: [^\n]+\(FAIL\)/);
  assert.match(issue.body,/- \[ \] N15-LEASE: [^\n]+\(NOT_RUN\)/);
  assert.equal(issue.state,'open');
  assert.deepEqual((await ticketRun(state,'verify',failedLifecycle)).discrepancies,[]);
  const blockedLifecycle={...failedLifecycle,id:'fixture-n15-lifecycle-passed',acceptance:'BLOCKED',
    checklist:failedLifecycle.checklist.map(check=>check.id==='N15-LIFECYCLE'?{...check,verdict:'PASS'}:check)};
  await ticketRun(state,'apply',blockedLifecycle);
  assert.match(issue.body,/- \[x\] N15-LIFECYCLE: [^\n]+\(PASS\)/);
  assert.match(issue.body,/- \[ \] N15-LEASE: [^\n]+\(NOT_RUN\)/);
  assert.equal(issue.state,'open');
  const verified=await ticketRun(state,'verify',blockedLifecycle);
  assert.deepEqual(verified.discrepancies,[]);
  assert.equal(verified.tracking[0].acceptance,'BLOCKED');
  const duplicate={...n15Intent,checklist:[n15Intent.checklist[0],n15Intent.checklist[0]]};
  await assert.rejects(ticketRun(state,'apply',duplicate),/duplicate ticket progress checklist/);
  const invalidDone={...doneIntent('NA-N15'),checklist:n15Intent.checklist};
  await assert.rejects(ticketRun(state,'apply',invalidDone),/each listed verification gate/);
});
