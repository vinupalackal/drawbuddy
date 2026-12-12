// Serialized into either installed browser. Keep external dependencies out.
export function semanticInventory(options) {
  const {label='',partial=false,projectRow=false,button=false,revision}=options ?? {};
  const roots=[document];
  const controls=[];
  const viewport={width:innerWidth,height:innerHeight,dpr:devicePixelRatio};
  const normalize=text=>text.replace(/\s+/g,' ').trim();
  const expected=normalize(label);
  for (const root of roots) {
    for (const element of root.querySelectorAll('*')) {
      if (element.shadowRoot) roots.push(element.shadowRoot);
      const tag=element.tagName.toLowerCase();
      const role=element.getAttribute('role');
      const labelledBy=element.getAttribute('aria-labelledby')?.split(/\s+/)
        .map(id=>root.getElementById(id)?.textContent ?? '').join(' ');
      const aria=normalize(labelledBy || element.getAttribute('aria-label') || '');
      if (!role && !aria && !['flt-semantics','input','textarea','button'].includes(tag)) continue;
      const name=normalize(aria || element.getAttribute('placeholder') ||
        element.getAttribute('aria-valuetext') || element.textContent);
      if (!name) continue;
      const {left,top,right,bottom,width,height}=element.getBoundingClientRect();
      const visibleLeft=Math.max(0,left), visibleTop=Math.max(0,top);
      const visibleRight=Math.min(innerWidth,right), visibleBottom=Math.min(innerHeight,bottom);
      const style=getComputedStyle(element);
      const rejection=element.closest('[aria-hidden="true"],[inert]') ? 'hidden semantics' :
        style.visibility==='hidden' || style.visibility==='collapse' || style.display==='none' ? 'hidden style' :
        width<=0 || height<=0 ? 'empty bounds' :
        visibleRight-visibleLeft<1 || visibleBottom-visibleTop<1 ? 'outside viewport' : null;
      controls.push({name,role,tag,left,top,width,height,rejection,
        checked:element.getAttribute('aria-checked'),
        match: projectRow ? name.startsWith(expected) &&
          /^Saved revision (\d+)(?:\s|$)/.test(name.slice(expected.length).trimStart()) &&
          (revision===undefined || Number(/^Saved revision (\d+)/.exec(name.slice(expected.length).trimStart())[1])===revision) :
          button ? name===expected && (role==='button' || tag==='button') :
          partial ? name.includes(expected) : name===expected,
        x:Math.floor((visibleLeft+visibleRight)/2),y:Math.floor((visibleTop+visibleBottom)/2)});
    }
  }
  const candidates=controls.filter(control=>control.match && !control.rejection);
  // Prefer an actual control over a duplicate text-only semantic node.
  const interactive=control=>['button','radio','option','menuitem','combobox','switch','checkbox'].includes(control.role) ||
    control.tag==='button';
  candidates.sort((a,b)=>Number(interactive(b))-Number(interactive(a)) ||
    a.width*a.height-b.width*b.height);
  return {viewport,controls,target:candidates[0]??null};
}

// Sample the same real button after its route transition. Never substitute a fixed edge coordinate.
export function settledButton(previous, current, viewport) {
  if (!current || current.left<0 || current.top<0 ||
      current.left+current.width>viewport.width || current.top+current.height>viewport.height ||
      current.width>80 || current.height>80 || !previous) return null;
  return ['left','top','width','height'].every(key=>Math.abs(current[key]-previous[key])<=0.5)
    ? current : null;
}
