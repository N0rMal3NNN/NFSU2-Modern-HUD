(()=>{'use strict';
// Shared client/server contract. No identifiers, free text, coordinates, raw samples or saved files.
const MODELS=['PEUGOT','FOCUS','COROLLA','240SX','MIATA','CIVIC','PEUGOT106','CORSA','HUMMER','NAVIGATOR','ESCALADE','TIBURON','SENTRA','CELICA','IS300','SUPRA','GOLF','A3','RSX','ECLIPSE','TT','RX8','350Z','G35','3000GT','GTO','MUSTANGGT','SKYLINE','LANCEREVO8','RX7','IMPREZAWRX','S2000','IMPREZA','INTEGRA','unknown'];
const PARTS=['engine','ecu','transmission','turbo','nitrous','suspension','tyres','brakes','weight'];
const RACES=['circuit','sprint','drag','drift','streetx','url','roam'];
const TOPICS=['none','cornering','braking','acceleration','top_speed','racing_line','consistency','stability'];
const GOALS=['acceleration','top_speed','cornering','braking','racing_line','consistency','car_choice','upgrade_priority'];
const STAGES=['unknown','0','1','2','3','custom'];
const FIELDS=['frontLowering','rearLowering','frontSprings','rearSprings','frontShocks','rearShocks','frontSway','rearSway','steeringRatio','finalDrive','frontForce','rearForce','frontGrip','rearGrip','brakeBias','nitrousPower','ecuCurve','turboCurve'];
const finite=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b;
const integer=(v,a,b)=>Number.isInteger(v)&&finite(v,a,b);
const keys=(v,a)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>a.includes(k));
const exact=(v,a)=>keys(v,a)&&Object.keys(v).length===a.length;
const one=(v,a)=>a.includes(v);
function metric(m){if(!keys(m,['distanceM','cornerCount','maxKmh','referenceMatched','wetComparable','cornerDeltaSeconds','nonCornerDeltaSeconds','impacts','zero100Seconds'])||!integer(m.distanceM,50,100000)||!integer(m.cornerCount,0,500)||!finite(m.maxKmh,1,720)||typeof m.referenceMatched!=='boolean'||typeof m.wetComparable!=='boolean')return false;
 if(m.referenceMatched){if(!m.wetComparable||!finite(m.cornerDeltaSeconds,-3600,3600)||!finite(m.nonCornerDeltaSeconds,-3600,3600))return false;}else if(m.wetComparable||Object.hasOwn(m,'cornerDeltaSeconds')||Object.hasOwn(m,'nonCornerDeltaSeconds'))return false;
 return (!Object.hasOwn(m,'impacts')||integer(m.impacts,0,10000))&&(!Object.hasOwn(m,'zero100Seconds')||finite(m.zero100Seconds,.1,300));}
// Optional, bounded same-run game feed context. No identities, positions, timestamps or raw driving samples.
function officialTelemetry(o){
 if(!exact(o,['vehicle','drift'])||o.vehicle===null&&o.drift===null)return false;
 const nullable=(v,a,b)=>v===null||finite(v,a,b),vector=(v,n,a,b)=>Array.isArray(v)&&v.length===n&&v.every(x=>finite(x,a,b));
 if(o.vehicle!==null){const v=o.vehicle;
  if(!exact(v,['powerW','massKg','topSpeedMps','drivetrain','rearShare','gears','gearRatios','finalDrive','curve'])||!nullable(v.powerW,0.000001,1e8)||!nullable(v.massKg,1,1e5)||!nullable(v.topSpeedMps,0.000001,1000)||!(v.drivetrain===null||one(v.drivetrain,['FWD','RWD','AWD']))||!nullable(v.rearShare,0,1)||!(v.gears===null||integer(v.gears,1,32))||!(v.gearRatios===null||v.gears!==null&&vector(v.gearRatios,v.gears,0.000001,100))||!(v.finalDrive===null||vector(v.finalDrive,2,0,100)))return false;
  if(v.curve!==null&&(!exact(v.curve,['rpm','torque'])||!vector(v.curve.rpm,9,0,100000)||!vector(v.curve.torque,9,-100000,100000)||!v.curve.rpm.every((x,i)=>!i||x>v.curve.rpm[i-1])))return false;
  if(Object.values(v).every(x=>x===null))return false;
 }
 if(o.drift!==null){const d=o.drift;if(!exact(d,['mode','count','seconds','distanceM','meanAngleDeg','maxAngleDeg','meanKmh','bankedScore','maxMultiplier'])||!one(d.mode,['original','drift','assisted','event'])||!integer(d.count,1,36000)||!finite(d.seconds,.5,36000)||!finite(d.distanceM,0,1e7)||!finite(d.meanAngleDeg,12,90)||!finite(d.maxAngleDeg,d.meanAngleDeg,90)||!finite(d.meanKmh,15,720)||!(d.bankedScore===null||integer(d.bankedScore,0,Number.MAX_SAFE_INTEGER))||!(d.maxMultiplier===null||integer(d.maxMultiplier,1,5)))return false;
  if(d.mode!=='event'&&(d.bankedScore!==null||d.maxMultiplier!==null))return false;
 }return true;
}
function forServer(v,supported){if(!v)return null;const context={...v.context};if(supported!==true)delete context.officialTelemetry;return normalize({...v,context});}
function context(c,race,m){if(!keys(c,['vehicle','physics','setup','corners','comparison','conditions','cornerProfile','officialTelemetry'])||!['vehicle','physics','setup','corners','comparison','conditions'].every(k=>Object.hasOwn(c,k)))return false;
 if(Object.hasOwn(c,'officialTelemetry')&&(!officialTelemetry(c.officialTelemetry)||(c.officialTelemetry.drift?.mode==='event'&&race!=='drift')||(c.officialTelemetry.drift&&c.officialTelemetry.drift.mode!=='event'&&race!=='roam')))return false;
 if(Object.hasOwn(c,'cornerProfile')){const q=c.cornerProfile;if(!exact(q,['source','counts'])||!one(q.source,['estimated','declared'])||!Array.isArray(q.counts)||q.counts.length!==5||!q.counts.every(x=>integer(x,0,500))||q.counts.reduce((a,b)=>a+b,0)>500)return false;if(q.source==='estimated'&&q.counts.reduce((a,b)=>a+b,0)!==m.cornerCount)return false;}
 if(!one(c.vehicle,MODELS)||!exact(c.physics,['profile','balance','version'])||!one(c.physics.profile,['xyz','original','custom','unknown'])||!one(c.physics.balance,['on','off','unknown'])||c.physics.version!=='2026-11-30.1'||(c.physics.profile!=='xyz'&&c.physics.balance!=='unknown'&&c.physics.balance!=='off'))return false;
 const s=c.setup;if(!exact(s,['confirmed','parts','weight','transmission','dynoStale','dyno']))return false;
 if(typeof s.confirmed!=='boolean'||!keys(s.parts,PARTS)||!Array.isArray(s.weight)||s.weight.length!==3||!s.weight.every(x=>one(x,['unknown','installed','owned','available','locked']))||!exact(s.transmission,['factoryGears','currentGears','stages'])||!['factoryGears','currentGears'].every(k=>one(s.transmission[k],['unknown','5','6','other']))||!Array.isArray(s.transmission.stages)||s.transmission.stages.length!==3||!s.transmission.stages.every(x=>one(x,['unknown','owned','available','locked']))||typeof s.dynoStale!=='boolean'||!keys(s.dyno,FIELDS))return false;
 for(const x of Object.values(s.parts))if(!exact(x,['stage','unique','available','uniqueAvailable'])||!one(x.stage,STAGES)||typeof x.unique!=='boolean'||!one(x.available,['unknown','none','1','2','3'])||!one(x.uniqueAvailable,['unknown','available','none']))return false;
 for(const [k,x] of Object.entries(s.dyno)){if(!keys(x,['state','value','min','max'])||!one(x.state,['locked','unlocked']))return false;if(x.state==='locked'||k.endsWith('Curve')){if(!exact(x,['state']))return false;}else{for(const y of ['value','min','max'])if(Object.hasOwn(x,y)&&!finite(x[y],-1e6,1e6))return false;if(Object.hasOwn(x,'min')!==Object.hasOwn(x,'max')||x.min>x.max||x.value<x.min||x.value>x.max)return false;}}
 if(!s.confirmed&&(Object.keys(s.parts).length||Object.keys(s.dyno).length||s.weight.some(x=>x!=='unknown')||s.transmission.stages.some(x=>x!=='unknown')||s.transmission.factoryGears!=='unknown'||s.transmission.currentGears!=='unknown'))return false;
 if(s.dynoStale&&Object.keys(s.dyno).length)return false;
 if(!Array.isArray(c.corners)||c.corners.length>6||c.corners.length>m.cornerCount)return false;
 for(const x of c.corners)if(!exact(x,['angleDeg','radiusM','entryKmh','minKmh','exitKmh','seconds','airborne'])||!finite(x.angleDeg,0,720)||!(x.radiusM===null||finite(x.radiusM,0,10000))||!['entryKmh','minKmh','exitKmh'].every(k=>finite(x[k],0,720))||!finite(x.seconds,0,3600)||typeof x.airborne!=='boolean')return false;
 if(!exact(c.conditions,['modeConfirmed','network','manual','nitro','impacts','wetKnown','airborne'])||typeof c.conditions.modeConfirmed!=='boolean'||!['network','manual','nitro'].every(k=>c.conditions[k]===null||typeof c.conditions[k]==='boolean')||!(c.conditions.impacts===null||integer(c.conditions.impacts,0,10000))||typeof c.conditions.wetKnown!=='boolean'||typeof c.conditions.airborne!=='boolean')return false;
 if(c.comparison!==null&&(!exact(c.comparison,['changed','unknown'])||!integer(c.comparison.changed,0,100)||!integer(c.comparison.unknown,0,100)))return false;
 if(m.referenceMatched&&(!c.comparison||!s.confirmed||c.vehicle==='unknown'||['custom','unknown'].includes(c.physics.profile)||(c.physics.profile==='xyz'&&c.physics.balance==='unknown')||!c.conditions.modeConfirmed||!c.conditions.wetKnown||c.conditions.airborne||c.conditions.impacts!==0||['network','manual','nitro'].some(k=>c.conditions[k]===null)))return false;
 return true;
}
function normalize(v){if(!exact(v,['schema','race','goal','good','bad','metrics','context','history'])||v.schema!==2||!one(v.race,RACES)||!one(v.goal,GOALS)||!one(v.good,TOPICS)||!one(v.bad,TOPICS)||!metric(v.metrics)||!context(v.context,v.race,v.metrics)||!Array.isArray(v.history)||v.history.length>3)return null;
 for(const h of v.history)if(!exact(h,['goal','good','bad','metrics','helpful','correction'])||!one(h.goal,GOALS)||!one(h.good,TOPICS)||!one(h.bad,TOPICS)||!metric(h.metrics)||!one(h.helpful,['yes','partially','no','unknown'])||!one(h.correction,TOPICS))return null;
 const json=JSON.stringify(v);return json.length<=8500?JSON.parse(json):null;}
// Derived on server; never accept caller-supplied balance multipliers.
function balanceFacts(v){const c=v.context,p=c.physics;if(p.profile==='custom'||p.profile==='unknown')return {status:'unknown physics',referenceOnly:true};if(p.profile==='original')return {status:['S2000','INTEGRA','IMPREZA','unknown'].includes(c.vehicle)?'original UG2 reference unavailable':'original UG2 reference selected',referenceOnly:true};if(p.balance==='on'&&v.race==='streetx'&&c.vehicle==='COROLLA')return {status:'partial balance data',enginePercent:-8,weightPercent:10,sourceDate:'2026-11-30',referenceOnly:true};return {status:'unknown modifications',referenceOnly:true};}
Object.defineProperty(globalThis,'FrontvexCoachContractV2',{value:Object.freeze({normalize,balanceFacts,forServer,officialTelemetry,MODELS:Object.freeze(MODELS),PARTS:Object.freeze(PARTS),FIELDS:Object.freeze(FIELDS)}),writable:false,configurable:false});
})();
