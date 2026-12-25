/* ស៊ុម Suum · js/ui.js — Panels and controls, sync(), image export, theme, keyboard shortcuts, 3D controls.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   UI BUILDERS
   ========================================================================== */
const GLYPH={
 phone:'<rect x="6" y="2" width="12" height="22" rx="3"/><path d="M10 5h4"/>',
 tab:'<rect x="4" y="2" width="16" height="22" rx="3"/><path d="M11 21h2"/>',
 laptop:'<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M2 19h20l-2-3H4l-2 3Z"/>',
 monitor:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M9 20h6m-3-4v4"/>',
 browser:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
 watch:'<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3"/>',
 foldOpen:'<rect x="2" y="3" width="9" height="20" rx="2"/><rect x="13" y="3" width="9" height="20" rx="2"/><path d="M12 3v20"/>',
 foldClosed:'<rect x="7" y="2" width="10" height="22" rx="3"/>'
};
function glyph(d){const k=d.id==='zf6o'?'foldOpen':d.id==='zfl6'?'foldOpen':d.fold&&d.w>500?'foldOpen':d.k;
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(GLYPH[k]||GLYPH.phone)+'</svg>'}

/* the last few devices you picked, kept in this browser, shown first */
const RECENT={ids:[]};try{RECENT.ids=JSON.parse(localStorage.getItem('fk-recent')||'[]').filter(id=>DEV.some(d=>d.id===id)).slice(0,4)}catch(_){}
function pickDev(d){
  setDev(S.slots[S.sel],d.id);say(d.n+' → device '+(S.sel+1));
  RECENT.ids=[d.id,...RECENT.ids.filter(x=>x!==d.id)].slice(0,4);try{localStorage.setItem('fk-recent',JSON.stringify(RECENT.ids))}catch(_){}
  renderRecent();sync();commit();
}
function devCard(d,i,g){
  const b=document.createElement('button');b.className='dcard';b.dataset.i=i;b.title=d.n;b.dataset.name=(d.n+' '+g).toLowerCase();
  b.innerHTML='<span class="dg">'+glyph(d)+'</span><span class="dn">'+d.n+'</span>';b.onclick=()=>pickDev(d);return b;
}
function renderRecent(){
  let sec=$('#devRecent');
  if(!sec){sec=document.createElement('div');sec.className='dgroup recent';sec.id='devRecent';$('#devs').prepend(sec)}
  sec.textContent='';sec.hidden=!RECENT.ids.length;if(!RECENT.ids.length)return;
  const lab=document.createElement('div');lab.className='glabel';lab.textContent='Recent';
  const grid=document.createElement('div');grid.className='dgrid';
  RECENT.ids.forEach(id=>{const i=DEV.findIndex(d=>d.id===id);if(i>=0)grid.append(devCard(DEV[i],i,'recent'))});
  sec.append(lab,grid);
}
(function buildDevices(){
  const wrap=$('#devs');wrap.innerHTML='';
  ['Phones','Foldables','Tablets','Computers','Wearables','Web'].forEach(g=>{
    const items=DEV.map((d,i)=>({d,i})).filter(x=>x.d.g===g);if(!items.length)return;
    const sec=document.createElement('div');sec.className='dgroup';
    const lab=document.createElement('div');lab.className='glabel';lab.textContent=g+'  ·  '+items.length;
    const grid=document.createElement('div');grid.className='dgrid';
    items.forEach(({d,i})=>grid.append(devCard(d,i,g)));
    sec.append(lab,grid);wrap.append(sec);
  });
  renderRecent();
  $('#devCount').textContent=DEV.length;
  $('#devSearch').placeholder='Search '+DEV.length+' devices…';
  $('#devSearch').oninput=e=>{
    const q=e.target.value.trim().toLowerCase();
    $$('#devs .dcard').forEach(b=>b.style.display=(!q||b.dataset.name.includes(q))?'':'none');
    $$('#devs .dgroup').forEach(g=>g.style.display=(q&&g.id==='devRecent')?'none':[...g.querySelectorAll('.dcard')].some(b=>b.style.display!=='none')?'':'none');
  };
})();

function buildFinishes(){const el=$('#finishes'),d=devOf(S.slots[S.sel]);if(el.dataset.dev===d.id)return;el.dataset.dev=d.id;el.innerHTML='';
  finList(d).forEach((p,i)=>{const b=document.createElement('button');b.className='finish';b.style.setProperty('--c',p[1]);b.title=p[0];b.setAttribute('aria-label',p[0]);b.onclick=()=>{const sl=S.slots[S.sel];sl.finish=i;sl.custom=null;sync();commit()};el.append(b)});
  const cl=document.createElement('label');cl.className='finish cust';cl.title='Custom colour';cl.setAttribute('aria-label','Custom colour');
  const ci=document.createElement('input');ci.type='color';ci.id='finColor';ci.value='#ff5c35';ci.setAttribute('aria-label','Custom finish colour');
  ci.oninput=()=>{S.slots[S.sel].custom=ci.value;sync();render()};ci.onchange=commit;cl.append(ci);el.append(cl)}
BGS.forEach((p,i)=>{const b=document.createElement('button');b.className='bgsw';b.style.background='linear-gradient(135deg,'+p[0]+','+p[1]+')';b.title='Backdrop '+(i+1);b.onclick=()=>{S.bg=i;S.a=p[0];S.b=p[1];S.tr=0;sync();commit()};$('#bgs').append(b)});
LOOKS.forEach((lk,i)=>{const b=document.createElement('button');b.className='look';b.dataset.i=i;b.innerHTML='<div class="chip" style="background:linear-gradient(135deg,'+lk.bg[0]+','+lk.bg[1]+')"></div><span>'+lk.n+'</span>';b.onclick=()=>{
  S.a=lk.bg[0];S.b=lk.bg[1];S.bg=-1;S.tr=0;S.shadow=lk.shadow;S.dark=lk.dark;S.slots.forEach(s=>{s.custom=null;s.finish=nearestIn(finList(devOf(s)),FINISH[lk.finish][1]);s.live=lk.live});sync();commit();say('Look: '+lk.n);
};$('#looks').append(b)});
LIVE.forEach(([id,n,ico])=>{const b=document.createElement('button');b.className='live-btn';b.dataset.m=id;b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ico+'</svg><span>'+n+'</span>';b.onclick=()=>{S.slots[S.sel].live=id;S.slots[S.sel].lot=null;S.slots[S.sel].clip=null;sync();commit();say(n+' screen on device '+(S.sel+1))};$('#liveModes').append(b)});

const ICON_LAY=['<rect x="7" y="5" width="10" height="14" rx="2"/>','<rect x="3" y="6" width="8" height="12" rx="2"/><rect x="13" y="6" width="8" height="12" rx="2"/>','<rect x="2" y="6" width="6" height="12" rx="1.5"/><rect x="9" y="5" width="6" height="14" rx="1.5"/><rect x="16" y="6" width="6" height="12" rx="1.5"/>','<rect x="2" y="3" width="8" height="8" rx="1.5"/><rect x="14" y="3" width="8" height="8" rx="1.5"/><rect x="2" y="13" width="8" height="8" rx="1.5"/><rect x="14" y="13" width="8" height="8" rx="1.5"/>'];
LAYOUTS.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.title=n;b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6">'+ICON_LAY[i]+'</svg>';b.onclick=()=>setLayout(i+1);$('#lay').append(b)});
function setLayout(n){
  const base=preset(n);
  S.slots=base.map((b,i)=>{
    const old=S.slots[i];
    if(!old)return b;
    return{...old,x:b.x,y:b.y,s:b.s,r:b.r};
  });
  S.n=n;S.sel=Math.min(S.sel,n-1);sync();commit();say(n+' device'+(n>1?'s':'')+' in scene — spaced apart');
}
function seg(el,labels,fn){el.innerHTML='';labels.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>fn(i);el.append(b)})}
seg($('#rat'),RAT.map(r=>r[0]),i=>{S.ratio=i;S.target=null;sync();commit()});
(function(){const el=$('#sizePreset');el.innerHTML='<option value="">Custom ratio · 1×–3×</option>'+SIZES.map((z,i)=>'<option value="'+i+'">'+z[0]+' — '+z[1]+'×'+z[2]+'</option>').join('');
  el.onchange=()=>{const z=SIZES[el.value];S.target=z?[z[1],z[2]]:null;if(z){let bi=0,bd=1e9;const ar=z[1]/z[2];RAT.forEach((r,i)=>{const d=Math.abs(r[1]/r[2]-ar);if(d<bd){bd=d;bi=i}});S.ratio=bi}sync();commit();say(z?'Export size: '+z[0]+' · '+z[1]+'×'+z[2]:'Custom ratio')}})();
seg($('#fmt'),['PNG','JPG','WebP'],i=>{S.fmt=['png','jpg','webp'][i];sync();commit()});
seg($('#xs'),['1×','2×','3×'],i=>{S.k=i+1;sync();commit()});
seg($('#vidRes'),['FHD','4K'],i=>{S.vid.res=i;sync()});
seg($('#vidOrient'),['Landscape','Portrait'],i=>{S.vid.orient=i;sync()});
seg($('#vidDur'),VDUR.map(s=>s+' s'),i=>{S.vid.dur=VDUR[i];sync()});
seg($('#vidFps'),VFPS.map(s=>s+' fps'),i=>{S.vid.fps=VFPS[i];sync()});
seg($('#ease'),['Smooth','Linear','Back','Elastic','Bounce','Expo'],i=>{S.vid.curve=EASE_KEYS[i];S.vid.ease=i===1?1:0;sync()});
seg($('#textPos'),['Top','Bottom'],i=>{S.vid.textPos=i;sync()});
seg($('#codec'),['Auto','WebM','MP4'],i=>{S.vid.codec=i;sync()});
seg($('#bitrate'),['Low','Med','High','Ultra'],i=>{S.vid.bitrate=i;sync()});
(function(){
  const el=$('#motions');el.innerHTML='';
  MOTIONS.forEach(([id,n,ico],i)=>{
    const b=document.createElement('button');b.type='button';b.dataset.m=id;b.title=n;
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+ico+'</svg><span>'+n+'</span>';
    b.onclick=()=>{S.vid.motion=id;sync()};el.append(b);
  });
})();
[['tgStagger','stagger'],['tgParallax','parallax'],['tgLoop','loop'],['tgText','text'],['tgMark','mark']].forEach(([id,k])=>{
  $('#'+id).onclick=()=>{S.vid[k]=S.vid[k]?0:1;sync();say(k[0].toUpperCase()+k.slice(1)+(S.vid[k]?' on':' off'))};
});
$('#vTitle').oninput=e=>S.vid.title=e.target.value;
$('#vSub').oninput=e=>S.vid.sub=e.target.value;
$('#markText').oninput=e=>S.vid.markText=e.target.value;
['intensity','textSize'].forEach(id=>{const el=$('#'+id);el.oninput=()=>{
  const key=id==='intensity'?'intensity':'textSize';S.vid[key]=+el.value;
  $('#'+(id==='intensity'?'intVal':'tsVal')).textContent=el.value+'%';fillRange(el);render();
};el.onchange=()=>render()});
$$('#opt .chip').forEach(b=>b.onclick=()=>{const o=b.dataset.o;
  if(o==='turn')return turnDevice(S.sel);
  if(o==='autoturn'){TURN.auto=!TURN.auto;try{localStorage.setItem('fk-autoturn',TURN.auto?'1':'0')}catch(_){}sync();return say(TURN.auto?'Wide screenshots turn their device to landscape':'Devices keep the way they face')}
  S[o]=S[o]?0:1;sync();commit()});

function fillRange(el){const min=+el.min,max=+el.max,v=+el.value,p=(v-min)/(max-min)*100;el.style.background='linear-gradient(to right,var(--accent) 0%,var(--accent2) '+p+'%,var(--track) '+p+'%,var(--track) 100%)'}
['sc','ro','sh'].forEach(id=>{const el=$('#'+id);el.oninput=()=>{const sl=S.slots[S.sel];if(id==='sc')sl.s=+el.value/100;if(id==='ro')sl.r=+el.value;$('#'+id+'Val').textContent=id==='ro'?el.value+'°':el.value+'%';fillRange(el);render()};el.onchange=commit;fillRange(el)});

$('#c1').oninput=e=>{S.a=e.target.value;S.tr=0;S.bg=-1;sync()};
$('#c2').oninput=e=>{S.b=e.target.value;S.tr=0;S.bg=-1;sync()};
$('#c1').onchange=$('#c2').onchange=commit;
$('#tr').onclick=()=>{S.tr=S.tr?0:1;sync();commit()};
$('#liveToggle').onclick=()=>{S.liveOn=!S.liveOn;$('#liveToggle').textContent=S.liveOn?'Pause motion':'Resume motion';say(S.liveOn?'Live screens running':'Live screens paused')};

$('#devAll').onclick=()=>{const id=S.slots[S.sel].dev;S.slots.forEach(s=>setDev(s,id));sync();commit();say('Device applied to all '+S.n+' slots')};
$('#finishAll').onclick=()=>{const src=S.slots[S.sel],hex=finOf(src)[1];S.slots.forEach(s=>{if(src.custom){s.custom=src.custom}else{s.custom=null;s.finish=nearestIn(finList(devOf(s)),hex)}});sync();commit();say('Finish applied to all devices')};

/* ---- screenshots ---- */
function renderShots(){
  const el=$('#shots');el.innerHTML='';
  S.images.forEach((im,i)=>{
    const b=document.createElement('button');b.className='shot'+(S.armed===i?' armed':'');b.title=im.name||'Screenshot '+(i+1);
    b.innerHTML='<img src="'+im.url+'" alt="Screenshot '+(i+1)+'"><span class="num">'+(i+1)+'</span><span class="x" data-x="'+i+'">×</span>';
    b.querySelector('img').onclick=e=>{e.stopPropagation();S.slots[S.sel].img=i;sync();commit();say('Screenshot '+(i+1)+' → device '+(S.sel+1))};
    b.querySelector('.x').onclick=e=>{e.stopPropagation();removeShot(i)};
    b.onclick=()=>{S.armed=S.armed===i?null:i;renderShots();say(S.armed!=null?'Tap a device in the scene to place screenshot '+(i+1):'Placement cancelled')};
    el.append(b);
  });
  $('#shotCount').textContent=S.images.length;
  $('#shotHint').style.display=S.images.length?'none':'block';
}
function addImages(files,o={}){
  files=[...files];files.filter(f=>/\.suum$/i.test(f.name)).forEach(f=>openProject(f));
  files.filter(f=>f.type.startsWith('video/')||/\.(mp4|mov|webm|m4v)$/i.test(f.name)).forEach(f=>addClip(f,o.to));
  files.filter(f=>f.type.startsWith('image/')).forEach(f=>{
    const url=URL.createObjectURL(f),im=new Image();
    im.onload=()=>{S.images.push({url,img:im,name:f.name});
      const idx=S.images.length-1;
      /* aimed at one device (its quick "screen" button): it goes there; otherwise the first pictures fill empty devices in order */
      let to=o.to!=null?o.to:idx<S.slots.length?idx:null;
      if(to!=null&&S.slots[to])Object.assign(S.slots[to],{img:idx,clip:null,lot:null,ix:0,iy:0,iscale:1});
      renderShots();sync();commit();say(to!=null?'Screenshot on device '+(to+1):S.images.length+' screenshots — tap one, then a device, to place it');};
    im.src=url;
  });
}
/* ---------- landscape: turn one device, every device, or let wide screenshots do it ---------- */
/* the shape of what is on a device's screen: 'w' wide, 't' tall, 's' about square; null while unknown */
function mediaClass(sl){const m=screenSrc(sl);if(!m||!m.el||!m.w||!m.h)return null;const r=m.w/m.h;return r>1.08?'w':r<1/1.08?'t':'s'}
/* should this device face sideways for that shape? (an open foldable is wider than tall, so it turns the other way) */
function wantLand(sl,cls){if(cls==='s')return null;const g=geo(devOf(sl));return (cls==='w')===(g.sh>=g.sw)}
const landLabel=(sl)=>landOf(sl)?'landscape':'portrait';
/* runs inside sync(): a device turns only when the shape of its screen changes, so a manual turn is never undone behind your back */
/* what kind of screen a picture comes from, by shape and size: an exact device match first, then phone / tablet / computer */
const devClass=d=>d.k==='phone'?'phone':d.k==='tab'?'tablet':d.k==='watch'?'watch':'computer';
function suggestDev(sl){
  const m=screenSrc(sl);if(!m||!m.el||!m.w||!m.h)return null;
  const cur=devOf(sl),lo=Math.min(m.w,m.h),hi=Math.max(m.w,m.h),r=lo/hi,wide=m.w>m.h;
  const ratio=d=>Math.min(d.pw,d.ph)/Math.max(d.pw,d.ph);
  /* close enough to the current device (a few percent of crop): nothing to suggest */
  if(Math.abs(ratio(cur)-r)/r<.04)return null;
  const exact=DEV.filter(d=>d.pw&&d.k!=='watch'&&Math.abs(ratio(d)-r)/r<.006&&(d.k==='phone'||d.k==='tab'||wide));
  let cls=r<.62?'phone':r<=.8&&hi>=1400?'tablet':wide&&r>=.5&&r<=.78&&hi>=1100?'computer':null;
  if(exact.length){const same=exact.find(d=>d.g===cur.g)||exact.find(d=>devClass(d)===devClass(cur));if(same)return same===cur?null:same;cls=devClass(exact[0]);if(cls!==devClass(cur))return exact[0]}
  if(!cls||cls===devClass(cur))return null;
  return DEV.find(d=>d.id===({phone:'i16p',tablet:'ip13',computer:'mbp14'})[cls]);
}
/* runs inside sync(): a device turns only when the shape of its screen changes, so a manual turn is never undone behind your back */
function autoTurn(){
  if(S.land){S.slots.forEach(sl=>{sl.land=sl.land?0:1});S.land=0}
  const turned=[];let tip=null;
  S.slots.forEach((sl,i)=>{
    if(sl.hidden)return;
    const cls=mediaClass(sl);if(!cls)return;
    const d=devOf(sl),key=cls+(turnable(d)?1:0);
    if(sl.am===key)return;
    const fresh=sl.am==null||sl.am[0]!==cls;sl.am=key;
    if(fresh&&!tip){const sg=suggestDev(sl);if(sg)tip={i,d:sg}}
    if(!TURN.auto||!turnable(d))return;
    const w=wantLand(sl,cls);if(w==null)return;
    const want=w?1:0;if((sl.land?1:0)!==want){sl.land=want;turned.push(i)}
  });
  if(!turned.length&&!tip)return;
  /* one device on a portrait canvas: turn the canvas too, so the device is not tiny */
  let ratio=null;
  const vis=S.slots.filter(x=>!x.hidden);
  if(turned.length&&vis.length===1&&!S.target&&!S.store.on){
    const sl=vis[0],to=landOf(sl)?{1:4,3:2}[S.ratio]:(S.ratioWas!=null&&{4:1,2:3}[S.ratio]===S.ratioWas?S.ratioWas:null);
    if(to!=null&&to!==S.ratio){ratio={from:S.ratio};if(landOf(sl))S.ratioWas=S.ratio;else S.ratioWas=null;S.ratio=to}
  }
  const acts=[],parts=[];
  if(tip){
    const same=devClass(tip.d)===devClass(devOf(S.slots[tip.i]));
    parts.push(same?'Sized for '+tip.d.n:'Looks like '+(devClass(tip.d)==='computer'?'a desktop':devClass(tip.d)==='tablet'?'a tablet':'a phone')+' screen');
    acts.push({label:'Use '+tip.d.n,fn:()=>{const x=S.slots[tip.i];if(!x)return;setDev(x,tip.d.id);x.am=null;S.sel=tip.i;sync();commit();say(tip.d.n+' → device '+(tip.i+1))}});
  }
  if(turned.length){
    const one=turned.length===1,L=landOf(S.slots[turned[0]]);
    parts.push((one?(S.slots.length>1?'device '+(turned[0]+1)+' turned':'turned'):turned.length+' devices turned')+' to '+(L?'landscape':'portrait')+(ratio?', canvas '+RAT[S.ratio][0]:''));
    acts.push({label:L?'Keep portrait':'Keep landscape',fn:()=>{turned.forEach(i=>{const x=S.slots[i];if(x)x.land=x.land?0:1});if(ratio){S.ratio=ratio.from;S.ratioWas=null}sync();commit();say('Kept as it was')}});
  }
  const t=parts.join(' · ');
  TURN.note={text:t.charAt(0).toUpperCase()+t.slice(1),act:acts};
  setTimeout(()=>{if(TURN.note)say('')},80);
}
function turnDevice(i){
  const sl=S.slots[i];if(!sl)return;
  if(!turnable(devOf(sl)))return say(devOf(sl).n+' only stands one way');
  sl.land=landOf(sl)?((S.land?1:0)):(S.land?0:1);
  sync();commit();say('Device '+(i+1)+' · '+landLabel(sl));
}
function turnAll(){
  const tv=S.slots.filter(sl=>!sl.hidden&&turnable(devOf(sl)));if(!tv.length)return say('None of these devices turn');
  const to=tv.some(sl=>!landOf(sl));S.slots.forEach(sl=>{if(turnable(devOf(sl)))sl.land=to?1:0});S.land=0;
  sync();commit();say(to?'Every device turned to landscape':'Every device back to portrait');
}
function removeShot(i){
  S.images.splice(i,1);
  S.store.slides=(S.store.slides||[]).filter(s=>s.img!==i).map(s=>({...s,img:s.img>i?s.img-1:s.img}));
  S.slots.forEach(s=>{if(s.img===i)s.img=null;else if(s.img>i)s.img--});
  if(S.armed===i)S.armed=null;else if(S.armed>i)S.armed--;
  renderShots();sync();commit();say('Screenshot removed');
}
$('#addShot').onclick=()=>$('#file').click();
$('#fabAdd').onclick=()=>$('#file').click();
/* quick actions for the selected device, in the stage's title bar: one tap instead of hunting through the panels */
$('#abTitle').onclick=()=>{openTab('devices');const q=$('#devSearch');if(q&&!matchMedia('(pointer: coarse)').matches)q.focus();say('Pick a device for device '+(S.sel+1))};
$('#qaScreen').onclick=()=>$('#qaFile').click();
$('#qaFile').onchange=e=>{const f=[...e.target.files];e.target.value='';if(f.length)addImages(f.slice(0,1),{to:S.sel})};
$('#qaTurn').onclick=()=>turnDevice(S.sel);
$('#qaDup').onclick=()=>$('#dupLayer').click();
$('#qaDel').onclick=()=>$('#delLayer').click();
function quickSync(){
  const sl=S.slots[S.sel],d=devOf(sl),t=$('#qaTurn');
  t.disabled=!turnable(d);t.classList.toggle('on',landOf(sl));t.setAttribute('aria-pressed',landOf(sl)?'true':'false');
  t.title=turnable(d)?(landOf(sl)?'Back to portrait (R)':'Turn to landscape (R)'):d.n+' only stands one way';
  $('#qaDel').disabled=S.slots.length<=1;
}
$('#file').onchange=e=>{addImages(e.target.files);e.target.value=''};
$('#shotAll').onclick=()=>{if(!S.images.length)return say('Add screenshots first');S.slots.forEach((s,i)=>s.img=i%S.images.length);sync();commit();say('Screenshots applied to all devices')};
/* ---------- capture a website (or load an image link) and fit it to every device ---------- */
function viewportOf(d){
  const g=geo(d);let w=g.sw,h=g.sh;
  if(d.k==='watch')h=Math.round(h*390/w),w=390; /* watches browse with a phone-width viewport */
  if(w>1920){h=Math.round(h*1920/w);w=1920}
  return{w:Math.round(w),h:Math.round(h)};
}
function fetchImageBlob(u){
  return fetch(u,{mode:'cors',credentials:'omit'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.blob()})
    .then(b=>{if(!/^image\//.test(b.type))throw new Error('not an image');return b});
}
function shotKey(){try{return localStorage.getItem('fk.mlkey')||''}catch(_){return ''}}
const SHOT_SERVICES=[
  (url,w,h)=>{const key=shotKey();
    return fetch((key?'https://pro.microlink.io/?':'https://api.microlink.io/?')+new URLSearchParams({url,screenshot:'true',meta:'false',
      'viewport.width':w,'viewport.height':h,'viewport.deviceScaleFactor':'2','viewport.isMobile':String(w<700),'viewport.hasTouch':String(w<1100),waitForTimeout:'1200'}),
      key?{headers:{'x-api-key':key}}:{})
    .then(r=>{if(r.status===429){const e=new Error('limit');e.code=429;throw e}if(r.status===401||r.status===403){const e=new Error('key');e.code=401;throw e}return r.json()})
    .then(j=>{const u=j&&j.data&&j.data.screenshot&&j.data.screenshot.url;if(!u)throw new Error((j&&j.message)||'no screenshot');return fetchImageBlob(u)})},
  (url,w,h)=>fetchImageBlob('https://image.thum.io/get/noanimate/viewportWidth/'+w+'/width/'+(w*2)+'/crop/'+(h*2)+'/'+url)
];
const SHOT_CACHE=new Map();
function captureAt(url,w,h){
  const ck=url+'|'+w+'x'+h;if(SHOT_CACHE.has(ck))return Promise.resolve(SHOT_CACHE.get(ck));
  const errs=[];let p=Promise.reject();
  SHOT_SERVICES.forEach(fn=>{p=p.catch(e=>{if(e)errs.push(e);return fn(url,w,h)})});
  return p.then(b=>{SHOT_CACHE.set(ck,b);return b},e=>{errs.push(e);const x=new Error('capture failed');x.errs=errs;throw x});
}
function blobToImage(b){return new Promise((res,rej)=>{const u=URL.createObjectURL(b),im=new Image();im.onload=()=>res({url:u,img:im});im.onerror=()=>rej(new Error('decode'));im.src=u})}
async function captureUrl(raw){
  let url=(raw||'').trim();if(!url)return say('Paste a website or image URL first');
  if(!/^https?:\/\//i.test(url))url='https://'+url;
  try{url=new URL(url).href}catch(e){return say('That doesn’t look like a valid URL')}
  const btn=$('#shotUrlGo');btn.disabled=true;btn.textContent='Capturing…';
  const host=new URL(url).hostname.replace(/^www\./,'');
  const slots=[S.slots[S.sel]];
  const assign=(sl,idx)=>{sl.img=idx;sl.ix=0;sl.iy=0;sl.iscale=1};
  try{
    /* a direct image link is used as-is on every device */
    let direct=null;
    if(/\.(png|jpe?g|webp|gif|avif|bmp|svg)(\?|#|$)/i.test(url))direct=await fetchImageBlob(url).catch(()=>null);
    if(direct){
      const o=await blobToImage(direct);S.images.push({url:o.url,img:o.img,name:host});
      slots.forEach(sl=>assign(sl,S.images.length-1));
      renderShots();sync();commit();say('Image placed on device '+(S.sel+1));return;
    }
    /* otherwise render the page once per distinct device viewport */
    const views=new Map();
    slots.forEach(sl=>{const v=viewportOf(devOf(sl)),k=v.w+'x'+v.h;if(!views.has(k))views.set(k,{...v,slots:[]});views.get(k).slots.push(sl)});
    let done=0,failed=0,lastErr=null;const total=views.size;
    say('Capturing '+host+' at '+total+' screen size'+(total>1?'s':'')+'…');
    await Promise.all([...views.values()].map(v=>captureAt(url,v.w,v.h).then(blobToImage).then(o=>{
      S.images.push({url:o.url,img:o.img,name:host+' · '+v.w+'×'+v.h});
      v.slots.forEach(sl=>assign(sl,S.images.length-1));
      done++;renderShots();sync();say('Captured '+done+'/'+total+' · '+v.w+'×'+v.h);
    }).catch(e=>{failed++;lastErr=e})));
    if(!done)throw lastErr||new Error('capture failed');
    commit();say('Captured '+host+' on device '+(S.sel+1));
  }catch(e){
    const codes=((e&&e.errs)||[]).map(x=>x&&x.code);
    if(codes.includes(401))say('Screenshot API key was rejected — check it under the URL field.');
    else if(codes.includes(429))say('The free screenshot service hit its daily limit. Add your own microlink.io key below the URL field, or try again tomorrow.');
    else say('Couldn’t capture that page. Try again, use a direct image link, or drop a screenshot in.');
  }finally{btn.disabled=false;btn.textContent='Capture'}
}
/* ---------- preview zoom (scroll wheel) ---------- */
const VIEW={z:1,x:0,y:0,pan:null};
function setView(z,x,y){
  const F=cvFit();z=Math.max(1,Math.min(8,z));
  VIEW.z=z;VIEW.x=Math.min(0,Math.max(F.w*(1-z),x));VIEW.y=Math.min(0,Math.max(F.h*(1-z),y));
  if(z===1){VIEW.x=0;VIEW.y=0}
  const tf='translate('+VIEW.x+'px,'+VIEW.y+'px) scale('+z+')';
  cv.style.transform=ov.style.transform=$('#liveLayer').style.transform=tf;
  $('#abZoom').textContent=Math.round(z*100)+'%';
}
$('#abBody').addEventListener('wheel',e=>{
  if(e.target.tagName==='IFRAME')return;
  e.preventDefault();
  const r=cv.getBoundingClientRect(),mx=e.clientX-(r.left-VIEW.x),my=e.clientY-(r.top-VIEW.y);
  const dy=e.deltaMode===1?e.deltaY*16:e.deltaY,nz=Math.max(1,Math.min(8,VIEW.z*Math.exp(-dy*.0016)));
  const u=(mx-VIEW.x)/VIEW.z,v=(my-VIEW.y)/VIEW.z;
  setView(nz,mx-u*nz,my-v*nz);
},{passive:false});
$('#abZoom').onclick=()=>setView(1,0,0);
addEventListener('resize',()=>setView(VIEW.z,VIEW.x,VIEW.y));
/* turning the phone: a pan or zoom made for the old shape makes no sense in the new one, so the preview fits again */
{const mq=matchMedia(SIDEWAYS_MQ),turned=()=>{document.body.classList.toggle('sideways',mq.matches);setView(1,0,0);render()};
  mq.addEventListener?mq.addEventListener('change',turned):mq.addListener(turned);document.body.classList.toggle('sideways',mq.matches);
  if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener('change',()=>setTimeout(()=>{setView(1,0,0);render()},120))}

/* ---------- live website inside the selected device (2D view) ---------- */
const LIVESITE={on:false,slot:0,url:'',dev:'',el:null};
function startLive(raw){
  let url=(raw||'').trim();if(!url)return say('Paste a website or localhost URL first');
  if(!/^[a-z]+:\/\//i.test(url))url=(/^(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(url)?'http://':'https://')+url;
  try{url=new URL(url).href}catch(e){return say('That doesn’t look like a valid URL')}
  if(S.d3.on){S.d3.on=0;sync()}
  LIVESITE.on=true;LIVESITE.slot=S.sel;LIVESITE.url=url;LIVESITE.dev='';
  $('#abLive').hidden=false;$('#abFreeze').hidden=false;placeLive();
  say('Live: '+new URL(url).host+' on device '+(S.sel+1)+' — drag the bezel to move, Esc to exit');
  clearTimeout(LIVESITE.hint);LIVESITE.hint=setTimeout(()=>{if(LIVESITE.on&&LIVESITE.url===url)say('Blank screen? '+new URL(url).host+' blocks embedding (X-Frame-Options / frame-ancestors). Use Capture, or allow this origin on your site.')},4500);
}
function stopLive(quiet){LIVESITE.on=false;$('#liveLayer').innerHTML='';LIVESITE.el=null;$('#abLive').hidden=true;$('#abFreeze').hidden=true;if(!quiet)say('Live site closed')}
function placeLive(){
  const layer=$('#liveLayer');
  if(!LIVESITE.on)return;
  const sl=S.slots[LIVESITE.slot],b=S.boxes&&S.boxes[LIVESITE.slot];
  const show=!!(sl&&b&&b.f&&!S.d3.on&&!sl.hidden&&!S.vid.active);
  layer.style.display=show?'':'none';if(!show)return;
  const F=cvFit();
  layer.style.left=(cv.offsetLeft+F.ox)+'px';layer.style.top=(cv.offsetTop+F.oy)+'px';
  layer.style.width=cv.width*F.s+'px';layer.style.height=cv.height*F.s+'px';
  layer.style.transformOrigin=(-F.ox)+'px '+(-F.oy)+'px';
  const d=devOf(sl),g=geo(d),Ld=!!b.land,key=d.id+'|'+LIVESITE.url+'|'+Ld;
  if(LIVESITE.dev!==key){
    LIVESITE.dev=key;layer.innerHTML='';
    const wrap=document.createElement('div');wrap.className='lv-dev';
    const sx=-g.W/2+d.b,sy=-g.H/2+g.pt+d.b+g.top;
    const fr=document.createElement('iframe');
    fr.src=LIVESITE.url;fr.title='Live website';fr.setAttribute('allow','clipboard-read; clipboard-write; fullscreen');
    fr.setAttribute('referrerpolicy','no-referrer');
    Object.assign(fr.style,{left:sx+'px',top:sy+'px',width:g.sw+'px',height:g.sh+'px',borderRadius:d.round?'50%':(d.k==='browser'?'0 0 '+d.rs+'px '+d.rs+'px':d.rs+'px')});
    /* a device turned sideways gets a landscape page, turned back upright inside the screen */
    if(Ld)Object.assign(fr.style,{left:(sx+(g.sw-g.sh)/2)+'px',top:(sy+(g.sh-g.sw)/2)+'px',width:g.sh+'px',height:g.sw+'px',transform:'rotate(90deg)'});
    wrap.append(fr);
    const hw=(x,y,w,h,r)=>{const e=document.createElement('div');e.className='lv-hw';Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',borderRadius:r});wrap.append(e)};
    if(d.cam==='island')hw(-g.sw*.15,sy+11,g.sw*.3,g.sw*.085,g.sw*.045+'px');
    else if(d.cam==='punch')hw(-9,sy+9,18,18,'50%');
    else if(d.cam==='notch')hw(-g.sw*.13,sy,g.sw*.26,Math.max(8,g.sh*.026),'0 0 10px 10px');
    layer.append(wrap);LIVESITE.el=wrap;
  }
  /* same transform the canvas uses for this device: translate → rotate → scale (canvas px → CSS px) */
  LIVESITE.el.style.transform='scale('+F.s+') translate('+b.cx+'px,'+b.cy+'px) rotate('+(b.a+(Ld?-Math.PI/2:0))+'rad) scale('+b.f+')';
}
$('#abLive').onclick=()=>stopLive();
/* ---- freeze: turn the live page into a normal screenshot on the device ---- */
function isPrivateHost(h){
  h=h.toLowerCase();
  return h==='localhost'||h.endsWith('.localhost')||h.endsWith('.local')||h.endsWith('.internal')||h.endsWith('.test')||h==='[::1]'||
    /^127\./.test(h)||/^10\./.test(h)||/^192\.168\./.test(h)||/^172\.(1[6-9]|2\d|3[01])\./.test(h)||/^0\.0\.0\.0$/.test(h);
}
const nextFrame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
/* grab pixels of the iframe straight from this tab (works for localhost and anything the screenshot service can't reach) */
async function captureTabRegion(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia)throw new Error('unsupported');
  const body=$('#abBody'),fr=$('#liveLayer iframe'),keep={z:VIEW.z,x:VIEW.x,y:VIEW.y};
  /* hide the side panels while grabbing so the page gets as many screen pixels as possible */
  const wasFocus=document.body.classList.contains('focus');
  if(!wasFocus){document.body.classList.add('focus');await nextFrame();setView(1,0,0);render()}
  /* zoom the preview so the page fills as many pixels as possible */
  const cr=cv.getBoundingClientRect(),r0=fr.getBoundingClientRect(),bb=body.getBoundingClientRect();
  const a=(r0.left-cr.left)/VIEW.z,c=(r0.top-cr.top)/VIEW.z,bw=r0.width/VIEW.z,bh=r0.height/VIEW.z;
  const z=Math.max(1,Math.min(8,Math.min((bb.width-8)/bw,(bb.height-8)/bh)));
  const baseL=cr.left-VIEW.x,baseT=cr.top-VIEW.y;
  setView(z,bb.left+bb.width/2-baseL-(a+bw/2)*z,bb.top+bb.height/2-baseT-(c+bh/2)*z);
  const hw=[...document.querySelectorAll('#liveLayer .lv-hw')];hw.forEach(e=>e.style.visibility='hidden');
  const toast=$('#toast'),tv=toast.style.visibility;toast.style.visibility='hidden';
  const sel=ov.style.visibility;ov.style.visibility='hidden';
  const rad=fr.style.borderRadius;fr.style.borderRadius='0';
  let stream;
  try{
    stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser'},audio:false,preferCurrentTab:true,selfBrowserSurface:'include'});
    const vid=document.createElement('video');vid.muted=true;vid.srcObject=stream;await vid.play();
    await new Promise(r=>setTimeout(r,450));await nextFrame();
    const rr=fr.getBoundingClientRect(),k=vid.videoWidth/innerWidth;
    const out=document.createElement('canvas');out.width=Math.round(rr.width*k);out.height=Math.round(rr.height*k);
    out.getContext('2d').drawImage(vid,rr.left*k,rr.top*k,rr.width*k,rr.height*k,0,0,out.width,out.height);
    return await new Promise((res,rej)=>out.toBlob(b=>b?res(b):rej(new Error('encode')),'image/png'));
  }finally{
    if(stream)stream.getTracks().forEach(t=>t.stop());
    fr.style.borderRadius=rad;hw.forEach(e=>e.style.visibility='');toast.style.visibility=tv;ov.style.visibility=sel;if(!wasFocus){document.body.classList.remove('focus');await nextFrame();render()}setView(keep.z,keep.x,keep.y);
  }
}
async function freezeLive(){
  if(!LIVESITE.on)return;
  const btn=$('#abFreeze');btn.classList.add('busy');
  const idx=LIVESITE.slot,sl=S.slots[idx],v=viewportOf(devOf(sl)),host=new URL(LIVESITE.url).hostname;
  let blob=null,how='';
  try{
    if(!isPrivateHost(host)){say('Freezing '+host+'…');try{blob=await captureAt(LIVESITE.url,v.w,v.h);how='screenshot service'}catch(e){}}
    if(!blob){say(isPrivateHost(host)?'Choose “This tab” and allow sharing to freeze a local page':'Service unavailable — capturing from this tab…');blob=await captureTabRegion();how='this tab'}
    const o=await blobToImage(blob);
    S.images.push({url:o.url,img:o.img,name:host+' · frozen'});
    Object.assign(sl,{img:S.images.length-1,ix:0,iy:0,iscale:1});
    stopLive(true);renderShots();sync();commit();say('Frozen onto device '+(idx+1)+' ('+how+')');
  }catch(e){
    say(e&&e.name==='NotAllowedError'?'Freeze cancelled — screen sharing was not allowed':e&&e.message==='unsupported'?'This browser can’t capture a tab. Use Capture for public sites.':'Couldn’t freeze that page. Try again or use Capture.');
  }finally{btn.classList.remove('busy')}
}
$('#abFreeze').onclick=freezeLive;
$('#shotUrlLive').onclick=()=>startLive($('#shotUrl').value);
$('#shotKey').value=shotKey();
$('#shotKey').onchange=e=>{try{const v=e.target.value.trim();v?localStorage.setItem('fk.mlkey',v):localStorage.removeItem('fk.mlkey')}catch(_){}SHOT_CACHE.clear();say(e.target.value.trim()?'API key saved in this browser':'API key removed')};
$('#urlForm').onsubmit=e=>{e.preventDefault();captureUrl($('#shotUrl').value)};
$('#shotClear').onclick=()=>{S.images=[];S.store.slides=[];S.slots.forEach(s=>s.img=null);S.armed=null;renderShots();sync();commit();say('All screenshots cleared')};

const drop=$('#drop');
drop.onclick=()=>$('#file').click();
drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#file').click()}};
['dragover','dragenter'].forEach(t=>addEventListener(t,e=>{e.preventDefault();$('#stage').classList.add('drag')}));
['dragleave','drop'].forEach(t=>addEventListener(t,e=>{e.preventDefault();$('#stage').classList.remove('drag')}));
addEventListener('drop',e=>addImages(e.dataTransfer.files));
addEventListener('paste',async e=>{
  const items=[...(e.clipboardData?.items||[])];let handled=false;
  items.forEach(it=>{if(it.type.startsWith('image/')){const f=it.getAsFile();if(f){addImages([f]);handled=true}}});
  if(handled)return;
  const files=[...(e.clipboardData?.files||[])];if(files.length){addImages(files);return}
  const txt=(e.clipboardData?.getData('text/plain')||'').trim();
  if(/^data:image\//.test(txt)){
    try{const b=await (await fetch(txt)).blob();addImages([new File([b],'pasted-image.png',{type:b.type||'image/png'})])}catch(_){say('Could not read that image from the clipboard')}
    return;
  }
  say('No image found on the clipboard');
});

/* ---- direct canvas interaction ---- */
function cvFit(){const w=cv.clientWidth,h=cv.clientHeight,s=Math.min(w/cv.width,h/cv.height);return{w,h,s,ox:(w-cv.width*s)/2,oy:(h-cv.height*s)/2}}
function pt(e){const r=cv.getBoundingClientRect(),F=cvFit(),z=VIEW.z;return{x:((e.clientX-r.left)/z-F.ox)/F.s,y:((e.clientY-r.top)/z-F.oy)/F.s}}
function hit(p){for(let i=S.slots.length-1;i>=0;i--){const b=S.boxes[i];if(!b)continue;const dx=p.x-b.cx,dy=p.y-b.cy,c=Math.cos(-b.a),s=Math.sin(-b.a);const lx=dx*c-dy*s,ly=dx*s+dy*c;if(Math.abs(lx)<=b.w/2&&Math.abs(ly)<=b.h/2)return i}return -1}
const pointers=new Map();let drag=null,pinch=null,rotDrag=null;
$('#abBody').addEventListener('pointerdown',e=>{
  if(e.target.tagName==='IFRAME'||e.target.closest('.fab'))return;
  if(e.button===1||(VIEW.z>1&&!S.imgTool&&hit(pt(e))<0)){e.preventDefault();VIEW.pan={x:e.clientX,y:e.clientY,vx:VIEW.x,vy:VIEW.y,id:e.pointerId};$('#abBody').classList.add('panning');try{$('#abBody').setPointerCapture(e.pointerId)}catch(_){}return}
  const p=pt(e);pointers.set(e.pointerId,p);try{$('#abBody').setPointerCapture(e.pointerId)}catch(_){}
  if(STKDRAG&&e.pointerId!==STKDRAG.id&&pointers.size===2&&S.stickers[STKDRAG.i]){
    const st=S.stickers[STKDRAG.i],[a,b]=[...pointers.values()];
    STKPINCH={s:st.s,r:st.r,d:Math.hypot(a.x-b.x,a.y-b.y)||1,ang:Math.atan2(b.y-a.y,b.x-a.x)};return;
  }
  if(S.imgTool){if(S.stkSel>=0){S.stkSel=-1;stkSyncUI()}noteStart(p,e.pointerId);return}
  {const si=hitSticker(p);
   if(si>=0){const st=S.stickers[si];S.stkSel=si;STKDRAG={i:si,id:e.pointerId,x:p.x,y:p.y,ox:st.x,oy:st.y,moved:false};stkSyncUI();stkTrigger(si);render();return}
   else if(S.stkSel>=0){S.stkSel=-1;stkSyncUI()}}
  {const nh=hitNote(p);
   if(nh){const n=S.notes[nh.i];S.noteSel=nh.i;NOTEDRAG={i:nh.i,h:nh.h,id:e.pointerId,x:p.x,y:p.y,o:{...n},made:false,moved:false};noteUI();render();return}
   else if(S.noteSel>=0){S.noteSel=-1;noteUI();render()}}
  if(S.d3.on&&!e.altKey){
    const i=hit(p);
    if(i>=0){S.sel=i;const sl=S.slots[i];
      rotDrag={i,x:p.x,y:p.y,ry:sl.ry||0,rx:sl.rx||0,rz:sl.rz||0,roll:e.shiftKey};sync();}
    return;
  }
  if(pointers.size===2){
    const [a,b]=[...pointers.values()];const sl=S.slots[S.sel];
    pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,ang:Math.atan2(b.y-a.y,b.x-a.x),s:sl.s,r:sl.r};drag=null;return;
  }
  const i=hit(p);
  if(i>=0){
    S.sel=i;sync();
    if(S.armed!=null){S.slots[i].img=S.armed;S.armed=null;renderShots();sync();commit();say('Screenshot placed on device '+(i+1))}
    const sl=S.slots[i];drag={i,x:p.x,y:p.y,ox:sl.x,oy:sl.y,mode:S.imgDrag?'img':'device',cix:sl.ix,ciy:sl.iy};
  }
});
$('#abBody').addEventListener('pointermove',e=>{
  if(VIEW.pan&&VIEW.pan.id===e.pointerId){setView(VIEW.z,VIEW.pan.vx+e.clientX-VIEW.pan.x,VIEW.pan.vy+e.clientY-VIEW.pan.y);return}
  const p=pt(e);if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,p);
  if(NOTEDRAG&&NOTEDRAG.id===e.pointerId){noteMove(p);return}
  if(STKPINCH&&pointers.size>=2){
    const st=S.stickers[STKDRAG&&STKDRAG.i],[a,b]=[...pointers.values()];
    if(st){st.s=Math.max(3,Math.min(60,+(STKPINCH.s*Math.hypot(a.x-b.x,a.y-b.y)/STKPINCH.d).toFixed(1)));
      let r=STKPINCH.r+(Math.atan2(b.y-a.y,b.x-a.x)-STKPINCH.ang)*180/Math.PI;r=((r+540)%360)-180;st.r=Math.round(r);
      STKDRAG.moved=true;stkSyncUI();render()}
    return;
  }
  if(STKDRAG&&STKDRAG.id===e.pointerId){const st=S.stickers[STKDRAG.i];if(st){const nx=Math.max(0,Math.min(1,STKDRAG.ox+(p.x-STKDRAG.x)/cv.width)),ny=Math.max(0,Math.min(1,STKDRAG.oy+(p.y-STKDRAG.y)/cv.height));if(Math.abs(nx-st.x)+Math.abs(ny-st.y)>0)STKDRAG.moved=true;st.x=+nx.toFixed(4);st.y=+ny.toFixed(4);render()}return}
  if(rotDrag){
    const sl=S.slots[rotDrag.i],dx=(p.x-rotDrag.x)/cv.width*360,dy=(p.y-rotDrag.y)/cv.height*180;
    const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    if(rotDrag.roll)sl.rz=cl(rotDrag.rz+dx,-180,180);
    else{sl.ry=cl(rotDrag.ry+dx,-180,180);sl.rx=cl(rotDrag.rx-dy,-90,90)}
    [['d3Yaw',sl.ry],['d3Pitch',sl.rx],['d3Roll',sl.rz]].forEach(([id,v])=>{
      const el=$('#'+id);el.value=Math.round(v);$('#'+id+'Val').textContent=Math.round(v)+'°';fillRange(el);
    });
    render();return;
  }
  if(pinch&&pointers.size===2){
    const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,ang=Math.atan2(b.y-a.y,b.x-a.x);
    const sl=S.slots[S.sel];sl.s=Math.max(.4,Math.min(1.6,pinch.s*d/pinch.d));sl.r=Math.max(-45,Math.min(45,pinch.r+(ang-pinch.ang)*180/Math.PI));
    syncSliders();render();return;
  }
  if(drag){
    const sl=S.slots[drag.i];
    if(drag.mode==='img'){
      sl.ix=Math.max(-.5,Math.min(.5,drag.cix+(p.x-drag.x)/cv.width));
      sl.iy=Math.max(-.5,Math.min(.5,drag.ciy+(p.y-drag.y)/cv.height));
      [['imgX',sl.ix],['imgY',sl.iy]].forEach(([id,v])=>{const el=$('#'+id);el.value=Math.round(v*100);$('#'+id+'Val').textContent=Math.round(v*100)+'%';fillRange(el)});
    }else{
      sl.x=Math.max(-.6,Math.min(.6,drag.ox+(p.x-drag.x)/cv.width));
      sl.y=Math.max(-.6,Math.min(.6,drag.oy+(p.y-drag.y)/cv.height));
    }
    render();
  }
});
function endPointer(e){if(NOTEDRAG&&NOTEDRAG.id===e.pointerId){pointers.delete(e.pointerId);noteEnd();return}if(STKPINCH){STKPINCH=null;if(STKDRAG){STKDRAG=null;commit()}pointers.delete(e.pointerId);return}if(STKDRAG&&STKDRAG.id===e.pointerId){const mv=STKDRAG.moved;STKDRAG=null;pointers.delete(e.pointerId);if(mv)commit();return}if(VIEW.pan&&VIEW.pan.id===e.pointerId){VIEW.pan=null;$('#abBody').classList.remove('panning');return}pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;if(drag){drag=null;commit()}if(rotDrag){rotDrag=null;commit()}}
$('#abBody').addEventListener('pointerup',endPointer);
$('#abBody').addEventListener('pointercancel',endPointer);
$('#abBody').addEventListener('dblclick',e=>{const i=hit(pt(e));if(i<0&&VIEW.z!==1){setView(1,0,0);return}if(i>=0){Object.assign(S.slots[i],{x:0,y:0,s:1,r:0});S.sel=i;sync();commit();say('Device '+ (i+1)+' reset')}});

function syncSliders(){
  const sl=S.slots[S.sel];$('#sc').value=Math.round(sl.s*100);$('#ro').value=Math.round(sl.r);
  $('#scVal').textContent=Math.round(sl.s*100)+'%';$('#roVal').textContent=Math.round(sl.r)+'°';
  fillRange($('#sc'));fillRange($('#ro'));
}

/* ==========================================================================
   SYNC / EXPORT / THEME / SHORTCUTS
   ========================================================================== */
/* ==========================================================================
   3D VIEW controls
   ========================================================================== */
$('#d3Toggle').onclick=()=>{S.d3.on=S.d3.on?0:1;sync();say(S.d3.on?'3D mode on — drag to rotate':'3D mode off')};
const SCENES3D={
  hero:(i,n,c)=>({x:c*.38,y:Math.abs(c)*.03,s:1.02-Math.abs(c)*.22,ry:-24-c*14,rx:8,rz:-c*3,r:0}),
  side:(i,n,c)=>({x:c*.32,y:0,s:n>1?.8:1,ry:-58,rx:0,rz:0,r:0}),
  stack:(i,n,c)=>({x:c*.13,y:c*.07,s:.92,ry:-32,rx:12,rz:-6,r:0}),
  duo:(i,n,c)=>({x:c*.32,y:0,s:.9,ry:i%2?160:-22,rx:6,rz:0,r:0}),
  flat:(i,n,c)=>({x:c*.3,y:c*.02,s:.85,ry:0,rx:-60,rz:c*14,r:0}),
  iso:(i,n,c)=>({x:c*.3,y:-Math.abs(c)*.02,s:.95,ry:-35,rx:-22,rz:8,r:0})
};
function applyScene3d(name){
  const n=S.slots.length;S.d3.on=1;
  S.slots.forEach((sl,i)=>{const c=i-(n-1)/2;Object.assign(sl,SCENES3D[name](i,n,c))});
  S.land=0;sync();commit();say('3D scene: '+name)
}
$$('#d3Scenes button').forEach(b=>b.onclick=()=>applyScene3d(b.dataset.sc));
$$('#d3Presets button').forEach(b=>b.onclick=()=>{
  const [y,p,r]=b.dataset.a.split(',').map(Number);
  Object.assign(S.slots[S.sel],{ry:y,rx:p,rz:r});sync();commit();say('Angle preset applied');
});
[['d3Yaw','ry'],['d3Pitch','rx'],['d3Roll','rz']].forEach(([id,k])=>{
  const el=$('#'+id);el.oninput=()=>{S.slots[S.sel][k]=+el.value;$('#'+id+'Val').textContent=el.value+'°';fillRange(el);render()};el.onchange=commit;
});
const d3dep=$('#d3Depth');d3dep.oninput=()=>{S.d3.depth=+d3dep.value;$('#d3DepthVal').textContent=d3dep.value+'%';fillRange(d3dep);render()};d3dep.onchange=commit;
$('#d3ApplyAll').onclick=()=>{const s=S.slots[S.sel];S.slots.forEach(x=>{x.ry=s.ry;x.rx=s.rx;x.rz=s.rz});sync();commit();say('Angles applied to all devices')};
$('#d3Reset').onclick=()=>{S.slots.forEach(s=>{s.ry=0;s.rx=0;s.rz=0});sync();commit();say('All angles reset')};
