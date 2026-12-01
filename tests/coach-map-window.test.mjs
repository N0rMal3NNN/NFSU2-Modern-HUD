import test from 'node:test';
import assert from 'node:assert/strict';
import '../NFSU2-HUD-Chromium/frontvex-driving-coach.js';
import '../NFSU2-HUD-Chromium/frontvex-coach-map.js';
import '../NFSU2-HUD-Chromium/frontvex-coach-window.js';
const core=globalThis.FrontvexDrivingCoach,map=globalThis.FrontvexCoachMap,layout=globalThis.FrontvexCoachWindow;
function run(mult=1,offset=0,reverse=false){const pts=[];for(let i=0;i<=60;i++)pts.push([i,offset,0]);for(let i=1;i<=90;i++){let a=i*Math.PI/180;pts.push([60+40*Math.sin(a),offset+40*(1-Math.cos(a)),0]);}for(let i=1;i<=60;i++)pts.push([100,offset+40+i,0]);if(reverse)pts.reverse();return{status:"complete",samples:pts.map((p,i)=>({t:i*.1*mult,p,speed:36/mult,brake:i>=50&&i<=80?.6:0,throttle:.8,airborne:false,wet:0,car:"SKYLINE",key:1}))};}
test('map uses matched reference and measured estimates only',()=>{const a=run(),b=run(1.1,1),m=map.model(core.resample(a),core.localReport(a,b));assert.ok(m.comparison&&m.reference.length);assert.ok(m.corners[0].delta<0);assert.equal(m.sectors.length,3);assert.ok(m.sectors.every(x=>x.seconds>=0));assert.equal(map.model(core.resample(a),core.localReport(a,run(1,0,true))).reference.length,0);assert.equal(map.model(core.resample(a),core.localReport(a)).corners[0].delta,null);});
test('expanded layout stays inside viewport and clamps scale',()=>{assert.deepEqual(layout.layout({x:999,y:-50,width:9000,height:9000,scale:500},800,600),{x:0,y:0,width:800,height:600,scale:200});assert.deepEqual(layout.layout(null,280,200),{x:0,y:0,width:280,height:200,scale:100});});
