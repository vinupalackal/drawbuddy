/* Local project store. Request success is provisional until transaction.complete. */
(() => {
  const leaseMs = 30000;
  let database;
  function open() {
    database ??= new Promise((resolve, reject) => {
      const req = indexedDB.open('draw-buddy-projects', 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore('projects', {keyPath: 'id'});
        req.result.createObjectStore('writers', {keyPath: 'id'});
      };
      req.onsuccess = () => {
        req.result.onversionchange = () => { req.result.close(); database = undefined; };
        resolve(req.result);
      };
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('Close older Draw Buddy tabs and retry.'));
    }).catch(error => { database = undefined; throw error; });
    return database;
  }

  const ok = value => ({status: 'ok', value});
  const conflict = message => ({status: 'conflict', message});
  function transaction(db, mode, work) {
    return new Promise((resolve, reject) => {
      const stores = ['projects','writers'];
      let tx;
      if (mode === 'readwrite') {
        try { tx = db.transaction(stores, mode, {durability:'strict'}); }
        catch (error) {
          if (!(error instanceof TypeError)) throw error;
          tx = db.transaction(stores, mode);
        }
      } else { tx = db.transaction(stores, mode); }
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error ?? new Error('Local transaction interrupted.'));
      const respond = value => { result = value; };
      const read = (store, id, next) => {
        const req = store.get(id);
        req.onsuccess = () => {
          try { next(req.result); } catch (error) { reject(error); tx.abort(); }
        };
      };
      try { work(tx.objectStore('projects'), tx.objectStore('writers'), respond, read); }
      catch (error) { reject(error); tx.abort(); }
    });
  }

  async function run(request) {
    const {op, id, token, revision, row} = request;
    const db = await open();
    const mode = ['list','read'].includes(op) ? 'readonly' : 'readwrite';
    return transaction(db, mode, (projects, writers, respond, read) => {
      if (op === 'list') {
        const entries = [];
        const cursor = projects.openCursor();
        cursor.onsuccess = () => {
          const item = cursor.result;
          if (!item) { respond(ok(entries)); return; }
          const {id,name,modified,revision} = item.value;
          entries.push({id,name,modified,revision});
          item.continue();
        };
        return;
      }
      read(projects, id, current => {
        if (op === 'read') { respond(ok(current ?? null)); return; }
        if (op === 'create') {
          if (current) { respond(conflict('Project already exists.')); return; }
          if (row.id !== id || row.revision !== 0) throw Error('Invalid new project.');
          projects.add(row);
          respond(ok(null));
          return;
        }
        read(writers, id, writer => {
          const now = Date.now();
          const owns = !!token && writer?.token === token && writer.until > now;
          if (op === 'release') {
            if (writer?.token === token) writers.delete(id);
            respond(ok(null));
            return;
          }
          if (!current) { respond(conflict('Project no longer exists.')); return; }
          if (op === 'acquire') {
            if (writer && writer.until > now && !owns) {
              respond(conflict('This project is open for editing in another tab.'));
              return;
            }
            writers.put({id,token,until:now + leaseMs});
            respond(ok(current));
            return;
          }
          if (!owns) { respond(conflict('Editing ownership expired or changed.')); return; }
          if (op === 'renew') {
            writers.put({id,token,until:now + leaseMs});
            respond(ok(null));
            return;
          }
          if (current.revision !== revision) {
            respond(conflict('The saved revision changed.'));
            return;
          }
          if (op === 'delete') {
            projects.delete(id);
            writers.delete(id);
          } else if (op === 'save') {
            if (row.id !== id || row.revision !== revision + 1) throw Error('Invalid next revision.');
            projects.put({...row, previous: current.text});
            writers.put({id,token,until:now + leaseMs});
          } else {
            throw Error('Unsupported project operation.');
          }
          respond(ok(null));
        });
      });
    });
  }

  globalThis.drawBuddyProjects = async text => {
    try { return JSON.stringify(await run(JSON.parse(text))); }
    catch (error) {
      const message = error.name === 'QuotaExceededError'
        ? 'Storage is full. Export a backup before closing.'
        : error.message || 'Local storage is unavailable.';
      return JSON.stringify({status: 'storageFailure', message});
    }
  };

  globalThis.drawBuddyPickBackup = limit => new Promise((resolve, reject) => {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = '.drawbuddy,.json';
    picker.hidden = true;
    document.body.append(picker);
    picker.oncancel = () => { picker.remove(); resolve(null); };
    picker.onchange = async () => {
      try {
        const selected = picker.files?.[0];
        if (!selected) { resolve(null); return; }
        if (selected.size > limit) throw new Error('Backup exceeds the import limit.');
        const bytes = await selected.arrayBuffer();
        resolve(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
      } catch (error) { reject(error); }
      finally { picker.remove(); }
    };
    try { picker.click(); } catch (error) { picker.remove(); reject(error); }
  });

  function warnUnsaved(event) {
    event.preventDefault();
    event.returnValue = '';
  }
  globalThis.drawBuddyUnsaved = dirty => {
    if (dirty) addEventListener('beforeunload',warnUnsaved);
    else removeEventListener('beforeunload',warnUnsaved);
  };

  globalThis.drawBuddyDownloadBackup = (name, text) => {
    const url = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
})();
