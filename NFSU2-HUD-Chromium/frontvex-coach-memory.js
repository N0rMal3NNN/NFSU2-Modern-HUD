/* Local-only bounded memory for FRONTVEX Driving Coach. No external requests. */
(()=>{
'use strict';
const KEY='frontvexCoachMemoryV1',LIMIT={local:50,advanced:30,feedback:50},MAX_BYTES=480000;
const TOPICS=['cornering','braking','acceleration','top_speed','racing_line','consistency','stability','none'];
const GOALS=[...TOPICS.filter(x=>!['none','stability'].includes(x)),'car_choice','upgrade_priority'];
const RACES=['circuit','sprint','drag','drift','streetx','url','roam'];
const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const token=v=>typeof v==='string'&&/^[a-zA-Z0-9_.:-]{1,100}$/.test(v);
const safeText=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const clone=v=>JSON.parse(JSON.stringify(v));
const blank=()=>({schema:1,settings:{rememberLocal:true,rememberAdvanced:true,adaptive:true,contextCount:3},profile:{goal:'consistency',good:'none',bad:'none'},local:[],advanced:[],feedback:[]});
const size=v=>new TextEncoder().encode(JSON.stringify(v)).length;
function metrics(m){
 if(!m||!finite(m.distanceM,50,100000)||!Number.isSafeInteger(m.cornerCount)||!finite(m.cornerCount,0,500)||!finite(m.maxKmh,1,720)||typeof m.referenceMatched!=='boolean'||typeof m.wetComparable!=='boolean')return null;
 const out={distanceM:Math.round(m.distanceM),cornerCount:m.cornerCount,maxKmh:Math.round(m.maxKmh),referenceMatched:m.referenceMatched,wetComparable:m.wetComparable};
 for(const [k,lo,hi] of [['cornerDeltaSeconds',-3600,3600],['nonCornerDeltaSeconds',-3600,3600],['impacts',0,10000],['zero100Seconds',.1,300]])if(finite(m[k],lo,hi))out[k]=Math.round(m[k]*100)/100;
 if(!m.referenceMatched){delete out.cornerDeltaSeconds;delete out.nonCornerDeltaSeconds;}
 if(m.referenceMatched&&(!finite(out.cornerDeltaSeconds,-3600,3600)||!finite(out.nonCornerDeltaSeconds,-3600,3600)))return null;
 return out;
}
function entry(v){
 if(!v||!token(v.id)||!finite(v.at,0,8640000000000000)||!token(v.car)||!token(v.route)||!RACES.includes(v.race)||!GOALS.includes(v.goal))return null;
 const m=metrics(v.metrics);if(!m)return null;
 // Route ID refers to a locally established comparable route/reference, not a player-entered name.
 const e={id:v.id,at:v.at,car:v.car,route:v.route,race:v.race,goal:v.goal,metrics:m,good:TOPICS.includes(v.good)?v.good:'none',bad:TOPICS.includes(v.bad)?v.bad:'none',summary:safeText(v.summary,2000)};
 return e;
}
function rating(v){
 if(!v||!token(v.id)||!token(v.reportId)||!['yes','partially','no'].includes(v.value)||!finite(v.at,0,8640000000000000))return null;
 return {id:v.id,reportId:v.reportId,value:v.value,at:v.at,correction:TOPICS.includes(v.correction)?v.correction:'none'};
}
function unique(values,clean,limit){const out=[],seen=new Set();for(const v of (Array.isArray(values)?values:[]).slice(0,limit*3).map(clean).filter(Boolean).sort((a,b)=>b.at-a.at)){if(!seen.has(v.id)){out.push(v);seen.add(v.id);}if(out.length===limit)break;}return out;}
function normalize(v){
 const s=blank();if(v?.schema!==1)return s;
 for(const k of ['rememberLocal','rememberAdvanced','adaptive'])if(typeof v.settings?.[k]==='boolean')s.settings[k]=v.settings[k];
 if(Number.isSafeInteger(v.settings?.contextCount)&&finite(v.settings.contextCount,0,3))s.settings.contextCount=v.settings.contextCount;
 if(GOALS.includes(v.profile?.goal))s.profile.goal=v.profile.goal;
 for(const k of ['good','bad'])if(TOPICS.includes(v.profile?.[k]))s.profile[k]=v.profile[k];
 s.local=unique(v.local,entry,LIMIT.local);s.advanced=unique(v.advanced,entry,LIMIT.advanced);
 s.feedback=unique(v.feedback,rating,LIMIT.feedback);
 const ids=new Set([...s.local,...s.advanced].map(x=>x.id));s.feedback=s.feedback.filter(x=>ids.has(x.reportId));
 while(size(s)>MAX_BYTES&&(s.local.length||s.advanced.length)){const a=s.local.at(-1),b=s.advanced.at(-1);const gone=(!b||a&&a.at<=b.at)?s.local.pop():s.advanced.pop();s.feedback=s.feedback.filter(x=>x.reportId!==gone.id);}
 return s;
}
function context(memory,current){
 const s=normalize(memory),now=entry(current);
 if(!now||!s.settings.contextCount)return [];
 const seen=new Set(),all=[...s.local,...s.advanced].filter(x=>x.id!==now.id&&x.car===now.car&&x.route===now.route&&x.race===now.race&&x.at<now.at);
 // Rank goal matches first, then recent records. Deduplicate same run across local/advanced.
 return all.sort((a,b)=>Number(b.goal===now.goal)-Number(a.goal===now.goal)||b.at-a.at).filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true;}).slice(0,s.settings.contextCount).map(x=>{
  const f=s.settings.adaptive?s.feedback.find(r=>r.reportId===x.id):null;
  // No local ID, car, route, time, summary, or previous AI text leaves the device.
  return {goal:x.goal,good:x.good,bad:x.bad,metrics:clone(x.metrics),helpful:f?.value??'unknown',correction:f?.correction??'none'};
 });
}
function adaptiveProfile(memory,current){
 const s=normalize(memory),now=entry(current),base={...s.profile,correction:null,evidenceCount:0,note:'Manual driving preferences only.'};
 if(!s.settings.adaptive||!now)return base;
 const same=[...s.local,...s.advanced].filter(x=>x.car===now.car&&x.route===now.route&&x.race===now.race);
 const ids=new Set(same.map(x=>x.id)),votes=s.feedback.filter(f=>ids.has(f.reportId)&&f.correction!=='none'&&f.value!=='yes');
 const counts={};for(const f of votes)counts[f.correction]=(counts[f.correction]||0)+1;
 const top=Object.entries(counts).sort((a,b)=>b[1]-a[1]);
 if(top.length&&top[0][1]>=2&&(!top[1]||top[0][1]>top[1][1])){base.correction=top[0][0];base.evidenceCount=top[0][1];base.note='Repeated subjective feedback; verify with matched performance tests.';}
 return base;
}
function create(storage,{lock=globalThis.navigator?.locks}={}){
 if(!storage?.get||!storage?.set)throw Error('STORAGE_REQUIRED');
 let queue=Promise.resolve();
 const load=async()=>normalize((await storage.get(KEY))[KEY]);
 function mutate(fn){
  const task=queue.catch(()=>{}).then(()=>{const write=async()=>{const next=normalize(fn(await load()));await storage.set({[KEY]:next});return clone(next);};return lock?.request?lock.request(KEY,{mode:'exclusive'},write):write();});
  queue=task;return task;
 }
 return Object.freeze({load,save(type,value){if(!['local','advanced'].includes(type)||!entry(value))return Promise.reject(Error('INVALID_REPORT'));return mutate(s=>{if(s.settings[type==='local'?'rememberLocal':'rememberAdvanced'])s[type]=[entry(value),...s[type].filter(x=>x.id!==value.id)];return s;});},
  feedback(reportId,value,correction='none'){return mutate(s=>{if(![...s.local,...s.advanced].some(x=>x.id===reportId)||!['yes','partially','no'].includes(value)||!TOPICS.includes(correction))throw Error('INVALID_FEEDBACK');s.feedback=[{id:reportId,reportId,value,correction,at:Date.now()},...s.feedback.filter(x=>x.reportId!==reportId)];return s;});},
  settings(patch){return mutate(s=>{s.settings={...s.settings,...patch};return s;});},
  profile(patch){return mutate(s=>{s.profile={...s.profile,...patch};return s;});},
  resetProfile(){return mutate(s=>{s.profile=blank().profile;s.feedback=[];return s;});},
  clear(){return mutate(s=>({...blank(),settings:s.settings}));},
  async context(current){return context(await load(),current);},async adaptiveProfile(current){return adaptiveProfile(await load(),current);},
  async export(){return JSON.stringify(await load(),null,2);}
 });
}
Object.defineProperty(globalThis,'FrontvexCoachMemory',{value:Object.freeze({create,normalize,context,adaptiveProfile,metrics,KEY,LIMIT,MAX_BYTES}),configurable:false,writable:false});
})();
