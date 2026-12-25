/* Account recovery. Secrets are accepted only from the extension-origin account page. */
const fvxRecovery=(()=>{
 const KEY='frontvexRecoveryPendingV1',PROFILE='nfsu2FrontvexContactsV1';
 const secretOK=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
 const idOK=s=>typeof s==='string'&&/^FVX-[a-f0-9]{64}$/.test(s);
 let task=null;
 const read=async()=>{const p=(await chrome.storage.session.get(KEY))[KEY];if(p&&p.expires<=Date.now()){await chrome.storage.session.remove(KEY);return null;}return p;};
 const save=p=>chrome.storage.session.set({[KEY]:p});
 const clear=()=>chrome.storage.session.remove(KEY);
 const safe=e=>({ok:false,code:/^[A-Z_0-9]{1,60}$/.test(e?.message||'')?e.message:'SERVER_UNAVAILABLE'});
 async function digest(secret){return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('frontvex-recovery-secret-v1:'+secret)));}
 async function signed(action,nonce,secret,nextDigest,token){
   const {key,publicKey}=await identity();
   const bytes=new TextEncoder().encode(['frontvex-recovery-v1',nonce,action,publicKey,secret||'',nextDigest||''].join('\n'));
   const signature=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,bytes));
   const r=await post('/v1/recovery',{action,nonce,publicKey,signature,reservationExpiryVersion:2,...(secret?{secret}:{}),...(nextDigest?{nextDigest}:{}),...(token?{turnstileToken:token}:{})});
   if(!idOK(r.id)||!numberOK(r.number)||!Number.isFinite(r.lastActive)||r.permanent!==true&&!validReservationExpiry(r.lastActive,r.expiresAt)||r.permanent===true&&r.expiresAt!==null||!validReceipt(r.privacy,r.id)||r.privacy.status!=='accepted'||typeof r.enrolled!=='boolean')throw Error('BAD_SERVER_RESPONSE');
   return r;
 }
 async function persist(r,restore){
   const old=(await chrome.storage.local.get([ID_KEY,PROFILE]));
   const identityRecord=old[ID_KEY];if(!identityRecord?.publicKey||!identityRecord.privateKey)throw Error('LOCAL_SAVE_FAILED');
   const existing=old[PROFILE];
   if(restore&&existing?.profile?.registry?.id&&existing.profile.registry.id!==r.id)throw Error('LOCAL_ACCOUNT_IN_USE');
   const writes={[ID_KEY]:{...identityRecord,accountId:r.id}};
   if(restore){const same=existing?.profile?.registry?.id===r.id,base=same?existing:{};const profile=base.profile||{};writes[PROFILE]={...base,version:1,profile:{...profile,id:profile.id||'FVX-'+hex(crypto.getRandomValues(new Uint8Array(16))),username:r.privacy.username,number:r.number,registryEnabled:true,registry:{id:r.id,number:r.number,lastActive:r.lastActive,expiresAt:r.expiresAt,permanent:r.permanent===true,firstVerifiedAt:r.privacy.at},privacy:{version:r.privacy.version,minAge:r.privacy.minAge,at:r.privacy.at,receipt:r.privacy}},registrationReset:false,communicationEnabled:true};}
   await chrome.storage.local.set(writes);identityTask=null;
 }
 function publicResult(r){return {ok:true,id:r.id,number:r.number,username:r.privacy.username,enrolled:r.enrolled,permanent:r.permanent===true,expiresAt:r.expiresAt};}
 async function pageStatus(restore=false){const r=await signed('status',await challenge());await persist(r,restore);return publicResult(r);}
 async function start(msg,sender){
   if(!secretOK(msg.secret)||!secretOK(msg.nextSecret)||msg.secret===msg.nextSecret||msg.confirm!==true)return {ok:false,code:'BAD_REQUEST'};
   const old=await read();if(old&&old.expires>Date.now()&&!old.result)return {ok:false,code:'VERIFICATION_PENDING'};
   const profile=(await chrome.storage.local.get(PROFILE))[PROFILE]?.profile;
   if(profile?.registry?.id)return {ok:false,code:'LOCAL_ACCOUNT_IN_USE'};
   const registration=await pending();if(registration&&registration.expires>Date.now()&&!registration.result)return {ok:false,code:'VERIFICATION_PENDING'};
   const nonce=await challenge(),nextDigest=await digest(msg.nextSecret);
   const state={nonce,ownerTab:sender.tab.id,secret:msg.secret,nextDigest,expires:Date.now()+115000};
   // The new plaintext key is never stored. The old key is retained only in
   // extension session storage until the official proof completes or is cancelled.
   await save(state);
   try{const t=await chrome.tabs.create({url:AUTH+'/register?nonce='+nonce,active:true});await save({...state,authTab:t.id});return {ok:true,pending:true};}catch(e){await clear();throw e;}
 }
 async function ready(msg,sender,url){const p=await read();if(!p||p.nonce!==msg.nonce||url.searchParams.get('nonce')!==p.nonce||p.expires<=Date.now()||p.result)return {ok:false,code:'VERIFICATION_EXPIRED'};if(p.authTab===undefined)return {ok:false,code:'BUSY'};if(p.authTab!==sender.tab.id||typeof sender.documentId!=='string')return {ok:false,code:'VERIFICATION_EXPIRED'};await save({...p,documentId:sender.documentId});return {ok:true};}
 async function proof(msg,sender,url){
   const p=await read();if(!p||p.nonce!==msg.nonce||p.authTab!==sender.tab.id||p.documentId!==sender.documentId||url.searchParams.get('nonce')!==p.nonce||p.expires<=Date.now())return {ok:false,code:'VERIFICATION_EXPIRED'};
   if(p.result)return p.result;if(typeof msg.token!=='string'||!msg.token||msg.token.length>2048)return {ok:false,code:'TURNSTILE_REQUIRED'};
   let result;try{const r=await signed('recover',p.nonce,p.secret,p.nextDigest,msg.token);if(r.recovered!==true)throw Error('BAD_SERVER_RESPONSE');await persist(r,true);result={...publicResult(r),recovered:true};}catch(e){result=safe(e);}
   // Drop credentials regardless of the outcome; a lost response can be checked
   // through a new signed status request from the recovered device.
   await save({nonce:p.nonce,ownerTab:p.ownerTab,authTab:p.authTab,documentId:p.documentId,expires:Date.now()+900000,result});
   if(result.ok){try{await chrome.tabs.update(p.ownerTab,{active:true});}catch{}}
   return result;
 }
 function handle(msg,sender,reply){
   if(!msg||typeof msg.type!=='string'||!msg.type.startsWith('frontvex-recovery-'))return false;
   let url;try{url=new URL(sender.url);}catch{return false;}
   const game=sender.frameId===0&&['https://nfsu2.xyz','https://www.nfsu2.xyz'].includes(url.origin);
   const page=sender.frameId===0&&sender.url===chrome.runtime.getURL('account-recovery.html')&&Number.isInteger(sender.tab?.id);
   const auth=sender.frameId===0&&url.origin===AUTH&&url.pathname==='/register'&&Number.isInteger(sender.tab?.id);
   if(game&&msg.type==='frontvex-recovery-open'){chrome.tabs.create({url:chrome.runtime.getURL('account-recovery.html')}).then(()=>reply({ok:true}),()=>reply({ok:false}));return true;}
   if(!page&&!auth)return false;
   if(page&&msg.type==='frontvex-recovery-poll'){(async()=>{const p=await read();if(!p||p.ownerTab!==sender.tab.id)return {ok:false,code:'NO_PENDING'};if(p.expires<=Date.now()){if(!task)await clear();return {ok:false,code:task?'BUSY':'VERIFICATION_EXPIRED'};}if(p.result)return p.result;return {ok:true,pending:true};})().then(reply,e=>reply(safe(e)));return true;}
   if(task||requestTask){reply({ok:false,code:'BUSY'});return true;}
   let action;
   if(page&&msg.type==='frontvex-recovery-status')action=()=>pageStatus(msg.restore===true);
   else if(page&&msg.type==='frontvex-recovery-enroll')action=async()=>{if(!secretOK(msg.nextSecret)||msg.confirm!==true)return {ok:false,code:'BAD_REQUEST'};const r=await signed('enroll',await challenge(),null,await digest(msg.nextSecret));await persist(r,false);return publicResult(r);};
   else if(page&&msg.type==='frontvex-recovery-start')action=()=>start(msg,sender);
   else if(page&&msg.type==='frontvex-recovery-cancel')action=async()=>{const p=await read();if(p?.ownerTab!==sender.tab.id)return {ok:false,code:'NO_PENDING'};if(p.result)return p.result;await clear();return {ok:true,cancelled:true};};
   else if(auth&&msg.type==='frontvex-recovery-auth-ready')action=()=>ready(msg,sender,url);
   else if(auth&&msg.type==='frontvex-recovery-auth-proof')action=()=>proof(msg,sender,url);
   else return false;
   task=Promise.resolve().then(action).then(reply,e=>reply(safe(e))).finally(()=>{task=null;});return true;
 }
 chrome.tabs.onRemoved?.addListener(tabId=>{(async()=>{const p=await read();if(!p||p.result||p.ownerTab!==tabId&&p.authTab!==tabId)return;if(task)await task.catch(()=>{});const latest=await read();if(latest?.nonce===p.nonce&&!latest.result)await clear();})().catch(()=>{});});
 chrome.tabs.onRemoved?.addListener(async tabId=>{if(task)return;const p=await read();if(p&&!p.result&&(p.ownerTab===tabId||p.authTab===tabId))await clear();});
 return {handle,busy:()=>!!task,pending:async()=>{const p=await read();return !!(p&&!p.result);}};
})();
