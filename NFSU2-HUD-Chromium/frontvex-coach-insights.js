/* Evidence-based local report and manually declared upgrade availability. No network. */
(()=>{'use strict';
const PARTS={engine:'Engine',ecu:'ECU',transmission:'Transmission',turbo:'Turbo',nitrous:'Nitrous',suspension:'Suspension',tyres:'Tyres',brakes:'Brakes',weight:'Weight Reduction'};
const PRIORITY={acceleration:['engine','ecu','transmission','turbo','weight','nitrous'],top_speed:['transmission','engine','ecu','turbo'],cornering:['tyres','suspension','weight','brakes'],braking:['brakes','tyres','suspension','weight'],racing_line:[],consistency:[],stability:['tyres','suspension','brakes'],car_choice:[],upgrade_priority:Object.keys(PARTS)};
const round=Math.round;
function availability(raw){const parts=raw?.parts||{},out=[],unknown=[];let complete=true;
 const tuning=globalThis.FrontvexCoachTuning.clean(raw?.tuning,parts.transmission?.stage);let alternatives=[];
 for(const [key,name] of Object.entries(PARTS)){const p=parts[key]||{},stage=p.stage,known=['0','1','2','3','custom'].includes(stage),next=p.available,unique=p.unique===true;
  const uniqueOpen=known&&!unique&&p.uniqueAvailable==='available',uniqueClosed=known&&(unique||p.uniqueAvailable==='none');
  if(key==='weight'){
   tuning.weight.forEach((v,i)=>{const upgrade='Stage '+(i+1);if(v==='available')out.push({key,name,upgrade});if(v==='owned')alternatives.push({key,name,upgrade});if(v==='unknown')unknown.push(name+' '+upgrade);if(['available','unknown'].includes(v))complete=false;});
   if(!uniqueOpen&&!uniqueClosed)unknown.push(name+' Unique');if(!uniqueClosed)complete=false;if(uniqueOpen)out.push({key,name,upgrade:'Unique'});continue;
  }
  const regular=['1','2','3'].includes(next)&&['0','1','2'].includes(stage)&&Number(next)>Number(stage);
  const regularClosed=known&&(next==='none'||stage==='3');
  if(!regularClosed||!uniqueClosed)complete=false;
  if(!known||(!regular&&!regularClosed)||(!uniqueOpen&&!uniqueClosed))unknown.push(name);
  if(regular)out.push({key,name,upgrade:'Stage '+next});if(uniqueOpen)out.push({key,name,upgrade:'Unique'});
  if(key==='transmission')tuning.transmission.stages.forEach((v,i)=>{const upgrade='Stage '+(i+1);if(v==='unknown'){unknown.push(name+' '+upgrade+' ownership');complete=false;}if(v==='owned'&&String(i+1)!==stage)alternatives.push({key,name,upgrade});if(v==='available'&&String(i+1)!==stage&&!out.some(x=>x.key===key&&x.upgrade===upgrade)){out.push({key,name,upgrade});complete=false;}});

 }return {available:out,unknown,complete,alternatives};
}
function analyze(report,run,goal='consistency',weakness='none'){
 const cs=report.corners||[],c=report.comparison,comparable=c?.comparable===true&&c.comparableWeather===true&&c.airborne===false&&!run.samples.some(x=>x.airborne)&&!cs.some(x=>x.airborne);
 const strengths=[],weaknesses=[],recommendations=[];
 const confidence=comparable?'Moderate — one comparable reference; repeat runs to confirm.':'Limited — single run or conditions not confirmed. Observations are not proof of driving mistakes.';
 const stable=cs.filter(x=>x.entrySpeed>=60&&x.entrySpeed-x.minimumSpeed>=0&&x.entrySpeed-x.minimumSpeed<=Math.max(5,x.entrySpeed*.05)&&!x.airborne).sort((a,b)=>(a.entrySpeed-a.minimumSpeed)-(b.entrySpeed-b.minimumSpeed));
 const recovered=cs.filter(x=>x.exitSpeed-x.minimumSpeed>=15&&!x.airborne).sort((a,b)=>(b.exitSpeed-b.minimumSpeed)-(a.exitSpeed-a.minimumSpeed));
 if(stable.length){const x=stable[0];strengths.push('Corner '+x.index+': retained speed ('+round(x.entrySpeed)+' → '+round(x.minimumSpeed)+' km/h). Compare on the same corner before judging technique.');}
 if(recovered.length){const x=recovered[0];strengths.push('Corner '+x.index+': recovered '+round(x.exitSpeed-x.minimumSpeed)+' km/h from minimum to exit.');}
 const drops=cs.filter(x=>x.entrySpeed-x.minimumSpeed>=20&&!x.airborne&&Number.isFinite(x.angleDeg)&&x.angleDeg<90).sort((a,b)=>(b.entrySpeed-b.minimumSpeed)-(a.entrySpeed-a.minimumSpeed));
 if(drops.length){const x=drops[0];weaknesses.push('Review Corner '+x.index+': speed reduced '+round(x.entrySpeed-x.minimumSpeed)+' km/h ('+round(x.entrySpeed)+' → '+round(x.minimumSpeed)+'). This may be necessary for the corner.');recommendations.push('Compare braking start and entry/exit speeds at Corner '+x.index+' on another run.');if(x.exitSpeed-x.minimumSpeed<25)weaknesses.push('Corner '+x.index+': exit '+round(x.exitSpeed)+' km/h; inspect the recovery trace before changing setup.');}
 const hairpin=cs.find(x=>x.angleDeg>=135&&!x.airborne);if(hairpin)recommendations.push('Corner '+hairpin.index+' is an estimated '+round(hairpin.angleDeg)+'° hairpin. Large speed reductions may be necessary; compare matched corner times, not minimum speed alone.');
 if(comparable){const faster=c.corners.filter(x=>x.timeDelta<-.25).sort((a,b)=>a.timeDelta-b.timeDelta),slower=c.corners.filter(x=>x.timeDelta>.25).sort((a,b)=>b.timeDelta-a.timeDelta);if(faster.length)strengths.unshift('Corner '+faster[0].index+': approximately '+Math.abs(faster[0].timeDelta).toFixed(2)+' s faster than reference.');if(slower.length)weaknesses.unshift('Corner '+slower[0].index+': approximately '+slower[0].timeDelta.toFixed(2)+' s slower than reference.');if(c.nonCornerDelta>1)weaknesses.push('Non-corner sections approximately '+c.nonCornerDelta.toFixed(2)+' s slower; test acceleration and gearing separately.');}
 if(!strengths.length)strengths.push('No clear positive pattern established from the available samples.');if(!weaknesses.length)weaknesses.push('No clear weakness established from the available samples.');
 if(!comparable)recommendations.push('Repeat the same route, car setup and conditions to validate observations.');else recommendations.push('Repeat matched runs to confirm the time differences.');
 const a=availability(run.setup),focus=goal==='upgrade_priority'&&weakness!=='none'?weakness:goal,priorities=PRIORITY[focus]||[];
 const relevant=a.available.filter(x=>priorities.includes(x.key)).sort((x,y)=>priorities.indexOf(x.key)-priorities.indexOf(y.key));
 const tuning=[];let mode='Setup information needed';
 if(a.complete){mode=a.alternatives.length?'Owned setup alternatives & Dyno — no additional upgrades declared available':'Dyno only — no further upgrades declared available';}
 else if(relevant.length){mode='Available upgrades & Dyno';const x=relevant[0];tuning.push('Available option: '+x.name+' — '+x.upgrade+'. Consider only if a controlled test supports the selected goal; no guaranteed gain.');}
 else if(a.available.length){mode='Available upgrades & Dyno';tuning.push('Other upgrades are declared available, but no relevant purchase is supported for the selected goal.');}
 if(a.alternatives.length&&!a.available.length&&!a.unknown.length)mode='Owned setup alternatives & Dyno — no additional upgrades declared available';
 for(const x of a.alternatives.filter(x=>x.key==='weight'))tuning.push('Owned Weight Reduction '+x.upgrade+': verify whether it can be activated to complete the cumulative weight reduction.');
 if(a.unknown.length)tuning.push('Confirm installed and available upgrades in My Car → Car Setup: '+a.unknown.join(', ')+'. No unknown or locked upgrade will be recommended.');
 tuning.push(...globalThis.FrontvexCoachTuning.advice(run.setup,run.race||'roam',focus));
 return {strengths:strengths.slice(0,3),weaknesses:weaknesses.slice(0,3),recommendations,confidence,tuning,mode};
}
Object.defineProperty(globalThis,'FrontvexCoachInsights',{value:Object.freeze({analyze,availability}),writable:false,configurable:false});})();
