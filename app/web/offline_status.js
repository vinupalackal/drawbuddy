(() => {
  const output=document.querySelector('#offline-status');
  const workers=navigator.serviceWorker;
  const show=(state,message)=>{
    output.dataset.state=state;
    output.textContent=message;
  };
  if (!workers) return show('not-provisioned','Offline unavailable in this browser context');

  let registration;
  let failure=false;
  let refreshId=0;
  async function refresh() {
    const id=++refreshId;
    if (!registration) return;
    if (registration.waiting && registration.active) {
      return show('update-deferred','Update available. Save your work and close all Draw Buddy tabs to apply it.');
    }
    if (registration.installing) {
      return show(registration.active?'update-available':'provisioning',
        registration.active?'Downloading update':'Preparing offline use');
    }
    if (failure) return show(registration.active?'update-failed':'provisioning-failed',
      registration.active?'Update failed. Current version kept.':'Offline setup failed');
    const controller=workers.controller;
    if (!controller) return show('not-provisioned',registration.active
      ? 'Save your work and reopen Draw Buddy to use offline mode.' : 'Offline setup incomplete');
    if (!controller.scriptURL.endsWith('/draw-buddy-worker.js')) {
      return show('not-provisioned','Another worker controls this tab');
    }
    const result=await new Promise(resolve=>{
      const channel=new MessageChannel();
      const complete=value=>{
        clearTimeout(timer);
        channel.port1.close();
        resolve(value);
      };
      const timer=setTimeout(()=>complete(null),5000);
      channel.port1.onmessage=event=>complete(event.data);
      try { controller.postMessage('draw-buddy-offline-status',[channel.port2]); }
      catch { complete(null); }
    });
    if (id!==refreshId) return;
    output.dataset.release=result?.release ?? '';
    show(result?.ready?'offline-ready':'provisioning-failed',
      result?.ready?'Offline ready':'Offline resources are incomplete');
  }
  function watch(worker) {
    worker?.addEventListener('statechange',()=>{
      if (worker.state==='redundant') failure=true;
      void refresh();
    });
  }
  workers.addEventListener('controllerchange',()=>void refresh());
  workers.addEventListener('message',event=>{
    if (event.data?.type==='draw-buddy-install-failed') { failure=true; void refresh(); }
  });
  void (async ()=>{
    try {
      const existing=await workers.getRegistration();
      if (existing && [existing.active,existing.waiting,existing.installing].some(worker=>
        worker && !worker.scriptURL.endsWith('/draw-buddy-worker.js'))) {
        return show('not-provisioned','A different offline worker is registered for this address');
      }
      registration=existing ?? await workers.register('./draw-buddy-worker.js',{updateViaCache:'none'});
      registration.addEventListener('updatefound',()=>{
        failure=false;
        watch(registration.installing);
        void refresh();
      });
      watch(registration.installing);
      await refresh();
      if (existing && navigator.onLine) void registration.update().catch(()=>{});
    } catch {
      show('provisioning-failed','Offline setup failed');
    }
  })();
})();
