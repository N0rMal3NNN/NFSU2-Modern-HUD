(()=>{'use strict';
const contract=globalThis.FrontvexCoachContractV2;
const tuning=globalThis.FrontvexCoachTuning;
const round=(v,n=100)=>Math.round(v*n)/n;
const bool=v=>typeof v==='boolean'?v:null;
function build(entry,run,r,ab,physics,history=[]){
 const s=run.setup||{},confirmed=s.status==='saved',t=tuning.clean(confirmed?s.tuning:null,confirmed?s.parts?.transmission?.stage:null);
 const parts={};if(confirmed)for(const k of contract.PARTS){const x=s.parts?.[k];if(x)parts[k]={stage:x.stage,unique:x.unique,available:x.available,uniqueAvailable:x.uniqueAvailable};}
 const conditions={modeConfirmed:run.conditions?.mode===run.race&&run.conditions?.mixed===false,network:bool(run.conditions?.network),manual:bool(run.conditions?.manual),nitro:bool(run.conditions?.nitro),impacts:Number.isInteger(run.conditions?.impacts)&&run.conditions.impacts>=0&&run.conditions.impacts<=10000?run.conditions.impacts:null,wetKnown:run.samples.every(x=>Number.isFinite(x.wet)),airborne:run.samples.some(x=>x.airborne)};
 const c={vehicle:contract.MODELS.includes(physics.model)?physics.model:'unknown',physics:{profile:confirmed?physics.profile:'unknown',balance:confirmed?physics.balance:'unknown',version:physics.version},setup:{confirmed,parts,weight:t.weight,transmission:t.transmission,dynoStale:t.dynoStale,dyno:confirmed&&!t.dynoStale?t.dyno[run.race]||{}:{}},corners:r.corners.slice().sort((a,b)=>b.angleDeg-a.angleDeg).filter(x=>Number.isFinite(x.angleDeg)&&x.angleDeg<=720&&Number.isFinite(x.seconds)&&x.seconds<=3600).slice(0,6).map(x=>({angleDeg:round(x.angleDeg),radiusM:Number.isFinite(x.radius)&&x.radius>=0&&x.radius<=10000?round(x.radius):null,entryKmh:round(x.entrySpeed),minKmh:round(x.minimumSpeed),exitKmh:round(x.exitSpeed),seconds:round(x.seconds),airborne:!!x.airborne})),comparison:entry.metrics.referenceMatched&&ab?.ok?{changed:ab.changed,unknown:ab.unknown}:null,conditions};
 const metrics={...entry.metrics};if(!c.comparison||!confirmed||!conditions.modeConfirmed||!conditions.wetKnown||conditions.airborne||conditions.impacts!==0||['network','manual','nitro'].some(k=>conditions[k]===null)){metrics.referenceMatched=false;metrics.wetComparable=false;delete metrics.cornerDeltaSeconds;delete metrics.nonCornerDeltaSeconds;c.comparison=null;}
 const counts=[0,0,0,0,0];for(const x of r.corners){const a=x.angleDeg;if(!Number.isFinite(a)||a<0)continue;counts[a<45?0:a<90?1:a<120?2:a<150?3:4]++;}if(counts.reduce((a,b)=>a+b,0)===metrics.cornerCount)c.cornerProfile={source:'estimated',counts};
 if(run.officialTelemetry&&contract.officialTelemetry(run.officialTelemetry))c.officialTelemetry=run.officialTelemetry;
 const base={schema:2,race:entry.race,goal:entry.goal,good:entry.good,bad:entry.bad,metrics,context:c,history};return contract.normalize(base);
}
Object.defineProperty(globalThis,'FrontvexCoachAdvancedV2',{value:Object.freeze({build}),writable:false,configurable:false});})();
