/* FRONTVEX World Map TEST: one local renderer, existing Car Feed and pin store. */
(()=>{'use strict';
 const D=globalThis.__frontvexWorldData,finite=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const valid=!!(D&&D.city==='Bayview'&&D.roads?.length&&D.bounds?.length===4);
 const B=valid?D.bounds:[-3000,-3000,3000,3000],BX=(B[0]+B[2])/2,BY=(B[1]+B[3])/2,BW=B[2]-B[0],BH=B[3]-B[1];
 const BG='#0b1720',classes=['#526b79','#9bbbc9','#f5f8d9'],widths=[3,6,11];
 const THEMES={modern:{bg:"#14191e",roads:["#747b81","#c4c8cc","#dce0e2"],route:"#eaf34b",done:"#777b36",arrow:"#43e6f5",outline:"#0b0e11"},urban:{bg:'#25292b',roads:['#747c80','#9b9fa1','#d0d3d4'],route:'#ae77ff'},retro:{bg:'#101712',roads:['#586c53','#8fa47d','#dbdfb3'],route:'#f6d151'},carbon:{bg:'#111317',roads:['#505a65','#909ca8','#d7dde2'],route:'#ff8d48'},minimal:{bg:'#10191e',roads:['#64737a','#a3adb3','#e8ecee'],route:'#57e3ae'}};
 const carbonStyle=s=>themeFor(s)===THEMES.modern;const effectiveShape=s=>carbonStyle(s)?"circle":s.mapHudShape;
 const themeFor=s=>THEMES[s.mapHudStyle]||THEMES.modern;
 function hudDimensions(s){const square=['square','circle'].includes(effectiveShape(s)),w=Math.max(1,Math.min(innerWidth,Number(s.mapHudSize)||300,square?Math.min(innerHeight,400):650));return [w,square?w:Math.max(1,Math.min(innerHeight,Number(s.mapHudHeight)||180))];}
 const paths=valid?[new Path2D(),new Path2D(),new Path2D()]:null;
 if(paths)for(const [kind,xy] of D.roads){const p=paths[kind];p.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)p.lineTo(xy[i],xy[i+1]);}
 const E=globalThis.__frontvexWorldExtendedData;
 const additions=E?.city==='Bayview'&&Array.isArray(E.roads)?E.roads.filter(r=>[0,1,2].includes(r.roadClass)&&Array.isArray(r.points)&&r.points.length>1&&r.points.every(p=>Array.isArray(p)&&(p.length===2||p.length===3)&&p.every(finite))):[];
 const unders=[];for(const r of additions)if(Array.isArray(r.under))for(const u of r.under)if(Array.isArray(u)&&u.length===3&&u.every(finite)&&u[2]>0)unders.push(u);
 const extendedPaths=paths?paths.map(p=>new Path2D(p)):null;
 if(extendedPaths)for(const r of additions){const p=extendedPaths[r.roadClass];p.moveTo(r.points[0][0],r.points[0][1]);for(const [x,y] of r.points.slice(1))p.lineTo(x,y);}
 function paintRoads(g,sc,overview,contrast,extended,theme=null,thickness=100){
  const roadPaths=extended?extendedPaths:paths,carbon=theme===THEMES.modern;
  const colors=theme?theme.roads:contrast?classes:['#71858f','#8fa1aa','#b2c1c9'];
  const factor=carbon?clamp(Number(thickness)||100,50,150)/100:1;
  const lw=k=>carbon?Math.max([3,6,10][k],[1.25,2.1,3.0][k]/sc)*factor:Math.max((overview?(contrast?[7,15,30]:[10,17,25]):(contrast?[2.5,6,13]:widths))[k],(contrast?[.65,1.5,3.3]:[.85,1.25,2.3])[k]/sc);
  const edge=k=>carbon?Math.max(2,[1.05,1.35,1.65][k]/sc)*factor:Math.max(2,(contrast&&k===2?2.5:1.2)/sc);
  const strokeRoad=k=>{const line=lw(k);g.lineWidth=line+edge(k);g.strokeStyle=carbon?theme.outline:theme?.bg||BG;g.stroke(roadPaths[k]);g.lineWidth=line;g.strokeStyle=colors[k];g.stroke(roadPaths[k]);};
  g.lineJoin='round';g.lineCap='round';for(let k=0;k<3;k++)strokeRoad(k);
  if(extended&&unders.length){const cw=lw(2)+edge(2);for(const [ux,uy,ur] of unders){g.save();g.beginPath();g.arc(ux,uy,Math.max(ur,cw/2+2/sc),0,6.2832);g.clip();for(let k=0;k<2;k++)strokeRoad(k);g.restore();}}
 }
 const atlases=new Map();
 // Detailed vector backing store with overscan: movement only blits a crop until the car approaches the edge.
 function detailedRoads(v,g,w,h,sc,pw,ph,contrast,extended,transparent=false,theme=null,thickness=100){
  const padX=w*.25,padY=h*.25,cache=v.roadCache,kx=pw/w,ky=ph/h;
  let c=cache;
  if(!c||c.sc!==sc||c.w!==w||c.h!==h||c.pw!==pw||c.ph!==ph||c.contrast!==contrast||c.extended!==extended||c.transparent!==transparent||c.theme!==theme||c.thickness!==thickness||Math.abs(v.cx-c.cx)*sc>padX*.8||Math.abs(v.cy-c.cy)*sc>padY*.8){
   const canvas=c?.canvas||document.createElement('canvas'),cw=w+2*padX,ch=h+2*padY;
   const ratio=Math.min(kx,ky,Math.sqrt(6500000/(cw*ch)));
   canvas.width=Math.max(1,Math.round(cw*ratio));canvas.height=Math.max(1,Math.round(ch*ratio));
   const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
   ctx.setTransform(canvas.width/cw,0,0,canvas.height/ch,0,0);if(!transparent){ctx.fillStyle=BG;ctx.fillRect(0,0,cw,ch);}
   ctx.translate(cw/2-v.cx*sc,ch/2+v.cy*sc);ctx.scale(sc,-sc);paintRoads(ctx,sc,false,contrast,extended,theme,thickness);
   c=v.roadCache={canvas,sc,w,h,pw,ph,cx:v.cx,cy:v.cy,contrast,extended,transparent,theme,thickness,cw,ch};
  }
  g.imageSmoothingEnabled=true;g.drawImage(c.canvas,-padX+(c.cx-v.cx)*sc,-padY+(v.cy-c.cy)*sc,c.cw,c.ch);
 }
 function getAtlas(overview=false,contrast=true,extended=false,transparent=false,theme=null,thickness=100){
  if(!valid)return null;const key=overview+":"+contrast+":"+extended+":"+transparent+":"+(theme?.bg||"");const entry=atlases.get(key);if(entry?.thickness===thickness){atlases.delete(key);atlases.set(key,entry);return entry.canvas;}
  const c=document.createElement('canvas'),atlasScale=(overview?1536:3072)/Math.max(BW,BH);c.width=Math.ceil(BW*atlasScale);c.height=Math.ceil(BH*atlasScale);
  const g=c.getContext('2d',{alpha:true});if(!g)return null;if(!transparent){g.fillStyle=BG;g.fillRect(0,0,c.width,c.height);}
  g.setTransform(atlasScale,0,0,-atlasScale,-B[0]*atlasScale,B[3]*atlasScale);g.lineJoin='round';g.lineCap='round';
  paintRoads(g,atlasScale,overview,contrast,extended,theme,thickness);
  atlases.set(key,{canvas:c,thickness});while(atlases.size>6)atlases.delete(atlases.keys().next().value);return c;
 }
 const css=`.fwm-panel{box-sizing:border-box;background:#0b1720;color:#e0edf2;border:1px solid #38505e;border-radius:12px;overflow:hidden;font:12px system-ui,sans-serif;display:flex;flex-direction:column;min-width:0;min-height:0;pointer-events:auto}.fwm-panel[hidden],.fwm-overlay[hidden]{display:none!important}.fwm-top{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#152631;flex-wrap:wrap}.fwm-title{font-weight:700;margin-right:auto}.fwm-btn{appearance:none;border:1px solid #45616e;background:#1b303c;color:#e6f6fa;border-radius:6px;padding:5px 8px;font:600 11px system-ui,sans-serif;cursor:pointer;white-space:nowrap}.fwm-btn:hover,.fwm-btn[aria-pressed=true]{background:#2e5965;border-color:#72d4dd}.fwm-btn:focus-visible{outline:2px solid #72d4dd}.fwm-cv{display:block;width:100%;height:100%;min-height:0;flex:1 1 auto;touch-action:none;cursor:grab;background:#0b1720;box-sizing:border-box}.fwm-cv:active{cursor:grabbing}.fwm-foot{padding:6px 9px;background:#13232d;color:#b0c5cf;font-size:10px;line-height:1.4}.fwm-legend{display:flex;gap:9px;flex-wrap:wrap;margin-bottom:3px}.fwm-legend b{font-weight:500}.fwm-overlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.42);pointer-events:auto}.fwm-expanded{width:min(1000px,94vw);height:min(780px,88vh);box-shadow:0 15px 60px #000a}.fwm-hud{position:absolute;inset:auto;margin:0;transform:none;box-shadow:0 4px 20px #0007;border:0;isolation:isolate;align-items:stretch}.fwm-hud .fwm-cv{flex:1 1 0;min-height:0;width:100%;height:0}.fwm-frame{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;box-sizing:border-box;mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);mask-composite:exclude}.fwm-hud .fwm-top,.fwm-hud .fwm-resize{z-index:2;flex:none}.fwm-hud[data-editing=true]{outline:1px dashed #72d4dd;cursor:move}.fwm-hud[data-editing=true] .fwm-cv{pointer-events:none}.fwm-drag{cursor:move;touch-action:none}.fwm-phone{height:240px;margin:6px 0 10px}.fwm-phone .fwm-top{padding:5px}.fwm-phone .fwm-btn{padding:4px 6px}.fwm-phone .fwm-foot{padding:4px 6px}.fwm-coord{overflow-wrap:anywhere}.fwm-panel button{pointer-events:auto}.fwm-hud .fwm-top{background:transparent}.fwm-hud .fwm-resize{position:absolute;right:0;bottom:0;width:24px;height:24px;text-align:center;line-height:24px;background:#1e4350;color:white;cursor:nwse-resize;touch-action:none;pointer-events:auto}.fwm-hud .fwm-resize[hidden]{display:none}`;
 function addStyle(root){try{const sheet=new CSSStyleSheet();sheet.replaceSync(css);root.adoptedStyleSheets=[...root.adoptedStyleSheets,sheet];}catch{const st=document.createElement('style');st.textContent=css;root.append(st);}}
 function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
 function button(text,fn,label){const e=el('button','fwm-btn',text);e.type='button';e.setAttribute('aria-label',label||text);e.addEventListener('click',ev=>{ev.stopPropagation();fn();});return e;}
 function create(opts){
  let car=null,raf=0,last=0,idle=0,expanded=false,hudStyleKey='',editing=false,drag=null;const views=new Map();const shops=globalThis.__frontvexShopMarkers;let shopLoading=false,shopImages=null;function loadShops(){if(shopLoading||!shops)return;shopLoading=true;shops.load().then(images=>{shopImages=images;for(const v of views.values())v.dirty=true;kick();}).catch(()=>{});}
  // Convert feed X/Y to route X/Y. Identity is a test assumption, not a verified calibration.
  function transform(x,y,s){const a=(Number(s.mapRotation)||0)*Math.PI/180,k=(Number(s.mapCoordinateScale)||1000)/1000,xx=s.mapMirrorX?-x:x;return {x:k*(xx*Math.cos(a)-y*Math.sin(a))+(Number(s.mapOffsetX)||0),y:k*(xx*Math.sin(a)+y*Math.cos(a))+(Number(s.mapOffsetY)||0)};}
  function current(now){return car&&now-car.at<3000?car:null;}
  function hudFeedAllowed(s,now){const p=current(now);return !!p&&!((s.mapHudHideGameRace||s.mapHudCustomOnly)&&p.gameRace);}
  function feed(m){if(m?.nfsu2!=='car')return;const s=m.state||{};if(m.car!==true||s.world===false||s.loading||s.cutscene||s.menu&&!s.paused||s.driving===false&&!s.paused&&!s.countdown||!Array.isArray(m.pos)||m.pos.length<3||!m.pos.slice(0,3).every(finite)){car=null;return;}car={x:m.pos[0],y:m.pos[1],z:m.pos[2],yaw:finite(m.yaw)?m.yaw:null,at:performance.now(),paused:s.paused===true,gameRace:s.race===true&&m.race?.kind!=='dyno',shopRaceBusy:s.race===true||s.countdown===true};}
  function viewScale(v,w,h,s){const base=Math.max(.0001,Math.min((w-16)/BW,(h-16)/BH));return base*v.zoom;}
  function state(v,now){const s=opts.settings(),p=current(now),city=s.markersCity,showMap=city==='Bayview'&&valid;
   const cp=p?(showMap?transform(p.x,p.y,s):{x:p.x,y:p.y}):null,pt=p?{...p,...cp}:null;
   return {s,p,pt,city,showMap,pins:opts.pins()||[]};}
  function paintRace(g,race,s,xy,w,h,carbon=false){
   const r=race.route,colors=race.colors,project=p=>{const q=transform(p[0],p[1],s);return xy(q.x,q.y);};
   const coords=r.points.map(project);const along=clamp(Number(race.along)||0,0,r.total);
   g.save();g.lineJoin='round';g.lineCap='round';g.beginPath();coords.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle='#08141e';g.lineWidth=carbon?8:7;g.stroke();g.strokeStyle=colors.track;g.lineWidth=carbon?5.5:4;g.stroke();
   if(along>0){g.beginPath();g.moveTo(...coords[0]);for(let i=1;i<coords.length;i++){if(r.lengths[i]<=along){g.lineTo(...coords[i]);continue;}const span=r.lengths[i]-r.lengths[i-1],t=span?(along-r.lengths[i-1])/span:0,a=coords[i-1],b=coords[i];g.lineTo(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);break;}g.strokeStyle=colors.done||'#408a83';g.lineWidth=carbon?5.5:4;g.stroke();}
   const pin=(p,color,label,rad=4)=>{const [x,y]=project(p);if(x<-8||x>w+8||y<-8||y>h+8)return;if(carbon&&label==='FINISH'){g.fillStyle='#fff';g.fillRect(x-5,y-4,10,8);g.fillStyle='#172027';for(let a=0;a<4;a++)for(let b=0;b<3;b++)if((a+b)%2===0)g.fillRect(x-5+a*2.5,y-4+b*8/3,2.5,8/3);g.strokeStyle='#07131b';g.lineWidth=1;g.strokeRect(x-5,y-4,10,8);}else{g.beginPath();g.arc(x,y,rad,0,Math.PI*2);g.fillStyle=carbon?'#252a2e':color;g.fill();g.strokeStyle=carbon?color:'#07131b';g.lineWidth=1.5;g.stroke();}if(label){g.font='bold 10px system-ui';g.textAlign='center';g.textBaseline='bottom';g.strokeStyle='#07131b';g.lineWidth=3;g.strokeText(label,x,y-rad-2);g.fillStyle=color;g.fillText(label,x,y-rad-2);}};
   for(let i=0;i<race.track.checkpoints.length;i++){const cp=race.track.checkpoints[i];pin(cp.pos,i<race.nextCP?(colors.done||'#408a83'):colors.checkpoint,i===race.nextCP?'CP '+(i+1):'',i===race.nextCP?5:3);}
   pin(r.points[0],colors.start,'START',5);pin(r.points.at(-1),colors.finish,'FINISH',5);if(race.opponent)pin(race.opponent,'#ff9a3e','FRIEND',5);g.restore();
  }
  function draw(v,now){
   const cv=v.cv,w=cv.clientWidth,h=cv.clientHeight;if(w<12||h<12)return;
   const quality=opts.settings().phoneDisplayQuality;const dpr=Math.min(4,(window.devicePixelRatio||1)*(({standard:1,hd:1.5,fhd:2,qhd:2.667})[quality]||1.5),Math.sqrt(4500000/(w*h))),pw=Math.max(1,Math.round(w*dpr)),ph=Math.max(1,Math.round(h*dpr));
   const q=state(v,now),{s,city,showMap,pt,pins}=q;
   if(v.city!==city){v.city=city;v.cx=BX;v.cy=BY;v.zoom=v.home?6:2.5;v.follow=true;v.dirty=true;}
   if(v.home&&!showMap){const xy=pins.filter(p=>finite(p.x)&&finite(p.y)).map(p=>[p.x,p.y]);if(pt)xy.push([pt.x,pt.y]);if(xy.length){const xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]);const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);v.cx=(a+b)/2;v.cy=(c+d)/2;v.zoom=clamp(Math.min((w-22)/Math.max(80,b-a),(h-22)/Math.max(80,d-c))/Math.max(.0001,Math.min((w-16)/BW,(h-16)/BH)),.05,80);}}
   if(v.name==='hud')v.follow=s.mapHudFollow!==false;
   if(v.follow&&pt){v.cx=pt.x;v.cy=pt.y;}else if(v.home&&showMap&&!pt){v.cx=BX;v.cy=BY;}
   const isHud=v.name==='hud',theme=isHud?themeFor(s):null,carbon=isHud&&carbonStyle(s),thickness=carbon?clamp(Number(s.mapHudCarbonRoadThickness)||100,50,150):100,race=(isHud||v.name==='expanded')&&showMap?opts.race?.():null;
   if(isHud){v.zoom=Number(s.mapHudZoom)||6;v.follow=s.mapHudFollow!==false;if(v.follow&&pt){v.cx=pt.x;v.cy=pt.y;}}
   const sc=v.home&&!pt&&showMap?viewScale({...v,zoom:1},w,h,s):viewScale(v,w,h,s);
   let rotation=0;if(isHud&&s.mapHudRotate!==false&&pt&&finite(pt.yaw)){const next=transform(q.p.x+Math.cos(pt.yaw),q.p.y+Math.sin(pt.yaw),s);rotation=-Math.PI/2-Math.atan2(-(next.y-pt.y),next.x-pt.x);}
   v.rotation=rotation;const co=Math.cos(rotation),si=Math.sin(rotation),xy=(x,y)=>[w/2+((x-v.cx)*co+(y-v.cy)*si)*sc,h/2+((x-v.cx)*si-(y-v.cy)*co)*sc];
   const extended=showMap&&s.mapVersion==="extended",survey=extended?opts.survey?.():null;
   const actualPins=pins.filter(p=>p.auto?s.mapShowShared!==false:s.mapShowPersonal!==false);
   const shopDevice=isHud?"mini":v.name==="home"||s.menuStyle==="laptop"?"laptop":"phone";
   const shopSize=(shopDevice==="mini"?28:shopDevice==="phone"?32:40)*clamp(Number(s[({mini:"mapShopMiniSize",phone:"mapShopPhoneSize",laptop:"mapShopLaptopSize"})[shopDevice]])||({mini:100,phone:75,laptop:90})[shopDevice],50,150)/100;
   const shopOverrides=showMap?opts.shopOverrides?.()||{}:{};
   const visibleShops=showMap&&s.mapShowShopIcons!==false&&shops?shops.visible(xy,w,h,shopSize,shopOverrides):[];
   if(visibleShops.length)loadShops();
   const shopBusy=!q.p||q.p.paused||q.p.shopRaceBusy||!!race||!!opts.raceBusy?.();
   const pulse=shopImages&&visibleShops.length&&s.mapShopAnimation!==false&&!shopBusy?shops.pulse(now):1;
   const key=[pw,ph,city,s.mapShowShopIcons,s.mapShopNames,s.mapShopShadow,opts.shopRevision?.()??-1,shopSize,!!shopImages,pulse,isHud?s.mapHudStyle:null,isHud?s.mapHudRoadOpacity:null,thickness,s.mapHudArrowColor,s.mapHudArrowSize,isHud?s.mapHudCompass:null,isHud?s.mapHudStyleRoute:null,v.cx,v.cy,v.zoom,s.mapVersion,survey?.revision,pt?.x,pt?.y,pt?.yaw,pt?.paused,s.markersColor,s.markersScale,s.mapPinOpacity,s.phoneHighContrastMap,s.mapRotation,s.mapCoordinateScale,s.mapMirrorX,s.mapOffsetX,s.mapOffsetY,rotation,race?.track.id,race?.along,race?.nextCP,race?.phase,race?.colors.track,race?.colors.start,race?.colors.finish,race?.colors.checkpoint,race?.opponent?.join(":"),actualPins.map(p=>[p.n,p.x,p.y,p.auto,p.cityN].join(':')).join('|')].join(';');
   if(!v.dirty&&key===v.key)return;v.dirty=false;v.key=key;
   if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;}
   const g=cv.getContext('2d',{alpha:true});if(!g)return;g.setTransform(pw/w,0,0,ph/h,0,0);g.clearRect(0,0,w,h);if(!isHud){g.fillStyle=BG;g.fillRect(0,0,w,h);}
   if(showMap){const contrast=s.phoneHighContrastMap!==false;g.save();if(isHud)g.globalAlpha=clamp(Number(s.mapHudRoadOpacity??100)/100,0,1);let rw=w,rh=h;if(rotation){rw=rh=Math.ceil(Math.hypot(w,h));g.translate(w/2,h/2);g.rotate(rotation);g.translate(-rw/2,-rh/2);}if(sc<.075&&dpr<=1.5){const a=getAtlas(true,contrast,extended,isHud,theme,thickness);if(a){g.imageSmoothingEnabled=true;g.drawImage(a,rw/2+(B[0]-v.cx)*sc,rh/2-(B[3]-v.cy)*sc,BW*sc,BH*sc);}}else{detailedRoads(v,g,rw,rh,sc,Math.round(rw*dpr),Math.round(rh*dpr),contrast,extended,isHud,theme,thickness);}g.restore();}
   else {g.fillStyle='#9bb2bd';g.font='11px system-ui';g.fillText('Road geometry available for Bayview only',8,16);}
   if(survey?.points?.length>1){g.save();g.beginPath();for(let i=0;i<survey.points.length;i++){const [x,y]=survey.points[i],p=transform(x,y,s);if(i===0)g.moveTo(...xy(p.x,p.y));else g.lineTo(...xy(p.x,p.y));}g.lineJoin='round';g.lineCap='round';g.strokeStyle='#0b1720';g.lineWidth=5;g.stroke();g.strokeStyle='#f6ad55';g.lineWidth=2.5;g.setLineDash([6,3]);g.stroke();g.restore();}
   if(shopImages&&visibleShops.length)shops.paint(g,visibleShops,shopImages,shopSize,pulse,s.mapShopNames===true,s.mapShopShadow!==false);
   if(race)paintRace(g,isHud&&(carbon||s.mapHudStyleRoute)?{...race,colors:{...race.colors,track:theme.route,...(carbon?{done:theme.done,checkpoint:'#ffffff',start:'#ffffff',finish:'#ffffff'}:{})}}:race,s,xy,w,h,carbon);
   const radius=clamp((Number(s.markersScale)||100)/100*4.5,2.5,9);g.font='600 10px system-ui';g.textBaseline='middle';g.globalAlpha=clamp((Number(s.mapPinOpacity)||0)/100,0,1);
   for(const pin of actualPins){if(!finite(pin.x)||!finite(pin.y))continue;const pp=showMap?transform(pin.x,pin.y,s):{x:pin.x,y:pin.y},[x,y]=xy(pp.x,pp.y);if(x<-10||x>w+10||y<-10||y>h+10)continue;g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.fillStyle=pin.auto?'#102b38':s.markersColor||'#ffb02e';g.fill();g.lineWidth=pin.auto?2:1;g.strokeStyle=pin.auto?'#72d4dd':'#0a1219';g.stroke();g.fillStyle='#e2edf1';g.fillText(String(pin.cityN||pin.n||''),x+radius+3,y);}
   g.globalAlpha=1;
   if(pt){const [x,y]=xy(pt.x,pt.y);g.save();g.translate(x,y);const arrowScale=clamp(Number(s.mapHudArrowSize)||100,50,200)/100;g.scale(arrowScale,arrowScale);if(!carbon){g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.fillStyle='#72d4dd44';g.fill();}g.fillStyle=carbon&&(!s.mapHudArrowColor||String(s.mapHudArrowColor).toLowerCase()==='#ecffff')?theme.arrow:/^#[0-9a-f]{6}$/i.test(String(s.mapHudArrowColor))?s.mapHudArrowColor:'#ecffff';g.strokeStyle=carbon?'#092e36':'#0c2631';g.lineWidth=carbon?1.4:1.2;
    if(finite(pt.yaw)){const ax=q.p.x+Math.cos(pt.yaw),ay=q.p.y+Math.sin(pt.yaw),next=showMap?transform(ax,ay,s):{x:ax,y:ay};g.rotate(rotation+Math.atan2(-(next.y-pt.y),next.x-pt.x));g.beginPath();if(carbon){g.moveTo(12,0);g.lineTo(-10,-8);g.lineTo(-5,0);g.lineTo(-10,8);}else{g.moveTo(8,0);g.lineTo(-5,-5);g.lineTo(-2,0);g.lineTo(-5,5);}g.closePath();g.fill();g.stroke();}else{g.beginPath();g.arc(0,0,4,0,Math.PI*2);g.fill();g.stroke();}g.restore();}
   if(isHud&&s.mapHudCompass){const rad=Math.min(w,h)*.39,x=w/2+Math.sin(rotation)*rad,y=h/2-Math.cos(rotation)*rad;g.font="bold 11px system-ui";g.textAlign="center";g.textBaseline="middle";g.strokeStyle="#07131b";g.lineWidth=3;g.strokeText("N",x,y);g.fillStyle="#fff";g.fillText("N",x,y);g.textAlign="start";}
   if(v.note){const msg=city+' · '+actualPins.length+' pins'+(showMap&&s.mapShowShopIcons!==false?' · Shops TEST':'')+' · '+(pt?(pt.paused?'Paused':'Car Feed live'):'Waiting for Car Feed')+(showMap?' · '+(extended?'Extended TEST · '+additions.length+' added road'+(additions.length===1?'':'s'):'Original')+' · alignment TEST'+(survey?' · survey preview':''):' · no road data');if(v.note.textContent!==msg)v.note.textContent=msg;}
   if(v.coord){const msg=q.p?'Feed X '+q.p.x.toFixed(1)+' / Y '+q.p.y.toFixed(1)+' / Z '+q.p.z.toFixed(1)+' · map '+pt.x.toFixed(1)+', '+pt.y.toFixed(1)+(q.p.yaw===null?'':' · yaw '+(q.p.yaw*180/Math.PI).toFixed(1)+'°'):'No fresh position';if(v.coord.textContent!==msg)v.coord.textContent=msg;}
   if(v.followBtn)v.followBtn.setAttribute('aria-pressed',String(v.follow));
  }
  function viewVisible(v){return !document.hidden&&((v.name!=='hud'&&v.name!=='expanded')||opts.hudVisible?.()!==false)&&v.visible()&&v.cv.isConnected&&v.cv.clientWidth>0&&v.cv.clientHeight>0;}
  function tick(t){raf=0;if(document.hidden){last=0;return;}const s=opts.settings();
   const hz=[10,20,30,60].includes(Number(s.mapUpdateRate))?Number(s.mapUpdateRate):30,step=1000/hz;
   if(last&&t-last<step-1.5){raf=requestAnimationFrame(tick);return;}
   syncHud(s);const active=[...views.values()].filter(viewVisible);if(!active.length){last=0;return;}
   last=last?t-(t-last)%step:t;for(const v of active)try{v.lastVisibleAt=t;draw(v,t);}catch(e){if(!v.failed){v.failed=true;console.warn('[FRONTVEX MAP]',e?.name||'render failure');}}
   raf=requestAnimationFrame(tick);
  }
  function kick(){if(raf||document.hidden)return;syncHud(opts.settings());if([...views.values()].some(viewVisible))raf=requestAnimationFrame(tick);}
  function idleCheck(){if(document.hidden)return;const now=performance.now();for(const v of views.values())if(v.roadCache&&now-(v.lastVisibleAt||0)>30000&&!viewVisible(v)){v.roadCache=null;v.dirty=true;}if(!raf)kick();}
  function attach(cv,{name,visible,home=false,note=null,coord=null,interactive=true}={}){
   if(views.has(name))return views.get(name);const v={name,cv,visible,home,note,coord,zoom:home?6:2.5,cx:BX,cy:BY,city:null,follow:true,dirty:true,key:'',drag:null};views.set(name,v);
   const zoom=(factor,x=cv.clientWidth/2,y=cv.clientHeight/2)=>{if(name==='hud'){opts.change('mapHudZoom',clamp(Math.round((Number(opts.settings().mapHudZoom)||6)*factor),1,35));return;}const w=cv.clientWidth,h=cv.clientHeight,old=viewScale(v,w,h),next=clamp(v.zoom*factor,.65,35);if(next===v.zoom)return;const wx=v.cx+(x-w/2)/old,wy=v.cy-(y-h/2)/old;v.zoom=next;const sc=viewScale(v,w,h);v.cx=wx-(x-w/2)/sc;v.cy=wy+(y-h/2)/sc;v.follow=false;v.dirty=true;kick();};
   const point=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.clientWidth/Math.max(1,r.width),(e.clientY-r.top)*cv.clientHeight/Math.max(1,r.height)];};
   if(interactive){cv.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();zoom(e.deltaY<0?1.22:1/1.22,...point(e));},{passive:false});
    cv.addEventListener('pointerdown',e=>{if(e.button!==0||name==='hud'&&editing)return;if(name==='hud')opts.change('mapHudFollow',false);e.preventDefault();e.stopPropagation();v.drag={id:e.pointerId,point:point(e)};v.follow=false;v.dirty=true;try{cv.setPointerCapture(e.pointerId);}catch{}kick();});
    cv.addEventListener('pointermove',e=>{if(v.drag?.id!==e.pointerId)return;e.preventDefault();e.stopPropagation();const p=point(e),sc=viewScale(v,cv.clientWidth,cv.clientHeight);const dx=p[0]-v.drag.point[0],dy=p[1]-v.drag.point[1],a=v.rotation||0;v.cx-=(dx*Math.cos(a)+dy*Math.sin(a))/sc;v.cy+=(-dx*Math.sin(a)+dy*Math.cos(a))/sc;v.drag.point=p;v.dirty=true;kick();});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(type,e=>{if(v.drag?.id===e.pointerId){v.drag=null;e.stopPropagation();}});}
   v.zoomBy=zoom;v.full=()=>{v.follow=false;v.cx=BX;v.cy=BY;v.zoom=1;v.dirty=true;kick();};v.center=()=>{const p=current(performance.now());if(p){const s=opts.settings(),q=s.markersCity==='Bayview'?transform(p.x,p.y,s):{x:p.x,y:p.y};v.cx=q.x;v.cy=q.y;}v.follow=true;v.dirty=true;kick();};
   v.toggleFollow=()=>{if(v.follow){v.follow=false;v.dirty=true;kick();}else v.center();};
   if(typeof ResizeObserver==='function')new ResizeObserver(()=>{v.dirty=true;kick();}).observe(cv);
   return v;
  }
  function panel(name,title,visible,kind,extra){const box=el('div','fwm-panel '+kind),top=el('div','fwm-top'),label=el('span','fwm-title',title),cv=el('canvas','fwm-cv'),foot=el('div','fwm-foot'),note=el('div','fwm-coord');cv.setAttribute('aria-label','Interactive Bayview road map');top.append(label);box.append(top,cv,foot);const lg=el('div','fwm-legend');for(const [c,t] of [[classes[2],'Wide road'],[classes[1],'Main road'],[classes[0],'Small road'],['#ffb02e','● Yours'],['#72d4dd','○ Shared'],['#ecffff','▲ You']]){const b=el('b','',t);b.style.color=c;lg.append(b);}foot.append(lg,note);const coord=kind==='fwm-expanded'?el('div','fwm-coord'):null;if(coord)foot.append(coord);
   const v=attach(cv,{name,visible,note,coord});top.append(button('−',()=>v.zoomBy(1/1.35),'Zoom out'),button('+',()=>v.zoomBy(1.35),'Zoom in'),button('Center',()=>v.center(),'Center on player'));v.followBtn=button('Follow',()=>v.toggleFollow(),'Follow player');top.append(v.followBtn,button('Full',()=>v.full(),'Show entire map'));if(extra)extra(top,v,box,label);return {box,top,v,label};}
  const host=el('div');host.id='frontvex-world-map-root';for(const [k,v] of Object.entries({position:'fixed',inset:'0','z-index':'2147483647','pointer-events':'none'}))host.style.setProperty(k,v);const sh=host.attachShadow({mode:'closed'});addStyle(sh);(document.documentElement||document.body).append(host);
  const overlay=el('div','fwm-overlay');overlay.hidden=true;sh.append(overlay);
  const close=()=>{expanded=false;overlay.hidden=true;kick();};
  const large=panel('expanded','FRONTVEX World Map · TEST',()=>expanded,'fwm-expanded',(top)=>top.append(button('Manage pins',()=>{close();opts.manage();}),button('Close ×',close,'Close map')));overlay.append(large.box);
  overlay.addEventListener('pointerdown',e=>{if(e.target===overlay)close();e.stopPropagation();});
  function open(){expanded=true;overlay.hidden=false;host.parentNode?.append(host);large.v.dirty=true;kick();}
  const hud=panel('hud','Map & Pins',()=>!hud.box.hidden,'fwm-hud');hud.box.hidden=true;sh.append(hud.box);
  const done=button('Done',()=>{editing=false;kick();});hud.top.replaceChildren(hud.label,done);hud.label.classList.add('fwm-drag');
  const frame=el('div','fwm-frame');hud.box.append(frame);const handle=el('div','fwm-resize','↘');handle.title='Resize minimap';hud.box.append(handle);
  const dragStart=(e,resize)=>{if(e.button!==0||(!editing&&opts.settings().mapHudLocked!==false)||(!resize&&e.target.closest('button,.fwm-resize')))return;if(!editing&&!resize&&e.target!==hud.label)return;e.preventDefault();e.stopPropagation();const r=hud.box.getBoundingClientRect();drag={id:e.pointerId,resize,x:e.clientX,y:e.clientY,left:r.left,top:r.top,w:r.width,h:r.height};e.currentTarget.setPointerCapture(e.pointerId);};
  const dragMove=e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();e.stopPropagation();const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(drag.resize){const square=['square','circle'].includes(effectiveShape(opts.settings())),maxW=Math.max(1,Math.min(650,innerWidth-drag.left)),maxH=Math.max(1,Math.min(400,innerHeight-drag.top));let w=clamp(drag.w+dx,Math.min(180,maxW),maxW),h=clamp(drag.h+dy,Math.min(120,maxH),maxH);if(square){const max=Math.min(maxW,maxH);w=h=clamp(drag.w+(Math.abs(dx)>Math.abs(dy)?dx:dy),Math.min(180,max),max);}hud.box.style.width=w+'px';hud.box.style.height=h+'px';}else{hud.box.style.left=clamp(drag.left+dx,0,Math.max(0,innerWidth-drag.w))+'px';hud.box.style.top=clamp(drag.top+dy,0,Math.max(0,innerHeight-drag.h))+'px';}hud.v.dirty=true;kick();};
  const dragEnd=e=>{if(drag?.id!==e.pointerId)return;const d=drag;const r=hud.box.getBoundingClientRect();drag=null;if(d.resize){opts.change('mapHudSize',Math.round(r.width));if(!['square','circle'].includes(effectiveShape(opts.settings())))opts.change('mapHudHeight',Math.round(r.height));}else{opts.change('mapHudX',Math.round(r.left));opts.change('mapHudY',Math.round(r.top));}hudStyleKey='';kick();};
  for(const [target,resize] of [[hud.box,false],[handle,true]]){target.addEventListener('pointerdown',e=>dragStart(e,resize));target.addEventListener('pointermove',dragMove);for(const type of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(type,dragEnd);}
  function hudShouldShow(s,allowed,race,editing,expanded){return allowed&&!expanded&&(editing||!!race||(!s.mapHudCustomOnly&&!!s.mapHudEnabled));}
  function syncHud(s){const allowed=hudFeedAllowed(s,performance.now());if(!allowed&&editing){editing=false;drag=null;hudStyleKey='';}const race=allowed?opts.race?.():null,on=opts.hudVisible?.()!==false&&hudShouldShow(s,allowed,race,editing,expanded);if(hud.box.hidden===on)hud.box.hidden=!on;if(!on)return;const unlocked=editing||s.mapHudLocked===false,click=editing||s.mapHudClickThrough===false;const key=[innerWidth,innerHeight,s.mapHudSize,s.mapHudHeight,s.mapHudOpacity,s.mapHudBackground,s.mapHudFrontvexBackground,s.mapHudX,s.mapHudY,s.mapHudTitle,s.mapHudShape,s.mapHudStyle,s.mapHudMaterial,s.mapHudFrameColor,s.mapHudFrameThickness,s.mapHudFrameOpacity,unlocked,click,editing,!!race].join('|');if(key===hudStyleKey)return;hudStyleKey=key;const [w,h]=hudDimensions(s);if(!drag){Object.assign(hud.box.style,{width:w+'px',height:h+'px',left:clamp(Number(s.mapHudX)||0,0,Math.max(0,innerWidth-w))+'px',top:clamp(Number(s.mapHudY)||0,0,Math.max(0,innerHeight-h))+'px',right:'auto',bottom:'auto'});}const shape=effectiveShape(s)||'rounded',material=s.mapHudMaterial||'matte',color=s.mapHudFrameColor||'#608597',thickness=clamp(Number(s.mapHudFrameThickness??2),0,8),theme=themeFor(s);hud.box.style.borderRadius=editing?'8px':shape==='circle'?'50%':shape==='square'?'0':shape==='wide'?'4px':'14px';hud.box.style.opacity=String((Number(s.mapHudOpacity)||85)/100);const rgb=theme.bg.slice(1).match(/../g).map(x=>parseInt(x,16)).join(',');hud.box.style.background=`rgba(${rgb},${clamp(Number(carbonStyle(s)?(s.mapHudFrontvexBackground??90):(s.mapHudBackground??70))/100,0,1)})`;hud.box.dataset.editing=String(editing);frame.style.padding=thickness+'px';frame.style.opacity=String(clamp(Number(s.mapHudFrameOpacity??100)/100,0,1));frame.style.display=material==='frameless'||thickness===0?'none':'block';frame.style.background=({matte:color,carbon:`repeating-conic-gradient(${color} 0% 25%,#12171a 0% 50%) 0 0/6px 6px`,metal:`repeating-linear-gradient(105deg,${color},#c9d1d8 1px,${color} 3px)`,glass:`linear-gradient(135deg,#ffffffba,${color}88,#ffffff55)`,neon:`linear-gradient(135deg,#fff,${color},${color})`})[material]||color;frame.style.border=carbonStyle(s)&&material!=='frameless'&&thickness?thickness+'px dotted '+(color==='#608597'?'#bfc5ca':color):'none';if(carbonStyle(s)){frame.style.background='none';frame.style.mask='none';frame.style.padding='0';}else{frame.style.removeProperty('mask');}hud.box.style.boxShadow=carbonStyle(s)?'none':material==='neon'&&thickness?'0 0 10px '+color+'88':'0 4px 20px #0007';hud.box.style.pointerEvents=click?'auto':'none';hud.v.cv.style.pointerEvents=editing?'none':click?'auto':'none';hud.v.cv.style.background='transparent';hud.top.hidden=!(s.mapHudTitle||editing||(unlocked&&click));hud.top.style.display=hud.top.hidden?'none':'flex';hud.label.textContent=editing?'Drag anywhere · Resize corner':race?'Custom Race · Bayview':'Map & Pins';done.hidden=!editing;done.style.pointerEvents=click?'auto':'none';handle.hidden=!(unlocked&&click);handle.style.display=handle.hidden?'none':'block';hud.box.querySelector('.fwm-foot').style.display='none';hud.v.dirty=true;}
  function mountPhone(root,visible){if(!root)return;addStyle(root.getRootNode());const p=panel('phone','World Map',visible,'fwm-phone',(top)=>top.append(button('Open',open,'Open larger map')));root.append(p.box);}
  function mountHome(cv,visible){return attach(cv,{name:'home',visible,home:true,interactive:false});}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}else kick();});window.addEventListener('resize',kick,{passive:true});
  // Wake on setting/visibility changes, but hidden canvases are never painted.
  idle=setInterval(idleCheck,250);window.addEventListener("pagehide",()=>{clearInterval(idle);if(raf)cancelAnimationFrame(raf);raf=0;last=0;for(const v of views.values())v.roadCache=null;atlases.clear();},{once:true});
  return Object.freeze({shopPosition(){const s=opts.settings(),p=current(performance.now());if(!p||p.gameRace||p.shopRaceBusy||opts.raceBusy?.()||s.markersCity!=="Bayview")return null;const q=transform(p.x,p.y,s);return {x:q.x,y:q.y,raw:[p.x,p.y,p.z],calibration:Object.fromEntries(["mapRotation","mapMirrorX","mapCoordinateScale","mapOffsetX","mapOffsetY"].map(k=>[k,s[k]]))};},feed,mountHome,mountPhone,open,close,isOpen:()=>expanded,kick,hudDimensions,customizeHud(){if(!hudFeedAllowed(opts.settings(),performance.now()))return false;editing=true;kick();return true;}});
 }
 // Project the finite keyboard base onto the lid plane, clip only the actually occluded region.
 function keyboardClip(pts,E,bw,bh){
  if(!Array.isArray(pts)||pts.length<16||!(E[2]>1))return '';
  const base=pts.slice(8,16),near=.001,far=E[2]-.001,vertices=base.filter(p=>p[2]>=near&&p[2]<=far);
  for(let i=0;i<8;i++)for(const bit of [1,2,4]){const j=i^bit;if(j<=i)continue;const a=base[i],b=base[j];for(const z of [near,far])if((a[2]-z)*(b[2]-z)<0){const t=(z-a[2])/(b[2]-a[2]);vertices.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z]);}}
  if(vertices.length<3)return '';const p=vertices.map(v=>{const t=E[2]/(E[2]-v[2]);return [E[0]+(v[0]-E[0])*t+bw/2,E[1]+(v[1]-E[1])*t+bh/2];}).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const hull=[];for(const x of p){while(hull.length>1&&cross(hull.at(-2),hull.at(-1),x)<=0)hull.pop();hull.push(x);}const low=hull.length;for(const x of p.slice(0,-1).reverse()){while(hull.length>low&&cross(hull.at(-2),hull.at(-1),x)<=0)hull.pop();hull.push(x);}hull.pop();let poly=hull;
  for(const [axis,bound,dir] of [[0,0,1],[0,bw,-1],[1,0,1],[1,bh,-1]]){const res=[];if(!poly.length)break;let a=poly.at(-1),inside=dir*(a[axis]-bound)>=0;for(const b of poly){const ok=dir*(b[axis]-bound)>=0;if(ok!==inside){const t=(bound-a[axis])/(b[axis]-a[axis]);res.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}if(ok)res.push(b);a=b;inside=ok;}poly=res;}
  if(poly.length<3)return '';const area=Math.abs(poly.reduce((v,a,i)=>{const b=poly[(i+1)%poly.length];return v+a[0]*b[1]-b[0]*a[1];},0))/2;if(area<.5)return '';if(area>=bw*bh-.5)return 'polygon(0 0,0 0,0 0)';
  // Even-odd ring: connect the outer contour to the clipped hole and back via the same edge.
  const outer=[[0,0],[bw,0],[bw,bh],[0,bh],[0,0]],ring=[...outer,...poly,poly[0],[0,0]];
  return 'polygon(evenodd,'+ring.map(p=>p.map(v=>v.toFixed(2)+'px').join(' ')).join(',')+')';
 }
 Object.defineProperty(globalThis,'__frontvexWorldMap',{value:Object.freeze({create,keyboardClip,themeFor,hudDimensions,effectiveShape}),configurable:false,writable:false});
})();
