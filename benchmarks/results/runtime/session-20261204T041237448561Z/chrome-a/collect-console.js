// Paste into DevTools on the isolated benchmark tab, never a personal site.
(() => {
  if (location.hostname !== '127.0.0.1' || !/^\/(a|b)\//.test(location.pathname)) {
    throw new Error('Open the loopback benchmark first');
  }
  const candidate = location.pathname.split('/')[1];
  const inputs = [];
  const frames = [];
  const errors = [];
  let frame;
  let started;
  const input = event => inputs.push({kind: event.type, pointer: event.pointerType, eventMs: event.timeStamp,
    observedMs: performance.now(), trusted: event.isTrusted});
  const error = event => errors.push(String(event.message ?? event.reason));
  const types = ['pointerdown', 'pointerup', 'pointercancel'];
  function animate(timestamp) {
    frames.push(timestamp);
    if (frames.length < 1200) frame = requestAnimationFrame(animate);
  }
  const download = (name, contents) => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(contents, null, 2)], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const marks = name => performance.getEntriesByName(name).map(
    ({entryType, startTime, duration}) => ({entryType, startTime, duration})
  );
  globalThis.dbEvidence = {
    async capture() {
      const {project} = await import(`/${candidate}/project.js`);
      const record = await project(new URL(location.href).searchParams.get('project') || 'working').read();
      download('capture.json', {candidate, document: record.document, revision: record.revision,
        dpr: devicePixelRatio, viewport: [innerWidth, innerHeight]});
    },
    start() {
      if (started !== undefined) throw new Error('Calibration has already started');
      started = performance.now();
      types.forEach(type => addEventListener(type, input, true));
      addEventListener('error', error);
      addEventListener('unhandledrejection', error);
      frame = requestAnimationFrame(animate);
    },
    finish() {
      cancelAnimationFrame(frame);
      types.forEach(type => removeEventListener(type, input, true));
      removeEventListener('error', error);
      removeEventListener('unhandledrejection', error);
      const submissions = marks('db-render-submitted').filter(entry => entry.startTime >= started);
      download('runtime.json', {
        candidate, userAgent: navigator.userAgent, dpr: devicePixelRatio,
        viewport: [innerWidth, innerHeight], timeOrigin: performance.timeOrigin,
        ready: marks('db-editor-ready'), inputs, submissions, errors,
        inputToSubmissionProbes: inputs.map(event => {
          const next = submissions.find(entry => entry.startTime >= event.observedMs);
          return {inputMs: event.observedMs, nextSubmissionMs: next?.startTime ?? null};
        }),
        autosave: marks('db-autosave').filter(entry => entry.startTime >= started),
        frameCallbackTimestamps: frames,
        presentation: 'unverified; frame callbacks and submission marks are internal estimates',
        rendererResources: performance.getEntriesByType('resource')
          .filter(entry => /canvaskit|skwasm/i.test(entry.name))
          .map(({name, startTime, duration}) => ({name, startTime, duration})),
      });
    }
  };
})();
