/* FRONTVEX Driving Coach — experimental local analysis core. No network or account access. */
(() => {
'use strict';
const MAX_SAMPLES=36000,STEP=5,MAX_POINTS=12000;
const finite=Number.isFinite, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const mix=(a,b,k)=>a+(b-a)*k;
function roadWetness(m){if(!finite(m.wet)||m.wet<0||m.wet>1)return null;if(m.wet<=.01&&((finite(m.rain)&&m.rain>.03)||(Array.isArray(m.wheels?.surface)&&m.wheels.surface.some(x=>x==='ROAD_WET'||x==='PUDDLE'||x==='DEEP_WATER'))))return null;return m.wet;}
function sample(m){
 const s=m?.state||{};
 if(m?.nfsu2!=='car'||m.v!==1||m.car!==true||!s.driving||s.menu||s.paused||s.replay||s.photo||s.drone||s.skate||s.cutscene||s.autopilot||s.finished)return null;
 if(!finite(m.time)||!Array.isArray(m.pos)||m.pos.length!==3||!m.pos.every(finite)||!finite(m.speed)||m.speed<0||m.speed>200||!finite(m.brake)||!finite(m.throttle))return null;
 return {t:m.time,p:m.pos.slice(),speed:m.speed*3.6,brake:clamp(m.brake,0,1),throttle:clamp(m.throttle,0,1),airborne:m.airborne===true,wet:roadWetness(m),car:String(m.carModel||'').slice(0,40),key:m.carKey??0};
}
function recorder(){
 let data=[],status='idle',reason='',last=null;
 return {start(){data=[];last=null;reason='';status='recording';},push(m){
  if(status!=='recording')return;
  const p=sample(m);if(!p){if(data.length){status='interrupted';reason='Driving feed interrupted';}return;}
  if(last&&(p.car!==last.car||p.key!==last.key||p.t<last.t||p.t-last.t>1||dist(p.p,last.p)>Math.max(12,(Math.max(p.speed,last.speed)/3.6+15)*(p.t-last.t)))){status='interrupted';reason='Vehicle, time or position discontinuity';return;}
  if(last&&p.t-last.t<.095)return;
  if(data.length>=MAX_SAMPLES){status='complete';reason='Recording limit reached';return;}
  // Capture additional fields only at the existing accepted recording rate.
  if(globalThis.FrontvexCoachDrivingTelemetry)p.detail=globalThis.FrontvexCoachDrivingTelemetry.capture(m);
  data.push(p);last=p;
 },stop(){if(status==='recording')status='complete';return {status,reason,samples:data.slice()};},status(){return {status,reason,count:data.length};}};
}
function resample(run){
 if(run?.status!=='complete'||!Array.isArray(run.samples)||run.samples.length<3||run.samples.length>MAX_SAMPLES)throw Error('VALID_COMPLETE_RUN_REQUIRED');
 const a=run.samples;if(a.some(x=>!x||!finite(x.t)||!Array.isArray(x.p)||x.p.length!==3||!x.p.every(finite)||!finite(x.speed)||x.speed<0||x.speed>720||!finite(x.brake)||!finite(x.throttle)||!(x.wet===null||finite(x.wet))))throw Error('INVALID_SAMPLE');let d=0,next=STEP;const out=[{...a[0],d:0}];
 for(let i=1;i<a.length;i++){
  const p=a[i-1],q=a[i],ds=dist(p.p,q.p);
  if(!finite(ds)||!finite(q.t)||q.t<=p.t||q.t-p.t>1||q.car!==a[0].car||q.key!==a[0].key||ds>Math.max(12,(Math.max(p.speed,q.speed)/3.6+15)*(q.t-p.t)))throw Error('DISCONTINUOUS_RUN');
  if(ds<.00001)continue;
  while(next<=d+ds){
   if(out.length>=MAX_POINTS)throw Error('ROUTE_TOO_LONG');
   const k=(next-d)/ds;
   out.push({d:next,t:mix(p.t,q.t,k),p:p.p.map((n,j)=>mix(n,q.p[j],k)),speed:mix(p.speed,q.speed,k),brake:mix(p.brake,q.brake,k),throttle:mix(p.throttle,q.throttle,k),airborne:p.airborne||q.airborne,wet:p.wet===null||q.wet===null?null:mix(p.wet,q.wet,k)});
   next+=STEP;
  }
  d+=ds;
 }
 if(d<50||out.length<11)throw Error('RUN_TOO_SHORT');
 // Preserve the actual finish point and elapsed time, including a final partial 5m interval.
 const finish={...a.at(-1),d};
 if(d-out.at(-1).d>1e-6){if(out.length>=MAX_POINTS)throw Error('ROUTE_TOO_LONG');out.push(finish);}
 else out[out.length-1]=finish;
 return {points:out,distance:d,car:a[0].car};
}
function corners(route){
 const p=route.points,found=[];let start=-1,sign=0,acc=0,last=-1;
 function finish(){
  if(start>=0&&last-start>=2&&Math.abs(acc)>=.30){
   const e=Math.max(found.at(-1)?.endIndex??0,start-1),x=Math.min(p.length-1,last+1);if(x<=e){start=-1;sign=0;acc=0;last=-1;return;}
   let apex=e,brake=null;
   for(let i=e;i<=x;i++)if(p[i].speed<p[apex].speed)apex=i;
   for(let i=Math.max(0,e-8);i<=apex;i++)if(p[i].brake>=.2){brake=p[i].d;break;}
   let signed=0,length=0,heading=null;for(let j=e+1;j<=x;j++){const a=p[j-1].p,b=p[j].p,dx=b[0]-a[0],dy=b[1]-a[1],ds=Math.hypot(dx,dy);if(ds<.01)continue;const h=Math.atan2(dy,dx);if(heading!==null)signed+=turn(heading,h);heading=h;length+=ds;}const angleDeg=Math.abs(signed)*180/Math.PI, radius=angleDeg>=5?length/Math.abs(signed):null;const classification=angleDeg>=135?'Hairpin':angleDeg>=90?'Sharp':angleDeg>=45?'Medium':angleDeg>=15?'Gentle':'Low curvature';
   found.push({angleDeg,radius,classification,index:found.length+1,direction:sign>0?'left':'right',start:p[e].d,end:p[x].d,minimumSpeedPoint:p[apex].d,entrySpeed:p[e].speed,minimumSpeed:p[apex].speed,exitSpeed:p[x].speed,seconds:p[x].t-p[e].t,brakeStart:brake,airborne:p.slice(e,x+1).some(q=>q.airborne),startIndex:e,endIndex:x});
  }
  start=-1;sign=0;acc=0;last=-1;
 }
 for(let i=2;i<p.length-2;i++){
  const a=turn(angle(p[i-2].p,p[i].p),angle(p[i].p,p[i+2].p));
  if(Math.abs(a)<.12){if(last>=0&&i-last>2)finish();continue;}
  const s=Math.sign(a);if(start>=0&&s!==sign)finish();
  if(start<0){start=i;sign=s;}acc+=a/2;last=i;
 }
 finish();return found;
}
function compare(run,reference){
 const a=resample(run),b=resample(reference),p=a.points,q=b.points;
 const reject=reason=>({comparable:false,reason});
 if(dist(p[0].p,q[0].p)>12||dist(p.at(-1).p,q.at(-1).p)>12||Math.abs(a.distance-b.distance)>Math.max(15,b.distance*.15))return reject('Routes or start/finish differ');
 if(Math.abs(turn(angle(p[0].p,p[4].p),angle(q[0].p,q[4].p)))>Math.PI/3)return reject('Opposite or different direction');
 let prev=-1,offsets=[],map=[];
 const window=Math.min(128,Math.max(5,Math.ceil(q.length*.08)));
 for(let i=0;i<p.length;i++){
  const center=Math.round(i*(q.length-1)/(p.length-1));let best=-1,err=Infinity;
  const lo=i===0?0:i===p.length-1?q.length-1:Math.max(prev,0,center-window),hi=i===0?0:i===p.length-1?q.length-1:Math.min(q.length-1,center+window);
  for(let j=lo;j<=hi;j++){
   const e=dist(p[i].p,q[j].p);if(e<err){err=e;best=j;}
  }
  if(best<0||err>12)return reject('Route match outside tolerance');
  if(i>0&&best-prev>5)return reject('Ambiguous or discontinuous alignment');
  prev=best;offsets.push(err);map.push(best);
 }
 const wetKnown=p.every(x=>x.wet!==null)&&q.every(x=>x.wet!==null);
 const comparableWeather=wetKnown&&Math.abs(p.reduce((s,x)=>s+x.wet,0)/p.length-q.reduce((s,x)=>s+x.wet,0)/q.length)<=.15&&p.reduce((s,x,i)=>s+Math.abs(x.wet-q[map[i]].wet),0)/p.length<=.15;
 const results=corners(a).map(c=>{const u=map[c.startIndex],v=map[c.endIndex];return {...c,referenceSeconds:q[v].t-q[u].t,timeDelta:c.seconds-(q[v].t-q[u].t)};});
 const t=p.at(-1).t-p[0].t,r=q.at(-1).t-q[0].t;
 return {comparable:true,approximate:true,car:a.car,referenceCar:b.car,comparableWeather,airborne:run.samples.some(x=>x.airborne)||reference.samples.some(x=>x.airborne),seconds:t,referenceSeconds:r,timeDelta:t-r,meanLineSeparation:offsets.reduce((x,y)=>x+y,0)/offsets.length,corners:results,nonCornerDelta:(t-r)-results.reduce((x,y)=>x+y.timeDelta,0),line:p.map((x,i)=>({distance:x.d,position:x.p.slice(),referencePosition:q[map[i]].p.slice(),speed:x.speed,referenceSpeed:q[map[i]].speed,elapsed:x.t-p[0].t,referenceElapsed:q[map[i]].t-q[0].t,brake:x.brake,referenceBrake:q[map[i]].brake}))};
}
function localReport(run,reference=null){
 const route=resample(run),cs=corners(route),points=route.points;
 const report={schema:1,car:route.car,distance:Math.round(route.distance),maxSpeed:Math.round(Math.max(...run.samples.map(p=>p.speed))),elapsed:run.samples.at(-1).t-run.samples[0].t,corners:cs,comparison:null,line:points.map(x=>({distance:x.d,position:x.p.slice(),speed:x.speed,elapsed:x.t-points[0].t,brake:x.brake})),recommendations:[]};
 if(!cs.length)report.recommendations.push('Not enough detected corners for handling assessment.');
 if(reference){
  const c=compare(run,reference);report.comparison=c;
  if(!c.comparable)report.recommendations.push('Repeat the same route and direction before comparing performance.');
  else if(!c.comparableWeather||points.some(p=>p.airborne)||reference.samples.some(p=>p.airborne))report.recommendations.push('Repeat under comparable weather and without airborne sections before drawing conclusions.');
  else{
   const lost=c.corners.filter(x=>x.timeDelta>.25);
   if(lost.length)report.recommendations.push('Review braking and exit speed in corners '+lost.map(x=>x.index).join(', ')+'.');
   if(c.corners.length>=2&&c.corners.every(x=>x.timeDelta<=.25)&&c.nonCornerDelta>1)report.recommendations.push('Corner times are competitive on this run. Test acceleration, gearing and straight-line speed; compare another car or setup before switching.');
   if(!report.recommendations.length)report.recommendations.push('No clear weakness from this comparison. Repeat matched runs to check consistency.');
  }
 }else{
  if(cs.length){
   const slowest=cs.reduce((a,b)=>a.minimumSpeed<=b.minimumSpeed?a:b);
   report.recommendations.push('Corner '+slowest.index+' has the lowest measured corner speed ('+Math.round(slowest.minimumSpeed)+' km/h). Compare its entry and exit on the next run.');
   const drops=cs.filter(c=>c.entrySpeed-c.minimumSpeed>=15&&!c.airborne&&c.angleDeg<90).sort((a,b)=>(b.entrySpeed-b.minimumSpeed)-(a.entrySpeed-a.minimumSpeed));
   if(drops.length){const c=drops[0];report.recommendations.push('Corner '+c.index+' shows a '+Math.round(c.entrySpeed-c.minimumSpeed)+' km/h speed reduction. Review its braking and speed trace; the reduction alone does not establish a mistake.');}
   const hairpin=cs.find(c=>c.angleDeg>=90&&!c.airborne);if(hairpin)report.recommendations.push('Corner '+hairpin.index+' is a sharp turn (estimated '+Math.round(hairpin.angleDeg)+'°); slower entry may be necessary. Compare matched runs before judging technique.');
   const exits=cs.filter(c=>c.exitSpeed-c.minimumSpeed>=15&&!c.airborne);if(exits.length)report.recommendations.push('Speed recovered after the minimum in '+exits.length+' detected corner(s). Compare exit speed and elapsed time against a repeat run.');
  }
  report.recommendations.push('Record a comparable reference run before judging strengths or recommending a different vehicle.');
 }
 return report;
}
globalThis.FrontvexDrivingCoach=Object.freeze({sample,recorder,resample,corners,compare,localReport});
})();
