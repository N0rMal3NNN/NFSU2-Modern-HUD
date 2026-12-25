/* Frontvex number registry. Only this fixed HTTPS endpoint is allowed. */
'use strict';
importScripts('frontvex-news-bg.js','frontvex-character-assets-bg.js','frontvex-update-bg.js','frontvex-resources-bg.js','frontvex-recovery-bg.js','frontvex-backup-keys.js','frontvex-backup-bg.js');
const BASE='https://api.frontvex.com';
const PRIVACY_VERSION='2026-11-30.3', PRIVACY_MIN_AGE=16;
const ID_KEY='nfsu2FrontvexRegistryIdentityV1';
const hex=a=>Array.from(new Uint8Array(a),b=>b.toString(16).padStart(2,'0')).join('');
let identityTask=null, requestTask=null;
async function identity(){
  if(!identityTask)identityTask=(async()=>{
    const old=(await chrome.storage.local.get(ID_KEY))[ID_KEY];
    if(old){const key=await crypto.subtle.importKey('jwk',old.privateKey,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);return {key,publicKey:old.publicKey,accountId:old.accountId};}
    const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
    const publicKey=hex(await crypto.subtle.exportKey('raw',pair.publicKey));
    const privateKey=await crypto.subtle.exportKey('jwk',pair.privateKey);
    await chrome.storage.local.set({[ID_KEY]:{privateKey,publicKey}});
    return {key:pair.privateKey,publicKey};
  })().catch(e=>{identityTask=null;throw e;});
  return identityTask;
}
async function post(path,data){
  const r=await fetch(BASE+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
  let j;try{j=await r.json();}catch{throw new Error('HTTP_'+r.status);}if(!r.ok||!j?.ok){const e=new Error(typeof j?.code==='string'&&/^[A-Z_0-9]{1,50}$/.test(j.code)?j.code:'HTTP_'+r.status);if(path==='/v1/backup'){if(e.message==='BACKUP_COOLDOWN'){e.cooldowns=j.cooldowns;e.operation=j.operation;e.retryAfterMs=j.retryAfterMs;}if(e.message==='BACKUP_DAILY_LIMIT'){e.used=j.used;e.limit=j.limit;}if(e.message==='BACKUP_TOO_LARGE')e.maxKiB=j.maxKiB;}throw e;}return j;
}
// Accept whole-day server-confirmed reservations, bounded to 1–365 days.
function validReservationExpiry(last,expires){const d=expires-last;return Number.isSafeInteger(last)&&Number.isSafeInteger(expires)&&d>=86400000&&d<=365*86400000&&d%86400000===0;}
const PENDING='frontvexRegistrationPendingV2';
const AUTH='https://auth.frontvex.com';
const nonceOK=n=>typeof n==='string'&&/^[a-f0-9]{64}$/.test(n);
const numberOK=n=>typeof n==='string'&&/^\d{3,15}$/.test(n);
const allowedCodes=new Set(['NUMBER_TAKEN','RATE_LIMIT','TURNSTILE_REQUIRED','CHALLENGE_EXPIRED','REGISTRATION_LIMIT','NUMBER_CHANGE_LIMIT','REGISTRATION_LOCKED','REGISTRATION_BUSY','PRELAUNCH','BUSY','BAD_NUMBER','VERIFICATION_EXPIRED','VERIFICATION_PENDING','PRIVACY_REQUIRED','BAD_SERVER_RESPONSE','INVALID_SIGNATURE','INVALID_KEY','BAD_REQUEST','FORBIDDEN','KEY_REVOKED']);
const failure=e=>({ok:false,code:allowedCodes.has(e?.message)||/^HTTP_\d{3}$/.test(e?.message||'')||['NOT_FOUND','BAD_CONTENT_TYPE','TOO_LARGE','RECEIPT_MISSING','RECEIPT_INVALID','COMM_CLOSED'].includes(e?.message)?e.message:'SERVER_UNAVAILABLE'});
const pending=async()=>(await chrome.storage.session.get(PENDING))[PENDING];
const savePending=v=>chrome.storage.session.set({[PENDING]:v});
async function challenge(){const {nonce}=await post('/v1/challenge',{});if(!nonceOK(nonce))throw Error('BAD_SERVER_RESPONSE');return nonce;}
async function signedReserve(phoneNumber,nonce,turnstileToken,privacyAction,username){
  const {key,publicKey,accountId}=await identity();
  const privacy={action:privacyAction,version:PRIVACY_VERSION,minAge:PRIVACY_MIN_AGE,...(privacyAction==='accept'?{username}:{} )};
  const data=new TextEncoder().encode('frontvex-registry-privacy-v2\n'+nonce+'\n'+phoneNumber+'\n'+publicKey+'\n'+privacy.action+'\n'+privacy.version+'\n'+privacy.minAge+'\n'+(privacy.username??''));
  const signature=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,data));
  const r=await post('/v1/reserve',{nonce,publicKey,phoneNumber,signature,privacy,reservationExpiryVersion:2,...(turnstileToken?{turnstileToken}:{})});
  const id=accountId||'FVX-'+hex(await crypto.subtle.digest('SHA-256',Uint8Array.from(publicKey.match(/../g),x=>parseInt(x,16))));
  const permanent=r.permanent===true;
  if(r.id!==id||r.number!==phoneNumber||!Number.isFinite(r.lastActive)||(permanent?r.expiresAt!==null:(!Number.isFinite(r.expiresAt)||!validReservationExpiry(r.lastActive,r.expiresAt))))throw Error('BAD_SERVER_RESPONSE');
  if(!r.privacy)throw Error('RECEIPT_MISSING');if(!validReceipt(r.privacy,id))throw Error('RECEIPT_INVALID');if(r.privacy.status!=='accepted')throw Error('PRIVACY_REQUIRED');
  return r;
}
function validReceipt(r,id){return !!r&&r.id===id&&r.version===PRIVACY_VERSION&&r.minAge===PRIVACY_MIN_AGE&&typeof r.username==='string'&&r.username.trim()===r.username&&Array.from(r.username).length>=1&&Array.from(r.username).length<=20&&numberOK(r.number)&&Number.isFinite(r.at)&&r.at>0&&((r.status==='accepted'&&r.withdrawnAt===null)||(r.status==='withdrawn'&&Number.isFinite(r.withdrawnAt)&&r.withdrawnAt>=r.at));}
async function signedPrivacy(action){
  const {key,publicKey,accountId}=await identity(),nonce=await challenge();
  const data=new TextEncoder().encode('frontvex-privacy-v1\n'+nonce+'\n'+action+'\n'+PRIVACY_VERSION+'\n'+publicKey);
  const signature=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,data));
  const rawId='FVX-'+hex(await crypto.subtle.digest('SHA-256',Uint8Array.from(publicKey.match(/../g),x=>parseInt(x,16))));
  const id=accountId||rawId;
  const r=await post('/v1/privacy',{nonce,publicKey,signature,action,version:PRIVACY_VERSION});
  const fingerprint='FVX-'+hex(await crypto.subtle.digest('SHA-256',Uint8Array.from(publicKey.match(/../g),x=>parseInt(x,16))));
  if(action==='status'&&accountId&&r.id===fingerprint&&r.id!==accountId&&r.privacy===null){
    const old=(await chrome.storage.local.get(ID_KEY))[ID_KEY];
    if(old?.publicKey===publicKey){const {accountId:_,...rest}=old;await chrome.storage.local.set({[ID_KEY]:rest});identityTask=null;}
    return {...r,id:accountId}; // lets the local registry recovery clear the removed profile
  }
  if(action==='status'&&accountId&&accountId!==rawId&&r.id===rawId&&r.privacy===null){const old=(await chrome.storage.local.get(ID_KEY))[ID_KEY];if(old?.publicKey===publicKey){const next={...old};delete next.accountId;await chrome.storage.local.set({[ID_KEY]:next});identityTask=null;return {...r,id:accountId};}}
  if(r.id!==id||r.privacy!==null&&!validReceipt(r.privacy,id)||action==='withdraw'&&r.privacy?.status==='accepted')throw Error('BAD_SERVER_RESPONSE');
  return r;
}
async function reserve(number,manual,tabId,username,returnUrl,privacyAction){
  if(await fvxRecovery.pending())throw Error('VERIFICATION_PENDING');
  const old=await pending();
  if(old&&old.expires>Date.now()&&!old.result){if(manual&&old.returnUrl&&old.ownerTab===tabId&&old.number===number&&old.username===username)return {ok:false,code:'VERIFICATION_PENDING',nonce:old.nonce};return {ok:false,code:'VERIFICATION_PENDING'};}
  if(old&&old.result&&old.returnUrl&&old.expires>Date.now())return {ok:false,code:'VERIFICATION_PENDING'};
  try{return await signedReserve(number,await challenge(),undefined,privacyAction,username);}
  catch(e){if(e.message!=='TURNSTILE_REQUIRED'||!manual)throw e;}
  const nonce=await challenge(),expires=Date.now()+115000;
  // Bind embedded verification to the original game tab and nonce.
  await savePending({nonce,number,username,ownerTab:tabId,authTab:tabId,returnUrl,expires,embedded:true,privacyAction});
  return {ok:false,code:'VERIFICATION_PENDING',nonce};
}
async function submitProof(msg,sender,url){
  const tabId=sender.tab.id;
  const p=await pending();
  if(!p||p.authTab!==tabId||p.nonce!==msg.nonce||!p.embedded||p.authFrame!==sender.frameId||p.authDocument!==sender.documentId||url.pathname!=='/register'||url.searchParams.get('nonce')!==p.nonce)return {ok:false,code:'VERIFICATION_EXPIRED'};
  if(p.result)return {ok:!!p.result.ok,code:p.result.code||'REGISTERED',returnUrl:p.returnUrl};
  if(p.expires<=Date.now())return {ok:false,code:'VERIFICATION_EXPIRED',returnUrl:p.returnUrl};
  if(typeof msg.token!=='string'||!msg.token||msg.token.length>2048)return {ok:false,code:'TURNSTILE_REQUIRED'};
  let result;try{result=await signedReserve(p.number,p.nonce,msg.token,p.privacyAction,p.username);}catch(e){result=failure(e);}
  await savePending({...p,result,expires:Date.now()+900000});
  return {ok:!!result.ok,code:result.code||'REGISTERED',returnUrl:p.returnUrl};
}
async function poll(msg,tabId){
  const p=await pending();
  if(!p||p.ownerTab!==tabId||p.nonce!==msg.nonce)return {ok:false,code:'VERIFICATION_EXPIRED'};
  if(p.expires<=Date.now())return {ok:false,code:requestTask?'BUSY':'VERIFICATION_EXPIRED'};
  if(!p.result)return {ok:false,code:'VERIFICATION_PENDING',ready:!!p.authDocument};
  // Keep the result briefly so a lost runtime response can be retried.
  return {...p.result,complete:true};
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(sender.id!==chrome.runtime.id)return;
  // Recovery and backup handlers enforce the original extension-page and origin boundaries.
  if(fvxRecovery.handle(msg,sender,reply))return true;
  if(fvxBackup.handle(msg,sender,reply))return true;
  if(!Number.isInteger(sender.tab?.id))return;
  let url;try{url=new URL(sender.url);}catch{return;}
  const game=sender.frameId===0&&['https://nfsu2.xyz','https://www.nfsu2.xyz'].includes(url.origin);
  if(game&&msg?.type==='frontvex-news-v1'){fvxNewsBG.handle(msg).then(reply,()=>reply({ok:false}));return true;}
  if(game&&msg?.type==='frontvex-registry-diagnostic-v1'){(async()=>{const result={ok:false,challenge:'NOT_CHECKED',privacy:'NOT_CHECKED'};try{await challenge();result.challenge='OK';}catch(e){result.challenge=failure(e).code;}try{await post('/v1/privacy',{});result.privacy='UNEXPECTED_RESPONSE';}catch(e){result.privacy=failure(e).code;}result.ok=result.challenge==='OK';return result;})().then(reply,()=>reply({ok:false}));return true;}
  if(game&&msg?.type==='frontvex-character-assets-v1'){fvxCharacterAssets.handle(msg).then(reply,e=>reply({ok:false,error:String(e?.message||'Storage error').slice(0,160)}));return true;}
  if(game&&msg?.type==='frontvex-resources-cache-v1'){fvxResources.snapshot().then(reply,()=>reply({ok:false}));return true;}
  if(game&&msg?.type==='frontvex-resources-sync-v1'){fvxResources.synchronize(msg.manual===true).then(reply,()=>reply({ok:false}));return true;}
  if(game&&msg?.type==='frontvex-update-check-v1'){fvxUpdate.check(msg.manual===true).then(reply,()=>reply({ok:false,installed:chrome.runtime.getManifest().version}));return true;}
  if(game&&msg?.type==='frontvex-update-open-v1'){fvxUpdate.open(msg.which).then(reply,()=>reply({ok:false}));return true;}
  const auth=sender.frameId>0&&typeof sender.documentId==='string'&&url.origin===AUTH&&url.pathname==='/register';
  if(auth&&msg?.type==='frontvex-auth-ready-v4'){
    if(requestTask){reply({ok:false,code:'BUSY'});return;}
    requestTask=(async()=>{const p=await pending();if(!p||!p.embedded||p.ownerTab!==sender.tab.id||p.nonce!==msg.nonce||url.searchParams.get('nonce')!==p.nonce||p.expires<=Date.now()||p.result)return {ok:false,code:'VERIFICATION_EXPIRED'};
      if(p.authFrame!=null&&p.authFrame!==sender.frameId)return {ok:false,code:'VERIFICATION_EXPIRED'};
      await savePending({...p,authFrame:sender.frameId,authDocument:sender.documentId});return {ok:true};})().then(reply,e=>reply(failure(e))).finally(()=>{requestTask=null;});return true;
  }
  if(game&&msg?.type==='frontvex-registry-cancel-v4'){
    if(requestTask){reply({ok:false,code:'BUSY'});return;}
    requestTask=(async()=>{const p=await pending();if(!p||p.ownerTab!==sender.tab.id||p.nonce!==msg.nonce)return {ok:false,code:'VERIFICATION_EXPIRED'};if(p.result)return {ok:true,completed:true};await chrome.storage.session.remove(PENDING);return {ok:true,cancelled:true};})().then(reply,e=>reply(failure(e))).finally(()=>{requestTask=null;});return true;
  }
  if(game&&msg?.type==='frontvex-registry-resume-v3'){
    (async()=>{const p=await pending();if(!p||!p.returnUrl||p.ownerTab!==sender.tab.id)return {ok:false,code:'NO_PENDING'};
      if(!p.result||p.expires<=Date.now()) {if(requestTask)return {ok:false,code:'BUSY'};await chrome.storage.session.remove(PENDING);return {ok:false,code:'VERIFICATION_EXPIRED'};}
      return {ok:true,nonce:p.nonce,username:p.username,number:p.number,result:p.result};})().then(reply,e=>reply(failure(e)));return true;
  }
  if(game&&msg?.type==='frontvex-registry-consumed-v3'){
    (async()=>{const p=await pending();if(p&&p.ownerTab===sender.tab.id&&p.nonce===msg.nonce&&p.result)await chrome.storage.session.remove(PENDING);return {ok:true};})().then(reply,e=>reply(failure(e)));return true;
  }
  if(game&&msg?.type==='frontvex-registry-poll-v2'){
    if(!nonceOK(msg.nonce)){reply({ok:false,code:'VERIFICATION_EXPIRED'});return;}
    poll(msg,sender.tab.id).then(reply,e=>reply(failure(e)));return true;
  }
  if(game&&msg?.type==='frontvex-communication-sign-v1'){
    if(!nonceOK(msg.nonce)||!numberOK(msg.number)){reply({ok:false});return;}
    (async()=>{const {key,publicKey}=await identity();const data=new TextEncoder().encode('frontvex-communication-v1\n'+msg.nonce+'\n'+msg.number+'\n'+publicKey);return {ok:true,publicKey,signature:hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,data))};})().then(reply,()=>reply({ok:false}));return true;
  }
  if(game&&msg?.type==='frontvex-privacy-v1'){
    if(!['status','withdraw'].includes(msg.action)){reply({ok:false,code:'BAD_REQUEST'});return;}
    if(requestTask||fvxRecovery.busy()){reply({ok:false,code:'BUSY'});return;}
    requestTask=signedPrivacy(msg.action).then(reply,e=>reply(failure(e))).finally(()=>{requestTask=null;});return true;
  }
  const start=game&&msg?.type==='frontvex-reserve-v1',proof=auth&&msg?.type==='frontvex-auth-proof-v2';
  if(!start&&!proof)return;
  if(start&&(!['accept','status'].includes(msg.privacyAction)||!numberOK(msg.number)||typeof msg.username!=='string'||!msg.username.trim()||Array.from(msg.username).length>20||msg.username!==msg.username.trim()||/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(msg.username))){reply({ok:false,code:'BAD_NUMBER'});return;}
  if(requestTask||fvxRecovery.busy()){reply({ok:false,code:'BUSY'});return;}
  requestTask=(start?reserve(msg.number,msg.manual===true,sender.tab.id,msg.username,url.href,msg.privacyAction):submitProof(msg,sender,url)).then(reply,e=>reply(failure(e))).finally(()=>{requestTask=null;});return true;
});
