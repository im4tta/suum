/* ស៊ុម Suum · js/project.js — First-run guide, autosave (IndexedDB) and .suum project files.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   FIRST-RUN GUIDE — three short steps, shown once (and from "Show the guide again")
   ========================================================================== */
const TOUR=[
  {t:'Welcome to ស៊ុម Suum',x:'Turn a screenshot into a polished device mockup, GIF, video or store listing. Everything stays in your browser.',target:null,sample:true},
  {t:'Add your screenshot',x:'Tap the + button, drop a file on the preview, or paste a link in the Screens tab. Pick a device in the Devices tab first if you like.',
    target:()=>matchMedia('(max-width:860px)').matches?$('#mAdd'):$('#drop')},
  {t:'Style it, then export',x:'Use the tabs to change colours, stickers, 3D, motion and more. When you are happy, Export is at the top right.',target:()=>$('#expTop')}
];
let tourI=0,tourHl=null;
function tourSet(i){
  tourI=i;const st=TOUR[i];
  if(tourHl){tourHl.classList.remove('tour-hl');tourHl=null}
  $('#tourStep').textContent=(i+1)+' / '+TOUR.length;
  $('#tourTitle').textContent=st.t;$('#tourText').textContent=st.x;
  $('#tourSample').hidden=!st.sample;
  $('#tourNext').textContent=i===TOUR.length-1?'Done':'Next';
  const el=st.target&&st.target();if(el){el.classList.add('tour-hl');tourHl=el}
  $('#tourNext').focus({preventScroll:true});
}
function startTour(){$('#tour').hidden=false;tourSet(0)}
function endTour(){
  if(tourHl){tourHl.classList.remove('tour-hl');tourHl=null}
  $('#tour').hidden=true;try{localStorage.setItem('fk-tour','1')}catch(_){}
}
function loadSampleScene(){
  S.slots=preset(1);S.slots[0].dev='i18p';S.n=1;S.sel=0;S.fx={type:1,amount:40};
  addLottie(lottieSample(),'Sample · pulse');say('Sample scene loaded');
}
function maybeTour(){try{if(localStorage.getItem('fk-tour'))return}catch(_){return}startTour()}
$('#tourNext').onclick=()=>tourI>=TOUR.length-1?endTour():tourSet(tourI+1);
$('#tourSkip').onclick=endTour;
$('#tourSample').onclick=()=>{loadSampleScene();tourSet(1)};
$('#replayTour').onclick=startTour;

/* ==========================================================================
   AUTOSAVE — the scene, its screenshots and stickers survive a reload (IndexedDB, this browser only)
   ========================================================================== */
const AUTO={ready:false,timer:0,blobs:new Map()};
const clipsFrom=list=>(list||[]).filter(c=>c&&c.blob).map(c=>{const url=URL.createObjectURL(c.blob);return{name:c.name,url,blob:c.blob,el:clipEl(url)}});
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('suum',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
const idbGet=k=>idb().then(db=>new Promise((res,rej)=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}));
const idbSet=(k,v)=>idb().then(db=>new Promise((res,rej)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)}));
const idbDel=k=>idb().then(db=>new Promise((res,rej)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)}));
async function autoSave(){
  if(!AUTO.ready||!('indexedDB' in window))return;
  try{
    const st=JSON.parse(sceneState()),blobs=[];
    for(const im of st.images){let b=AUTO.blobs.get(im.url);if(!b){b=await (await fetch(im.url)).blob();AUTO.blobs.set(im.url,b)}blobs.push(b)}
    st.images=st.images.map(i=>({name:i.name}));
    st.bgMedia={...st.bgMedia,type:'none',url:''};   /* backdrop media is session-only */
    st.vid={...st.vid,active:0,playing:0};
    await idbSet('scene',{v:1,t:Date.now(),state:st,blobs,lotties:S.lotties.map(l=>({name:l.name,json:l.json})),clips:S.clips.map(c=>({name:c.name,blob:c.blob}))});
  }catch(_){}
}
const autoSoon=()=>{if(!AUTO.ready)return;clearTimeout(AUTO.timer);AUTO.timer=setTimeout(autoSave,900)};
async function autoRestore(){
  try{
    const rec=await idbGet('scene');if(!rec||!rec.state)return false;
    const st=rec.state;
    st.images=rec.blobs.map((b,i)=>{const url=URL.createObjectURL(b);AUTO.blobs.set(url,b);return{url,name:(st.images[i]||{}).name||'image'}});
    S.lotties=rec.lotties||[];keepLot=true;S.clips=clipsFrom(rec.clips);
    await restoreState(JSON.stringify(st));S.vid.active=0;S.vid.playing=0;renderClips();sync();
    say('Restored your last scene');return true;
  }catch(_){try{await idbDel('scene')}catch(__){}return false}
}
addEventListener('visibilitychange',()=>{if(document.hidden)autoSave()});
addEventListener('pagehide',()=>autoSave());
$('#newScene').onclick=async()=>{AUTO.ready=false;clearTimeout(AUTO.timer);try{await idbDel('scene')}catch(_){}location.href=location.pathname};

/* ==========================================================================
   PROJECT FILE — everything in the scene in one .suum file (screenshots, stickers, Lottie, settings)
   ========================================================================== */
const blobToB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(b)});
const b64ToBlob=(b64,type)=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:type||'image/png'})};
async function exportProject(){
  try{
    const st=JSON.parse(sceneState()),imgs=[];
    for(const im of st.images){const b=await (await fetch(im.url)).blob();imgs.push({name:im.name,type:b.type||'image/png',data:await blobToB64(b)})}
    st.images=imgs.map(i=>({name:i.name}));st.bgMedia={...st.bgMedia,type:'none',url:''};st.vid={...st.vid,active:0,playing:0};
    const clips=[];for(const c of S.clips)clips.push({name:c.name,type:c.blob.type||'video/mp4',data:await blobToB64(c.blob)});
    const proj={format:'suum-project',v:1,saved:new Date().toISOString(),state:st,images:imgs,lotties:S.lotties.map(l=>({name:l.name,json:l.json})),clips};
    const blob=new Blob([JSON.stringify(proj)],{type:'application/json'}),a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='suum-project.suum';a.click();
    say('Saved suum-project.suum · '+(blob.size/1048576).toFixed(1)+' MB');
  }catch(e){say('Couldn’t save the project file')}
}
async function openProject(file){
  try{
    const proj=JSON.parse(await file.text());
    if(!proj||proj.format!=='suum-project'||!proj.state)throw new Error('format');
    const st=proj.state;
    st.images=(proj.images||[]).map(i=>({url:URL.createObjectURL(b64ToBlob(i.data,i.type)),name:i.name}));
    S.lotties=proj.lotties||[];keepLot=true;
    S.clips=clipsFrom((proj.clips||[]).map(c=>({name:c.name,blob:b64ToBlob(c.data,c.type)})));
    await restoreState(JSON.stringify(st));S.vid.active=0;S.vid.playing=0;stkFix();renderClips();sync();commit();
    say('Opened '+file.name);
  }catch(e){say('That isn’t a Suum project file')}
}
$('#saveProject').onclick=exportProject;
$('#openProject').onclick=()=>$('#projectFile').click();
$('#projectFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openProject(f)};
