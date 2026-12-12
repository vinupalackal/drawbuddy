/** Supplementary automated timing only. Physical gates require separate evidence. */
import { chromium } from 'playwright';
import { appendFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { arch, platform, release } from 'node:os';

const origin = process.env.DB_BENCH_URL ?? 'http://127.0.0.1:8765';
const output = new URL('../results/automated-attempts.jsonl', import.meta.url);
const environment = {platform: platform(), arch: arch(), osRelease: release(), physicalEvidence: false};
function record(result) {
  const line = {schema:1, id:randomUUID(), timestamp:new Date().toISOString(), environment, ...result};
  appendFileSync(output, JSON.stringify(line) + '\n');
}
const recordError = error => String(error.message).split('\n')[0];
let browser;
try {
  browser = await chromium.launch();
} catch (error) {
  record({workload:'browser-launch', phase:'prerequisite', result:'BLOCKED', reason:recordError(error)});
  throw error;
}
const profiles = {
  a: {framework:'React 19.3.1', renderer:'Canvas 2D', candidate:'A'},
  b: {framework:'Flutter 3.47.9', renderer:'CanvasKit (configured, runtime unverified)', candidate:'B1'},
};
try {
  for (let repetition = 0; repetition <= 10; repetition++) {
    for (const candidate of (repetition % 2 ? ['a','b'] : ['b','a'])) {
      const metadata = { ...profiles[candidate], browser: browser.version(), repetition,
        phase: repetition === 0 ? 'warm-up' : 'measured', workload:'local-cold-readiness',
        fixture: 'blank-schema-v1', cache:'fresh-context', network:'unshaped loopback HTTP',
        viewport: {width:1100, height:800}, target: 'supplementary readiness marker, no benchmark gate' };
      const context = await browser.newContext({viewport:metadata.viewport});
      try {
        const page = await context.newPage();
        await page.goto(origin + '/' + candidate + '/', {timeout:30000});
        await page.waitForFunction(() => performance.getEntriesByName('db-editor-ready').length > 0, null, {timeout:30000});
        const readiness = await page.evaluate(() => performance.getEntriesByName('db-editor-ready')[0].startTime);
        record({...metadata, result:'OBSERVED', metrics:{editorReadyMs:readiness}});
      } catch (error) {
        record({...metadata, result:'FAIL', reason:recordError(error)});
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
