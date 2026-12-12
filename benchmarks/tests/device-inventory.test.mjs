import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {spawnSync} from 'node:child_process';

const page = readFileSync(new URL('../harness/device-inventory.html', import.meta.url),'utf8');
const script = /<script type="module">([\s\S]+)<\/script>/.exec(page)[1];

function capture(role, userAgent, secure) {
  const listeners = {};
  const form = {
    elements:{role:{value:role,addEventListener(){}}},
    addEventListener(type, fn) { listeners[type] = fn; },
  };
  const preview = {};
  let saved;
  runInNewContext(script, {
    document:{
      querySelector(selector) { return selector === '#inventory' ? form : preview; },
      createElement(tag) {
        if (tag === 'canvas') return {getContext:type=>type === '2d' ? {} : null};
        return {click() {}};
      },
    },
    FormData:class { *[Symbol.iterator]() { yield ['role',role]; yield ['applePencil','UNVERIFIED']; } },
    navigator:{userAgent,maxTouchPoints:5,storage:{estimate() {}}},
    window:{WebAssembly:{},indexedDB:{}}, innerWidth:320,innerHeight:640,
    screen:{width:390,height:844},devicePixelRatio:3,isSecureContext:secure,
    matchMedia:query=>({matches:query.includes('coarse')}), Date,
    URL:{createObjectURL(parts) { saved = parts[0]; return 'blob:test'; }},
    Blob:class { constructor(parts) { return parts; } },
    setTimeout(){},
  });
  listeners.submit({preventDefault(){}});
  assert.equal(saved,preview.textContent);
  return saved;
}

test('mobile page export validates across all three roles without a browser', () => {
  const cases = [
    ['DB-DEV-05','Mozilla Version/26.6.2 Safari/605.1.15',true,'Safari','26.6.2'],
    ['DB-DEV-06','Mozilla Android Chrome/158.0.0.0 Mobile Safari/537.36',false,'Chrome','158.0.0.0'],
    ['DB-DEV-07','Mozilla iPhone CriOS/158.0 Safari/604.1',true,'Safari',null],
  ];
  for (const [role,ua,secure,browser,version] of cases) {
    const data = capture(role,ua,secure);
    const record = JSON.parse(data);
    assert.equal(record.browserIdentities[browser],version);
    assert.equal(record.observed.webgl,false);
    assert.equal(record.observed.canvas2d,true);
    assert.equal(record.blockers.includes('SECURE_CONTEXT_NOT_OBSERVED'),!secure);
    const result = spawnSync('python3',['-c',
      'import json,sys; from device_inventory import validate; validate(json.load(sys.stdin))'],
    {input:data,cwd:new URL('../harness/',import.meta.url),encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
  }
});
