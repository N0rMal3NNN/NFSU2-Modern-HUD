(() => {
'use strict';
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), scale=(a,s)=>a.map(v=>v*s), dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0), len=a=>Math.hypot(...a);
const mul=(v,m)=>[0,1,2,3].map(c=>v.reduce((s,x,r)=>s+x*m[r*4+c],0));
function inverse(m){const a=Array.from({length:4},(_,i)=>[...m.slice(i*4,i*4+4),...Array.from({length:4},(_,j)=>+(i===j))]);for(let i=0;i<4;i++){let k=i;for(let j=i+1;j<4;j++)if(Math.abs(a[j][i])>Math.abs(a[k][i]))k=j;[a[i],a[k]]=[a[k],a[i]];const p=a[i][i];if(Math.abs(p)<1e-10)return null;a[i]=a[i].map(v=>v/p);for(let j=0;j<4;j++)if(j!==i){const f=a[j][i];a[j]=a[j].map((v,k)=>v-f*a[i][k]);}}return a.flatMap(r=>r.slice(4));}
function axes(c){if(c.renderAxes)return c.renderAxes;const y=c.yaw,p=c.pitch,r=c.roll,cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r);return [[cy*cp,sy*cp,-sp],[cy*sp*sr-sy*cr,sy*sp*sr+cy*cr,cp*sr],[cy*sp*cr+sy*sr,sy*sp*cr-cy*sr,cp*cr]];}
function local(c,p){return axes(c).map(a=>dot(sub(p,c.pos),a));}
function world(c,p){return axes(c).reduce((v,a,i)=>add(v,scale(a,p[i])),c.pos.slice());}
const cameraCache=new WeakMap(),renderCarCache=new WeakMap();
function renderCar(v,c){const cached=renderCarCache.get(v);if(cached?.c===c)return cached.pose;const m=v.carWorld;let pose=c;if(Array.isArray(m)&&m.length===16&&m.every(Number.isFinite)&&Math.abs(m[15]-1)<.001&&[3,7,11].every(i=>Math.abs(m[i])<.001)){const a=[m.slice(0,3),m.slice(4,7),m.slice(8,11)];if(a.every(x=>Math.abs(dot(x,x)-1)<.02)&&Math.abs(dot(a[0],a[1]))<.02&&Math.abs(dot(a[0],a[2]))<.02&&Math.abs(dot(a[1],a[2]))<.02){const cross=[a[0][1]*a[1][2]-a[0][2]*a[1][1],a[0][2]*a[1][0]-a[0][0]*a[1][2],a[0][0]*a[1][1]-a[0][1]*a[1][0]];if(dot(cross,a[2])>.98)pose={pos:m.slice(12,15),renderAxes:a};}}renderCarCache.set(v,{c,pose});return pose;}
function cam(v,c){const cached=cameraCache.get(v);if(cached?.c===c)return cached.result;const m=v.view, t=m.slice(12,15), basis=[[m[0],m[4],m[8]],[m[1],m[5],m[9]],[m[2],m[6],m[10]]];const p=basis.reduce((a,b,i)=>add(a,scale(b,-t[i])),[0,0,0]);const pose=renderCar(v,c);const result={pos:local(pose,p),forward:axes(pose).map(a=>dot(a,basis[2]))};cameraCache.set(v,{c,result});return result;}
// The calibrated rear anchor is relative to the reference camera, not the current camera.
function headTranslation(reference,current){if(!reference||!current||reference.length!==3||current.length!==3||![...reference,...current].every(Number.isFinite))return [0,0,0];const delta=sub(reference,current);return len(delta)<=.85?delta:[0,0,0];}
function pictureRect(b,r){if(!b||![b.left,b.top,b.width,b.height].every(Number.isFinite)||b.width<20||b.height<20||!r||r.length!==4||!Array.from(r).every(Number.isFinite)||r[0]<0||r[1]<0||r[2]<=0||r[3]<=0||r[0]+r[2]>1.00001||r[1]+r[3]>1.00001)return null;return {left:b.left+r[0]*b.width,top:b.top+r[1]*b.height,width:r[2]*b.width,height:r[3]*b.height};}
function rainValue(v){return typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1?v:null;}
function ray(v,c,uv){c=renderCar(v,c);const ip=inverse(v.proj),iv=inverse(v.view);if(!ip||!iv)return null;const unproject=z=>{let q=mul(mul([uv[0]*2-1,1-uv[1]*2,z,1],ip),iv);return Math.abs(q[3])>1e-10?local(c,q.slice(0,3).map(x=>x/q[3])):null;};const a=unproject(0),b=unproject(.8);if(!a||!b)return null;const d=sub(b,a),n=len(d);return n>0?{a, d:scale(d,1/n)}:null;}
function calibrate(v,c,uvs,depth,tilt){const camera=cam(v,c), slope=Math.tan(tilt*Math.PI/180),normal=[1,0,slope], plane=dot(normal,add(camera.pos,[depth,0,0]));const points=[];for(const uv of uvs){const r=ray(v,c,uv);if(!r)return null;const denom=dot(normal,r.d);if(Math.abs(denom)<.001)return null;const t=(plane-dot(normal,r.a))/denom;if(t<0||t>15)return null;points.push(add(r.a,scale(r.d,t)));}return {points,camera,uvs:uvs.map(p=>p.slice()),depth,tilt};}
function project(v,c,p){const q=mul(mul([...world(renderCar(v,c),p),1],v.view),v.proj);if(!q.every(Number.isFinite)||q[3]<=0||q[2]<0)return null;return [(q[0]/q[3]+1)/2,(1-q[1]/q[3])/2];}
function compatible(a,b){return len(sub(a.pos,b.pos))<.85&&dot(a.forward,b.forward)>Math.cos(25*Math.PI/180);}
// Interpolate screen coordinates; 100% = original car-local projection.
function tracking(v,c,p,method,strength){
 const base=p.uvs;
 if(method==='camera')return base.map(q=>q.slice());
 const k=method==='hybrid'?Math.max(0,Math.min(2,strength/100)):1;
 if(k===0)return base.map(q=>q.slice());
 const projected=p.points.map(q=>project(v,c,q));
 if(projected.some(q=>!q))return null;
 return projected.map((q,i)=>q.map((n,j)=>base[i][j]+(n-base[i][j])*k));
}
// Scale the virtual plane around the calibration camera (same reference rays).
// This preserves the parked reference while changing translation parallax.
function adaptive(v,c,p,opts){
 const depth=opts.depth/100;
 const points=p.points.map(q=>add(p.camera.pos,scale(sub(q,p.camera.pos),depth)));
 const projected=points.map(q=>project(v,c,q));
 if(projected.some(q=>!q))return null;
 return projected.map((q,i)=>q.map((n,j)=>{
  const b=p.uvs[i][j], a=opts.points[i];
  return b+(n-b)*(j===0?opts.x:opts.y)/100*a[j]/100+a[j+2]/100;
 }));
}
globalThis.FrontvexWindshieldGeometry={axes,local,world,cam,renderCar,calibrate,project,compatible,tracking,adaptive,headTranslation,pictureRect,rainValue};
})();
