import test from 'node:test';
import assert from 'node:assert/strict';
import {decode, project} from '../shared/project.js';

const document = () => ({
  schema: 1, width: 2048, height: 2048,
  strokes: [{tool: 'ink', color: '#243d8f', width: 5, points: [[0, 0, 50, 0], [2048, 2048, 60, 8]]}],
});

test('editable backup preserves the complete logical document', () => {
  assert.deepEqual(decode(JSON.stringify(document())), document());
});

test('unknown schemas and invalid geometry are rejected before project writes', () => {
  for (const change of [
    doc => { doc.schema = 2; },
    doc => { doc.height = 1000; },
    doc => { doc.strokes[0].points[1][0] = 2049; },
    doc => { doc.strokes[0].points[0][2] = 101; },
    doc => { doc.strokes[0].color = 'url(remote)'; },
    doc => { doc.strokes[0].width = 0; },
    doc => { doc.strokes = [null]; },
  ]) {
    const doc = document();
    change(doc);
    assert.throws(() => decode(JSON.stringify(doc)));
  }
  assert.throws(() => decode('{'));
  assert.throws(() => decode(' '.repeat(24 * 1024 * 1024 + 1)), /too large/);
});

test('an unowned session rejects commit before touching browser storage', async () => {
  await assert.rejects(project('test').save(0, document()), /Read-only session/);
});

test('handoff waits for the lock request to settle and preserves revision fencing', async t => {
  const putGlobal = (name, value) => {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else delete globalThis[name];
    });
  };
  const held = new Set();
  putGlobal('location', {pathname: '/a/'});
  putGlobal('navigator', {locks: {
    async request(name, options, callback) {
      assert.equal(options.ifAvailable, true);
      if (held.has(name)) return callback(null);
      held.add(name);
      try {
        return await callback({name});
      } finally {
        // Model lock-manager completion after the callback settles.
        await new Promise(resolve => setImmediate(resolve));
        held.delete(name);
      }
    },
  }});
  const records = new Map();
  putGlobal('indexedDB', {open() {
    const request = {
      result: {
        close() {},
        transaction() {
          let aborted = false;
          const tx = {
            abort() { aborted = true; },
            objectStore() {
              return {
                get(id) {
                  const get = {result: records.get(id)};
                  queueMicrotask(() => {
                    get.onsuccess();
                    if (aborted) tx.onabort();
                    else tx.oncomplete();
                  });
                  return get;
                },
                put(value, id) { records.set(id, structuredClone(value)); },
              };
            },
          };
          return tx;
        },
      },
    };
    queueMicrotask(() => request.onsuccess());
    return request;
  }});
  const owner = project('handoff-probe');
  const secondary = project('handoff-probe');
  try {
    assert.equal(await owner.acquire(), true);
    assert.equal(await secondary.acquire(), false);
    const model = document();
    const committed = await owner.save(0, model);
    await assert.rejects(owner.save(1, model, 'quota'), {name: 'QuotaExceededError'});
    await assert.rejects(owner.save(1, model, 'abort'), /interrupted write/);

    const release = owner.close();
    assert.equal(await secondary.acquire(), false, 'release signal alone is not a completed handoff');
    await release;
    assert.equal(await secondary.acquire(), true, 'handoff after completed release');
    assert.notEqual((await secondary.read()).owner, committed.owner);
    await assert.rejects(owner.save(1, model), /Read-only session/);
    await assert.rejects(secondary.save(0, model), /Stale revision or writer/);
    assert.equal((await secondary.read()).revision, 1);
    assert.deepEqual((await secondary.read()).document, model);
    assert.equal((await secondary.save(1, model)).revision, 2);
  } finally {
    await Promise.all([owner.close(), secondary.close()]);
  }
});
