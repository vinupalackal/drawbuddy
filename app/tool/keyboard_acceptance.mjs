// Runs in the browser. Record leaf focus rather than page or stylesheet text.
export function keyboardFocus() {
  let element=document.activeElement;
  const path=[];
  while (element) {
    path.push(element.localName);
    const child=element.shadowRoot?.activeElement;
    if (!child) break;
    element=child;
  }
  const role=element?.getAttribute('role') ?? null;
  const root=element?.getRootNode();
  const labelled=element?.getAttribute('aria-labelledby')?.split(/\s+/)
    .map(id=>root?.getElementById?.(id)?.textContent ?? '').join(' ');
  const name=labelled || element?.getAttribute('aria-label') ||
    (role || ['button','a','input'].includes(element?.localName) ? element?.textContent : '');
  return {name:(name??'').replace(/\s+/g,' ').trim(),role,path,
    checked:element?.getAttribute('aria-checked') ?? null,
    documentFocused:document.hasFocus()};
}

export async function exitThemeRadioGroup({press,readFocus}, key) {
  // The web semantics DOM can expose unchecked radios as intermediate Tab stops.
  // Require a known control on this route, not an anonymous or off-document target.
  for (let count=0;count<8;count++) {
    await press(key);
    const focus=await readFocus();
    if (focus.documentFocused && focus.role==='button' && focus.name==='Back') {
      return {key,steps:count+1,focus};
    }
  }
  throw Error(`${key} did not move keyboard focus from the theme group to Settings Back`);
}

export async function verifyThemeRadioGroup({press,reach,waitFocus,readFocus,verifyChoice}) {
  // Confirm the group is rendered and its initial selection is known before
  // navigating from the route's Back button.
  await verifyChoice('System theme');
  await reach('Back');
  await reach('System theme', {maxTabs: 8});
  await press('ArrowDown');
  await waitFocus('Light theme');
  await verifyChoice('Light theme');
  await press('ArrowDown');
  await waitFocus('Dark theme');
  await verifyChoice('Dark theme');
  // These non-toggleable radios keep their selection when Space is pressed.
  await press('Space');
  await waitFocus('Dark theme');
  await verifyChoice('Dark theme');
  await press('ArrowUp');
  await waitFocus('Light theme');
  await verifyChoice('Light theme');
  await press('ArrowUp');
  await waitFocus('System theme');
  await verifyChoice('System theme');
  const forward=await exitThemeRadioGroup({press,readFocus},'Tab');
  await verifyChoice('System theme');
  await reach('System theme', {maxTabs: 8});
  const reverse=await exitThemeRadioGroup({press,readFocus},'Shift+Tab');
  await verifyChoice('System theme');
  return {forward,reverse};
}
