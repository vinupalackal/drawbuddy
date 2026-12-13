import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';

const appFiles=['Runner','Frameworks/App.framework/App'];
const runnerBundle='NativeAcceptanceUITests-Runner.app';
const testFiles=['NativeAcceptanceUITests-Runner',
  'PlugIns/NativeAcceptanceUITests.xctest/NativeAcceptanceUITests'];
const products='build/native-acceptance-xcode/Build/Products/Debug-iphonesimulator';
const projectStore=path=>join(path,'Library/Application Support/draw-buddy-projects');
const hash=async path=>createHash('sha256').update(await readFile(path)).digest('hex');

export async function repeatN15({app,device,identity,command,writeLog,runCase,readProject,
    digest=hash,list=readdir}) {
  assert.match(identity,/^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$/);
  const runs=[];
  const root=join(app,products);
  const appBundle=join(root,'Runner.app');
  const hashes=async (dir,files=appFiles)=>Object.fromEntries(await Promise.all(files.map(async file=>
    [file,await digest(join(dir,file))])));
  const inventory=async()=>({
    app:await hashes(appBundle),
    xctest:await hashes(join(root,runnerBundle),testFiles),
  });
  const sim=async (label,args)=>{
    const result=await command('xcrun',['simctl',...args],{cwd:app});
    await writeLog(label,result.stdout+'\n'+result.stderr);
    if (result.code!==0) throw Error(label+' failed');
    return result.stdout.trim();
  };
  const runnerID=identity+'.uitests.xctrunner';
  const owned=[runnerID,identity];
  const installed=async label=>{
    const input=await sim(label,['listapps',device]);
    const parsed=await command('plutil',['-convert','json','-o','-','--','-'],{cwd:app,input});
    if (parsed.code!==0) throw Error(label+' inventory could not be decoded');
    const apps=JSON.parse(parsed.stdout);
    assert(apps && typeof apps==='object' && !Array.isArray(apps),'Invalid simulator application inventory');
    return new Set(Object.keys(apps));
  };
  async function cleanup(prefix) {
    const current=await installed(prefix+'-cleanup-listapps');
    const errors=[];
    for (const id of owned.filter(id=>current.has(id))) {
      try {
        await sim(prefix+(id===identity?'-uninstall':'-uninstall-runner'),['uninstall',device,id]);
      } catch (error) { errors.push(error.message); }
    }
    const remaining=await installed(prefix+'-cleanup-after');
    if (owned.some(id=>remaining.has(id))) errors.push('Owned app or XCTest runner still installed');
    if (errors.length) throw Error(errors.join('; '));
  }
  let expected,buildExecution;
  const containers=new Set(),projects=new Set();
  try {
    const build=await runCase(0,{buildOnly:true});
    buildExecution=build.buildExecution;
    if (build.status!=='PASS') return {...build,repeatability:{runs}};
    expected=await inventory();
    for (let cycle=1;cycle<=3;cycle++) {
      const row={cycle,status:'BLOCKED_ENVIRONMENT'};
      runs.push(row);
      const prefix='repeat-'+cycle;
      assert.deepEqual(await inventory(),expected,'Build or XCTest binary changed before execution');
      const current=await installed(prefix+'-listapps');
      assert(!owned.some(id=>current.has(id)),'Prior isolated application or XCTest runner still installed');
      let failure;
      try {
        await sim(prefix+'-install',['install',device,appBundle]);
        const container=await sim(prefix+'-data',['get_app_container',device,identity,'data']);
        const bundle=await sim(prefix+'-app',['get_app_container',device,identity,'app']);
        assert(container.startsWith('/') && bundle.startsWith('/'),'Invalid isolated installation paths');
        assert(!containers.has(container),'Isolated app data container was reused');
        containers.add(container);
        row.container=container;
        const entries=await list(projectStore(container)).catch(error=>{
          if(error.code==='ENOENT') return [];
          throw error;
        });
        assert.equal(entries.length,0,'Isolated project directory is not empty before execution');
        row.initialStore=entries;
        row.emptyProjectStore=true;
        row.before=await inventory();
        assert.deepEqual(row.before,expected,'Build or XCTest binary changed before test-without-building');
        row.installedAppBefore=await hashes(bundle);
        assert.deepEqual(row.installedAppBefore,expected.app,'Installed application disagrees with built binaries');
        const verdict=await runCase(cycle,{prebuilt:true});
        row.verdict=verdict;
        row.after=await inventory();
        assert.deepEqual(row.after,expected,'Build or XCTest binary changed during execution');
        const activeBundle=await sim(prefix+'-app-after',['get_app_container',device,identity,'app']);
        assert(activeBundle.startsWith('/'),'Invalid executed app path');
        row.installedAppAfter=await hashes(activeBundle);
        assert.deepEqual(row.installedAppAfter,expected.app,'Executed application binary changed');
        const activeRunner=await sim(prefix+'-runner-after',['get_app_container',device,runnerID,'app']);
        assert(activeRunner.startsWith('/'),'Invalid executed XCTest runner path');
        row.installedXCTest=await hashes(activeRunner,testFiles);
        assert.deepEqual(row.installedXCTest,expected.xctest,'Executed XCTest binary changed');
        const activeContainer=await sim(prefix+'-data-after',['get_app_container',device,identity,'data']);
        assert(activeContainer.startsWith('/'),'Invalid executed data container path');
        row.executedContainer=activeContainer;
        // Xcode can reinstall the target at test launch. Check the store used by
        // the native readback and fence off both paths from later executions.
        if (activeContainer!==container) {
          assert(!containers.has(activeContainer),'Executed data container was reused');
          containers.add(activeContainer);
        }
        if (verdict.status==='PASS') {
          const {project,container:readbackContainer}=await readProject(cycle);
          row.readbackContainer=readbackContainer;
          assert(activeContainer===readbackContainer,'Final readback used a different data container');
          assert.match(project,/^[a-f0-9]{32}$/);
          assert(!projects.has(project),'Synthetic project was reused');
          row.finalStore=await list(projectStore(activeContainer));
          const stored=row.finalStore.filter(name=>name!=='.projects.lock');
          assert(stored.length===1 && stored[0]===project+'.project',
            'Executed store must contain exactly the test project');
          projects.add(project);
          row.project=project;
        }
      } catch (error) {
        row.failure=error.message;
        failure=error;
      } finally {
        try {
          await cleanup(prefix);
          row.cleanup={status:'PASS'};
        } catch (error) {
          row.cleanup={status:'FAIL',reason:error.message};
          failure??=error;
        }
      }
      if (failure) {
        if (row.verdict) row.status='FAIL';
        throw failure;
      }
      row.status=row.verdict.status;
      if (row.verdict.timedOut) break;
    }
  } catch(error) {
    return {status:'FAIL',reason:error.message,repeatability:{buildExecution,expected,runs}};
  }
  return {status:runs.length===3 && runs.every(row=>row.status==='PASS')?'PASS':'FAIL',
    repeatability:{buildExecution,expected,runs}};
}
