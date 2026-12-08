/* Same-recording Official Car Feed facts and bounded local drift aggregates. */
(()=>{'use strict';
const round=(x,n=100)=>Math.round(x*n)/n;
function identity(m){return typeof m?.carModel==='string'&&m.carModel.trim()&&Number.isSafeInteger(m.carKey)&&m.carKey>=0?`${m.carModel.trim()}:${m.carKey}`:null;}
function facts(info,m){if(!info||!identity(m)||info.identity!==identity(m))return null;
 const v={powerW:info.power,massKg:info.mass,topSpeedMps:info.topSpeed,drivetrain:info.drivetrain,rearShare:info.rearShare,gears:info.gears,gearRatios:info.gearRatios,finalDrive:info.finalDrive,curve:info.curve};
 return globalThis.FrontvexCoachContractV2.officialTelemetry({vehicle:v,drift:null})?v:null;
}
function create(){const stat=globalThis.__frontvexDrivingStats,tracker=stat.createDriftTracker();let seen=false,vehicle=null,changed=false,reason=null,prevInfo,prevIdentity,firstTime=null,lastTime=null,missingSince=null,drift=stat.driftEmpty(),mode=null,mixed=false,scoreKnown=true,multKnown=true;
 function observe(m,s,info){if(!m||!s)return;
  const key=identity(m),time=Number.isFinite(m.time)?m.time:Number.isFinite(s.t)?s.t:null;
  if(!seen){seen=true;prevIdentity=key;firstTime=time;}else if(key!==prevIdentity){changed=true;reason='Vehicle identity changed during recording.';}
  if(!key){changed=true;reason='Official vehicle identity unavailable.';}
  if(lastTime!==null&&time!==null&&time<lastTime){changed=true;reason='Car Feed time restarted during recording.';}
  lastTime=time;
  const v=info===prevInfo&&vehicle&&info?.identity===key?vehicle:facts(info,m);
  if(v){
   if(!vehicle){if(firstTime!==null&&time!==null&&time-firstTime>3){changed=true;reason='Official car-info arrived too late in the recording.';}vehicle=v;}
   else if(JSON.stringify(vehicle)!==JSON.stringify(v)){changed=true;reason='Official vehicle specifications changed during recording.';}
   if(missingSince!==null&&time!==null&&time-missingSince>3){changed=true;reason='Official car-info was interrupted for more than 3 seconds.';}
   missingSince=null;
  }else if(missingSince===null){missingSince=time;}
  prevInfo=info;
  const current=s.driftMode||'none';if(mode===null)mode=current;else if(mode!==current)mixed=true;
  if(current==='event'){scoreKnown=scoreKnown&&Number.isSafeInteger(s.driftScore);multKnown=multKnown&&Number.isSafeInteger(s.driftMultiplier);}
  if(current!=='none'&&!mixed)drift=stat.driftMerge(drift,tracker.feed(s));else tracker.clear();
 }
 function snapshot(race){let d=null;if(!mixed&&drift.count>0&&drift.seconds>=.5-1e-9&&((mode==='event'&&race==='drift')||(['original','drift','assisted'].includes(mode)&&race==='roam'))){
  d={mode,count:drift.count,seconds:round(drift.seconds),distanceM:round(drift.distance),meanAngleDeg:Math.max(12,Math.min(90,round(drift.angleTime/drift.seconds))),maxAngleDeg:round(drift.maxAngle),meanKmh:Math.max(15,round(drift.speedTime/drift.seconds)),bankedScore:mode==='event'&&scoreKnown?drift.score:null,maxMultiplier:mode==='event'&&multKnown&&drift.multiplier>0?drift.multiplier:null};
  if(!globalThis.FrontvexCoachContractV2.officialTelemetry({vehicle:null,drift:d}))d=null;
 }
 const o={vehicle:vehicleAvailable()?vehicle:null,drift:d};return globalThis.FrontvexCoachContractV2.officialTelemetry(o)?JSON.parse(JSON.stringify(o)):null;
 }
 function vehicleAvailable(){return !changed&&!!vehicle&&missingSince===null;}
 function diagnostic(){if(changed)return reason||'Official vehicle facts changed during recording.';if(!vehicle)return 'No matching official car-info received during recording.';if(missingSince!==null)return 'Official car-info was missing at the end of recording; no unconfirmed facts were used.';return 'Matching official car-info confirmed during recording.';}
 return Object.freeze({observe,snapshot,diagnostic});}
function rows(o){const v=o?.vehicle,d=o?.drift,out=[];const fmt=(n,u='')=>n==null?'Unknown':`${round(n)}${u}`;
 if(v){const hp=v.powerW===null?null:v.powerW/745.6998715822702;out.push(['Engine power',hp===null?'Unknown':fmt(hp,' hp')+' / '+fmt(v.powerW/1000,' kW')],['Vehicle mass',fmt(v.massKg,' kg')],['Power / weight',hp===null||v.massKg===null?'Unknown':fmt(hp*1000/v.massKg,' hp/t')],['Official top speed',fmt(v.topSpeedMps===null?null:v.topSpeedMps*3.6,' km/h')],['Drivetrain',v.drivetrain||'Unknown'],['Rear torque share',fmt(v.rearShare===null?null:v.rearShare*100,'%')],['Forward gears',fmt(v.gears)],['Gear ratios',v.gearRatios?.map(n=>n.toFixed(3)).join(' / ')||'Unknown'],['Final drive (front / rear)',v.finalDrive?.map(n=>n.toFixed(3)).join(' / ')||'Unknown'],['Torque curve',v.curve?v.curve.rpm.map((n,i)=>`${round(n)} rpm: ${round(v.curve.torque[i])} Nm`).join(' · '):'Unknown']);}
 if(d)out.push(['Drift mode',d.mode],['Detected drifts',d.count],['Drift time',fmt(d.seconds,' s')],['Drift distance',fmt(d.distanceM,' m')],['Mean / max slip angle',fmt(d.meanAngleDeg,'°')+' / '+fmt(d.maxAngleDeg,'°')],['Mean drift speed',fmt(d.meanKmh,' km/h')],['Banked score',d.bankedScore??'Unknown / not applicable'],['Max multiplier',d.maxMultiplier??'Unknown / not applicable']);return out;
}
Object.defineProperty(globalThis,'FrontvexCoachOfficialSession',{value:Object.freeze({create,facts,rows}),writable:false,configurable:false});})();
