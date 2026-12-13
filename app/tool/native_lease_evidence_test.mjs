import assert from 'node:assert/strict';
import {test} from 'node:test';
import {crc32} from 'node:zlib';
import {documentEvidence,verifyNativeLease} from './native_lease_evidence.mjs';

const identity='app.drawbuddy.acceptance.r123456789abc';
const project='a'.repeat(32);
function envelope(revision,strokes,name='Synthetic') {
  const document=JSON.stringify({schema:1,id:project,revision,name,
    layers:[{strokes:strokes.map(id=>({id}))}]});
  return JSON.stringify({project:document,crc32:crc32(Buffer.from(document)).toString(16).padStart(8,'0')});
}
function fixture(scenario) {
  const head=(revision,strokes,owner,until,previous=null)=>({
    ...documentEvidence(envelope(revision,strokes)),owner,until,previous,
  });
  const before=head(0,[],'writer-1',30000);
  const baseline=head(1,['stroke-1'],'writer-1',30001,before.checksum);
  const resumed={...baseline,until:scenario==='N15'?61000:31000};
  const final=scenario==='N15'?{...resumed,until:62000}:
    head(2,['stroke-1','stroke-2'],'writer-1',32000,baseline.checksum);
  const attempt=(snapshot,writer,at)=>({writer,at,status:'conflict',
    reason:'Editing ownership expired or changed.',before:snapshot,after:snapshot,identicalBytes:true,
    candidate:envelope(snapshot.revision+1,snapshot.strokes,'Different name')});
  const events=[baseline,resumed,final].map((after,index)=>({identity,project,
    op:index===0 || (index===2&&scenario==='N16')?'save':'acquire',
    before:[before,baseline,resumed][index],after,started:after.until-30000,
    finished:after.until-30000,status:'ok',writer:'writer-1',
    competing:attempt(after,'writer-2',after.until-30000)}));
  if (scenario==='N15') events[1].expired=attempt(baseline,'writer-1',31000);
  const checkpoints=events.map(({after},index)=>({project,revision:after.revision,checksum:after.checksum,
    ink:after.strokes.length,stage:['baseline','resumed-1',scenario==='N15'?'resumed-2':'edited'][index]}));
  return structuredClone({identity,scenario,events,checkpoints,final:{...final,ownerPresent:true}});
}

test('N15 expires and reacquires; independent N16 advances revision with fencing',()=>{
  for (const scenario of ['N15','N16']) {
    const result=verifyNativeLease(fixture(scenario));
    assert.equal(result.status,'PASS');
    assert.equal(result.leaseEvidence.checks.some(check=>check.id==='LEASE-EXP'),scenario==='N15');
  }
});

test('lease validator rejects inconsistent and incomplete fencing evidence',()=>{
  for (const [label,mutate] of Object.entries({
    'missing writer':x=>delete x.events[0].writer,
    'different owner':x=>x.events[1].after.owner='writer-9',
    'invalid expiration':x=>x.events[0].after.until=x.events[0].finished,
    'did not expire':x=>x.events[1].before.until=x.events[1].started+1,
    'no expired attempt':x=>delete x.events[1].expired,
    'expired writer identity mismatch':x=>x.events[1].expired.writer='writer-5',
    'competitor is active writer':x=>x.events[0].competing.writer='writer-1',
    'attempt missing':x=>delete x.events[0].competing,
    'wrong rejection':x=>x.events[0].competing.reason='The saved revision changed.',
    'invalid candidate':x=>x.events[0].competing.candidate='{}',
    'cross project':x=>x.events[1].project='b'.repeat(32),
    'mutated bytes':x=>x.events[0].competing.identicalBytes=false,
    'wrong checksum':x=>x.checkpoints[1].checksum='deadbeef',
    'wrong revision':x=>x.final.revision++,
    'changed strokes':x=>x.final.strokes=['replacement'],
    'changed predecessor':x=>x.final.previous='deadbeef',
    'missing persisted owner':x=>delete x.final.ownerPresent,
    'missing resume evidence':x=>x.events.pop(),
    'missing lifecycle checkpoint':x=>x.checkpoints.pop(),
    'missing final snapshot':x=>delete x.final,
    'candidate does not change project name':x=>x.events[0].competing.candidate=envelope(2,['stroke-1']),
  })) {
    const input=fixture('N15');
    mutate(input);
    assert.equal(verifyNativeLease(input).status,'FAIL',label);
  }
  assert.equal(verifyNativeLease({...fixture('N16'),events:[]}).status,'BLOCKED_UNAVAILABLE');
});
