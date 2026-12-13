import {spawn} from 'node:child_process';
import {createHash,randomBytes} from 'node:crypto';
import {mkdir,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {join,relative} from 'node:path';
import {parseArgs,usage,chooseDevice,testIdentity,makeShadow,scenarioIds,flutterCases,nativeCases,interpretFlutter,unsuccessful,junit,markdownReport,layoutScreenshot,scenarioImplementation,acceptanceSummary} from './native_acceptance_core.mjs';

import {executeNative} from './native_drivers.mjs';
import {repeatN15} from './n15_repeatability.mjs';

const repo=fileURLToPath(new URL('../../',import.meta.url));
let options;
try { options=parseArgs(process.argv.slice(2)); } catch (error) {
  console.error(error.message);
  process.exit(2);
}
if (options.help) {
  console.log(usage+'\nTargets: booted iOS simulators and Android emulators. Physical devices are not enabled.');
  process.exit(0);
}
const root=join(repo,'app','results');
await mkdir(root,{recursive:true});
const output=await mkdtemp(join(root,'native-acceptance-'));
const platforms=options.platform==='all'?['ios','android']:[options.platform];
const operatorAbort=options.operatorPan?new AbortController():null;
const cancelOperator=()=>operatorAbort.abort();
if (operatorAbort) process.on('SIGINT',cancelOperator);
const report={schemaVersion:1,createdAt:new Date().toISOString(),options,environment:{},results:[],
  ...(options.repeat?{evidenceKind:'SUPPLEMENTARY_SAME_BINARY_REPEATABILITY'}:{}),
  ...(options.operatorPan?{evidenceKind:'OPERATOR_ASSISTED_NATIVE_SIMULATOR_TOUCH'}:{})};

async function command(exe,args,{cwd=repo,limit=30000,env=process.env,binary=false,input,abort,onOutput=false}={}) {
  return new Promise(resolveCommand=>{
    const started=performance.now();
    const child=spawn(exe,args,{cwd,env,stdio:[input===undefined?'ignore':'pipe','pipe','pipe']});
    let stdout='',stderr='',timedOut=false,pendingOutput='';
    let cancelTimer;
    const cancel=()=>{
      child.kill('SIGTERM');
      cancelTimer=setTimeout(()=>child.kill('SIGKILL'),5000);
    };
    abort?.addEventListener('abort',cancel,{once:true});
    if (abort?.aborted) cancel();
    if (input!==undefined) {
      child.stdin.on('error',error=>{stderr+=error.message;});
      child.stdin.end(input);
    }
    const chunks=[];
    const timer=setTimeout(()=>{timedOut=true;child.kill('SIGKILL');},limit);
    child.stdout.on('data',data=>{
      if (binary) chunks.push(data);
      else stdout+=data;
      if (onOutput) {
        const lines=(pendingOutput+data).split('\n');
        pendingOutput=lines.pop();
        for (const line of lines) {
          const mark=line.indexOf('N07_PAN_READY ');
          if (mark>=0) console.log(line.slice(mark));
        }
      }
    });
    child.stderr.on('data',data=>{stderr+=data;});
    child.on('error',error=>{stderr+=error.message;});
    child.on('close',(code,signal)=>{
      clearTimeout(timer);
      clearTimeout(cancelTimer);
      abort?.removeEventListener('abort',cancel);
      resolveCommand({code:code??1,stdout:binary?Buffer.concat(chunks):stdout,stderr,timedOut,signal,durationMs:Math.round(performance.now()-started)});
    });
  });
}

async function sourceIdentity() {
  const hash=createHash('sha256');
  const excluded=new Set(['.dart_tool','build','results','Pods','ephemeral','local.properties',
    '.flutter-plugins-dependencies','.gradle','.git','DerivedData']);
  async function visit(dir) {
    const entries=await readdir(join(repo,dir),{withFileTypes:true});
    for (const entry of entries.sort((a,b)=>a.name.localeCompare(b.name,'en'))) {
      if (entry.name.startsWith('.') || excluded.has(entry.name)) continue;
      const path=join(dir,entry.name);
      if (entry.isDirectory()) await visit(path);
      else if (entry.isFile()) {
        hash.update(path+'\0');
        hash.update(createHash('sha256').update(await readFile(join(repo,path))).digest());
      }
    }
  }
  for (const dir of ['app','packages']) await visit(dir);
  return hash.digest('hex');
}

async function runBatch() {
  const identity=await sourceIdentity();
  report.sourceSha256=identity;
  for (const platform of platforms) {
    const rows=scenarioIds.map(id=>({platform,id,selected:options.selected.includes(id),status:'NOT_RUN',
      implementation:scenarioImplementation(platform,id),attempted:false}));
    report.results.push(...rows);
    const selected=rows.filter(row=>row.selected);
    for (const row of selected.filter(item=>item.implementation==='UNIMPLEMENTED')) {
      Object.assign(row,{status:'BLOCKED_UNSUPPORTED',blockerKind:'IMPLEMENTATION_INCOMPLETE',
        reason:'No executable acceptance driver for this platform and scenario.'});
    }
    const pending=selected.filter(row=>row.status==='NOT_RUN');
    const env=report.environment[platform]={};
    const ready=await preflight(platform,env).catch(error=>({status:'BLOCKED_ENVIRONMENT',reason:error.message}));
    if (!ready.device) {
      for (const row of pending) Object.assign(row,ready);
      continue;
    }
    env.selectedDevice=ready.device;
    for (const slot of pending) {
      const {id}=slot;
      slot.attempted=true;
      const logName=`${platform}-${id}.log`;
      const result=await command(process.execPath,[fileURLToPath(import.meta.url),'--platform',platform,
        '--device',ready.device.id,'--scenario',id],{limit:2100000});
      await writeFile(join(output,logName),result.stdout+'\n'+result.stderr);
      const path=result.stdout.trim().split(/\r?\n/).at(-1);
      let row;
      const directory=path && relative(root,path);
      if (/^native-acceptance-[A-Za-z0-9]+$/.test(directory??'')) {
        let child;
        try { child=JSON.parse(await readFile(join(root,directory,'report.json'),'utf8')); } catch {}
        const match=child?.results?.find(item=>item.selected && item.platform===platform && item.id===id);
        if (match && child.sourceSha256===identity && (result.code===0)===(match.status==='PASS')) {
          row={...match,evidenceDirectory:directory,applicationIdentity:child.environment[platform]?.testIdentity,
            sourceSha256:child.sourceSha256,exitCode:result.code};
        }
      }
      Object.assign(slot,row??{status:'FAIL',reason:'Child report, source identity or exit status could not be verified',log:logName});
      if (result.timedOut) {
        for (const later of pending.filter(item=>!item.attempted)) {
          Object.assign(later,{status:'BLOCKED_ENVIRONMENT',reason:'Prior child timed out; device reuse is unsafe'});
        }
        break;
      }
    }
  }
}

async function preflight(platform,env) {
  env.flutter=await command('flutter',['--version','--machine']);
  let version;
  try { version=JSON.parse(env.flutter.stdout); } catch {}
  // Continue environment discovery even when Flutter itself is unavailable.
  const pinned=env.flutter.code===0 && version?.frameworkVersion==='3.47.9' &&
    version?.dartSdkVersion?.split(' ')[0]==='3.13.7';
  let devices=[];
  if (platform==='ios') {
    env.xcode=await command('xcodebuild',['-version']);
    env.simulator=await command('xcrun',['simctl','list','devices','booted','--json']);
    const reasons=[];
    if (!pinned) reasons.push('Use Flutter 3.47.9 with Dart 3.13.7 on PATH.');
    if (env.xcode.code!==0 || !/^Xcode 27\.2\b/m.test(env.xcode.stdout)) reasons.push('Select Xcode 27.2.');
    if (env.simulator.code!==0) reasons.push('CoreSimulator unavailable. Run in normal macOS Terminal with Device Hub and a booted simulator.');
    if (reasons.length) return {status:'BLOCKED_ENVIRONMENT',reason:reasons.join(' ')};
    const raw=JSON.parse(env.simulator.stdout).devices;
    devices=Object.entries(raw).flatMap(([runtime,items])=>items.map(device=>({
      id:device.udid,name:device.name,runtime,virtual:true,
      ready:device.state==='Booted' && device.isAvailable===true && runtime.includes('iOS-27-2'),
    })));
  } else {
    const sdk=process.env.ANDROID_HOME??process.env.ANDROID_SDK_ROOT;
    env.java=await command(process.env.JAVA_HOME?join(process.env.JAVA_HOME,'bin','java'):'java',['-version']);
    const adb=sdk?join(sdk,'platform-tools','adb'):'adb';
    env.adb=await command(adb,['devices','-l']);
    const reasons=[];
    if (!pinned) reasons.push('Use Flutter 3.47.9 with Dart 3.13.7 on PATH.');
    if (env.java.code!==0 || !/version "17[."]/.test(env.java.stderr+env.java.stdout)) reasons.push('Set JAVA_HOME to a usable JDK 17.');
    if (!sdk) reasons.push('Set ANDROID_HOME to the SDK root.');
    else for (const file of ['platforms/android-36/android.jar','build-tools/36.0.0/source.properties','ndk/28.2.13676358/source.properties']) {
      try { await readFile(join(sdk,file)); } catch { reasons.push(`Install SDK component for ${file}.`); }
    }
    if (env.adb.code!==0) reasons.push('Install SDK platform-tools and verify adb access.');
    if (reasons.length) return {status:'BLOCKED_ENVIRONMENT',reason:reasons.join(' ')};
    for (const line of env.adb.stdout.split('\n')) {
      const match=/^(emulator-\d+)\s+device\b/.exec(line);
      if (!match) continue;
      const boot=await command(adb,['-s',match[1],'shell','getprop','sys.boot_completed']);
      const api=await command(adb,['-s',match[1],'shell','getprop','ro.build.version.sdk']);
      devices.push({id:match[1],runtime:api.stdout.trim(),ready:boot.stdout.trim()==='1'&&api.stdout.trim()==='36',virtual:true});
    }
  }
  env.devices=devices;
  const selected=chooseDevice(platform,options.device,devices);
  return selected?{device:selected}:{status:'BLOCKED_UNAVAILABLE',reason:'No matching booted supported simulator/emulator. Boot one or select it with --device.'};
}

async function buildIdentity(app,platform,native) {
  const root=platform==='ios'?(native
    ?'build/native-acceptance-xcode/Build/Products/Debug-iphonesimulator/Runner.app'
    :'build/ios/iphonesimulator/Runner.app'):'build/app/outputs/flutter-apk';
  const filenames=platform==='ios'?['Runner','Frameworks/App.framework/App']:['app-debug.apk'];
  const files={};
  for (const name of filenames) {
    try { files[name]=createHash('sha256').update(await readFile(join(app,root,name))).digest('hex'); } catch {}
  }
  return files;
}

async function fixtureScreenshot(platform,identity,scenario,log) {
  const filename=`${platform}-${scenario}.png`;
  try {
    const bytes=layoutScreenshot(log,scenario,identity);
    await writeFile(join(output,filename),bytes);
    return {path:filename,sha256:createHash('sha256').update(bytes).digest('hex'),kind:'in-scenario isolated app screenshot'};
  } catch (error) { return {error:error.message}; }
}

if (options.batch || (!options.preflight && options.selected.length===26)) await runBatch();
else for (const platform of platforms) {
  const env=report.environment[platform]={};
  const results=scenarioIds.map(id=>({platform,id,selected:options.selected.includes(id),status:'NOT_RUN'}));
  report.results.push(...results);
  const selected=results.filter(row=>row.selected);
  let work, identity, device;
  try {
    const ready=await preflight(platform,env);
    if (!ready.device) {
      for (const row of selected) Object.assign(row,ready);
      continue;
    }
    env.selectedDevice=ready.device;
    device=ready.device.id;
    if (options.preflight) continue;
    report.sourceSha256 ??= await sourceIdentity();
    for (const row of selected) {
      if (!flutterCases.has(row.id) && !nativeCases.has(row.id)) {
        Object.assign(row,{status:'BLOCKED_UNSUPPORTED',blockerKind:'IMPLEMENTATION_INCOMPLETE',reason:'The acceptance driver or isolated handoff receiver is not implemented.'});
      }
    }
    const eligible=selected.filter(row=>flutterCases.has(row.id)||nativeCases.has(row.id));
    if (!eligible.length) continue;
    work=await mkdtemp(join(tmpdir(),'draw-buddy-native-'));
    identity=testIdentity(platform,randomBytes(6).toString('hex'));
    env.testIdentity=identity;
    const app=await makeShadow(repo,work,platform,identity);
    const deps=await command('flutter',['pub','get','--offline'],{cwd:app,limit:180000});
    await writeFile(join(output,`${platform}-dependencies.log`),deps.stdout+deps.stderr);
    if (deps.code!==0) throw Error('Isolated Flutter SDK dependency resolution failed. See dependency log.');
    for (const row of eligible) {
      if (nativeCases.has(row.id)) {
        const prefix=`${platform}-${row.id}`;
        const scenario=(tag,settings={})=>executeNative({platform,app,device,identity,id:row.id,command,
          writeLog:(label,value)=>writeFile(join(output,`${tag}-${label}.log`),value),
          resultBundle:join(output,`${tag}.xcresult`),...settings});
        if (options.operatorPan) console.log('Keep the authorized Device Hub simulator in view. Wait for N07_PAN_READY before touching it. Ctrl-C cancels capture.');
        const verdict=options.repeat
          ? await repeatN15({app,device,identity,command,
              writeLog:(label,value)=>writeFile(join(output,`${prefix}-${label}.log`),value),
              runCase:(cycle,settings)=>scenario(`${prefix}-repeat-${cycle}`,settings),
              readProject:async cycle=>{
                const tag=`${prefix}-repeat-${cycle}`;
                const [checkpoints,container]=await Promise.all(['lifecycle-checkpoints','lifecycle-container']
                  .map(label=>readFile(join(output,`${tag}-${label}.log`),'utf8')));
                return {project:JSON.parse(checkpoints).records[0].project,container:container.trim()};
              }})
          : await scenario(prefix,{operatorPan:!!options.operatorPan,abort:operatorAbort?.signal});
        Object.assign(row,verdict,{...(options.repeat?{supplementary:true}:{}),buildFiles:await buildIdentity(app,platform,true),applicationIdentity:identity,harness:options.operatorPan?'Operator-assisted native driver':'Native driver',target:platform==='ios'?'Native simulator':'Native emulator',
          input:options.operatorPan?'operator-assisted native simulator touch':'OS-injected input'});
        if (!verdict.timedOut) continue;
        for (const later of eligible.filter(item=>item.status==='NOT_RUN')) {
          Object.assign(later,{status:'BLOCKED_ENVIRONMENT',reason:'Prior owned test timed out. Device state is not reusable.'});
        }
        break;
      }
      const log=await command('flutter',['test','integration_test/native_acceptance_test.dart','--no-pub',
        '-d',ready.device.id,'--reporter','expanded',`--dart-define=NATIVE_ACCEPTANCE_SCENARIO=${row.id}`,
        `--dart-define=NATIVE_ACCEPTANCE_APP_ID=${identity}`],
        {cwd:app,limit:600000});
      const filename=`${platform}-${row.id}.log`;
      await writeFile(join(output,filename),log.stdout+'\n'+log.stderr);
      Object.assign(row,interpretFlutter(log.code,log.stdout+'\n'+log.stderr,row.id,identity,platform),
        {buildFiles:await buildIdentity(app,platform,false),applicationIdentity:identity,harness:'Integration',target:platform==='ios'?'Native simulator':'Native emulator',
          input:'Flutter integration-generated input',log:filename,timedOut:log.timedOut});
      const binary=platform==='ios'?'build/ios/iphonesimulator/Runner.app/Runner':'build/app/outputs/flutter-apk/app-debug.apk';
      try {
        row.binarySha256=createHash('sha256').update(await readFile(join(app,binary))).digest('hex');
      } catch {
        if (row.status==='PASS') Object.assign(row,{status:'FAIL',reason:'Cannot identify executed build artifact'});
      }
      if (['N08','N10'].includes(row.id)) {
        row.screenshot=await fixtureScreenshot(platform,identity,row.id,log.stdout);
      }
      if (log.timedOut) {
        for (const later of eligible.filter(item=>item.status==='NOT_RUN')) {
          Object.assign(later,{status:'BLOCKED_ENVIRONMENT',reason:'Prior owned test timed out. Device state is not reusable.'});
        }
        break;
      }
    }
  } catch (error) {
    env.error=error.message;
    for (const row of selected.filter(item=>item.status==='NOT_RUN')) {
      Object.assign(row,{status:'BLOCKED_ENVIRONMENT',reason:error.message});
    }
  } finally {
    if (!options.repeat && !options.operatorPan && device && identity && /^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$/.test(identity)) {
      const sdk=process.env.ANDROID_HOME??process.env.ANDROID_SDK_ROOT;
      const adb=sdk?join(sdk,'platform-tools','adb'):'adb';
      env.cleanup=platform==='ios'
        ?[await command('xcrun',['simctl','uninstall',device,identity])]
        :[await command(adb,['-s',device,'uninstall',identity+'.test']),await command(adb,['-s',device,'uninstall',identity])];
    }
    if (work) await rm(work,{recursive:true,force:true});
  }
}

report.summary=acceptanceSummary(report.results);
report.exitCode=unsuccessful(report.results,options.preflight)?1:0;
await writeFile(join(output,'report.json'),JSON.stringify(report,null,2)+'\n');
await writeFile(join(output,'environment.json'),JSON.stringify(report.environment,null,2)+'\n');
await writeFile(join(output,'junit.xml'),junit(report.results));
await writeFile(join(output,'report.md'),
  (options.repeat?'# Supplementary N15 same-binary repeatability\n\n':'')+markdownReport(report.results,report.environment));
if (operatorAbort) process.removeListener('SIGINT',cancelOperator);
console.log(output);
process.exitCode=report.exitCode;
