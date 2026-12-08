/* FRONTVEX Official Vehicle Info — local read-only car-info cache. */
(()=>{'use strict';
 const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 const number=(v,min,max)=>finite(v,min,max)?v:null;
 const frame=v=>Number.isSafeInteger(v)&&v>=0;
 const str=(v,max)=>typeof v==='string'&&v.length<=max?v.trim():'';
 function identity(m){const model=str(m?.carModel,80);return model&&Number.isSafeInteger(m.carKey)&&m.carKey>=0?`${model}:${m.carKey}`:null;}
 const vector=(v,n,min,max)=>Array.isArray(v)&&v.length===n&&v.every(x=>finite(x,min,max))?Object.freeze(v.slice()):null;
 function normalize(m){
  if(m?.nfsu2!=='car-info'||m.v!==1||!frame(m.frame)||!identity(m))return null;
  const gears=Number.isInteger(m.gears)&&m.gears>0&&m.gears<=32?m.gears:null;
  const rpm=vector(m.curve?.rpm,9,0,100000),torque=vector(m.curve?.torque,9,-100000,100000);
  const curve=rpm&&torque&&rpm.every((v,i)=>!i||v>rpm[i-1])?Object.freeze({rpm,torque}):null;
  return Object.freeze({frame:m.frame,identity:identity(m),model:str(m.carModel,80),name:str(m.name,120)||str(m.carModel,80),
   drivetrain:['FWD','RWD','AWD'].includes(m.drivetrain)?m.drivetrain:null,rearShare:number(m.rearShare,0,1),
   mass:number(m.mass,1,100000),rating:number(m.rating,0.000001,1000000),topSpeed:number(m.topSpeed,0.000001,1000),power:number(m.power,0.000001,100000000),curve,
   gears,gearRatios:gears?vector(m.gearRatios,gears,0.000001,100):null,reverseRatio:number(m.reverseRatio,0.000001,100),finalDrive:vector(m.finalDrive,2,0,100),nitrousMax:[0,2].includes(m.nitrousMax)?m.nitrousMax:null});
 }
 // The game enables autopilot for Drag lane assistance. Static vehicle facts still
 // belong to the same car, even when the driving flag is false.
 function eligible(m,grid){const s=m?.state||{},t=m?.race?.raceTime;
  const bridge=grid&&m.race?.kind==='none'&&grid.identity===identity(m)&&grid.track===m.track&&finite(t,0,2);
  const dragAssist=s.autopilot===true&&s.race===true&&(m.race?.kind==='drag'||bridge)&&!s.roam&&!s.cutscene&&!s.countdown&&!s.finished&&!s.loading&&!s.menu&&!s.paused&&finite(t,0,86399.999);
  return m?.car===true&&s.world===true&&!s.replay&&!s.photo&&!s.drone&&!s.skate&&!s.loading&&(!s.autopilot||dragAssist);
 }
 function create(clock=()=>performance.now()){
  let pending=null,active=null,key=null,lastFrame=null,lastAt=-Infinity,missingSince=-Infinity,requests=0,lastRequest=-Infinity,grid=null;
  function reset(next=null){active=null;key=next;missingSince=clock();requests=0;}
  function observe(m){
   if(m?.nfsu2==='car-info'){
    const info=normalize(m);if(!info)return false;
    // Facts precede their matching car frame. Do not expose them until that frame is confirmed.
    pending=info;return true;
   }
   if(m?.nfsu2!=='car'||m.v!==1||!frame(m.frame))return false;
   const rollback=lastFrame!==null&&m.frame<lastFrame;
   if(rollback||clock()-lastAt>2500)grid=null;
   const s=m.state||{};
   const recentGrid=grid&&clock()-grid.at<=1200?grid:null;
   const next=eligible(m,recentGrid)?identity(m):null;
   if(next&&s.countdown&&m.race?.kind==='drag'&&!s.autopilot&&!s.cutscene&&!s.menu&&!s.paused)grid={identity:next,track:m.track,at:clock()};
   else if(!next||m.race?.kind==='drag'&&!s.countdown&&m.race.raceTime>0||m.race?.kind!=='none'&&m.race?.kind!=='drag')grid=null;
   if(rollback||next!==key||clock()-lastAt>2500){reset(next);if(pending&&pending.frame!==m.frame)pending=null;}
   lastFrame=m.frame;lastAt=clock();
   if(!next){active=null;pending=null;return false;}
   if(pending&&pending.frame<=m.frame){if(pending.identity===next&&(!active||pending.frame>=active.frame))active=pending;pending=null;}
   return !!active;
  }
  function get(){return key&&active&&clock()-lastAt<=2500?active:null;}
  function needsRefresh(){if(!key||get()||requests>=3||clock()-lastAt>2500||clock()-missingSince<1200||clock()-lastRequest<5000)return false;requests++;lastRequest=clock();return true;}
  return Object.freeze({observe,get,needsRefresh});
 }
 function display(info){if(!info)return null;const hp=info.power===null?null:info.power/745.6998715822702;
  return {hp,kw:info.power===null?null:info.power/1000,peakTorque:info.curve?Math.max(...info.curve.torque):null,topKmh:info.topSpeed===null?null:info.topSpeed*3.6,hpPerTonne:hp!==null&&info.mass!==null?hp*1000/info.mass:null,curve:info.curve?.rpm.map((rpm,i)=>({rpm,torque:info.curve.torque[i],kw:info.curve.torque[i]*rpm*2*Math.PI/60000}))||null};
 }
 Object.defineProperty(globalThis,'FrontvexOfficialVehicleInfo',{value:Object.freeze({normalize,create,display,cache:create()}),writable:false,configurable:false});
})();
