/* Opt-in STAGING backup. Only the extension-origin page can send or restore data. */
const fvxBackup=(()=>{
 const MAX=256*1024,ACTIVE='nfsu2HudActiveSettingsV2',PROFILE='nfsu2FrontvexContactsV1';
 const fixed=new Set([ACTIVE,'nfsu2HudProfilesV1','nfsu2HudCarStyleLinksV1','nfsu2HudOdometersV2','nfsu2HudOdometersV3','nfsu2HudSelectedCarV1','nfsu2MyCarJumpHudV1','nfsu2MyCarPerformanceHUDV1']);
 const hud=new Set(FVX_BACKUP_HUD_KEYS),popup=['hudEnabled','hudMode','shiftMode','manualGreenLead','shortcutMenu','shortcutToggleHud','shortcutSaveAll'];
 const validKey=k=>fixed.has(k)||/^nfsu2MyCarDrivingV1:[A-Za-z0-9 _.:|@/#-]{1,200}$/.test(k);
 const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const primitive=v=>typeof v==='boolean'||typeof v==='string'&&v.length<=65536||typeof v==='number'&&Number.isFinite(v);
 const revisionOK=s=>s===''||typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
 const enc=new TextEncoder();let task=null;
 const validCooldowns=c=>plain(c)&&['save','restore'].every(k=>Number.isSafeInteger(c[k])&&c[k]>=0&&c[k]<=300000);
 const validLimits=l=>plain(l)&&Number.isInteger(l.saveSeconds)&&l.saveSeconds>=0&&l.saveSeconds<=300&&Number.isInteger(l.restoreSeconds)&&l.restoreSeconds>=0&&l.restoreSeconds<=300&&Number.isInteger(l.dailySaves)&&l.dailySaves>=1&&l.dailySaves<=100&&Number.isInteger(l.maxKiB)&&l.maxKiB>=16&&l.maxKiB<=256;
 function safe(v,d=0){if(d>12)return false;if(v===null||typeof v==='boolean')return true;if(typeof v==='number')return Number.isFinite(v);if(typeof v==='string')return v.length<=65536;if(Array.isArray(v))return v.length<=1000&&v.every(x=>safe(x,d+1));return plain(v)&&Object.keys(v).length<=2000&&Object.keys(v).every(k=>k.length<=256&&!['__proto__','constructor','prototype'].includes(k)&&safe(v[k],d+1));}
 function pickSettings(v){if(!plain(v))return {};return Object.fromEntries(Object.entries(v).filter(([k,val])=>hud.has(k)&&primitive(val)));}
 function validate(data){if(typeof data!=='string'||enc.encode(data).length>MAX)throw Error('BACKUP_TOO_LARGE');const p=JSON.parse(data);if(!plain(p)||p.schema!==1||Object.keys(p).length!==2||!plain(p.entries)||!Object.keys(p.entries).length||Object.keys(p.entries).length>512||!Object.keys(p.entries).every(k=>validKey(k)&&safe(p.entries[k])))throw Error('INVALID_BACKUP');
  const a=p.entries[ACTIVE];if(a&&(!plain(a)||a.schema!==4||!plain(a.settings)||Object.keys(a.settings).some(k=>!hud.has(k)||!primitive(a.settings[k]))))throw Error('INVALID_BACKUP');
  const profiles=p.entries.nfsu2HudProfilesV1;if(profiles!==undefined&&(!Array.isArray(profiles)||profiles.some(x=>!plain(x)||typeof x.id!=='string'||typeof x.name!=='string'||!plain(x.settings)||Object.keys(x.settings).some(k=>!hud.has(k)||!primitive(x.settings[k])))))throw Error('INVALID_BACKUP');
  return p.entries;}
 async function snapshot(){const saved=await chrome.storage.local.get(null),entries={};for(const k of Object.keys(saved)){if(validKey(k)&&k!==ACTIVE&&k!=='nfsu2HudProfilesV1')entries[k]=saved[k];}
  const settings=pickSettings(saved[ACTIVE]?.settings||saved);for(const k of popup)if(primitive(saved[k]))settings[k]=saved[k];if(Object.keys(settings).length)entries[ACTIVE]={schema:4,settings,savedAt:new Date().toISOString()};
  if(Array.isArray(saved.nfsu2HudProfilesV1))entries.nfsu2HudProfilesV1=saved.nfsu2HudProfilesV1.map(x=>({id:x.id,name:x.name,settings:pickSettings(x.settings)}));
  const data=JSON.stringify({schema:1,entries});validate(data);return data;}
 async function noGame(){const tabs=await chrome.tabs.query({url:['https://nfsu2.xyz/*','https://www.nfsu2.xyz/*']});if(tabs.length)throw Error('CLOSE_GAME_TABS');}
 async function writeEntries(entries){await noGame();const write={...entries};const a=entries[ACTIVE];if(a)for(const k of popup)if(Object.hasOwn(a.settings,k))write[k]=a.settings[k];await chrome.storage.local.set(write);return Object.keys(entries).length;}
 async function signed(action,revision='',data=''){
  if(!revisionOK(revision))throw Error('BAD_BACKUP');const {key,publicKey,accountId}=await identity(),nonce=await challenge(),digest=hex(await crypto.subtle.digest('SHA-256',enc.encode(data)));
  const signature=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,enc.encode(['frontvex-backup-v1',nonce,action,publicKey,revision,digest].join('\n'))));
  const r=await post('/v1/backup',{action,nonce,publicKey,signature,revision,data});const id=accountId||'FVX-'+hex(await crypto.subtle.digest('SHA-256',Uint8Array.from(publicKey.match(/../g),x=>parseInt(x,16))));
  if(r.id!==id||r.backup!==null&&(!plain(r.backup)||!revisionOK(r.backup.revision)||!r.backup.revision||!Number.isFinite(r.backup.updated)||!Number.isSafeInteger(r.backup.size)||r.backup.size<1||r.backup.size>MAX))throw Error('BAD_SERVER_RESPONSE');if(!validCooldowns(r.cooldowns))throw Error('BACKUP_SERVER_UPDATE_REQUIRED');if(r.limits!==undefined&&!validLimits(r.limits))throw Error('BAD_SERVER_RESPONSE');return r;}
 async function run(msg){const op=msg.type.slice('frontvex-backup-'.length);if(op==='status')return signed('status');if(op==='local'){await noGame();return {ok:true,data:await snapshot()};}if(op==='local-restore'){if(msg.confirm!==true)throw Error('BAD_BACKUP');await noGame();return {ok:true,restored:await writeEntries(validate(msg.data))};}if(msg.confirm!==true||!revisionOK(msg.revision))throw Error('BAD_BACKUP');
  if(op==='save'){await noGame();const data=await snapshot();return signed('save',msg.revision,data);}
  if(op==='delete')return signed('delete',msg.revision);
  if(op==='restore'){await noGame();const r=await signed('get',msg.revision);if(enc.encode(r.data).length!==r.backup.size)throw Error('INVALID_BACKUP');const entries=validate(r.data);await noGame();const current=await chrome.storage.local.get(PROFILE);if(current[PROFILE]?.profile?.registry?.id!==r.id)throw Error('RESTORE_ACCOUNT_FIRST');return {ok:true,id:r.id,backup:r.backup,cooldowns:r.cooldowns,limits:r.limits,restored:await writeEntries(entries)};}
  throw Error('BAD_REQUEST');}
 function handle(msg,sender,reply){if(!msg||typeof msg.type!=='string'||!msg.type.startsWith('frontvex-backup-'))return false;
  if(sender.frameId!==0||!Number.isInteger(sender.tab?.id))return false;
  let url;try{url=new URL(sender.url);}catch{return false;}
  if(msg.type==='frontvex-backup-open'&&['https://nfsu2.xyz','https://www.nfsu2.xyz'].includes(url.origin)){chrome.tabs.create({url:chrome.runtime.getURL('cloud-backup.html')}).then(()=>reply({ok:true}),()=>reply({ok:false}));return true;}
  if(sender.url!==chrome.runtime.getURL('cloud-backup.html'))return false;
  if(task||requestTask||fvxRecovery.busy()){reply({ok:false,code:'BUSY'});return true;}
  task=Promise.resolve().then(()=>run(msg)).then(reply,e=>reply({ok:false,code:/^[A-Z_0-9]{1,60}$/.test(e?.message||'')?e.message:'BACKUP_FAILED',...(e?.message==='BACKUP_COOLDOWN'&&validCooldowns(e.cooldowns)?{cooldowns:e.cooldowns,operation:['save','restore'].includes(e.operation)?e.operation:undefined,retryAfterMs:Number.isInteger(e.retryAfterMs)&&e.retryAfterMs>=0&&e.retryAfterMs<=300000?e.retryAfterMs:undefined}:{}) ,...(e?.message==='BACKUP_DAILY_LIMIT'&&Number.isInteger(e.limit)&&e.limit>=1&&e.limit<=100&&Number.isInteger(e.used)&&e.used>=e.limit&&e.used<=100?{used:e.used,limit:e.limit}:{}),...(e?.message==='BACKUP_TOO_LARGE'&&Number.isInteger(e.maxKiB)&&e.maxKiB>=16&&e.maxKiB<=256?{maxKiB:e.maxKiB}:{})})).finally(()=>{task=null;});return true;}
 return {handle};
})();
