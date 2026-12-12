import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {backupChecksum,identifyRecovery,injectRecoveryFault} from './recovery_acceptance.mjs';

const envelope=(id,name,revision)=>{
  const project=JSON.stringify({schema:1,id,name,revision});
  return JSON.stringify({project,crc32:backupChecksum(project)});
};
const original={
  id:'original',name:'Untitled web',revision:11,
  text:envelope('original','Untitled web',11),
  previous:envelope('original','Untitled',10),
};
const imported={
  id:'imported',name:'Untitled web',revision:1,
  text:envelope('imported','Untitled web',1),
  previous:envelope('imported','Untitled web',0),
};

test('integrated recovery targets the older same-title original after backup import',()=>{
  assert.deepEqual(identifyRecovery([imported,original],original.id,original),
    {id:'original',name:'Untitled web',revision:11,predecessorRevision:10});
  assert.throws(()=>identifyRecovery([imported,original],original.id,imported),/mismatched/);
  assert.throws(()=>identifyRecovery([imported,original,{...original,id:'duplicate'}],original.id,original),
    /unambiguous/);
});

test('recovery refuses an invalid, foreign or nonadjacent predecessor',()=>{
  for (const [previous,error] of [
    [imported.previous,/imported/],
    [envelope('original','Untitled',9),/adjacent/],
    [original.previous.replace('"crc32":"','"crc32":"wrong'),/checksum/],
  ]) {
    assert.throws(()=>identifyRecovery([original],original.id,{...original,previous}),error);
  }
});

test('fault transaction refuses a changed head and preserves unrelated data and the predecessor',async ()=>{
  const rows=new Map([[original.id,{...original}],[imported.id,{...imported}]]);
  const indexedDB={open(){
    const opening={result:{close(){},transaction(){
      let aborted=false;
      const tx={
        objectStore(){return {
          get(id){
            const reading={result:rows.get(id)};
            queueMicrotask(()=>{
              reading.onsuccess();
              if (!aborted) tx.oncomplete();
            });
            return reading;
          },
          put(row){rows.set(row.id,structuredClone(row));},
        };},
        abort(){aborted=true;queueMicrotask(()=>tx.onabort());},
      };
      return tx;
    }}};
    queueMicrotask(()=>opening.onsuccess());
    return opening;
  }};
  const inject=runInNewContext(`(${injectRecoveryFault})`,{indexedDB});
  await assert.rejects(inject({...original,revision:10}),/changed/);
  assert.deepEqual(rows.get(original.id),original);
  assert.equal(await inject(original),true);
  assert.deepEqual(rows.get(original.id),{...original,text:'corrupt'});
  assert.deepEqual(rows.get(imported.id),imported);
});
