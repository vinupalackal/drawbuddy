/** Browser-only contract shared by the two isolated renderers. */
export function decode(text) {
  if (new TextEncoder().encode(text).length > 24 * 1024 * 1024) throw Error('Backup too large');
  const doc = JSON.parse(text);
  const integer = Number.isSafeInteger;
  if (!doc || doc.schema !== 1 || ![2048, 4096].includes(doc.width) ||
      doc.height !== doc.width || !Array.isArray(doc.strokes) || doc.strokes.length > 15000) {
    throw Error('Unsupported project');
  }
  for (const s of doc.strokes) {
    if (!s || !['ink', 'erase'].includes(s.tool) || typeof s.color !== 'string' ||
        !/^#[0-9a-f]{6}$/i.test(s.color) || !integer(s.width) || s.width < 1 ||
        s.width > 64 || !Array.isArray(s.points) || !s.points.length || s.points.length > 4096) {
      throw Error('Invalid stroke');
    }
    if (s.points.some(p => !Array.isArray(p) || p.length !== 4 || !p.every(integer) ||
        p[0] < 0 || p[0] > doc.width || p[1] < 0 || p[1] > doc.height ||
        p[2] < 0 || p[2] > 100 || p[3] < 0)) throw Error('Invalid stroke point');
  }
  return doc;
}

function connection() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('drawbuddy-bench-v1:' + location.pathname.split('/')[1], 1);
    req.onupgradeneeded = () => req.result.createObjectStore('projects');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function transaction(id, edit) {
  const db = await connection();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('projects', edit ? 'readwrite' : 'readonly');
      const records = tx.objectStore('projects');
      let result;
      let error;
      const req = records.get(id);
      req.onsuccess = () => {
        try {
          result = req.result ?? { revision: 0, owner: '', document: null };
          if (edit) {
            result = edit(result);
            records.put(result, id);
          }
        } catch (e) {
          error = e;
          tx.abort();
        }
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(error ?? tx.error ?? Error('Save interrupted'));
    });
  } finally {
    db.close();
  }
}

export function project(id) {
  const owner = crypto.randomUUID();
  let release;
  let writable = false;
  let generation = 0;
  let acquiring;
  let lockDone = Promise.resolve();
  return {
    read: () => transaction(id),
    acquire() {
      if (writable) return Promise.resolve(true);
      if (!navigator.locks) return Promise.resolve(false);
      if (acquiring) return acquiring;
      const ticket = ++generation;
      acquiring = new Promise((resolve, reject) => {
        lockDone = navigator.locks.request('db:' + location.pathname.split('/')[1] + ':' + id, { ifAvailable: true }, async lock => {
          if (!lock || ticket !== generation) return resolve(false);
          try {
            await transaction(id, old => ({ ...old, owner }));
            if (ticket !== generation) return resolve(false);
            await new Promise(done => {
              release = done;
              writable = true;
              resolve(true);
            });
          } catch (e) {
            reject(e);
          } finally {
            writable = false;
          }
        }).catch(reject);
      }).finally(() => { acquiring = undefined; });
      return acquiring;
    },
    async save(revision, doc, failure) {
      if (!writable) throw Error('Read-only session');
      decode(JSON.stringify(doc));
      return transaction(id, old => {
        if (!writable || old.owner !== owner || old.revision !== revision) throw Error('Stale revision or writer');
        if (failure === 'quota') throw new DOMException('Fixture quota failure', 'QuotaExceededError');
        if (failure === 'abort') throw Error('Fixture interrupted write');
        return { owner, revision: revision + 1, document: doc, previous: old.document };
      });
    },
    close() {
      generation++;
      writable = false;
      release?.();
      release = undefined;
      // The request settles only after the lock callback has finished and the lock is released.
      return lockDone;
    },
  };
}
