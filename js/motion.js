/* ស៊ុម Suum · js/motion.js — Easing, particles, Lottie screens, screen recordings, GIF and MP4 export.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   MOTION EXTRAS — easing curves, particles, Lottie screens, real animated GIFs
   Uses gifenc (MIT) and lottie-web (MIT), loaded from the pinned jsDelivr packages when first needed.
   ========================================================================== */
let keepLot=false;
/* easing: the usual tween curves (Anime.js / Shifty style), all pure functions of progress 0..1 */
const EASE_KEYS=['smooth','linear','back','elastic','bounce','expo'];
const EASES={
  smooth:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,
  linear:t=>t,
  back:t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)},
  elastic:t=>t===0?0:t===1?1:Math.pow(2,-10*t)*Math.sin((t*10-.75)*(2*Math.PI)/3)+1,
  bounce:t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375},
  expo:t=>t>=1?1:1-Math.pow(2,-10*t)
};

/* particles: every particle is a pure function of time, so scrubbing, video and GIF export all match and loop cleanly */
const FX_TYPES=['Off','Confetti','Sparkle','Snow','Bubbles'];
const FX_COL=['#FF5C35','#FFA24A','#FFD84D','#4CD6A4','#5CC8FF','#B8A9FF','#FF7AC6'];
const fxR=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
function drawFx(c,W,H,tMs){
  const fx=S.fx;if(!fx||!fx.type)return;
  const T=tMs/1000,base=S.vid.active?S.vid.dur:6;
  c.save();
  for(let i=0;i<fx.amount;i++){
    const per=base/(1+Math.floor(fxR(i,1)*3)),ph=T/per+fxR(i,2),u=ph-Math.floor(ph),x0=fxR(i,3)*W,sz=W*(.007+fxR(i,4)*.012);
    if(fx.type===1){
      const y=-.05*H+u*1.1*H,x=x0+Math.sin((u*2+fxR(i,5))*Math.PI*2)*W*.03;
      c.save();c.translate(x,y);c.rotate((ph*2+fxR(i,6))*Math.PI*2);c.scale(1,Math.cos((ph*3+fxR(i,7))*Math.PI*2));
      c.fillStyle=FX_COL[Math.floor(fxR(i,8)*FX_COL.length)];c.fillRect(-sz,-sz*.5,sz*2,sz);c.restore();
    }else if(fx.type===2){
      const y0=fxR(i,10)*H,tw=Math.pow(Math.max(0,Math.sin(u*Math.PI)),3),s=sz*3.2*tw;if(s<.5)continue;
      c.save();c.translate(x0,y0);c.rotate(Math.PI/4*(fxR(i,6)>.5?1:0));c.globalAlpha=.25+.75*tw;c.fillStyle=fxR(i,8)>.5?'#fff4c2':'#ffffff';
      c.shadowColor='#ffd84d';c.shadowBlur=s*1.2;
      c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?s*.22:s;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.restore();
    }else if(fx.type===3){
      const y=-.03*H+u*1.06*H,x=x0+Math.sin((u*3+fxR(i,5))*Math.PI*2)*W*.025;
      c.globalAlpha=.55+fxR(i,9)*.4;c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,sz*.55,0,7);c.fill();
    }else{
      const r=sz*(1.1+fxR(i,9)*1.3),y=H*(1.06-u*1.14),x=x0+Math.sin((u*2+fxR(i,5))*Math.PI*2)*W*.03;
      c.globalAlpha=1;c.lineWidth=Math.max(1,r*.12);c.strokeStyle='rgba(255,255,255,.6)';c.fillStyle='rgba(255,255,255,.12)';
      c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();
      c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(x-r*.35,y-r*.35,r*.22,0,7);c.fill();
    }
  }
  c.restore();
}
function fxSync(){
  if(!$('#fxType'))return;
  $$('#fxType button').forEach((b,i)=>b.setAttribute('aria-pressed',i===S.fx.type?'true':'false'));
  const a=$('#fxAmt');if(+a.value!==S.fx.amount){a.value=S.fx.amount;fillRange(a)}$('#fxAmtVal').textContent=S.fx.amount;
  $$('#gifSize button').forEach((b,i)=>b.setAttribute('aria-pressed',i===GIF.size?'true':'false'));
}
seg($('#fxType'),FX_TYPES,i=>{S.fx.type=i;sync();commit()});
$('#fxAmt').oninput=e=>{S.fx.amount=+e.target.value;$('#fxAmtVal').textContent=e.target.value;fillRange(e.target);render()};
$('#fxAmt').onchange=commit;

/* Lottie: any .json animation can be a device's screen */
const LOT={lib:null,cache:new Map()};
const lottieLib=()=>LOT.lib||(LOT.lib=new Promise((res,rej)=>{
  if(window.lottie)return res(window.lottie);
  const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/lottie-web@5.13.0/build/player/lottie_light_canvas.min.js';
  sc.onload=()=>res(window.lottie);sc.onerror=()=>{LOT.lib=null;rej(new Error('lottie'))};document.head.append(sc);
}));
function lotFrame(idx,w,h,tMs){
  const L=S.lotties[idx];if(!L)return null;
  const key=idx+'|'+w+'x'+h+'|'+(S.fit?1:0);let e=LOT.cache.get(key);
  if(!e){
    if(!window.lottie){lottieLib().then(()=>render()).catch(()=>say('The Lottie player couldn’t load — it needs a connection the first time'));return null}
    if(LOT.cache.size>=6){const k=LOT.cache.keys().next().value;try{LOT.cache.get(k).anim.destroy()}catch(_){}LOT.cache.delete(k)}
    const cv2=document.createElement('canvas');cv2.width=w;cv2.height=h;
    const anim=window.lottie.loadAnimation({renderer:'canvas',loop:false,autoplay:false,animationData:JSON.parse(JSON.stringify(L.json)),
      rendererSettings:{context:cv2.getContext('2d'),clearCanvas:true,preserveAspectRatio:S.fit?'xMidYMid meet':'xMidYMid slice'}});
    e={cv:cv2,anim};LOT.cache.set(key,e);
  }
  const fr=L.json.fr||30,total=Math.max(1,(L.json.op||0)-(L.json.ip||0)),f=((tMs/1000)*fr)%total;
  try{e.anim.goToAndStop(f,true)}catch(_){}
  return e.cv;
}
function lottieSample(){
  const ease={i:{x:[.4,.4,.4],y:[1,1,1]},o:{x:[.6,.6,.6],y:[0,0,0]}};
  const ks=(p,s)=>({o:{a:0,k:100},r:{a:0,k:0},p:{a:0,k:p},a:{a:0,k:[0,0,0]},s});
  return{v:'5.7.0',fr:30,ip:0,op:90,w:360,h:640,nm:'Suum sample',ddd:0,assets:[],layers:[
    {ddd:0,ind:1,ty:4,nm:'ring',sr:1,ks:{...ks([180,320,0],{a:0,k:[100,100,100]}),r:{a:1,k:[{i:{x:[0],y:[1]},o:{x:[1],y:[0]},t:0,s:[0]},{t:90,s:[360]}]}},ao:0,
      shapes:[{ty:'gr',it:[{ty:'rc',p:{a:0,k:[0,0]},s:{a:0,k:[250,250]},r:{a:0,k:70},nm:'r'},{ty:'st',c:{a:0,k:[1,.64,.29,1]},o:{a:0,k:100},w:{a:0,k:10},lc:2,lj:2,nm:'s'},
        {ty:'tr',p:{a:0,k:[0,0]},a:{a:0,k:[0,0]},s:{a:0,k:[100,100]},r:{a:0,k:0},o:{a:0,k:100}}],nm:'g'}],ip:0,op:90,st:0,bm:0},
    {ddd:0,ind:2,ty:4,nm:'orb',sr:1,ks:ks([180,320,0],{a:1,k:[{...ease,t:0,s:[70,70,100]},{...ease,t:45,s:[118,118,100]},{t:90,s:[70,70,100]}]}),ao:0,
      shapes:[{ty:'gr',it:[{ty:'el',p:{a:0,k:[0,0]},s:{a:0,k:[170,170]},nm:'e'},{ty:'fl',c:{a:0,k:[1,.36,.2,1]},o:{a:0,k:100},r:1,nm:'f'},
        {ty:'tr',p:{a:0,k:[0,0]},a:{a:0,k:[0,0]},s:{a:0,k:[100,100]},r:{a:0,k:0},o:{a:0,k:100}}],nm:'g'}],ip:0,op:90,st:0,bm:0},
    {ddd:0,ind:3,ty:1,nm:'bg',sr:1,ks:{o:{a:0,k:100},r:{a:0,k:0},p:{a:0,k:[180,320,0]},a:{a:0,k:[180,320,0]},s:{a:0,k:[100,100,100]}},ao:0,sw:360,sh:640,sc:'#101826',ip:0,op:90,st:0,bm:0}]};
}
function addLottie(json,name){
  S.lotties.push({name,json});const sl=S.slots[S.sel];sl.lot=S.lotties.length-1;sl.img=null;sl.clip=null;
  sync();commit();lottieLib().then(()=>render()).catch(()=>say('The Lottie player couldn’t load — it needs a connection the first time'));
  say('Lottie playing on device '+(S.sel+1));
}
$('#addLottie').onclick=()=>$('#lottieFile').click();
$('#lottieSample').onclick=()=>addLottie(lottieSample(),'Sample · pulse');
$('#lottieFile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const j=JSON.parse(await f.text());if(!j||!Array.isArray(j.layers)||!j.w||!j.h)throw 0;addLottie(j,f.name)}
  catch(_){say('That file isn’t a Lottie animation (.json)')}
};

/* Screen recordings: a video file plays as a device's screen (muted, looping).
   The preview just lets it play; the studio timeline and the MP4/GIF export set its time exactly, frame by frame. */
const CLIP={hold:false};
function clipEl(url){
  const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='auto';
  v.setAttribute('muted','');v.setAttribute('playsinline','');v.src=url;return v;
}
function addClip(file,to){
  const url=URL.createObjectURL(file),v=clipEl(url);let done=false;
  v.onloadeddata=()=>{
    if(done)return;done=true;
    S.clips.push({name:file.name||'Recording',url,blob:file,el:v});
    const i=to!=null&&S.slots[to]?to:S.sel,sl=S.slots[i];sl.clip=S.clips.length-1;sl.img=null;sl.lot=null;sl.ix=0;sl.iy=0;sl.iscale=1;
    v.play().catch(()=>{});renderClips();sync();commit();
    say('Screen recording playing on device '+(i+1)+' · '+fmtSec(v.duration));
  };
  v.onerror=()=>{if(!done)say('This browser can’t play that video. Try an MP4 (H.264) or WebM file')};
}
const fmtSec=s=>isFinite(s)?(s<60?s.toFixed(1)+' s':Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0')):'';
const clipsInUse=()=>[...new Set(S.slots.filter(sl=>!sl.hidden&&sl.img==null&&sl.clip!=null&&S.clips[sl.clip]).map(sl=>sl.clip))].map(i=>S.clips[i]);
/* live preview: free-running outside the studio; locked to the playhead inside it */
function clipsPreview(){
  if(CLIP.hold||!S.clips.length)return;
  const m=S.vid,used=new Set(clipsInUse());
  S.clips.forEach(c=>{
    const v=c.el;if(!v)return;
    if(!used.has(c)){if(!v.paused)v.pause();return}
    if(!m.active){if(v.paused)v.play().catch(()=>{});return}
    if(v.readyState<1)return;
    const d=v.duration||1,want=(m.playhead*m.dur)%d;
    if(m.playing){if(v.paused)v.play().catch(()=>{});if(Math.abs(v.currentTime-want)>.35)v.currentTime=want}
    else{if(!v.paused)v.pause();if(Math.abs(v.currentTime-want)>.02)v.currentTime=want}
  });
}
/* exports: move every recording on screen to time tMs and wait until that frame is ready */
function clipsAt(tMs){
  const list=clipsInUse();if(!list.length)return Promise.resolve();
  const meta=v=>v.readyState>=1?Promise.resolve():new Promise(r=>{const t=setTimeout(r,3000);v.addEventListener('loadedmetadata',()=>{clearTimeout(t);r()},{once:true})});
  return Promise.all(list.map(c=>meta(c.el).then(()=>new Promise(res=>{
    const v=c.el;if(!v.paused)v.pause();
    const d=v.duration||1,want=Math.min(d-.001,((tMs/1000)%d+d)%d);
    if(Math.abs(v.currentTime-want)<.0005&&v.readyState>=2)return res();
    let to=0;const ok=()=>{clearTimeout(to);v.removeEventListener('seeked',ok);res()};
    v.addEventListener('seeked',ok);to=setTimeout(ok,1500);v.currentTime=want;
  }))));
}
function removeClip(i){
  const c=S.clips[i];if(!c)return;try{c.el.pause();c.el.removeAttribute('src');c.el.load()}catch(_){}
  S.clips.splice(i,1);
  S.slots.forEach(s=>{if(s.clip===i)s.clip=null;else if(s.clip>i)s.clip--});
  renderClips();sync();commit();say('Screen recording removed');
}
function renderClips(){
  const el=$('#clipList');if(!el)return;el.innerHTML='';
  S.clips.forEach((c,i)=>{
    const row=document.createElement('div');row.className='clip-row';
    const use=document.createElement('button');use.className='tiny-btn clip-use';use.type='button';
    use.textContent=(i+1)+'. '+c.name+(c.el&&c.el.duration?' · '+fmtSec(c.el.duration):'');
    use.title='Play this recording on the selected device';
    use.onclick=()=>{const sl=S.slots[S.sel];sl.clip=i;sl.img=null;sl.lot=null;sync();commit();say('Recording on device '+(S.sel+1))};
    const del=document.createElement('button');del.className='tiny-btn';del.type='button';del.textContent='×';
    del.setAttribute('aria-label','Remove recording '+c.name);del.onclick=()=>removeClip(i);
    row.append(use,del);el.append(row);
  });
}
$('#addClip').onclick=()=>$('#clipFile').click();
$('#clipFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)addClip(f)};

/* animated GIF: render the scene frame by frame (not in real time) and encode with gifenc */
const GIF={size:0,busy:false,mod:null};
const GIF_W=[480,720];
const gifLib=()=>GIF.mod||(GIF.mod=import('https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js').catch(e=>{GIF.mod=null;throw e}));
seg($('#gifSize'),['Small · 480 px','Medium · 720 px'],i=>{GIF.size=i;fxSync()});
async function exportGif(o={}){
  if(GIF.busy)return;GIF.busy=true;const board=!!o.board&&S.board.shots.length>0;
  const m=S.vid,btn=$('#exportGif'),ov=$('#renderOverlay'),h3=ov.querySelector('h3'),oldH3=h3.textContent;
  const keep={a:m.active,p:m.progress};let cancelled=false;
  try{
    btn.disabled=true;say('Preparing the GIF…');
    await stkReady();const lib=await gifLib();
    const[vw,vh]=videoSize(),gw=GIF_W[GIF.size],gh=Math.max(2,Math.round(gw*vh/vw));
    const dur=board?boardDur():m.dur,fps=Math.max(5,Math.min(15,Math.floor((board?240:120)/dur))),N=Math.round(dur*fps);
    const r=vw/vh;let lw,lh;if(r>=1){lw=1600;lh=Math.max(1,Math.round(1600/r))}else{lh=1600;lw=Math.max(1,Math.round(1600*r))}
    const c=document.createElement('canvas');c.width=gw;c.height=gh;const x=c.getContext('2d',{willReadFrequently:true});
    const flat=S.tr?document.createElement('canvas'):null;if(flat){flat.width=gw;flat.height=gh}
    const enc=lib.GIFEncoder();m.active=1;CLIP.hold=true;
    h3.textContent=board?'Rendering your storyboard GIF':'Rendering your GIF';$('#rinfo').textContent=gw+' px · '+fps+' fps · '+dur+' s · '+N+' frames';
    $('#rbarFill').style.width='0%';$('#rpct').textContent='0%';ov.classList.add('show');
    $('#rcancel').onclick=()=>{cancelled=true};
    for(let i=0;i<N&&!cancelled;i++){
      if(board)await drawBoardAt(x,gw,gh,i/N*dur,true);
      else{m.progress=i/N;await clipsAt(i/N*dur*1000);m.progress=i/N;drawScene(x,lw,lh,gw/lw,m.progress*dur*1000)}
      let src=c;
      if(flat){const fx2=flat.getContext('2d');fx2.fillStyle=S.a;fx2.fillRect(0,0,gw,gh);fx2.drawImage(c,0,0);src=flat}
      const data=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,gw,gh).data;
      const palette=lib.quantize(data,256),index=lib.applyPalette(data,palette);
      enc.writeFrame(index,gw,gh,{palette,delay:Math.round(1000/fps),repeat:0});
      const pc=Math.round((i+1)/N*100);$('#rbarFill').style.width=pc+'%';$('#rpct').textContent=pc+'%';
      await new Promise(res=>setTimeout(res,0));
    }
    if(cancelled)return say('GIF cancelled');
    enc.finish();const blob=new Blob([enc.bytes()],{type:'image/gif'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=board?'suum-storyboard.gif':'suum-animation.gif';a.click();
    say('Exported GIF · '+(blob.size/1048576).toFixed(1)+' MB · '+N+' frames');
    return blob;
  }catch(e){say('Couldn’t make the GIF — it needs a connection the first time to load the encoder')}
  finally{CLIP.hold=false;m.active=keep.a;m.progress=keep.p;ov.classList.remove('show');h3.textContent=oldH3;btn.disabled=false;GIF.busy=false;if(o.board)renderBoard();render()}
}
$('#exportGif').onclick=exportGif;

/* MP4: render every frame off-screen and encode with the browser's own WebCodecs, then mux with mp4-muxer (MIT) */
const MP4={mod:null,busy:false};
const mp4Lib=()=>MP4.mod||(MP4.mod=import('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs').catch(e=>{MP4.mod=null;throw e}));
function drawAtProgress(x,w,h,p){
  const m=S.vid;m.progress=p;const r=w/h;let lw,lh;
  if(r>=1){lw=1600;lh=Math.max(1,Math.round(1600/r))}else{lh=1600;lw=Math.max(1,Math.round(1600*r))}
  drawScene(x,lw,lh,w/lw,p*m.dur*1000);
}
async function pickMp4Video(w,h,fps,bitrate){
  const big=w*h>1920*1088;
  const tries=[['avc',big?['avc1.640033','avc1.640034']:['avc1.640028','avc1.64002A','avc1.640033']],['vp9',['vp09.00.40.08','vp09.00.50.08']]];
  for(const[k,list]of tries)for(const codec of list){
    try{const r=await VideoEncoder.isConfigSupported({codec,width:w,height:h,bitrate,framerate:fps});if(r&&r.supported)return{k,codec}}catch(_){}
  }
  return null;
}
async function pickMp4Audio(){
  for(const[k,codec]of[['aac','mp4a.40.2'],['opus','opus']]){
    try{const r=await AudioEncoder.isConfigSupported({codec,sampleRate:48000,numberOfChannels:2,bitrate:128000});if(r&&r.supported)return{k,codec}}catch(_){}
  }
  return null;
}
/* the soundtrack and the sticker sounds, mixed offline into one stereo buffer */
async function mixMp4Audio(dur){
  const SR=48000,off=new OfflineAudioContext(2,Math.max(1,Math.ceil(dur*SR)),SR);let any=false;
  if(audioEl&&S.vid.audio&&audioEl.src){
    try{
      const buf=await off.decodeAudioData(await (await fetch(audioEl.src)).arrayBuffer());
      const src=off.createBufferSource(),g=off.createGain();src.buffer=buf;src.loop=true;g.gain.value=(S.vid.audioVol==null?70:S.vid.audioVol)/100;
      src.connect(g);g.connect(off.destination);src.start(0);any=true;
    }catch(_){}
  }
  if(S.stickers.length&&JG.sound&&JG.vol>0){
    try{
      const[aud,foley]=await Promise.all([import(JG_BASE+'/src/audio.js'),import(JG_BASE+'/src/engine/library-foley.mjs')]);
      for(let i=0;i<S.stickers.length;i++){
        const st=S.stickers[i],ic=await jgIcon(st.id),cue=aud.renderStereo(ic,st.v);
        const b=off.createBuffer(2,cue.left.length,foley.soundRate);b.copyToChannel(cue.left,0);b.copyToChannel(cue.right,1);
        const src=off.createBufferSource(),g=off.createGain();src.buffer=b;g.gain.value=Math.min(1,JG.vol*1.4);src.connect(g);g.connect(off.destination);
        src.start((.1+.07*i)*dur);any=true;
      }
    }catch(_){}
  }
  return any?await off.startRendering():null;
}
async function exportMp4(o={}){
  if(MP4.busy)return;const board=!!o.board&&S.board.shots.length>0;
  if(!window.VideoEncoder||!window.VideoFrame)return say('This browser can’t encode MP4. Use “Record video” instead');
  MP4.busy=true;
  const m=S.vid,btn=$('#exportMp4'),ov=$('#renderOverlay'),h3=ov.querySelector('h3'),oldH3=h3.textContent;
  const keep={a:m.active,p:m.progress};let cancelled=false,failed=null;
  try{
    btn.disabled=true;say('Preparing the MP4…');
    await stkReady();const lib=await mp4Lib();
    const[w,h]=videoSize(),fps=m.fps,dur=board?boardDur():m.dur,N=Math.round(dur*fps),bitrate=Math.round(BITRATE[m.bitrate]*(m.res?2.2:1));
    const vc=await pickMp4Video(w,h,fps,bitrate);if(!vc){say('This browser can’t encode video at this size. Try FHD or “Record video”');return}
    const mix=(window.AudioEncoder&&window.AudioData)?await mixMp4Audio(dur):null;
    const ac=mix?await pickMp4Audio():null;
    const target=new lib.ArrayBufferTarget();
    const muxer=new lib.Muxer({target,fastStart:'in-memory',video:{codec:vc.k,width:w,height:h,frameRate:fps},
      ...(ac?{audio:{codec:ac.k,numberOfChannels:2,sampleRate:48000}}:{})});
    const venc=new VideoEncoder({output:(c,meta)=>muxer.addVideoChunk(c,meta),error:e=>{failed=e}});
    venc.configure({codec:vc.codec,width:w,height:h,bitrate,framerate:fps});
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{alpha:false});
    m.active=1;CLIP.hold=true;h3.textContent=board?'Rendering your storyboard':'Rendering your MP4';
    $('#rinfo').textContent=w+'×'+h+' · '+fps+' fps · '+dur+' s · '+(vc.k==='avc'?'H.264':'VP9')+(ac?' + '+(ac.k==='aac'?'AAC':'Opus'):'');
    $('#rbarFill').style.width='0%';$('#rpct').textContent='0%';ov.classList.add('show');$('#rcancel').onclick=()=>{cancelled=true};
    for(let i=0;i<N&&!cancelled&&!failed;i++){
      if(board)await drawBoardAt(x,w,h,i/fps,true);
      else{await clipsAt(i/N*dur*1000);drawAtProgress(x,w,h,i/N)}
      const fr=new VideoFrame(c,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});
      venc.encode(fr,{keyFrame:i%(fps*2)===0});fr.close();
      while(venc.encodeQueueSize>6)await new Promise(r=>setTimeout(r,2));
      const pc=Math.round((i+1)/N*(ac?90:100));$('#rbarFill').style.width=pc+'%';$('#rpct').textContent=pc+'%';
      if(i%2===0)await new Promise(r=>setTimeout(r,0));
    }
    if(cancelled){try{venc.close()}catch(_){}return say('MP4 cancelled')}
    await venc.flush();if(failed)throw failed;
    if(ac){
      const aenc=new AudioEncoder({output:(c2,meta)=>muxer.addAudioChunk(c2,meta),error:e=>{failed=e}});
      aenc.configure({codec:ac.codec,sampleRate:48000,numberOfChannels:2,bitrate:128000});
      const L=mix.getChannelData(0),Rr=mix.getChannelData(1),step=48000;
      for(let o=0;o<L.length;o+=step){
        const n=Math.min(step,L.length-o),data=new Float32Array(n*2);data.set(L.subarray(o,o+n),0);data.set(Rr.subarray(o,o+n),n);
        const ad=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(o/48000*1e6),data});
        aenc.encode(ad);ad.close();
      }
      await aenc.flush();aenc.close();if(failed)throw failed;
    }
    venc.close();muxer.finalize();
    const blob=new Blob([target.buffer],{type:'video/mp4'}),a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=board?'suum-storyboard.mp4':'suum-video.mp4';a.click();
    const note=(vc.k!=='avc'?' · VP9 (this browser has no H.264 encoder)':'')+(mix&&!ac?' · no audio (browser can’t encode it)':ac&&ac.k==='opus'?' · Opus audio':'');
    say('Exported MP4 · '+(blob.size/1048576).toFixed(1)+' MB'+note);
    return blob;
  }catch(e){say('Couldn’t make the MP4 — it needs a connection the first time to load the muxer')}
  finally{CLIP.hold=false;m.active=keep.a;m.progress=keep.p;ov.classList.remove('show');h3.textContent=oldH3;btn.disabled=false;MP4.busy=false;if(o.board)renderBoard();render()}
}
$('#exportMp4').onclick=exportMp4;
