/* Frontvex Smart Popup Navigation — local UI only. */
(()=>{'use strict';
 let active=null,serial=0;const bound=new WeakSet();
 function closeAll(focus=false){if(!active)return false;active.close(focus);return true;}
 function mount(options){
  const doc=options.ownerDocument,root=options.getRootNode();
  const wrap=doc.createElement('div');wrap.className='fv-smart-nav';
  const trigger=doc.createElement('button');trigger.type='button';trigger.className='fv-smart-trigger';trigger.setAttribute('aria-expanded','false');
  const icon=doc.createElement('span');icon.className='fv-smart-hamburger';icon.setAttribute('aria-hidden','true');for(let i=0;i<3;i++)icon.append(doc.createElement('i'));
  const label=doc.createElement('span');label.className='fv-smart-label';const badge=doc.createElement('span');badge.className='fv-smart-badge';badge.hidden=true;
  const chevron=doc.createElement('span');chevron.className='fv-smart-chevron';chevron.setAttribute('aria-hidden','true');chevron.textContent='⌄';trigger.append(icon,label,badge,chevron);
  options.classList.add('fv-smart-options');options.id=options.id||'fv-smart-options-'+(++serial);options.inert=true;options.setAttribute('aria-hidden','true');trigger.setAttribute('aria-controls',options.id);
  options.before(wrap);wrap.append(trigger,options);
  let opened=false;
  const buttons=()=>Array.from(options.children).filter(b=>b.tagName==='BUTTON'&&!b.hidden);
  function update(){let current=null,total=0;for(const b of buttons()){const raw=b.textContent.trim(),m=raw.match(/\s*\((\d+|99\+)\)$/);const n=m?Number.parseInt(m[1],10):0;total+=n;if(b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-current')==='page')current=b;}
   const name=(current?.textContent.trim()||'Choose a section').replace(/\s*\((\d+|99\+)\)$/,'');if(label.textContent!==name)label.textContent=name;badge.hidden=!total;const badgeText=total>99?'99+':String(total);if(badge.textContent!==badgeText)badge.textContent=badgeText;trigger.setAttribute('aria-label','Sections: '+name+(total?' · '+total+' notifications':''));
  }
  function fit(){const port=wrap.closest('.fv-sub,.panel');if(port){const h=Math.max(65,port.clientHeight-wrap.offsetHeight-18);options.style.setProperty('--fv-smart-max',Math.min(350,h)+'px');}}
  function open(){if(!wrap.isConnected||wrap.hidden||!wrap.getClientRects().length)return;if(active&&active!==api)closeAll();fit();opened=true;active=api;wrap.dataset.open='true';trigger.setAttribute('aria-expanded','true');options.inert=false;options.setAttribute('aria-hidden','false');}
  function close(focus=false){const was=opened;opened=false;wrap.dataset.open='false';trigger.setAttribute('aria-expanded','false');if(focus&&was&&wrap.isConnected)trigger.focus({preventScroll:true});options.inert=true;options.setAttribute('aria-hidden','true');if(active===api)active=null;}
  const api={wrap,options,trigger,update,close,open};
  trigger.addEventListener('click',()=>{if(opened)close();else open();});
  trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open();const b=buttons();(e.key==='ArrowDown'?b[0]:b.at(-1))?.focus();}});
  options.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;const b=buttons(),i=b.indexOf(e.target);if(!b.length)return;e.preventDefault();b[e.key==='Home'?0:e.key==='End'?b.length-1:(i+(e.key==='ArrowDown'?1:-1)+b.length)%b.length]?.focus();});
  options.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&options.contains(b)&&!b.disabled)close(false);});
  // Pointer-outside and Escape close the popup; do not make a focused option inert before its click runs.
  const observer=new MutationObserver(update);observer.observe(options,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-selected','aria-pressed','aria-current','hidden']});
  if(root&&root.addEventListener&&!bound.has(root)){bound.add(root);root.addEventListener('pointerdown',e=>{if(active&&!e.composedPath().includes(active.wrap))closeAll();},true);}
  // Closed shadow roots retarget outside events; inside events are handled above.
  if(!bound.has(doc)){bound.add(doc);doc.addEventListener('pointerdown',e=>{if(!active)return;const r=active.wrap.getRootNode();if(!e.composedPath().includes(active.wrap)&&!e.composedPath().includes(r.host))closeAll();},true);}
  update();return api;
 }
 Object.defineProperty(globalThis,'__frontvexSmartNav',{value:Object.freeze({mount,closeAll}),writable:false,configurable:false});
})();
