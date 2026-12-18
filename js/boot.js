/* ស៊ុម Suum · js/boot.js — start-up: first render, shared files and links, service worker, restore the last scene. */
/* Boot */
applyTh();renderBrand();renderScenes();sync();commit();updateTabArrows();requestAnimationFrame(tick);applyLang();
try{const q=new URLSearchParams(location.search),shared=[q.get('url'),q.get('text'),q.get('title')].join(' ').match(/https?:\/\/\S+/);
  if(shared){$('#shotUrl').value=shared[0];say('Shared link ready — press Capture or Live')}
  const nShared=+q.get('shared')||0;
  if(nShared&&'caches' in window){
    caches.open('suum-share').then(async c=>{
      const files=[];
      for(let i=0;i<nShared;i++){const r=await c.match('shared/'+i);if(!r)continue;const b=await r.blob();files.push(new File([b],decodeURIComponent(r.headers.get('x-name')||'shared.png'),{type:b.type}));await c.delete('shared/'+i)}
      if(files.length){addImages(files);say(files.length+' shared image'+(files.length>1?'s':'')+' added')}
    }).catch(()=>{});
  }
  if(shared||nShared)history.replaceState(null,'',location.pathname+location.hash)}catch(_){}
/* offline support: cache the app shell (needs http/https, not file://) */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
let hashScene=false;try{const hm=location.hash.match(/s=(.+)/);if(hm){hashScene=true;restoreState(decodeURIComponent(escape(atob(hm[1]))))}}catch(_){}
(hashScene?Promise.resolve(false):autoRestore()).catch(()=>false).then(restored=>{AUTO.ready=true;if(!restored&&!hashScene)maybeTour()});
