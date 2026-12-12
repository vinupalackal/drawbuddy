import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { webRelease, digest } from './release_inventory.mjs';

const web=process.env.DRAW_BUDDY_WEB_DIR
  ? resolve(process.env.DRAW_BUDDY_WEB_DIR) : fileURLToPath(new URL('../build/web/',import.meta.url));
const staging=await readFile(new URL('./offline_candidate.mjs',import.meta.url),'utf8');
const worker=await readFile(new URL('./offline_worker.js',import.meta.url),'utf8');
const {files}=await webRelease(web);
delete files['draw-buddy-worker.js'];
delete files['flutter_service_worker.js'];
// Flutter’s generated legacy stub can force navigation when installed.
await rm(join(web,'flutter_service_worker.js'),{force:true});
// Include implementation identity so two different workers never mutate the same cache.
const implementation=digest(staging+worker);
files['offline-worker-version.txt']=digest(implementation);
const inventory={inventorySchema:1,projectSchema:1,workerProtocol:1,contentCompatibility:1,
  contentDelivery:'bundled',files:Object.fromEntries(Object.entries(files).sort(([a],[b])=>a<b?-1:a>b?1:0))};
inventory.release=digest(JSON.stringify(inventory.files));
await writeFile(join(web,'offline-worker-version.txt'),implementation);
await writeFile(join(web,'draw-buddy-worker.js'),
  `const inventory=${JSON.stringify(inventory)};\n`+staging.replace('export async function','async function')+worker);
