// Optional owner-run screenshot diagnostic. No candidate navigation or timed workloads.
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { safari, verifyBrowser } from './capture.mjs';

const output = resolve(process.argv[2] ?? '');
if (!process.argv[2]) throw Error('Provide a new output directory');
await mkdir(output);
const save = (name, value) => writeFile(join(output,name), value, {flag:'wx'});
const metadata = {cases:[]};
let driver;
try {
  driver = await safari();
  for (const mode of ['css','opaque2d','transparent2d','webgl','css-offset']) {
    const offset = mode === 'css-offset' ? 64 : 0;
    const markup = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
      <body style="margin:0;background:#fff"><div id="surface"
       style="position:absolute;left:0;top:${offset}px;width:512px;height:512px;background:#fff"></div>`;
    await driver.navigate('data:text/html;charset=utf-8,'+encodeURIComponent(markup));
    const info = await driver.evaluate(async ({mode,offset}) => {
      const surface = document.getElementById('surface');
      const side = 512 * devicePixelRatio;
      if (!surface || !Number.isInteger(side) || innerWidth < 512 || innerHeight < 512+offset) {
        throw Error('Unsupported diagnostic viewport or device-pixel scale');
      }
      let readback = null;
      if (!mode.startsWith('css')) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = side;
        canvas.style.cssText = 'display:block;width:512px;height:512px';
        surface.append(canvas);
        if (mode === 'webgl') {
          const ctx = canvas.getContext('webgl',{preserveDrawingBuffer:true});
          if (!ctx) throw Error('WebGL context unavailable');
          ctx.clearColor(1,1,1,1);
          ctx.clear(ctx.COLOR_BUFFER_BIT);
          const rgba = new Uint8Array(4);
          ctx.readPixels(0,side-1,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,rgba);
          readback = {sample:Array.from(rgba),boundary:'WebGL top-left pixel'};
        } else {
          const ctx = canvas.getContext('2d',{alpha:mode==='transparent2d'});
          if (!ctx) throw Error('Canvas 2D context unavailable');
          if (mode==='opaque2d') {
            ctx.fillStyle='#fff';
            ctx.fillRect(0,0,side,side);
          }
          readback = {png:canvas.toDataURL('image/png'),boundary:'2D canvas bitmap before CSS'};
        }
      }
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return {viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,
        crop:[0,offset*devicePixelRatio,side,(offset+512)*devicePixelRatio],
        userAgent:navigator.userAgent,readback};
    }, {mode,offset});
    verifyBrowser('safari',{...driver.identity,userAgent:info.userAgent});
    const bytes = await driver.screenshot();
    await save(mode+'-viewport.png',bytes);
    const {png,...readback} = info.readback ?? {};
    if (png) {
      const bitmap = Buffer.from(png.split(',')[1],'base64');
      await save(mode+'-surface.png',bitmap);
      readback.sha256=createHash('sha256').update(bitmap).digest('hex');
    }
    metadata.cases.push({mode,...info,readback,viewportSha256:createHash('sha256').update(bytes).digest('hex')});
  }
} catch (error) {
  metadata.error=String(error);
  process.exitCode=1;
} finally {
  try { await driver?.close(); }
  finally {
    await save('probe.json',JSON.stringify({...metadata,identity:driver?.identity,
      diagnostics:driver?.diagnostics},null,2)+'\n');
  }
}
