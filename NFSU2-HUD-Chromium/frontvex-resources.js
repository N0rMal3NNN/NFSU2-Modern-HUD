/* STAGING data-only resource synchronization. Runs independently of phone/HUD UI. */
(()=>{'use strict';if(window.top!==window)return;
 const PERIOD=60*60*1000,RETRY=[300000,600000,900000,1800000,3600000];
 let state={version:'bundled',assets:{},source:'bundled',checked:0},busy=null,timer=0,next=0,failures=0,lastError='',lastDownloaded=0;const listeners=new Set();
 function notify(){for(const f of listeners){try{f();}catch{}}}
 function receive(value){if(!value?.ok||!value.assets||typeof value.version!=='string')return false;state=value;notify();return true;}
 async function message(type,force=false){try{return await chrome.runtime.sendMessage({type,force});}catch{return null;}}
 function schedule(delay){clearTimeout(timer);next=Date.now()+delay;timer=setTimeout(()=>void sync(),delay);notify();}
 const ready=message('frontvex-resources-cache-v1').then(receive);
 function sync(force=false){if(busy)return busy;clearTimeout(timer);next=0;busy=(async()=>{notify();try{const value=await message('frontvex-resources-sync-v1',force);if(!receive(value))throw Error('BACKGROUND_UNAVAILABLE');if(value.source==='offline'){const e=Error(value.error||'SERVER_UNAVAILABLE');e.retryAfterMs=value.retryAfterMs;throw e;}if(!Object.keys(value.assets).length)throw Error('NO_PUBLISHED_RESOURCES');lastDownloaded=value.downloaded||0;failures=0;lastError='';schedule(Math.max(1000,PERIOD-(Date.now()-(value.checked||Date.now()))));}catch(e){lastError=String(e?.message||'SYNC_FAILED');schedule(Math.max(1000,Number(e?.retryAfterMs)||0,RETRY[Math.min(failures++,RETRY.length-1)]));}finally{busy=null;notify();}})();notify();return busy;}
 const api=Object.freeze({ready,get:name=>state.assets?.[name]?.data||null,hash:name=>state.assets?.[name]?.sha256||'bundled',status:()=>({version:state.version,source:state.source,bytes:Object.values(state.assets).reduce((s,a)=>s+a.size,0),count:Object.keys(state.assets).length,checked:state.checked,downloaded:lastDownloaded,busy:!!busy,next,error:lastError}),subscribe(f){listeners.add(f);try{f();}catch{}return()=>listeners.delete(f);},sync});
 Object.defineProperty(globalThis,'FrontvexResources',{value:api,writable:false,configurable:false});
 void ready.finally(()=>void sync());
 window.addEventListener('online',()=>void sync());
 window.addEventListener('pageshow',e=>{if(e.persisted)void sync();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!next||Date.now()>=next)&&!busy)void sync();});
})();
