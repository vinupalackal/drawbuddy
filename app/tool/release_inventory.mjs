import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

export const digest = data => createHash('sha256').update(data).digest('hex');

async function releaseFiles(folder, prefix='') {
  const files={};
  for (const entry of (await readdir(folder)).sort()) {
    const path=join(folder,entry);
    const name=prefix+entry;
    const info=await lstat(path);
    if (info.isDirectory()) Object.assign(files,await releaseFiles(path,name+'/'));
    else if (info.isFile()) files[name]=digest(await readFile(path));
  }
  return files;
}

export async function webRelease(web) {
  const files=await releaseFiles(web);
  for (const asset of ['index.html','flutter_bootstrap.js','main.dart.js','project_store.js','image_export.js']) {
    if (!files[asset]) throw Error(`Missing release asset: ${asset}`);
  }
  return {files,release:digest(JSON.stringify(files))};
}
