// Evidence input for a future atomic provisioning worker. Does not activate a cache.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { webRelease } from './release_inventory.mjs';

const args=process.argv.slice(2);
const verify=args[0]==='--verify';
if (args.length!==(verify?2:1) || !args.at(-1) || args.at(-1).startsWith('--')) {
  throw Error('Usage: prepare_offline_release.mjs [--verify] INVENTORY_FILE');
}
const web=fileURLToPath(new URL('../build/web/',import.meta.url));
const inventory={
  inventorySchema:1,
  projectSchema:1,
  // Authored starter content is currently bundled in the compiled application.
  contentDelivery:'bundled',
  activation:'NOT_IMPLEMENTED',
  ...await webRelease(web),
};
if (verify) {
  const recorded=JSON.parse(await readFile(args[1],'utf8'));
  assert.deepEqual(recorded,inventory,'Offline release inventory differs from the current bundle');
  console.log(`Verified ${Object.keys(inventory.files).length} files for ${inventory.release}`);
} else {
  await writeFile(args[0],JSON.stringify(inventory,null,2)+'\n',{flag:'wx'});
}
