import { decode, project } from './project.js';

export function session(onChange) {
  let id = new URLSearchParams(location.search).get('project') || 'working';
  let store = project(id);
  let revision = 0;
  let doc = { schema: 1, width: 2048, height: 2048, strokes: [] };
  let back = [];
  let forward = [];
  let status = 'Opening';
  let writes = Promise.resolve();
  let dirty = false;

  function emit() { onChange(doc, status); }

  async function open() {
    const owner = await store.acquire();
    const value = await store.read();
    revision = value.revision;
    if (value.document) {
      try {
        doc = decode(JSON.stringify(value.document));
      } catch (error) {
        if (!value.previous) throw error;
        doc = decode(JSON.stringify(value.previous));
      }
    }
    status = owner ? 'Ready' : 'Read only — another tab or unsupported locking';
    emit();
  }

  function commit(next) {
    doc = next;
    dirty = true;
    const start = performance.now();
    status = 'Saving';
    emit();
    const target = store;
    writes = writes.then(async () => {
      try {
        const save = await target.save(revision, next);
        revision = save.revision;
        if (next === doc) dirty = false;
        status = 'Saved';
        performance.measure('db-autosave', { start, end: performance.now() });
      } catch (error) {
        status = 'Unsaved — ' + error.message;
      }
      emit();
    });
    return writes;
  }

  addEventListener('pagehide', () => { void store.close(); });
  addEventListener('pageshow', event => {
    if (event.persisted) {
      status = 'Read only — reopen or download this copy';
      emit();
    }
  });
  addEventListener('beforeunload', event => {
    if (dirty) {
      event.preventDefault();
      event.returnValue = '';
    }
  });

  return {
    open,
    get: () => doc,
    apply(stroke) {
      back.push(doc);
      if (back.length > 100) back.shift();
      forward = [];
      return commit({ ...doc, strokes: [...doc.strokes, stroke] });
    },
    undo() {
      if (back.length) {
        forward.push(doc);
        return commit(back.pop());
      }
    },
    redo() {
      if (forward.length) {
        back.push(doc);
        return commit(forward.pop());
      }
    },
    async restore(text) {
      const restored = decode(text);
      await writes;
      await store.close();
      id = crypto.randomUUID();
      const url = new URL(location.href);
      url.searchParams.set('project', id);
      history.replaceState(null, '', url);
      store = project(id);
      if (!await store.acquire()) throw Error('Cannot acquire new project');
      revision = 0;
      back = [];
      forward = [];
      await commit(restored);
    },
    async release() {
      await writes;
      if (dirty) throw Error('Download unsaved work before releasing');
      await store.close();
      status = 'Read only — writer released';
      emit();
    },
  };
}

export function download(doc) {
  const blob = new Blob([JSON.stringify(doc)], { type: 'application/json' });
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = 'drawing.drawbuddy.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
