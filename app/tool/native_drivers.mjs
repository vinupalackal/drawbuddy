import {crc32} from 'node:zlib';
import {executionFailure,corruptFixtureHead} from './native_acceptance_core.mjs';
import {readdir,readFile,realpath,lstat,writeFile,rename} from 'node:fs/promises';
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

export async function executeNative({platform,app,device,identity,id,command,writeLog,resultBundle}) {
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
      await writeFile(delegate,source.replace(sheet,
        'UIActivityViewController(activityItems: [document], applicationActivities: [AcceptanceShareReceiver()])')+
        await readFile(join(app,'tool/native_drivers/ios/AcceptanceShareReceiver.swift'),'utf8'));
    }
    const ruby=await rubyTool(command);
    if (!ruby) return blocked('Could not load the installed CocoaPods xcodeproj gem.');
    const configured=await run('configuration','flutter',['build','ios','--simulator','--debug','--config-only','--no-pub',define]);
    if (configured.code!==0) return {...blocked('Flutter simulator build configuration failed.'),timedOut:configured.timedOut};
    if (!(await readFile(join(app,'ios/NativeAcceptanceUITests.swift')).catch(()=>null))) {
      const target=await run('target',ruby.exe,[join(app,'tool/native_drivers/ios/configure_ui_test.rb'),
        join(app,'ios/Runner.xcodeproj'),identity],{env:ruby.env});
      if (target.code!==0) return {...blocked('Isolated XCUITest target configuration failed.'),timedOut:target.timedOut};
    }
    const lifecycle=id==='N15'||id==='N16';
    const method=handoff??(id==='N15'?'testBackgroundRecovery':id==='N16'?'testForegroundEditing':id==='N17'?'testTerminateAndRelaunch':id==='N18'?'testRestoreAfterTermination':id==='N26'?'testCancelDocumentPicker':id==='N07'?'testNativePinch':'testLandscapeAndSubsequentDrawing');
    const test=(label,name,bundle)=>run(label,'xcrun',['xcodebuild','-workspace','ios/Runner.xcworkspace','-scheme','Runner',
      '-destination',`id=${device}`,'-parallel-testing-enabled','NO','-derivedDataPath','build/native-acceptance-xcode',
      '-only-testing:NativeAcceptanceUITests/NativeAcceptanceUITests/'+name,'-resultBundlePath',bundle,'test']);
    const result=await test('xctest',method,resultBundle);
    if (result.code!==0) return {...executionFailure(result.stdout+'\n'+result.stderr,{driver:'XCUITest',stage:'XCTest execution',
      evidenceFile:`ios-${id}-xctest.log`,exitCode:result.code}),timedOut:result.timedOut};
    if (id==='N18') {
      const prepare=await test('prepare-recovery','testPrepareDamagedHead',resultBundle.replace(/\.xcresult$/,'-prepare.xcresult'));
      if (prepare.code!==0) return {...executionFailure(prepare.stdout+'\n'+prepare.stderr,{driver:'XCUITest',
        stage:'Recovery fixture setup',evidenceFile:'ios-N18-prepare-recovery.log',exitCode:prepare.code}),timedOut:prepare.timedOut};
      const matches=[...prepare.stdout.matchAll(/^NATIVE_ACCEPTANCE_DAMAGE_FIXTURE ([a-f0-9]{32}) ([a-f0-9]{8}) ([a-f0-9]{8})$/gm)];
      if (matches.length!==1) throw Error('Could not identify exactly one terminated recovery fixture');
      const [,project,predecessor,head]=matches[0];
      async function containerStore(label) {
        const container=await run(label,'xcrun',['simctl','get_app_container',device,identity,'data']);
        if (container.code!==0 || !container.stdout.trim().startsWith('/')) throw Error('Isolated app container unavailable');
        return join(container.stdout.trim(),'Library/Application Support/draw-buddy-projects');
      }
      const root=await containerStore('recovery-container');
      const file=join(root,`${project}.project`);
      if (!(await lstat(file)).isFile()) throw Error('Recovery fixture is not a regular file');
      const snapshot=async (directory,exclude)=>Object.fromEntries(await Promise.all(
        (await readdir(directory)).filter(name=>/^[a-f0-9]{32}\.project$/.test(name)&&name!==exclude).sort()
          .map(async name=>[name,createHash('sha256').update(await readFile(join(directory,name))).digest('hex')])));
      const other=await snapshot(root,`${project}.project`);
      const original=await readFile(file,'utf8');
      const damaged=corruptFixtureHead(original,{project,predecessor,head},crc32);
      const pending=file+'.acceptance-fault';
      await writeFile(pending,damaged,{flag:'wx'});
      await rename(pending,file);
      const source=join(app,'ios/NativeAcceptanceUITests.swift');
      const driver=await readFile(source,'utf8');
      if (!driver.includes('NATIVE_DAMAGE_PLACEHOLDER')) throw Error('Recovery marker missing in isolated test driver');
      await writeFile(source,driver.replace('NATIVE_DAMAGE_PLACEHOLDER',`${project} ${predecessor}`));
      const recover=await test('recover-predecessor','testRecoverDamagedHead',resultBundle.replace(/\.xcresult$/,'-recover.xcresult'));
      let headUnchanged=false,otherUnchanged=false,storageError,afterRoot;
      try {
        afterRoot=await containerStore('recovery-container-after');
        headUnchanged=(await readFile(join(afterRoot,`${project}.project`),'utf8'))===damaged;
        otherUnchanged=JSON.stringify(await snapshot(afterRoot,`${project}.project`))===JSON.stringify(other);
      } catch (error) { storageError=error.message; }
      await writeLog('fault',JSON.stringify({identity,project,predecessor,head,headUnchanged,otherUnchanged,
        storageError,containerChanged:afterRoot?afterRoot!==root:null},null,2));
      if (recover.code!==0) return {...executionFailure(recover.stdout+'\n'+recover.stderr,{driver:'XCUITest',
        stage:'Damaged head recovery',evidenceFile:'ios-N18-recover-predecessor.log',exitCode:recover.code}),timedOut:recover.timedOut};
      if (storageError) return {status:'BLOCKED_ENVIRONMENT',reason:storageError};
      if (!headUnchanged||!otherUnchanged) return {status:'FAIL',reason:'Read-only recovery changed durable fixture files'};
      const deliveryDirectory=join(afterRoot,'..','acceptance-received');
      const filename=`draw-buddy-${project}.drawbuddy`;
      const bytes=await readFile(join(deliveryDirectory,filename));
      const recovered=JSON.parse(bytes);
      if (await readFile(join(deliveryDirectory,'complete'),'utf8')!=='received' ||
          recovered.crc32!==predecessor ||
          recovered.project!==JSON.parse(JSON.parse(original).row.previous).project) {
        return {status:'FAIL',reason:'Delivered predecessor does not match the validated revision'};
      }
      const artifact=resultBundle.replace(/\.xcresult$/,'-recovered.drawbuddy');
      await writeFile(artifact,bytes,{flag:'wx'});
      const binary=await readFile(join(app,'build/native-acceptance-xcode/Build/Products/Debug-iphonesimulator/Runner.app/Runner'));
      return {status:'PASS',binarySha256:createHash('sha256').update(binary).digest('hex'),
        evidence:{project,predecessor,headUnchanged,otherUnchanged,artifact:artifact.split('/').at(-1),
          artifactSha256:createHash('sha256').update(bytes).digest('hex')}};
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
      const observations=[...result.stdout.matchAll(/^NATIVE_ACCEPTANCE_STATE (.+)$/gm)].map(match=>
        Object.fromEntries(match[1].split(';').map(field=>field.split('='))));
      const first=observations[0],last=observations.at(-1);
      if (!first || !last || !/^[a-f0-9]{32}$/.test(first.project) || first.project!==last.project) {
        return {status:'FAIL',reason:'Lifecycle observations do not identify a single isolated project'};
      }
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
      } catch (error) { return {status:'FAIL',reason:error.message}; }
      return {status:'BLOCKED_UNSUPPORTED',blockerKind:'IMPLEMENTATION_INCOMPLETE',
        reason:'Durable checksum and original ink verified. Forced lease expiry and independent writer fencing remain incomplete.'};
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
