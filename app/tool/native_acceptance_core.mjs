import assert from 'node:assert/strict';
import {cp, readFile, writeFile} from 'node:fs/promises';
import {basename,join} from 'node:path';

export const scenarioIds=Array.from({length:26},(_,i)=>`N${String(i+1).padStart(2,'0')}`);
export const flutterCases=new Set(['N01','N02','N03','N04','N05','N06','N08','N10','N12','N13','N14']);
export const nativeCases=new Set(['N07','N09','N11','N15','N16','N17','N18','N19','N20','N21','N25','N26']);
const groups={layout:['N08','N09','N10','N11'],gestures:['N07','N11','N12'],recovery:['N15','N16','N18'],
  handoff:['N19','N20','N21','N22','N23','N24','N25','N26']};
export const usage='Usage: node app/tool/native_acceptance.mjs --platform ios|android|all [--device ID] [--scenario N01…N26|layout|gestures|recovery|handoff] [--preflight | --batch]';

export function parseArgs(args) {
  if (args.length===1 && args[0]==='--help') return {help:true};
  const options={};
  for (let i=0;i<args.length;i++) {
    const flag=args[i];
    assert(['--platform','--device','--scenario','--preflight','--batch'].includes(flag) && !Object.hasOwn(options,flag),usage);
    const value=['--preflight','--batch'].includes(flag) ? true : args[++i];
    assert(value && (value===true || !value.startsWith('-')),usage);
    options[flag]=value;
  }
  const platform=options['--platform'];
  assert(['ios','android','all'].includes(platform),usage);
  const device=options['--device'];
  assert(!device || (platform!=='all' && /^[a-z0-9][a-z0-9._:-]*$/i.test(device)),'Use a valid --device with one --platform');
  const scenario=options['--scenario'];
  const batch=!!options['--batch'];
  assert(!batch || !options['--preflight'],usage);
  assert(!scenario || Object.hasOwn(groups,scenario) || scenarioIds.includes(scenario),usage);
  return {platform,device,preflight:!!options['--preflight'],...(batch?{batch}:{}),selected:scenario
    ?groups[scenario]??[scenario]:scenarioIds};
}

export function chooseDevice(platform,requested,rows) {
  const eligible=rows.filter(row=>row.ready && row.virtual &&
    (platform==='ios' ? /^[a-f0-9-]{36}$/i.test(row.id) : /^emulator-\d+$/.test(row.id)));
  if (requested) return eligible.find(row=>row.id===requested)??null;
  assert(eligible.length<=1,'Multiple eligible virtual devices. Pass --device ID.');
  return eligible[0]??null;
}

export function testIdentity(platform,nonce) {
  assert.match(nonce,/^[a-f0-9]{12}$/);
  return platform==='ios'? `app.drawbuddy.acceptance.r${nonce}` : `app.drawbuddy.acceptance.r${nonce}`;
}

export async function makeShadow(repo,work,platform,identity) {
  assert.match(identity,/^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$/);
  const skip=new Set(['build','.dart_tool','.git','results','Pods','ephemeral','local.properties','.flutter-plugins-dependencies']);
  const options={recursive:true,filter:path=>!skip.has(basename(path))};
  await cp(join(repo,'app'),join(work,'app'),options);
  await cp(join(repo,'packages'),join(work,'packages'),options);
  const app=join(work,'app');
  const config=platform==='ios'?'ios/Runner.xcodeproj/project.pbxproj':'android/app/build.gradle.kts';
  const path=join(app,config);
  const original=await readFile(path,'utf8');
  const changed=platform==='ios'
    ? original.replace(/PRODUCT_BUNDLE_IDENTIFIER = app\.drawbuddy\.drawBuddy(?=[.;])/g,`PRODUCT_BUNDLE_IDENTIFIER = ${identity}`)
    : original.replace('applicationId = "app.drawbuddy.draw_buddy"',`applicationId = "${identity}"\n        testInstrumentationRunner = "app.drawbuddy.draw_buddy.NativeAcceptanceInstrumentation"`);
  assert.notEqual(changed,original,'Could not isolate the application identity');
  assert(!/PRODUCT_BUNDLE_IDENTIFIER = app\.drawbuddy\.drawBuddy;|applicationId = "app\.drawbuddy\.draw_buddy"/.test(changed));
  await writeFile(path,changed);
  return app;
}

export function scenarioImplementation(platform,id) {
  if (flutterCases.has(id)) return 'IMPLEMENTED';
  if (!nativeCases.has(id) || (platform==='android' && ['N15','N16','N18','N19','N20','N21','N25','N26'].includes(id))) return 'UNIMPLEMENTED';
  return ['N17','N18','N19','N20','N21','N25','N26'].includes(id)?'IMPLEMENTED':'PARTIAL';
}

export function acceptanceSummary(rows) {
  return {
    canonical:rows.length,
    selected:rows.filter(row=>row.selected).length,
    attempted:rows.filter(row=>row.attempted).length,
    verdicts:Object.fromEntries(['PASS','FAIL','BLOCKED_UNSUPPORTED','BLOCKED_ENVIRONMENT','BLOCKED_UNAVAILABLE','NOT_RUN']
      .map(status=>[status,rows.filter(row=>row.status===status).length])),
  };
}

export function corruptFixtureHead(source, {project, predecessor, head}, crc32) {
  const state=JSON.parse(source);
  const row=state?.row;
  if (!/^[0-9a-f]{32}$/.test(project) || row?.id!==project || row.revision!==2) {
    throw Error('Recovery fixture identity or head revision mismatch');
  }
  for (const [text,revision,checksum] of [[row.text,2,head],[row.previous,1,predecessor]]) {
    const envelope=JSON.parse(text);
    const logical=JSON.parse(envelope.project);
    if (!/^[a-f0-9]{8}$/.test(checksum) || envelope.crc32!==checksum ||
        crc32(Buffer.from(envelope.project)).toString(16).padStart(8,'0')!==checksum ||
        logical.id!==project || logical.schema!==1 || logical.revision!==revision) {
      throw Error('Recovery fixture document or checksum mismatch');
    }
  }
  const envelope=JSON.parse(row.text);
  envelope.crc32=head==='00000000'?'ffffffff':'00000000';
  row.text=JSON.stringify(envelope);
  return JSON.stringify(state);
}

export function layoutScreenshot(log, id, identity) {
  const chunks=[...log.matchAll(/NATIVE_ACCEPTANCE_PNG ([\w.]+) (N\d+) (\d+)\/(\d+) ([A-Za-z0-9+/=]+)/g)]
    .filter(match=>match[1]===identity && match[2]===id);
  const total=Number(chunks[0]?.[4]);
  if (!total || total>2731 || chunks.length!==total) throw Error('Missing or incomplete in-scenario screenshot');
  const ordered=chunks.sort((a,b)=>Number(a[3])-Number(b[3]));
  if (ordered.some((match,index)=>Number(match[3])!==index || Number(match[4])!==total)) {
    throw Error('Inconsistent in-scenario screenshot chunks');
  }
  const bytes=Buffer.from(ordered.map(match=>match[5]).join(''),'base64');
  if (bytes.length>1024*1024 || bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a') {
    throw Error('Invalid in-scenario PNG');
  }
  return bytes;
}

export function executionFailure(log, {driver, stage, evidenceFile, exitCode}) {
  const lines=log.split(/\r?\n/).map(line=>line.trim());
  const buildError=lines.find(line=>/error:|BUILD FAILED/i.test(line) && !/warning:/.test(line));
  const expected=lines.findIndex(line=>line.startsWith('Expected:'));
  const orientation=lines.some(line=>line.startsWith('NATIVE_ACCEPTANCE_PREREQUISITE portrait'));
  const assertion=lines.find(line=>/XCTAssert.*failed|This was caught by the test expectation|EXCEPTION CAUGHT BY FLUTTER TEST FRAMEWORK/.test(line));
  const test=lines.find(line=>/^Test Case .* started|isolated native N\d+/.test(line));
  const interactionReached=lines.some(line=>line.includes('NATIVE_ACCEPTANCE_INTERACTION'));
  const diagnostic={
    stage:orientation?'portrait setup':buildError && !test?'build':assertion?'test assertion':stage,
    classification:orientation?'environment prerequisite':buildError && !test?'build infrastructure':
      assertion?'test assertion':'execution infrastructure',
    firstError:orientation?lines.find(line=>line.startsWith('NATIVE_ACCEPTANCE_PREREQUISITE portrait')):
      expected>=0?[lines[expected],lines[expected+1]].filter(Boolean).join(' '):
      assertion??buildError??lines.find(line=>/^Error:|^FAILURE:|failed to/i.test(line))??`${driver} exited ${exitCode}`,
    test:test??null,interactionReached,evidenceFile,
  };
  return {status:orientation?'BLOCKED_ENVIRONMENT':'FAIL',reason:diagnostic.firstError,diagnostic};
}

export function markdownReport(results, environment) {
  const lines=['# Native acceptance'];
  const counts=Object.groupBy(results,item=>item.status);
  lines.push('', Object.entries(counts).map(([status,items])=>`${items.length} ${status}`).join(' · '), '');
  if (results.some(row=>row.implementation)) {
    const summary=acceptanceSummary(results);
    lines.push(`Canonical: ${summary.canonical} · Selected: ${summary.selected} · Attempted: ${summary.attempted}`);
  }
  for (const [platform, data] of Object.entries(environment)) {
    if (data.selectedDevice) lines.push(`- ${platform} preflight selected ${data.selectedDevice.name} (${data.selectedDevice.id})`);
  }
  for (const row of results) {
    lines.push(`- ${row.platform} ${row.id} ${row.status}${row.reason?' — '+row.reason:''}`);
    if (row.evidenceDirectory) lines.push(`  - Evidence: [${row.evidenceDirectory}](../${row.evidenceDirectory}/report.md).`);
    if (row.implementation) lines.push(`  - Implementation: ${row.implementation}. Attempted: ${row.attempted?'yes':'no'}.`);
    if (row.blockerKind) lines.push(`  - Blocker kind: ${row.blockerKind}.`);
    const d=row.diagnostic;
    if (d) lines.push(`  - Stage: ${d.stage}. Classification: ${d.classification}. Intended interaction recorded: ${d.interactionReached?'yes':'no'}.`,
      `  - Test or assertion: ${d.test??'unavailable'}. Evidence: [${d.evidenceFile}](${d.evidenceFile}).`);
  }
  return lines.join('\n')+'\n';
}

export function interpretFlutter(code,log,id,identity,platform='ios') {
  if (code!==0) return executionFailure(log,{driver:'Flutter test',stage:'Flutter integration',evidenceFile:`${platform}-${id}.log`,exitCode:code});
  const records=[...log.matchAll(/NATIVE_ACCEPTANCE (\{[^\r\n]+\})/g)].flatMap(match=>{
    try { return [JSON.parse(match[1])]; } catch { return []; }
  }).filter(item=>item.scenario===id && item.applicationId===identity);
  if (records.length!==1 || records[0].completed!==true) {
    return {status:'FAIL',reason:'Missing unique completed scenario evidence'};
  }
  return {status:'PASS',evidence:records[0]};
}

export function unsuccessful(results,preflight) {
  return results.some(result=>result.selected &&
    !(result.status==='PASS' || (preflight && result.status==='NOT_RUN')));
}

const xml=value=>String(value).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
export function junit(results) {
  const cases=results.filter(r=>r.selected);
  return '<?xml version="1.0" encoding="UTF-8"?>\n'+
    `<testsuite name="native-acceptance" tests="${cases.length}" failures="${cases.filter(r=>r.status==='FAIL').length}" skipped="${cases.filter(r=>!['FAIL','PASS'].includes(r.status)).length}">\n`+
    cases.map(r=>`  <testcase classname="${xml(r.platform)}" name="${xml(r.id)}">`+
      (r.status==='PASS'?'':r.status==='FAIL'?`<failure message="${xml(r.reason)}"/>`:
        `<skipped message="${xml(r.status+': '+(r.reason??''))}"/>`)+ '</testcase>').join('\n')+'</testsuite>\n';
}
