(()=>{'use strict';
 const send=async(op,extra={})=>{const r=await chrome.runtime.sendMessage({type:'frontvex-character-assets-v1',op,...extra});if(!r?.ok)throw Error(r?.error||'Character storage unavailable');return r;};
 async function read(kind,name){const {size,parts}=await send('info',{kind,name});const bytes=new Uint8Array(size);let offset=0;for(let i=0;i<parts;i++){const {data}=await send('part',{kind,name,index:i});const str=atob(data);for(let j=0;j<str.length;j++)bytes[offset++]=str.charCodeAt(j);}if(offset!==size)throw Error('Incomplete cached asset');return new Response(bytes);}
 globalThis.FrontvexCharacterAssets=Object.freeze({read,status:()=>send('status'),download:kind=>send('download',{kind}),remove:kind=>send('delete',{kind})});
})();
