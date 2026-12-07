/* FRONTVEX official read-only Car Feed — signed boost and lamp presentation. */
(()=>{'use strict';
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const live=m=>m?.nfsu2==='car'&&m.v===1&&m.car===true&&m.state?.driving===true&&!m.state?.paused&&!m.state?.menu&&!m.state?.replay&&!m.state?.photo&&!m.state?.drone&&!m.state?.skate;
 function boost(m){return live(m)&&m.turbo===true&&typeof m.boost==='number'&&Number.isFinite(m.boost)&&Math.abs(m.boost)<=1?m.boost:null;}
 function lights(m){if(!live(m))return null;const sig=m.signals,valid=!!sig&&['left','right','hazards','lit'].every(k=>typeof sig[k]==='boolean'),head=[0,1,2].includes(m.lights)?m.lights:null;if(!valid&&head===null)return null;return {head,left:valid&&(sig.left||sig.hazards),right:valid&&(sig.right||sig.hazards),hazards:valid&&sig.hazards,lit:valid&&sig.lit,knownSignals:valid};}
 const icons={left:'<path d="M10 4 2 12l8 8v-5h12V9H10Z" fill="currentColor" stroke="none"/>',right:'<path d="m14 4 8 8-8 8v-5H2V9h12Z" fill="currentColor" stroke="none"/>',head:'<path d="M13 5h3a7 7 0 0 1 0 14h-3Z"/><path d="m3 9 7-3M3 14l7-3m-7 8 7-3"/>',high:'<path d="M13 5h3a7 7 0 0 1 0 14h-3Z"/><path d="M2 7h8M2 12h8M2 17h8"/>',hazard:'<path d="M12 3 23 21H1Z"/><path d="M12 9v5m0 3h.01"/>'};
 const names={left:'Left turn signal',head:'Headlights',high:'High beam',hazard:'Hazard lights',right:'Right turn signal'};
 const order=['left','head','high','hazard','right'];
 const overlap=(a,b,g=4)=>a.left<b.right+g&&a.right>b.left-g&&a.top<b.bottom+g&&a.bottom>b.top-g;
 const rect=(x,y,w,h)=>({left:x,top:y,right:x+w,bottom:y+h,width:w,height:h});
 const box=el=>{if(!el||!el.isConnected)return null;const r=el.getBoundingClientRect();return r.width>1&&r.height>1?r:null;};
 const union=rs=>rs.length?rect(Math.min(...rs.map(r=>r.left)),Math.min(...rs.map(r=>r.top)),Math.max(...rs.map(r=>r.right))-Math.min(...rs.map(r=>r.left)),Math.max(...rs.map(r=>r.bottom))-Math.min(...rs.map(r=>r.top))):null;
 function choose(anchor,w,h,obstacles,vw,vh,internal=[],internalOnly=false){if(!anchor)return null;const cx=(anchor.left+anchor.right-w)/2,cy=(anchor.top+anchor.bottom-h)/2;const x=clamp(cx,5,vw-w-5),y=clamp(cy,5,vh-h-5);const candidates=internalOnly?internal:[...internal,[x,anchor.top-h-7],[x,anchor.bottom+7],[anchor.left-w-7,y],[anchor.right+7,y]];for(const [xx,yy] of candidates){const a=rect(xx,yy,w,h);if(a.left<4||a.top<4||a.right>vw-4||a.bottom>vh-4||obstacles.some(b=>b&&overlap(a,b)))continue;return a;}return null;}
 // Compact slots in the actual instrument faces / panel, calibrated in each factory skin's reference space.
 const slots=Object.freeze({
  modern:[500,400,82,286,103,30], analog:[735,345,475,318,96,22],
  corolla:[697,327,122,237,96,24], civic:[600,264,310,228,84,20],
  rx7:[850,400,675,342,116,30], audi:[600,282,300,152,90,26],
  nissan:[600,252,300,198,82,18], rally:[600,252,461,210,94,18],
  sport:[600,252,461,210,94,18], s2000:[600,252,190,216,100,18],
  integra:[600,252,445,194,88,18], impreza:[600,252,300,132,86,18]
 });
 function interiorSlot(style,hs,requested){const q=slots[style];if(!q||!hs)return null;const [rw,rh,cx,cy,sw,sh]=q,sx=hs.width/rw,sy=hs.height/rh;const scale=Math.min(requested*Math.min(sx,sy),sw*sx/80,sh*sy/18);if(scale<.5)return null;const w=80*scale,h=18*scale;return {scale,w,h,x:hs.left+cx*sx-w/2,y:hs.top+cy*sy-h/2};}
 function mount({hud,host,statusHost,pedalsHost,limpHost,settings,defaultLayout=()=>true}){
  const make=kind=>{const root=document.createElement('div');root.id=`nfsu2-${kind}-lights-root`;root.style.cssText='position:fixed;left:0;top:0;z-index:2147483645;pointer-events:none;display:none;';const sh=root.attachShadow({mode:'closed'});const style=document.createElement('style');style.textContent=`:host{all:initial;position:fixed;pointer-events:none}.strip{display:grid;grid-template-columns:repeat(5,22px);grid-template-rows:22px;align-items:center;gap:4px;width:138px;height:30px;padding:3px 5px;box-sizing:border-box;border:1px solid #50657390;background:#101b23df;border-radius:8px;color:#7b909e;transform-origin:top left;font:12px system-ui}.lamp{width:22px;height:22px;flex:0 0 22px;display:grid;place-items:center;opacity:.28}.lamp svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.lamp[data-on="1"]{opacity:1;color:#53e88c}.lamp[data-key="high"][data-on="1"]{color:#54aaff}.lamp[data-key="hazard"][data-on="1"]{color:#ff555e}.lamp[data-hidden="1"]{visibility:hidden}.lamp{grid-row:1}.lamp[data-key="left"]{grid-column:1}.lamp[data-key="head"],.lamp[data-key="high"]{grid-column:3}.lamp[data-key="hazard"]{grid-column:4}.lamp[data-key="right"]{grid-column:5}.strip[data-placement="inside"]{grid-template-columns:repeat(5,14px);grid-template-rows:18px;gap:2px;width:80px;height:18px;padding:0;border:0;border-radius:0;background:transparent;justify-content:center}.strip[data-placement="inside"] .lamp{width:14px;height:18px;filter:drop-shadow(0 0 1.4px #07090c)}.strip[data-placement="inside"] .lamp svg{width:14px;height:14px}`;sh.append(style);const strip=document.createElement('div');strip.className='strip';strip.setAttribute('role','group');strip.setAttribute('aria-label','Car light indicators');const items={};for(const k of order){const e=document.createElement('span');e.className='lamp';e.dataset.key=k;e.setAttribute('role','img');e.setAttribute('aria-label',names[k]);const parser=new DOMParser();const svg=parser.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${icons[k]}</svg>`,'image/svg+xml').documentElement;e.append(document.importNode(svg,true));strip.append(e);items[k]=e;}sh.append(strip);(host.parentElement||document.documentElement).append(root);return {root,strip,items,anchor:null};};
  const main=make('speedometer'),standalone=make('standalone');let sample=null,at=-Infinity,key='',lastLayout=-Infinity,shown=false;
  const hide=o=>{if(o.root.style.display!=='none')o.root.style.display='none';o.anchor=null;};
  function paint(o,l,s){const values={left:l.left&&l.lit,right:l.right&&l.lit,head:l.head===1,high:l.head===2,hazard:l.hazards&&l.lit};const active={left:l.left,right:l.right,head:l.head===1,high:l.head===2,hazard:l.hazards};for(const k of order){const el=o.items[k],on=values[k]?'1':'0',known=k==='head'||k==='high'?l.head!==null:l.knownSignals;const invisible=!known||s.lightsHideInactive&&(!active[k]||!values[k])||(k==='head'&&l.head===2)||(k==='high'&&l.head!==2);if(el.dataset.on!==on)el.dataset.on=on;if(el.dataset.hidden!==(invisible?'1':'0'))el.dataset.hidden=invisible?'1':'0';}}
  function layout(o,anchor,w,h,obstacles,internal,internalOnly=false){const a=choose(anchor,w,h,obstacles,innerWidth,innerHeight,internal,internalOnly);if(!a){hide(o);return null;}if(o.root.parentElement!==host.parentElement&&host.parentElement)host.parentElement.append(o.root);o.root.style.left=`${Math.round(a.left)}px`;o.root.style.top=`${Math.round(a.top)}px`;o.root.style.display='block';o.anchor=a;return a;}
  function refresh(force=false){const now=performance.now(),s=settings(),l=sample;if(!l||now-at>2500||document.hidden||!s.hudLightsEnabled&&!s.statusHudLightsEnabled){hide(main);hide(standalone);shown=false;return;}const active=l.head===1||l.head===2||l.left||l.right||l.hazards;if(s.lightsHideInactive&&!active){hide(main);hide(standalone);shown=false;return;}const stateKey=JSON.stringify([l,s.lightsHideInactive,s.lightsSizePct,s.hudLightsEnabled,s.statusHudLightsEnabled,s.hudStyle,s.hudMode]);if(key!==stateKey){paint(main,l,s);paint(standalone,l,s);key=stateKey;}if(host.style.display==="none")hide(main);if(statusHost.style.display==="none")hide(standalone);if(!force&&shown&&now-lastLayout<300)return;lastLayout=now;shown=true;
   const hs=box(host)?box(hud):null, ss=box(statusHost), pp=box(pedalsHost), lp=box(limpHost);const gaugeRects=hs?[...hud.querySelectorAll('svg, .rx7v2-gauge, .aud-gauge, [id$="-panel"]')].map(box).filter(Boolean):[];const mainBounds=union([hs,...gaugeRects].filter(Boolean));const scale=clamp(Number(s.lightsSizePct)||100,50,150)/100,w=138*scale,h=30*scale;
   function size(o,mode,z,ww,hh){o.strip.dataset.placement=mode;o.root.dataset.placement=mode;o.strip.style.transform=`scale(${z})`;o.root.style.width=`${ww}px`;o.root.style.height=`${hh}px`;}
   let mr=null;
   if(s.hudLightsEnabled&&s.hudEnabled&&mainBounds){
    // Default geometry has a measured, compact, transparent instrument-panel slot. Custom moved / resized gauges use safe external fallback.
    const q=s.hudMode==='full'&&defaultLayout(s.hudStyle)?interiorSlot(s.hudStyle,hs,scale):null;
    if(q&&q.x>=hs.left&&q.y>=hs.top&&q.x+q.w<=hs.right&&q.y+q.h<=hs.bottom){size(main,'inside',q.scale,q.w,q.h);mr=layout(main,hs,q.w,q.h,[ss,pp,lp],[[q.x,q.y]],true);}
    if(!mr){size(main,'outside',scale,w,h);mr=layout(main,mainBounds,w,h,[mainBounds,ss,pp,lp],[]);}
    paint(main,l,s);
   }else hide(main);
   size(standalone,'outside',scale,w,h);
   if(s.statusHudLightsEnabled&&s.statusHudEnabled&&ss)layout(standalone,ss,w,h,[ss,mainBounds,pp,lp,mr],[]);else hide(standalone);
  }
  function observe(m){sample=lights(m);at=performance.now();refresh();}
  window.addEventListener('resize',()=>refresh(true),{passive:true});document.addEventListener('fullscreenchange',()=>refresh(true));return Object.freeze({observe,refresh});
 }
 globalThis.FrontvexOfficialTelemetry=Object.freeze({boost,lights,choose,mount});
})();
