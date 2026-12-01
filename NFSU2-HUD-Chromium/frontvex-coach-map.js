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
 section.append(el('h3','Racing Line & Corner Analysis'),el('p','Recorded path, not a game road map. Green: current run · Blue: matched reference. Corner locations and time differences are estimates.'));
 const toolbar=el('div');toolbar.className='coach-actions';section.append(toolbar);
 const button=(p,t,f)=>{const b=el('button',t);b.type='button';b.className='fc-btn';b.addEventListener('click',e=>{if(e.isTrusted)f();});p.append(b);return b;};
 const svg=svgEl('svg',{viewBox:'0 0 640 400',role:'img','aria-label':'Recorded racing lines with selectable corner markers'});svg.style.cssText='display:block;width:100%;height:auto;max-height:65vh;background:#091720;border:1px solid #375462;border-radius:8px;touch-action:none;user-select:none';section.append(svg);
 const detail=el('div');detail.className='lab-history';section.append(detail);
 const b=data.bounds,scale=Math.min(580/Math.max(1,b.maxX-b.minX),340/Math.max(1,b.maxY-b.minY));
 const xy=p=>[320+(p.x-(b.maxX+b.minX)/2)*scale,200-(p.y-(b.maxY+b.minY)/2)*scale];
 const path=pts=>pts.map((p,i)=>{const [x,y]=xy(p);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);}).join(' ');
 let zoom=1,panX=0,panY=0,selected=null,showRef=true,showCorners=true,drag=null;
 const g=svgEl('g');svg.append(g);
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
  detail.append(el('h3','Corner '+c.index+' · '+c.direction));row('Entry speed',Math.round(c.entrySpeed)+' km/h');row('Minimum speed',Math.round(c.minimumSpeed)+' km/h');row('Exit speed',Math.round(c.exitSpeed)+' km/h');row('Corner time',c.seconds.toFixed(2)+' s');row('Braking started',c.brakeStart===null?'Not detected':Math.round(c.brakeStart)+' m along route');row('Approx. time difference',c.delta===null?'No matched reference':(c.delta>0?'+':'')+c.delta.toFixed(2)+' s');if(c.airborne)detail.append(el('p','Airborne section: comparison may be unreliable.'));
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
 inspect(null);return section;
}
Object.defineProperty(globalThis,'FrontvexCoachMap',{value:Object.freeze({model,mount}),writable:false,configurable:false});
})();
