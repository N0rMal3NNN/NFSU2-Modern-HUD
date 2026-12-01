/* Experimental My Car Driving Coach UI — local-only, trusted explicit actions. */
(()=>{
'use strict';
const TOPICS=['none','cornering','braking','acceleration','top_speed','racing_line','consistency','stability'];
const GOALS=['acceleration','top_speed','cornering','braking','racing_line','consistency','car_choice','upgrade_priority'];
const RACES=['circuit','sprint','drag','drift','streetx','url','roam'];
const label=s=>s.replaceAll('_',' ').replace(/^./,x=>x.toUpperCase());
const uuid=()=>crypto.randomUUID();
function mount(root,storage,opts){
 const core=globalThis.FrontvexDrivingCoach,mem=globalThis.FrontvexCoachMemory.create(storage),custom=globalThis.FrontvexCustomCoach.create(storage);
 const doc=root.ownerDocument;
 const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const add=(p,tag,t,cls)=>{const n=el(tag,t,cls);p.append(n);return n;};
 const p=(parent,t)=>add(parent,'p',t,'lab-note'),h=(parent,t)=>add(parent,'h3',t);
 let busy=false,alive=true,runSetup={},run=null,reference=null,refRoute=null,last=null,lastFeed=0,recording=false,loaded=false,dirtyCode=false,editorLoaded=false,currentRace='roam',currentGoal='consistency',currentGood='none',currentBad='none',runRace='roam';
 const recorder=core.recorder();
 const home=root;root=add(home,'div',undefined,'coach-content');const expanded=globalThis.FrontvexCoachWindow.mount(home,root,storage);
 const status=p(root,'Loading local coach…');status.setAttribute('role','status');
 const controls=[];
 function btn(parent,t,fn,managed=true){const b=add(parent,'button',t,'fc-btn');b.type='button';if(managed)controls.push(b);b.addEventListener('click',e=>{if(!e.isTrusted||busy)return;Promise.resolve().then(fn).catch(err=>{status.textContent=err?.message||'Operation failed.';});});return b;}
 function select(parent,t,values,initial){const l=add(parent,'label',t),s=add(l,'select');for(const v of values){const o=add(s,'option',label(v));o.value=v;}s.value=initial;return s;}
 function checkbox(parent,t){const l=add(parent,'label'),c=add(l,'input');c.type='checkbox';l.append(doc.createTextNode(' '+t));return c;}
 function row(parent,t,value){const n=add(parent,'div',undefined,'line');add(n,'span',t);add(n,'b',String(value));}
 btn(root,'Expand View',()=>expanded.open(),false);
 const sec=add(root,'div',undefined,'coach-tabs');const panels={},nav={};let selected='local';
 for(const [k,t] of [['local','Local AI'],['advanced','Advanced AI'],['history','AI History'],['settings','AI Settings'],['editor','Custom Local AI']]){
  const b=btn(sec,t,()=>open(k),false);nav[k]=b;const pane=add(root,'div');pane.hidden=k!=='local';panels[k]=pane;
 }
 const css=add(root,'style');css.textContent='.coach-tabs{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:6px 0}.coach-tabs button[aria-selected=true]{border-color:#54d7cc;color:#aafff1}.coach-editor{box-sizing:border-box;width:100%;min-height:220px;resize:vertical;font:11px monospace;white-space:pre;background:#10212b;color:#e9f8fb;border:1px solid #56707c;border-radius:6px;padding:8px}.coach-actions{display:grid;grid-template-columns:1fr 1fr;gap:5px}.coach-status{overflow-wrap:anywhere}.coach-history{overflow-wrap:anywhere}.coach-report p{white-space:pre-wrap;overflow-wrap:anywhere}';
 const local=panels.local;h(local,'Local AI Driving Coach');p(local,'Free · No account required · Runs locally. Record a route, then repeat it for a comparison. Stop before leaving the driving state. Ctrl+Alt+D stops an active recording.');
 const race=select(local,'Race type',RACES,'roam'),goal=select(local,'Goal',GOALS,'consistency'),good=select(local,'What feels good?',TOPICS,'none'),bad=select(local,'What feels wrong?',TOPICS,'none');
 const recText=p(local,'No recording.');const recActions=add(local,'div',undefined,'coach-actions');
 const start=btn(recActions,'Start Recording',()=>{if(recording||!loaded)return;run=null;last=null;reportBox.replaceChildren();runRace=race.value;runSetup={};recorder.start();recording=true;lastFeed=performance.now();status.textContent='Recording armed — close the phone and drive. Ctrl+Alt+D stops.';expanded.close();opts.close?.();sync();});
 const stop=btn(recActions,'Stop Recording',()=>finish());
 const referenceBtn=btn(recActions,'Use as Reference',()=>{if(!run)return;reference=run;refRoute=run.id;last=null;reportBox.replaceChildren();status.textContent='Session reference saved in RAM. Repeat this route in the same direction.';sync();});
 const clearRef=btn(recActions,'Clear Reference',()=>{reference=null;refRoute=null;status.textContent='Reference cleared.';sync();});
 const analyse=btn(local,'Generate Local Report',()=>generate());const reportBox=add(local,'div',undefined,'coach-report');
 const advanced=panels.advanced;h(advanced,'Advanced AI Driving Coach');p(advanced,'Registered Frontvex players only. Game analysis only — no general chat. Local AI remains unlimited.');
 const advStatus=p(advanced,'Check your connection and AI credits.');advStatus.setAttribute('role','status');
 const advCredits=p(advanced,'Daily AI credits: —');let advBusy=false,advState=null,advWaitUntil=0,advCheckedAt=0,advLastCheck=0,advSession=null;
 const consent=checkbox(advanced,'I agree to send the selected game metrics and feedback to FRONTVEX and Cloudflare Workers AI for this report.');
 p(advanced,'No raw coordinates, account ID, previous AI text or custom code are sent to the model. The authenticated server enforces limits. A dispatched attempt can consume a credit even on provider failure. Reports are stored locally according to your settings.');
 const advPreview=add(advanced,'div'),advResult=add(advanced,'div',undefined,'coach-report');
 const bridge=()=>globalThis.__frontvexCommunication?.coach?.();
 const errors={AI_NOT_CONNECTED:'Connect a registered Frontvex account with an active Car Feed.',AI_DISABLED:'Advanced AI is disabled by the administrator.',AI_DAILY_LIMIT:'Daily credits exhausted.',AI_GLOBAL_LIMIT:'Global daily AI limit reached.',AI_COOLDOWN:'Wait before requesting another analysis.',AI_STATUS_COOLDOWN:'Wait 10 seconds before checking status again.',AI_UNAVAILABLE:'Provider unavailable. A dispatched attempt may have consumed one credit.',AI_RESPONSE_INVALID:'AI returned an invalid report. A dispatched attempt may have consumed one credit.',AI_TIMEOUT:'No reply received. Credit usage is unknown; check status before retrying.',AI_CONNECTION_LOST:'Connection lost. Credit usage is unknown; check status before retrying.',UNSUPPORTED_REPORT:'Unsupported game report. No AI request made.',AI_BUSY:'An AI request is already in progress.',AI_CONSENT_REQUIRED:'Consent is required.'};
 function showError(x){advStatus.textContent=errors[x?.code]||'Advanced AI unavailable.';}
 function advSync(){const now=Date.now(),link=bridge(),connected=link?.connected()===true,session=link?.session?.()??null;if(!connected||session!==advSession){advState=null;advSession=session;advWaitUntil=0;}const wait=Math.max(0,Math.ceil((advWaitUntil-now)/1000)),fresh=advState&&now-advCheckedAt<300000&&now<advState.resetAt;
  advCredits.textContent=fresh?'Daily AI credits: '+advState.remaining+' / '+advState.dailyLimit+' · Reset '+new Date(advState.resetAt).toLocaleString()+(wait?' · Cooldown '+wait+'s':''):'Daily AI credits: —';
  checkAI.disabled=advBusy||!connected||now-advLastCheck<10000;
  generateAIButton.disabled=advBusy||busy||!connected||!last||!consent.checked||!fresh||!advState.enabled||!advState.globalAvailable||advState.remaining<=0||wait>0;
  if(!connected&&!advBusy)advStatus.textContent='Connect your registered account and active Car Feed. Server AI must be enabled.';
 }
 function statusResult(x){if(!x?.ok||typeof x.enabled!=='boolean'||!Number.isSafeInteger(x.remaining)||x.remaining<0||!Number.isSafeInteger(x.dailyLimit)||x.dailyLimit<1||x.remaining>x.dailyLimit||typeof x.globalAvailable!=='boolean'||!Number.isFinite(x.resetAt)||!Number.isFinite(x.retryAfterMs)||!Number.isFinite(x.cooldownSeconds)){advState=null;showError(x);return;}
  advState=x;advCheckedAt=Date.now();advWaitUntil=advCheckedAt+Math.max(0,x.retryAfterMs);advStatus.textContent=!x.enabled?'Advanced AI is disabled by the administrator.':!x.globalAvailable?'Global daily AI limit reached.':'Advanced AI status updated.';
 }
 const checkAI=btn(advanced,'Check AI Credits',async()=>{if(advBusy||!bridge()?.connected())return;advLastCheck=Date.now();advBusy=true;advSync();try{statusResult(await bridge().status());}catch{advState=null;advStatus.textContent='Status check failed.';}finally{advBusy=false;advSync();}},false);
 btn(advanced,'Preview Selected Context',async()=>{advPreview.replaceChildren();if(!last){p(advPreview,'Generate a local report first.');return;}const data=await mem.context(last);p(advPreview,data.length+' prior summaries selected. No account identifiers, raw route or AI text.');for(const x of data){row(advPreview,'Previous goal',label(x.goal));row(advPreview,'Distance',x.metrics.distanceM+' m');row(advPreview,'Feedback',x.helpful);}},false);
 const generateAIButton=btn(advanced,'Generate Advanced AI Report',async()=>{
  if(advBusy||busy||!last||!consent.checked||!bridge()?.connected()||generateAIButton.disabled)return;
  const entry={...last,metrics:{...last.metrics}},connection=bridge(),session=connection.session(),started=Date.now();
  consent.checked=false;advBusy=true;advResult.replaceChildren();advStatus.textContent='Generating game analysis…';advSync();
  try{
   const history=await mem.context(entry);
   const report={schema:1,race:entry.race,goal:entry.goal,good:entry.good,bad:entry.bad,setup:entry.setup||{},metrics:entry.metrics,history};
   if(!connection.connected()||connection.session()!==session){advState=null;throw Error('Session changed');}const x=await connection.generate(report);const now=Date.now();
   if(x?.ok===true&&x.report&&['strengths','weaknesses','recommendations'].every(k=>Array.isArray(x.report[k])&&x.report[k].length<=4&&x.report[k].every(v=>typeof v==='string'&&v.length<=400))&&typeof x.report.caution==='string'&&x.report.caution.length<=400){
    h(advResult,'Advanced AI Report');for(const k of ['strengths','weaknesses','recommendations']){h(advResult,label(k));for(const msg of x.report[k])add(advResult,'p',msg);}p(advResult,x.report.caution);
    const summary=[...x.report.strengths,...x.report.weaknesses,...x.report.recommendations,x.report.caution].join('\n').slice(0,2000);
    try{await mem.save('advanced',{...entry,summary});advStatus.textContent='Report received. Local retention settings applied.';}catch{advStatus.textContent='Report received, but local storage failed.';}
   }else showError(x);
   if(advState&&Number.isSafeInteger(x?.remaining)&&x.remaining>=0&&x.remaining<=advState.dailyLimit&&Number.isFinite(x.resetAt)){advState={...advState,remaining:x.remaining,resetAt:x.resetAt};advCheckedAt=now;advWaitUntil=Math.max(started+advState.cooldownSeconds*1000,now+(Number.isFinite(x.retryAfterMs)?Math.max(0,x.retryAfterMs):0));}
   else{advState=null;if(Number.isFinite(x?.retryAfterMs))advWaitUntil=now+Math.max(0,x.retryAfterMs);}
  }catch{advState=null;advStatus.textContent='Request failed. Check credits before trying again.';}finally{advBusy=false;advSync();}
 },false);
 consent.addEventListener('change',advSync);
 const history=panels.history;h(history,'AI History');const historyBox=add(history,'div',undefined,'coach-history');
 const settings=panels.settings;h(settings,'AI Memory Settings');const rememberLocal=checkbox(settings,'Save Local AI reports'),rememberAdvanced=checkbox(settings,'Save Advanced AI reports'),adaptive=checkbox(settings,'Adaptive feedback');
 const count=select(settings,'Prior summaries for Advanced AI',['0','1','2','3'],'3');p(settings,'50 local reports, 30 advanced reports, 50 feedback entries. Maximum 480 KB, excluding temporary route recordings.');
 btn(settings,'Save AI Settings',async()=>{await withBusy(async()=>{await mem.settings({rememberLocal:rememberLocal.checked,rememberAdvanced:rememberAdvanced.checked,adaptive:adaptive.checked,contextCount:Number(count.value)});await mem.profile({goal:goal.value,good:good.value,bad:bad.value});status.textContent='Local settings saved.';});});
 btn(settings,'Reset Driving Profile',async()=>{if(!window.confirm('Reset driving preferences and feedback? Saved reports will remain.'))return;await withBusy(async()=>{const s=await mem.resetProfile();applySettings(s);status.textContent='Driving profile reset.';});});
 btn(settings,'Clear AI Memory',async()=>{if(!window.confirm('Delete all saved AI reports and feedback?'))return;await withBusy(async()=>{const s=await mem.clear();applySettings(s);last=null;reportBox.replaceChildren();historyBox.replaceChildren();status.textContent='AI memory cleared. Temporary route recording and custom rules are separate.';});});
 btn(settings,'Export AI History',async()=>{const data=await mem.export();const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=el('a');a.href=url;a.download='frontvex-ai-history.json';doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 const editor=panels.editor;h(editor,'Custom Local AI Editor');p(editor,'Edit declarative JSON rules, not executable JavaScript. Copy the template and generation instructions into an external AI. Test with a completed local report before applying.');
 const editorMode=p(editor,'Default Local AI');const source=add(editor,'textarea',undefined,'coach-editor');source.setAttribute('aria-label','Custom Local AI JSON rules');source.spellcheck=false;source.maxLength=16384;source.addEventListener('input',()=>{dirtyCode=true;editorStatus.textContent='Unsaved custom code.';});
 const editorStatus=p(editor,'');editorStatus.setAttribute('role','status');
 const copy=async text=>{try{await navigator.clipboard.writeText(text);editorStatus.textContent='Copied.';}catch{editorStatus.textContent='Clipboard unavailable. Select and copy the text manually.';}};
 btn(editor,'Copy AI Code',()=>copy(source.value));const promptBox=add(editor,'details');add(promptBox,'summary','AI generation instructions');const promptText=add(promptBox,'textarea',undefined,'coach-editor');promptText.readOnly=true;promptText.value=globalThis.FrontvexCustomCoach.generationPrompt;
 btn(promptBox,'Copy AI Instructions',()=>copy(promptText.value+'\nCurrent editable rules:\n'+source.value));
 function checkCode(){const v=custom.validate(source.value);if(!v.ok){editorStatus.textContent='Invalid custom AI: '+v.detail+' Improve the generated code or press Default Local AI.';return null;}if(!last){editorStatus.textContent='Code structure is valid. Generate a local report to test against a real sample.';return null;}const t=custom.test(source.value,last.metrics);if(!t.ok){editorStatus.textContent='Custom AI is not suitable for this sample. '+t.detail+' Please improve it or press Default Local AI.';return null;}editorStatus.textContent='Sample passed: '+t.matchedRules.join(', ');return t;}
 btn(editor,'Test AI Code',()=>checkCode());btn(editor,'Apply Custom AI',async()=>{if(!checkCode())return;await withBusy(async()=>{const r=await custom.apply(source.value,last.metrics);if(!r.ok){editorStatus.textContent=r.detail;return;}dirtyCode=false;editorMode.textContent='Custom Local AI';editorStatus.textContent='Custom rules applied locally. Default remains available.';});});
 btn(editor,'Default Local AI',async()=>{await withBusy(async()=>{await custom.useDefault();editorMode.textContent='Default Local AI';editorStatus.textContent='Factory algorithm restored. Custom draft retained.';});});
 btn(editor,'Reset Custom Code',async()=>{if(!window.confirm('Replace custom rules with the original template?'))return;await withBusy(async()=>{const s=await custom.resetCustomCode();source.value=s.source;dirtyCode=false;editorMode.textContent='Default Local AI';editorStatus.textContent='Original template restored.';});});
 async function withBusy(fn){if(busy)return;busy=true;sync();try{return await fn();}finally{busy=false;sync();}}
 function applySettings(s){rememberLocal.checked=s.settings.rememberLocal;rememberAdvanced.checked=s.settings.rememberAdvanced;adaptive.checked=s.settings.adaptive;count.value=String(s.settings.contextCount);goal.value=s.profile.goal;good.value=s.profile.good;bad.value=s.profile.bad;}
 function sync(){advSync();for(const b of controls)b.disabled=busy||!loaded;start.disabled=busy||!loaded||recording;stop.disabled=busy||!recording;referenceBtn.disabled=busy||recording||!run;clearRef.disabled=busy||recording||!reference;analyse.disabled=busy||recording||!run;race.disabled=recording;recText.textContent=recording?'Recording · '+recorder.status().count+' samples':run?'Completed · '+run.samples.length+' samples'+(reference?' · Reference available':''):'No recording'+(reference?' · Reference available':'');}
 async function open(k){selected=k;if(k==='advanced')advSync();for(const x of Object.keys(panels)){panels[x].hidden=x!==k;nav[x].setAttribute('aria-selected',String(x===k));}if(k==='history')await renderHistory();if(k==='editor'&&!editorLoaded){const s=await custom.load();if(!dirtyCode)source.value=s.source;editorMode.textContent=s.mode==='custom'?'Custom Local AI':'Default Local AI';if(s.invalidStoredCode)editorStatus.textContent='Saved custom code invalid. Default Local AI used.';editorLoaded=true;}}
 async function renderHistory(){const s=await mem.load();historyBox.replaceChildren();p(historyBox,s.local.length+' local · '+s.advanced.length+' advanced reports');for(const r of [...s.local.map(x=>({...x,type:'Local'})),...s.advanced.map(x=>({...x,type:'Advanced'}))].sort((a,b)=>b.at-a.at)){const d=add(historyBox,'details',undefined,'lab-history');add(d,'summary',r.type+' · '+r.car+' · '+new Date(r.at).toLocaleString());p(d,label(r.goal)+' · '+r.metrics.distanceM+' m');add(d,'p',r.summary);const f=s.feedback.find(x=>x.reportId===r.id);if(f)p(d,'Feedback: '+f.value+' · '+label(f.correction));}}
 function finish(){if(!recording)return;recording=false;const data=recorder.stop();if(data.status!=='complete'){run=null;status.textContent=data.reason||'Recording interrupted.';}else{try{core.resample(data);run={...data,id:uuid(),race:runRace,setup:runSetup,at:Date.now()};status.textContent='Recording complete. Generate a Local AI report or use as reference.';}catch(e){run=null;status.textContent='Recording rejected: '+e.message;}}sync();}
 function interrupt(reason){if(!recording)return;recording=false;recorder.stop();run=null;status.textContent=reason;sync();}
 async function generate(){if(!run)return;await withBusy(async()=>{
  const ref=reference&&reference!==run&&reference.race===run.race?reference:null;
  const r=core.localReport(run,ref),c=r.comparison,matched=c?.comparable===true;
  const m={distanceM:Math.round(r.distance),cornerCount:r.corners.length,maxKmh:Math.max(1,Math.round(r.maxSpeed)),referenceMatched:matched,wetComparable:matched&&c.comparableWeather===true};
  if(matched){m.cornerDeltaSeconds=c.corners.reduce((s,x)=>s+x.timeDelta,0);m.nonCornerDeltaSeconds=c.nonCornerDelta;}
  const metrics=globalThis.FrontvexCoachMemory.metrics(m);if(!metrics)throw Error('Report metrics outside supported range.');
  const rawCar=String(r.car||'unknown').replace(/[^a-zA-Z0-9_.:-]/g,'_').slice(0,100)||'unknown';
  const entry={id:run.id,at:run.at,car:rawCar,route:matched||reference===run?refRoute:run.id,race:run.race,goal:goal.value,good:good.value,bad:bad.value,metrics,setup:run.setup||{},summary:''};
  const feedback=await mem.adaptiveProfile(entry);const result=await custom.run(metrics,r.recommendations);
  if(feedback.correction)result.recommendations.push('Your repeated feedback suggests focusing on '+label(feedback.correction)+'. Confirm with matched tests.');
  entry.summary=result.recommendations.join('\n').slice(0,2000);last=entry;
  reportBox.replaceChildren();h(reportBox,result.mode==='custom'?'Custom Local AI Report':'Local AI Report');
  if(result.warning)p(reportBox,result.warning+' Default Local AI used for this report.');
  row(reportBox,'Distance',metrics.distanceM+' m');row(reportBox,'Max speed',metrics.maxKmh+' km/h');row(reportBox,'Detected corners',metrics.cornerCount);
  if(matched){row(reportBox,'Approx. time difference',c.timeDelta.toFixed(2)+' s');row(reportBox,'Weather comparable',m.wetComparable?'Yes':'Unknown / different');}
  if(c&&!matched)p(reportBox,c.reason);
  for(const msg of result.recommendations)add(reportBox,'p',msg);
  globalThis.FrontvexCoachMap.mount(reportBox,globalThis.FrontvexCoachMap.model(core.resample(run),r));
  const detail=add(reportBox,'details');add(detail,'summary','Corner breakdown (estimated)');for(const x of r.corners.slice(0,100)){const d=add(detail,'div',undefined,'lab-history');row(d,'Corner '+x.index,x.direction);row(d,'Entry / min / exit',Math.round(x.entrySpeed)+' / '+Math.round(x.minimumSpeed)+' / '+Math.round(x.exitSpeed)+' km/h');row(d,'Time',x.seconds.toFixed(2)+' s');}
  await mem.profile({goal:goal.value,good:good.value,bad:bad.value});const saved=await mem.save('local',entry);
  if(saved.local.some(x=>x.id===entry.id)){h(reportBox,'Was this helpful?');const correction=select(reportBox,'Correction / focus',TOPICS,'none');const vote=add(reportBox,'div',undefined,'coach-actions');for(const v of ['yes','partially','no'])btn(vote,label(v),async()=>{await withBusy(async()=>{await mem.feedback(entry.id,v,correction.value);status.textContent='Feedback saved locally.';});},false);}
  status.textContent='Local report generated. No server request.';
 });}
 function feed(m,id){if(!recording)return;if(doc.hidden){interrupt('Recording cancelled: game tab hidden.');return;}if(!m||!id?.key){if(recorder.status().count)interrupt('Recording interrupted: driving feed unavailable.');return;}
  lastFeed=performance.now();if(!recorder.status().count)runSetup=opts.coachSetup?.(id.key)||{};recorder.push({...m,carModel:id.model,carKey:id.key});const st=recorder.status();if(st.status==='interrupted'){interrupt(st.reason);return;}if(st.status==='complete')finish();
 }
 function tick(){if(selected==='advanced')advSync();if(recording&&performance.now()-lastFeed>2500){interrupt('Recording interrupted: Car Feed stopped.');return;}if(recording)sync();}
 function key(e){if(!recording||!e.isTrusted||e.repeat||!e.ctrlKey||!e.altKey||e.shiftKey||e.metaKey||e.code!=='KeyD'||e.composedPath().some(x=>['INPUT','TEXTAREA','SELECT'].includes(x?.tagName)||x?.isContentEditable))return;e.preventDefault();e.stopImmediatePropagation();finish();}
 window.addEventListener('keydown',key,true);doc.addEventListener('visibilitychange',()=>{if(doc.hidden)interrupt('Recording cancelled: game tab hidden.');});window.addEventListener('pagehide',()=>{alive=false;window.removeEventListener('keydown',key,true);},{once:true});
 sync();void mem.load().then(s=>{if(!alive)return;applySettings(s);loaded=true;status.textContent='Local AI ready.';sync();},()=>{status.textContent='Local storage unavailable. Reload the game.';});void open('local');
 return Object.freeze({feed,tick,show(){sync();if(selected==='history')void renderHistory().catch(()=>{status.textContent='History unavailable.';});}});
}
Object.defineProperty(globalThis,'FrontvexCoachUI',{value:Object.freeze({mount}),writable:false,configurable:false});
})();
