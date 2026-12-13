import {collectOperatorPan,readOperatorPan,cleanupOperatorPan} from './n07_operator.mjs';
import {validateN07Trace} from './n07_gestures.mjs';
import {executeN18} from './n18_recovery.mjs';
import {correlateN15Lookup} from './n15_lookup_trace.mjs';
import {crc32} from 'node:zlib';
import {documentEvidence,verifyNativeLease} from './native_lease_evidence.mjs';
import {executionFailure,validateLifecycleCheckpoints,summarizeSemanticsProbe} from './native_acceptance_core.mjs';
import {readdir,readFile,realpath,lstat,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';

async function rubyTool(command) {
  const probe=['-rxcodeproj','-e','puts Xcodeproj::VERSION'];
  if ((await command('ruby',probe)).code===0) return {exe:'ruby',env:process.env};
  const pod=await command('which',['pod']);
  if (pod.code!==0) return null;
  const wrapper=await readFile(await realpath(pod.stdout.trim()),'utf8').catch(()=>null);
  const gemHome=wrapper?.match(/GEM_HOME="([^"]+)"/)?.[1];
  if (!gemHome) return null;
  const env={...process.env,GEM_HOME:gemHome};
  const exe='/opt/homebrew/opt/ruby/bin/ruby';
  return (await command(exe,probe,{env})).code===0?{exe,env}:null;
}

export function iosSemanticsBuildSettings(id) {
  if (id==='N15') return ['SWIFT_ACTIVE_COMPILATION_CONDITIONS=$(inherited) DRAW_BUDDY_ACCEPTANCE_PROBE DRAW_BUDDY_N15_LOOKUP'];
  return id==='N16'?['SWIFT_ACTIVE_COMPILATION_CONDITIONS=$(inherited) DRAW_BUDDY_ACCEPTANCE_PROBE']:[];
}

export async function collectSemanticsProbe({id,identity,device,run,writeLog,read=readFile,stat=lstat}) {
  let stage='resolve-container';
  try {
    const container=await run('semantics-container','xcrun',['simctl','get_app_container',device,identity,'data']);
    const root=container.stdout.trim();
    if (container.code!==0 || !root.startsWith('/')) throw Error('Isolated probe container unavailable');
    stage='read-artifact';
    const probe=join(root,'Library/Application Support/acceptance-semantics.ndjson');
    const info=await stat(probe);
    if (!info.isFile() || info.size>70_000) throw Error('Invalid isolated semantics artifact');
    const text=await read(probe,'utf8');
    await writeLog('semantics-probe',text);
    stage='validate-artifact';
    return {...summarizeSemanticsProbe(text,identity),artifact:`ios-${id}-semantics-probe.log`};
  } catch(error) { return {stage,error:error.code??error.message}; }
}

export async function collectN15Lookup({identity,device,log,run,writeLog,read=readFile,stat=lstat}) {
  let stage='resolve-container';
  try {
    const container=await run('lookup-container','xcrun',['simctl','get_app_container',device,identity,'data']);
    const root=container.stdout.trim();
    if (container.code!==0 || !root.startsWith('/')) throw Error('Isolated lookup container unavailable');
    stage='read-artifact';
    const path=join(root,'Library/Application Support/acceptance-lookup.ndjson');
    const info=await stat(path);
    if (!info.isFile() || info.size>40_000) throw Error('Invalid isolated lookup artifact');
    const raw=await read(path,'utf8');
    await writeLog('lookup-trace',raw);
    stage='correlate';
    return {artifact:'ios-N15-lookup-trace.log',cycles:correlateN15Lookup(log,raw,identity)};
  } catch(error) { return {stage,error:error.code??error.message}; }
}

export async function collectFailedN15Lease({identity,device,log,run,writeLog,read=readFile,stat=lstat}) {
  let stage='identify-baseline';
  try {
    const baselines=[...log.matchAll(/^NATIVE_ACCEPTANCE_LIFECYCLE (.+)$/gm)]
      .map(match=>JSON.parse(match[1])).filter(record=>record.stage==='baseline');
    if (!/^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$/.test(identity) ||
        baselines.length!==1 || !/^[a-f0-9]{32}$/.test(baselines[0].project)) {
      throw Error('No unique isolated N15 baseline');
    }
    const {project}=baselines[0];
    stage='resolve-container';
    const container=await run('failed-lease-container','xcrun',['simctl','get_app_container',device,identity,'data']);
    const root=container.stdout.trim();
    if (container.code!==0 || !root.startsWith('/')) throw Error('Isolated lease container unavailable');
    stage='read-artifact';
    const path=join(root,'Library/Application Support/acceptance-lease.ndjson');
    const info=await stat(path);
    if (!info.isFile() || info.size>256_000) throw Error('Invalid isolated lease artifact');
    const raw=await read(path,'utf8');
    stage='validate-artifact';
    const events=raw.trim().split('\n').filter(Boolean).map(line=>JSON.parse(line));
    if (!events.length || events.some(event=>event.identity!==identity || event.project!==project ||
        event.before?.project!==project || event.after?.project!==project)) {
      throw Error('Lease evidence identity mismatch');
    }
    stage='write-evidence';
    await writeLog('failed-lifecycle-lease',raw);
    return {kind:'partial-diagnostic',project,eventCount:events.length,artifact:'ios-N15-failed-lifecycle-lease.log'};
  } catch(error) { return {stage,error:error.code??error.message}; }
}

export async function executeNative({platform,app,device,identity,id,command,writeLog,resultBundle,buildOnly=false,prebuilt=false,operatorPan=false,abort}) {
  if (!/^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$/.test(identity)) throw Error('Unsafe native test identity');
  async function run(label,exe,args,settings={}) {
    const result=await command(exe,args,{cwd:app,limit:600000,...settings});
    await writeLog(label,result.stdout+'\n'+result.stderr);
    return result;
  }
  const blocked=reason=>({status:'BLOCKED_ENVIRONMENT',reason});
  const define='--dart-define=DRAW_BUDDY_NATIVE_DRIVER=true';
  if (platform==='ios') {
    const handoff={N19:'testSharePNG',N20:'testShareJPEG',N21:'testShareEditableBackup',N25:'testShareWorksheet'}[id];
    if (handoff || id==='N18') {
      const delegate=join(app,'ios/Runner/AppDelegate.swift');
      const source=await readFile(delegate,'utf8');
      const sheet='UIActivityViewController(activityItems: [document], applicationActivities: nil)';
      if (!source.includes(sheet)) throw Error('Cannot install isolated system share receiver');
      let isolated=source.replace(sheet,
        'UIActivityViewController(activityItems: [document], applicationActivities: [AcceptanceShareReceiver()])')+
        await readFile(join(app,'tool/native_drivers/ios/AcceptanceShareReceiver.swift'),'utf8');
      if (id==='N18') {
        const registration='GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)';
        const directoryReply='result(directory.path)';
        if (!isolated.includes(registration) || !isolated.includes(directoryReply)) {
          throw Error('Cannot register isolated N18 snapshot probe');
        }
        isolated=isolated.replace(registration,registration+'\n    installAcceptanceRecoveryProbe(self)')
          .replace(directoryReply,'recordAcceptanceRecoveryRepository(directory)\n        '+directoryReply)+
          await readFile(join(app,'tool/native_drivers/ios/AcceptanceRecoveryProbe.swift'),'utf8');
      }
      await writeFile(delegate,isolated);
    }
    if (operatorPan) {
      const path=join(app,'ios/Runner/AppDelegate.swift');
      const source=await readFile(path,'utf8');
      const registration='GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)';
      if (!source.includes(registration)) throw Error('Cannot register isolated operator pan probe');
      await writeFile(path,source.replace(registration,registration+'\n    installAcceptanceOperatorPan(self)')+
        await readFile(join(app,'tool/native_drivers/ios/AcceptanceOperatorPan.swift'),'utf8'));
      const driver=join(app,'tool/native_drivers/ios/NativeAcceptanceUITests.swift');
      const testSource=await readFile(driver,'utf8');
      const switchOff='private let operatorPanEnabled = false';
      if (!testSource.includes(switchOff)) throw Error('Missing isolated operator pan XCTest switch');
      await writeFile(driver,testSource.replace(switchOff,'private let operatorPanEnabled = true'));
    }
    const lifecycle=id==='N15'||id==='N16';
    if (!prebuilt) {
      const ruby=await rubyTool(command);
      if (!ruby) return blocked('Could not load the installed CocoaPods xcodeproj gem.');
      const configured=await run('configuration','flutter',['build','ios','--simulator','--debug','--config-only','--no-pub',define,
        ...(lifecycle?['--dart-define=DRAW_BUDDY_RETAIN_ACCEPTANCE_SEMANTICS=true']:[]),
        ...(id==='N15'?['--dart-define=DRAW_BUDDY_N15_LOOKUP=true']:[]),
        ...(id==='N07'?['--dart-define=DRAW_BUDDY_N07=true']:[])]);
      if (configured.code!==0) return {...blocked('Flutter simulator build configuration failed.'),timedOut:configured.timedOut};
      if (!(await readFile(join(app,'ios/NativeAcceptanceUITests.swift')).catch(()=>null))) {
        const target=await run('target',ruby.exe,[join(app,'tool/native_drivers/ios/configure_ui_test.rb'),
          join(app,'ios/Runner.xcodeproj'),identity],{env:ruby.env});
        if (target.code!==0) return {...blocked('Isolated XCUITest target configuration failed.'),timedOut:target.timedOut};
      }
    }
    const method=handoff??(id==='N15'?'testBackgroundRecovery':id==='N16'?'testForegroundEditing':id==='N17'?'testTerminateAndRelaunch':id==='N18'?'testRestoreAfterTermination':id==='N26'?'testCancelDocumentPicker':id==='N07'?'testNativePinch':'testLandscapeAndSubsequentDrawing');
    // A cold shadow build precompiles the iOS SDK. Keep this budget
    // independent of the XCTest execution deadline.
    const buildLimitMs=1200000;
    const test=(label,name,bundle)=>run(label,'xcrun',['xcodebuild','-workspace','ios/Runner.xcworkspace','-scheme','Runner',
      '-destination',`id=${device}`,'-parallel-testing-enabled','NO','-derivedDataPath','build/native-acceptance-xcode',
      '-only-testing:NativeAcceptanceUITests/NativeAcceptanceUITests/'+name,'-resultBundlePath',bundle,
      ...iosSemanticsBuildSettings(id),buildOnly?'build-for-testing':prebuilt?'test-without-building':'test'],
      buildOnly?{limit:buildLimitMs}:operatorPan?{limit:buildLimitMs,abort,onOutput:true}:{});
    if (buildOnly) {
      const build=await test('build-for-testing',method,resultBundle);
      const buildExecution={exitCode:build.code,timedOut:build.timedOut,signal:build.signal,
        durationMs:build.durationMs,limitMs:buildLimitMs};
      if (build.code===0 && !build.timedOut) return {status:'PASS',buildExecution};
      return {...blocked(build.timedOut
        ? 'Supplementary XCTest build-for-testing exceeded its 20-minute deadline.'
        : 'Supplementary XCTest build-for-testing failed. See the build log.'),
        timedOut:build.timedOut,buildExecution};
    }
    if (id==='N18') return executeN18({app,device,identity,run,test,resultBundle,writeLog});
    if (operatorPan) {
      const recover=(before,drawn)=>readOperatorPan({app,device,identity,run,before,drawn,writeLog});
      let verdict;
      try {
        const result=await test('xctest',method,resultBundle);
        const log=result.stdout+'\n'+result.stderr;
        const failure=result.code!==0?executionFailure(log,{driver:'XCUITest',
          stage:'Scripted pinch and operator pan',evidenceFile:'ios-N07-xctest.log',exitCode:result.code}):null;
        if (abort?.aborted && failure?.diagnostic.classification!=='test assertion') {
          verdict={status:'NOT_RUN',reason:'Operator cancelled capture'};
        } else if (failure) {
          verdict={...failure,timedOut:result.timedOut};
        } else {
          const scripted=validateN07Trace(log);
          const pan=await collectOperatorPan({identity,log,writeLog,recover});
          verdict={...pan,scripted,operatorPan:pan.evidence};
        }
        if (result.code!==0 && !abort?.aborted) {
          try {
            const {trace}=await recover();
            await writeLog('operator-pan-contacts',JSON.stringify(trace,null,2));
          } catch (error) { verdict.secondaryError=error.message; }
        }
      } catch (error) { verdict={status:'FAIL',reason:error.message}; }
      const cleanup=await cleanupOperatorPan({run,device,identity});
      try { await writeLog('operator-pan-cleanup',JSON.stringify(cleanup,null,2)); }
      catch (error) { cleanup.errors.push(error.message); cleanup.status='FAIL'; }
      if (verdict.status==='PASS' && cleanup.status!=='PASS') {
        return {...verdict,status:'FAIL',reason:'Isolated operator-pan cleanup could not be verified',cleanup};
      }
      return {...verdict,cleanup};
    }
    const result=await test('xctest',method,resultBundle);
    // Collect independently of XCTest outcome and before isolated app cleanup.
    const semanticsProbe=lifecycle?await collectSemanticsProbe({id,identity,device,run,writeLog}):undefined;
    const log=result.stdout+'\n'+result.stderr;
    const lookupTrace=id==='N15'?await collectN15Lookup({identity,device,log,run,writeLog}):undefined;
    if (result.code!==0) {
      const partialLease=id==='N15'?await collectFailedN15Lease({identity,device,log,run,writeLog}):undefined;
      return {...executionFailure(log,{driver:'XCUITest',stage:'XCTest execution',
        evidenceFile:`ios-${id}-xctest.log`,exitCode:result.code}),timedOut:result.timedOut,
        ...(lifecycle?{xctest:'FAIL',semanticsProbe}:{}),...(partialLease?{partialLease}:{}),
        ...(lookupTrace?{lookupTrace}:{})};
    }
    if (id==='N07') {
      try {
        const verdict=validateN07Trace(log);
        await writeLog('gestures',JSON.stringify({identity,...verdict},null,2));
        return verdict;
      } catch (error) {
        return {status:'FAIL',reason:error.message,evidence:{artifact:'ios-N07-xctest.log'}};
      }
    }
    let delivery;
    if (handoff) {
      const container=await run('receiver-container','xcrun',['simctl','get_app_container',device,identity,'data']);
      if (container.code!==0 || !container.stdout.trim().startsWith('/')) throw Error('Share receiver container unavailable');
      const directory=join(container.stdout.trim(),'Library/Application Support/acceptance-received');
      const extension={N19:'.png',N20:'.jpg',N21:'.drawbuddy',N25:'.svg'}[id];
      const files=(await readdir(directory)).filter(name=>name!=='complete');
      if (files.length!==1 || !files[0].endsWith(extension) ||
          await readFile(join(directory,'complete'),'utf8')!=='received') {
        return {status:'FAIL',reason:'No uniquely completed native share delivery'};
      }
      const bytes=await readFile(join(directory,files[0]));
      let valid;
      if (id==='N19') valid=bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a';
      if (id==='N20') valid=bytes.subarray(0,3).toString('hex')==='ffd8ff' && bytes.subarray(-2).toString('hex')==='ffd9';
      if (id==='N25') valid=/<svg[\s>][\s\S]+<title>Draw Buddy kite worksheet<\/title>[\s\S]+<\/svg>/.test(bytes.toString('utf8'));
      if (id==='N21') {
        const envelope=JSON.parse(bytes);
        const logical=JSON.parse(envelope.project);
        const observation=result.stdout.match(/^NATIVE_ACCEPTANCE_STATE .+;project=([a-f0-9]{32});revision=(\d+);checksum=([a-f0-9]{8});saved=1;/m);
        valid=observation && logical.schema===1 && logical.id===observation[1] &&
          logical.revision===Number(observation[2]) && observation[3]===envelope.crc32 &&
          envelope.crc32===crc32(Buffer.from(envelope.project)).toString(16).padStart(8,'0');
      }
      if (!valid) return {status:'FAIL',reason:'Delivered native share bytes failed validation'};
      delivery={filename:files[0],sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length};
      const artifact=resultBundle.replace(/\.xcresult$/,extension);
      await writeFile(artifact,bytes,{flag:'wx'});
      delivery.artifact=artifact.split('/').at(-1);
    }
    if (id==='N26') {
      const container=await run('picker-container','xcrun',['simctl','get_app_container',device,identity,'data']);
      if (container.code!==0 || !container.stdout.trim().startsWith('/')) throw Error('Isolated picker container unavailable');
      const directory=join(container.stdout.trim(),'Library/Application Support/draw-buddy-projects');
      const projects=(await readdir(directory)).filter(name=>name.endsWith('.project') || name.endsWith('.pending'));
      await writeLog('picker-store',JSON.stringify({identity,projects},null,2));
      if (projects.length) return {status:'FAIL',reason:'Picker cancellation changed isolated project storage'};
    }
    if (lifecycle) {
      const observations=[...result.stdout.matchAll(/^NATIVE_ACCEPTANCE_LIFECYCLE (.+)$/gm)];
      let first,last,records;
      try {
        records=observations.map(match=>JSON.parse(match[1]));
        ({first,last}=validateLifecycleCheckpoints(id,records));
        await writeLog('lifecycle-checkpoints',JSON.stringify({identity,scenario:id,records},null,2));
      } catch(error) { return {status:'FAIL',reason:error.message,semanticsProbe,xctest:'PASS',...(lookupTrace?{lookupTrace}:{})}; }
      const container=await run('lifecycle-container','xcrun',['simctl','get_app_container',device,identity,'data']);
      if (container.code!==0 || !container.stdout.trim().startsWith('/')) throw Error('Lifecycle app container unavailable');
      const file=join(container.stdout.trim(),'Library/Application Support/draw-buddy-projects',first.project+'.project');
      const {row,owner,until}=JSON.parse(await readFile(file,'utf8'));
      const decode=(text,observed)=>{
        const envelope=JSON.parse(text);
        const logical=JSON.parse(envelope.project);
        if (envelope.crc32!==observed.checksum ||
            crc32(Buffer.from(envelope.project)).toString(16).padStart(8,'0')!==observed.checksum ||
            logical.id!==first.project || logical.schema!==1 || logical.revision!==Number(observed.revision)) {
          throw Error('Lifecycle durable project checksum or revision mismatch');
        }
        return logical;
      };
      try {
        if (row.id!==first.project || row.revision!==Number(last.revision)) throw Error('Lifecycle durable row mismatch');
        const current=decode(row.text,last);
        const before=decode(id==='N16'?row.previous:row.text,first);
        if (id==='N16') {
          const original=before.layers[0]?.strokes;
          const saved=current.layers[0]?.strokes;
          if (!original || !saved || saved.length!==original.length+1 ||
              JSON.stringify(saved.slice(0,-1))!==JSON.stringify(original)) throw Error('Continued editing changed existing artwork');
        }
        await writeLog('lifecycle-store',JSON.stringify({project:first.project,revision:row.revision,
          beforeChecksum:first.checksum,afterChecksum:last.checksum,leaseOwnerRecorded:typeof owner==='string',
          leaseExpiryRecorded:Number.isFinite(until)},null,2));
      } catch (error) { return {status:'FAIL',reason:error.message,semanticsProbe,xctest:'PASS',...(lookupTrace?{lookupTrace}:{})}; }
      const artifact='lifecycle-lease';
      const leaseFile=join(container.stdout.trim(),'Library/Application Support/acceptance-lease.ndjson');
      let events;
      try {
        const info=await lstat(leaseFile);
        if (!info.isFile() || info.size>256_000) throw Error('Invalid isolated lease artifact');
        const raw=await readFile(leaseFile,'utf8');
        await writeLog(artifact,raw);
        events=raw.trim().split('\n').filter(Boolean).map(line=>JSON.parse(line));
      } catch (error) {
        if (error.code!=='ENOENT') return {status:'FAIL',reason:error.message,semanticsProbe,xctest:'PASS',...(lookupTrace?{lookupTrace}:{})};
      }
      const final={...documentEvidence(row.text),previous:row.previous?documentEvidence(row.previous).checksum:null,
        ownerPresent:typeof owner==='string' && owner.length>0,until};
      return {...verifyNativeLease({identity,scenario:id,checkpoints:records,events,final}),
        semanticsProbe,xctest:'PASS',...(lookupTrace?{lookupTrace}:{}),...(events?{leaseArtifact:`ios-${id}-${artifact}.log`}:{})};
    }
    if (id==='N17'||id==='N26'||handoff) {
      const products=join(app,'build/native-acceptance-xcode/Build/Products/Debug-iphonesimulator');
      for (const product of await readdir(products)) {
        if (!product.endsWith('.app')) continue;
        const root=join(products,product);
        if (!(await readFile(join(root,'Info.plist')).catch(()=>null))) continue;
        const plist=await command('/usr/libexec/PlistBuddy',['-c','Print CFBundleIdentifier',join(root,'Info.plist')]);
        if (plist.stdout.trim()!==identity) continue;
        const exe=await command('/usr/libexec/PlistBuddy',['-c','Print CFBundleExecutable',join(root,'Info.plist')]);
        const binary=await readFile(join(root,exe.stdout.trim()));
        return {status:'PASS',binarySha256:createHash('sha256').update(binary).digest('hex'),
          evidence:handoff?{delivery}:id==='N26'?{picker:'system Cancel exercised',projectFiles:0}:
            {termination:'XCUITest verified notRunning',relaunch:'XCUITest verified Home'}};
      }
      return {status:'FAIL',reason:'Cannot identify isolated XCUITest host binary'};
    }
    return {status:'BLOCKED_UNSUPPORTED',blockerKind:'IMPLEMENTATION_INCOMPLETE',reason:'Native pinch/rotation smoke completed. Full logical geometry and synchronized input acceptance are unverified.'};
  }

  if (['N15','N16','N18','N19','N20','N21','N25','N26'].includes(id)) return {status:'BLOCKED_UNSUPPORTED',blockerKind:'IMPLEMENTATION_INCOMPLETE',reason:'Android lifecycle or picker driver is not implemented.'};
  const sdk=process.env.ANDROID_HOME??process.env.ANDROID_SDK_ROOT;
  const adb=sdk?join(sdk,'platform-tools','adb'):'adb';
  const build=await run('apk','flutter',['build','apk','--debug','--no-pub',define]);
  if (build.code!==0) return {...blocked('Isolated APK build failed.'),timedOut:build.timedOut};
  if (id==='N17') {
    const apk='build/app/outputs/flutter-apk/app-debug.apk';
    const installed=await run('install-app',adb,['-s',device,'install','-r',apk]);
    if (installed.code!==0) return {...blocked('Could not install isolated APK.'),timedOut:installed.timedOut};
    const launch=()=>run('launch',adb,['-s',device,'shell','am','start','-W','-n',`${identity}/app.drawbuddy.draw_buddy.MainActivity`]);
    const pid=()=>command(adb,['-s',device,'shell','pidof',identity]);
    const first=await launch();
    const before=await pid();
    const stopped=await run('terminate',adb,['-s',device,'shell','am','force-stop',identity]);
    const absent=await pid();
    const second=await run('relaunch',adb,['-s',device,'shell','am','start','-W','-n',`${identity}/app.drawbuddy.draw_buddy.MainActivity`]);
    const after=await pid();
    if ([first,stopped,second].some(result=>result.code!==0) ||
        [first,second].some(result=>!/Status: ok/.test(result.stdout)) ||
        !/^\d+$/.test(before.stdout.trim()) || absent.code!==1 || absent.stdout.trim() ||
        !/^\d+$/.test(after.stdout.trim())) {
      return {status:'FAIL',reason:'Could not verify owned Android process termination and relaunch.'};
    }
    return {status:'PASS',binarySha256:createHash('sha256').update(await readFile(join(app,apk))).digest('hex'),
      evidence:{before:before.stdout.trim(),after:after.stdout.trim(),absentDuringStop:true}};
  }
  const test=await run('test-apk',join(app,'android/gradlew'),['-p','android',':app:assembleDebugAndroidTest']);
  if (test.code!==0) return {...blocked('Android instrumentation build failed.'),timedOut:test.timedOut};
  for (const [label,apk] of [
    ['app','build/app/outputs/flutter-apk/app-debug.apk'],
    ['test','build/app/outputs/apk/androidTest/debug/app-debug-androidTest.apk'],
  ]) {
    const installed=await run('install-'+label,adb,['-s',device,'install','-r',apk]);
    if (installed.code!==0) return {...blocked(`Could not install isolated ${label} APK.`),timedOut:installed.timedOut};
  }
  const result=await run('instrumentation',adb,['-s',device,'shell','am','instrument','-w','-e','scenario',id,
    `${identity}.test/app.drawbuddy.draw_buddy.NativeAcceptanceInstrumentation`]);
  if (result.code!==0 || !/^INSTRUMENTATION_RESULT: nativeAcceptance=PASS$/m.test(result.stdout) ||
      !/^INSTRUMENTATION_CODE: -1$/m.test(result.stdout)) {
    return {status:'FAIL',reason:'No successful Android instrumentation verdict.',timedOut:result.timedOut};
  }
  return {status:'BLOCKED_UNSUPPORTED',blockerKind:'IMPLEMENTATION_INCOMPLETE',reason:'Native gesture/rotation smoke completed. Full logical geometry and cancellation acceptance are unverified.'};
}
