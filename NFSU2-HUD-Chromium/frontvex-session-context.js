/* Local official feed context. No world coordinates, identities or networking. */
(()=>{'use strict';
const maps={bayview:'Bayview',ug1:'Underground 1',rockport:'Rockport',palmont:'Palmont'};
const districts=['City Core','Beacon Hill','Jackson Heights','Coal Harbor','Airport'];
const kinds=['circuit','sprint','drag','drift','streetx','url','outrun','dyno'];
const count=v=>Number.isSafeInteger(v)&&v>=0?v:null;
const text=(v,max=100)=>typeof v==='string'?v.slice(0,max):'';
function context(m){const s=m?.state||{};if(m?.nfsu2!=='car'||m.v!==1||m.car!==true||s.world!==true||s.replay||s.photo||s.drone||s.skate)return null;
 const map=Object.hasOwn(maps,m.map)?m.map:null,kind=kinds.includes(m.race?.kind)&&s.race===true?m.race.kind:null;
 const raceActive=s.race===true;const phase=raceActive?(s.finished?'Finished':s.paused?'Paused':s.countdown?'Countdown':s.cutscene?'Intro':s.menu?'Menu':s.driving||(kind==='drag'&&s.autopilot)?'Active':'Unknown'):s.roam?'Free Roam':'Unknown';
 return {map,city:map?maps[map]:null,district:map==='bayview'&&s.roam&&districts.includes(m.district)?m.district:null,track:count(m.track)||null,kind,raceActive,phase,raceTime:typeof m.race?.raceTime==='number'&&Number.isFinite(m.race.raceTime)&&m.race.raceTime>=0?m.race.raceTime:null,name:kind?text(m.race?.name):'',reverse:kind&&typeof m.race?.reverse==='boolean'?m.race.reverse:null,traffic:typeof m.traffic==='boolean'?m.traffic:null,drift:s.roam&&m.drift?.on===true&&['original','drift','assisted'].includes(m.drift.handling)?m.drift.handling:null,cruise:s.roam&&typeof m.cruise?.on==='boolean'?m.cruise.on:null,damage:typeof m.damage?.on==='boolean'?m.damage.on:null,dents:m.damage?.on===true?count(m.damage.dents):null,resets:count(m.events?.resets)};
}
function create(clock=()=>performance.now()){let lastAt=-Infinity,frame=null,previous=null,cur=null,seen=false,lastRequest=-Infinity,attempt=0;
 function observe(m){if(m?.nfsu2!=='car'||m.v!==1||count(m.frame)===null)return [];const now=clock();if(frame===m.frame&&now-lastAt<3000)return [];const reset=frame===null||m.frame<frame||now-lastAt>3000;frame=m.frame;lastAt=now;seen=true;attempt=0;const next=context(m),out=[];if(!reset&&previous&&next){if(next.kind&&next.phase==='Finished'&&previous.kind===next.kind&&previous.track===next.track&&['Active','Paused','Menu'].includes(previous.phase))out.push('finish');if(next.kind&&next.kind===previous.kind&&next.track!==null&&next.track===previous.track&&next.phase==='Countdown'&&['Active','Paused','Menu','Finished'].includes(previous.phase)&&previous.raceTime>0&&next.raceTime===0)out.push('restart');if(next.kind&&next.kind===previous.kind&&next.track===previous.track&&next.phase==='Active'&&previous.phase==='Countdown')out.push('start');}previous=next;cur=next;return out;}
 function get(){return clock()-lastAt<=3000?cur:null;}
 function recovery(){const now=clock();if(!seen||now-lastAt<5000||now-lastRequest<Math.min(60000,5000*2**Math.min(attempt,4)))return false;lastRequest=now;attempt++;return true;}
 return Object.freeze({observe,get,recovery,busy(){const c=get();return !!c?.raceActive&&c.phase!=='Finished';}});
}
function facts(m){const info=globalThis.FrontvexOfficialVehicleInfo?.cache.get();return globalThis.FrontvexCoachOfficialSession?.facts(info,m)||null;}
function rows(c){return c?[['Map',c.city||'Unknown'],['District',c.district||'—'],['Track',c.track??'—'],['Official event',c.kind||'None'],['Race state',c.phase],['Traffic',c.traffic===null?'Unknown':c.traffic?'On':'Off'],['Drift handling',c.drift||'—'],['Cruise',c.cruise===null?'—':c.cruise?'On':'Off'],['Crash damage',c.damage===null?'Unknown':c.damage?'On':'Off'],['Dents',c.dents??'—']]:[];}
Object.defineProperty(globalThis,'FrontvexSessionContext',{value:Object.freeze({context,create,facts,rows}),writable:false,configurable:false});})();
