// Invoked only by the owner-run collector. Browser automation is supplementary timing evidence.
import { calibrationCrop, flatTarget, safariOffsetProfile, safariOffsetY } from '../shared/calibration.js';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { randomUUID, createHash } from 'node:crypto';
import { readFile, writeFile, access, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

export function verifyBrowser(expected, identity) {
  const ua = identity.userAgent;
  const version = String(identity.version ?? '');
  const versionMajor = value => /^\d+(?:\.\d+)+$/.test(value ?? '') ? value.split('.')[0] : null;
  const mismatch = () => { throw Error('Installed browser identity did not match the requested cell: ' +
    JSON.stringify({expected, ...identity})); };
  if (String(identity.name).toLowerCase() !== expected || !versionMajor(version)) mismatch();
  if (expected === 'chrome') {
    if (!/\/Google Chrome\.app\/Contents\/MacOS\/Google Chrome$/.test(identity.executable) ||
        /\bChrome\/(\d+)/.exec(ua)?.[1] !== versionMajor(version)) mismatch();
  } else {
    // SafariDriver and WebKit may report build versions distinct from Safari's product version.
    const installed = versionMajor(identity.installedVersion);
    if (identity.executable !== '/usr/bin/safaridriver' || !/Safari\//.test(ua) ||
        /Chrome|Chromium|Edg\//.test(ua) || !installed ||
        /\bVersion\/(\d+)/.exec(ua)?.[1] !== installed) mismatch();
  }
}

// Calibration clicks are injected after the listener is installed.
export function classifyInputClock({started, eventMs, receiptMs}) {
  if (![started, eventMs, receiptMs].every(Number.isFinite)) return 'MISSING_TIMESTAMP';
  // Allow for independent browser timestamp quantization at the two boundaries.
  if (eventMs < started - 2 || eventMs > receiptMs + 2) return 'CLOCK_UNVERIFIED';
  return 'CONSISTENT_WITH_CAPTURE_CLOCK';
}

export function correlateOperations(inputs, paints) {
  return [1,2,3].map(operation => {
    const events = inputs.filter(event => event.operation === operation);
    const up = events.find(event => event.type === 'pointerup');
    const submitted = paints.filter(paint => paint.operation === operation);
    const matching = up && submitted.find(paint => Number.isFinite(paint.timeOrigin) &&
      paint.timeOrigin === up.timeOrigin && paint.monotonicMs >= up.receiptMs);
    if (events.length !== 2 || events[0].type !== 'pointerdown' ||
        events[1].type !== 'pointerup' || !matching) {
      const reason = events.length !== 2 || events[0]?.type !== 'pointerdown' || events[1]?.type !== 'pointerup'
        ? 'Incomplete or ambiguous gesture'
        : 'No same-clock application paint at or after release in this operation window';
      return {operation,status:'INVALID_OR_MISSING',reason};
    }
    return {operation,status:'OBSERVED',inputId:up.id,receiptMs:up.receiptMs,
      submissionMs:matching.monotonicMs,timeOrigin:up.timeOrigin,
      receiptToSubmissionMs:matching.monotonicMs-up.receiptMs,
      boundary:'First application paint hook after release in isolated operation window'};
  });
}

const directStage = (_name, work) => work();

async function preserveFailure(error, close) {
  try { await close(); } catch (cleanup) {
    error.cleanup = {message:cleanup.message, stack:cleanup.stack, protocol:cleanup.protocol};
  }
}

export function webdriverResponse(method, path, status, text) {
  // Strip the session identifier and record only defined error fields, never request bodies.
  const command = method + ' ' + path.replace(/(\/session\/)[^/]+/, '$1[session]');
  let payload;
  try { payload = JSON.parse(text); } catch {}
  const value = payload?.value;
  if (status >= 200 && status < 300 && payload && Object.hasOwn(payload, 'value') && !value?.error) return value;
  const fields = {};
  for (const key of ['error', 'message', 'stacktrace']) {
    if (typeof value?.[key] === 'string') fields[key] = value[key].slice(0, 12000);
  }
  const error = Error(`${command} HTTP ${status}: ${fields.message?.trim() || fields.error || 'invalid or empty WebDriver response'}`);
  error.protocol = {command, status, response:fields};
  throw error;
}

export async function chrome({stage=directStage, diagnostics=[], identity={}}={}) {
  const executable = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const options = {executablePath: executable, headless: false, timeout: 30000};
  Object.assign(identity,{name:'chrome', executable, engine:'Blink', isolation:'Playwright browser context'});
  const browser = await stage('browser-launch', async () => {
    diagnostics.push({type:'launch-request',options});
    await access(executable);
    const launched = await chromium.launch(options);
    identity.version = launched.version();
    diagnostics.push({type:'browser-launched',version:identity.version});
    return launched;
  });
  browser.on('disconnected',()=>diagnostics.push({type:'browser-disconnected'}));
  function observe(page) {
    page.on('close',()=>diagnostics.push({type:'page-closed',url:page.url()}));
    page.on('crash',()=>diagnostics.push({type:'page-crashed',url:page.url()}));
    page.on('pageerror', error => diagnostics.push({type:'page-error',text:error.message,stack:error.stack}));
    page.on('console', msg => {
      if (['warning','error'].includes(msg.type())) diagnostics.push({type:msg.type(),text:msg.text()});
    });
    page.on('requestfailed', req => diagnostics.push({type:'request-failed',url:req.url(),reason:req.failure()}));
    return page;
  }
  try {
    const {context, initialPage} = await stage('browser-session', async () => {
      const context=await browser.newContext({viewport:{width:1200,height:900},acceptDownloads:false});
      context.on('close',()=>diagnostics.push({type:'context-closed',at:new Date().toISOString()}));
      return {context,initialPage:observe(await context.newPage())};
    });
    let page=initialPage;
    return {
      identity,
      currentUrl:()=>page.url(),
      navigate: async url => {
        diagnostics.push({type:'navigation-started',url});
        const response = await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
        diagnostics.push({type:'navigation',url:page.url(),status:response?.status()});
        assert(url==='about:blank' || response?.ok(), 'Chrome navigation did not return success');
        return response?.status() ?? null;
      },
      reload: async () => {
        diagnostics.push({type:'reload-started',url:page.url()});
        const response=await page.reload({waitUntil:'domcontentloaded',timeout:30000});
        diagnostics.push({type:'reload-completed',url:page.url(),status:response?.status()});
        assert(response?.ok(),'Chrome reload did not return success');
      },
      evaluate: (fn, arg) => page.evaluate(fn, arg),
      click: (x, y) => page.mouse.click(x, y),
      drag: async (x,y,toX,toY) => {
        await page.mouse.move(x,y);
        await page.mouse.down();
        try { await page.mouse.move(toX,toY,{steps:8}); } finally { await page.mouse.up(); }
      },
      type: text => page.keyboard.insertText(text),
      key: name => page.keyboard.press(name),
      resize: (width,height) => page.setViewportSize({width,height}),
      tab: async existing => {
        const previous = page;
        page = existing ?? observe(await context.newPage());
        await page.bringToFront();
        return previous;
      },
      screenshot: async () => page.screenshot(),
      diagnostics,
      close: () => browser.close(),
    };
  } catch (error) {
    await preserveFailure(error,()=>browser.close());
    throw error;
  }
}

export function webdriverKeyActions(name) {
  const key={Tab:'\uE004',Enter:'\uE007',Escape:'\uE00C',Space:'\uE00D',
    ArrowUp:'\uE013',ArrowDown:'\uE015','Shift+Tab':'\uE004'}[name];
  assert(key,`Unsupported Safari key: ${name}`);
  const press=[{type:'keyDown',value:key},{type:'keyUp',value:key}];
  if (name==='Shift+Tab') {
    press.unshift({type:'keyDown',value:'\uE008'});
    press.push({type:'keyUp',value:'\uE008'});
  }
  return press;
}

export async function safari({stage=directStage, diagnostics=[], identity={}}={}) {
  const executable = '/usr/bin/safaridriver';
  Object.assign(identity,{name:'safari',executable,engine:'WebKit',isolation:'SafariDriver automation session'});
  let port,driver;
  await stage('browser-launch', async () => {
    await access(executable);
    const probe = createServer();
    probe.listen(0, '127.0.0.1');
    await once(probe, 'listening');
    port = probe.address().port;
    await new Promise((done, reject) => probe.close(e => e ? reject(e) : done()));
    driver = spawn(executable, ['-p', String(port)], {stdio: ['ignore', 'ignore', 'pipe']});
    driver.on('spawn',()=>diagnostics.push({type:'driver-started',pid:driver.pid}));
    driver.on('exit',(code,signal)=>diagnostics.push({type:'driver-exited',code,signal}));
  });
  driver.stderr.on('data', chunk => diagnostics.push({type:'safaridriver', text: String(chunk)}));
  let driverError;
  driver.on('error', error => { driverError = error; });
  let session;
  let closing;
  async function request(method, path, body, timeout=35000) {
    const command=method+' '+path.replace(/(\/session\/)[^/]+/,'$1[session]');
    try {
      const response=await fetch(`http://127.0.0.1:${port}${path}`, {
        method, signal:AbortSignal.timeout(timeout), headers:{'content-type':'application/json'},
        body:body===undefined?undefined:JSON.stringify(body),
      });
      return webdriverResponse(method,path,response.status,await response.text());
    } catch (error) {
      diagnostics.push({type:'webdriver-command-failed',at:new Date().toISOString(),
        command, message:error.message, protocol:error.protocol});
      throw error;
    }
  }
  const call=(method,path,body)=>request(method,`/session/${session}${path}`,body);
  function close() {
    closing ??= (async ()=>{
      let deletionFailure;
      try {
        if (session) await request('DELETE',`/session/${session}`,undefined,5000);
      } catch (error) {
        deletionFailure=error;
      }
      try {
        if (driver.exitCode===null && driver.signalCode===null && !driverError) {
          const exited=once(driver,'exit',{signal:AbortSignal.timeout(5000)});
          driver.kill();
          await exited;
        }
      } catch (error) {
        if (!deletionFailure) throw error;
        diagnostics.push({type:'driver-termination-failed',message:error.message});
      }
      if (deletionFailure) throw deletionFailure;
    })();
    return closing;
  }
  try {
    const opened = await stage('browser-session', async () => {
      let ready = false;
      let readinessError;
      for (let i = 0; i < 30 && !ready; i++) {
        if (driverError || driver.exitCode !== null) throw driverError ?? Error('SafariDriver exited');
        try { ready = (await request('GET', '/status',undefined,1000)).ready === true; } catch (error) { readinessError=error; }
        if (!ready) await delay(100);
      }
      if (!ready) throw readinessError ?? Error('SafariDriver did not report readiness');
      const installedVersion = execFileSync('/usr/libexec/PlistBuddy',
        ['-c', 'Print CFBundleShortVersionString', '/Applications/Safari.app/Contents/Info.plist'],
        {encoding: 'utf8'}).trim();
      identity.installedVersion=installedVersion;
      const opened = await request('POST', '/session', {
        capabilities: {alwaysMatch: {browserName:'safari', 'safari:useTechnologyPreview': false}},
      });
      session = opened.sessionId;
      assert(session,'SafariDriver did not return a session identifier');
      await call('POST', '/timeouts', {script: 15000,pageLoad:30000});
      const initialHandle=await call('GET','/window');
      diagnostics.push({type:'window-observed',handle:initialHandle,stage:'session-created'});
      return opened;
    });
    await call('POST', '/window/rect', {width: 1200, height: 900}).catch(error => {
      diagnostics.push({type:'viewport', text: String(error)});
    });
    Object.assign(identity,{name:opened.capabilities.browserName,version:opened.capabilities.browserVersion});
    let currentUrl;
    return {
      identity,
      currentUrl:()=>currentUrl,
      navigate: async url => {
        diagnostics.push({type:'navigation-started',url});
        await call('POST', '/url', {url});
        currentUrl=await call('GET','/url');
        diagnostics.push({type:'navigation',url:currentUrl,status:null});
        return null;
      },
      reload: async () => {
        diagnostics.push({type:'reload-started',url:currentUrl});
        await call('POST','/refresh');
        currentUrl=await call('GET','/url');
        diagnostics.push({type:'reload-completed',url:currentUrl});
      },
      evaluate: async (fn, arg) => {
        const response = await call('POST', '/execute/async', {
          script: `const done = arguments[1]; Promise.resolve().then(() => (${fn})(arguments[0]))
                   .then(value => done({value}), error => done({error: {message: error?.message || String(error), stack: error?.stack}}));`,
          args: [arg ?? null],
        });
        if (response.error) {
          const error=Error(`Safari page script: ${response.error.message}`);
          if (response.error.stack) error.stack += '\n'+response.error.stack;
          throw error;
        }
        return response.value;
      },
      click: (x,y) => call('POST', '/actions', {actions:[{type:'pointer', id:'mouse', parameters:{pointerType:'mouse'},
        actions:[{type:'pointerMove', origin:'viewport', x, y}, {type:'pointerDown', button:0}, {type:'pointerUp', button:0}]}]}),
      drag: (x,y,toX,toY) => call('POST','/actions',{actions:[{type:'pointer',id:'mouse',
        parameters:{pointerType:'mouse'},actions:[
          {type:'pointerMove',origin:'viewport',x,y},{type:'pointerDown',button:0},
          {type:'pointerMove',origin:'viewport',x:toX,y:toY,duration:160},{type:'pointerUp',button:0},
        ]}]}),
      type: text => call('POST','/actions',{actions:[{type:'key',id:'keyboard',actions:
        Array.from(text).flatMap(value=>[{type:'keyDown',value},{type:'keyUp',value}])
      }]}),
      key: name => call('POST','/actions',{actions:[{
        type:'key',id:'keyboard',actions:webdriverKeyActions(name),
      }]}),
      resize: (width,height) => call('POST','/window/rect',{width,height}),
      tab: async existing => {
        const previous=await call('GET','/window');
        const handle=existing ?? (await call('POST','/window/new',{type:'tab'})).handle;
        await call('POST','/window',{handle});
        diagnostics.push({type:'window-switched',previous,handle});
        return previous;
      },
      screenshot: async () => Buffer.from(await call('GET', '/screenshot'), 'base64'),
      diagnostics, close,
    };
  } catch (error) {
    await preserveFailure(error,close);
    throw error;
  }
}

async function collect(cell, browser, base, fixture, build, fixtureHash, driver, calibration, policy=false) {
  const candidate = cell.at(-1);
  const offset = calibration && browser === 'safari';
  const projectId = 'capture-' + randomUUID();
  const url = `${base}/${candidate}/?project=${projectId}`;
  const httpStatus = await driver.navigate(url);
  const identity = {...driver.identity, ...await driver.evaluate(() => ({userAgent:navigator.userAgent}))};
  verifyBrowser(browser, identity);
  // Seed a separate project through the shared transactional contract, then reopen through the UI.
  const model = await driver.evaluate(async ({candidate, fixture, projectId}) => {
    const {project} = await import(`/${candidate}/project.js`);
    const seed = project(projectId + '-fixture');
    if (!await seed.acquire()) throw Error('Unable to acquire isolated fixture project');
    try { await seed.save(0, fixture); } finally { await seed.close(); }
    return projectId + '-fixture';
  }, {candidate, fixture, projectId});
  await driver.navigate(`${base}/${candidate}/?project=${model}${offset ? `&calibration=${safariOffsetProfile}` : calibration ? "&calibration" : ""}`);
  for (let i=0; i<100; i++) {
    if (await driver.evaluate(() => performance.getEntriesByName('db-editor-ready').length > 0 &&
        performance.getEntriesByName('db-render-submitted').length > 0)) break;
    if (i===99) throw Error('Editor or renderer never became ready');
    await delay(100);
  }
  const capture = await driver.evaluate(async ({candidate, model}) => {
    const {project} = await import(`/${candidate}/project.js`);
    const row = await project(model).read();
    return {candidate, document: row.document, revision: row.revision, dpr: devicePixelRatio,
            viewport:[innerWidth, innerHeight]};
  }, {candidate, model});
  await writeFile(join(cell, 'capture.json'), JSON.stringify({...capture, fixtureHash, build}, null, 2)+'\n', {flag:'wx'});
  const setup = await driver.evaluate(({candidate, calibration}) => {
    const observed = {calls:[], inputs:[], frames:[], errors:[], started:performance.now()};
    observed.timeOrigin = performance.timeOrigin;
    observed.paints = [];
    if (calibration) window.dbCalibrationPaint = () => {
      observed.paints.push({operation:observed.operation ?? null, monotonicMs:performance.now(),
        timeOrigin:performance.timeOrigin});
    };
    const hook = (klass, name, label) => {
      const proto = klass?.prototype;
      const original = proto?.[name];
      if (typeof original !== 'function') return;
      proto[name] = function(...args) {
        if (observed.calls.length < 40) observed.calls.push({api:label+'.'+name, stack:new Error().stack,
          ...(label.startsWith('WebGL') ? {drawingBuffer:[this.drawingBufferWidth,this.drawingBufferHeight]} : {})});
        return original.apply(this,args);
      };
    };
    hook(globalThis.CanvasRenderingContext2D, 'quadraticCurveTo', 'Canvas2D');
    hook(globalThis.CanvasRenderingContext2D, 'arc', 'Canvas2D');
    for (const klass of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) {
      for (const method of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
        hook(klass, method, klass?.name);
      }
    }
    window.__drawBuddyCapture = observed;
    for (const type of ['pointerdown','pointerup']) {
      addEventListener(type, event => observed.inputs.push({type, eventMs:event.timeStamp, receiptMs:performance.now(),
        timeOrigin:performance.timeOrigin, pointerType:event.pointerType, candidate,
        operation:observed.operation ?? null, id:observed.inputs.length + 1}), true);
    }
    addEventListener('error', event => observed.errors.push(String(event.message)));
    addEventListener('unhandledrejection', event => observed.errors.push(String(event.reason)));
    function frame(t) {
      observed.frames.push(t);
      if (observed.frames.length < 1200) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    if (candidate === 'b' && typeof globalThis.dbGetDrawingBounds === 'function') {
      const bounds = globalThis.dbGetDrawingBounds();
      return bounds ? {...JSON.parse(bounds), source: 'Flutter drawing RenderBox'} : null;
    }
    function find(root) {
      const canvas = root.querySelector(candidate === 'a' ? 'canvas[aria-label="Drawing canvas"]' : '[aria-label="Drawing canvas"]');
      if (canvas) return canvas;
      for (const el of root.querySelectorAll('*')) {
        if (el.shadowRoot) {
          const match = find(el.shadowRoot);
          if (match) return match;
        }
      }
      return null;
    }
    const r = find(document)?.getBoundingClientRect();
    return r ? {x:r.x, y:r.y, width:r.width, height:r.height} : null;
  }, {candidate, calibration});
  let rasterBounds = setup;
  if (!calibration && candidate === 'a' && setup) rasterBounds = {...setup, x:setup.x+1, y:setup.y+1, width:setup.width-2, height:setup.height-2};
  const viewport = await driver.screenshot();
  await writeFile(join(cell, 'viewport.png'), viewport, {flag:'wx'});
  let geometry;
  if (calibration) {
    const deviceCrop = calibrationCrop(rasterBounds, capture.dpr, capture.viewport, offset ? safariOffsetY : 0);
    const surface = await driver.evaluate(candidate => {
      const canvas = document.querySelector('canvas[aria-label="Drawing canvas"]');
      if (candidate === 'a' && canvas) return {backingStore:[canvas.width,canvas.height],
        context:canvas.getContext('2d').getContextAttributes?.() ?? null, visualViewportScale:visualViewport?.scale ?? null};
      return {backingStore:null, reason:'Flutter engine does not expose the drawing backing store through RenderBox',
        visualViewportScale:visualViewport?.scale ?? null};
    }, candidate);
    if (surface.backingStore && surface.backingStore.some((size,i) => size !== deviceCrop[i+2]-deviceCrop[i])) {
      throw Error('Canvas backing store differs from the screenshot crop');
    }
    geometry = {layout:'borderless calibration-only 512 CSS px', profile:offset?safariOffsetProfile:'origin-v1', css:rasterBounds,
      deviceCrop, dpr:capture.dpr, logical:[capture.document.width,capture.document.height],
      logicalToCss:[rasterBounds.width/capture.document.width,rasterBounds.height/capture.document.height],
      cssToScreenshot:capture.dpr, ...surface};
    await writeFile(join(cell,'geometry.json'),JSON.stringify(geometry,null,2)+'\n',{flag:'wx'});
    if (candidate === 'a') {
      const source = await driver.evaluate(() => {
        const canvas = document.querySelector('canvas[aria-label="Drawing canvas"]');
        try {
          return {status:'CAPTURED', dimensions:[canvas.width,canvas.height],
            cssBackground:getComputedStyle(canvas).backgroundImage,
            alpha:'visible canvas backing bitmap before CSS guide/background compositing',
            png:canvas.toDataURL('image/png')};
        } catch (error) {
          return {status:'BLOCKED',reason:String(error)};
        }
      });
      const {png,...metadata} = source;
      if (png) await writeFile(join(cell,'reference-surface.png'),Buffer.from(png.split(',')[1],'base64'),{flag:'wx'});
      await writeFile(join(cell,'reference-surface.json'),JSON.stringify(metadata,null,2)+'\n',{flag:'wx'});
    }
    async function displayTarget(mode) {
      const bounds = await driver.evaluate(async ({mode,candidate}) => {
        const o = window.__drawBuddyCapture;
        const n = o.paints.length;
        window.dbSetFlatTarget(mode);
        for (let i=0; i<60 && o.paints.length===n; i++) await new Promise(requestAnimationFrame);
        if (o.paints.length===n) throw Error('Calibration target paint was not observed');
        await new Promise(requestAnimationFrame);
        const rect = candidate === 'b' ? JSON.parse(window.dbGetDrawingBounds()) :
          document.querySelector('canvas[aria-label="Drawing canvas"]').getBoundingClientRect();
        return {css:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},
          dpr:devicePixelRatio,viewport:[innerWidth,innerHeight]};
      },{mode,candidate});
      const crop = calibrationCrop(bounds.css,bounds.dpr,bounds.viewport,offset?safariOffsetY:0);
      assert.deepEqual(crop,deviceCrop);
      assert.equal(bounds.dpr,capture.dpr);
      assert.deepEqual(bounds.viewport,capture.viewport);
      return bounds;
    }
    if (offset) {
      const observed = await displayTarget('white');
      const bytes = await driver.screenshot();
      await writeFile(join(cell,'white-viewport.png'),bytes,{flag:'wx'});
      await writeFile(join(cell,'white-capture.json'),JSON.stringify({rgba:[255,255,255,255],
        ...observed,deviceCrop,identity,viewportSha256:createHash('sha256').update(bytes).digest('hex')},null,2)+'\n',{flag:'wx'});
    }
    await displayTarget('flat');
    const flat = await driver.evaluate(candidate => {
      const canvas = document.querySelector('canvas[aria-label="Drawing canvas"]');
      if (candidate !== 'a' || !canvas) return {status:'BLOCKED', reason:'No supported final Flutter renderer readback'};
      try {
        const ctx = canvas.getContext('2d');
        const pixel = ctx.getImageData(0,0,1,1);
        return {status:'CAPTURED', mechanism:'visible HTMLCanvasElement.toDataURL PNG',
          colorSpace:pixel.colorSpace ?? ctx.getContextAttributes?.()?.colorSpace ?? null,
          pixelFormat:pixel.pixelFormat ?? 'rgba-unorm8',
          alpha:'canvas bitmap before CSS compositing', dimensions:[canvas.width,canvas.height],
          png:canvas.toDataURL('image/png')};
      } catch (error) {
        return {status:'BLOCKED',reason:String(error)};
      }
    },candidate);
    const flatViewport = await driver.screenshot();
    await writeFile(join(cell,'flat-viewport.png'),flatViewport,{flag:'wx'});
    const {png,...readback} = flat;
    if (png) await writeFile(join(cell,'flat-surface.png'),Buffer.from(png.split(',')[1],'base64'),{flag:'wx'});
    await writeFile(join(cell,'flat-target.json'),JSON.stringify({definition:flatTarget,readback},null,2)+'\n',{flag:'wx'});
    await displayTarget('reference');
  }
  if (!policy && rasterBounds && Math.abs(rasterBounds.width-rasterBounds.height) < 1 &&
      rasterBounds.x >= 0 && rasterBounds.y >= 0 &&
      rasterBounds.x+rasterBounds.width <= capture.viewport[0] && rasterBounds.y+rasterBounds.height <= capture.viewport[1]) {
    for (let i=0; i<3; i++) {
      if (calibration) await driver.evaluate(operation => {
        window.__drawBuddyCapture.operation = operation;
      },i+1);
      await driver.click(Math.round(rasterBounds.x+rasterBounds.width*(.35+i*.1)),
                         Math.round(rasterBounds.y+rasterBounds.height*.30));
      let completed = false;
      for (let attempt=0; attempt<40; attempt++) {
        completed = await driver.evaluate(({count, calibration}) => {
          const trace = window.__drawBuddyCapture;
          const saved = performance.getEntriesByName('db-autosave')
            .filter(entry => entry.startTime >= trace.started).length >= count;
          if (!calibration) return saved;
          const release = trace.inputs.find(event => event.operation === count && event.type === 'pointerup');
          return saved && !!release && trace.paints.some(paint => paint.operation === count &&
            paint.timeOrigin === release.timeOrigin && paint.monotonicMs >= release.receiptMs);
        }, {count:i+1, calibration});
        if (completed) break;
        await delay(50);
      }
      if (calibration) await driver.evaluate(completed => {
        const trace = window.__drawBuddyCapture;
        (trace.operationWindows ??= []).push({operation:trace.operation,
          closedMs:performance.now(), reason:completed ? 'SAVE_AND_PAINT_OBSERVED' : 'OBSERVATION_TIMEOUT'});
        trace.operation = null;
      }, completed);
      // A late callback from a timed-out operation must not enter a subsequent window.
      if (!completed) break;
    }
  }
  const runtime = await driver.evaluate(candidate => {
    const o = window.__drawBuddyCapture;
    const marks = name => performance.getEntriesByName(name).map(({startTime,duration})=>({startTime,duration}));
    return {candidate, ...o, ready:marks('db-editor-ready'),
      submissions:marks('db-render-submitted').filter(m=>m.startTime>=o.started),
      autosave:marks('db-autosave').filter(m=>m.startTime>=o.started),
      rendererResources:performance.getEntriesByType('resource').filter(x=>/canvaskit|skwasm/i.test(x.name)).map(x=>x.name),
      applicationProcessing:'not separately instrumented in the approved release builds',
      presentation:'unverified; automated pointer, frame callbacks and render submission are not physical display measurements'};
  }, candidate);
  runtime.inputClock = runtime.inputs.map(input => classifyInputClock({...input, started: runtime.started}));
  if (calibration) {
    runtime.geometry = geometry;
    runtime.rendererBufferObservations = runtime.calls.filter(call => call.drawingBuffer)
      .map(({api,drawingBuffer}) => ({api,drawingBuffer, scope:'observed WebGL context; surface association unverified'}));
    runtime.correlations = correlateOperations(runtime.inputs, runtime.paints);
  }
  runtime.identity = identity;
  runtime.rasterBounds = rasterBounds;
  runtime.httpStatus = httpStatus;
  runtime.fixtureHash = fixtureHash;
  runtime.build = build;
  runtime.dpr = capture.dpr;
  runtime.viewport = capture.viewport;
  runtime.diagnostics = driver.diagnostics;
  runtime.renderer = candidate === 'a' && runtime.calls.some(c=>c.api.startsWith('Canvas2D.'))
    ? 'Canvas 2D calls observed'
    : runtime.calls.some(c=>c.api.startsWith('WebGL') && /canvaskit\.(wasm|js)/i.test(c.stack ?? ''))
      ? 'CanvasKit-linked WebGL draw observed' : 'UNVERIFIED';
  runtime.fallback = 'UNVERIFIED';
  runtime.fallbackEvidence = {profile:candidate==='a'?'A Canvas 2D':'B1 JavaScript CanvasKit',
    alternateConfigured:false, alternateExercised:false,
    status:'PRIMARY_OBSERVATION_ONLY', diagnostics:driver.diagnostics,
    resources:runtime.rendererResources};
  await writeFile(join(cell,'runtime.json'),JSON.stringify(runtime,null,2)+'\n',{flag:'wx'});
  await writeFile(join(cell,'renderer-evidence.txt'),JSON.stringify({
    identity, renderer:runtime.renderer, fallback:runtime.fallback, fallbackEvidence:runtime.fallbackEvidence,
    drawCalls:runtime.calls, supportingResources:runtime.rendererResources,
    limits:'Review runtime stacks; resources alone do not establish renderer identity. No alternate profile was exercised.',
  },null,2)+'\n',{flag:'wx'});
  if (policy) {
    // Seed an independent, ink-free document. Do not derive controls from the reference raster.
    const blank = {...fixture,strokes:[]};
    const blankId = projectId+'-blank';
    await driver.evaluate(async ({candidate,blankId,blank}) => {
      const {project} = await import(`/${candidate}/project.js`);
      const store = project(blankId);
      if (!await store.acquire()) throw Error('Unable to acquire isolated blank control');
      try { await store.save(0,blank); } finally { await store.close(); }
    },{candidate,blankId,blank});
    const blankUrl = `${base}/${candidate}/?project=${blankId}&calibration=${safariOffsetProfile}`;
    for (const repetition of [1,2]) {
      await driver.navigate(blankUrl);
      for (let i=0; i<100; i++) {
        if (await driver.evaluate(() => performance.getEntriesByName('db-editor-ready').length &&
            performance.getEntriesByName('db-render-submitted').length)) break;
        if (i===99) throw Error('Blank control did not initialize');
        await delay(100);
      }
      const observed = await driver.evaluate(async ({candidate,blankId}) => {
        const canvas=document.querySelector('canvas[aria-label="Drawing canvas"]');
        const rect=candidate==='a'?canvas.getBoundingClientRect():JSON.parse(window.dbGetDrawingBounds());
        const {project}=await import(`/${candidate}/project.js`);
        const row=await project(blankId).read();
        return {document:row.document,revision:row.revision,userAgent:navigator.userAgent,
          css:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},
          dpr:devicePixelRatio,viewport:[innerWidth,innerHeight],timeOrigin:performance.timeOrigin,
          visualViewportScale:visualViewport?.scale??null,
          cssBackground:candidate==='a'?getComputedStyle(canvas).backgroundImage:null};
      },{candidate,blankId});
      const deviceCrop=calibrationCrop(observed.css,observed.dpr,observed.viewport,safariOffsetY);
      assert.deepEqual(deviceCrop,geometry.deviceCrop);
      assert.equal(observed.userAgent,identity.userAgent);
      const png=await driver.screenshot();
      await writeFile(join(cell,`blank-${repetition}-viewport.png`),png,{flag:'wx'});
      await writeFile(join(cell,`blank-${repetition}.json`),JSON.stringify({...observed,deviceCrop,identity,
        source:'independent-empty-project',projectId:blankId,
        viewportSha256:createHash('sha256').update(png).digest('hex')},null,2)+'\n',{flag:'wx'});
    }
    // Independent CSS color control on the same viewport and screenshot path.
    const swatches=await driver.evaluate(async () => {
      const colors=['#ffffff','#00ff00','#00fe00','#01ff00','#02ff00','#243d8f','#d9def0','#000000'];
      const panel=document.createElement('div');
      panel.style.cssText='position:fixed;left:0;top:64px;width:512px;height:512px;z-index:2147483647;display:grid;grid-template-columns:repeat(4,1fr)';
      for (const color of colors) {
        const patch=document.createElement('div');
        patch.style.background=color;
        panel.append(patch);
      }
      document.body.append(panel);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const r=panel.getBoundingClientRect();
      return {colors,columns:4,rows:2,css:{x:r.x,y:r.y,width:r.width,height:r.height},
        dpr:devicePixelRatio,viewport:[innerWidth,innerHeight],userAgent:navigator.userAgent};
    });
    assert.deepEqual(calibrationCrop(swatches.css,swatches.dpr,swatches.viewport,safariOffsetY),geometry.deviceCrop);
    assert.equal(swatches.userAgent,identity.userAgent);
    const png=await driver.screenshot();
    await writeFile(join(cell,'css-color-viewport.png'),png,{flag:'wx'});
    await writeFile(join(cell,'css-color.json'),JSON.stringify({...swatches,identity,deviceCrop:geometry.deviceCrop,
      viewportSha256:createHash('sha256').update(png).digest('hex')},null,2)+'\n',{flag:'wx'});
  }
  return runtime.renderer;
}

async function main() {
  const [folder, base, browser, mode] = process.argv.slice(2);
  const url = new URL(base);
  assert(url.hostname === '127.0.0.1' && url.protocol === 'http:' && ['chrome','safari'].includes(browser));
  const text = await readFile(join(folder,'fixtures/reference-erase.json'),'utf8');
  const fixture = JSON.parse(text);
  const fixtureHash = createHash('sha256').update(text).digest('hex');
  const build = JSON.parse(await readFile(join(folder,'builds.json'),'utf8'));
  const results = [];
  for (const candidate of ['a','b']) {
    const cell = join(folder,`${browser}-${candidate}`);
    await mkdir(cell,{recursive:true});
    let driver;
    try {
      driver = await (browser === 'chrome' ? chrome() : safari());
      const renderer = await collect(cell,browser,base,fixture,
        {assets:build.builds[candidate], shared:build.shared, release:build.release},fixtureHash,driver,mode==='calibration'||mode==='raster-policy',mode==='raster-policy');
      results.push({candidate,status:'REVIEW_REQUIRED',renderer});
    } catch (error) {
      const record = {candidate,status:'BLOCKED_OR_FAILED',error:String(error),diagnostics:driver?.diagnostics ?? [],
        manualFallback:{browser, url:`${base}/${candidate}/`, destination:cell,
                        files:['capture.json','runtime.json','raster.png','renderer-evidence.txt']}};
      results.push(record);
      await writeFile(join(cell,'failure.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
    } finally {
      await driver?.close().catch(error=>console.error(String(error)));
    }
  }
  await writeFile(join(folder,`${browser}-capture.json`),JSON.stringify(results,null,2)+'\n',{flag:'wx'});
  if (results.some(x=>x.status==='BLOCKED_OR_FAILED')) process.exitCode=1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
