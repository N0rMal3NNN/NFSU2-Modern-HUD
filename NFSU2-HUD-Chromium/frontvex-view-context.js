/* Official, local-only View/Car context and bounded subscription recovery. */
(()=>{'use strict';
const cameras=['far','near','bumper','hood','drift','cockpit','drone','photo','skate','other'];
const finite=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;
const vec=(v,n)=>(Array.isArray(v)||ArrayBuffer.isView(v))&&v.length===n&&Array.from(v).every(Number.isFinite);
const frame=m=>Number.isSafeInteger(m?.frame)&&m.frame>=0;
const validRect=r=>vec(r,4)&&r[0]>=0&&r[1]>=0&&r[2]>0&&r[3]>0&&r[0]+r[2]<=1.00001&&r[1]+r[3]<=1.00001;
function validView(m){return m?.nfsu2==='view'&&m.v===1&&frame(m)&&m.state?.world===true&&vec(m.view,16)&&vec(m.proj,16)&&validRect(m.rect)&&Math.abs(m.proj[0])>1e-8&&Math.abs(m.proj[5])>1e-8;}
function special(m){const s=m?.state||{};return !!(s.photo||s.drone||s.skate||s.replay||['photo','drone','skate'].includes(m?.camera));}
function hudHidden(m){return special(m)||m?.state?.hudHidden===true;}
function cockpit(v,c){if(!v||!c||special(v)||special(c)||v.state?.lookBack||c.state?.lookBack)return false;if(cameras.includes(v.camera))return v.camera==='cockpit';if(cameras.includes(c.camera))return c.camera==='cockpit';return null;}
function summary(m){if(!m||m.state?.world!==true)return null;return {camera:cameras.includes(m.camera)?m.camera:null,lookBack:typeof m.state.lookBack==='boolean'?m.state.lookBack:null,hidden:typeof m.state.hudHidden==='boolean'?m.state.hudHidden:null,special:special(m),rain:finite(m.rain,0,1)?m.rain:null,wet:finite(m.wet,0,1)?m.wet:null,daytime:typeof m.daytime==='boolean'?m.daytime:null};}
function create(clock=()=>performance.now()){let car=null,view=null,ca=-Infinity,va=-Infinity,requested=-Infinity,attempt=0,active=false;
 function observeCar(m){if(m?.nfsu2!=='car'||m.v!==1||!frame(m))return false;const n=clock();if(car&&m.frame===car.frame&&n-ca<2500)return false;if(car&&m.frame<car.frame){view=null;va=-Infinity;}car=m;ca=n;if(m.state?.world!==true){view=null;va=-Infinity;}return true;}
 function observeView(m){if(!validView(m))return false;const n=clock();if(car&&n-ca<=2500&&car.state?.world!==true)return false;if(view&&(m.frame===view.frame||(m.frame<view.frame&&n-va<2500)))return false;view=m;va=n;attempt=0;return true;}
 function get(){const n=clock(),c=n-ca<=2500?car:null,v=n-va<=2500?view:null;if(c&&c.state?.world!==true)return null;return v&&(!c||v.frame>=c.frame)?v:c||v;}
 function details(){const m=get();if(!m)return null;const n=clock(),v=n-va<=2500&&view&&(!car||view.frame>=car.frame-4)?view:null;const s=summary(m);if(!s)return null;return {...s,source:m.nfsu2==='view'?'View Feed':'Car Feed',viewLive:!!v,daytime:v?summary(v).daytime:s.daytime};}
 function setActive(on){if(active===!!on)return false;active=!!on;requested=-Infinity;attempt=0;if(!active){view=null;va=-Infinity;}return true;}
 function requestDue(){if(!active)return false;const n=clock();if(n-va<=2500)return false;const delay=Math.min(30000,1500*2**Math.min(Math.max(attempt-1,0),5));if(n-requested<delay)return false;requested=n;attempt++;return true;}
 function clear(){car=view=null;ca=va=-Infinity;requested=-Infinity;attempt=0;}
 return Object.freeze({observeCar,observeView,get,details,setActive,requestDue,clear,viewFresh:()=>clock()-va<=2500});}
Object.defineProperty(globalThis,'FrontvexViewContext',{value:Object.freeze({validView,validRect,special,hudHidden,cockpit,summary,create}),writable:false,configurable:false});})();
