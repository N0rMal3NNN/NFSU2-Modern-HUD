/* Custom Local AI rule editor engine. Declarative JSON only; no eval or dynamic execution. */
(()=>{
'use strict';
const KEY='frontvexCustomCoachV1',MAX_BYTES=16384,MAX_RULES=24,MAX_CONDITIONS=6;
const METRICS=Object.freeze({distanceM:[50,100000],cornerCount:[0,500],maxKmh:[1,720],referenceMatched:'boolean',wetComparable:'boolean',cornerDeltaSeconds:[-3600,3600],nonCornerDeltaSeconds:[-3600,3600],impacts:[0,10000],zero100Seconds:[.1,300]});
const ACTIONS=Object.freeze({
 repeat_matched:'Record comparable runs on the same route and in comparable conditions.',
 review_braking:'Review braking points and compare braking distance in matched runs.',
 review_cornering:'Review corner entry, minimum speed and exit speed in matched runs.',
 review_acceleration:'Test acceleration and gearing before changing the car or setup.',
 review_top_speed:'Compare straight-line speed under matched conditions.',
 review_line:'Compare racing lines and sector times on the same route.',
 review_stability:'Check stability and impacts before adding more power.',
 review_consistency:'Repeat the same test to assess consistency.',
 compare_setup:'Compare measured results with a different setup before changing upgrades.',
 compare_car:'Compare measured results from candidate cars before switching.'
});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const exact=(v,ks)=>obj(v)&&Object.keys(v).length===ks.length&&ks.every(k=>own(v,k));
const clone=v=>JSON.parse(JSON.stringify(v));
const measured=(k,v)=>own(METRICS,k)&&(METRICS[k]==='boolean'?typeof v==='boolean':typeof v==='number'&&Number.isFinite(v)&&v>=METRICS[k][0]&&v<=METRICS[k][1]);
const TEMPLATE=JSON.stringify({schema:1,rules:[
 {id:'need_reference',when:[{metric:'referenceMatched',op:'eq',value:false}],action:'repeat_matched'},
 {id:'weather',when:[{metric:'referenceMatched',op:'eq',value:true},{metric:'wetComparable',op:'eq',value:false}],action:'repeat_matched'},
 {id:'corner_loss',when:[{metric:'referenceMatched',op:'eq',value:true},{metric:'wetComparable',op:'eq',value:true},{metric:'cornerCount',op:'gte',value:2},{metric:'cornerDeltaSeconds',op:'gt',value:.5}],action:'review_cornering'},
 {id:'straight_loss',when:[{metric:'referenceMatched',op:'eq',value:true},{metric:'wetComparable',op:'eq',value:true},{metric:'cornerCount',op:'gte',value:2},{metric:'cornerDeltaSeconds',op:'lte',value:.5},{metric:'nonCornerDeltaSeconds',op:'gt',value:1}],action:'review_acceleration'},
 {id:'impacts',when:[{metric:'impacts',op:'gt',value:0}],action:'review_stability'}
]},null,2);
function validate(source){
 const bad=(code,detail)=>({ok:false,code,detail});
 if(typeof source!=='string'||source.length>MAX_BYTES||new TextEncoder().encode(source).length>MAX_BYTES)return bad('SIZE_LIMIT','Use at most 16 KB of JSON rule code.');
 let p;try{p=JSON.parse(source);}catch{return bad('INVALID_JSON','Expected valid JSON, not JavaScript or Markdown.');}
 if(!exact(p,['schema','rules'])||p.schema!==1||!Array.isArray(p.rules)||!p.rules.length||p.rules.length>MAX_RULES)return bad('INVALID_SCHEMA','Expected schema 1 with 1–24 rules.');
 const seen=new Set();
 for(let i=0;i<p.rules.length;i++){
  const r=p.rules[i],label='Rule '+(i+1)+': ';
  if(!exact(r,['id','when','action'])||typeof r.id!=='string'||!/^[a-zA-Z0-9_-]{1,40}$/.test(r.id)||seen.has(r.id)||!own(ACTIONS,r.action)||!Array.isArray(r.when)||!r.when.length||r.when.length>MAX_CONDITIONS)return bad('INVALID_RULE',label+'Use a unique ID, supported action and 1–6 conditions.');
  seen.add(r.id);
  for(const c of r.when){
   if(!exact(c,['metric','op','value'])||!measured(c.metric,c.value)||!(METRICS[c.metric]==='boolean'?['eq']:['eq','gt','gte','lt','lte']).includes(c.op))return bad('INVALID_CONDITION',label+'Unknown metric, comparison or out-of-range threshold.');
  }
  // Comparisons must explicitly require a matched reference and comparable weather.
  if(r.when.some(c=>['cornerDeltaSeconds','nonCornerDeltaSeconds'].includes(c.metric))&&!['referenceMatched','wetComparable'].every(k=>r.when.some(c=>c.metric===k&&c.op==='eq'&&c.value===true)))return bad('MISSING_COMPARISON_GUARD',label+'Require referenceMatched and wetComparable before using time deltas.');
 }
 return {ok:true,program:p};
}
function matches(c,m){
 const v=own(m,c.metric)?m[c.metric]:undefined;if(!measured(c.metric,v))return false;
 switch(c.op){case 'eq':return v===c.value;case 'gt':return v>c.value;case 'gte':return v>=c.value;case 'lt':return v<c.value;case 'lte':return v<=c.value;default:return false;}
}
function evaluate(source,metrics){
 const v=validate(source);if(!v.ok)return v;
 if(!obj(metrics)||!['distanceM','cornerCount','maxKmh','referenceMatched','wetComparable'].every(k=>measured(k,metrics[k])))return {ok:false,code:'INVALID_SAMPLE',detail:'A completed compatible local report is required.'};
 const safe={};for(const k of Object.keys(METRICS))if(own(metrics,k)&&measured(k,metrics[k]))safe[k]=metrics[k];
 // Missing or untrusted comparative inputs never trigger delta advice.
 if(safe.referenceMatched!==true||safe.wetComparable!==true){delete safe.cornerDeltaSeconds;delete safe.nonCornerDeltaSeconds;}
 const selected=v.program.rules.filter(r=>r.when.every(c=>matches(c,safe)));
 const actions=[...new Set(selected.map(r=>r.action))].slice(0,5);
 if(!actions.length)return {ok:false,code:'NO_MATCHING_RULE',detail:'No custom rule applies to this sample. Improve the rules or choose Default Local AI.'};
 return {ok:true,matchedRules:selected.map(r=>r.id),actions,recommendations:actions.map(a=>ACTIONS[a])};
}
function create(storage){
 if(!storage?.get||!storage?.set)throw Error('STORAGE_REQUIRED');
 let queue=Promise.resolve();
 async function load(){const raw=(await storage.get(KEY))[KEY];const v=validate(raw?.source);return {mode:raw?.mode==='custom'&&v.ok?'custom':'default',source:v.ok?raw.source:TEMPLATE,invalidStoredCode:raw?.mode==='custom'&&!v.ok};}
 function write(fn){const task=queue.catch(()=>{}).then(async()=>{const s=await load(),next=fn(s);await storage.set({[KEY]:next});return clone(next);});queue=task;return task;}
 return Object.freeze({load,validate,test:evaluate,
  apply(source,metrics){const result=evaluate(source,metrics);if(!result.ok)return Promise.resolve(result);return write(()=>({mode:'custom',source})).then(()=>result);},
  useDefault(){return write(s=>({mode:'default',source:s.source}));},
  resetCustomCode(){return write(()=>({mode:'default',source:TEMPLATE}));},
  async run(metrics,defaultRecommendations){const s=await load();const fallback=Array.isArray(defaultRecommendations)?defaultRecommendations.slice():[];
   if(s.mode==='default')return {mode:'default',recommendations:fallback,...(s.invalidStoredCode?{warning:'Invalid saved custom rules. Default Local AI used.'}:{})};
   const r=evaluate(s.source,metrics);return r.ok?{mode:'custom',recommendations:r.recommendations,matchedRules:r.matchedRules}:{mode:'default',recommendations:fallback,warning:r.detail,code:r.code};
  }
 });
}
const generationPrompt='Generate or improve FRONTVEX Local AI rule code for NFSU2.xyz driving analysis only. Return JSON only, schema 1. Keep the exact structure {schema:1,rules:[{id:"unique_id",when:[{metric:"metric_name",op:"gt",value:1}],action:"supported_action"}]}. No JavaScript, HTML, external requests, new fields or general chat. 1–24 rules, 1–6 AND conditions each. Operators: eq, gt, gte, lt, lte (booleans eq only). Metrics and ranges: '+JSON.stringify(METRICS)+'. Actions: '+JSON.stringify(ACTIONS)+'. Any rule using cornerDeltaSeconds or nonCornerDeltaSeconds must explicitly require referenceMatched eq true and wetComparable eq true. Missing metrics never match. Do not claim measured improvements without evidence. Existing template: '+TEMPLATE;
Object.defineProperty(globalThis,'FrontvexCustomCoach',{value:Object.freeze({create,validate,evaluate,TEMPLATE,generationPrompt,METRICS,ACTIONS,KEY}),writable:false,configurable:false});
})();
