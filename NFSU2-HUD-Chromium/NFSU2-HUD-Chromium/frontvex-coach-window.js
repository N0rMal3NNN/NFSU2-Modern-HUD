/* Expanded Driving Coach window: one live UI, no duplicate reports or recording. */
(()=>{
'use strict';
let activeClose=null;const KEY='frontvexCoachLayoutV1',clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),num=(v,d)=>Number.isFinite(v)?v:d;
function layout(raw,w,h){
 w=Math.max(1,num(w,1024));h=Math.max(1,num(h,768));
 const margin=Math.min(5,Math.floor((Math.min(w,h)-1)/2)),aw=w-margin*2,ah=h-margin*2;
 const width=Math.round(clamp(num(raw?.width,Math.min(940,w*.78)),Math.min(340,aw),aw));
 const height=Math.round(clamp(num(raw?.height,Math.min(660,h*.8)),Math.min(240,ah),ah));
 return {width,height,x:Math.round(clamp(num(raw?.x,(w-width)/2),margin,w-margin-width)),y:Math.round(clamp(num(raw?.y,(h-height)/2),margin,h-margin-height)),scale:Math.round(clamp(num(raw?.scale,100),50,200)/10)*10};
}
function mount(home,content,storage){
 const doc=home.ownerDocument,win=doc.defaultView||window;
 const viewport=()=>[win.innerWidth,win.innerHeight];const place=()=>{const f=doc.fullscreenElement,target=f&&!/^(CANVAS|VIDEO)$/.test(f.tagName)?f:doc.documentElement||doc.body;if(host&&host.parentNode!==target)target.append(host);};
 let state=layout(null,...viewport()),expanded=false,host=null,shadow=null,frame=null,body=null,scaleLabel=null,drag=null,changed=false,disposed=false,queue=Promise.resolve();
 const el=(tag,t)=>{const e=doc.createElement(tag);if(t!==undefined)e.textContent=t;return e;};
 const placeholder=el('div');placeholder.hidden=true;const note=el('p','Driving Coach is open in Expanded View.');placeholder.append(note);
 const returnBtn=el('button','Back to Phone');returnBtn.setAttribute('data-fvx-w','1');returnBtn.type='button';returnBtn.className='fc-btn';returnBtn.addEventListener('click',e=>{if(e.isTrusted)close();});placeholder.append(returnBtn);home.append(placeholder);
 function save(){changed=true;const copy={...state};queue=queue.catch(()=>{}).then(()=>storage.set({[KEY]:copy}));queue.catch(()=>{if(frame)frame.dataset.layoutStatus='not saved';});}
 const initial=storage.get(KEY).then(v=>{if(!changed&&!disposed){state=layout(v[KEY],...viewport());if(expanded)paint();}}).catch(()=>{});
 function paint(){if(!frame)return;state=layout(state,...viewport());Object.assign(frame.style,{left:state.x+'px',top:state.y+'px',width:state.width+'px',height:state.height+'px'});content.style.zoom=String(state.scale/100);if(body)body.dataset.scale=String(state.scale);if(scaleLabel)scaleLabel.textContent=state.scale+'%';}
 function close(){if(!expanded)return;activeClose=null;drag=null;home.insertBefore(content,placeholder);content.style.zoom='';delete content.dataset.expanded;placeholder.hidden=true;host?.remove();host=shadow=frame=body=scaleLabel=null;expanded=false;save();}
 function open(){
  if(expanded||disposed)return;if(activeClose)activeClose();expanded=true;activeClose=close;try{if(doc.pointerLockElement)doc.exitPointerLock();}catch{}
  host=el('div');host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:auto;cursor:default;';shadow=host.attachShadow({mode:'closed'});
  const style=el('style');style.textContent=':host{color-scheme:dark}.coach-window{box-sizing:border-box;position:fixed;display:flex;flex-direction:column;pointer-events:auto;overflow:hidden;background:#0e1b25;color:#e8f5fa;border:1px solid #678998;border-radius:11px;box-shadow:0 12px 44px #000a;font:14px system-ui,sans-serif;line-height:1.4}.coach-bar{display:flex;align-items:center;gap:6px;padding:6px;background:#1b303e;flex-wrap:wrap;touch-action:none;user-select:none}.coach-title{flex:1;cursor:move;min-width:120px;font-weight:600}.coach-body{flex:1;min-height:0;overflow:auto;padding:12px;overscroll-behavior:contain}.coach-window button,.coach-window select,.coach-window input,.coach-window textarea{font:inherit;color:inherit;background:#203b49;border:1px solid #567581;border-radius:5px;padding:6px;box-sizing:border-box}.coach-window button{cursor:pointer}.coach-window button:disabled{opacity:.5;cursor:default}.coach-window label{display:block;margin:6px 0}.coach-window select{max-width:100%;margin:4px}.coach-window .line{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #ffffff17}.coach-window .lab-note{font-size:.9em;color:#a9c4ce}.coach-window .lab-history{border:1px solid #48616c;border-radius:7px;padding:8px;margin:6px 0}.coach-window h3{margin:12px 0 6px}.coach-resize{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#8dbac9 51%,#8dbac9 57%,transparent 58%,transparent 68%,#8dbac9 69%,#8dbac9 75%,transparent 76%)}';
  frame=el('section');frame.className='coach-window';frame.setAttribute('aria-label','Expanded FRONTVEX Driving Coach');const bar=el('div');bar.className='coach-bar';const title=el('div','FRONTVEX · Driving Coach');title.className='coach-title';bar.append(title);
  function btn(t,f){const b=el('button',t);b.type='button';b.addEventListener('click',e=>{if(e.isTrusted)f();});bar.append(b);return b;}
  const minus=btn('−',()=>resizeScale(-10)),plus=btn('+',()=>resizeScale(10)),scaleText=el('span',state.scale+'%');bar.insertBefore(scaleText,plus);scaleLabel=scaleText;
  function resizeScale(d){state.scale=clamp(state.scale+d,50,200);scaleText.textContent=state.scale+'%';paint();save();}
  minus.setAttribute('aria-label','Decrease UI scale');plus.setAttribute('aria-label','Increase UI scale');
  btn('Reset Layout',()=>{state=layout(null,...viewport());scaleText.textContent=state.scale+'%';paint();save();});
  btn((globalThis.__fvxWord||(t=>t))('Back to Phone'),close);btn('×',close).setAttribute('aria-label',(globalThis.__fvxWord||(t=>t))('Return to phone'));
  body=el('div');body.className='coach-body';body.append(content);content.dataset.expanded='true';const handle=el('div');handle.className='coach-resize';handle.setAttribute('aria-label','Resize window');
  frame.append(bar,body,handle);shadow.append(style,frame);placeholder.hidden=false;place();frame.tabIndex=-1;frame.style.cursor='default';try{frame.focus({preventScroll:true});}catch{}
  function begin(e,kind){if(!e.isTrusted||e.button!==0)return;drag={kind,id:e.pointerId,x:e.clientX,y:e.clientY,start:{...state}};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();}
  title.addEventListener('pointerdown',e=>begin(e,'move'));handle.addEventListener('pointerdown',e=>begin(e,'resize'));
  function move(e){if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,a=drag.start;
   if(drag.kind==='move')state={...a,x:a.x+dx,y:a.y+dy};
   else state={...a,width:clamp(a.width+dx,Math.min(340,win.innerWidth-a.x),win.innerWidth-a.x),height:clamp(a.height+dy,Math.min(240,win.innerHeight-a.y),win.innerHeight-a.y)};
   paint();
  }
  function end(e){if(drag?.id!==e.pointerId)return;drag=null;save();}
  for(const n of [title,handle]){n.addEventListener('pointermove',move);for(const type of ['pointerup','pointercancel','lostpointercapture'])n.addEventListener(type,end);}
  for(const type of ['click','dblclick','pointerdown','pointerup','pointermove','mousedown','mouseup','mousemove','touchstart','touchmove','touchend','wheel','keydown','keyup','keypress','input','change','contextmenu'])host.addEventListener(type,e=>e.stopPropagation());
  paint();
 }
 const onResize=()=>{if(expanded){place();paint();save();}};win.addEventListener('resize',onResize);doc.addEventListener('fullscreenchange',onResize);win.addEventListener('blur',()=>{if(drag){drag=null;save();}});doc.addEventListener('pointerlockchange',()=>{if(expanded&&doc.pointerLockElement){try{doc.exitPointerLock();}catch{}}});
 win.addEventListener('pagehide',()=>{disposed=true;win.removeEventListener('resize',onResize);if(expanded)close();},{once:true});
 return Object.freeze({open,close,expanded:()=>expanded,ready:initial});
}
Object.defineProperty(globalThis,'FrontvexCoachWindow',{value:Object.freeze({layout,mount,KEY,isOpen:()=>!!activeClose,closeActive:()=>{if(!activeClose)return false;activeClose();return true;}}),writable:false,configurable:false});
})();
