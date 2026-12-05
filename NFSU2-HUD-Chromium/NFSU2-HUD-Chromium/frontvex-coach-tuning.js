/* Game-specific manual tuning knowledge. No game writes, network, or invented slider ranges. */
(()=>{'use strict';
const RACES=['circuit','sprint','drag','drift','streetx','url','roam'];
const WEIGHT=['unknown','installed','owned','available','locked'];
const OWNED=['unknown','owned','available','locked'];
const FIELDS=Object.freeze([
 ['Suspension',[['frontLowering','Front Lowering'],['rearLowering','Rear Lowering'],['frontSprings','Front Springs'],['rearSprings','Rear Springs'],['frontShocks','Front Shocks'],['rearShocks','Rear Shocks'],['frontSway','Front Sway Bar'],['rearSway','Rear Sway Bar'],['steeringRatio','Steering Ratio']]],
 ['Drivetrain',[['finalDrive','Final Drive Ratio']]],
 ['Aerodynamics',[['frontForce','Front Downforce'],['rearForce','Rear Downforce']]],
 ['Tires & Brakes',[['frontGrip','Front Tire Grip'],['rearGrip','Rear Tire Grip'],['brakeBias','Brake Bias']]],
 ['Nitrous',[['nitrousPower','Power / Duration']]],
 ['ECU & Turbo (availability only)',[['ecuCurve','ECU RPM Curve',true],['turboCurve','Turbo RPM Curve',true]]]
]);
const fieldList=FIELDS.flatMap(x=>x[1]);
const enumValue=(v,list)=>list.includes(v)?v:'unknown';
// Technical bound only; not a claimed in-game slider limit.
const number=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e6?Math.round(v*100000)/100000:null;
function cleanProfile(v){const out={};for(const [key,,curve] of fieldList){const x=v?.[key];if(!x)continue;const state=enumValue(x.state,['unknown','unlocked','locked']);if(state==='unknown')continue;out[key]={state};if(state==='unlocked'&&!curve){const val=number(x.value),min=number(x.min),max=number(x.max);if(val!==null)out[key].value=val;if(min!==null&&max!==null&&min<=max&&(val===null||val>=min&&val<=max)){out[key].min=min;out[key].max=max;}}}return out;}
// Synthetic UI examples only. Never stored in a vehicle setup or passed to an AI report.
function demoProfile(kind){
 const profiles={circuit:{frontLowering:-2.25,rearLowering:-2.3,frontSprings:8.75,rearSprings:6.44,frontShocks:9.33,rearShocks:9.33,frontSway:8.52,rearSway:7.43,steeringRatio:1.08,finalDrive:3.8,frontForce:7,rearForce:8,frontGrip:8.5,rearGrip:9,brakeBias:60,nitrousPower:5},drag:{frontLowering:-1,rearLowering:-1.5,frontSprings:5.5,rearSprings:7,frontShocks:5,rearShocks:6,frontSway:4,rearSway:5,steeringRatio:1,finalDrive:4.2,frontForce:2,rearForce:3,frontGrip:6,rearGrip:9,brakeBias:55,nitrousPower:8}};
 if(!Object.hasOwn(profiles,kind))return {};
 return cleanProfile({...Object.fromEntries(Object.entries(profiles[kind]).map(([k,value])=>[k,{state:'unlocked',value}])),ecuCurve:{state:'unlocked'},turboCurve:{state:'unlocked'}});
}
function clean(v,activeTrans){const transmission={factoryGears:enumValue(v?.transmission?.factoryGears,['5','6','other']),currentGears:enumValue(v?.transmission?.currentGears,['5','6','other']),stages:[0,1,2].map(i=>enumValue(v?.transmission?.stages?.[i],OWNED))};if(['1','2','3'].includes(activeTrans))transmission.stages[Number(activeTrans)-1]='owned';const weight=[0,1,2].map(i=>enumValue(v?.weight?.[i],WEIGHT));const dyno={};for(const r of RACES){const p=cleanProfile(v?.dyno?.[r]);if(Object.keys(p).length)dyno[r]=p;}return {transmission,weight,weightUnique:enumValue(v?.weightUnique,WEIGHT),dyno,dynoStale:v?.dynoStale===true};}
function advice(setup,race,goal){const v=clean(setup?.tuning,setup?.parts?.transmission?.stage),d=v.dynoStale?{}:v.dyno[race]||{},t=v.transmission,out=[];const open=k=>d[k]?.state==='unlocked';const describe=k=>d[k]?.value!==undefined?' (recorded '+d[k].value+')':'';const speed=['acceleration','top_speed'].includes(goal)||race==='drag',handling=['cornering','racing_line','stability'].includes(goal)||['circuit','streetx'].includes(race);
 if(t.factoryGears!=='unknown'&&t.currentGears!=='unknown')out.push('Transmission: factory '+t.factoryGears+' gears; current '+t.currentGears+'. A sixth gear is not automatically an upgrade for acceleration.');
 const owned=t.stages.map((x,i)=>x==='owned'&&String(i+1)!==setup?.parts?.transmission?.stage?'Stage '+(i+1):null).filter(Boolean);
 if(owned.length&&speed)out.push('Owned transmission alternatives: '+owned.join(', ')+'. If selectable in the shop, compare acceleration and top speed on the same car. Stage 2 can outperform Stage 3 for acceleration; Stage 3 with sixth gear may improve top speed. Results vary by car.');
 if(open('finalDrive')&&speed)out.push('Dyno Final Drive'+describe('finalDrive')+': test toward Acceleration or Top Speed according to the goal. Compare timed acceleration and limiter behaviour; no universal ratio.');
 if(v.dynoStale)out.push('Installed parts or gear count changed. Review and confirm the saved Dyno profiles before using their settings for advice.');
 const aero=['frontForce','rearForce'].filter(open);
 if(aero.length){const axes=aero.map(k=>(k==='frontForce'?'Front':'Rear')+' Downforce'+describe(k)).join(', ');out.push('Aerodynamics: '+axes+'. '+(handling&&!speed?'For grip and cornering, test a small increase on one unlocked axis at a time; check balance, corner time and exit speed.':speed&&!handling?'For acceleration/top speed, test a small decrease on one unlocked axis at a time; compare acceleration and terminal speed while checking stability.':'Balance straight-line performance against grip: test one unlocked axis at a time and compare straight and corner times.')+' Change only within the actual in-game range; skip any direction already at its limit.');}
 else if(speed||handling)out.push('Aerodynamics: confirm Front/Rear Downforce availability in Dyno Setup for this race. No downforce adjustment is recommended while availability is unknown or locked.');
 if(handling&&['frontSprings','rearSprings','frontShocks','rearShocks','frontSway','rearSway','steeringRatio','frontGrip','rearGrip'].some(open))out.push('Handling: use only the unlocked settings recorded for this race; change one setting and compare grip, balance and corner time.');
 if(goal==='braking'&&open('brakeBias'))out.push('Brake Bias'+describe('brakeBias')+': test a small adjustment and compare braking distance and stability.');
 if(!Object.values(d).some(x=>x.state==='unlocked'))out.push('No unlocked Dyno sliders confirmed for '+race+'. Record the current values and availability in My Car → Dyno Setup.');
 return out;
}
Object.defineProperty(globalThis,'FrontvexCoachTuning',{value:Object.freeze({RACES,WEIGHT,OWNED,FIELDS,cleanProfile,demoProfile,clean,advice}),writable:false,configurable:false});
})();
