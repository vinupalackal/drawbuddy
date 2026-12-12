import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { appendFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { resolve, sep } from 'node:path';

const base = process.env.DB_BENCH_URL ?? 'http://127.0.0.1:8765';
const report = {schema: 1, generated: new Date().toISOString(), evidence: 'supplementary automation',
  platform: os.platform(), arch: os.arch(), attempts: []};
const results = process.env.DB_SMOKE_OUTPUT_DIR
  ? pathToFileURL(resolve(process.env.DB_SMOKE_OUTPUT_DIR) + sep)
  : new URL('../results/', import.meta.url);
let browser;
try {
  browser = await chromium.launch();
  report.browser = browser.version();
} catch (error) {
  report.attempts.push({stage: 'browser-launch', result: 'BLOCKED', error: String(error)});
}

for (const candidate of browser ? ['a', 'b'] : []) {
  const context = await browser.newContext({viewport: {width: 1100, height: 800}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const diagnostics = { console: [], failedRequests: [], rendererAssetResponses: [] };
  page.on('console', message => {
    if (['warning', 'error'].includes(message.type())) diagnostics.console.push(message.text());
  });
  page.on('requestfailed', request => diagnostics.failedRequests.push({
    url: request.url(), reason: request.failure()?.errorText
  }));
  page.on('response', response => {
    if (/canvaskit|skwasm/i.test(response.url())) {
      diagnostics.rendererAssetResponses.push({url: response.url(), status: response.status()});
    }
  });
  try {
    const navigation = await page.goto(base + '/' + candidate + '/');
    assert(navigation?.ok(), 'candidate navigation did not return a successful HTTP response');
    await page.waitForFunction(() => performance.getEntriesByName('db-editor-ready').length > 0, null, {timeout: 30000});
    const result = await page.evaluate(async candidate => {
      const { decode, project } = await import(location.pathname + 'project.js');
      const model = {schema:1,width:2048,height:2048,strokes:[
        {tool:'ink',color:'#112233',width:4,points:[[16,32,50,0],[255,255,60,20]]}
      ]};
      const owner = project('smoke');
      const secondary = project('smoke');
      const checks = [];
      let initialOwner;
      async function state() {
        const record = await owner.read();
        return {revision: record.revision, ownerRecorded: Boolean(record.owner),
                matchesInitialOwner: initialOwner === undefined ? null : record.owner === initialOwner};
      }
      function check(id, expected, actual, {before, after, completion} = {}) {
        const details = {id, candidate, expected, actual, before, after,
                         completion: completion ?? 'operation resolved'};
        checks.push(details);
        if (actual !== expected) throw Error(JSON.stringify(details));
      }
      try {
        const initial = await state();
        check('initial-writer', true, await owner.acquire(), {before: initial, after: await state()});
        initialOwner = (await owner.read()).owner;
        const beforeSecondary = await state();
        check('secondary-read-only', false, await secondary.acquire(),
              {before: beforeSecondary, after: await state()});
        const head = await owner.save(0, model);
        check('commit-revision', 1, head.revision, {before: initial, after: await state()});
        for (const failure of ['quota', 'abort']) {
          let rejected = false;
          try { await owner.save(1, model, failure); } catch { rejected = true; }
          check(failure + '-rejected', true, rejected, {after: await state()});
          check(failure + '-head-preserved', 1, (await owner.read()).revision, {after: await state()});
        }
        const before = await state();
        await owner.close();
        const acquired = await secondary.acquire();
        const after = await state();
        check('writer-handoff', true, acquired, {before, after,
              completion: 'old lock request settled; secondary acquire resolved'});
        check('ownership-changed', false, after.matchesInitialOwner, {before, after});
        check('handoff-revision-preserved', 1, after.revision, {before, after});
        let rejected = false;
        try { await owner.save(1, model); } catch { rejected = true; }
        check('stale-writer-rejected', true, rejected, {after: await state()});
        rejected = false;
        try { await secondary.save(0, model); } catch { rejected = true; }
        check('stale-base-rejected', true, rejected, {after: await state()});
        const preserved = await secondary.read();
        check('final-revision-preserved', 1, preserved.revision, {after: await state()});
        check('model-preserved', true,
              JSON.stringify(decode(JSON.stringify(preserved.document))) === JSON.stringify(model));
        await navigator.serviceWorker.ready;
        return {sharedPersistence:'PASS', workerRegistered:true, checks};
      } finally {
        await Promise.all([owner.close(), secondary.close()]);
      }
    }, candidate);
    await context.setOffline(true);
    await page.reload();
    await page.waitForFunction(() => performance.getEntriesByName('db-editor-ready').length > 0);
    assert.deepEqual(errors, []);
    report.attempts.push({candidate, result:'PASS', ...result, offlineReload:true, diagnostics});
  } catch (error) {
    report.attempts.push({candidate, result:'FAIL', error:String(error), errors, diagnostics});
  } finally {
    await context.close();
  }
}
await browser?.close();
appendFileSync(new URL('smoke-attempts.jsonl', results), JSON.stringify(report) + '\n');
// A launch failure must not replace the last candidate-level evidence.
if (browser) writeFileSync(new URL('local-smoke.json', results), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report,null,2));
if (report.attempts.some(x=>x.result!=='PASS')) process.exitCode=1;
