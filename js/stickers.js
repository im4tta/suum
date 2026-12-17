/* ស៊ុម Suum · js/stickers.js — Animated emoji stickers with sound (Jiggicons, free icons, loaded at run time).
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   EMOJI STICKERS — animated icons with sound from Jiggicons (https://jiggicons.com).
   Only the 80 free icons are used, loaded at run time from the pinned official npm
   package, so the icons are not copied into this repository. Motion + sound by Jiggicons.
   ========================================================================== */
const JG_VER='0.1.1',JG_BASE='https://cdn.jsdelivr.net/npm/jiggicons@'+JG_VER;
const STK_SET=[
 ['Reactions',[['emoji','#FFC83D'],['emoji-laugh','#FFB020'],['heart','#FF4D6D'],['star','#FFC83D'],['ghost','#B8A9FF'],['eye','#5CC8FF'],['handshake','#FFB27A'],['flash','#FFD23F'],['diamond','#5CE1E6'],['lightbulb','#FFD84D']]],
 ['Celebrate',[['confetti','#FF7AC6'],['balloon','#FF5C5C'],['gift','#FF6B9A'],['trophy','#FFC83D'],['rocket','#FF7A45'],['bell','#FFC83D'],['megaphone','#FF8A5C'],['music-note-2','#8A7CFF'],['ice-cream','#FF9EC7'],['campfire','#FF8A3D']]],
 ['Fun',[['camera','#9AA5B1'],['headphones','#7C8CFF'],['key','#FFC83D'],['puzzle-piece','#4CD6A4'],['palette','#FF8A5C'],['bot','#6BE3FF'],['weather-moon','#BFC8FF'],['leaf','#4CD67A'],['beach','#FFB84C'],['parachute','#FF6B6B']]]
];
const STK_DEF=new Map();STK_SET.forEach(([,l])=>l.forEach(([id,c])=>STK_DEF.set(id,{c,name:id.replace(/-2$/,'').replace(/-/g,' ').replace(/^./,m=>m.toUpperCase())})));
const STK_VARS=['outline','solid','duotone','glass'];
const JG={retryAt:0,rt:null,icons:new Map(),stat:new Map(),frames:new Map(),fdone:new Map(),sound:true,vol:.7,variant:'solid',uid:1,built:false,warned:false};
try{const o=JSON.parse(localStorage.getItem('fk-stk')||'null');if(o){JG.sound=o.sound!==false;JG.vol=typeof o.vol==='number'?o.vol:.7;if(STK_VARS.includes(o.variant))JG.variant=o.variant}}catch(_){}
const STK_RT=new Map();
const stkSave=()=>{try{localStorage.setItem('fk-stk',JSON.stringify({sound:JG.sound,vol:JG.vol,variant:JG.variant}))}catch(_){}};
const jgWarn=()=>{if(!JG.warned){JG.warned=true;say('Emoji library couldn’t load — it needs a connection the first time')}};
const jgRuntime=()=>JG.rt||(JG.rt=import(JG_BASE+'/src/index.js').then(m=>{m.setVolume(JG.vol);return m}).catch(e=>{JG.rt=null;jgWarn();throw e}));
const jgIcon=id=>{let p=JG.icons.get(id);if(!p){p=import(JG_BASE+'/icons/'+id+'.js').then(m=>m.default).catch(e=>{JG.icons.delete(id);jgWarn();throw e});JG.icons.set(id,p)}return p};
const jgSvg=(rt,icon,variant,color,size,uid)=>rt.toSvg(icon,{variant,size,uid}).replace('<svg ','<svg style="color:'+color+'" ');
const jgImg=svg=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
const stkKey=st=>st.id+'|'+st.v+'|'+st.c;

/* still image of a sticker (cached) */
function stkStatic(st){
  const key=stkKey(st);let e=JG.stat.get(key);
  if(!e){
    if(performance.now()<JG.retryAt)return Promise.resolve();
    e={img:null,p:null};JG.stat.set(key,e);
    e.p=Promise.all([jgRuntime(),jgIcon(st.id)]).then(([rt,ic])=>jgImg(jgSvg(rt,ic,st.v,st.c,256,'s'))).then(im=>{e.img=im;render();return e}).catch(()=>{JG.stat.delete(key);JG.retryAt=performance.now()+15000});
  }
  return e.p;
}
const stkImgOf=st=>{const e=JG.stat.get(stkKey(st));if(e&&e.img)return e.img;if(!e)stkStatic(st);return null};

/* real Jiggicons motion, sampled into frames: the library animates SVG layers with the Web
   Animations API, so we run it paused, step its clock, and freeze each pose into an image */
function stkFramesOf(st){
  const key=stkKey(st);let p=JG.frames.get(key);if(p)return p;
  p=(async()=>{
    const[rt,ic]=await Promise.all([jgRuntime(),jgIcon(st.id)]);
    const host=document.createElement('div');host.setAttribute('aria-hidden','true');
    host.style.cssText='position:fixed;left:-9999px;top:0;width:256px;height:256px;pointer-events:none';
    host.innerHTML=jgSvg(rt,ic,st.v,st.c,256,'f');document.body.append(host);
    try{
      rt.play(host,ic,{variant:st.v,sound:false});
      const anims=host.getAnimations({subtree:true});
      if(!anims.length)return null;
      const ms=ic.motion.ms,N=Math.max(8,Math.min(32,Math.round(ms/36)));
      const svgEl=host.querySelector('svg'),layers=[...svgEl.querySelectorAll('[data-rig-layer]')],imgs=[];
      for(let k=0;k<=N;k++){
        anims.forEach(a=>{a.pause();a.currentTime=ms*k/N});
        const clone=svgEl.cloneNode(true),cl=[...clone.querySelectorAll('[data-rig-layer]')];
        layers.forEach((el,j)=>{const cs=getComputedStyle(el);cl[j].style.transform=cs.transform;cl[j].style.opacity=cs.opacity});
        imgs.push(jgImg(new XMLSerializer().serializeToString(clone)));
      }
      const out={ms,imgs:await Promise.all(imgs)};JG.fdone.set(key,out);return out;
    }finally{host.remove()}
  })().catch(()=>{JG.frames.delete(key);return null});
  JG.frames.set(key,p);return p;
}
const stkReady=()=>Promise.all(S.stickers.flatMap(st=>[stkStatic(st),stkFramesOf(st)])).catch(()=>{});

async function stkSound(st){
  if(!JG.sound||JG.vol<=0)return;
  try{const[rt,ic]=await Promise.all([jgRuntime(),jgIcon(st.id)]);rt.playSound(ic,{variant:st.v})}catch(_){}
}
function stkLoop(){
  if(stkLoop.raf)return;
  const step=()=>{
    stkLoop.raf=0;let live=false;const now=performance.now();
    STK_RT.forEach(r=>{const f=r.k&&JG.fdone.get(r.k);if(now-r.t0<(f?f.ms:700))live=true});
    render();if(live)stkLoop.raf=requestAnimationFrame(step);
  };
  stkLoop.raf=requestAnimationFrame(step);
}
/* play a sticker's motion (and sound) in the scene */
function stkTrigger(i,withSound=true){
  const st=S.stickers[i];if(!st)return;
  STK_RT.set(st.u,{t0:performance.now(),k:stkKey(st)});
  if(withSound)stkSound(st);
  stkFramesOf(st).then(()=>{const r=STK_RT.get(st.u);if(r)r.t0=Math.min(r.t0+60,performance.now());stkLoop()});
  stkLoop();
}
function stkRect(st,W,H){const px=Math.max(W*st.s/100,W*.03);return{cx:st.x*W,cy:st.y*H,px}}
function hitSticker(p){
  const W=cv.width,H=cv.height;
  for(let i=S.stickers.length-1;i>=0;i--){
    const st=S.stickers[i],r=stkRect(st,W,H),a=-st.r*Math.PI/180,dx=p.x-r.cx,dy=p.y-r.cy;
    const lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);
    if(Math.abs(lx)<=r.px/2&&Math.abs(ly)<=r.px/2)return i;
  }
  return -1;
}
function drawStickers(c,W,H,K){
  const m=S.vid,now=performance.now();
  S.stickers.forEach((st,i)=>{
    const px=W*st.s/100;let img=stkImgOf(st),sc=1,age=-1;
    const fr=JG.fdone.get(stkKey(st));if(!fr&&m.active)stkFramesOf(st);
    if(m.active){const e=.1+.07*i;age=(m.progress-e)*m.dur*1000;if(m.stagger&&age<0)return}
    else{const r=STK_RT.get(st.u);if(r)age=now-r.t0}
    if(fr&&age>=0&&age<fr.ms){img=fr.imgs[Math.min(fr.imgs.length-1,Math.floor(age/fr.ms*(fr.imgs.length-1)))]||img}
    else if(!fr&&age>=0&&age<520){const a=age/520;sc=1+.28*Math.exp(-5*a)*Math.sin(15*a)}
    if(!img)return;
    c.save();c.translate(st.x*W,st.y*H);c.rotate(st.r*Math.PI/180);c.scale(sc,sc);
    c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=px*.12*K;c.shadowOffsetY=px*.05*K;
    c.drawImage(img,-px/2,-px/2,px,px);c.restore();
  });
}
function drawStickerSel(ctx,W,H){
  const st=S.stickers[S.stkSel];if(!st)return;
  const r=stkRect(st,W,H),pad=W*.01;
  ctx.save();ctx.translate(r.cx,r.cy);ctx.rotate(st.r*Math.PI/180);
  ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(1.5,W*.0012);ctx.setLineDash([W*.01,W*.008]);
  ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=4;
  ctx.strokeRect(-r.px/2-pad,-r.px/2-pad,r.px+pad*2,r.px+pad*2);ctx.restore();
}

/* ---- scene editing ---- */
async function stkAdd(id){
  const def=STK_DEF.get(id);if(!def)return;
  const st={u:JG.uid++,id,v:JG.variant,c:def.c,x:+(.5+(Math.random()-.5)*.18).toFixed(3),y:+(.5+(Math.random()-.5)*.18).toFixed(3),s:14,r:0};
  S.stickers.push(st);S.stkSel=S.stickers.length-1;sync();commit();say('Added '+def.name);
  try{await Promise.all([stkStatic(st),stkFramesOf(st)])}catch(_){}
  const i=S.stickers.indexOf(st);if(i>=0)stkTrigger(i);
}
function stkDelete(){
  if(S.stkSel<0)return;S.stickers.splice(S.stkSel,1);S.stkSel=-1;sync();commit();render();say('Sticker removed');
}
function stkEdit(patch,final){
  const st=S.stickers[S.stkSel];if(!st)return;Object.assign(st,patch);
  if('v' in patch||'c' in patch){stkStatic(st);stkFramesOf(st)}
  stkSyncUI();render();if(final)commit();
}
let STKDRAG=null,STKPINCH=null;

/* ---- the Emoji tab ---- */
function stkPaint(){
  $$('#stkGrid .stk').forEach(b=>{
    const id=b.dataset.id,def=STK_DEF.get(id),p=JG.icons.get(id);if(!p)return;
    Promise.all([jgRuntime(),p]).then(([rt,ic])=>{b.innerHTML=jgSvg(rt,ic,JG.variant,def.c,30,'p'+id);b.classList.remove('skel');b._ic=ic}).catch(()=>{});
  });
}
function stkInit(){
  if(JG.built)return;JG.built=true;
  const grid=$('#stkGrid');grid.innerHTML='';
  STK_SET.forEach(([g,list])=>{
    const lab=document.createElement('div');lab.className='glabel';lab.textContent=g;grid.append(lab);
    const row=document.createElement('div');row.className='stk-grid';
    list.forEach(([id])=>{
      const b=document.createElement('button');b.type='button';b.className='stk skel';b.dataset.id=id;b.title=STK_DEF.get(id).name;b.setAttribute('aria-label','Add '+STK_DEF.get(id).name);
      b.style.setProperty('--c',STK_DEF.get(id).c);
      const play=()=>{if(b._ic&&JG.rt)JG.rt.then(rt=>rt.play(b,b._ic,{variant:JG.variant,sound:JG.sound}))};
      b.addEventListener('pointerenter',play);b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))play()});
      b.onclick=()=>stkAdd(id);
      row.append(b);jgIcon(id).catch(()=>{});
    });
    grid.append(row);
  });
  Promise.all(STK_SET.flatMap(([,l])=>l.map(([id])=>jgIcon(id).catch(()=>null)))).then(stkPaint);
}
function stkSyncUI(){
  if(!$('#stkEdit'))return;
  const st=S.stickers[S.stkSel];
  $('#stkEdit').hidden=!st;$('#stkCount').textContent=S.stickers.length;
  if(st){
    $('#stkName').textContent=(STK_DEF.get(st.id)||{name:st.id}).name;
    [['stkSize',st.s,'%'],['stkRot',st.r,'°']].forEach(([id,v,su])=>{const el=$('#'+id);el.value=Math.round(v);$('#'+id+'Val').textContent=Math.round(v)+su;fillRange(el)});
    $('#stkColor').value=st.c;
  }
  const cur=st?st.v:JG.variant;
  $$('#stkVar button').forEach((b,i)=>b.setAttribute('aria-pressed',STK_VARS[i]===cur?'true':'false'));
  const sb=$('#stkSound');sb.classList.toggle('on',JG.sound);sb.textContent=JG.sound?'Sound on':'Sound off';
  $('#stkVol').value=Math.round(JG.vol*100);$('#stkVolVal').textContent=Math.round(JG.vol*100)+'%';fillRange($('#stkVol'));
  if(S.stickers.length)stkReady().then(()=>render());
}
seg($('#stkVar'),['Outline','Solid','Duotone','Glass'],i=>{
  JG.variant=STK_VARS[i];stkSave();
  if(S.stickers[S.stkSel])stkEdit({v:STK_VARS[i]},true);else stkSyncUI();
  stkPaint();
});
$('#stkSound').onclick=()=>{JG.sound=!JG.sound;stkSave();if(JG.rt)JG.rt.then(rt=>rt.setVolume(JG.sound?JG.vol:0));stkSyncUI();say(JG.sound?'Emoji sound on':'Emoji sound off')};
$('#stkVol').oninput=e=>{JG.vol=+e.target.value/100;if(JG.rt)JG.rt.then(rt=>rt.setVolume(JG.sound?JG.vol:0));stkSyncUI()};
$('#stkVol').onchange=stkSave;
$('#stkSize').oninput=e=>stkEdit({s:+e.target.value});$('#stkSize').onchange=commit;
$('#stkRot').oninput=e=>stkEdit({r:+e.target.value});$('#stkRot').onchange=commit;
$('#stkColor').oninput=e=>stkEdit({c:e.target.value});$('#stkColor').onchange=commit;
$('#stkReplay').onclick=()=>{if(S.stkSel>=0)stkTrigger(S.stkSel)};
$('#stkDup').onclick=()=>{const st=S.stickers[S.stkSel];if(!st)return;const n={...st,u:JG.uid++,x:Math.min(.95,st.x+.05),y:Math.min(.95,st.y+.05)};S.stickers.push(n);S.stkSel=S.stickers.length-1;sync();commit();stkTrigger(S.stkSel)};
$('#stkDel').onclick=stkDelete;
$('#stkClear').onclick=()=>{S.stickers=[];S.stkSel=-1;sync();commit();render();say('All stickers cleared')};
/* ids must stay unique after loading a saved scene */
function stkFix(){let mx=0;S.stickers.forEach(s=>{if(!s.u)s.u=0;mx=Math.max(mx,s.u)});S.stickers.forEach(s=>{if(!s.u)s.u=++mx});JG.uid=Math.max(JG.uid,mx+1)}

/* sticker sounds in recorded video: render each cue and schedule it into the recorder's audio graph */
async function stkAudioPlan(dur){
  if(!S.stickers.length||!JG.sound||JG.vol<=0)return null;
  const[aud,foley]=await Promise.all([import(JG_BASE+'/src/audio.js'),import(JG_BASE+'/src/engine/library-foley.mjs')]);
  const AC=window.AudioContext||window.webkitAudioContext;
  audioCtx=audioCtx||new AC();audioDest=audioDest||audioCtx.createMediaStreamDestination();
  await audioCtx.resume();
  const items=[];
  for(let i=0;i<S.stickers.length;i++){
    const st=S.stickers[i],ic=await jgIcon(st.id),s=aud.renderStereo(ic,st.v);
    const buf=audioCtx.createBuffer(2,s.left.length,foley.soundRate);buf.copyToChannel(s.left,0);buf.copyToChannel(s.right,1);
    items.push({buf,at:(.1+.07*i)*dur/1000});
  }
  return{start(){
    const base=audioCtx.currentTime+.02;
    items.forEach(it=>{const src=audioCtx.createBufferSource(),g=audioCtx.createGain();g.gain.value=Math.min(1,JG.vol*1.4);src.buffer=it.buf;src.connect(g);g.connect(audioDest);src.start(base+it.at)});
  }};
}
