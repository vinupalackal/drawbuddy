import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {keyboardFocus,verifyThemeRadioGroup,exitThemeRadioGroup} from './keyboard_acceptance.mjs';
import {webdriverKeyActions} from '../../benchmarks/react-canvas/capture.mjs';

test('radio journey uses one Tab stop and proves checked choices in both directions',async ()=>{
  const choices=['System theme','Light theme','Dark theme'];
  let selected=0, focus='Back';
  const keys=[], verified=[];
  let firstTabPending=true;
  let forwardExitStarted=false;
  async function press(key) {
    keys.push(key);
    if (key==='Tab' && firstTabPending) {
      firstTabPending=false;
      return;
    }
    if (key==='Tab') {
      if (focus==='Back') {
        focus=choices[selected];
      } else if (!forwardExitStarted) {
        focus='Light theme'; // DOM focus advances without selecting Light.
        forwardExitStarted=true;
      } else {
        focus='Back';
      }
    }
    if (key==='ArrowDown') focus=choices[++selected];
    if (key==='ArrowUp') focus=choices[--selected];
    if (key==='Shift+Tab') focus='Back';
  }
  const exits=await verifyThemeRadioGroup({
    reach:async (label,{maxTabs}={})=>{
      if (label==='System theme') {
        assert.equal(maxTabs,8);
        for (let count=0;count<maxTabs && focus!==label;count++) await press('Tab');
      }
      assert.equal(focus,label);
    },
    press,
    waitFocus:async expected=>{
      if (expected!==null) assert.equal(focus,expected);
      return {role:choices.includes(focus)?'radio':'button'};
    },
    readFocus:async ()=>({name:focus,role:choices.includes(focus)?'radio':'button',documentFocused:true}),
    verifyChoice:async label=>{
      assert.equal(label,choices[selected]);
      verified.push(label);
    },
  });
  assert.deepEqual(keys,['Tab','Tab','ArrowDown','ArrowDown','Space','ArrowUp','ArrowUp','Tab','Tab','Tab','Shift+Tab']);
  assert.equal(exits.forward.steps,2);
  assert.equal(exits.reverse.steps,1);
  assert.deepEqual(verified,['System theme','Light theme','Dark theme','Dark theme','Light theme','System theme','System theme','System theme']);
});

test('per-key focus data resolves the shadow leaf and omits body text',()=>{
  const attributes={'aria-labelledby':'label',role:'radio','aria-checked':'true'};
  const leaf={localName:'flt-semantics',getAttribute:key=>attributes[key]??null,
    getRootNode:()=>({getElementById:()=>({textContent:' Dark   theme '})})};
  const body={localName:'body',textContent:'Do not capture the whole page',getAttribute:()=>null,getRootNode:()=>null};
  const document={activeElement:{localName:'flutter-view',shadowRoot:{activeElement:leaf}},hasFocus:()=>true};
  const read=()=>JSON.parse(JSON.stringify(runInNewContext(`(${keyboardFocus})()`,{document})));
  assert.deepEqual(read(),{name:'Dark theme',role:'radio',path:['flutter-view','flt-semantics'],
    checked:'true',documentFocused:true});
  document.activeElement=body;
  assert.equal(read().name,'');
});

test('Safari releases Shift after reverse Tab and sends native radio keys',()=>{
  assert.deepEqual(webdriverKeyActions('Shift+Tab').map(x=>[x.type,x.value]),[
    ['keyDown','\uE008'],['keyDown','\uE004'],['keyUp','\uE004'],['keyUp','\uE008'],
  ]);
  assert.equal(webdriverKeyActions('ArrowDown')[0].value,'\uE015');
  assert.equal(webdriverKeyActions('ArrowUp')[0].value,'\uE013');
  assert.equal(webdriverKeyActions('Space')[0].value,'\uE00D');
});

test('a trap, document blur, or anonymous focus never proves radio exit',async ()=>{
  for (const observation of [
    {name:'Light theme', role:'radio', documentFocused:true},
    {name:'Back', role:'button', documentFocused:false},
    {name:'', role:null, documentFocused:true},
  ]) {
    let delivered=0;
    await assert.rejects(exitThemeRadioGroup({
      press:async ()=>{delivered++;},readFocus:async ()=>observation,
    },'Tab'),/did not move keyboard focus/);
    assert.equal(delivered,8);
  }
});
