/* Owner-run product acceptance. Does not run benchmark workloads. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { acceptanceFailed, acceptanceStage, errorDetails, recordUnrun, withDeadline, scenarioPlan, isSessionFailure, assertRestored } from './acceptance_diagnostics.mjs';
import { keyboardFocus, verifyThemeRadioGroup } from './keyboard_acceptance.mjs';
import { semanticInventory, settledButton } from './browser_semantics.mjs';
import { backupChecksum, identifyRecovery, injectRecoveryFault } from './recovery_acceptance.mjs';
import { digest, webRelease } from './release_inventory.mjs';
import { chrome, safari, verifyBrowser } from '../../benchmarks/react-canvas/capture.mjs';

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const web = process.env.DRAW_BUDDY_WEB_DIR
  ? resolve(process.env.DRAW_BUDDY_WEB_DIR) : join(app,'build/web');
const args = process.argv.slice(2);
const names=['startup-theme','draw-save','tools-history-layers','save-failure-retry','image-exports',
  'reload-reopens','competing-tab','project-management','editable-backup-import','predecessor-recovery','responsive'];
const offlineNames=['offline-pwa','safe-update'];
const allNames=[...names,...offlineNames,'keyboard','quota-recovery'];
const options=new Map();
for (let i=0;i<args.length;i++) {
  const option=args[i];
  assert(['--startup-only','--browser','--through','--scenario'].includes(option) && !options.has(option),
    'Usage: [--browser chrome|safari|all] [--startup-only | --through TEST | --scenario TEST]');
  const value=option==='--startup-only' ? true : args[++i];
  assert(value,`Missing value for ${option}`);
  options.set(option,value);
}
const selected=options.get('--browser') ?? 'all';
const startupOnly=options.has('--startup-only');
const through=options.get('--through');
assert(['all','chrome','safari'].includes(selected),'Use --browser chrome, safari, or all');
const scenario=options.get('--scenario');
assert([startupOnly,Boolean(through),Boolean(scenario)].filter(Boolean).length<=1,
  'Choose one of --startup-only, --through or --scenario');
if (scenario) assert(allNames.slice(5).includes(scenario),'Unsupported focused scenario');
const plan=scenario?[scenario]:scenarioPlan(names,startupOnly?'startup-theme':through);

const output=join(app,'results',`acceptance-${new Date().toISOString().replaceAll(/[^0-9]/g,'')}`);
await mkdir(dirname(output),{recursive:true});
await mkdir(output);
const report={mode:startupOnly?'startup-only':through||scenario?'focused':'full',through,scenario,stages:[],browsers:{}};
const stage=(name,work)=>acceptanceStage(report.stages,name,work);
let files, release;
let blockNetwork=false, blockedRequests=0, updateWorker, workerSource, assetInventory;
const candidateAsset='acceptance-update.txt';
const candidateBody='Draw Buddy synthetic update asset';
function testUpdate(incompatible=false, interrupted=false) {
  const inventory={...assetInventory,files:{...assetInventory.files,[candidateAsset]:digest(candidateBody)}};
  inventory.release=digest(JSON.stringify(inventory.files));
  if (incompatible) inventory.projectSchema++;
  if (interrupted) inventory.files[candidateAsset]=digest('expected but absent bytes');
  if (interrupted) inventory.release=digest(JSON.stringify(inventory.files));
  updateWorker=workerSource.replace(/^const inventory=.*$/m,`const inventory=${JSON.stringify(inventory)};`);
  return inventory.release;
}
const requiredAssets=['flutter_bootstrap.js','main.dart.js','project_store.js','image_export.js',
  'canvaskit/canvaskit.js','canvaskit/canvaskit.wasm','canvaskit/chromium/canvaskit.js',
  'canvaskit/chromium/canvaskit.wasm','assets/fonts/fallback/Roboto-Regular.ttf','assets/fonts/MaterialIcons-Regular.otf','assets/FontManifest.json'];
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.wasm':'application/wasm','.bin':'application/octet-stream','.ttf':'font/ttf','.otf':'font/otf'};
const server=createServer(async (req,res) => {
  try {
    if (blockNetwork) { blockedRequests++; res.writeHead(503,{'Cache-Control':'no-store'}).end(); return; }
    if (req.method !== 'GET') { res.writeHead(405).end(); return; }
    const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).slice(1) || 'index.html';
    if (updateWorker && path==='draw-buddy-worker.js') {
      res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'}).end(updateWorker);
      return;
    }
    if (updateWorker && path===candidateAsset) {
      res.writeHead(200,{'Content-Type':'text/plain','Cache-Control':'no-store'}).end(candidateBody);
      return;
    }
    const target=resolve(web,path);
    if (!target.startsWith(web+sep) || !Object.hasOwn(files,path)) { res.writeHead(404).end(); return; }
    const bytes=await readFile(target);
    if (digest(bytes)!==files[path]) { res.writeHead(409).end('Release changed during run'); return; }
    res.writeHead(200,{'Content-Type':mime[extname(path)]??'application/octet-stream','Cache-Control':'no-store','X-Draw-Buddy-Release':release});
    res.end(bytes);
  } catch { res.writeHead(500).end(); }
});

async function poll(action,label,timeout=18000) {
  const until=Date.now()+timeout;
  while (Date.now()<until) {
    const value=await action();
    if (value) return value;
    await delay(150);
  }
  throw Error(`Timed out: ${label}`);
}

async function find(driver,label,{partial=false}={}) {
  return (await driver.evaluate(semanticInventory,{label,partial})).target;
}

async function visible(driver,label,partial=false,projectRow=false,revision) {
  let last;
  try {
    return await poll(async ()=>{
      last=await driver.evaluate(semanticInventory,{label,partial,projectRow,revision});
      return last.target;
    },`visible semantics: ${label}`);
  } catch (error) {
    if (last) driver.trace?.({type:'last-semantic-inventory',label,...last});
    throw error;
  }
}

async function click(driver,label,partial=false,projectRow=false,revision) {
  driver.trace?.({type:'semantic-action-start',label});
  let point;
  if (['Back','Export image','Export editable backup'].includes(label)) {
    let last, previous;
    try {
      point=await poll(async ()=>{
        last=await driver.evaluate(semanticInventory,{label,button:true});
        const stable=settledButton(previous,last.target,last.viewport);
        previous=last.target;
        return stable;
      },`stable button: ${label}`);
    } catch (error) {
      if (last) driver.trace?.({type:'last-semantic-inventory',label,...last});
      throw error;
    }
  } else {
    point=await visible(driver,label,partial,projectRow,revision);
  }
  driver.trace?.({type:'semantic-pointer',label,x:point.x,y:point.y,target:point});
  await driver.click(point.x,point.y);
  driver.trace?.({type:'semantic-action-complete',label});
}

async function prepare(driver,url,{step=(_name,work)=>work(), browser, reload=false}={}) {
  await step(reload?'document-reload':'page-navigation',()=>reload?driver.reload():driver.navigate(url));
  await step('flutter-bootstrap',()=>poll(()=>driver.evaluate(()=>{
    if (document.querySelector('flutter-view, flt-glass-pane') &&
        typeof window.drawBuddyProjects==='function') {
      return {userAgent:navigator.userAgent,url:location.href};
    }
    return null;
  }), 'Flutter view and project adapter'));
  await step('application-readiness',async ()=>{
    const page=await driver.evaluate(()=>({userAgent:navigator.userAgent,url:location.href}));
    assert.equal(page.url,url,'Unexpected application URL');
    driver.identity.userAgent=page.userAgent;
    if (browser) verifyBrowser(browser,driver.identity);
    const actual=await driver.evaluate(async ()=> (await fetch('./index.html')).headers.get('X-Draw-Buddy-Release'));
    assert.equal(actual,release);
  });
  await step('initial-semantic-interaction',async ()=>{
    await poll(async ()=>{
      if (await find(driver,'My Projects',{partial:true})) return true;
      await driver.evaluate(()=>{
        const roots=[document];
        for (const root of roots) {
          const element=root.querySelector('flt-semantics-placeholder');
          if (element) {
            // Flutter deliberately places this accessibility activation target offscreen.
            element.click();
            return;
          }
          for (const child of root.querySelectorAll('*')) if (child.shadowRoot) roots.push(child.shadowRoot);
        }
      });
      return false;
    },'Flutter semantics and home');
    await visible(driver,'Free Drawing Studio',true);
  });
}

async function read(driver,op,id) {
  const result=await driver.evaluate(async data=>JSON.parse(await window.drawBuddyProjects(JSON.stringify(data))),{op,id});
  assert.equal(result.status,'ok',result.message);
  return result.value;
}
const decoded=row=>JSON.parse(JSON.parse(row.text).project);
const countInk=doc=>doc.layers.reduce((n,layer)=>n+layer.strokes.length,0);

async function interceptBlob(driver) {
  await driver.evaluate(()=>{
    const create=URL.createObjectURL.bind(URL);
    window.drawBuddyEvidenceBlobs=[];
    URL.createObjectURL=blob=>{
      if (blob instanceof Blob && ['application/json','image/png','image/jpeg'].includes(blob.type)) {
        window.drawBuddyEvidenceBlobs.push(blob);
      }
      return create(blob);
    };
  });
}

async function lastBlob(driver,type,sample) {
  return poll(()=>driver.evaluate(async ({type,sample})=>{
    const blob=window.drawBuddyEvidenceBlobs?.findLast(item=>item.type===type);
    if (!blob) return null;
    const bytes=new Uint8Array(await blob.arrayBuffer());
    let binary='';
    for (let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    const bitmap=type.startsWith('image/')?await createImageBitmap(blob):null;
    const dimensions=bitmap?[bitmap.width,bitmap.height]:null;
    let corner=null, ink=null;
    if (bitmap) {
      const probe=document.createElement('canvas');
      probe.width=probe.height=1;
      const ctx=probe.getContext('2d');
      ctx.drawImage(bitmap,0,0,1,1,0,0,1,1);
      corner=Array.from(ctx.getImageData(0,0,1,1).data);
      if (sample) {
        const [x,y]=sample;
        ctx.clearRect(0,0,1,1);
        ctx.drawImage(bitmap,x,y,1,1,0,0,1,1);
        ink=Array.from(ctx.getImageData(0,0,1,1).data);
      }
      bitmap.close();
    }
    return {bytes:btoa(binary),dimensions,corner,ink};
  },{type,sample}),`captured download ${type}`);
}

async function supplyFile(driver,text) {
  // Supply a synthetic fixture to the real app input; the OS chooser is checked manually.
  await driver.evaluate(text=>{
    const original=HTMLInputElement.prototype.click;
    HTMLInputElement.prototype.click=function() {
      HTMLInputElement.prototype.click=original;
      const transfer=new DataTransfer();
      transfer.items.add(new File([text],'fixture.drawbuddy',{type:'application/json'}));
      this.files=transfer.files;
      this.dispatchEvent(new Event('change'));
    };
  },text);
  await click(driver,'Import backup',true);
}

const requested=selected==='all'?['chrome','safari']:[selected];
const suite=async (browser,url)=>{
  const folder=join(output,browser);
  await mkdir(folder);
  const evidence=report.browsers[browser]={tests:[],stages:[],diagnostics:[],identity:{}};
  const step=(name,work)=>acceptanceStage(evidence.stages,name,work);
  let driver;
  let id, saved, backupText, latestName='Untitled';
  let originalTab;
  let activeTest;
  async function test(name,work,{isolated=false}={}) {
    if (!plan.includes(name)) return;
    activeTest=name;
    try {
      const detail=await work();
      await writeFile(join(folder,`${name}.png`),await driver.screenshot());
      return evidence.tests.push({name,status:'PASS',detail});
    } catch(error) {
      evidence.tests.push({name,status:'FAIL',error:errorDetails(error)});
      try { if (driver) await writeFile(join(folder,`${name}-failure.png`),await driver.screenshot()); } catch (captureError) { evidence.screenshotError=errorDetails(captureError); }
      if (!isolated || isSessionFailure(error)) throw error;
      return false;
    }
  }
  try {
    try {
      driver=await (browser==='chrome'?chrome:safari)({
        stage:step, diagnostics:evidence.diagnostics, identity:evidence.identity,
      });
      const evaluate=driver.evaluate;
      driver.evaluate=(fn,arg)=>withDeadline(()=>evaluate(fn,arg),40000,'browser evaluation');
      driver.trace=event=>evidence.diagnostics.push({...event,at:new Date().toISOString(),test:activeTest});
      await prepare(driver,url,{step,browser});
    } catch (error) {
      evidence.failureScope=isSessionFailure(error)?'browser-session':'critical-startup';
      throw error;
    }
    const themePassed=await test(names[0],async ()=>{
      async function capture(name) {
        const inventory=await driver.evaluate(semanticInventory);
        await writeFile(join(folder,`theme-${name}.json`),JSON.stringify({
          ...inventory,currentUrl:driver.currentUrl(),browser:evidence.identity,
        },null,2)+'\n');
        await writeFile(join(folder,`theme-${name}.png`),await driver.screenshot());
      }
      await step('theme-switching',async ()=>{
        await click(driver,'Settings');
        await visible(driver,'System theme');
        await capture('before-selection');
        await click(driver,'Dark theme');
        await visible(driver,'Current appearance: dark');
        await capture('dark-selected');
        await click(driver,'Light theme');
        await visible(driver,'Current appearance: light');
        await capture('light-selected');
        const systemAppearance=await driver.evaluate(()=>matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
        await click(driver,'System theme');
        await visible(driver,`Current appearance: ${systemAppearance}`);
        await click(driver,'Back');
        await visible(driver,'Free Drawing Studio',true);
      });
      return true;
    },{isolated:true});
    if (plan.length===1 && plan[0]===names[0]) {
      recordUnrun(evidence.tests,names,'Outside selected scope.');
      return;
    }
    if (themePassed===false) {
      activeTest=undefined;
      await step('reestablish-home-after-theme-failure',()=>prepare(driver,url,{browser}));
    }
    const project=async ()=>(await read(driver,'read',id));
    const nextRevision=async current=>poll(async ()=>{
      const row=await project();
      return row.revision>current?row:null;
    },`committed revision after ${current}`);
    const draw=async ()=>{
      const area=await visible(driver,'Drawing canvas',true);
      await driver.drag(area.x-15,area.y-10,area.x+20,area.y+15);
    };
    const exportImages=async (sample)=>{
      await interceptBlob(driver);
      const evidence={};
      for (const [format,type,signature] of [['PNG','image/png','89504e470d0a1a0a'],['JPEG','image/jpeg','ffd8ff']]) {
        await click(driver,'Export image',true);
        await click(driver,`Export ${format}`);
        await click(driver,'Download image');
        const result=await lastBlob(driver,type,sample);
        const bytes=Buffer.from(result.bytes,'base64');
        assert(bytes.toString('hex',0,signature.length/2).startsWith(signature));
        assert.deepEqual(result.dimensions,[decoded(saved).width,decoded(saved).height]);
        assert.equal(result.corner[3],format==='PNG'?0:255);
        if (format==='JPEG') assert(result.corner.slice(0,3).every(channel=>channel>=250));
        if (sample) {
          assert(result.ink[3]>240 && result.ink.slice(0,3).every(channel=>channel<128),
            `Expected dark opaque ink at ${sample}: ${result.ink}`);
        }
        await writeFile(join(folder,`export.${format.toLowerCase()}`),bytes);
        evidence[format]={sha256:digest(bytes),dimensions:result.dimensions,corner:result.corner,ink:result.ink};
      }
      return evidence;
    };
    if (scenario==='quota-recovery') {
      await test('quota-recovery',async ()=>{
        await click(driver,'Free Drawing Studio',true);
        await visible(driver,'Drawing canvas');
        const rows=await read(driver,'list');
        assert.equal(rows.length,1,'Quota fixture needs isolated storage');
        id=rows[0].id;
        await draw();
        const committed=await nextRevision(0);
        await visible(driver,'· Saved',true);
        // Fault injection at the app's store boundary. This does not fill browser storage.
        await driver.evaluate(()=>{
          const adapter=window.drawBuddyProjects;
          window.restoreQuotaAcceptanceAdapter=()=>{window.drawBuddyProjects=adapter;};
          window.drawBuddyProjects=text=>JSON.parse(text).op==='save'
            ? Promise.resolve(JSON.stringify({status:'storageFailure',message:'Storage is full. Export a backup before closing.'}))
            : adapter(text);
        });
        await draw();
        await visible(driver,'Storage is full',true);
        assertRestored(committed,await project());
        await interceptBlob(driver);
        await click(driver,'Export editable backup');
        const backup=await lastBlob(driver,'application/json');
        const payload=JSON.parse(JSON.parse(Buffer.from(backup.bytes,'base64').toString()).project);
        assert.equal(payload.id,id);
        assert.equal(payload.revision,committed.revision);
        assert.equal(countInk(payload),countInk(decoded(committed))+1);
        await driver.evaluate(()=>window.restoreQuotaAcceptanceAdapter());
        await click(driver,'Retry save');
        const retried=await nextRevision(committed.revision);
        assert.equal(retried.revision,committed.revision+1);
        assert.deepEqual(decoded(retried).layers,payload.layers);
        await visible(driver,'· Saved',true);
        return {injected:true,previousRevision:committed.revision,committedRevision:retried.revision};
      });
      recordUnrun(evidence.tests,allNames,'Outside selected scope.');
      return;
    }
    if (scenario==='keyboard') {
      await test('keyboard',async ()=>{
        const focused=()=>driver.evaluate(keyboardFocus);
        const interactions=[];
        const traversal=[];
        async function press(key) {
          const event={key,before:await focused()};
          traversal.push(event);
          try {
            await driver.key(key);
            await driver.evaluate(()=>new Promise(resolve=>
              requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
          } finally {
            try { event.after=await focused(); } catch {}
            driver.trace?.({type:'keyboard-key',...event});
          }
        }
        async function reach(label,{maxTabs=44}={}) {
          for (let count=0;count<=maxTabs;count++) {
            const target=await focused();
            if (target.name===label) return target;
            if (count<maxTabs) await press('Tab');
          }
          throw Error(`Keyboard focus did not reach ${label}`);
        }
        const waitFocus=label=>poll(async ()=>{
          const target=await focused();
          return target.name===label?target:null;
        },`keyboard focus: ${label}`);
        async function activate(label) {
          interactions.push({label,...await reach(label)});
          await press('Enter');
        }
        const themeChoices=[];
        const systemAppearance=await driver.evaluate(()=>matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
        async function verifyChoice(label) {
          const appearance=label==='System theme'?systemAppearance:label.split(' ')[0].toLowerCase();
          let observed;
          const radios=await poll(async ()=>{
            const {controls}=await driver.evaluate(semanticInventory);
            const group=controls.filter(control=>control.role==='radio' && !control.rejection &&
              ['System theme','Light theme','Dark theme'].includes(control.name));
            observed=group.map(({name,role,checked})=>({name,role,checked}));
            return group.length===3 && group.every(control=>control.checked===(control.name===label?'true':'false'))
              ?group.map(({name,role,checked})=>({name,role,checked})):null;
          },`checked radio: ${label}`).catch(error=>{
            driver.trace?.({type:'theme-radio-state',expected:label,observed});
            throw error;
          });
          driver.trace?.({type:'theme-radio-state',expected:label,observed:radios});
          await visible(driver,`Current appearance: ${appearance}`);
          themeChoices.push({label,appearance,radios});
        }
        await activate('Settings');
        const groupExit=await verifyThemeRadioGroup({press,reach,waitFocus,readFocus:focused,verifyChoice});
        await activate('Back');
        await visible(driver,'Free Drawing Studio');
        await poll(async ()=>!await find(driver,`Current appearance: ${systemAppearance}`),'Settings route exited');
        const settingsFocus=await waitFocus('Settings');
        await activate('Free Drawing Studio');
        await visible(driver,'Drawing canvas');
        await activate('Eraser');
        await activate('Brush');
        await activate('Layers');
        await visible(driver,'Add layer');
        await press('Escape');
        await poll(async ()=>!await find(driver,'Add layer'),'Escape dismisses Layers');
        const restoredFocus=await poll(async ()=>{
          const target=await focused();
          return target.name==='Layers'?target:null;
        },'focus returns to Layers');
        await activate('Back');
        await visible(driver,'Free Drawing Studio');
        await activate('My Projects');
        await visible(driver,'Recent projects');
        await activate('Manage Untitled');
        await activate('Rename');
        await visible(driver,'Project name',true);
        await press('Escape');
        await poll(async ()=>!await find(driver,'Project name',{partial:true}),'Rename dialog exited');
        await visible(driver,'Recent projects');
        return {interactions,themeChoices,groupExit,settingsFocus,restoredFocus,traversal};
      });
      recordUnrun(evidence.tests,allNames,'Outside selected scope.');
      return;
    }
    if (offlineNames.includes(scenario)) {
      const pwaStatus=()=>driver.evaluate(()=>({
        state:document.querySelector('#offline-status')?.dataset.state,
        release:document.querySelector('#offline-status')?.dataset.release,
        controlled:Boolean(navigator.serviceWorker.controller),
      }));
      const provision=async ()=>{
        await poll(()=>driver.evaluate(async ()=>{
          const registration=await navigator.serviceWorker.getRegistration();
          return registration?.active?.state==='activated';
        }),'worker activation',60000);
        await prepare(driver,url,{step,browser,reload:true});
        return poll(async ()=>{
          const status=await pwaStatus();
          return status.controlled && status.state==='offline-ready'?status:null;
        },'verified offline readiness');
      };
      const createDrawing=async ()=>{
        await click(driver,'Free Drawing Studio',true);
        await visible(driver,'Drawing canvas');
        const rows=await read(driver,'list');
        assert.equal(rows.length,1);
        id=rows[0].id;
        await draw();
        saved=await nextRevision(0);
        assert.equal(countInk(decoded(saved)),1);
        await visible(driver,'· Saved',true);
      };
      async function denyOrigin() {
        blockNetwork=true;
        const previous=blockedRequests;
        const status=await driver.evaluate(async ()=>{
          const response=await fetch('./offline-probe?uncached='+Date.now(),{cache:'no-store'});
          return response.status;
        });
        assert.equal(status,503,'Uncached origin request must fail');
        assert(blockedRequests>previous,'Origin server must see the denial probe');
      }
      await test('offline-pwa',async ()=>{
        const status=await provision();
        await createDrawing();
        const online=saved;
        await click(driver,'Back');
        await visible(driver,'Free Drawing Studio',true);
        await denyOrigin();
        const openOffline=async row=>{
          const controlled=await poll(async ()=>{
            const current=await pwaStatus();
            return current.state==='offline-ready' && current.controlled ? current : null;
          },'verified offline control after reload');
          assert.equal(controlled.release,status.release);
          await click(driver,'My Projects');
          await visible(driver,'Recent projects');
          await click(driver,'Untitled',false,true,row.revision);
          await visible(driver,'Drawing canvas');
          assertRestored(row,await project());
        };
        await prepare(driver,url,{step,browser,reload:true});
        await openOffline(online);
        await visible(driver,'· Saved',true);
        await draw();
        saved=await nextRevision(online.revision);
        assert.equal(countInk(decoded(saved)),countInk(decoded(online))+1);
        await visible(driver,'· Saved',true);
        await click(driver,'Back');
        await visible(driver,'Recent projects');
        await prepare(driver,url,{step,browser,reload:true});
        await openOffline(saved);
        const stroke=decoded(saved).layers[0].strokes.at(-1);
        const sample=stroke.points[Math.floor(stroke.points.length/2)].map(value=>Math.floor(value/1e6));
        const images=await exportImages(sample);
        await interceptBlob(driver);
        await click(driver,'Export editable backup');
        const backup=await lastBlob(driver,'application/json');
        assert.equal(JSON.parse(Buffer.from(backup.bytes,'base64').toString()).project,JSON.parse(saved.text).project);
        await click(driver,'Back');
        await visible(driver,'Recent projects');
        await click(driver,'Back');
        for (const [module,activity] of [
          ['Learn to Draw','Draw a kite'],['Coloring Studio','Color a flower'],
          ['Tracing Studio','Trace three shapes'],['Paper Companion','Kite drawing worksheet'],
        ]) {
          await click(driver,module,true);
          await click(driver,activity,true);
          await visible(driver,`Reference illustration for ${activity}`);
          await click(driver,'Back');
          await visible(driver,activity,true);
          await click(driver,'Back');
          await visible(driver,'Free Drawing Studio',true);
        }
        const external=await driver.evaluate(()=>performance.getEntriesByType('resource').map(entry=>entry.name)
          .filter(name=>/^https?:/.test(name) && new URL(name).origin!==location.origin));
        assert.deepEqual(external,[],'Offline test must use no off-origin resources');
        return {release:status.release,onlineRevision:online.revision,offlineRevision:saved.revision,images,blockedRequests};
      });
      await test('safe-update',async ()=>{
        const original=await provision();
        await createDrawing();
        const before=saved;
        const trigger=expected=>driver.evaluate(async expected=>{
          const registration=await navigator.serviceWorker.getRegistration();
          const terminal=new Promise(resolve=>{
            registration.addEventListener('updatefound',()=>{
              const worker=registration.installing;
              function inspect() {
                if (['installed','redundant'].includes(worker.state)) resolve(worker.state);
              }
              worker.addEventListener('statechange',inspect);
              inspect();
            },{once:true});
          });
          await registration.update();
          return await terminal===expected;
        },expected);
        testUpdate(true);
        assert(await trigger('redundant'),'Incompatible worker must become redundant');
        await poll(async ()=>(await pwaStatus()).state==='update-failed','incompatible candidate rejected');
        assertRestored(before,await project());
        testUpdate(false,true);
        assert(await trigger('redundant'),'Damaged worker must become redundant');
        await poll(async ()=>(await pwaStatus()).state==='update-failed','damaged candidate rejected');
        // Keep the active editor dirty by deliberately failing only its next saves.
        await driver.evaluate(()=>{
          const adapter=window.drawBuddyProjects;
          window.restoreAcceptanceSave=()=>{window.drawBuddyProjects=adapter;};
          window.drawBuddyProjects=text=>JSON.parse(text).op==='save'
            ? Promise.resolve(JSON.stringify({status:'storageFailure',message:'Synthetic save fault'}))
            : adapter(text);
        });
        await draw();
        await visible(driver,'Save failed',true);
        const editorHandle=await driver.tab();
        await prepare(driver,url,{step,browser});
        const otherHandle=await driver.tab(editorHandle);
        const nextRelease=testUpdate();
        assert(await trigger('installed'),'Verified candidate must install');
        await poll(async ()=>(await pwaStatus()).state==='update-deferred','compatible candidate waiting');
        await visible(driver,'Save failed',true);
        assertRestored(before,await project());
        await driver.evaluate(()=>window.restoreAcceptanceSave());
        await click(driver,'Retry save');
        saved=await nextRevision(before.revision);
        assert.equal(countInk(decoded(saved)),countInk(decoded(before))+1);
        await visible(driver,'· Saved',true);
        await click(driver,'Back');
        await visible(driver,'Free Drawing Studio',true);
        await driver.tab(otherHandle);
        await driver.navigate('about:blank');
        await driver.tab(editorHandle);
        assert.equal(await driver.evaluate(async ()=>Boolean((await navigator.serviceWorker.getRegistration())?.waiting)),true,
          'Another open old-release client must still defer activation');
        await driver.navigate('about:blank');
        await poll(async ()=>{
          // A temporary uncontrolled request polls the worker's activation indirectly.
          // Reloading a new client can race the browser's waiting-worker transition.
          await prepare(driver,url,{browser});
          const observed=await pwaStatus();
          if (observed.release===nextRelease && observed.state==='offline-ready') return true;
          await driver.navigate('about:blank');
          return false;
        },'new client controlled by candidate',45000);
        await poll(async ()=>{
          const status=await pwaStatus();
          return status.state==='offline-ready' && status.release===nextRelease;
        },'candidate activation after both old clients leave',30000);
        assertRestored(saved,await project());
        assert(await driver.evaluate(async prefix=>(await caches.keys()).some(name=>name.endsWith(':'+prefix)),original.release),
          'Previous verified cache was removed prematurely');
        await denyOrigin();
        await prepare(driver,url,{step,browser,reload:true});
        assertRestored(saved,await project());
        return {previous:original.release,active:nextRelease,revision:saved.revision,blockedRequests};
      });
      recordUnrun(evidence.tests,allNames,'Outside selected scope.');
      return;
    }
    await test(names[1],async ()=>{
      await click(driver,'Free Drawing Studio',true);
      await visible(driver,'Drawing canvas',true);
      const rows=await read(driver,'list');
      assert.equal(rows.length,1);
      id=rows[0].id;
      await draw();
      saved=await nextRevision(0);
      assert.equal(countInk(decoded(saved)),1);
      await visible(driver,'· Saved',true);
      return {id,revision:saved.revision};
    });
    await test(names[2],async ()=>{
      const ink=countInk(decoded(saved));
      await click(driver,'Undo',true);
      saved=await nextRevision(saved.revision);
      assert.equal(countInk(decoded(saved)),ink-1);
      await click(driver,'Redo',true);
      saved=await nextRevision(saved.revision);
      assert.equal(countInk(decoded(saved)),ink);
      await click(driver,'Layers');
      await click(driver,'Add layer');
      saved=await nextRevision(saved.revision);
      assert.equal(decoded(saved).layers.length,2);
      await click(driver,'Hide Layer 2',true);
      saved=await nextRevision(saved.revision);
      assert.equal(decoded(saved).layers[1].visible,false);
      await click(driver,'Show Layer 2',true);
      saved=await nextRevision(saved.revision);
      // Choose the route's supported dismiss gesture outside the sheet.
      await driver.click(10,15);
      await visible(driver,'Drawing canvas',true);
      await click(driver,'Zoom in',true);
      await click(driver,'Pan left',true);
      await click(driver,'Eraser');
      await draw();
      saved=await nextRevision(saved.revision);
      assert.equal(decoded(saved).layers[1].strokes.at(-1).erase,true);
      await click(driver,'Brush');
      await click(driver,'Charcoal',true);
      await click(driver,'Teal');
      const brushWidth=await visible(driver,'Brush width',true);
      await driver.click(Math.round(brushWidth.x+brushWidth.width*.24),brushWidth.y);
      await draw();
      saved=await nextRevision(saved.revision);
      const stroke=decoded(saved).layers[1].strokes.at(-1);
      assert.equal(stroke.argb,0xff287364);
      assert.notEqual(stroke.width,18000000);
    });
    await test(names[3],async ()=>{
      const before=saved.revision;
      await driver.evaluate(()=>{
        const transact=window.drawBuddyProjects;
        window.drawBuddyRestoreTransport=()=>{window.drawBuddyProjects=transact;};
        window.drawBuddyProjects=text=>JSON.parse(text).op==='save'
          ? Promise.resolve(JSON.stringify({status:'storageFailure',message:'Acceptance test fault'})) : transact(text);
      });
      await draw();
      await visible(driver,'Save failed',true);
      assert.equal((await project()).revision,before);
      await driver.evaluate(()=>window.drawBuddyRestoreTransport());
      await click(driver,'Retry save');
      saved=await nextRevision(before);
      assert.equal(countInk(decoded(saved)),countInk(JSON.parse(JSON.parse(saved.previous).project))+1);
      await visible(driver,'· Saved',true);
    });
    await test(names[4],()=>exportImages());
    const gallery=async ()=>{
      await visible(driver,'Free Drawing Studio',true);
      await click(driver,'My Projects');
      await visible(driver,'Recent projects');
    };
    const openRow=async (name=latestName,revision)=>{
      await click(driver,name,false,true,revision);
      await visible(driver,'Drawing canvas');
    };
    const openSaved=async ()=>{
      await gallery();
      await openRow();
    };
    const backToGallery=async ()=>{
      await click(driver,'Back');
      await visible(driver,'Recent projects');
    };
    const editorBackup=async ()=>{
      await interceptBlob(driver);
      await click(driver,'Export editable backup');
      return JSON.parse(Buffer.from((await lastBlob(driver,'application/json')).bytes,'base64').toString()).project;
    };
    async function writerState() {
      const observation=await driver.evaluate(id=>new Promise((resolve,reject)=>{
        // The project adapter has already opened this database. Inspect only this test fixture.
        const request=indexedDB.open('draw-buddy-projects',1);
        request.onupgradeneeded=()=>request.transaction.abort();
        request.onerror=()=>reject(request.error);
        request.onsuccess=()=>{
          const db=request.result;
          const tx=db.transaction('writers','readonly');
          const row=tx.objectStore('writers').get(id);
          tx.oncomplete=()=>{ db.close(); resolve({writer:row.result??null,observedAt:Date.now()}); };
          tx.onabort=()=>{ db.close(); reject(tx.error); };
        };
      }),id);
      const writer=observation.writer;
      return {
        observedAt:observation.observedAt,
        owner:writer?digest(writer.token):null,
        expiresAt:writer?.until??null,
        active:writer?writer.until>observation.observedAt:false,
      };
    }
    async function captureReload(name,details={}) {
      const inventory=await driver.evaluate(semanticInventory);
      const png=await driver.screenshot();
      await writeFile(join(folder,`reload-${name}.png`),png);
      await writeFile(join(folder,`reload-${name}.json`),JSON.stringify({inventory,...details},null,2)+'\n');
    }
    if (scenario && scenario!=='responsive') {
      await step('focused-project-setup',async ()=>{
        await click(driver,'Free Drawing Studio',true);
        await visible(driver,'Drawing canvas');
        const rows=await read(driver,'list');
        assert.equal(rows.length,1);
        id=rows[0].id;
        await draw();
        saved=await nextRevision(0);
        if (['reload-reopens','editable-backup-import'].includes(scenario)) {
          await click(driver,'Layers');
          await click(driver,'Add layer');
          saved=await nextRevision(saved.revision);
          await driver.click(10,15);
        }
        if (scenario==='predecessor-recovery') {
          await draw();
          saved=await nextRevision(saved.revision);
        }
        await visible(driver,'· Saved',true);
        if (['project-management','editable-backup-import','predecessor-recovery'].includes(scenario)) {
          await click(driver,'Back');
          await gallery();
        }
        if (scenario==='competing-tab') {
          // The original editor must open from the gallery, just like the full run.
          await click(driver,'Back');
          await gallery();
          await poll(async ()=>!(await writerState()).active,'initial editor to release ownership');
          await openRow();
          await visible(driver,'· Saved',true);
        }
      });
    }
    await test(names[5],async ()=>{
      const before=await project();
      assertRestored(saved,before);
      const originalTimeOrigin=await driver.evaluate(()=>performance.timeOrigin);
      const previousWriter=await writerState();
      assert(previousWriter.active,'Expected editor to own the project before reload');
      await captureReload('before',{row:before,originalTimeOrigin,writer:previousWriter});
      await prepare(driver,url,{step,browser,reload:true});
      const timeOrigin=await driver.evaluate(()=>performance.timeOrigin);
      assert.notEqual(timeOrigin,originalTimeOrigin,'Reload must initialize a new document');
      const durable=await project();
      await captureReload('after',{row:durable,timeOrigin,writer:await writerState()});
      assertRestored(before,durable);
      await gallery();
      const projects=await read(driver,'list');
      assert(projects.some(item=>item.id===id && item.revision===durable.revision),
        'Restored revision missing from project listing');
      await captureReload('gallery',{projects});
      await openRow();
      const editor=await editorBackup();
      const reopenedWriter=await writerState();
      const readOnly=Boolean(await find(driver,'Read only',{partial:true}));
      await captureReload('opened',{editor,revision:durable.revision,writer:reopenedWriter,readOnly});
      if (reopenedWriter.active && reopenedWriter.owner===previousWriter.owner) {
        assert(readOnly,'Another active writer must prevent editing');
      }
      assert.equal(editor,JSON.parse(before.text).project,'Editor document differs from committed backup payload');
      assert.equal(decoded(durable).layers.length,2);
      await backToGallery();
      await openRow();
      assertRestored(before,await project());
      return {id,revision:before.revision,editorMatches:true};
    },{isolated:true});
    // A full run may recover from a navigation assertion without reusing its unknown route.
    if (plan.includes(names[6]) && evidence.tests.some(item=>item.name===names[5] && item.status==='FAIL')) {
      await step('restore-known-route-for-competing-tab',async ()=>{
        await prepare(driver,url,{step,browser});
        assertRestored(saved,await project());
        await openSaved();
      });
    }
    await test(names[6],async ()=>{
      if (await find(driver,'Read only',{partial:true})) {
        // Navigating away can leave the previous page's finite ownership lease.
        await backToGallery();
        await poll(async ()=>!(await writerState()).active,'previous writer lease to expire or release',35000);
        await openRow();
      }
      await visible(driver,'· Saved',true);
      originalTab=await driver.tab();
      await prepare(driver,url);
      await openSaved();
      await visible(driver,'Read only',true);
      const original=await project();
      const before=original.revision;
      const firstOwner=await writerState();
      await draw();
      assertRestored(original,await project());
      const other=await driver.tab(originalTab);
      await backToGallery();
      await poll(async ()=>!(await writerState()).active,'writer to release ownership');
      const stale = await driver.evaluate(async ({id,before})=>{
        const tx=(op,fields={})=>window.drawBuddyProjects(JSON.stringify({op,id,token:'acceptance-diagnostic',...fields})).then(JSON.parse);
        const acquired=await tx('acquire');
        if (acquired.status!=='ok') return {acquired};
        try { return {acquired,rejected:await tx('save',{revision:before-1,row:{id,revision:before}})}; }
        finally { await tx('release'); }
      },{id,before});
      assert.equal(stale.acquired.status,'ok','Revision check requires an active writer');
      assert.equal(stale.rejected?.status,'conflict','An active writer with a stale base must be rejected');
      assertRestored(original,await project());
      await driver.tab(other);
      await backToGallery();
      await openRow();
      await visible(driver,'· Saved',true);
      const nextOwner=await writerState();
      assert(nextOwner.active && nextOwner.owner!==firstOwner.owner,'Expected ownership to transfer');
      const staleWriter=await driver.evaluate(async ({id,before})=>JSON.parse(await window.drawBuddyProjects(
        JSON.stringify({op:'save',id,token:'acceptance-diagnostic',revision:before,row:{id,revision:before+1}}),
      )),{id,before});
      assert.equal(staleWriter.status,'conflict','Released token must not write at the current revision');
      assertRestored(original,await project());
      await draw();
      saved=await nextRevision(before);
      await backToGallery();
      return {before,after:saved.revision,firstOwner,nextOwner};
    });
    await test(names[7],async ()=>{
      await click(driver,`Manage ${latestName}`);
      await click(driver,'Rename');
      await click(driver,'Project name',true);
      await driver.type(' web');
      await click(driver,'Continue');
      const renamed=await poll(async ()=>{
        const row=await project();
        return row.name!==latestName?row:null;
      },'renamed project');
      latestName=renamed.name;
      await click(driver,`Manage ${latestName}`);
      await click(driver,'Duplicate');
      await poll(async ()=> (await read(driver,'list')).length===2,'duplicate persisted');
      await click(driver,`Manage ${latestName} copy`);
      await click(driver,'Delete');
      await click(driver,'Delete project');
      await poll(async ()=> (await read(driver,'list')).length===1,'confirmed deletion');
    });
    await test(names[8],async ()=>{
      await openRow();
      await visible(driver,'Drawing canvas',true);
      await interceptBlob(driver);
      await click(driver,'Export editable backup');
      backupText=Buffer.from((await lastBlob(driver,'application/json')).bytes,'base64').toString();
      assert.equal(JSON.parse(backupText).project,JSON.parse((await project()).text).project);
      await backToGallery();
      await supplyFile(driver,backupText);
      const rows=await poll(async ()=>{
        const items=await read(driver,'list');
        return items.length===2?items:null;
      },'import creates separate project');
      const importedId=rows.find(item=>item.id!==id)?.id;
      assert(importedId,'Restore must have a different project ID');
      const imported=await read(driver,'read',importedId);
      const original=await project();
      const content=row=>{
        const decoded=JSON.parse(JSON.parse(row.text).project);
        return {contentId:decoded.contentId, width:decoded.width, height:decoded.height, layers:decoded.layers,
          lessonStep:decoded.lessonStep};
      };
      assert.deepEqual(content(imported),content(original),'Restored content must equal the original');
      const unsupported=JSON.parse(backupText);
      unsupported.project=JSON.stringify({...JSON.parse(unsupported.project),schema:99});
      unsupported.crc32=backupChecksum(unsupported.project);
      await supplyFile(driver,JSON.stringify(unsupported));
      await visible(driver,'Unsupported project version',true);
      await supplyFile(driver,backupText.replace('crc32','broken'));
      await visible(driver,'checksum mismatch',true);
      assert.equal((await read(driver,'list')).length,2);
      assertRestored(original,await project());
      assertRestored(imported,await read(driver,'read',importedId));
      // Restored copies intentionally keep the same title. Revision zero distinguishes
      // the copy in the gallery from the edited original without inspecting UI internals.
      await click(driver,imported.name,false,true,imported.revision);
      await visible(driver,'Drawing canvas');
      await visible(driver,'· Saved',true);
      await draw();
      const edited=await poll(async ()=>{
        const row=await read(driver,'read',importedId);
        return row.revision===imported.revision+1 ? row : null;
      },'restored copy commits a distinct edit');
      assert.equal(countInk(decoded(edited)),countInk(decoded(imported))+1);
      assertRestored(original,await project());
      await backToGallery();
      return {originalRevision:original.revision,importedRevision:imported.revision,
        editedRevision:edited.revision,backupSha256:digest(backupText)};
    });
    await test(names[9],async ()=>{
      await visible(driver,'Recent projects');
      const rows=await read(driver,'list');
      const existing=await project();
      const target=identifyRecovery(rows,id,existing);
      const others=[];
      for (const row of rows.filter(row=>row.id!==id)) {
        others.push({id:row.id,head:await read(driver,'read',row.id)});
      }
      const lease=await poll(async ()=>{
        const state=await writerState();
        return state.active?null:state;
      },'recovery target must have no active editor');
      await captureReload('recovery-before',{...target,lease,otherProjectIds:others.map(row=>row.id)});
      assert.equal(await driver.evaluate(injectRecoveryFault,existing),true);
      const damaged={...existing,text:'corrupt'};
      assert.deepEqual(await project(),damaged,'Fault must change only the current payload');
      await openRow(target.name,target.revision);
      await visible(driver,'Read only',true);
      await captureReload('recovery-opened',{...target,lease:await writerState()});
      await draw();
      assert.deepEqual(await project(),damaged,'Read-only interaction must leave both revisions intact');
      const recovered=await editorBackup();
      assert.equal(recovered,JSON.parse(existing.previous).project,
        'The editor must export the validated predecessor, including its ID and revision');
      for (const other of others) {
        assert.deepEqual(await read(driver,'read',other.id),other.head,'Other project changed during recovery');
      }
      await backToGallery();
      return {...target,priorWriter:lease,unchangedOtherProjects:others.length,
        recoveredPayloadSha256:digest(recovered)};
    },{isolated:true});
    await test(names[10],async ()=>{
      await driver.resize(480,790);
      await prepare(driver,url);
      await visible(driver,'My Projects',true);
      await click(driver,'Settings');
      await visible(driver,'System theme');
    });
    recordUnrun(evidence.tests,names,'Outside selected scope.');
  } catch(error) {
    evidence.failureScope ??= isSessionFailure(error)?'browser-session':'functional-or-dependent-setup';
    evidence.failure=errorDetails(error);
    evidence.currentUrl=driver?.currentUrl();
    if (error.cleanup) evidence.cleanupError=error.cleanup;
    recordUnrun(evidence.tests,scenario&&allNames.includes(scenario)?allNames:names,'Earlier required step or browser startup failed.');
  } finally {
    blockNetwork=false;
    updateWorker=undefined;
    if (driver) evidence.diagnostics.push({type:'cleanup-started'});
    try { await driver?.close(); } catch(error) { evidence.cleanupError=errorDetails(error); }
  }
};

try {
  await stage('release-bundle-validation',async ()=>{
    ({files,release}=await webRelease(web));
    Object.assign(report,{files,release});
    assert(files['draw-buddy-worker.js'],'Generate worker with node app/tool/build_offline_worker.mjs');
    workerSource=await readFile(join(web,'draw-buddy-worker.js'),'utf8');
    assetInventory=JSON.parse(workerSource.split('\n',1)[0].slice('const inventory='.length,-1));
    for (const [name,hash] of Object.entries(assetInventory.files)) {
      assert.equal(hash,files[name],`Worker inventory differs from bundle: ${name}`);
    }
    for (const name of ['index.html',...requiredAssets]) assert(files[name],`Missing release asset: ${name}`);
    for (const name of ['project_store.js','image_export.js']) {
      assert.equal(files[name],digest(await readFile(join(app,'web',name))),`Rebuild web release: ${name} differs`);
    }
  });
  await stage('local-server-startup',()=>new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',resolve);
  }));
  const url=`http://127.0.0.1:${server.address().port}/`;
  async function checkAsset(name) {
    const response=await fetch(new URL(name,url),{signal:AbortSignal.timeout(10000)});
    assert.equal(response.status,200,name);
    assert.equal(response.headers.get('X-Draw-Buddy-Release'),release,name);
    assert.equal(response.headers.get('Content-Type'),mime[extname(name)],name);
    assert.equal(digest(Buffer.from(await response.arrayBuffer())),files[name],name);
    return {name,status:response.status,contentType:response.headers.get('Content-Type')};
  }
  report.entryPoint=await stage('http-entry-point',()=>checkAsset('index.html'));
  report.assets=await stage('required-assets',()=>Promise.all(requiredAssets.map(checkAsset)));
  for (const browser of requested) await suite(browser,url);
} catch(error) {
  report.infrastructureFailure=errorDetails(error);
  for (const browser of requested) {
    if (report.browsers[browser]) continue;
    const tests=[];
    recordUnrun(tests,names,'Required acceptance infrastructure failed.');
    report.browsers[browser]={tests,stages:[],diagnostics:[]};
  }
} finally {
  if (server.listening) {
    const closed=new Promise(resolve=>server.close(resolve));
    server.closeAllConnections();
    await closed;
  }
  await writeFile(join(output,'report.json'),JSON.stringify(report,null,2)+'\n');
  const stageLine=s=>`- ${s.status} ${s.name}${s.error?` — ${s.error.message}`:''}`;
  const summary=Object.entries(report.browsers).flatMap(([browser,r])=>[
    `## ${browser}`, ...r.stages.map(stageLine), ...r.tests.map(stageLine),
    ...(r.failure?[`Run failure — ${r.failure.message}`]:[]),
    ...(r.cleanupError?[`Cleanup failure — ${r.cleanupError.message}`]:[]),
  ]);
  await writeFile(join(output,'report.md'),['# Product browser acceptance',`Web inventory ${release ?? 'unavailable'}`,
    ...report.stages.map(stageLine),...summary].join('\n')+'\n');
  console.log(output);
}
if (acceptanceFailed(report)) process.exitCode=1;
