/* ស៊ុម Suum · js/smart.js — Smart tools (auto-style, cut-out), templates, saved scenes, layers.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   SMART TOOLS — local, offline heuristics (no uploads)
   ========================================================================== */
function hx(r,g,b){return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function sampleImage(img){
  const c=document.createElement('canvas');c.width=c.height=28;const x=c.getContext('2d');x.drawImage(img,0,0,28,28);
  const d=x.getImageData(0,0,28,28).data;let r=0,g=0,b=0,n=0,best=null,bs=-1,lo=255,hi=0;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;r+=d[i];g+=d[i+1];b+=d[i+2];n++;
    const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]),s=mx-mn;
    if(s>bs){bs=s;best=[d[i],d[i+1],d[i+2]]}
    const l=(d[i]+d[i+1]+d[i+2])/3;lo=Math.min(lo,l);hi=Math.max(hi,l);
  }
  if(!n)return{avg:'#EDE4D9',light:'#F5F1EA',dark:'#1B1D22',accent:'#FF5C35'};
  const a=[r/n,g/n,b/n];
  return{avg:hx(...a),light:hx(a[0]*.45+140,a[1]*.45+140,a[2]*.45+140),dark:hx(a[0]*.35,a[1]*.35,a[2]*.35),accent:best?hx(...best):hx(...a),lo,hi};
}
function curImg(){const sl=S.slots[S.sel];return sl&&sl.img!=null?S.images[sl.img]:null}
function autoStyle(){
  const im=curImg();if(!im)return say('Add a screenshot to the selected device first');
  const s=sampleImage(im.img);S.a=s.dark;S.b=s.light;S.bg=-1;S.tr=0;
  S.slots[S.sel].custom=null;S.slots[S.sel].finish=nearestIn(finList(devOf(S.slots[S.sel])),s.accent);sync();commit();say('Auto-styled from screenshot colours');
}
function autoCompose(){
  const im=curImg();if(!im)return say('Add a screenshot first');
  const ar=im.img.naturalWidth/im.img.naturalHeight;
  const dev=ar>1.55?'mbp14':ar<.85?'ip13':'i18p';
  setDev(S.slots[S.sel],dev);S.slots[S.sel].img=S.sel;S.n=1;S.slots=[S.slots[S.sel]];S.sel=0;
  let bi=0,bd=1e9;RAT.forEach((r,i)=>{const d=Math.abs(r[1]/r[2]-ar);if(d<bd){bd=d;bi=i}});S.ratio=bi;
  S.slots[0].iscale=1;S.slots[0].ix=0;S.slots[0].iy=0;sync();commit();say('Composed for a '+ar.toFixed(2)+' screenshot');
}
function replaceSlotImage(url,name){
  const sl=S.slots[S.sel],idx=sl.img;if(idx==null)return;
  const im=new Image();im.onload=()=>{S.images[idx]={url,img:im,name:name||'edited'};renderShots();sync();say('Image updated')};im.src=url;
}
function removeBg(){
  const im=curImg();if(!im)return say('Add a screenshot first');
  const W=Math.min(900,im.img.naturalWidth),H=Math.round(im.img.naturalHeight*W/im.img.naturalWidth);
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(im.img,0,0,W,H);
  const d=x.getImageData(0,0,W,H),p=d.data;
  const at=(a,b)=>{const o=(b*W+a)*4;return[p[o],p[o+1],p[o+2]]};
  const targets=[at(2,2),at(W-3,2),at(2,H-3),at(W-3,H-3)];
  const seen=new Uint8Array(W*H),stack=[0,W-1,(H-1)*W,H*W-1];
  while(stack.length){const idx=stack.pop();if(idx<0||idx>=W*H||seen[idx])continue;seen[idx]=1;
    const o=idx*4,r=p[o],g=p[o+1],b=p[o+2];
    if(!targets.some(t=>Math.abs(r-t[0])+Math.abs(g-t[1])+Math.abs(b-t[2])<135))continue;
    p[o+3]=0;const px=idx%W,py=(idx/W)|0;
    if(px>0)stack.push(idx-1);if(px<W-1)stack.push(idx+1);if(py>0)stack.push(idx-W);if(py<H-1)stack.push(idx+W);
  }
  x.putImageData(d,0,0);replaceSlotImage(c.toDataURL('image/png'),'cutout.png');
}
function upscale2(){
  const im=curImg();if(!im)return say('Add a screenshot first');
  const W=im.img.naturalWidth*2,H=im.img.naturalHeight*2;
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(im.img,0,0,W,H);
  replaceSlotImage(c.toDataURL('image/png'),'upscaled.png');
}
function suggestCap(){
  const d=DEV.find(z=>z.id===S.slots[S.sel].dev)||DEV[0];
  const s=curImg()?sampleImage(curImg().img):{accent:'#FF5C35'};
  const lines=[d.n+' — made for moments like this.', 'Designed to be seen.', 'Every detail, beautifully framed.', 'A clearer way to show your work.', 'Built for the way you create.', 'Looks good from every angle.'];
  const h=parseInt(s.accent.slice(1),16);S.vid.title=lines[h%lines.length];
  S.vid.sub=S.brand.logo+' · '+new Date().toLocaleDateString();sync();say('Caption suggested');
}
['autoStyle','autoCompose','removeBg','upscale','suggestCap'].forEach(id=>$('#'+id).onclick=window[id]);
$('#autoAll').onclick=()=>{try{autoStyle();}catch(_){}try{suggestCap();}catch(_){}try{upscale2();}catch(_){}say('Auto pass complete')};

/* Template gallery: ready layouts for store listings, social posts and video.
   Each card is a live preview drawn with your own screens; applying one keeps your screens on the new devices. */
const ON3D=(sl,ry,rx)=>({...sl,ry,rx:rx||0,rz:0});
const TEMPLATES=[
 {n:'Store hero',c:'store',mk:()=>{S.target=[1320,2868];S.slots=[{...slot('i18p'),s:1.02}];S.a='#FFB49A';S.b='#FF5C35';S.store.on=1;S.store.pos=0}},
 {n:'Store tilt',c:'store',mk:()=>{S.target=[1320,2868];S.slots=[{...slot('i18p'),x:.1,y:.08,s:1.2,r:-9}];S.a='#12203A';S.b='#2B4870';S.dark=1;S.store.on=1;S.store.pos=0}},
 {n:'Store pair',c:'store',mk:()=>{S.target=[1320,2868];S.slots=[{...slot('i18p'),x:-.17,y:.04,s:.86,r:-6},{...slot('i18p'),x:.19,y:.1,s:.86,r:6,finish:2}];S.a='#EDE4D9';S.b='#C9BBA9';S.store.on=1;S.store.pos=0}},
 {n:'Play feature',c:'store',mk:()=>{S.target=[1080,1920];S.slots=[{...slot('p9p'),s:1}];S.a='#0E2E2A';S.b='#1F665A';S.dark=1;S.store.on=1;S.store.pos=1}},
 {n:'Product Hunt',c:'social',mk:()=>{S.target=[1270,760];S.slots=[{...slot('mbp16'),x:-.02,y:.02,s:.95},{...slot('i18p'),x:.2,y:.12,s:.62}];S.a='#F6F3EC';S.b='#DCD5C7';S.store.on=1;S.store.pos=1}},
 {n:'Link preview',c:'social',mk:()=>{S.target=[1200,630];S.slots=[{...slot('br'),s:1}];S.a='#1B1D22';S.b='#3A3F4A';S.dark=1;S.store.on=1;S.store.pos=0}},
 {n:'Instagram story',c:'social',mk:()=>{S.target=[1080,1920];S.slots=[{...slot('i18p'),s:1.05,r:-3}];S.a='#FFB49A';S.b='#FF5C35';S.fx={type:2,amount:50}}},
 {n:'YouTube thumbnail',c:'social',mk:()=>{S.target=[1280,720];S.slots=[ON3D({...slot('i18p'),s:1},-28,8)];S.d3={on:1,depth:45,mode:'yaw'};S.a='#12203A';S.b='#2B4870';S.dark=1;S.store.on=1;S.store.pos=0}},
 {n:'Feature callout',c:'social',mk:()=>{S.ratio=0;S.slots=[{...slot('i18p'),x:.12,s:.95}];S.a='#E9D9C6';S.b='#B9906B';
   S.notes=[{type:'text',x:.06,y:.2,text:'New: one-tap export',color:'#FF5C35',size:3.4,style:1},{type:'arrow',x:.24,y:.26,x2:.4,y2:.42,color:'#1B1D22',size:3},{type:'badge',x:.72,y:.62,text:'1',color:'#FF5C35',size:3}]}},
 {n:'Showcase',c:'video',mk:()=>{S.slots=[{...slot('i18p'),x:-.22,s:.82,r:-4},{...slot('s26u'),x:.22,s:.82,r:4}];S.a='#EDE4D9';S.b='#C9BBA9';S.vid.motion='zoomIn';S.vid.text=1;S.vid.title='Made to be seen.'}},
 {n:'Story',c:'video',mk:()=>{S.slots=[{...slot('i18p'),s:.95}];S.ratio=3;S.a='#FFB49A';S.b='#FF5C35';S.vid.motion='pulse';S.vid.text=1;S.vid.title='New drop.'}},
 {n:'Launch',c:'video',mk:()=>{S.slots=[{...slot('mbp16'),y:-.12,s:.8},{...slot('i18pm'),y:.3,x:-.2,s:.5},{...slot('w12'),y:.28,x:.22,s:.8}];S.a='#0B1020';S.b='#22304C';S.dark=1;S.vid.motion='orbit';S.vid.text=1;S.vid.title='Introducing.'}},
 {n:'Wall',c:'video',mk:()=>{S.slots=[{...slot('i16p'),x:-.3,y:-.2,s:.6,r:-7},{...slot('p11p'),x:.3,y:-.2,s:.6,r:7},{...slot('s24u'),x:-.3,y:.25,s:.6,r:-5},{...slot('iair2'),x:.3,y:.25,s:.6,r:5}];S.a='#0E2E2A';S.b='#1F665A';S.vid.motion='zoomOut'}},
 {n:'Duo',c:'video',mk:()=>{const p=preset(2);p[0].finish=2;p[1].finish=7;S.slots=p;S.a='#1B1D22';S.b='#3A3F4A';S.dark=1;S.vid.motion='pan'}},
 {n:'Orbit 3D',c:'video',mk:()=>{S.ratio=2;S.slots=[ON3D({...slot('i18p'),x:-.16,s:.9},22,6),ON3D({...slot('s26u'),x:.16,s:.9},-22,6)];S.d3={on:1,depth:35,mode:'yaw'};S.a='#20211F';S.b='#4A4C45';S.dark=1;S.vid.motion='orbit'}},
 {n:'Minimal',c:'video',mk:()=>{S.slots=[{...slot('i15'),s:.9}];S.a='#F8F5EE';S.b='#E0D9CB';S.vid.motion='none';S.vid.text=0;S.vid.mark=0}}
];
const TPL={cat:'all',dirty:true,timer:0};
/* the template on a clean base, with the current screens carried over in order */
function tplApply(t){
  const old=S.slots.filter(s=>!s.hidden),screens=old.map(s=>({img:s.img,clip:s.clip,lot:s.lot,live:s.live}));
  const has=screens.some(s=>s.img!=null||s.clip!=null||s.lot!=null);
  Object.assign(S,{target:null,ratio:1,land:0,tr:0,dark:0,bg:-1,notes:[],noteSel:-1,fx:{type:0,amount:60},d3:{on:0,depth:0,mode:'yaw'}});
  S.store.on=0;t.mk();S.n=S.slots.length;S.sel=0;
  S.slots.forEach((sl,i)=>{
    if(has){const sc=screens[i%screens.length];Object.assign(sl,sc)}
    else if(S.images.length)sl.img=i%S.images.length;
  });
}
const tplKeep=()=>({slots:JSON.parse(JSON.stringify(S.slots)),n:S.n,sel:S.sel,target:S.target,ratio:S.ratio,land:S.land,tr:S.tr,dark:S.dark,bg:S.bg,a:S.a,b:S.b,
  notes:JSON.parse(JSON.stringify(S.notes)),noteSel:S.noteSel,fx:{...S.fx},d3:{...S.d3},store:storeCopy(),vid:{...S.vid},boxes:S.boxes});
function tplPut(k){
  const c=JSON.parse(JSON.stringify({...k,vid:null,boxes:null}));delete c.vid;delete c.boxes;
  Object.assign(S,c);S.boxes=k.boxes;Object.assign(S.vid,k.vid);
}
/* draw every visible card's preview, then put the real scene back exactly as it was */
function tplThumbs(){
  const el=$('#templates');if(!el||el.offsetParent===null){TPL.dirty=true;return}
  TPL.dirty=false;const keep=tplKeep();
  try{
    $$('#templates .tpl').forEach(b=>{
      if(b.hidden)return;const t=TEMPLATES[+b.dataset.i];
      tplPut(keep);S.vid.active=0;S.vid.progress=0;tplApply(t);
      const[w,h]=dim(),L=Math.round(150*Math.min(2,devicePixelRatio||1)),k=L/Math.max(w,h),c=b.querySelector('canvas');
      c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
      try{drawScene(c.getContext('2d'),w,h,k,0)}catch(_){}
    });
  }finally{tplPut(keep);render()}
}
const tplSoon=()=>{TPL.dirty=true;clearTimeout(TPL.timer);TPL.timer=setTimeout(()=>{if(TPL.dirty)tplThumbs()},700)};
function tplFilter(){
  $$('#templates .tpl').forEach(b=>{b.hidden=TPL.cat!=='all'&&b.dataset.c!==TPL.cat});
  $$('#tplCat button').forEach((b,k)=>b.setAttribute('aria-pressed',['all','store','social','video'][k]===TPL.cat?'true':'false'));
}
(function(){
  const el=$('#templates');el.innerHTML='';
  TEMPLATES.forEach((t,i)=>{
    const b=document.createElement('button');b.type='button';b.className='tpl';b.dataset.i=i;b.dataset.c=t.c;
    b.innerHTML='<span class="tpl-pic"><canvas width="1" height="1" aria-hidden="true"></canvas></span><span class="tpl-name"></span>';
    b.querySelector('.tpl-name').textContent=t.n;b.title='Apply the '+t.n+' template';
    b.onclick=()=>{tplApply(t);S.keys=[];sync();commit();say('Template: '+t.n+(S.target?' · '+S.target[0]+'×'+S.target[1]:''))};
    el.append(b);
  });
  seg($('#tplCat'),['All','Store','Social','Video'],k=>{TPL.cat=['all','store','social','video'][k];tplFilter();tplThumbs()});
  tplFilter();
  /* previews refresh when the Smart tab opens, and after changes while it is open */
  new MutationObserver(()=>{if(TPL.dirty)setTimeout(tplThumbs,60)}).observe(document.body,{attributes:true,attributeFilter:['data-rtab','data-tab']});
})();

/* scene state / save / load / share */
function sceneState(){return JSON.stringify({
  slots:S.slots.map(s=>({...s})),n:S.n,sel:S.sel,ratio:S.ratio,fit:S.fit,dark:S.dark,land:S.land,shadow:S.shadow,
  a:S.a,b:S.b,bg:S.bg,tr:S.tr,fmt:S.fmt,k:S.k,target:S.target||null,notes:S.notes,stickers:S.stickers.map(s=>({...s})),store:storeCopy(),fx:{...S.fx},keys:S.keys,captions:S.captions,d3:{...S.d3},
  vid:{...S.vid,active:0,playing:0,progress:0,playhead:0,t0:0,audio:null},
  board:{shots:S.board.shots.map(x=>({...x}))},bgMedia:{...S.bgMedia,url:S.bgMedia.url},images:S.images.map(i=>({url:i.url,name:i.name}))
})}
function restoreState(str){
  const o=JSON.parse(str),imgs=o.images||[];delete o.images;
  if(!o.stickers)o.stickers=[];o.stkSel=-1;if(!o.store)o.store={on:0,title:'Your idea, framed.',sub:'',pos:0,sizes:[0,3,4],slides:[]};if(!o.store.slides)o.store.slides=[];if(!o.store.langs)o.store.langs=[];if(o.store.lang==null)o.store.lang='';if(!o.fx)o.fx={type:0,amount:60};if(!o.board)o.board={shots:[]};
  if(!keepLot)(o.slots||[]).forEach(s=>{s.lot=null});keepLot=false;
  (o.slots||[]).forEach(s=>{if(s.clip!=null&&!S.clips[s.clip])s.clip=null});
  Object.assign(S,o);S.images=[];stkFix();
  return Promise.all(imgs.map(i=>new Promise(r=>{
    const im=new Image();im.onload=()=>r({url:i.url,img:im,name:i.name});im.onerror=()=>r(null);im.src=i.url;
  }))).then(arr=>{S.images=arr.filter(Boolean);sync();say('Scene loaded')});
}
function renderScenes(){
  const el=$('#sceneList');el.innerHTML='';
  S.scenes.forEach((s,i)=>{
    const row=document.createElement('div');row.className='scene-item';
    row.innerHTML='<img src="'+(s.thumb||'')+'" alt=""><span>'+s.name+'</span><button data-a="load">↺</button><button data-a="del">×</button>';
    row.querySelector('[data-a=load]').onclick=()=>restoreState(s.state);
    row.querySelector('[data-a=del]').onclick=()=>{S.scenes.splice(i,1);localStorage.setItem('fk-scenes',JSON.stringify(S.scenes));renderScenes()};
    el.append(row);
  });
}
try{S.scenes=JSON.parse(localStorage.getItem('fk-scenes')||'[]')}catch(_){}
$('#saveScene').onclick=()=>{
  const name=prompt('Name this scene','Scene '+(S.scenes.length+1));if(!name)return;
  S.scenes.push({name,state:sceneState(),thumb:cv.toDataURL('image/jpeg',.35)});
  try{localStorage.setItem('fk-scenes',JSON.stringify(S.scenes));say('Saved '+name)}catch(_){say('Storage full — use Share link instead')}
  renderScenes();
};
$('#shareScene').onclick=async()=>{
  try{
    const code=btoa(unescape(encodeURIComponent(sceneState())));
    const url=location.href.split('#')[0]+'#s='+code;
    await navigator.clipboard.writeText(url);say('Share link copied');
  }catch(_){
    const code=btoa(unescape(encodeURIComponent(sceneState())));
    location.hash='s='+code;say('Share link is in the address bar');
  }
};
/* minimal ZIP (store, no compression) */
function crc32(buf){let c=~0;for(let i=0;i<buf.length;i++){c^=buf[i];for(let k=0;k<8;k++)c=(c>>>1)^(0xEDB88320&-(c&1))}return(~c)>>>0}
function makeZIP(files){
  const parts=[],central=[];let off=0;
  files.forEach(f=>{
    const name=new TextEncoder().encode(f.name),data=f.data,crc=crc32(data);
    const l=new Uint8Array(30+name.length);const v=new DataView(l.buffer);
    v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0,true);v.setUint16(8,0,true);
    v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);
    v.setUint16(26,name.length,true);l.set(name,30);parts.push(l,data);
    const c=new Uint8Array(46+name.length),cv=new DataView(c.buffer);
    cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);
    cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);
    cv.setUint16(28,name.length,true);cv.setUint32(42,off,true);c.set(name,46);central.push(c);
    off+=l.length+data.length;
  });
  const csize=central.reduce((a,b)=>a+b.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);
  ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
  ev.setUint32(12,csize,true);ev.setUint32(16,off,true);
  return new Blob([...parts,...central,end],{type:'application/zip'});
}
$('#zipAll').onclick=async()=>{
  const files=[];
  const b=await new Promise(r=>cv.toBlob(r,'image/png'));
  files.push({name:'scene.png',data:new Uint8Array(await b.arrayBuffer())});
  const zip=makeZIP(files);const a=document.createElement('a');a.href=URL.createObjectURL(zip);a.download='suum-scenes.zip';a.click();
  say('ZIP exported');
};
/* brand kit */
try{const b=JSON.parse(localStorage.getItem('fk-brand')||'null');if(b)S.brand=b}catch(_){}
function renderBrand(){
  $('#brandFont').value=S.brand.font;$('#brandLogo').value=S.brand.logo;
  const el=$('#brandColors');el.innerHTML='';
  S.brand.colors.forEach((c,i)=>{const b=document.createElement('button');b.className='finish';b.style.setProperty('--c',c);b.title=c;b.onclick=()=>{S.a=c;sync()};el.append(b)});
}
$('#saveBrand').onclick=()=>{S.brand.font=$('#brandFont').value;S.brand.logo=$('#brandLogo').value;localStorage.setItem('fk-brand',JSON.stringify(S.brand));say('Brand kit saved')};

/* ==========================================================================
   LAYERS / Z-ORDER
   ========================================================================== */
function moveLayer(i,dir){
  const a=S.slots;if(i<0||i>=a.length)return;
  let j=i;
  if(dir==='front')j=a.length-1;else if(dir==='back')j=0;
  else if(dir==='forward')j=Math.min(a.length-1,i+1);else if(dir==='backward')j=Math.max(0,i-1);
  if(j===i)return;
  const[it]=a.splice(i,1);a.splice(j,0,it);S.sel=j;sync();commit();
}
function renderLayers(){
  const el=$('#layers');el.innerHTML='';
  for(let k=S.slots.length-1;k>=0;k--){
    const sl=S.slots[k],d=DEV.find(z=>z.id===sl.dev)||DEV[0];
    const row=document.createElement('div');row.className='layerrow';row.setAttribute('aria-pressed',k===S.sel?'true':'false');
    row.innerHTML='<button data-a="vis" class="'+(sl.hidden?'dim':'')+'" title="Toggle visibility">'+(sl.hidden?'○':'●')+'</button>'+
      '<span class="lname">'+(k+1)+'. '+d.n+'</span>'+
      '<button data-a="back" title="To back">⤓</button><button data-a="backward" title="Backward">▼</button>'+
      '<button data-a="forward" title="Forward">▲</button><button data-a="front" title="To front">⤒</button>';
    row.querySelector('.lname').onclick=()=>{S.sel=k;sync()};
    row.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      if(b.dataset.a==='vis'){sl.hidden=sl.hidden?0:1;sync();commit()}else moveLayer(k,b.dataset.a);
    });
    el.append(row);
  }
  $('#layerCount').textContent=S.slots.length;
}
$('#dupLayer').onclick=()=>{const c=S.slots[S.sel];if(!c)return;S.slots.splice(S.sel+1,0,{...c,x:c.x+.06,y:c.y+.06});S.sel++;sync();commit();say('Layer duplicated')};
$('#delLayer').onclick=()=>{if(S.slots.length<=1)return say('Keep at least one device');S.slots.splice(S.sel,1);S.n=S.slots.length;S.sel=Math.max(0,S.sel-1);sync();commit();say('Layer removed')};

function sync(){
  autoTurn();quickSync();
  const P=(el,on)=>el.setAttribute('aria-pressed',on?'true':'false');
  noteUI();if(window.__boardReady){renderBoard();renderClips()}if(window.__a11yReady)a11ySync();
  $$('#devs .dcard').forEach(b=>P(b,DEV[+b.dataset.i].id===S.slots[S.sel].dev));
  buildFinishes();const fl=finList(devOf(S.slots[S.sel])),fi=((S.slots[S.sel].finish||0)%fl.length+fl.length)%fl.length;
  const cu=S.slots[S.sel].custom;
  $$('#finishes .finish').forEach((b,i)=>{if(b.classList.contains('cust')){P(b,!!cu);b.classList.toggle('has',!!cu);if(cu){b.style.setProperty('--c',cu);b.querySelector('input').value=cu}}else P(b,!cu&&i===fi)});
  $('#finishName').textContent=cu?'Custom '+cu.toUpperCase():fl[fi][0];
  $$('#bgs .bgsw').forEach((b,i)=>P(b,i===S.bg&&!S.tr));
  $$('#looks .look').forEach(b=>P(b,+b.dataset.i===S.bg));
  $$('#lay button').forEach((b,i)=>P(b,i+1===S.n));
  $$('#rat button').forEach((b,i)=>P(b,i===S.ratio));
  $$('#fmt button').forEach((b,i)=>P(b,['png','jpg','webp'][i]===S.fmt));
  $$('#xs button').forEach((b,i)=>{P(b,!S.target&&i+1===S.k);b.disabled=!!S.target});
  $$('#rat button').forEach((b,i)=>P(b,!S.target&&i===S.ratio));
  $('#sizePreset').value=S.target?String(SIZES.findIndex(z=>z[1]===S.target[0]&&z[2]===S.target[1])):'';
  $$('#vidRes button').forEach((b,i)=>P(b,i===S.vid.res));
  $$('#vidOrient button').forEach((b,i)=>P(b,i===S.vid.orient));
  $$('#vidDur button').forEach((b,i)=>P(b,VDUR[i]===S.vid.dur));
  $$('#vidFps button').forEach((b,i)=>P(b,VFPS[i]===S.vid.fps));
  $$('#motions button').forEach((b,i)=>P(b,MOTIONS[i][0]===S.vid.motion));
  $$('#ease button').forEach((b,i)=>P(b,EASE_KEYS[i]===(S.vid.curve||(S.vid.ease?'linear':'smooth'))));
  $$('#textPos button').forEach((b,i)=>P(b,i===S.vid.textPos));
  $$('#codec button').forEach((b,i)=>P(b,i===S.vid.codec));
  $$('#bitrate button').forEach((b,i)=>P(b,i===S.vid.bitrate));
  [['tgStagger','stagger'],['tgParallax','parallax'],['tgLoop','loop'],['tgText','text'],['tgMark','mark']].forEach(([id,k])=>P($('#'+id),!!S.vid[k]));
  $('#tgText').textContent=S.vid.text?'Remove':'Add';
  $('#tgMark').textContent=S.vid.mark?'Remove':'Add';
  $('#intensity').value=S.vid.intensity;$('#intVal').textContent=S.vid.intensity+'%';fillRange($('#intensity'));
  $('#textSize').value=S.vid.textSize;$('#tsVal').textContent=S.vid.textSize+'%';fillRange($('#textSize'));
  $('#vTitle').value=S.vid.title;$('#vSub').value=S.vid.sub;$('#markText').value=S.vid.markText;
  updateVideoUI();
  $$('#liveModes .live-btn').forEach(b=>P(b,b.dataset.m===S.slots[S.sel].live));
  $('#liveInfo').textContent='Screen on device '+(S.sel+1);
  $('#selTag').textContent='· device '+(S.sel+1);
  $$('#opt .chip').forEach(b=>{const o=b.dataset.o;P(b,o==='turn'?landOf(S.slots[S.sel]):o==='autoturn'?TURN.auto:!!S[o])});
  {const t=$('#optTurn'),d=devOf(S.slots[S.sel]);if(t){t.disabled=!turnable(d);t.querySelector('.lbl').textContent='Landscape · device '+(S.sel+1)}}
  P($('#tr'),S.tr);$('#c1').value=S.a;$('#c2').value=S.b;
  const sh=$('#sh');sh.value=S.shadow;$('#shVal').textContent=S.shadow+'%';fillRange(sh);
  $$('#bgType button').forEach((b,i)=>P(b,['none','image','video'][i]===S.bgMedia.type));
  $$('#tools .tile').forEach(b=>P(b,b.dataset.t===S.imgTool));
  [['bgBlur',S.bgMedia.blur,'px'],['bgTilt',S.bgMedia.tilt,'%'],['bgRef',S.bgMedia.reflect,'%'],
   ['frameScale',S.customFrame?S.customFrame.scale:100,'%'],
   ['imgZoom',Math.round((S.slots[S.sel].iscale||1)*100),'%'],
   ['imgX',Math.round((S.slots[S.sel].ix||0)*100),'%'],['imgY',Math.round((S.slots[S.sel].iy||0)*100),'%']].forEach(([id,v,su])=>{
    const el=$('#'+id);if(!el)return;if(+el.value!==v){el.value=v;fillRange(el)}$('#'+id+'Val').textContent=v+su;
  });
  {const sl=S.slots[S.sel],cr=sl.crop||[0,0,0,0];
   [['cropT',cr[0]],['cropR',cr[1]],['cropB',cr[2]],['cropL',cr[3]]].forEach(([id,v])=>{const el=$('#'+id),pc=Math.round(v*100);el.value=pc;$('#'+id+'Val').textContent=pc+'%';fillRange(el)});
   const rc=Math.round((sl.rsx||1)*100);$('#scorner').value=rc;$('#scornerVal').textContent=rc+'%';fillRange($('#scorner'));
   $$('#sbar button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(sl.sbar||0)?'true':'false'))}
  $('#imgToolToggle').textContent='Drag-inside-screen mode: '+(S.imgDrag?'ON':'OFF');
  $('#d3Toggle').classList.toggle('on',!!S.d3.on);
  $('#d3ToggleText').textContent=S.d3.on?'3D mode is ON':'Enable 3D mode';
  const sl3=S.slots[S.sel];
  [['d3Yaw',sl3.ry||0,'°'],['d3Pitch',sl3.rx||0,'°'],['d3Roll',sl3.rz||0,'°'],['d3Depth',S.d3.depth,'%']].forEach(([id,v,su])=>{
    const el=$('#'+id);if(!el)return;if(+el.value!==v){el.value=v;fillRange(el)}$('#'+id+'Val').textContent=v+su;
  });
  syncSliders();renderShots();renderLayers();renderKeys();renderQueue();stkSyncUI();storeSync();fxSync();render();
}

async function blobOf(){await stkReady();return new Promise(r=>{
  const[w,h]=dim(),c=document.createElement('canvas'),K=S.target?S.target[0]/w:S.k;c.width=S.target?S.target[0]:w*S.k;c.height=S.target?S.target[1]:h*S.k;const x=c.getContext('2d');
  if(S.fmt==='jpg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}
  drawScene(x,w,h,K,performance.now());
  c.toBlob(r,{png:'image/png',jpg:'image/jpeg',webp:'image/webp'}[S.fmt],.95);
})}
async function exportImg(){
  say('Rendering…');const b=await blobOf();if(!b)return say('Export failed — try a smaller scale');
  let dl=null;try{dl=await window.claude?.use('downloads')}catch(e){}
  const name='suum-scene.'+S.fmt;
  if(dl){try{await dl.save({filename:name,data:b});say('Saved '+name)}catch(e){say(e.code==='declined'?'Save cancelled':'Saving unavailable — use Copy')}}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();say('Exported '+name)}
}
