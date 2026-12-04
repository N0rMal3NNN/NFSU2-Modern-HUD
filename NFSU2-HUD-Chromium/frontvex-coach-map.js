/* FRONTVEX local racing analysis map. Official recorded positions, no remote tiles. */
(()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function thin(a,n=1600){return a.length<=n?a:Array.from({length:n},(_,i)=>a[Math.round(i*(a.length-1)/(n-1))]);}
function model(route,report){
 const pts=route.points;if(!Array.isArray(pts)||pts.length<2)throw Error('ROUTE_REQUIRED');
 const comparison=report.comparison?.comparable===true?report.comparison:null;
 const current=pts.map(p=>({x:p.p[0],y:p.p[1],d:p.d,t:p.t,speed:p.speed,brake:p.brake}));
 const ref=comparison?comparison.line.map(p=>({x:p.referencePosition[0],y:p.referencePosition[1]})):[];
 const all=[...current,...ref],xs=all.map(p=>p.x),ys=all.map(p=>p.y);
 const bounds={minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)};
 const corners=report.corners.map((c,i)=>{const a=current[c.startIndex],b=current[c.endIndex],mid=current[Math.round((c.startIndex+c.endIndex)/2)];return {...c,mid,points:thin(current.slice(c.startIndex,c.endIndex+1)),delta:comparison?.corners[i]?.timeDelta??null};}).filter(c=>c.mid);
 // Equal-distance display sectors; no inferred sector delta without an aligned reference clock.
 const sectors=[];for(let i=0;i<3;i++){const start=Math.round((current.length-1)*i/3),end=Math.round((current.length-1)*(i+1)/3);sectors.push({index:i+1,start:current[start].d,end:current[end].d,seconds:current[end].t-current[start].t});}
 return {current:thin(current),reference:thin(ref),corners,sectors,bounds,comparison:!!comparison};
}
function mount(parent,data){
 const doc=parent.ownerDocument,ns='http://www.w3.org/2000/svg';
 const el=(t,txt)=>{const e=doc.createElement(t);if(txt!==undefined)e.textContent=txt;return e;};
 const svgEl=(t,attrs={})=>{const e=doc.createElementNS(ns,t);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;};
 const section=el('section');section.className='coach-map';parent.append(section);
 section.append(el('h3','Racing Line & Corner Analysis'),el('p','Recorded route · Green: current · Blue: matched reference. Estimates, not road geometry.'));
 const grid=el('div');grid.className='coach-map-grid';section.append(grid);const view=el('div');view.className='coach-map-view';grid.append(view);
 const toolbar=el('div');toolbar.className='coach-map-toolbar';view.append(toolbar);
 const button=(p,t,f)=>{const b=el('button',t);b.type='button';b.className='fc-btn';b.addEventListener('click',e=>{if(e.isTrusted)f();});p.append(b);return b;};
 const svg=svgEl('svg',{viewBox:'0 0 640 400',role:'img','aria-label':'Recorded racing lines with selectable corner markers'});svg.style.cssText='display:block;width:100%;height:auto;max-height:340px;background:#091720;border:1px solid #375462;border-radius:8px;touch-action:none;user-select:none';view.append(svg);
 const detail=el('div');detail.className='coach-map-detail';grid.append(detail);
 const b=data.bounds,scale=Math.min(580/Math.max(1,b.maxX-b.minX),340/Math.max(1,b.maxY-b.minY));
 const xy=p=>[320+(p.x-(b.maxX+b.minX)/2)*scale,200-(p.y-(b.maxY+b.minY)/2)*scale];
 const path=pts=>pts.map((p,i)=>{const [x,y]=xy(p);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);}).join(' ');
 let zoom=1,panX=0,panY=0,selected=null,showRef=true,showCorners=true,drag=null;
 const background=svgEl('g',{'pointer-events':'none'});for(let x=0;x<=640;x+=40)background.append(svgEl('path',{d:'M'+x+' 0 V400',stroke:'#1c303c','stroke-width':.6}));for(let y=0;y<=400;y+=40)background.append(svgEl('path',{d:'M0 '+y+' H640',stroke:'#1c303c','stroke-width':.6}));svg.append(background);const g=svgEl('g');svg.append(g);
 function transform(){g.setAttribute('transform','translate('+panX+' '+panY+') translate(320 200) scale('+zoom+') translate(-320 -200)');}
 const zoomLabel=el('span','100%');toolbar.append(zoomLabel);
 const setZoom=n=>{zoom=clamp(n,.75,5);zoomLabel.textContent=Math.round(zoom*100)+'%';transform();};
 button(toolbar,'Zoom −',()=>setZoom(zoom/1.25));button(toolbar,'Zoom +',()=>setZoom(zoom*1.25));button(toolbar,'Fit Route',()=>{panX=panY=0;setZoom(1);});
 if(data.reference.length)button(toolbar,'Toggle Reference',()=>{showRef=!showRef;draw();});
 button(toolbar,'Toggle Corners',()=>{showCorners=!showCorners;draw();});
 function line(points,color,width,dash){if(points.length<2)return;g.append(svgEl('path',{d:path(points),fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke',...(dash?{'stroke-dasharray':dash}:{})}));}
 function marker(p,color,label){const [x,y]=xy(p);g.append(svgEl('circle',{cx:x,cy:y,r:5,fill:color,stroke:'#07141b','stroke-width':1.5}));const t=svgEl('text',{x:x+8,y:y-8,fill:'#e5f4f8','font-size':10});t.textContent=label;g.append(t);}
 function row(t,v){const r=el('div');r.className='line';r.append(el('span',t),el('b',String(v)));detail.append(r);}
 function inspect(c){selected=c?.index??null;detail.replaceChildren();if(!c){detail.append(el('p','Select a corner marker or use the corner list.'));}else{
  detail.append(el('h3','Corner '+c.index+' · '+c.direction));row('Entry speed',Math.round(c.entrySpeed)+' km/h');row('Minimum speed',Math.round(c.minimumSpeed)+' km/h');row('Exit speed',Math.round(c.exitSpeed)+' km/h');row('Corner time',c.seconds.toFixed(2)+' s');row('Path turn',c.classification+' · '+Math.round(c.angleDeg)+'°');row('Effective path radius',Number.isFinite(c.radius)?Math.round(c.radius)+' m (est.)':'—');row('Braking started',c.brakeStart===null?'Not detected':Math.round(c.brakeStart)+' m along route');row('Approx. time difference',c.delta===null?'No matched reference':(c.delta>0?'+':'')+c.delta.toFixed(2)+' s');if(c.airborne)detail.append(el('p','Airborne section: comparison may be unreliable.'));
 }draw();}
 function draw(){
  g.replaceChildren();line(data.current,'#45616d',7);if(showRef)line(data.reference,'#38bdf8',2.5,'5 4');line(data.current,'#4ade80',2.5);
  const chosen=data.corners.find(c=>c.index===selected);if(chosen)line(chosen.points,'#facc15',4);
  marker(data.current[0],'#4ade80','START');marker(data.current.at(-1),'#f8fafc','FINISH');
  if(showCorners)for(const c of data.corners.slice(0,100)){const [x,y]=xy(c.mid);const dot=svgEl('g',{role:'button',tabindex:0,'aria-label':'Corner '+c.index});dot.style.cursor='pointer';dot.append(svgEl('circle',{cx:x,cy:y,r:9,fill:c.delta===null?'#385869':c.delta>.05?'#b45339':'#247c60',stroke:c.index===selected?'#facc15':'#e2e8f0','stroke-width':1.2}));const t=svgEl('text',{x,y:y+3,'text-anchor':'middle','font-size':9,fill:'#fff','pointer-events':'none'});t.textContent=c.index;dot.append(t);dot.addEventListener('pointerdown',e=>e.stopPropagation());dot.addEventListener('click',e=>{if(e.isTrusted)inspect(c);});dot.addEventListener('keydown',e=>{if(e.isTrusted&&['Enter',' '].includes(e.key)){e.preventDefault();inspect(c);}});g.append(dot);}
  transform();
 }
 svg.addEventListener('pointerdown',e=>{if(!e.isTrusted||e.button!==0)return;const r=svg.getBoundingClientRect();if(!r.width||!r.height)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:panX,py:panY,scale:Math.min(r.width/640,r.height/400)};svg.setPointerCapture(e.pointerId);});
 svg.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;panX=clamp(drag.px+(e.clientX-drag.x)/drag.scale,-3000,3000);panY=clamp(drag.py+(e.clientY-drag.y)/drag.scale,-3000,3000);transform();});
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(evt,e=>{if(drag?.id===e.pointerId)drag=null;});
 const list=el('details');list.append(el('summary','Corner list'));section.append(list);
 for(const c of data.corners.slice(0,100))button(list,'Corner '+c.index+(c.delta===null?'':' · '+(c.delta>0?'+':'')+c.delta.toFixed(2)+'s'),()=>inspect(c));
 const sectors=el('details');sectors.append(el('summary','Distance sectors (estimated)'));section.append(sectors);
 for(const s of data.sectors)sectors.append(el('p','S'+s.index+' · '+Math.round(s.start)+'–'+Math.round(s.end)+' m · '+s.seconds.toFixed(2)+' s'));
 inspect(data.corners[0]||null);return section;
}
function telemetry(parent,samples){
 const doc=parent.ownerDocument,ns='http://www.w3.org/2000/svg';
 const el=(tag,t)=>{const n=doc.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
 const svgEl=(tag,attrs)=>{const n=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;};
 if(!Array.isArray(samples)||samples.length<2)return;
 const elapsed=samples.at(-1).t-samples[0].t;if(!(elapsed>0))return;
 const card=el('section');card.className='coach-card';card.append(el('h3','Telemetry · Recorded time'));const grid=el('div');grid.className='coach-chart-grid';card.append(grid);parent.append(card);
 const series=[['Speed','km/h',Math.max(20,Math.ceil(Math.max(...samples.map(p=>p.speed))/20)*20),'#5eead4',p=>p.speed],['Throttle','%',100,'#4ade80',p=>p.throttle*100],['Braking','%',100,'#fb923c',p=>p.brake*100]];
 // Bounded min/max envelope retains short peaks when rendering a long run.
 for(const [name,unit,max,color,get] of series){
  const box=el('div');box.className='coach-chart';const title=el('span',name+' · '+unit);title.className='coach-chart-title';box.append(title);grid.append(box);
  const svg=svgEl('svg',{viewBox:'0 0 310 115',role:'img','aria-label':name+' over elapsed recording time'});box.append(svg);
  const left=34,right=302,top=8,bottom=90;
  const text=(x,y,v,anchor='end')=>{const n=svgEl('text',{x,y,'text-anchor':anchor,fill:'#9fb8c5','font-size':9});n.textContent=v;svg.append(n);};
  for(let i=0;i<=4;i++){const y=bottom-(bottom-top)*i/4;svg.append(svgEl('path',{d:'M'+left+' '+y+' H'+right,stroke:'#2c4553','stroke-width':.65}));text(left-4,y+3,Math.round(max*i/4));}
  for(let i=0;i<=2;i++)text(left+(right-left)*i/2,106,(elapsed*i/2).toFixed(1)+'s',i===0?'start':i===2?'end':'middle');
  const bucket=Math.max(1,Math.ceil(samples.length/450)),points=[];
  for(let i=0;i<samples.length;i+=bucket){let min=i,maxI=i;for(let j=i;j<Math.min(samples.length,i+bucket);j++){if(get(samples[j])<get(samples[min]))min=j;if(get(samples[j])>get(samples[maxI]))maxI=j;}for(const j of [...new Set([i,min,maxI,Math.min(samples.length-1,i+bucket-1)])].sort((a,b)=>a-b))points.push(samples[j]);}
  const d=points.map((p,i)=>(i?'L':'M')+(left+(right-left)*(p.t-samples[0].t)/elapsed).toFixed(2)+' '+(bottom-(bottom-top)*clamp(get(p)/max,0,1)).toFixed(2)).join(' ');
  svg.append(svgEl('path',{d,fill:'none',stroke:color,'stroke-width':1.8,'stroke-linejoin':'round','stroke-linecap':'round'}));
 }
}
Object.defineProperty(globalThis,'FrontvexCoachMap',{value:Object.freeze({model,mount,telemetry}),writable:false,configurable:false});
})();
