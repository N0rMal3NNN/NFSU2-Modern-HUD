import test from 'node:test';
import assert from 'node:assert/strict';
import '../NFSU2-HUD-Chromium/frontvex-driving-coach.js';
const api=globalThis.FrontvexDrivingCoach;
function run(mult=1,offset=0,reverse=false){
 const pts=[];for(let i=0;i<=60;i++)pts.push([i,offset,0]);for(let i=1;i<=90;i++){let a=i*Math.PI/180;pts.push([60+40*Math.sin(a),offset+40*(1-Math.cos(a)),0]);}for(let i=1;i<=60;i++)pts.push([100,offset+40+i,0]);if(reverse)pts.reverse();
 return{status:"complete",samples:pts.map((p,i)=>({t:i*.1*mult,p,speed:36/mult,brake:i>=50&&i<=80?.6:0,throttle:.8,airborne:false,wet:0,car:"SKYLINE",key:1}))};
}
test('corner geometry, matched line, elapsed time and reversed route',()=>{const a=run(),b=run(1.1,1),r=api.localReport(a,b);assert.ok(r.corners.length>=1);assert.equal(r.corners[0].direction,'left');assert.equal(r.comparison.comparable,true);assert.ok(r.comparison.timeDelta<0);assert.equal(api.compare(a,run(1,0,true)).comparable,false);assert.ok(api.localReport(a).recommendations.length);});
test('ignores non-driving state, rejects broken run',()=>{assert.equal(api.sample({nfsu2:'car',v:1,car:true,state:{driving:false}}),null);const a=run();a.samples[5].p=[999,999,999];assert.throws(()=>api.resample(a));});
