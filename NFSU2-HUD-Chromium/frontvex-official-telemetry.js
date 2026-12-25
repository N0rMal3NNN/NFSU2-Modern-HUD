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
  modern:[500,400,82,286,103,30], analog:[735,345,445,305,96,24],
  corolla:[697,327,122,237,96,24], civic:[600,264,310,228,84,20],
  rx7:[850,400,675,342,116,30], audi:[600,282,300,152,90,26],
  nissan:[600,252,300,198,82,18], rally:[600,252,461,210,94,18],
  sport:[600,252,461,210,94,18], s2000:[600,252,190,216,100,18],
  integra:[600,252,445,194,88,18], impreza:[600,252,300,132,86,18], dodgeneon:[1000,420,898,180,150,24], lancer:[1000,420,292,363,112,24]
 });
 function interiorSlot(style,hs,requested){const q=slots[style];if(!q||!hs)return null;const [rw,rh,cx,cy,sw,sh]=q,sx=hs.width/rw,sy=hs.height/rh;const scale=Math.min(requested*Math.min(sx,sy),sw*sx/80,sh*sy/18);if(scale<.5)return null;const w=80*scale,h=18*scale;return {scale,w,h,x:hs.left+cx*sx-w/2,y:hs.top+cy*sy-h/2};}
 // Only these factory faces have verified clear space in the offline 1920x1080 HUD fixture.
 // [extra %, shift X/Y, safe window in reference face coordinates]. Other skins, custom layouts,
 // enlarged manual settings and the external/standalone strip keep the exact previous geometry.
 const refinements=Object.freeze({modern:[15,0,0,38,272,130,302],analog:[10,0,0,396,291,494,320],audi:[15,0,0,252,136,348,165],rx7:[10,0,-4,629,325,721,352],s2000:[10,4,0,149,202,239,230]});
 function refinedSlot(style,hs,q,requested){const r=refinements[style],slot=slots[style];if(!r||!slot||!q||requested>1)return null;const [pct,dx,dy,l,t,right,bottom]=r,sx=hs.width/slot[0],sy=hs.height/slot[1];if(!Number.isFinite(sx)||!Number.isFinite(sy)||Math.abs(sx/sy-1)>.03)return null;
  const x=q.x+dx*sx,y=q.y+dy*sy,extra=pct/100;
  // Full strip plus conservative allowance for expanded SVGs, shadow and pixel rounding.
  const pad=(7*extra+1.5)*q.scale+1;
  if(x-pad<hs.left+l*sx||y-pad<hs.top+t*sy||x+q.w+pad>hs.left+right*sx||y+q.h+pad>hs.top+bottom*sy)return null;
  return {...q,x,y,pct};
 }
 // LIVE review: these slots touch the housing or odometer. Never fall back to them.
 const housingStyles=Object.freeze({nissan:'integrated',integra:'close',impreza:'close'});
 const housingPaths=Object.freeze({analog:'#gtr-frame-base',nissan:'#nis-bz-z, #nis-bz-g'});
 function centeredOutside(anchor,w,h,obstacles,vw,vh){if(!anchor)return null;const x=(anchor.left+anchor.right-w)/2;return choose(anchor,w,h,obstacles,vw,vh,[[x,anchor.bottom+7],[x,anchor.top-h-7]],true);}
 // Position close to the actual circular/rounded mask shapes, not the nominal HUD rectangle.
 function closeHousing(shapes,cx,w,h,obstacles,vw,vh,preferTop=false,gap=4){
  if(!shapes.length||!Number.isFinite(cx)||w<=0||h<=0)return null;
  const x=cx-w/2,edges=[];
  for(let i=0;i<=32;i++){
   const xx=x-gap+(w+gap*2)*i/32;
   for(const q of shapes){
    if(xx<q.left||xx>q.right)continue;
    let inset=0;
    if(q.type==='circle'){const dx=(xx-(q.left+q.right)/2)/(q.width/2);inset=q.height/2*(1-Math.sqrt(Math.max(0,1-dx*dx)));}
    else if(q.rx>0&&q.ry>0){const dx=Math.max(0,q.left+q.rx-xx,xx-(q.right-q.rx))/q.rx;inset=q.ry*(1-Math.sqrt(Math.max(0,1-dx*dx)));}
    edges.push([q.top+inset,q.bottom-inset]);
   }
  }
  if(!edges.length)return null;
  const top=Math.min(...edges.map(e=>e[0])),bottom=Math.max(...edges.map(e=>e[1]));
  const up=[x,top-h-gap],down=[x,bottom+gap];
  return choose(rect(x,top,w,bottom-top),w,h,obstacles,vw,vh,preferTop?[up,down]:[down,up],true);
 }
 function ccShapes(hud,style){
  const p=style==='integra'?'ig':'im',panel=hud.querySelector('#'+p+'-panel'),svg=panel?.querySelector('.cc-housing'),group=panel?.querySelector('#'+p+'-mg-rim');
  const m=svg?.getScreenCTM();if(!m||!group||m.a<=0||m.d<=0||Math.abs(m.b)>.01||Math.abs(m.c)>.01)return [];
  const out=[];for(const el of group.children){const n=k=>Number(el.getAttribute(k));let x,y,w,h,rx=0,ry=0,type=el.localName;
   if(type==='circle'){const r=n('r');x=n('cx')-r;y=n('cy')-r;w=h=r*2;}
   else if(type==='rect'){x=n('x');y=n('y');w=n('width');h=n('height');rx=Math.min(w/2,n('rx'));ry=Math.min(h/2,el.hasAttribute('ry')?n('ry'):rx);}
   else continue;
   if(![x,y,w,h,rx,ry].every(Number.isFinite)||w<=0||h<=0)continue;
   out.push({...rect(m.e+x*m.a,m.f+y*m.d,w*m.a,h*m.d),type,rx:rx*m.a,ry:ry*m.d});
  }return out;
 }
 function analogSafe(hud,q){const path=hud.querySelector('#gtr-frame-base');const m=path?.getScreenCTM();if(!m||typeof path.isPointInFill!=='function')return false;const inv=m.inverse();
  for(let i=0;i<=12;i++)for(let j=0;j<=4;j++){
   const p=new DOMPoint(q.x-3*q.scale+(q.w+6*q.scale)*i/12,q.y-3*q.scale+(q.h+6*q.scale)*j/4).matrixTransform(inv);
   if(!path.isPointInFill(p)||[[104,236,81],[304,199,119],[574,164,150]].some(([x,y,r])=>Math.hypot(p.x-x,p.y-y)<r))return false;
  }return true;
 }
 // Dock only on a nearly flat real SVG housing edge; never use the nominal reference slot.
 // SVG path coordinates include live scaling, placement and the active factory variant.
 function dockingEdge(path,anchor,w,h,obstacles,vw,vh){
  if(!path||!anchor||typeof path.isPointInFill!=='function')return null;
  const m=path.getScreenCTM();if(!m||Math.abs(m.b)>.01||Math.abs(m.c)>.01||m.a<=0||m.d<=0)return null;
  const inv=m.inverse(),b=path.getBoundingClientRect(),x=(anchor.left+anchor.right-w)/2;
  if(b.width<10||b.height<10||x<b.left||x+w>b.right)return null;
  const stroke=Math.max(0,parseFloat(getComputedStyle(path).strokeWidth)||0)*Math.max(m.a,m.d)/2;
  const contains=(xx,yy)=>path.isPointInFill(new DOMPoint(xx,yy).matrixTransform(inv));
  for(const side of ['bottom','top']){
   const ys=[];for(let i=0;i<=12;i++){const xx=x+1+(w-2)*i/12;let edge=null;
    for(let j=0;j<=Math.ceil(b.height);j++){const yy=side==='bottom'?b.bottom-j:b.top+j;if(contains(xx,yy)){edge=yy;break;}}
    if(edge===null){ys.length=0;break;}ys.push(edge);
   }
   if(!ys.length||Math.max(...ys)-Math.min(...ys)>3)continue;
   const y=side==='bottom'?Math.max(...ys)+stroke-.5:Math.min(...ys)-stroke-h+.5;
   const a=rect(x,y,w,h);if(a.left<4||a.right>vw-4||a.top<4||a.bottom>vh-4||obstacles.some(o=>o&&overlap(a,o)))continue;
   // Check clear actual housing area beyond the attachment seam, including icon area.
   let clear=true;for(let i=0;i<=12&&clear;i++)for(let j=0;j<=5;j++){const xx=x+1+(w-2)*i/12,yy=side==='bottom'?y+3+(h-4)*j/5:y+1+(h-4)*j/5;if(contains(xx,yy)){clear=false;break;}}
   if(clear)return {a,side};
  }return null;
 }
 function mount({hud,host,statusHost,pedalsHost,limpHost,settings,defaultLayout=()=>true,housingTheme=()=>null}){
  const make=kind=>{const root=document.createElement('div');root.id=`nfsu2-${kind}-lights-root`;root.style.cssText='position:fixed;left:0;top:0;z-index:2147483645;pointer-events:none;display:none;';const sh=root.attachShadow({mode:'closed'});const style=document.createElement('style');style.textContent=`:host{all:initial;position:fixed;pointer-events:none}.strip{display:grid;grid-template-columns:repeat(5,22px);grid-template-rows:22px;align-items:center;gap:4px;width:138px;height:30px;padding:3px 5px;box-sizing:border-box;border:1px solid #50657390;background:#101b23df;border-radius:8px;color:#7b909e;transform-origin:top left;font:12px system-ui}.lamp{width:22px;height:22px;flex:0 0 22px;display:grid;place-items:center;opacity:.28}.lamp svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.lamp[data-on="1"]{opacity:1;color:#53e88c}.lamp[data-key="high"][data-on="1"]{color:#54aaff}.lamp[data-key="hazard"][data-on="1"]{color:#ff555e}.lamp[data-hidden="1"]{visibility:hidden}.lamp{grid-row:1}.lamp[data-key="left"]{grid-column:1}.lamp[data-key="head"],.lamp[data-key="high"]{grid-column:3}.lamp[data-key="hazard"]{grid-column:4}.lamp[data-key="right"]{grid-column:5}.strip[data-placement="inside"]{grid-template-columns:repeat(5,14px);grid-template-rows:18px;gap:2px;width:80px;height:18px;padding:0;border:0;border-radius:0;background:transparent;justify-content:center}.strip[data-placement="inside"] .lamp{width:14px;height:18px;filter:drop-shadow(0 0 1.4px #07090c)}.strip[data-placement="inside"] .lamp svg{width:14px;height:14px}.strip[data-placement="inside"] .lamp:not([data-key="hazard"]) svg{transform:scale(var(--fvx-lamp-enlarge,1));transform-origin:center}.strip[data-placement="housing"]{width:118px;height:28px;padding:3px 5px;grid-template-columns:repeat(5,18px);grid-template-rows:18px;justify-content:center;gap:3px;border:2px solid transparent;border-radius:8px;background:linear-gradient(#111820,#20252a) padding-box,linear-gradient(#737b81,#2d3238) border-box;box-shadow:0 1px 3px #0009;position:relative;isolation:isolate}.strip[data-placement="housing"]::before{content:"";position:absolute;inset:0;border-radius:inherit;background:var(--fvx-housing-bg,#171b20);z-index:-1;pointer-events:none}.strip[data-placement="housing"][data-compact="1"]{width:104px;grid-template-columns:repeat(5,16px);gap:2px}.strip[data-placement="housing"][data-compact="1"] .lamp{width:16px}.strip[data-placement="housing"] .lamp{width:18px;height:18px}.strip[data-placement="housing"] .lamp svg{width:17px;height:17px;filter:drop-shadow(0 0 1px #000)}.strip[data-placement="housing"][data-dock="bottom"]{border-top-width:1px;border-radius:2px 2px 8px 8px}.strip[data-placement="housing"][data-dock="top"]{border-bottom-width:1px;border-radius:8px 8px 2px 2px}`;sh.append(style);const strip=document.createElement('div');strip.className='strip';strip.setAttribute('role','group');strip.setAttribute('aria-label','Car light indicators');const items={};for(const k of order){const e=document.createElement('span');e.className='lamp';e.dataset.key=k;e.setAttribute('role','img');e.setAttribute('aria-label',names[k]);const parser=new DOMParser();const svg=parser.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${icons[k]}</svg>`,'image/svg+xml').documentElement;e.append(document.importNode(svg,true));strip.append(e);items[k]=e;}sh.append(strip);(host.parentElement||document.documentElement).append(root);return {root,strip,items,anchor:null};};
  const main=make('speedometer'),standalone=make('standalone');let sample=null,at=-Infinity,key='',lastLayout=-Infinity,shown=false,dockCache=null;
  const hide=o=>{if(o.root.style.display!=='none')o.root.style.display='none';o.anchor=null;};
  function paint(o,l,s){const values={left:l.left&&l.lit,right:l.right&&l.lit,head:l.head===1,high:l.head===2,hazard:l.hazards&&l.lit};const active={left:l.left,right:l.right,head:l.head===1,high:l.head===2,hazard:l.hazards};for(const k of order){const el=o.items[k],on=values[k]?'1':'0',known=k==='head'||k==='high'?l.head!==null:l.knownSignals;const invisible=!known||s.lightsHideInactive&&(!active[k]||!values[k])||(k==='head'&&l.head===2)||(k==='high'&&l.head!==2);if(el.dataset.on!==on)el.dataset.on=on;if(el.dataset.hidden!==(invisible?'1':'0'))el.dataset.hidden=invisible?'1':'0';}}
  function layout(o,anchor,w,h,obstacles,internal,internalOnly=false){const a=choose(anchor,w,h,obstacles,innerWidth,innerHeight,internal,internalOnly);if(!a){hide(o);return null;}if(o.root.parentElement!==host.parentElement&&host.parentElement)host.parentElement.append(o.root);o.root.style.left=`${Math.round(a.left)}px`;o.root.style.top=`${Math.round(a.top)}px`;o.root.style.display='block';o.anchor=a;return a;}
  function refresh(force=false){const now=performance.now(),s=settings(),l=sample;if(!l||now-at>2500||document.hidden||!s.hudLightsEnabled&&!s.statusHudLightsEnabled){hide(main);hide(standalone);shown=false;return;}const active=l.head===1||l.head===2||l.left||l.right||l.hazards;if(s.lightsHideInactive&&!active){hide(main);hide(standalone);shown=false;return;}const stateKey=JSON.stringify([l,s.lightsHideInactive,s.lightsSizePct,s.hudLightsEnabled,s.statusHudLightsEnabled,s.hudStyle,s.hudMode]);if(key!==stateKey){paint(main,l,s);paint(standalone,l,s);key=stateKey;}if(host.style.display==="none")hide(main);if(statusHost.style.display==="none")hide(standalone);if(!force&&shown&&now-lastLayout<300)return;lastLayout=now;shown=true;
   const hs=box(host)?box(hud):null, ss=box(statusHost), pp=box(pedalsHost), lp=box(limpHost);const gaugeRects=hs?[...hud.querySelectorAll('svg, .rx7v2-gauge, .aud-gauge, [id$="-panel"]')].map(box).filter(Boolean):[];const mainBounds=union([hs,...gaugeRects].filter(Boolean));const scale=clamp(Number(s.lightsSizePct)||100,50,150)/100,w=138*scale,h=30*scale;
   function size(o,mode,z,ww,hh,pct=0){o.strip.dataset.dock='';o.strip.dataset.compact='';o.strip.style.background='';o.strip.style.removeProperty('--fvx-housing-bg');o.strip.style.setProperty('--fvx-lamp-enlarge',String(1+pct/100));o.strip.dataset.placement=mode;o.root.dataset.placement=mode;o.strip.style.transform=`scale(${z})`;o.root.style.width=`${ww}px`;o.root.style.height=`${hh}px`;}
   let mr=null;
   if(s.hudLightsEnabled&&s.hudEnabled&&mainBounds){
    // Default geometry has a measured, compact, transparent instrument-panel slot. Custom moved / resized gauges use safe external fallback.
    const factory=s.hudMode==='full'&&defaultLayout(s.hudStyle),policy=housingStyles[s.hudStyle];
    const q=factory&&!policy?interiorSlot(s.hudStyle,hs,scale):null;
    if(q&&(s.hudStyle!=='analog'||s.gtrHousing&&analogSafe(hud,q))&&q.x>=hs.left&&q.y>=hs.top&&q.x+q.w<=hs.right&&q.y+q.h<=hs.bottom){
     const improved=refinedSlot(s.hudStyle,hs,q,scale);
     if(improved&&(s.hudStyle!=='analog'||analogSafe(hud,improved))){const a=rect(improved.x-3*improved.scale,improved.y-3*improved.scale,improved.w+6*improved.scale,improved.h+6*improved.scale);if(![ss,pp,lp].some(b=>b&&overlap(a,b))){size(main,'inside',improved.scale,improved.w,improved.h,improved.pct);mr=layout(main,hs,improved.w,improved.h,[ss,pp,lp],[[improved.x,improved.y]],true);}}
     if(!mr){size(main,'inside',q.scale,q.w,q.h);mr=layout(main,hs,q.w,q.h,[ss,pp,lp],[[q.x,q.y]],true);}
    }
    if(!mr){
     const ref=slots[s.hudStyle],base=hs&&ref?Math.min(hs.width/ref[0],hs.height/ref[1]):1;
     const z=Math.max(.5,Math.min(2.5,base))*scale,compact=policy==='close',ww=(compact?104:118)*z,hh=28*z,obs=[ss,pp,lp];
     // Only use an integrated dock for a visible, real path in default geometry.
     let dock=null,physical=mainBounds;
     if(factory&&policy==='integrated'&&!(s.hudStyle==='analog'&&!s.gtrHousing)){
      const path=[...hud.querySelectorAll(housingPaths[s.hudStyle])].find(el=>box(el)&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden');
      if(path){const b=box(path);if(b){physical=b;const k=JSON.stringify([s.hudStyle,path.getAttribute('d'),b.left,b.top,b.width,b.height,ww,hh,innerWidth,innerHeight,obs.map(o=>o&&[o.left,o.top,o.right,o.bottom])]);if(dockCache?.k!==k)dockCache={k,d:dockingEdge(path,b,ww,hh,obs,innerWidth,innerHeight)};dock=dockCache.d;}}
     }
     const close=factory&&compact?closeHousing(ccShapes(hud,s.hudStyle),(hs.left+hs.right)/2,ww,hh,obs,innerWidth,innerHeight,s.hudStyle==='impreza',Math.max(3,4*base)):null;
     const a=dock?.a||close||centeredOutside(mainBounds,ww,hh,[mainBounds,...obs],innerWidth,innerHeight);
     if(a){size(main,'housing',z,ww,hh);if(compact)main.strip.dataset.compact='1';const theme=housingTheme(s.hudStyle)||{};if(theme.frame)main.strip.style.background=theme.frame;if(theme.bg)main.strip.style.setProperty('--fvx-housing-bg',theme.bg);if(dock)main.strip.dataset.dock=dock.side;mr=layout(main,dock?physical:mainBounds,ww,hh,obs,[[a.left,a.top]],true);}
     else hide(main);
    }
    paint(main,l,s);
   }else hide(main);
   size(standalone,'outside',scale,w,h);
   if(s.statusHudLightsEnabled&&s.statusHudEnabled&&ss)layout(standalone,ss,w,h,[ss,mainBounds,pp,lp,mr],[]);else hide(standalone);
  }
  function observe(m){sample=lights(m);at=performance.now();refresh();}
  window.addEventListener('resize',()=>refresh(true),{passive:true});document.addEventListener('fullscreenchange',()=>refresh(true));return Object.freeze({observe,refresh});
 }
 globalThis.FrontvexOfficialTelemetry=Object.freeze({boost,lights,choose,mount,interiorSlot,refinedSlot,centeredOutside,dockingEdge,housingStyles,closeHousing});
})();
