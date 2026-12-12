// Test-only evidence for v1 project envelopes and the recovery target.
import assert from 'node:assert/strict';

export function backupChecksum(project) {
  let crc=0xffffffff;
  for (const byte of Buffer.from(project)) {
    crc^=byte;
    for (let i=0;i<8;i++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  return ((crc^0xffffffff)>>>0).toString(16).padStart(8,'0');
}

function checkedPayload(text) {
  const envelope=JSON.parse(text);
  assert.equal(typeof envelope.project,'string','Stored project payload missing');
  assert.equal(envelope.crc32,backupChecksum(envelope.project),'Stored project checksum differs');
  const project=JSON.parse(envelope.project);
  assert.equal(project.schema,1,'Unexpected fixture schema');
  return project;
}

export function identifyRecovery(rows,id,head) {
  assert(head && head.id===id,'Recovery head missing or mismatched');
  const current=checkedPayload(head.text);
  const previous=checkedPayload(head.previous);
  assert.equal(current.id,id);
  assert.equal(current.name,head.name);
  assert.equal(current.revision,head.revision);
  assert.equal(previous.id,id);
  assert.equal(previous.revision,head.revision-1,'Predecessor must be adjacent');
  const matches=rows.filter(row=>row.name===head.name && row.revision===head.revision);
  assert.equal(matches.length,1,'Gallery target must be unambiguous');
  assert.equal(matches[0].id,id,'Gallery target must be the selected project');
  return {id,name:head.name,revision:head.revision,predecessorRevision:previous.revision};
}

// Executed in the browser. Recheck the snapshot inside the write transaction
// so a stale test setup cannot corrupt a newer project revision.
export function injectRecoveryFault(head) {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('draw-buddy-projects',1);
    request.onupgradeneeded=()=>request.transaction.abort();
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result;
      const tx=db.transaction('projects','readwrite');
      const table=tx.objectStore('projects');
      const read=table.get(head.id);
      let changed=false;
      read.onsuccess=()=>{
        const actual=read.result;
        if (!actual || ['id','name','revision','text','previous'].some(key=>actual[key]!==head[key])) {
          tx.abort();
          return;
        }
        table.put({...actual,text:'corrupt'});
        changed=true;
      };
      tx.oncomplete=()=>{db.close();resolve(changed);};
      tx.onabort=()=>{db.close();reject(tx.error ?? Error('Recovery fixture changed before fault injection'));};
    };
  });
}
