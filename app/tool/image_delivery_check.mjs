import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const calls=[];
let canvas;
class Image {
  set src(_) {
    this.naturalWidth=40;
    this.naturalHeight=30;
    queueMicrotask(()=>this.onload());
  }
}
const environment=vm.createContext({
  Blob, Image, Uint8Array, setTimeout:()=>0,
  URL:{createObjectURL:()=> 'blob:test',revokeObjectURL:()=>{}},
  document:{createElement: () => canvas={
    getContext(type,options) {
      calls.push([type,options.alpha]);
      return {fillRect:(...args)=>calls.push(args),drawImage:()=>calls.push('draw')};
    },
    toBlob(callback,type,quality) {
      calls.push([this.width,this.height,type,quality]);
      callback(new Blob([new Uint8Array([255,216,255])],{type}));
    },
  }},
});
vm.runInContext(readFileSync(new URL('../web/image_export.js',import.meta.url),'utf8'),environment);
assert.deepEqual([...await environment.drawBuddyEncodeJpeg(new Uint8Array([137,80,78,71]))],[255,216,255]);
assert.deepEqual(calls,[['2d',false],[0,0,40,30],'draw',[40,30,'image/jpeg',.92]]);
assert.equal(canvas.width,0);
console.log('JPEG delivery contract passed with mocked browser encoding. Real JPEG pixels require browser execution.');
