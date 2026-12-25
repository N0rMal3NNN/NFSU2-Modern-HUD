/* Frontvex Contacts — number registry + private P2P communication beta. */
(() => {
  'use strict';
  const netId=x=>typeof x==='string'&&/^FVX-[a-f0-9]{64}$/.test(x),packetId=x=>typeof x==='string'&&/^FVX-[a-f0-9]{32}$/.test(x);
  const DAY=86400000, KEY='nfsu2FrontvexContactsV1', POLICY=Object.freeze({messageCooldown:2000,messageWindow:60000,messageLimit:15,messageLength:250,requestCooldown:30000,locationCooldown:10000,statusInterval:60000,reconnect:[5000,10000,20000,40000,60000]});
  // Rules & Privacy notice: must be accepted before a number is registered or online communication is used.
  const PRIVACY_VERSION="2026-11-30.3",PRIVACY_MIN_AGE=16,PRIVACY_CONTACT="contact@frontvex.com",PRIVACY_CONTACT_LINE="Privacy requests: ";
  const LEGAL_DOCUMENTS=Object.freeze([["Terms of Service", [["Service and eligibility", ["FRONTVEX is a free, independent community gaming companion operated by the project owner. It is not an official product of Electronic Arts or NFSU2.xyz and does not claim their endorsement. Online services require a self-declaration of age 16 or older. Third-party games and services have their own terms."]], ["Availability and changes", ["The experimental service is provided AS IS and AS AVAILABLE. Features, limits and availability may change; maintenance, suspension or discontinuation may occur. There is no promise of uninterrupted operation or permanent availability of a virtual number. Where reasonably possible, material changes will be communicated before they take effect. Offline HUD functions remain available when online access is locked."]], ["Your account and responsibilities", ["Use fictional identifiers, keep device and recovery keys private, and respect the Community Rules. A FRONTVEX number is a revocable reservation, not property, a telephone service or a guarantee of permanent access. You remain responsible for the content you send."]], ["Restrictions and support", ["The project owner may restrict, suspend or terminate online access for rule violations, abuse, security risks or service discontinuation, subject to applicable law. Contact contact@frontvex.com to request a review or report an error."]], ["Liability and legal rights", ["To the extent permitted by applicable law, FRONTVEX is not liable for damages resulting from circumstances beyond its reasonable control. Nothing in these terms excludes liability or rights that cannot lawfully be excluded or limited. Back up important local settings and recovery keys independently."]], ["Acceptance and optional features", ["The current Terms of Service and Community Rules must be accepted and the Privacy Policy acknowledged before online services are unlocked. Optional position sharing and cloud backup are separate choices; neither is required for basic communication. Declining new terms disconnects online services without disabling the game or offline HUD."]]]], ["Privacy Policy", [["1 · Pseudonymous registration", ["Reserving a Frontvex Number is voluntary and pseudonymous. It does not ask you for a name, e-mail address, password, real phone number or real-world location. Your number is a custom in-game identifier that you choose (3–15 digits); it is not a real telephone number.", "You must be at least 16 years old to register a number or use online communication.", "Frontvex is an unofficial community project and is not affiliated with NFSU2.xyz."]], ["2 · What the Registry stores", ["The Registry stores the technical data needed to provide online account services:", "• your Frontvex Number;", "• your FVX ID and public key (a cryptographic identity created on your device; the private key never leaves it);", "• Last Active, the time of your last successful renewal (used for the 15-day expiry);", "• restriction status, duration and administrator action, only if a number has been restricted for abuse;", "• a cryptographically derived daily identifier of your IP address (not the address itself), used only to limit abuse;", "• your Rules & Privacy acceptance record: FVX ID, your chosen username and Frontvex Number at acceptance, policy version, server time, declaration of age 16+, and withdrawal time if applicable. Your username is self-reported, not verified. Later profile changes do not alter the acceptance snapshot. This records your declaration, not verified age."]], ["3 · What the Registry does not store", ["The Registry does not request your real name, email address, password or real phone number. It does not keep original IP addresses, private messages, private keys or raw geographic location in its account database. Optional Cloud Backup stores only the listed settings and aggregate driving statistics."]], ["4 · IP address and security checks", ["Your IP address is processed for security checks, but our Registry database stores only a cryptographically derived daily identifier of it, used to limit abuse. In practice, Frontvex registration is pseudonymous and does not ask you to enter personal information.", "This applies to our Registry database, not to possible system logs of Cloudflare itself. Cloudflare provides our hosting and security services under its own privacy terms. A Cloudflare Turnstile security check may be shown during registration or account recovery."]], ["5 · What stays on your device", ["Your current username, private key, friends, messages, requests, GPS pins and game statistics are stored locally in your browser; supported settings and aggregate statistics may also be uploaded if you opt into Cloud Backup. The username at acceptance is also stored in the Registry acceptance record. Frontvex keeps no cloud copy of your messages."]], ["6 · Online communication (optional, off by default)", ["If you turn it on, the extension connects to signal.frontvex.com, which helps players find each other and shows who is online. Messages, friend requests, GPS pins and race data are sent directly between players (WebRTC). Friend-removal synchronization and optional administrative map sharing use the signaling server as described below.", "A direct connection reveals your IP address to the other player, and Google STUN servers (stun.l.google.com) are used to discover your public address. Other players keep their own copies of what you send; Frontvex cannot delete them."]], ["7 · Purpose and retention", ["Purpose: providing the number registry, verifying your identity, optional account recovery and backup, monitoring service operation, preventing abuse and enforcing these rules. Processing needed to provide the requested online account services is based on performance of the service agreement where applicable. Security and abuse prevention rely on legitimate interests where applicable, subject to the rights of users. Optional in-game position sharing and optional cloud backup require separate opt-in choices. Legal obligations may require limited processing or disclosure.", "Standard number reservations expire after 15 days without renewal. The abuse-limiting identifier is kept only as long as needed for that purpose.", "Acceptance records are kept while your reservation exists. After removal of the reservation, accepted records are deleted during scheduled cleanup; withdrawn records may be kept for up to 90 days from withdrawal. You can request access or deletion via the contact address."]], ["9 · Your rights and contact", ["The independent FRONTVEX project owner operates the service and is responsible for its data processing. Contact: contact@frontvex.com. You may also contact the competent data protection authority, including the Personal Data Protection Agency in North Macedonia.", "Where data protection law applies (for example the EU/EEA GDPR), you may ask for access to, correction or deletion of your Registry data, object to its processing, or complain to your local data protection authority.", "The Registry does not request your real name or e-mail, so please include your Frontvex Number or FVX ID (shown in My Profile) in your request.", "@@CONTACT@@", "You can withdraw at any time in Contacts → Settings → Rules & Privacy. Online communication and renewals stop on this device immediately. The withdrawal is sent to our server; if offline it remains pending until the server confirms it. A previously established peer-to-peer connection on another device may not be immediately affected.", "If you accept before registering, the record is pending locally until successful number registration. The downloadable receipt is based on the server record and is not a legal certification of age or identity."]], ["10 · Changes", ["If these rules change materially, you will be asked to accept the new version before continuing. Version 2026-11-30.3."]], ["11 · Optional Account Recovery", ["Recovery is optional for eligible ordinary accounts. A recovery secret is generated on your device. The server keeps a cryptographic digest, not the original secret. Recovery uses the secret and a security check to replace the account device public key and revoke previous device access. The replacement secret must be stored privately outside the extension. Recovery does not restore settings, contacts or messages. Recovery records are removed on account removal, release, withdrawal or expiry; revoked key identifiers may remain while required to enforce account restrictions."]], ["12 · Optional Cloud Backup", ["Cloud Backup requires a valid account and separate opt-in before uploading. One snapshot per account stores supported HUD settings, HUD profiles, selected car and car-style links, odometers, aggregate driving statistics and selected performance HUD preferences. It excludes messages, friends, registration credentials, private and recovery keys, raw GPS/track traces and cached assets.", "Transmission uses HTTPS. Backups are not end-to-end encrypted and are stored in the hosting database, linked to your FVX ID, with size, revision and update time. Server-side limits protect the service. Save replaces the previous cloud snapshot. You may delete it, or keep an independent local JSON backup without uploading.", "Account removal or release, confirmed withdrawal, or account expiry removes the cloud snapshot from the active database (scheduled cleanup may be needed). Infrastructure recovery copies may persist temporarily. A ban or suspension blocks cloud access without automatically deleting the snapshot."]], ["13 · Service monitoring and resources", ["The service records successful registration, recovery, backup and administrator actions with time, action, relevant FVX ID and actor. Identified audit logs are retained for up to 30 days plus scheduled cleanup. Removing a client deletes its identified audit entries. Aggregated daily Registry request counts by endpoint and outcome are retained for 30 UTC days; no request bodies, messages or secrets are stored in those counters.", "Public resource synchronization retrieves approved images, audio and license files through our Cloudflare service and caches verified bytes in browser storage. Bundled assets remain available if the service is unavailable. Resource requests and infrastructure security may involve IP processing by the provider. No remote executable extension code is downloaded.", "Cloudflare provides hosting, storage and security. For support or privacy requests, contact contact@frontvex.com. Support correspondence includes the email address and content you choose to send."]], ["14 · Administrative monitoring and server protection", ["The authenticated signaling service sends and receives session and communication signals. To operate and protect the service and prevent abuse, the authorized project owner can view registered usernames, FVX numbers and identifiers, online status, active FRONTVEX communication sessions and technical traffic counts. These indicate FRONTVEX activity, not verified game-lobby membership.", "Keyed pseudonymous member-hour activity observations, sampled peak concurrent counts and aggregated registration counts are retained for up to 365 days. Authenticated packet counts by FVX ID are displayed for approximately 24 hours and cleaned up periodically; route/outcome counts are retained for approximately 30 days. Friend-removal delivery records contain sender and recipient FVX IDs, an event ID, optional relationship request ID and time, and expire after 15 days. These functions do not store message content or game-map coordinates. Administrative data is restricted by server-side authorization and is not published to ordinary extension users."]], ["15 · Optional in-game map position sharing", ["Separate optional consent, off until explicitly selected: the extension sends in-game coordinates, manually selected city and account-linked identity via the authenticated signaling service to the authorized project owner for in-game visibility and service protection. No real-world GPS location is collected by this feature. City and session/lobby membership are not verified.", "If you choose to enable sharing, the choice is saved locally for your account and this policy version. It resumes automatically when online with a valid Car Feed in a visible game tab. A sample is sent approximately every five seconds. During a reported pause the last valid position may be used for up to 60 seconds. No new coordinates are sent from a hidden tab; the previously shared marker may be displayed as Last known for up to 60 seconds from its last sample, or removed sooner on stop or disconnect. The feature does not intentionally store a movement history or coordinates in the server database.", "Position sharing is not required to register or use communication. You may turn it off in Contacts → Settings → Game-map position sharing at any time. Disabling communication, withdrawing acceptance or changing accounts stops sharing. The separate choice is stored locally, not part of the server acceptance receipt. Administrative access to these position messages is limited to the authorized project owner by the server. No guarantee of absolute security is made."]], ["16 · Personal information & data minimization", ["FRONTVEX does not require your real identity or personal telephone number. Use a fictional username and virtual FRONTVEX number. Do not submit real names, personal phone numbers, home addresses, financial information, government-issued identification numbers or other sensitive personal information.", "These instructions reduce unnecessary disclosure; pseudonymous identifiers and technical data may still constitute personal data. If you have already used real personal information, contact contact@frontvex.com for assistance with correction or deletion."]]]], ["Community Rules", [["8 · Rules", ["• Do not impersonate other people, send spam, harass others or send illegal or abusive content.", "• Do not try to bypass limits, overload or attack the service, or use another person’s identity.", "• Do not attempt unauthorized access, extract other users’ information, manipulate server signals, bypass security controls, deliberately overload the service or exploit vulnerabilities for abuse. Report suspected vulnerabilities privately to contact@frontvex.com.", "• Administrators may restrict, suspend or remove a number that breaks these rules or abuses the service.", "• A number is a reservation, not property; it can expire or be released. You are responsible for what you send. This community beta is provided “as is”, without a guarantee of availability."]], ["Responsible conduct", ["Do not use the service to disclose another person’s private information, impersonate another player, or evade a suspension. Report abuse privately; do not retaliate or publicly distribute other users’ information."]]]], ["Security Policy", [["17 · Security incidents & limitation of liability", ["FRONTVEX uses technical and organizational security measures intended to protect user information against unauthorized access, disclosure, alteration and misuse. No online service can guarantee absolute security or complete protection against cyberattacks, malicious third-party activity, software vulnerabilities or unforeseen security incidents.", "FRONTVEX is not liable for damages resulting from circumstances beyond its reasonable control, to the extent permitted by applicable law. Nothing in these rules excludes or limits liability or user rights that cannot lawfully be excluded or limited.", "If a security incident occurs, FRONTVEX will take appropriate steps to investigate, contain and mitigate it, and notify affected users and relevant authorities where legally required. Report suspected security vulnerabilities or incidents privately to contact@frontvex.com; do not access, copy or disclose other users’ information."]], ["Security reporting", ["Report suspected vulnerabilities privately to contact@frontvex.com with a minimal description and steps to reproduce using your own account or authorized test data. Do not access, retain or disclose other users’ information, disrupt services or test accounts without permission."]]]]]);
  const PRIVACY_TEXT=Object.freeze(LEGAL_DOCUMENTS.flatMap(([name,sections])=>sections.map(([title,lines])=>[name+" — "+title,lines])));
  const chars=(s,n)=>Array.from(String(s??'')).slice(0,n).join('');
  const number=s=>String(s??'').trim().replace(/^FVX-?/i,'');
  const validNumber=s=>/^\d{3,15}$/.test(s);
  const uid=()=>{const a=crypto.getRandomValues(new Uint8Array(16));return 'FVX-'+Array.from(a,b=>b.toString(16).padStart(2,'0')).join('');};
  const initial=()=>({version:1,profile:{id:uid(),username:'',number:'',registryEnabled:false,registry:null,privacy:null},limit:20,friends:[],incoming:[],outgoing:[],blocked:[],messages:[],outbox:[],responses:[],sentAt:[],lastRequest:0,communicationEnabled:false,received:[],reads:[],lastLocation:0,removals:[],formerFriends:[]});
  // Restore the communication schema on every read, including registry renewal
  // and storage updates from older tabs. Preserve the existing identity and queues.
  function normalize(d,previous=null){
    const defaults=initial();
    const old=previous?.version===1&&previous.profile?.id?previous:null;
    const incoming=d?.version===1&&d.profile?.id?d:null;
    const result={...defaults,...old,...incoming,profile:{...defaults.profile,...old?.profile,...incoming?.profile}};
    for(const k of ['friends','incoming','outgoing','blocked','messages','outbox','responses','sentAt','received','reads','removals','formerFriends']){
      if(!Array.isArray(result[k]))result[k]=Array.isArray(old?.[k])?old[k]:[];
    }
    return result;
  }
  function prune(d){if(d.limit==='unlimited')return;const counts=new Map();d.messages=d.messages.slice().reverse().filter(m=>{const n=counts.get(m.peer)||0;counts.set(m.peer,n+1);return n<d.limit;}).reverse();}
  // Conversation rows are derived from saved history, never the address book.
  function conversationRows(d){
    const history=new Map();
    for(const m of d.messages){const a=history.get(m.peer)||[];a.push(m);history.set(m.peer,a);}
    for(const m of d.outbox){const a=history.get(m.peer)||[];a.push({...m,direction:'out',pending:true});history.set(m.peer,a);}
    const people=new Map(d.formerFriends.map(r=>[r.id,r]));for(const r of d.friends)people.set(r.id,r);
    return [...people.values()].filter(r=>history.get(r.id)?.length).map(r=>{const h=history.get(r.id).sort((a,b)=>(b.at||0)-(a.at||0));return {r,last:h[0],unread:h.filter(m=>m.direction==='in'&&!m.readQueued).length};});
  }
  // Reading is local and immediate, including offline/former friends. Delivery of
  // read receipts is separately queued for current friends, in existing 20-ID batches.
  function markLocalRead(d,target){
    const friend=netId(target)&&d.friends.some(r=>r.id===target);
    for(const m of d.messages)if(m.peer===target&&m.direction==='in'&&!m.readQueued){m.readQueued=true;if(friend&&packetId(m.id))m.readPending=true;}
  }
  function flushReadReceipts(d,now){
    const friends=new Set(d.friends.map(r=>r.id));
    for(const m of d.messages)if(m.readPending&&(!friends.has(m.peer)||!packetId(m.id)))delete m.readPending;
    while(d.reads.length<200){
      const first=d.messages.find(m=>m.direction==='in'&&m.readPending&&friends.has(m.peer));if(!first)break;
      const batch=d.messages.filter(m=>m.peer===first.peer&&m.direction==='in'&&m.readPending).slice(0,20);
      d.reads.push({id:uid(),peer:first.peer,ids:batch.map(m=>m.id),at:now});for(const m of batch)delete m.readPending;
    }
  }
  // Read can arrive before the delivery ACK. Preserve it until the outbox is promoted.
  function applyPeerRead(d,peer,ids){
    for(const item of d.messages)if(item.peer===peer&&item.direction==='out'&&ids.includes(item.id))item.status='read';
    for(const item of d.outbox)if(item.peer===peer&&ids.includes(item.id))item.status='read';
  }
  function promoteDelivered(d,peer,id){
    const out=d.outbox.find(x=>x.id===id&&x.peer===peer);if(!out)return;
    d.outbox=d.outbox.filter(x=>x!==out);d.messages.push({...out,direction:'out',status:out.status==='read'?'read':'delivered'});prune(d);
  }
  function mount(root,storage,notifications,options={}){
    let state=null,loading=null,working=false,tab='profile',appMode='contacts',peer='',notice='',error=false,confirmAction=null,lastAttempt=0,registryOnline=false,gate=null;
    let requiredPolicyVersion=PRIVACY_VERSION,serverPolicyBlocked=false,policyPrompted='',policyAccepting=false;
    let shareDeclared=false,shareInhibit=false,registrationDraft=null,ageDeclared=false,rulesAccepted=false,rulesExpanded=false,registrationReset=false,registryCheckPending=false,lastRegistryCheck=0;
    const doc=root.ownerDocument;let concealId=()=>{};setInterval(()=>{if(doc.hidden||!options.isVisible?.())concealId();},200);doc.addEventListener('visibilitychange',()=>{if(doc.hidden)concealId();});
    const carFeedActive=()=>options.carFeedActive?.()===true;
    const adminPin=options.adminPin;
    let net=null,networkBusy=false,lastNetworkStatus='',lookupBusy=false,pumping=false,pumpTimer=0,pumpAgain=false;
    const foundNumbers=new Map();
    let manageMessages=false,deleteScope="conversation";const selectedMessages=new Set();
    const messageKey=m=>JSON.stringify([m.peer,m.id,m.direction]);
    function stopManaging(){manageMessages=false;selectedMessages.clear();}
    function schedulePump(){if(pumpTimer)return;pumpTimer=setTimeout(()=>{pumpTimer=0;void runPump();},150);}
    async function runPump(){if(pumping){pumpAgain=true;return;}pumping=true;try{await pump();}catch(e){console.warn('[Frontvex] Delivery queue:',e);showMessage('Delivery queue error · '+(e?.name||'Error')+' · '+String(e?.message||'Unknown error').slice(0,120),true);}finally{pumping=false;if(pumpAgain){pumpAgain=false;schedulePump();}}}
    const attempted=new Map(),lookupAttempts=new Map(),receiverRate=new Map();
    const validPin=p=>p&&["Bayview","Rockport","Palmont"].includes(p.city)&&Number.isInteger(p.cityN)&&p.cityN>0&&p.cityN<=1000000&&[p.x,p.y,p.z].every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1000000);
    const pinText=p=>"Shared GPS pin: "+p.city+" #"+p.cityN;
    function registryLabel(){if(working)return 'NUMBER REGISTRY · Checking…';if(registryOnline)return 'NUMBER REGISTERED · Verified';if(state?.profile?.registry)return 'NUMBER REGISTERED · Saved';return 'NUMBER REGISTRY · Not registered';}
    function refreshMessageTabBadge(){if(!state)return;const b=root.querySelector('[data-smart-section="messages"]');if(b){const count=state.messages.filter(m=>m.direction==='in'&&!m.readQueued).length;const label='Messages'+(count?' ('+count+')':'');if(b.textContent!==label)b.textContent=label;}for(const readButton of root.querySelectorAll('[data-fvx-mark-read]'))if(!state.messages.some(m=>m.peer===readButton.dataset.fvxMarkRead&&m.direction==='in'&&!m.readQueued))readButton.remove();}
    function redrawNetwork(){refreshMessageTabBadge();const banner=root.querySelector('.fc-banner');if(banner)banner.textContent=registryLabel();for(const diag of root.querySelectorAll('[data-fvx-pin-debug]'))diag.textContent=diag.dataset.fvxPinDebug==='share'?adminPin?.shareStatus():adminPin?.diagnostics();for(const diag of root.querySelectorAll('[data-fvx-diagnostic]'))diag.textContent=net?.diagnostic(diag.dataset.fvxDiagnostic)||'Waiting for connection';for(const status of root.querySelectorAll('.fc-net-status'))status.textContent='Communication: '+(net?.status()||'Offline');for(const item of root.querySelectorAll('[data-fvx-peer]')){item.textContent=net?.online(item.dataset.fvxPeer)?'Online':'Offline';}}
    function allowedRate(id,kind){const now=Date.now(),r=receiverRate.get(id)||{times:[],request:0};r.times=r.times.filter(t=>now-t<60000);if(kind==='gps'){if(now-(r.gps||0)<10000)return false;r.gps=now;}else if(kind==='message'){if(r.times.length>=15||now-(r.times.at(-1)||0)<2000)return false;r.times.push(now);}else if(kind==='request'){if(now-r.request<30000)return false;r.request=now;}if(receiverRate.size>=256&&!receiverRate.has(id))return false;receiverRate.set(id,r);return true;}
    function blocked(d,id,n){return d.blocked.some(x=>x.id===id||x.number===n);}
    function detachFriend(d,id){const f=d.friends.find(x=>x.id===id);if(f){d.formerFriends=d.formerFriends.filter(x=>x.id!==id);d.formerFriends.push({...f,brokenAt:Date.now()});}d.friends=d.friends.filter(x=>x.id!==id);d.incoming=d.incoming.filter(x=>x.id!==id);for(const k of ['outbox','responses','reads','outgoing'])d[k]=d[k].filter(x=>x.peer!==id);}
    const removalAttempts=new Map();
    async function removeFriend(friend){if(!state||!netId(friend.id))return;if(state.removals.length>=100){showMessage('Pending removal queue full. Connect first.',true);return;}const account=state.profile.registry?.id;if(!netId(account)){showMessage('Register your account first.',true);return;}const saved=await commit(d=>{detachFriend(d,friend.id);d.removals.push({id:uid(),peer:friend.id,relationship:packetId(friend.requestId)?friend.requestId:null,number:friend.number,at:Date.now(),account});},'Friend removed locally. Remote synchronization pending.');if(saved){net?.closePeer(friend.id);schedulePump();}}
    async function friendEvent(m){if(!state||working||!packetId(m.event))return;if(m.type==='friend_remove_result'){const entry=state.removals.find(x=>x.id===m.event&&x.account===state.profile.registry?.id);if(!entry)return;if(m.code==='OK'||m.code==='RECIPIENT_UNAVAILABLE'){await commit(d=>{d.removals=d.removals.filter(x=>x.id!==entry.id);},m.code==='OK'?'Friend removal synchronized with server.':'Friend removed locally; previous recipient no longer available.',true);removalAttempts.delete(entry.id);}else if(m.code==='UNFRIEND_LIMIT'){removalAttempts.set(entry.id,Date.now()+270000);}return;}if(m.type!=='friend_removed'||!netId(m.from)||!(m.relationship===null||packetId(m.relationship)))return;const f=state.friends.find(x=>x.id===m.from);const relation=f&&packetId(f.requestId)?f.requestId:null;if(!f||(m.relationship!==null&&relation!==null&&relation!==m.relationship)||(m.relationship===null&&relation!==null&&Number.isFinite(f.at)&&f.at>m.at)){net?.ackRemoval(m);return;}const saved=await commit(d=>detachFriend(d,m.from),'Connection Broken · Your connection with this player is no longer active.',true);if(saved){net?.closePeer(m.from);net?.ackRemoval(m);void notifications?.connectionBroken?.(f);}}
    function ack(id,packet){net?.transmit(id,{type:'ack',id:packet});}
    async function receive(id,n,m){
      if(!state||!state.communicationEnabled||!privacyReady()||!netId(id)||!validNumber(n)||!m||!packetId(m.id)||blocked(state,id,n))return;
      if(typeof m.type==='string'&&m.type.startsWith('perf-')){if(carFeedActive()&&state.communicationEnabled&&state.friends.some(x=>x.id===id))options.onPerformancePacket?.(id,n,m);return;}
      if(typeof m.type==='string'&&m.type.startsWith('race-')){if(carFeedActive()&&state.communicationEnabled&&state.friends.some(x=>x.id===id))options.onRacePacket?.(id,n,m);return;}
      if(working)return;
      if(m.type==='ack'){
        if(!state.outbox.some(x=>x.id===m.id&&x.peer===id)&&!state.outgoing.some(x=>x.id===m.id&&x.peer===id&&x.status!=='delivered')&&!state.responses.some(x=>x.id===m.id&&x.peer===id)&&!state.reads.some(x=>x.id===m.id&&x.peer===id))return;
        await commit(d=>{promoteDelivered(d,id,m.id);const r=d.outgoing.find(x=>x.id===m.id&&x.peer===id);if(r)r.status='delivered';d.responses=d.responses.filter(x=>!(x.id===m.id&&x.peer===id));d.reads=d.reads.filter(x=>!(x.id===m.id&&x.peer===id));},'Delivery acknowledged.',true);return;
      }
      if(!['request','response','message','gps','read'].includes(m.type))return;
      if(state.received.some(x=>x.id===m.id&&x.peer===id)){ack(id,m.id);return;}
      const now=Date.now();
      if(m.type==='message'&&(!state.friends.some(x=>x.id===id)||typeof m.text!=='string'||!m.text.trim()||Array.from(m.text).length>250||!allowedRate(id,'message')))return;
      if(m.type==='gps'&&(!state.friends.some(x=>x.id===id)||!validPin(m.pin)||!allowedRate(id,'gps')))return;
      if(m.type==='read'&&(!state.friends.some(x=>x.id===id)||!Array.isArray(m.ids)||m.ids.length<1||m.ids.length>20||!m.ids.every(packetId)))return;
      if(m.type==='request'&&(state.removals.some(x=>x.account===state.profile.registry?.id&&x.peer===id)||!allowedRate(id,'request')||state.incoming.some(x=>x.id===id)||state.friends.some(x=>x.id===id)||state.incoming.length>=100))return;
      if(m.type==='response'&&(!packetId(m.request)||typeof m.accept!=='boolean'||!state.outgoing.some(x=>x.id===m.request&&x.peer===id)))return;
      const name=typeof m.username==='string'?chars(m.username.trim(),20):'';
      const saved=await commit(d=>{
        if(m.type==='request')d.incoming.push({id,requestId:m.id,number:n,username:name,at:now});
        if(m.type==='response'){d.outgoing=d.outgoing.filter(x=>!(x.id===m.request&&x.peer===id));if(m.accept&&!d.friends.some(x=>x.id===id)){d.friends.push({id,number:n,username:name,requestId:m.request,at:now});d.formerFriends=d.formerFriends.filter(x=>x.id!==id);}}
        if(m.type==='message'||m.type==='gps'){d.messages.push({id:m.id,peer:id,direction:'in',text:m.type==='gps'?pinText(m.pin):m.text,at:now,...(m.type==='gps'?{pin:m.pin}:{})});prune(d);}
        if(m.type==='read')applyPeerRead(d,id,m.ids);
        d.received=[...d.received.filter(x=>now-x.at<30*DAY),{id:m.id,peer:id,at:now}].slice(-5000);
      },'',true);
      if(saved){ack(id,m.id);if(['request','message','gps'].includes(m.type))void notifications?.received?.(state);}
    }
    function pendingPeers(){return [...(state?.friends||[]).map(x=>x.id),...(state?.outgoing||[]).map(x=>x.peer),...(state?.responses||[]).map(x=>x.peer),...(state?.outbox||[]).map(x=>x.peer),...(state?.reads||[]).map(x=>x.peer)].filter(netId);}
    async function pump(){
      if(!state||working)return;
      state=normalize(state);
      const now=Date.now();
      const viewed=tab==='messages'&&!manageMessages&&!confirmAction&&peer&&options.isVisible?.()&&!doc.hidden?peer:'';
      if(viewed&&state.messages.some(m=>m.peer===viewed&&m.direction==='in'&&!m.readQueued)||state.reads.length<200&&state.messages.some(m=>m.readPending)){
        await commit(d=>{if(viewed)markLocalRead(d,viewed);flushReadReceipts(d,now);},'',true);refreshMessageTabBadge();return;
      }
      if(!net||!state.communicationEnabled||!privacyReady())return;
      net.tick(pendingPeers());if(!net.ready()||working||networkBusy)return;
      if(removalAttempts.size>200)for(const [id,t] of removalAttempts)if(now-t>DAY)removalAttempts.delete(id);
      if(net.removalSupported?.()){const x=state.removals.find(x=>x.account===state.profile.registry?.id&&now-(removalAttempts.get(x.id)||0)>=30000);if(x){removalAttempts.set(x.id,now);net.removeFriend(x);}}
      if(attempted.size>2000)for(const [k,v] of attempted)if(now-v>600000)attempted.delete(k);if(lookupAttempts.size>200)for(const [k,v] of lookupAttempts)if(now-v>600000)lookupAttempts.delete(k);
      // Resolve the number only once; never redirect queued requests after a number changes owner.
      const unresolved=state.outgoing.find(x=>!netId(x.peer)&&now-(lookupAttempts.get(x.id)||0)>=60000);
      if(unresolved){lookupAttempts.set(unresolved.id,now);networkBusy=true;try{const found=await net.lookup(unresolved.number);if(found&&state.outgoing.some(x=>x.id===unresolved.id)&&!working){await commit(d=>{const x=d.outgoing.find(x=>x.id===unresolved.id);if(x)x.peer=found.id;lookupAttempts.delete(unresolved.id);},'',true);net.refresh();}}finally{networkBusy=false;}schedulePump();return;}
      const batch=[...state.reads.filter(x=>netId(x.peer)).map(x=>({...x,type:'read'})),...state.responses.filter(x=>netId(x.peer)).map(x=>({...x,type:'response'})),...state.outgoing.filter(x=>netId(x.peer)&&x.status!=='delivered').map(x=>({...x,type:'request'})),...state.outbox.filter(x=>netId(x.peer)).map(x=>({...x,type:x.pin?'gps':'message'}))];
      for(const x of batch){if(blocked(state,x.peer,x.number))continue;const prior=attempted.get(x.id)||0;if(now-prior<6000)continue;const f=state.friends.find(r=>r.id===x.peer);net.ensure(x.peer,x.number||f?.number||'');if(net.transmit(x.peer,{type:x.type,id:x.id,username:state.profile.username,...(x.type==='message'?{text:x.text}:x.type==='response'?{request:x.request,accept:x.accept}:x.type==='gps'?{pin:x.pin}:x.type==='read'?{ids:x.ids}:{})})){attempted.set(x.id,now);break;}}
    }
    net=globalThis.__frontvexCommunication?.create({profile:()=>state?.profile,feedActive:carFeedActive,splitCommunicationTest:options.splitCommunicationTest===true,onPacket:receive,onFriendEvent:friendEvent,onAdminPin:m=>adminPin?.packet(m),onFriendOnline:id=>{const friend=state?.friends.find(x=>x.id===id);if(state?.communicationEnabled&&friend&&!blocked(state,id,friend.number))void notifications?.friendOnline?.(friend,()=>!!state?.communicationEnabled&&!!state?.friends.some(x=>x.id===id&&!blocked(state,id,x.number))&&!!net?.online(id));},onUpdate:()=>{syncShare();adminPin?.pulse();redrawNetwork();schedulePump();},onPolicyRequired:requirePolicy,onRegistryRejected:()=>{registryOnline=false;registryCheckPending=true;void checkRegistryAfterDisconnect();}});

    adminPin?.bind(net,()=>{if(state&&options.isVisible?.()&&(tab==='settings'||tab==='admin'))render();});
    const el=(tag,txt,cls)=>{const e=doc.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
    const add=(p,...c)=>{p.append(...c);return p;};
    const button=(text,fn,cls='')=>{const b=el('button',text,'fc-btn '+cls);b.type='button';b.disabled=working;b.addEventListener('click',fn);return b;};
    const note=(p,t)=>{const n=el('p',t,'fc-note');p.append(n);if(/^(Private communication BETA\.|Direct WebRTC|Cloud storage:|Requests are limited|Messages are limited)/.test(t))options.compactHelp?.(n,p.querySelector('h3')?.textContent||'Contacts');};
    const card=(p,title)=>{const b=el('div',null,'fc-card');if(title)b.append(el('h3',title));p.append(b);return b;};
    const label=(p,t,input)=>{const l=el('label',t,'fc-label');l.append(input);p.append(l);return l;};
    const format=n=>n?'FVX'+number(n):'Not set';
    const who=r=>r.username||format(r.number)||'Unknown';
    function showMessage(t,isError=false){notice=t;error=isError;const n=root.querySelector('.fc-notice');if(n){n.textContent=t;n.dataset.error=String(error);}}
    async function commit(mut,msg,quiet=false){if(working||!state)return false;working=true;const next=JSON.parse(JSON.stringify(normalize(state)));let ok=false;try{mut(next);await storage.set({[KEY]:next});state=next;if(msg)notice=msg;error=false;ok=true;schedulePump();}catch(e){notice=e?.message||'Local save failed.';error=true;}finally{working=false;if(!quiet)confirmAction=null;if(!quiet||(['friends','requests','messages'].includes(tab)&&(!root.contains(root.getRootNode().activeElement||doc.activeElement)||(tab==='messages'&&!peer&&!manageMessages)||tab==='requests')))render();else redrawNetwork();}return ok;}
    function ask(t,fn){confirmAction={t,fn};render();}
    function saveReceivedPin(pin,choice,expected){
      const result=options.importPin?.(pin,choice,expected);
      if(result?.conflict){confirmAction={pin,conflict:result};render();return;}
      confirmAction=null;
      showMessage(result===true?'GPS pin saved to Markers.':'Cannot save pin. Check Markers limit and loading.',result!==true);render();
    }
    function renderPinChoice(a){
      const c=card(root,'GPS pin name already exists'),x=a.conflict;
      note(c,'Both pins are named '+x.label+'. Your saved record: '+x.speed+'. Distance between locations: '+x.distance+'. Choose which pin to keep.');
      c.append(button('Keep my pin',()=>{confirmAction=null;showMessage('Your existing GPS pin was kept.');render();}),button('Replace with received pin',()=>saveReceivedPin(a.pin,'replace',x.target),'danger'));
      const both=button('Keep both · assign a new number',()=>saveReceivedPin(a.pin,'both',x.target),'primary');both.disabled=working||!x.canKeepBoth;c.append(both);
      note(c,'Replacing moves the pin to the received location and starts a new local speed record. Keeping both preserves your original pin.');
      c.append(button('Cancel',()=>{confirmAction=null;render();}));
    }
    function navigate(t){stopManaging();gate=null;tab=t;peer='';notice='';error=false;confirmAction=null;notifications?.view(t==='messages'?'messages':t==='requests'?'contacts':'');render();const scroll=root.closest('.fv-sub');if(scroll)scroll.scrollTop=0;schedulePump();}
    function expiryStatus(){
      const r=state?.profile?.registry;if(!r||r.permanent===true)return '';
      const left=r.expiresAt-Date.now();
      if(left<=0)return 'Your last confirmed reservation date has passed. Reconnect to check and renew your number.';
      if(left<=DAY)return 'Final warning: your number expires within 24 hours. Reconnect to renew.';
      if(left<=3*DAY)return 'Your phone number expires within 3 days. Reconnect to renew.';
      return '';
    }
    async function resetRegistration(expectedId){
      const next=normalize((await storage.get(KEY))?.[KEY],state);
      if(!expectedId||next.profile.registry?.id!==expectedId||next.profile.privacy?.pendingWithdrawal)return false;
      next.profile={...next.profile,username:'',number:'',registryEnabled:false,registry:null,privacy:null};
      next.communicationEnabled=false;next.registrationReset=true;
      await storage.set({[KEY]:next});state=next;
      net?.setEnabled(false);registryOnline=false;registryCheckPending=false;
      registrationReset=true;registrationDraft=null;ageDeclared=false;rulesAccepted=false;shareDeclared=false;rulesExpanded=false;gate=null;confirmAction=null;peer='';appMode='contacts';tab='settings';
      notice='Your previous registration is no longer valid. Enable communication, accept Rules & Privacy, and register again.';error=false;
      return true;
    }
    async function checkRegistryAfterDisconnect(){
      if(!carFeedActive()||!registryCheckPending||working||privacySyncBusy||!state?.profile.registry?.id||state.profile.privacy?.pendingWithdrawal||Date.now()-lastRegistryCheck<300000)return;
      const expectedId=state.profile.registry.id;lastRegistryCheck=Date.now();privacySyncBusy=true;
      try{
        const reply=await chrome.runtime.sendMessage({type:'frontvex-privacy-v1',action:'status'});
        if(!reply?.ok||reply.id!==expectedId||state.profile.registry?.id!==expectedId||working)return;
        registryCheckPending=false;
        if(reply.needsAcceptance===true||reply.requiredVersion&&reply.requiredVersion!==PRIVACY_VERSION){requirePolicy(reply.requiredVersion||PRIVACY_VERSION);return;}
        if(reply.privacy===null||reply.privacy?.status==='withdrawn'){
          working=true;try{await resetRegistration(expectedId);}finally{working=false;render();}
        }
      }catch(e){console.warn('[Frontvex] Registry status check:',e?.message||'Unavailable');}
      finally{privacySyncBusy=false;if(policyPending()&&!policyAccepting)render();}
    }
    async function saveReservation(reply,user,num,interactive=false,verified=false){
      const stored=(await storage.get(KEY))?.[KEY];
      const next=JSON.parse(JSON.stringify(normalize(stored,state)));
      next.profile={...next.profile,username:user,number:num,registryEnabled:true,registry:{id:reply.id,number:reply.number,lastActive:reply.lastActive,expiresAt:reply.expiresAt,permanent:reply.permanent===true,firstVerifiedAt:next.profile.registry?.id===reply.id&&next.profile.registry?.number===reply.number?(next.profile.registry.firstVerifiedAt||next.profile.registry.lastActive):reply.lastActive}};
      const receipt=reply.privacy;
      if(!receipt||receipt.id!==reply.id||receipt.version!==PRIVACY_VERSION||receipt.status!=='accepted'||receipt.minAge!==PRIVACY_MIN_AGE||!Number.isFinite(receipt.at))throw Error('PRIVACY_REQUIRED');
      if(next.profile.privacy?.pendingWithdrawal)throw Error('PRIVACY_WITHDRAW_PENDING');
      const consent=next.profile.privacy;const shareMap=consent?.version===PRIVACY_VERSION&&consent.shareMap===true&&(!consent.shareAccount||consent.shareAccount===reply.id);next.profile.privacy={version:receipt.version,at:receipt.at,minAge:receipt.minAge,receipt,shareMap,shareAccount:reply.id};shareInhibit=false;next.registrationReset=false;
      await storage.set({[KEY]:next});state=next;requiredPolicyVersion=PRIVACY_VERSION;serverPolicyBlocked=false;policyPrompted='';if(gate?.kind==='policy-update')gate=null;registryOnline=true;error=false;registrationReset=false;registryCheckPending=false;registrationDraft=null;ageDeclared=false;rulesAccepted=false;shareDeclared=false;
      // Connect with the newly saved signed reservation immediately, if opted in.
      if(state.communicationEnabled&&privacyReady()){net?.setEnabled(true);net?.reservationReady(interactive,verified);}
      schedulePump();
    }
    async function resumeVerification(){
      if(!state||!privacyOK())return;
      try{let r=await chrome.runtime.sendMessage({type:'frontvex-registry-resume-v3'});for(let i=0;r?.code==='BUSY'&&i<12;i++){await new Promise(resolve=>setTimeout(resolve,1000));r=await chrome.runtime.sendMessage({type:'frontvex-registry-resume-v3'});}
        if(r?.code==='NO_PENDING')return;
        if(r?.code==='VERIFICATION_EXPIRED'){notice='Verification cancelled or expired. Please try again.';error=true;lastAttempt=Date.now();options.onVerificationReturn?.(false);return;}
        if(!r?.ok)return;
        lastAttempt=Date.now();
        if(r.result?.ok){await saveReservation(r.result,r.username,r.number,true,true);notice=r.result.permanent?'Permanent reservation verified.':'Phone number verified. See the server-confirmed renewal date.';}
        else {notice='Registration not completed: '+(r.result?.code||'SERVER_UNAVAILABLE')+'. Please retry.';error=true;}
        await chrome.runtime.sendMessage({type:'frontvex-registry-consumed-v3',nonce:r.nonce});
        options.onVerificationReturn?.(!error);
      }catch(e){notice='Could not restore verification result. Reload the game tab to retry.';error=true;options.onVerificationReturn?.(false);}
    }
    // The actual security challenge is displayed on the official auth origin.
    // No top-level navigation, no synthetic proof and no frame-policy overrides.
    function embeddedVerification(nonce){
      return new Promise(resolve=>{
        const host=doc.createElement('div');host.style.cssText='position:fixed;inset:0;z-index:2147483647;pointer-events:none';
        const shadow=host.attachShadow({mode:'closed'}),dialog=doc.createElement('dialog');
        const style=doc.createElement('style');style.textContent=`dialog{box-sizing:border-box;width:min(520px,calc(100vw - 24px));max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);padding:16px;border:1px solid #416772;border-radius:18px;background:#101d24;color:#e6f2f4;font:14px system-ui,sans-serif;box-shadow:0 12px 70px #000a;pointer-events:auto;overflow:auto}dialog::backdrop{background:#0009}.head{display:flex;align-items:center;justify-content:space-between;gap:12px}h2{font-size:18px;margin:0}p{line-height:1.4;margin:12px 0}button{font:inherit;color:#e6f2f4;background:#213640;border:1px solid #54727c;border-radius:8px;padding:8px 12px;cursor:pointer}button:disabled{opacity:.5}iframe{box-sizing:border-box;width:100%;height:min(430px,58dvh);min-height:200px;border:1px solid #416772;border-radius:10px;background:#fff;display:block}`;
        const head=doc.createElement('div');head.className='head';const title=doc.createElement('h2');title.textContent='Frontvex Security Verification';const close=doc.createElement('button');close.type='button';close.textContent='Close';head.append(title,close);dialog.setAttribute('aria-label',title.textContent);
        const status=doc.createElement('p');status.setAttribute('role','status');status.textContent='Loading the official verification page…';
        const frame=doc.createElement('iframe');frame.title='Official Frontvex verification';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms');frame.referrerPolicy='no-referrer';if('credentialless' in frame)frame.credentialless=true;frame.src='https://auth.frontvex.com/register?nonce='+nonce;
        const hint=doc.createElement('p');hint.textContent='auth.frontvex.com · Complete the check to reserve your number. The game stays open behind this window.';
        dialog.append(head,status,frame,hint);shadow.append(style,dialog);(doc.documentElement||doc.body).append(host);
        let done=false,busy=false,closing=false,timer=0,ready=false;const started=Date.now();
        const finish=result=>{if(done)return;done=true;clearTimeout(timer);host.remove();resolve(result);};
        async function tick(){if(done||busy)return;busy=true;try{
          if(closing){const r=await chrome.runtime.sendMessage({type:'frontvex-registry-cancel-v4',nonce});if(r?.cancelled||r?.code==='VERIFICATION_EXPIRED'){finish({ok:false,code:'VERIFICATION_CANCELLED'});return;}if(r?.completed)closing=false;}
          const r=await chrome.runtime.sendMessage({type:'frontvex-registry-poll-v2',nonce});
          if(r?.ok||r?.code==='VERIFICATION_EXPIRED'||(r?.code&&r.code!=='VERIFICATION_PENDING'&&r.code!=='BUSY')){finish(r);return;}
          if(r?.ready&&!ready){ready=true;status.textContent='Complete the security check below.';}
          else if(!ready&&Date.now()-started>12000&&!closing)status.textContent='The verification page has not connected. If it is blank or blocked, the server or browser may not allow embedded verification. Close and retry; the game will not reload.';
        }catch{finish({ok:false,code:'SERVER_UNAVAILABLE'});return;}
        finally{busy=false;if(!done)timer=setTimeout(tick,800);}}
        function cancel(){if(done||closing)return;closing=true;close.disabled=true;status.textContent='Closing verification safely…';clearTimeout(timer);void tick();}
        close.addEventListener('click',cancel);dialog.addEventListener('cancel',e=>{e.preventDefault();cancel();});
        try{dialog.showModal();}catch{host.remove();closing=true;void tick();return;}
        void tick();
      });
    }
    // ---- Rules & Privacy gate ----
    function privacyOK(){const a=state?.profile?.privacy;return !!a&&a.version===PRIVACY_VERSION&&a.minAge===PRIVACY_MIN_AGE&&!a.pendingWithdrawal;}
    function privacyReady(){const a=state?.profile?.privacy,r=a?.receipt;return !serverPolicyBlocked&&requiredPolicyVersion===PRIVACY_VERSION&&privacyOK()&&r?.id===state.profile.registry?.id&&!!r?.id&&r.status==='accepted'&&r.version===PRIVACY_VERSION;}
    function policyPending(){return !!state?.profile?.registry?.id&&!state.profile.privacy?.pendingWithdrawal&&!privacyReady();}
    function promptPolicy(){if(doc.hidden||!policyPending()||!state.communicationEnabled)return;const key=state.profile.registry.id+':'+requiredPolicyVersion;if(policyPrompted===key)return;policyPrompted=key;options.onPolicyRequired?.();}
    function requirePolicy(version){if(!/^\d{4}-\d{2}-\d{2}\.\d+$/.test(version||''))version=PRIVACY_VERSION;requiredPolicyVersion=version;serverPolicyBlocked=true;net?.setEnabled(false);syncShare();registryOnline=false;gate={kind:'policy-update'};notice='Online services locked until the current policy is accepted.';render();promptPolicy();}
    const shareConsentText="I agree to automatically share my in-game map position with the authorized FRONTVEX project owner while online and this game tab is visible. The last shared marker may remain visible for up to 60 seconds when I pause or switch tabs. I can turn this off in Settings at any time.";
    function shareChosen(){const p=state?.profile,a=p?.privacy;return !!a&&a.version===PRIVACY_VERSION&&a.shareMap===true&&a.shareAccount===p.registry?.id&&!!a.shareAccount;}
    function syncShare(){if(!adminPin)return;const allowed=!shareInhibit&&state?.communicationEnabled&&privacyReady()&&shareChosen();if(!allowed){if(adminPin.sharing())adminPin.setShare(false);return;}if(!adminPin.sharing()&&!doc.hidden&&adminPin.canShare())adminPin.setShare(true,adminPin.canHold());}
    let privacySyncBusy=false,lastPrivacyRetry=0;
    async function withdrawPrivacy(){
      if(working||privacySyncBusy||!state)return;
      if(!state.profile.privacy?.pendingWithdrawal){
        net?.setEnabled(false);
        if(!await commit(d=>{d.profile.privacy={...d.profile.privacy,version:PRIVACY_VERSION,pendingWithdrawal:true};d.communicationEnabled=false;},'Withdrawal pending server confirmation.'))return;
      }
      privacySyncBusy=true;lastPrivacyRetry=Date.now();
      try{
        const reply=await chrome.runtime.sendMessage({type:'frontvex-privacy-v1',action:'withdraw'});
        if(!reply?.ok)throw Error(reply?.code||'SERVER_UNAVAILABLE');
        if(state.profile.registry?.id&&reply.id!==state.profile.registry.id)throw Error('IDENTITY_MISMATCH');
        if(!await commit(d=>{d.profile.privacy=null;d.communicationEnabled=false;},'Acceptance withdrawn. Server confirmed.'))throw Error('LOCAL_SAVE_FAILED');
      }catch{showMessage('Disconnected. Withdrawal pending; will retry while the game is open.',true);}
      finally{privacySyncBusy=false;render();}
    }
    function retryWithdrawal(){if(state?.profile?.privacy?.pendingWithdrawal&&!working&&!privacySyncBusy&&Date.now()-lastPrivacyRetry>=60000)void withdrawPrivacy();}
    // Fresh authenticated lookup preferred. A previously received server record
    // can be exported as a historical receipt, never as proof of current status.
    function validDownloadReceipt(r){return !!r&&netId(r.id)&&r.id===state.profile.registry?.id&&r.version===PRIVACY_VERSION&&r.minAge===PRIVACY_MIN_AGE&&r.status==='accepted'&&r.withdrawnAt===null&&Number.isFinite(r.at)&&r.at>0&&typeof r.username==='string'&&r.username.trim()===r.username&&Array.from(r.username).length>=1&&Array.from(r.username).length<=20&&validNumber(r.number);}
    async function downloadAcceptanceReceipt(){
      if(working||privacySyncBusy){showMessage('Another request is in progress. Please retry.',true);return;}
      if(!privacyOK()){showMessage('Accept the current Rules & Privacy and reserve or renew your number first.',true);return;}
      if(!state.profile.registry?.id){showMessage('Reserve your number to obtain a server-confirmed receipt.',true);return;}
      let accepted,historical=false;
      privacySyncBusy=true;
      try{
        let reply;
        try{reply=await chrome.runtime.sendMessage({type:'frontvex-privacy-v1',action:'status'});}catch{throw Error('SERVER_UNAVAILABLE');}
        if(!reply?.ok)throw Error(reply?.code||'SERVER_UNAVAILABLE');
        if(reply.id!==state.profile.registry?.id)throw Error('IDENTITY_MISMATCH');
        if(reply.privacy?.status!=='accepted'){showMessage('No current server receipt. Use Connect in Settings after accepting the rules.',true);return;}
        if(!validDownloadReceipt(reply.privacy))throw Error('BAD_SERVER_RESPONSE');
        accepted=reply.privacy;
      }catch(e){
        const code=e?.message||'SERVER_UNAVAILABLE';
        const cached=state.profile.privacy?.receipt;
        if(['SERVER_UNAVAILABLE','RATE_LIMIT','BUSY','CHALLENGE_EXPIRED','PRELAUNCH'].includes(code)&&privacyOK()&&validDownloadReceipt(cached)){
          accepted=cached;historical=true;
        }else{showMessage('Server receipt unavailable ('+code+'). Please retry or use Connect in Settings.',true);return;}
      }finally{privacySyncBusy=false;}
      if(!privacyOK()||!validDownloadReceipt(accepted))return;
      const date=new Date(accepted.at);
      if(!Number.isFinite(date.getTime())){showMessage('Invalid acceptance date.',true);return;}
      const lines=['FRONTVEX — RULES & PRIVACY ACCEPTANCE RECEIPT','',
        historical?'Receipt type: historical copy of a previously received Frontvex Registry record (not independently signed).':'Receipt type: retrieved from the authenticated Frontvex Registry (not an independently signed document).',
        'FVX ID: '+accepted.id,
        'Username at acceptance: '+accepted.username,
        'Frontvex Number at acceptance: FVX'+accepted.number,
        'Rules & Privacy version: '+accepted.version,
        'Accepted at (UTC): '+date.toISOString(),
        'Accepted at (local): '+date.toLocaleString(),
        'Age declaration: I am at least '+accepted.minAge+' years old.',
        'Confirmation: I accept the Terms of Service and Community Rules and acknowledge the Privacy Policy and Security Policy.',
        historical?'Status at original confirmation: accepted on the server. Current status could not be checked at export.':'Status at retrieval: accepted on the server.',
        'Exported at (UTC): '+new Date().toISOString(),
        'This receipt records a self-declaration; it does not verify age or identity.',
        '', 'ACCEPTED RULES & PRIVACY NOTICE',''];
      for(const [title,paragraphs] of PRIVACY_TEXT){
        lines.push(title,...paragraphs.map(t=>t==='@@CONTACT@@'?PRIVACY_CONTACT_LINE+PRIVACY_CONTACT:t),'');
      }
      let url,link;
      try{
        url=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/plain;charset=utf-8'}));
        link=doc.createElement('a');link.href=url;
        link.download='Frontvex_Acceptance_Receipt_'+PRIVACY_VERSION+'_'+date.toISOString().slice(0,10)+'.txt';
        link.style.display='none';(doc.body||doc.documentElement).append(link);link.click();showMessage(historical?'Saved historical acceptance receipt downloaded. Current server status could not be checked.':'Acceptance receipt downloaded.');
      }catch(e){showMessage('Could not download the acceptance receipt.',true);}
      finally{link?.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),30000);}
    }
    function openGate(g){gate=g;notice='';error=false;confirmAction=null;render();const scroll=root.closest('.fv-sub');if(scroll)scroll.scrollTop=0;}
    function renderLegalDocuments(p){for(const [name,sections] of LEGAL_DOCUMENTS){const details=el('details');details.append(el('summary',name));for(const [title,lines] of sections){const c=card(details,title);for(const t of lines){const line=t==='@@CONTACT@@'?PRIVACY_CONTACT_LINE+PRIVACY_CONTACT:t;if(line)note(c,line);}}p.append(details);}}
    function renderAcceptanceHistory(p){const c=card(p,'Acceptance History');const id=state.profile.registry?.id,receipt=state.profile.privacy?.receipt;const list=[...(Array.isArray(state.profile.legalReceiptHistory)?state.profile.legalReceiptHistory:[]),receipt].filter(r=>r?.id===id&&id&&r.status==='accepted'&&Number.isFinite(r.at));const seen=new Set();for(const r of list.sort((a,b)=>b.at-a.at)){const key=r.version+':'+r.at;if(seen.has(key))continue;seen.add(key);note(c,r.version+' · '+new Date(r.at).toLocaleString()+' · '+(r===receipt&&privacyReady()?'Current server-confirmed receipt':'Previously received receipt; not proof of current status'));}if(!seen.size)note(c,'No saved acceptance receipts on this device.');note(c,'For complete server-held history or privacy requests, contact '+PRIVACY_CONTACT+'.');if(privacyReady())c.append(button('Download current acceptance receipt',downloadAcceptanceReceipt));}
    function legalView(p){
      if(gate?.kind==='policy-update'){renderPolicyUpdate(p);return;}
      const readOnly=privacyOK()&&gate?.kind==='view';
      const head=card(p,'Frontvex Rules & Privacy');
      note(head,(readOnly?'You have accepted this version.':gate?.kind==='comm'?'Please read and accept before turning on online communication.':'Please read and accept before continuing.')+' Version '+PRIVACY_VERSION+'.');
      if(readOnly)head.append(button('Download Acceptance Receipt',downloadAcceptanceReceipt,'primary'));
      renderLegalDocuments(p);
      const a=card(p,readOnly?'Accepted':'Your confirmation');
      if(!readOnly)note(a,"Please do not enter real personal information, real names, personal phone numbers or other sensitive information. Use a fictional username and a custom FRONTVEX number (3–15 digits). This is a virtual identifier, not a real telephone number.");
      if(readOnly){note(a,privacyReady()?'Server confirmed on '+new Date(state.profile.privacy.at).toLocaleString():'Accepted locally; pending successful number registration.');a.append(button('Download Acceptance Receipt',downloadAcceptanceReceipt,'primary'));a.append(button('Close',()=>{gate=null;render();}));return;}
      const check=text=>{const row=el('label',null,'fc-label fc-check');row.style.cssText='flex-direction:row;align-items:flex-start;gap:8px;font-weight:600;cursor:pointer';const box=el('input');box.type='checkbox';box.className='fc-notify-check';box.style.cssText='flex:none;width:18px;min-width:18px;height:18px;padding:0;margin:1px 0 0;accent-color:#54dbc3';const span=el('span',text);span.style.cssText='flex:1;min-width:0;line-height:1.4;font-size:12px';row.append(box,span);a.append(row);return box;};
      const age=check('I am at least '+PRIVACY_MIN_AGE+' years old.');
      const agree=check('I accept the Terms of Service and Community Rules and acknowledge the Privacy Policy and Security Policy (version '+PRIVACY_VERSION+').');
      const shareChoice=check(shareConsentText);
      const accept=button('Accept & Continue',async()=>{
        if(working||privacySyncBusy||state.profile.privacy?.pendingWithdrawal||!age.checked||!agree.checked)return;
        const g=gate;gate=null;
        const ok=await commit(d=>{d.profile.privacy={version:PRIVACY_VERSION,at:Date.now(),minAge:PRIVACY_MIN_AGE,shareMap:shareChoice.checked,shareAccount:d.profile.registry?.id??null};},'Accepted locally. Server confirmation required.');
        if(!ok){gate=g;render();return;}
        if(g?.kind==='register')await register(g.user,g.num,g.manual===true);
        else {
          if(g?.kind==='comm')await commit(d=>{d.communicationEnabled=true;},'Communication will start after server confirmation.');
          if(state.profile.registryEnabled&&validNumber(state.profile.number))await register(state.profile.username,state.profile.number,true);
        }
        if(state?.communicationEnabled&&privacyReady())net?.setEnabled(true);
      },'primary');
      const sync=()=>{accept.disabled=working||privacySyncBusy||!!state.profile.privacy?.pendingWithdrawal||!(age.checked&&agree.checked);};
      age.addEventListener('change',sync);agree.addEventListener('change',sync);sync();
      a.append(accept,button('Not now',()=>{const g=gate;gate=null;notice=g?.kind==='register'?'Registration cancelled. Nothing was sent to the server. You can still use Save Locally.':'';error=false;render();}));
    }
    function renderPolicyUpdate(p){
      const c=card(p,'Rules & Privacy Update');
      note(c,'Your acceptance is required before using FRONTVEX online services. Your number, profile, friends, messages and HUD settings are preserved. Offline HUD and the game remain available.');
      note(c,'Previous policy: '+(state.profile.privacy?.receipt?.version||state.profile.privacy?.version||'Not accepted')+' · Required: '+requiredPolicyVersion);
      const decline=button('Decline & Disconnect',async()=>{if(working||policyAccepting)return;net?.setEnabled(false);syncShare();if(await commit(d=>{d.communicationEnabled=false;},'Online services disconnected. Offline HUD remains available.'))options.onPolicyDeclined?.();},'danger');
      if(requiredPolicyVersion!==PRIVACY_VERSION){note(c,'Install the latest extension to review the actual new policy. This build cannot accept a policy it does not contain.');c.append(decline);return;}
      const details=el('details');details.append(el('summary','View changes & full policy'));note(details,'Current revision: separate Terms of Service, Privacy Policy, Community Rules and Security Policy. Existing data practices and optional sharing remain described.');renderLegalDocuments(details);c.append(details);
      const check=text=>{const row=el('label',null,'fc-label fc-check');row.style.cssText='flex-direction:row;align-items:flex-start;gap:8px;cursor:pointer';const box=el('input');box.type='checkbox';box.style.cssText='width:18px;min-width:18px;accent-color:#54dbc3';row.append(box,el('span',text));c.append(row);return box;};
      const age=check('I am at least '+PRIVACY_MIN_AGE+' years old.'),agree=check('I accept the updated Terms of Service and Community Rules and acknowledge the Privacy Policy and Security Policy.'),share=check(shareConsentText);
      const accept=button('Accept & Continue',async()=>{if(working||privacySyncBusy||policyAccepting||!age.checked||!agree.checked||requiredPolicyVersion!==PRIVACY_VERSION)return;if(!carFeedActive()){showMessage('Enter a car first to confirm acceptance with the server.',true);return;}policyAccepting=true;accept.disabled=true;decline.disabled=true;try{const user=state.profile.username,num=state.profile.number,id=state.profile.registry?.id;if(!user||!validNumber(num)||!id){showMessage('Existing profile unavailable. Contact support.',true);return;}const saved=await commit(d=>{const old=d.profile.privacy?.receipt;if(old?.id===id&&old.status==='accepted'){const history=Array.isArray(d.profile.legalReceiptHistory)?d.profile.legalReceiptHistory:[];d.profile.legalReceiptHistory=[...history.filter(r=>r.id===id&&!(r.version===old.version&&r.at===old.at)),old].slice(-10);}d.profile.privacy={version:PRIVACY_VERSION,at:Date.now(),minAge:PRIVACY_MIN_AGE,shareMap:share.checked,shareAccount:id};d.communicationEnabled=true;},'Waiting for server confirmation…');if(saved)await register(user,num,true,true);}finally{policyAccepting=false;render();}},'primary');
      const sync=()=>{accept.disabled=working||privacySyncBusy||policyAccepting||!age.checked||!agree.checked;};age.addEventListener('change',sync);agree.addEventListener('change',sync);sync();decline.disabled=working||policyAccepting;c.append(accept,decline);note(c,'Position sharing is optional. Online access is restored only after the server confirms acceptance.');
    }
    function settingsLegal(p){
      const c=card(p,'Legal & Security'),a=state.profile.privacy;
      note(c,a?.pendingWithdrawal?'Withdrawal pending server confirmation.':privacyReady()?'Server confirmed · version '+a.version+' · '+new Date(a.at).toLocaleString():privacyOK()?'Accepted locally · awaiting server confirmation. Reserve or renew your number.':'Not accepted yet. Required to reserve a number and to use online communication.');
      if(a?.pendingWithdrawal){c.append(button('Retry withdrawal',withdrawPrivacy));return;}
      note(c,'Reservation policy (2026-12-25): standard reservations expire after 15 days without successful renewal. The server-confirmed expiry date is authoritative; a longer period applies only when the server confirms it for your reservation. Other retention periods are unchanged. Existing accepted policy documents remain available unchanged.');renderLegalDocuments(c);renderAcceptanceHistory(c);const support=card(c,'Contact & Support');note(support,PRIVACY_CONTACT);note(support,'For account help, privacy requests or private security reports. Never send private keys or recovery secrets.');
      c.append(button('Download Acceptance Receipt',downloadAcceptanceReceipt,'primary'));
      if(a)c.append(button('Withdraw acceptance & disconnect',()=>ask('Withdraw your acceptance? Online communication and renewals stop immediately. The withdrawal will be sent to the server; if offline it remains pending. Local data is kept.',withdrawPrivacy),'danger'));
      if(PRIVACY_CONTACT)note(c,PRIVACY_CONTACT_LINE+PRIVACY_CONTACT);
    }
    async function register(user,num,manual=false,policyUpdate=false){
      if(!carFeedActive()){if(manual)showMessage('Car Feed unavailable. Enter a car in the game before connecting or renewing.',true);return;}
      if(working||privacySyncBusy||!state||!validNumber(num))return;
      if(state.profile.privacy?.pendingWithdrawal){showMessage('Complete pending withdrawal first.',true);return;}
      if(!state.communicationEnabled){if(manual){tab='settings';notice='Communication is disabled. Go to Settings and enable online communication before registering or renewing.';error=true;render();}return;}
      if(!privacyOK()){if(manual){tab='settings';notice='Confirm your age (16+) and accept Rules & Privacy in Settings first.';error=true;render();}return;}
      working=true;lastAttempt=Date.now();registryOnline=false;
      const previous=state.profile.registry, expired=!!previous&&previous.permanent!==true&&Number.isFinite(previous.expiresAt)&&previous.expiresAt<=Date.now();
      try{
        if(manual&&previous?.id&&!policyUpdate){
          const status=await chrome.runtime.sendMessage({type:'frontvex-privacy-v1',action:'status'});
          if(status?.ok&&status.id===previous.id&&status.needsAcceptance!==true&&(status.privacy===null||status.privacy?.status==='withdrawn')){
            if(await resetRegistration(previous.id))return;
          }
        }
        let reply=await chrome.runtime.sendMessage({type:'frontvex-reserve-v1',number:num,username:user,manual,privacyAction:privacyReady()?'status':'accept'});
        if(reply?.code==='VERIFICATION_PENDING'&&/^[a-f0-9]{64}$/.test(reply.nonce||'')){
          const nonce=reply.nonce;
          notice='Complete security verification in the popup.';render();
          reply=await embeddedVerification(nonce);
          if(reply?.ok){await saveReservation(reply,user,num,true,true);await chrome.runtime.sendMessage({type:'frontvex-registry-consumed-v3',nonce});notice=reply.permanent?'Permanent reservation verified.':'Phone number verified. See the server-confirmed renewal date.';tab='profile';options.onVerificationReturn?.(true);return;}
          if(reply?.code==='VERIFICATION_CANCELLED'){notice='Verification cancelled. The game remains open.';error=true;return;}
          // Consume only actual completed failures, not unavailable/pending results.
          if(reply?.complete){await chrome.runtime.sendMessage({type:'frontvex-registry-consumed-v3',nonce});if(reply.code==='TURNSTILE_REQUIRED')reply={...reply,code:'TURNSTILE_REJECTED'};}
        }
        if(!reply?.ok){
          if(reply?.code==='PRIVACY_REQUIRED'){
            registryCheckPending=true;requirePolicy(requiredPolicyVersion);notice='Server requires current Rules & Privacy acceptance. Review and retry after deployment.';error=true;return;
          }
          if(reply?.code==='NUMBER_TAKEN'){notice=(expired?'Your old reservation expired and the number is now in use. ':'Phone number already in use. ')+'Choose another number. Your contacts and messages remain local.';error=true;return;}
          const messages={TURNSTILE_REQUIRED:'Security verification was not accepted. Try Connect in Settings again. (TURNSTILE_REQUIRED)',TURNSTILE_REJECTED:'LIVE server rejected the completed security verification (TURNSTILE_REQUIRED). Contact the administrator to check the Auth hostname, site key and Registry secret.',REGISTRATION_LIMIT:'Registration limit reached. Try again later.',NUMBER_CHANGE_LIMIT:'You can change your number once every 24 hours.',REGISTRATION_LOCKED:'New registrations are temporarily closed.',PRELAUNCH:'The server is not open yet.',VERIFICATION_EXPIRED:'Security verification expired. Please try again.',VERIFICATION_PENDING:'A security verification is pending. Complete it or wait until it expires.',RATE_LIMIT:'Too many requests. Wait before trying again.',REGISTRATION_BUSY:'Registration is busy. Please try later.',BUSY:'Another request is in progress.'};
          if(messages[reply?.code]){notice=messages[reply.code];error=true;return;}
          throw new Error(reply?.code||'SERVER_UNAVAILABLE');
        }
        await saveReservation(reply,user,num,manual);
        if(manual)tab='profile';
        notice=reply.permanent===true?'Permanent reservation verified. Your number remains yours until you change it.':expired?'Reservation verified again. See the updated renewal date.':manual?'Phone number verified. See the server-confirmed renewal date.':'Phone number renewed. See the updated renewal date.';
      }catch(e){const code=/^[A-Z_0-9]{1,50}$/.test(e?.message||'')?e.message:'SERVER_UNAVAILABLE';notice='Number registry: '+code+'. Your local profile and existing reservation are unchanged. '+expiryStatus();error=true;}
      finally{working=false;render();}
    }
    function maybeRenew(){retryWithdrawal();if(!carFeedActive())return;void checkRegistryAfterDisconnect();if(policyPending())return;if(state?.communicationEnabled&&state.profile.registryEnabled&&privacyOK()&&validNumber(state.profile.number)&&Date.now()-Math.max(lastAttempt,Number(state.profile.registry?.lastActive)||0)>=6*3600000&&!working&&!privacySyncBusy)void register(state.profile.username,state.profile.number);}
    function profile(p){
      const c=card(p,'My Profile'),r=state.profile.registry;
      const field=(name,value)=>{const i=el('input');i.type='text';i.readOnly=true;i.value=value;label(c,name,i);return i;};
      field('Username',r?state.profile.username:'Not registered');
      field('Number',r?format(r.number):'Not registered');
      if(r&&netId(r.id)){
        const id=field('FVX ID','FVX-••••••••••••••••');let timer=0;
        const reveal=button('Show FVX ID',()=>{if(id.value===r.id){concealId();return;}id.value=r.id;reveal.textContent='Hide FVX ID';timer=setTimeout(concealId,10000);});
        concealId=()=>{clearTimeout(timer);id.value='FVX-••••••••••••••••';reveal.textContent='Show FVX ID';};
        c.append(reveal,button('Copy FVX ID',async()=>{try{await navigator.clipboard.writeText(r.id);showMessage('Public FVX ID copied.');}catch{showMessage('Clipboard unavailable. Use Show FVX ID to copy manually.');}}));
      }else field('FVX ID','Not registered');
      const first=r?.firstVerifiedAt||state.profile.privacy?.receipt?.at;
      field('Registered on (first confirmation)',r&&Number.isFinite(first)?new Date(first).toLocaleString():'Not available');
      note(c,'Reservation policy (2026-12-25): standard reservations expire after 15 days without successful renewal. The server-confirmed expiry date is authoritative; a longer period applies only when the server confirms it for your reservation. Other retention periods are unchanged. Existing accepted policy documents remain available unchanged.');
      field('Renew on (before expiry)',r?.permanent?'Permanent':r&&Number.isFinite(r.expiresAt)?new Date(r.expiresAt).toLocaleString():'Not registered');
      if(r){note(c,'Last verified: '+new Date(r.lastActive).toLocaleString());c.append(button('Click to renew',()=>{if(!state.communicationEnabled||!privacyOK()){navigate('settings');showMessage('Enable Communication and accept Rules & Privacy before renewing.',true);return;}void register(state.profile.username,state.profile.number,true);},'primary'));}
      else c.append(button('Go to Settings to register',()=>navigate('settings'),'primary'));
      note(c,'Communication: '+(net?.status()||'Offline'));
      if(r)c.append(button('Download Acceptance Receipt',downloadAcceptanceReceipt),button('Account settings',()=>navigate('settings')),button('Account Security / Recovery Key',openAccountSecurity),button('Cloud Backup & Restore',openCloudBackup));
    }
    function stagingDiagnostics(p){
      const diagnostic=card(p,'Connection diagnostics');note(diagnostic,'Checks the Registry and privacy endpoint without creating or changing a reservation.');const diagnosticButton=button('Check server services',async()=>{diagnosticButton.disabled=true;try{const r=await chrome.runtime.sendMessage({type:'frontvex-registry-diagnostic-v1'});showMessage('Server challenge: '+(r?.challenge||'NO_RESPONSE')+' · Privacy endpoint: '+(r?.privacy||'NO_RESPONSE')+' (BAD_REQUEST is expected for this empty test).',!r?.ok||r?.privacy!=='BAD_REQUEST');}catch{showMessage('Extension service worker unavailable. Reload extension and game.',true);}finally{diagnosticButton.disabled=false;}});diagnostic.append(diagnosticButton);
    }
    async function openCloudBackup(){try{const r=await chrome.runtime.sendMessage({type:'frontvex-backup-open'});if(!r?.ok)showMessage('Cannot open Cloud Backup.',true);}catch{showMessage('Cannot open Cloud Backup.',true);}}
    async function openAccountSecurity(){try{const r=await chrome.runtime.sendMessage({type:'frontvex-recovery-open'});if(!r?.ok)showMessage('Cannot open Account Security. Reload the extension.',true);}catch{showMessage('Cannot open Account Security. Reload the extension.',true);}}
    function registrationSettings(p){
      const security=card(p,'Account Security');note(security,"Uninstall warning: A fresh installation generates a new FVX identity unless you recover your existing account. Before uninstalling, create and securely save a Recovery Key and a local safety backup. Without a Recovery Key you cannot access your old cloud backup from a new identity. Normal updates, reloads and restarts preserve your identity.");note(security,'Keys are entered only in the extension security page.');security.append(button(state.profile.registry?'Manage Recovery Key':'Recover Existing Account',openAccountSecurity,'primary'));
      const c=card(p,'Communication & Registration');
      const toggle=el('input');toggle.type='checkbox';toggle.checked=!!state.communicationEnabled;toggle.disabled=working;label(c,'Enable online communication',toggle);
      toggle.addEventListener('change',async()=>{const value=toggle.checked;if(!value){ageDeclared=false;rulesAccepted=false;shareDeclared=false;net?.setEnabled(false);}await commit(d=>{d.communicationEnabled=value;},value?'Communication enabled. Complete registration below.':'Communication disabled.');if(value&&privacyReady())net?.setEnabled(true,true);});
      c.append(el('p','Communication: '+(net?.status()||'Offline'),'fc-note fc-net-status'));
      if(!state.communicationEnabled){note(c,'Communication is disabled. Enable it here before registering your account.');return;}
      if(state.profile.privacy?.pendingWithdrawal){note(c,'Complete pending withdrawal before registering again.');return;}
      const rules=el('details');rules.open=rulesExpanded;rules.append(el('summary','Read Rules & Privacy · '+PRIVACY_VERSION));
      renderLegalDocuments(rules);rules.addEventListener('toggle',()=>{rulesExpanded=rules.open;});c.append(rules);
      const privacyWarning=el('div',null,'fc-item');privacyWarning.style.cssText='border:1px solid #9b7938;border-radius:8px;padding:10px;margin:8px 0;background:rgba(155,121,56,.12)';const privacyHeading=el('strong','Protect your privacy');privacyHeading.style.color='#facc15';privacyWarning.append(privacyHeading);note(privacyWarning,"Please do not enter real personal information, real names, personal phone numbers or other sensitive information. Use a fictional username and a custom FRONTVEX number (3–15 digits). This is a virtual identifier, not a real telephone number.");c.append(privacyWarning);
      const form=el('div');
      const check=(text,checked,change)=>{const row=el('label',null,'fc-label fc-check');row.style.cssText='flex-direction:row;align-items:flex-start;gap:8px;cursor:pointer';const i=el('input');i.type='checkbox';i.checked=checked;i.disabled=working;i.style.cssText='flex:none;width:18px;min-width:18px;height:18px;margin:1px 0 0;accent-color:#54dbc3';row.append(i,el('span',text));i.addEventListener('change',()=>{change(i.checked);form.hidden=!(privacyOK()||ageDeclared&&rulesAccepted);form.style.display=form.hidden?'none':'';});c.append(row);};
      if(!privacyOK()){check('I am at least 16 years old.',ageDeclared,v=>{ageDeclared=v;});check('I accept the Terms of Service and Community Rules and acknowledge the Privacy Policy and Security Policy.',rulesAccepted,v=>{rulesAccepted=v;});note(c,'Administrative monitoring: the owner can view your FRONTVEX online session and technical traffic for service security. In-game position sharing is optional.');check(shareConsentText,shareDeclared,v=>{shareDeclared=v;});}
      else note(c,privacyReady()?'Age declaration & Rules accepted · server confirmed.':'Age declaration & Rules accepted locally · awaiting server confirmation.');
      form.hidden=!(privacyOK()||ageDeclared&&rulesAccepted);form.style.display=form.hidden?'none':'';c.append(form);
      if(!registrationDraft)registrationDraft={user:state.profile.username||'',num:state.profile.number||''};
      const u=el('input');u.type='text';u.maxLength=40;u.autocomplete='off';u.placeholder='Choose a fictional username';u.value=registrationDraft.user;u.disabled=working;label(form,'Username',u);
      const count=el('small',Array.from(u.value).length+'/20 characters');form.append(count);u.addEventListener('input',()=>{u.value=chars(u.value,20);registrationDraft.user=u.value;count.textContent=Array.from(u.value).length+'/20 characters';});
      const n=el('input');n.type='text';n.inputMode='numeric';n.maxLength=15;n.autocomplete='off';n.placeholder='Choose a virtual number (3–15 digits)';n.value=registrationDraft.num;n.disabled=working;label(form,'FRONTVEX Number (virtual ID)',n);n.addEventListener('input',()=>{n.value=n.value.replace(/\D/g,'').slice(0,15);registrationDraft.num=n.value;});
      note(form,'Connect reserves your number and confirms your acceptance on the server. Complete security verification if requested. Communication connects only after successful registration.');
      form.append(button('Connect',async()=>{if(working||privacySyncBusy)return;if(!state.communicationEnabled){showMessage('Communication is disabled. Enable it in Settings first.',true);return;}const user=chars(u.value.trim(),20),num=number(n.value);if(!user||!validNumber(num)||/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(user)){showMessage('Enter a valid username and 3–15 digits.',true);return;}if(!privacyOK()){if(!ageDeclared||!rulesAccepted){showMessage('Confirm your age and accept Rules & Privacy first.',true);return;}if(!await commit(d=>{d.profile.privacy={version:PRIVACY_VERSION,at:Date.now(),minAge:PRIVACY_MIN_AGE,shareMap:shareDeclared,shareAccount:d.profile.registry?.id??null};},'Accepted locally. Connecting…'))return;}await register(user,num,true);},'primary'));
    }
    function friends(p){const c=card(p,'Add Friend');const n=el('input');n.type='text';n.autocomplete='off';n.placeholder='FVX123456';n.maxLength=19;label(c,'Friend’s custom number',n);c.append(button('Find Number',async()=>{const num=number(n.value);if(!validNumber(num)||!net?.ready()){showMessage('Enter a valid number and connect Communication first.',true);return;}const found=await net.lookup(num);if(found){foundNumbers.set(num,{...found,at:Date.now()});if(foundNumbers.size>30)foundNumbers.delete(foundNumbers.keys().next().value);}else foundNumbers.delete(num);showMessage(found?'Registered number · '+(found.online?'Online':'Offline'):'Number not found or lookup unavailable.',!found);}),button('Send Friend Request',()=>{const num=number(n.value),now=Date.now();if(!state.profile.username||!validNumber(state.profile.number)){showMessage('Save My Profile before adding friends.',true);return;}if(!validNumber(num)||num===state.profile.number){showMessage('Enter a valid number other than your own.',true);return;}if(state.outgoing.length>=100){showMessage('Pending requests limit reached.',true);return;}if(state.removals.some(r=>r.account===state.profile.registry?.id&&r.number===num)){showMessage('Wait for the previous Unfriend to synchronize before reconnecting.',true);return;}if(state.outgoing.some(r=>r.number===num)||state.friends.some(r=>r.number===num)||state.blocked.some(r=>r.number===num)){showMessage('This number is already listed or blocked.',true);return;}const wait=POLICY.requestCooldown-(now-state.lastRequest);if(wait>0){showMessage('Friend request cooldown: '+Math.ceil(wait/1000)+'s remaining.',true);return;}void commit(d=>{const known=foundNumbers.get(num);d.outgoing.push({id:uid(),number:num,at:now,status:'pending',...(known&&now-known.at<60000&&netId(known.id)?{peer:known.id}:{})});net?.refresh();d.lastRequest=now;},'Request queued. Delivery requires both players online.');},'primary'));
      note(c,'Requests are limited to one every 30 seconds.');note(c,'Phase 3 RC: Online activity is measured using keyed pseudonymous member-hour observations for up to 365 days. Security traffic counts are retained by account for about 24 hours and by route for 30 days. Unfriend delivery events retain both FVX IDs and a request token for up to 15 days; no message text or GPS data. See RULES-AND-PRIVACY.txt for the additional data-processing notice.');const pendingRemovals=state.removals.filter(x=>x.account===state.profile.registry?.id);if(pendingRemovals.length)note(c,pendingRemovals.length+' friend removal(s) waiting for server synchronization.');const f=card(p,'Friends · '+state.friends.length);if(!state.friends.length)note(f,'No accepted friends yet.');for(const r of state.friends){const row=el('div',null,'fc-item');row.append(el('strong',who(r)),el('small',format(r.number)),Object.assign(el('small',net?.online(r.id)?'Online':'Offline'),{className:'fc-presence'}));row.lastChild.dataset.fvxPeer=r.id;row.append(button('Messages',()=>{if(options.openMessages){options.openMessages(r.id);return;}appMode='messages';tab='messages';peer=r.id;notifications?.view('messages');render();schedulePump();}),button('Unfriend',()=>ask('Remove '+who(r)+' from both friends lists? Existing messages stay on this device. The server will retain the sender and recipient FVX IDs and removal event for up to 15 days to deliver this even when offline.',()=>removeFriend(r)),'danger'),button('Block',()=>ask('Block '+who(r)+' on this device?',()=>commit(d=>{d.blocked.push(r);d.friends=d.friends.filter(x=>x.id!==r.id);d.outbox=d.outbox.filter(x=>x.peer!==r.id);d.responses=d.responses.filter(x=>x.peer!==r.id);d.reads=d.reads.filter(x=>x.peer!==r.id);d.outgoing=d.outgoing.filter(x=>x.peer!==r.id);net?.closePeer(r.id);},'User blocked locally.'))));f.append(row);}}
    function requests(p){const a=card(p,'Incoming Requests · '+state.incoming.length);if(!state.incoming.length)note(a,'No incoming requests.');for(const r of state.incoming){const row=el('div',null,'fc-item');row.append(el('strong',who(r)),el('small',format(r.number)));for(const accept of [true,false])row.append(button(accept?'Accept':'Decline',()=>commit(d=>{d.incoming=d.incoming.filter(x=>x.id!==r.id);if(accept&&!d.friends.some(x=>x.id===r.id)){d.friends.push({...r,at:Date.now()});d.formerFriends=d.formerFriends.filter(x=>x.id!==r.id);}if(netId(r.id)&&packetId(r.requestId))d.responses.push({id:uid(),peer:r.id,number:r.number,request:r.requestId,accept,at:Date.now()});},'Decision saved; delivery pending.')));a.append(row);}const b=card(p,'Outgoing Requests · '+state.outgoing.length);if(!state.outgoing.length)note(b,'No pending requests.');for(const r of state.outgoing){const row=el('div',null,'fc-item');row.append(el('strong',format(r.number)),el('small',r.status==='delivered'?'Delivered · awaiting decision':'Pending · not delivered'));if(r.status!=='delivered'){const diag=el('small',netId(r.peer)?net?.diagnostic(r.peer)||'Waiting for connection':'Resolving registered number…','fc-note');if(netId(r.peer))diag.dataset.fvxDiagnostic=r.peer;row.append(diag);row.append(button('Retry P2P',async()=>{if(!net?.ready()){showMessage('Connect Communication first.',true);return;}if(!netId(r.peer)){lookupAttempts.delete(r.id);schedulePump();showMessage('Retrying number lookup.');return;}const found=await net.lookup(r.number);if(!found||found.id!==r.peer){showMessage('Original recipient is unavailable or number changed.',true);return;}if(!found.online){showMessage('Recipient is offline.',true);return;}if(!net.retry(r.peer,r.number)){showMessage('P2P attempt already active or cooling down (30s).');}else showMessage('Retrying direct connection.');schedulePump();}));}row.append(button('Cancel',()=>commit(d=>{d.outgoing=d.outgoing.filter(x=>x.id!==r.id);},'Request removed locally.')),button('Block',()=>commit(d=>{d.outgoing=d.outgoing.filter(x=>x.id!==r.id);d.blocked.push({id:r.id,number:r.number});},'Number blocked locally.')));b.append(row);}}
    function messageManager(p){
      const c=card(p,'Manage Messages');
      note(c,'Select saved messages to delete from this device. Other players keep their copies. Pending messages are not affected.');
      const scope=el('select');for(const [v,t] of [['conversation','Current conversation'],['all','All saved messages']]){if(v==='conversation'&&!peer)continue;const o=el('option',t);o.value=v;scope.append(o);}scope.value=peer?deleteScope:'all';label(c,'Show messages',scope);
      scope.addEventListener('change',()=>{deleteScope=scope.value;selectedMessages.clear();render();});
      const list=state.messages.filter(m=>scope.value==='all'||m.peer===peer);const keys=new Set(list.map(messageKey));for(const k of selectedMessages)if(!keys.has(k))selectedMessages.delete(k);
      const count=el('p','','fc-note');const del=button('Delete selected',()=>{const chosen=new Set(selectedMessages);if(!chosen.size)return;ask('Delete '+chosen.size+' selected message'+(chosen.size===1?'':'s')+' from this device only? This cannot be undone.',async()=>{if(working){showMessage('Another save is in progress. Retry deletion.',true);return;}if(await commit(d=>{d.messages=d.messages.filter(m=>!chosen.has(messageKey(m)));},'Selected messages deleted locally.')){stopManaging();if(peer&&!state.messages.some(m=>m.peer===peer)&&!state.outbox.some(m=>m.peer===peer))peer='';render();}});},'danger');
      function update(){count.textContent=selectedMessages.size+' selected';del.disabled=working||!selectedMessages.size;}
      c.append(button('Select all',()=>{for(const k of keys)selectedMessages.add(k);render();}),button('Deselect all',()=>{selectedMessages.clear();render();}));
      if(!list.length)note(c,'No saved messages.');
      for(const m of list){const row=el('div',null,'fc-item'),check=el('input');check.type='checkbox';check.checked=selectedMessages.has(messageKey(m));check.className='fc-notify-check';const friend=state.friends.find(r=>r.id===m.peer);label(row,(m.direction==='in'?'Received':'Sent')+' · '+(friend?who(friend):'Conversation'),check);row.append(el('div',m.text,'fc-message'));check.addEventListener('change',()=>{if(check.checked)selectedMessages.add(messageKey(m));else selectedMessages.delete(messageKey(m));update();});c.append(row);}
      c.append(count,del,button('Done',()=>{stopManaging();render();}));update();
    }
    function messages(p){if(manageMessages){messageManager(p);return;}const c=card(p,'Messages');const all=[...state.friends,...state.formerFriends.filter(x=>!state.friends.some(f=>f.id===x.id))];c.append(button('Manage Messages',()=>{manageMessages=true;deleteScope=peer?'conversation':'all';selectedMessages.clear();render();}));if(!all.length){note(c,'No conversations. Add and connect with a friend first.');note(c,'Enable Communication in Contacts Settings. Both players must be online to receive messages.');return;}if(!all.some(r=>r.id===peer))peer='';
      if(!peer){
        const conversations=conversationRows(state).sort((a,b)=>(b.last?.at||0)-(a.last?.at||0)||who(a.r).localeCompare(who(b.r)));
        if(!conversations.length){note(c,'No saved or pending conversations. Open Friends to start a new conversation.');return;}
        note(c,'Conversations');
        for(const {r,last,unread} of conversations){
          const row=button('',()=>{peer=r.id;render();schedulePump();},'fc-conversation');row.setAttribute('aria-label','Open conversation with '+who(r)+(unread?' · '+unread+' unread':''));
          const top=el('span',null,'fc-conv-top');top.append(el('strong',who(r)));if(unread)top.append(el('span',unread>99?'99+':String(unread),'fc-conv-badge'));row.append(top);
          const meta=el('span',null,'fc-conv-meta');meta.append(el('small',format(r.number)));const former=!state.friends.some(f=>f.id===r.id);const status=el('small',former?'Connection Broken':net?.online(r.id)?'Online':'Offline');if(!former)status.dataset.fvxPeer=r.id;meta.append(status);row.append(meta);
          const snippet=last?(last.direction==='out'?'You: ':'')+(last.pending?'[Pending] ':'')+chars(last.text,80):'No messages yet';row.append(el('span',snippet,'fc-conv-preview'));
          if(last?.at)row.append(el('small',new Date(last.at).toLocaleString([], {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}),'fc-conv-time'));c.append(row);
        }return;
      }
      const current=all.find(r=>r.id===peer);c.append(button('← All conversations',()=>{peer='';render();}));const heading=el('div',null,'fc-item');heading.append(el('strong',who(current)),el('small',format(current.number)));c.append(heading);
      const target=peer;
      if(state.messages.some(m=>m.peer===target&&m.direction==='in'&&!m.readQueued)){const readButton=button('Mark as read',async()=>{if(await commit(d=>{markLocalRead(d,target);flushReadReceipts(d,Date.now());},'Conversation marked as read.'))refreshMessageTabBadge();});readButton.dataset.fvxMarkRead=target;c.append(readButton);}
      const list=state.messages.filter(m=>m.peer===target);
      const pending=state.outbox.filter(m=>m.peer===target);
      const timeline=[...list,...pending.map(m=>({...m,direction:'out',pending:true}))].sort((a,b)=>(a.at||0)-(b.at||0));
      const log=el('div',null,'fc-chat-log');log.setAttribute('aria-label','Conversation history');
      if(!timeline.length)note(log,'No saved messages.');
      let previousDay='';
      for(const m of timeline){
        const date=new Date(m.at||0),day=m.at&&Number.isFinite(date.getTime())?date.toLocaleDateString():'';
        if(day&&day!==previousDay){log.append(el('div',day,'fc-chat-day'));previousDay=day;}
        const out=m.direction==='out',row=el('div',null,'fc-chat-row '+(out?'fc-chat-out':'fc-chat-in'));
        const bubble=el('div',null,'fc-chat-bubble');
        if(m.pin&&validPin(m.pin)){bubble.classList.add('fc-chat-pin');bubble.append(el('small','⌖ Shared GPS pin','fc-chat-pin-label'),el('div',m.pin.city+' #'+m.pin.cityN,'fc-message'));}
        else bubble.append(el('div',m.text,'fc-message'));
        const meta=el('div',null,'fc-chat-meta');
        if(day)meta.append(el('span',date.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})));
        if(out)meta.append(el('span',m.pending?'Pending':m.status==='read'?'✓✓ Read':m.status==='delivered'?'✓✓ Delivered':'✓ Sent',m.status==='read'?'fc-chat-read':''));
        bubble.append(meta);row.append(bubble);log.append(row);
      }
      c.append(log);
      if(!state.friends.some(x=>x.id===target)){note(c,'Connection Broken · Previous messages are read-only. Send a new Friend Request to reconnect.');return;}
      const t=el('textarea');t.rows=3;t.maxLength=500;t.placeholder='Write a message (250 characters)';const counter=el('small','0/250');t.addEventListener('input',()=>{t.value=chars(t.value,250);counter.textContent=Array.from(t.value).length+'/250';});c.append(t,counter,button('Send Message',()=>{const text=chars(t.value.trim(),250),now=Date.now();if(!text)return;if(state.outbox.length>=200){showMessage('Pending queue is full.',true);return;}const recent=state.sentAt.filter(x=>now-x<POLICY.messageWindow);const wait=Math.max(0,POLICY.messageCooldown-(now-(recent.at(-1)||0)),recent.length>=POLICY.messageLimit?POLICY.messageWindow-(now-recent[0]):0);if(wait>0){showMessage('Message cooldown: '+Math.ceil(wait/1000)+'s remaining.',true);return;}void commit(d=>{d.sentAt=[...recent,now];d.outbox.push({id:uid(),peer:target,text,at:now});},'Message queued; waiting for delivery.');},'primary'));const pins=(options.listPins?.()||[]).filter(validPin);if(pins.length){const select=el('select');for(const [i,pin] of pins.entries()){const o=el('option',pin.city+' #'+pin.cityN);o.value=String(i);select.append(o);}label(c,'Share saved GPS pin',select);c.append(button('Send GPS Pin',()=>{const pin=pins[Number(select.value)],now=Date.now();if(!pin||!validPin(pin))return;if(now-(state.lastLocation||0)<POLICY.locationCooldown){showMessage('GPS cooldown: 10 seconds.',true);return;}if(state.outbox.length>=200){showMessage('Pending queue is full.',true);return;}void commit(d=>{d.lastLocation=now;d.outbox.push({id:uid(),peer:target,text:pinText(pin),pin,at:now});},'GPS pin queued; waiting for delivery.');}));}
      // Keep all received-pin actions out of the timeline. Match the marker importer by city and position.
      const samePin=(a,b)=>a.city===b.city&&Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<1;
      const shared=[];
      for(const m of list)if(m.direction==='in'&&validPin(m.pin)&&!shared.some(p=>samePin(p,m.pin)))shared.push(m.pin);
      if(shared.length){
        const panel=el('details',null,'fc-chat-actions');panel.append(el('summary','Received GPS pins · '+shared.length));
        const rows=el('div',null,'fc-chat-action-list');panel.append(rows);c.append(panel);
        for(const pin of shared){
          const row=el('div',null,'fc-chat-action-row'),name=el('span',pin.city+' #'+pin.cityN);
          const saved=()=> (options.listPins?.()||[]).filter(validPin).some(p=>samePin(p,pin));
          const action=button(saved()?'Saved ✓':'Save GPS Pin',()=>{
            if(saved()){action.textContent='Saved ✓';action.disabled=true;return;}
            saveReceivedPin(pin);
          });action.disabled=working||saved();row.append(name,action);rows.append(row);
        }
      }
      if(pending.length){
        const panel=el('details',null,'fc-chat-actions');panel.append(el('summary','Pending messages · '+pending.length));
        const rows=el('div',null,'fc-chat-action-list');panel.append(rows);c.append(panel);
        for(const m of pending){const row=el('div',null,'fc-chat-action-row');row.append(el('span',chars(m.text,80)),button('Cancel',()=>ask('Cancel this pending message?',()=>commit(d=>{d.outbox=d.outbox.filter(x=>x.id!==m.id);},'Pending message removed.'))));rows.append(row);}
      }
    }
    function settings(p){registrationSettings(p);settingsLegal(p);if(adminPin){const share=card(p,'Game-map position sharing · Optional');note(share,shareConsentText);const row=el('label',null,'fc-label fc-check');row.style.cssText='flex-direction:row;align-items:center;gap:8px;cursor:pointer';const toggle=el('input');toggle.type='checkbox';toggle.checked=shareChosen();toggle.disabled=!privacyReady()||working;toggle.style.cssText='width:18px;min-width:18px;accent-color:#54dbc3';row.append(toggle,el('span','Allow owner to view my in-game position'));share.append(row);toggle.addEventListener('change',async()=>{const enabled=toggle.checked;shareInhibit=true;if(!enabled)adminPin.setShare(false);const ok=await commit(d=>{if(d.profile.privacy?.version!==PRIVACY_VERSION||!d.profile.registry?.id)throw Error('Accept current Rules & Privacy first.');d.profile.privacy.shareMap=enabled;d.profile.privacy.shareAccount=d.profile.registry.id;},enabled?'Optional sharing enabled.':'Optional sharing disabled.');shareInhibit=!ok;syncShare();render();});const d=el('p',adminPin.shareStatus(),'fc-note');d.dataset.fvxPinDebug='share';share.append(d);if(!privacyReady())note(share,'Accept the current Rules & Privacy and connect before enabling sharing.');}const k=card(p,'Blocked Users · '+state.blocked.length);if(!state.blocked.length)note(k,'No blocked users.');for(const r of state.blocked){const row=el('div',null,'fc-item');row.append(el('strong',who(r)),button('Unblock',()=>commit(d=>{d.blocked=d.blocked.filter(x=>x.id!==r.id);},'User unblocked locally.')));k.append(row);}}
    function messageSettings(p){const c=card(p,'Message Settings');const s=el('select');for(const [v,t] of [['20','20 messages (Default)'],['50','50 messages'],['unlimited','Unlimited']]){const o=el('option',t);o.value=v;s.append(o);}s.value=String(state.limit);label(c,'History limit per conversation',s);s.addEventListener('change',()=>{const v=s.value==='unlimited'?'unlimited':Number(s.value);const run=()=>commit(d=>{d.limit=v;prune(d);},'History limit saved locally.');if(v==='unlimited')ask('Unlimited history may increase local storage usage over time. Continue?',run);else if(state.messages.length&&v!==state.limit)ask('Apply this limit? Older messages may be deleted locally.',run);else void run();});if(state.limit==='unlimited')note(c,'Warning: unlimited history is still limited by the browser storage quota.');note(c,'Cloud storage: registry, privacy records and optional supported backup data. Pending messages and friend requests are not counted in the history limit.');const b=card(p,'Anti-Spam');note(b,'Always on · 2s message cooldown · 15 messages/min · 250 characters · 30s friend request cooldown. Presence updates every 60s; reconnect backoff up to 60s. GPS sharing: one saved pin every 10s. No automatic location sharing.');}
    let smartContactNav=null,smartContactSignature="";
    function render(){if(policyPending()){gate={kind:'policy-update'};confirmAction=null;promptPolicy();}else if(gate?.kind==='policy-update')gate=null;concealId();for(const child of [...root.children])if(child!==smartContactNav?.wrap)child.remove();const banner=el('div',registryLabel(),'fc-banner');if(!state){if(smartContactNav){smartContactNav.close();smartContactNav.wrap.hidden=true;}root.append(banner);note(root,error?notice:'Loading local contacts…');if(error)root.append(button('Retry',open));return;}const entries=appMode==='messages'?[['messages','Messages'],['messageSettings','Settings']]:[['profile','My Profile'],['friends','Friends'],['requests','Requests'],['settings','Settings']];const signature=entries.map(x=>x[0]).join('|');if(!smartContactNav){const nav=el('div',null,'fc-nav');root.append(nav);smartContactNav=globalThis.__frontvexSmartNav.mount(nav);}if(smartContactNav.wrap.parentNode!==root)root.prepend(smartContactNav.wrap);const showNav=entries.length>=2&&!gate;smartContactNav.wrap.hidden=!showNav;if(!showNav)smartContactNav.close();root.append(banner);const nav=smartContactNav.options;if(smartContactSignature!==signature){smartContactSignature=signature;nav.replaceChildren();for(const [k,t] of entries){const b=button(t,()=>navigate(k));b.disabled=false;b.dataset.smartSection=k;nav.append(b);}}for(const [k,t] of entries){const b=Array.from(nav.children).find(x=>x.dataset.smartSection===k);const count=k==='requests'?state.incoming.length:k==='messages'?state.messages.filter(m=>m.direction==='in'&&!m.readQueued).length:0;b.disabled=false;const label=t+(count?' ('+count+')':'');if(b.textContent!==label)b.textContent=label;const selected=String(k===tab);if(b.getAttribute('aria-pressed')!==selected)b.setAttribute('aria-pressed',selected);}smartContactNav.update();if(expiryStatus())note(root,expiryStatus());root.append(el('p','Communication: '+(net?.status()||'Offline'),'fc-note fc-net-status'));const n=el('div',notice,'fc-notice');n.setAttribute('role','status');n.dataset.error=String(error);root.append(n);if(gate){legalView(root);return;}if(confirmAction?.pin){renderPinChoice(confirmAction);return;}if(confirmAction){const a=confirmAction,c=card(root,'Confirm');note(c,a.t);c.append(button('Confirm',a.fn,'danger'),button('Cancel',()=>{confirmAction=null;render();}));return;}const body=el('div');root.append(body);({profile,friends,requests,messages,settings,messageSettings})[tab](body);}
    async function open(target,conversation=''){if(target){stopManaging();appMode=target==='messages'?'messages':'contacts';smartContactNav?.close();gate=null;tab=registrationReset&&target==='profile'?'settings':target;peer=target==='messages'?conversation:'';confirmAction=null;}if(state){render();maybeRenew();schedulePump();return;}if(loading)return loading;error=false;render();loading=(async()=>{try{const r=await storage.get(KEY),d=r?.[KEY];if(d?.version===1&&d.profile?.id){state=normalize(d);registrationReset=state.registrationReset===true;if(registrationReset&&tab==='profile')tab='settings';}else{const fresh=initial();await storage.set({[KEY]:fresh});state=fresh;}notice='';await resumeVerification();if(state?.profile.registry?.id&&!privacyReady()&&!state.profile.privacy?.pendingWithdrawal){registryCheckPending=true;void checkRegistryAfterDisconnect();}}catch(e){error=true;notice='Cannot read or save local contacts. '+(e?.message||'');}finally{loading=null;render();if(state?.communicationEnabled&&privacyReady())net?.setEnabled(true);promptPolicy();maybeRenew();}})();return loading;}
    // Check only while the game tab exists, and only after explicit registry activation.
    void open();window.addEventListener('pageshow',async e=>{if(e.persisted&&state&&!working){working=true;try{await resumeVerification();}finally{working=false;render();}}});setInterval(maybeRenew,60000);const presencePulse=()=>{promptPolicy();syncShare();redrawNetwork();void checkRegistryAfterDisconnect();if(state?.communicationEnabled&&privacyReady())net?.tick(pendingPeers());schedulePump();};setInterval(presencePulse,2500);doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)presencePulse();});window.addEventListener('focus',presencePulse);
    storage.onChanged?.((changes,area)=>{if(area!=='local'||!changes[KEY]||working||!state)return;const d=changes[KEY].newValue;if(d?.version!==1||!d.profile?.id)return;const changed=JSON.stringify(state)!==JSON.stringify(d);if(!changed)return;const previousReceipt=state.profile.privacy?.receipt;state=normalize(d,state);const receipt=state.profile.privacy?.receipt;if(requiredPolicyVersion===PRIVACY_VERSION&&receipt?.version===PRIVACY_VERSION&&receipt.status==='accepted'&&receipt.at!==previousReceipt?.at)serverPolicyBlocked=false;syncShare();registrationReset=state.registrationReset===true;if(registrationReset&&tab==='profile')tab='settings';if(!privacyReady()||!state.communicationEnabled)net?.setEnabled(false);else if(!net?.ready())net?.setEnabled(true);if(tab==='settings'||tab==='profile'||tab==='messages'||tab==='requests'||tab==='friends')render();});
    return Object.freeze({open,feedChanged:()=>net?.feedChanged?.(),hideId:()=>concealId(),racing:Object.freeze({friends:()=>state?.communicationEnabled&&privacyReady()?(state.friends||[]).filter(f=>netId(f.id)&&!blocked(state,f.id,f.number)).map(f=>({id:f.id,number:f.number,username:f.username,online:!!net?.online(f.id)})):[],send:(id,m)=>{const f=state?.friends.find(x=>x.id===id);if(!carFeedActive()||!state?.communicationEnabled||!privacyReady()||!f||blocked(state,id,f.number)||!net?.ready())return false;net.ensure(id,f.number);return net.transmit(id,m);}})});
  }
  Object.defineProperty(globalThis,'__frontvexContacts',{value:Object.freeze({mount}),configurable:false,writable:false});
})();
