// Finds the person, the face points and the hair in a photo. Everything runs on the device.
import * as tf from '@tensorflow/tfjs-core';
import {loadGraphModel} from '@tensorflow/tfjs-converter';
import {setWasmPaths,setThreadsCount} from '@tensorflow/tfjs-backend-wasm';
import '@tensorflow/tfjs-backend-wasm';
const BASE=new URL('models/',document.currentScript?.src||location.href).href;
let ready;
const load=()=>ready||=(async()=>{
  setWasmPaths({'tfjs-backend-wasm.wasm':BASE+'tfjs-backend-wasm.wasm','tfjs-backend-wasm-simd.wasm':BASE+'tfjs-backend-wasm-simd.wasm','tfjs-backend-wasm-threaded-simd.wasm':BASE+'tfjs-backend-wasm-simd.wasm'});
  setThreadsCount?.(1);
  await tf.setBackend('wasm');await tf.ready();
  const [find,mesh,cut]=await Promise.all(['blazeface-back','facemesh','selfie'].map(n=>loadGraphModel(BASE+n+'.json')));
  return{find,mesh,cut};
})().catch(e=>{ready=null;throw e});

const anchors=[];
for(const [n,k] of [[16,2],[8,6]])for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let i=0;i<k;i++)anchors.push([(x+.5)/n,(y+.5)/n]);
const sig=x=>1/(1+Math.exp(-x));

// draw a rotated square (centre x,y, side s, angle a) of src into an n x n tensor
function patch(src,x,y,s,a,n,lo){
  const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingQuality='high';g.translate(n/2,n/2);g.scale(n/s,n/s);g.rotate(-a);g.drawImage(src,-x,-y);
  const d=g.getImageData(0,0,n,n).data,f=new Float32Array(n*n*3);
  for(let i=0,j=0;i<d.length;i+=4){f[j++]=lo?d[i]/127.5-1:d[i]/255;f[j++]=lo?d[i+1]/127.5-1:d[i+1]/255;f[j++]=lo?d[i+2]/127.5-1:d[i+2]/255}
  return tf.tensor4d(f,[1,n,n,3]);
}
async function run(m,t){const r=m.execute(t),a=Array.isArray(r)?r:[r],o=await Promise.all(a.map(async v=>({size:v.size,shape:v.shape,data:await v.data()})));a.forEach(v=>v.dispose());t.dispose();return o}

async function faces(m,src){
  const W=src.width,H=src.height,s=Math.max(W,H),best=[];
  // the whole picture first, then closer looks, so a small or an edge-to-edge face is still found
  const looks=[[W/2,H/2,s],[W/2,H/2,s*1.5],[W/2,H*.4,Math.min(W,H)],[W/2,Math.min(W,H)*.35,Math.min(W,H)*.7]];
  for(const [cx,cy,sz] of looks){
    const o=await run(m.find,patch(src,cx,cy,sz,0,256,true));
    const pick=n=>o.filter(t=>t.shape.at(-1)===n||t.size===896*n).sort((a,b)=>b.size-a.size);
    const n1=pick(1),n16=pick(16),sc=[].concat(...n1.map(t=>[...t.data])),bx=[].concat(...n16.map(t=>[...t.data]));
    for(let i=0;i<896;i++){const p=sig(sc[i]);if(p<.55)continue;
      const b=j=>bx[i*16+j]/256,ax=anchors[i],q=(j)=>[cx+(ax[0]+b(j)-.5)*sz,cy+(ax[1]+b(j+1)-.5)*sz];
      best.push({p,c:q(0),w:b(2)*sz,h:b(3)*sz,r:q(4),l:q(6)})}
    if(best.length)break;
  }
  return best.sort((a,b)=>b.p*b.w-a.p*a.w)[0];
}
async function points(m,src,x,y,s,a){
  const o=await run(m.mesh,patch(src,x,y,s,a,192,false)),mesh=o.find(t=>t.size===1404).data,flag=o.find(t=>t.size===1).data[0],P=[];
  const c=Math.cos(a),n=Math.sin(a);
  for(let i=0;i<468;i++){const u=(mesh[i*3]/192-.5)*s,v=(mesh[i*3+1]/192-.5)*s;P.push([x+u*c-v*n,y+u*n+v*c])}
  return{P,flag};
}
async function face(src){
  const m=await load(),f=await faces(m,src);if(!f)return null;
  let a=Math.atan2(f.l[1]-f.r[1],f.l[0]-f.r[0]),x=f.c[0],y=f.c[1],s=Math.max(f.w,f.h)*1.5,r;
  for(let i=0;i<3;i++){
    r=await points(m,src,x,y,s,a);if(r.flag<.3&&i===0)return null;
    const P=r.P,R=P[33],L=P[263];a=Math.atan2(L[1]-R[1],L[0]-R[0]);
    const c=Math.cos(a),n=Math.sin(a);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(const [px,py] of P){const u=px*c+py*n,v=-px*n+py*c;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)}
    const u=(x0+x1)/2,v=(y0+y1)/2;x=u*c-v*n;y=u*n+v*c;s=Math.max(x1-x0,y1-y0)*1.4;
  }
  return{pts:r.P,score:r.flag,angle:a};
}
// person mask, 256 x 256, over the whole of src
async function person(src){
  const m=await load(),c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(src,0,0,256,256);
  return(await run(m.cut,patch(c,128,128,256,0,256,false)))[0].data;
}
window.Brain={load,face,person};
import {Muxer,ArrayBufferTarget} from 'mp4-muxer';
window.Mp4={Muxer,ArrayBufferTarget};
