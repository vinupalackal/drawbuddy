import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

let now = 1000;
let failWrite = false;
let committed = {projects: new Map(), writers: new Map()};
const db = {
  createObjectStore() {},
  transaction() {
    const staged = {projects: new Map(committed.projects), writers: new Map(committed.writers)};
    const tx = {
      error: null,
      abort() { tx.error ??= new Error('aborted'); queueMicrotask(() => tx.onabort()); },
      objectStore(name) {
        const data = staged[name];
        return {
          get(id) {
            const req = {result: data.get(id)};
            queueMicrotask(() => req.onsuccess());
            return req;
          },
          add(value) { data.set(value.id, value); },
          put(value) {
            if (failWrite && name === 'projects') {
              tx.error = {name: 'QuotaExceededError'};
              tx.abort();
            } else {
              data.set(value.id, value);
            }
          },
          delete(id) { data.delete(id); },
        };
      },
    };
    setImmediate(() => {
      if (tx.error) return;
      committed = staged;
      tx.oncomplete();
    });
    return tx;
  },
};
const context = vm.createContext({
  Date: {now: () => now},
  indexedDB: {open() {
    const request = {result: db};
    queueMicrotask(() => request.onsuccess());
    return request;
  }},
});
vm.runInContext(readFileSync(new URL('../web/project_store.js', import.meta.url),'utf8'),context);
const call = async (op,fields={}) => JSON.parse(await context.drawBuddyProjects(JSON.stringify({op,id:'p',...fields})));
const row = revision => ({id:'p',revision,text:`revision-${revision}`});
assert.equal((await call('create',{row:row(0)})).status,'ok');
assert.equal((await call('acquire',{token:'a'})).status,'ok');
assert.equal((await call('acquire',{token:'b'})).status,'conflict');
failWrite=true;
const quota=await call('save',{token:'a',revision:0,row:row(1)});
assert.deepEqual(quota,{status:'storageFailure',message:'Storage is full. Export a backup before closing.'});
assert.deepEqual((await call('read')).value,row(0));
assert.equal((await call('acquire',{token:'b'})).status,'conflict');
failWrite=false;
assert.equal((await call('save',{token:'a',revision:0,row:row(1)})).status,'ok');
assert.equal((await call('read')).value.previous,'revision-0');
assert.equal((await call('save',{token:'a',revision:0,row:row(1)})).status,'conflict');
now+=30001;
assert.equal((await call('acquire',{token:'b'})).status,'ok');
assert.equal((await call('release',{token:'a'})).status,'ok');
assert.equal((await call('save',{token:'a',revision:1,row:row(2)})).status,'conflict');
assert.equal((await call('save',{token:'b',revision:1,row:row(2)})).status,'ok');
assert.equal((await call('delete',{token:'b',revision:1})).status,'conflict');
assert.equal((await call('delete',{token:'b',revision:2})).status,'ok');
assert.equal((await call('read')).value,null);
console.log('15 project-store assertions passed with mocked IndexedDB; actual-browser behavior remains unverified.');
