import {createHash,randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,copyFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const here=fileURLToPath(new URL('.',import.meta.url));
export const usage='node tools/native-accessibility-repro/run.mjs --device SIMULATOR_UUID [--cycles 1..12] [--first-dwell 0..60] [--variants route,paint,recovery] [--preflight]';
const variants=new Set(['reference','route','paint','recovery']);
export function options(args) {
  const result={cycles:6,firstDwell:32,preflight:false};
  const seen=new Set();
  for(let i=0;i<args.length;i++) {
    const flag=args[i];
    if(seen.has(flag)) throw Error(usage);
    seen.add(flag);
    if(flag==='--preflight') result.preflight=true;
    else if(flag==='--device') result.device=args[++i];
    else if(flag==='--variants') {
      const selected=(args[++i]??'').split(',');
      if(selected.some(item=>!variants.has(item)) || new Set(selected).size!==selected.length) throw Error(usage);
      result.variants=selected;
    }
    else if(flag==='--cycles'||flag==='--first-dwell') {
      const raw=args[++i], cycles=flag==='--cycles';
      if(!/^\d{1,2}$/.test(raw) || Number(raw)<(cycles?1:0) || Number(raw)>(cycles?12:60)) throw Error(usage);
      result[cycles?'cycles':'firstDwell']=Number(raw);
    } else throw Error(usage);
  }
  if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(result.device)) throw Error(usage);
  return result;
}

export function summarize(xctest,probe,identity,cycles,variant='reference') {
  const observations=[...xctest.matchAll(/^REPRO_XCTEST (.+)$/gm)].map(match=>JSON.parse(match[1]));
  const samples=probe.trim().split('\n').filter(Boolean).map(line=>JSON.parse(line));
  if(samples.some(sample=>sample.identity!==identity)) throw Error('Foreign probe identity');
  if(samples.some(sample=>(sample.variant??'reference')!==variant)) throw Error('Unexpected fixture variant');
  const ids=['repro.button','repro.canvas','repro.uikit'];
  if(observations.some((row,index)=>row.cycle!==index || row.cycle>cycles ||
      ids.some(id=>typeof row.elements?.[id]!=='boolean'))) throw Error('Invalid XCTest observation sequence');
  const missing=observations.find(row=>ids.some(id=>!row.elements[id]));
  const published=frame=>frame?.dartButton===true && frame.dartCanvas===true &&
    frame.uikitButton===true && frame.uikitCanvas===true && frame.rootPresent===true &&
    frame.truncated===false && frame.keyWindow===true && frame.flutterViewHidden===false;
  const lifecycle=[...xctest.matchAll(/^REPRO_LIFECYCLE (.+)$/gm)].map(match=>JSON.parse(match[1]));
  const interrupted=lifecycle.find(row=>['background','dwell-end'].includes(row.stage) && row.background===false);
  const comparisons=observations.slice(1).map(observation=>{
    const checkpoints=lifecycle.filter(row=>row.cycle===observation.cycle);
    const background=checkpoints.find(row=>row.stage==='background' && row.background===true);
    const request=checkpoints.find(row=>row.stage==='activate-request');
    const foreground=checkpoints.find(row=>row.stage==='foreground' && row.foreground===true);
    const frame=background && request && foreground && background.uptime<=request.uptime &&
      request.uptime<=foreground.uptime && foreground.uptime<=observation.uptime
      ? samples.find(row=>row.stage==='resumed:after-frame' && row.scene===0 &&
          row.uptime>=request.uptime && row.uptime<=observation.uptime)
      : undefined;
    const recovery=variant==='recovery' && frame
      ? samples.find(row=>row.stage==='recovery:done' && row.generation===frame.generation &&
          row.uptime>=request.uptime && row.uptime<=observation.uptime)
      : undefined;
    return {cycle:observation.cycle,frame:frame??null,published:published(frame),...(variant==='recovery'?{recovery:recovery??null}:{})};
  });
  const firstBackground=lifecycle.find(row=>row.cycle===1 && row.stage==='background');
  const routeBaseline=()=>samples.find(row=>row.uptime<=firstBackground?.uptime &&
    published(row) && ((row.stage==='route:after-transition' && row.scene===0) ||
      (row.stage==='inactive:before-frame' && row.scene===1 && row.uptime>=observations[0]?.uptime)));
  const baseline=variant==='route'
    ? routeBaseline()
    : samples.find(row=>row.stage==='initial:after-frame' && row.dartButton && row.dartCanvas);
  const failedCycle=comparisons.find(row=>!row.published || (variant==='recovery' && !row.recovery));
  let firstEvidenceFailure=null;
  if (!baseline) {
    firstEvidenceFailure=variant==='route'?'Missing published route baseline before first background transition':
      'Missing initial Flutter baseline';
  } else if (failedCycle) {
    firstEvidenceFailure=`Incomplete publication or recovery evidence in cycle ${failedCycle.cycle}`;
  } else if (observations.length!==cycles+1) {
    firstEvidenceFailure='Missing XCTest cycle observations';
  }
  return {observations,samples,lifecycle,comparisons,baseline:baseline??null,firstMissing:missing??null,
    firstEvidenceFailure,interruptedCycle:interrupted?.cycle??null,
    completedCycles:comparisons.filter(row=>row.frame).length,
    complete:!missing && !interrupted && !firstEvidenceFailure};
}

export function compareVariants(runs) {
  return {status:runs.every(run=>run.status==='PASS')?'PASS':'INCOMPLETE',runs};
}

function main(args) {
  if(args.length===1 && args[0]==='--help') { console.log(usage); return; }
  const {variants:selected,...config}=options(args);
  if(!selected) {
    const report=runVariant({...config,variant:'reference'});
    if(!['PASS','NOT_RUN'].includes(report.status)) process.exitCode=1;
    return;
  }
  const output=mkdtempSync(join(tmpdir(),'drawbuddy-accessibility-comparison-'));
  const runs=selected.map(variant=>{
    const report=runVariant({...config,variant});
    return {variant,status:report.status,evidence:report.evidence,
      completedCycles:report.comparison?.completedCycles??0,
      firstMissing:report.comparison?.firstMissing??null,
      firstEvidenceFailure:report.comparison?.firstEvidenceFailure??null};
  });
  const report=compareVariants(runs);
  writeFileSync(join(output,'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log(output);
  if(runs.some(run=>!['PASS','NOT_RUN'].includes(run.status))) process.exitCode=1;
}

function runVariant(config) {
  const output=mkdtempSync(join(tmpdir(),'drawbuddy-accessibility-evidence-'));
  console.log(output);
  let temp, installed=false, identity, stage='preflight';
  const report={config,evidence:output,status:'BLOCKED_ENVIRONMENT'};
  const run=(label,exe,argv,{cwd,allowFailure=false,env=process.env}={})=>{
    const result=spawnSync(exe,argv,{cwd,env,encoding:'utf8',timeout:900000,maxBuffer:48*1024*1024});
    writeFileSync(join(output,label+'.log'),(result.stdout??'')+(result.stderr??'')+(result.error??''));
    if(result.status!==0&&!allowFailure) throw Error(label+' failed; see '+label+'.log');
    return result;
  };
  try {
    const flutter=JSON.parse(run('flutter','flutter',['--version','--machine']).stdout);
    if(flutter.frameworkVersion!=='3.47.9'||flutter.dartSdkVersion?.split(' ')[0]!=='3.13.7') throw Error('Expected Flutter 3.47.9 / Dart 3.13.7');
    if(!/^Xcode 27\.2\b/m.test(run('xcode','xcodebuild',['-version']).stdout)) throw Error('Expected Xcode 27.2');
    const {devices}=JSON.parse(run('booted','xcrun',['simctl','list','devices','booted','--json']).stdout);
    if(!Object.entries(devices).some(([runtime,items])=>runtime.includes('iOS-27-2') &&
      items.some(device=>device.udid.toLowerCase()===config.device.toLowerCase() && device.isAvailable && device.state==='Booted'))) {
      throw Error('Expected the requested booted iOS 27.2 simulator');
    }
    let ruby='ruby', rubyEnv=process.env;
    const gemCheck=['-rxcodeproj','-e','puts Xcodeproj::VERSION'];
    if(run('ruby','ruby',gemCheck,{allowFailure:true}).status!==0) {
      const pod=run('pod-path','which',['pod']).stdout.trim();
      const gemHome=readFileSync(pod,'utf8').match(/GEM_HOME="([^"]+)"/)?.[1];
      if(!gemHome) throw Error('Cannot load the installed CocoaPods xcodeproj gem');
      ruby='/opt/homebrew/opt/ruby/bin/ruby';
      rubyEnv={...process.env,GEM_HOME:gemHome};
      run('cocoapods-ruby',ruby,gemCheck,{env:rubyEnv});
    }
    if(config.preflight) { report.status='NOT_RUN'; return report; }

    report.fixtureSources=Object.fromEntries(['main.dart','AppDelegate.swift','NativeAcceptanceUITests.swift','run.mjs']
      .map(name=>[name,createHash('sha256').update(readFileSync(join(here,name))).digest('hex')]));
    stage='configure';
    identity='app.drawbuddy.acceptance.r'+randomBytes(6).toString('hex');
    report.identity=identity;
    temp=mkdtempSync(join(tmpdir(),'drawbuddy-accessibility-app-'));
    const app=join(temp,'fixture');
    run('create','flutter',['create','--no-pub','--platforms=ios','--org','app.drawbuddy.repro',
      '--project-name','accessibility_fixture',app]);
    const project=join(app,'ios/Runner.xcodeproj');
    const settings=join(project,'project.pbxproj');
    const original=readFileSync(settings,'utf8');
    const changed=original.replace(/PRODUCT_BUNDLE_IDENTIFIER = app\.drawbuddy\.repro\.[A-Za-z0-9]+(?=[.;])/g,
      'PRODUCT_BUNDLE_IDENTIFIER = '+identity);
    if(changed===original) throw Error('Cannot isolate fixture bundle identifier');
    writeFileSync(settings,changed);
    copyFileSync(join(here,'main.dart'),join(app,'lib/main.dart'));
    copyFileSync(join(here,'AppDelegate.swift'),join(app,'ios/Runner/AppDelegate.swift'));
    const driver=readFileSync(join(here,'NativeAcceptanceUITests.swift'),'utf8')
      .replaceAll('__REPRO_CYCLES__',String(config.cycles)).replaceAll('__REPRO_DWELL__',String(config.firstDwell))
      .replaceAll('__REPRO_VARIANT__',config.variant);
    const support=join(temp,'support');
    mkdirSync(support);
    writeFileSync(join(support,'NativeAcceptanceUITests.swift'),driver);
    copyFileSync(join(here,'../../app/tool/native_drivers/ios/configure_ui_test.rb'),join(support,'configure_ui_test.rb'));
    run('dependencies','flutter',['pub','get','--offline'],{cwd:app});
    run('flutter-config','flutter',['build','ios','--simulator','--debug','--config-only','--no-pub','--dart-define=REPRO_VARIANT='+config.variant],{cwd:app});
    run('target',ruby,[join(support,'configure_ui_test.rb'),project,identity],{env:rubyEnv});
    stage='xctest';
    installed=true;
    const result=run('xctest','xcrun',['xcodebuild','-workspace','ios/Runner.xcworkspace','-scheme','Runner',
      '-destination','id='+config.device,'-parallel-testing-enabled','NO','-derivedDataPath',join(temp,'build'),
      '-only-testing:NativeAcceptanceUITests/NativeAcceptanceUITests/testAccessibilityAcrossLifecycle',
      '-resultBundlePath',join(output,'AccessibilityRepro.xcresult'),'test'],{cwd:app,allowFailure:true});
    report.xctestExit=result.status;
    report.binaries={};
    for(const name of ['Runner','Frameworks/App.framework/App']) {
      try {
        report.binaries[name]=createHash('sha256').update(readFileSync(
          join(temp,'build/Build/Products/Debug-iphonesimulator/Runner.app',name))).digest('hex');
      } catch(error) { if(error.code!=='ENOENT') throw error; }
    }
    const container=run('container','xcrun',['simctl','get_app_container',config.device,identity,'data'],{allowFailure:true});
    let probe='';
    if(container.status===0 && container.stdout.trim().startsWith('/')) {
      try { probe=readFileSync(join(container.stdout.trim(),'Library/Application Support/accessibility-repro.ndjson'),'utf8'); }
      catch(error) { report.probeError=error.code??error.message; }
    }
    writeFileSync(join(output,'probe.ndjson'),probe);
    report.comparison=summarize((result.stdout??'')+(result.stderr??''),probe,identity,config.cycles,config.variant);
    report.firstFailure=(result.stdout+'\n'+result.stderr).split('\n').find(line=>/error:|failed -/.test(line))??null;
    report.status=result.status===0 && report.comparison.complete?'PASS':
      report.comparison.observations.length?'FAIL':'BLOCKED_ENVIRONMENT';
  } catch(error) {
    report.stage=stage;
    report.error=error.message;
  } finally {
    if(installed) run('cleanup','xcrun',['simctl','uninstall',config.device,identity],{allowFailure:true});
    if(temp) rmSync(temp,{recursive:true,force:true});
    writeFileSync(join(output,'report.json'),JSON.stringify(report,null,2)+'\n');
  }
  return report;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try { main(process.argv.slice(2)); }
  catch(error) { console.error(error.message); process.exitCode=1; }
}
