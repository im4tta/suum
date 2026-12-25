/* ស៊ុម Suum · js/video.js — Real-time recording, keyframes, captions, voiceover, the Video Studio.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   VIDEO EXPORT — real-time recording of the live scene at FHD / 4K
   ========================================================================== */
/* ==========================================================================
   VIDEO EXTRAS — keyframes, subtitles, voiceover, presets, queue, commands
   ========================================================================== */
function renderKeys(){
  const el=$('#keyList');el.innerHTML='';
  [...S.keys].sort((a,b)=>a.t-b.t).forEach((k,i)=>{
    const row=document.createElement('div');row.className='scene-item';
    row.innerHTML='<span style="flex:none;font:600 10px Space Grotesk;color:var(--accent)">'+(k.t*100).toFixed(0)+'%</span>'+
      ['x','y','s','r'].map(f=>'<input type="number" step="0.1" value="'+k[f]+'" data-f="'+f+'" style="width:42px;font-size:10px;background:var(--bg2);color:var(--txt);border:1px solid var(--line);border-radius:5px;padding:3px" title="'+f+'">').join('')+
      '<button data-a="del">×</button>';
    row.querySelectorAll('input').forEach(inp=>inp.onchange=()=>{k[inp.dataset.f]=+inp.value;render();commit()});
    row.querySelector('[data-a=del]').onclick=()=>{S.keys.splice(S.keys.indexOf(k),1);renderKeys();render()};
    el.append(row);
  });
};
$('#addKey').onclick=()=>{
  const t=S.vid.playhead;
  if(S.keys.some(k=>Math.abs(k.t-t)<.01))return say('A keyframe already exists here');
  S.keys.push({t,x:0,y:0,s:1+S.vid.intensity/1000,r:0});S.keys.sort((a,b)=>a.t-b.t);
  renderKeys();sync();commit();say('Keyframe at '+(t*100).toFixed(0)+'%');
};
seg($('#textAnim'),['Fade','Rise','Type'],i=>{S.vid.textAnim=i;sync()});
function parseSRT(txt){
  return txt.trim().split(/\r?\n\r?\n/).map(block=>{
    const lines=block.split(/\r?\n/),tm=lines[1]||'';
    const m=tm.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d+)\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d+)/);
    if(!m)return null;
    const sec=(h,mi,s,ms)=>+h*3600+ +mi*60+ +s+ +ms/1000;
    return{start:sec(m[1],m[2],m[3],m[4]),end:sec(m[5],m[6],m[7],m[8]),text:lines.slice(2).join(' ')};
  }).filter(Boolean);
}
$('#addSrt').onclick=()=>$('#srtFile').click();
$('#srtFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  S.captions=parseSRT(await f.text());$('#srtInfo').textContent=f.name+' · '+S.captions.length+' captions';say('Subtitles loaded');e.target.value='';
};
function loadAudioUrl(url,name){
  try{
    if(audioEl){audioEl.pause();audioEl.src=''}
    const AC=window.AudioContext||window.webkitAudioContext;audioCtx=audioCtx||new AC();
    audioEl=new Audio(url);audioEl.loop=!!S.vid.loop;
    if(audioSrc)audioSrc.disconnect();
    audioSrc=audioCtx.createMediaElementSource(audioEl);
    audioGain=audioGain||audioCtx.createGain();audioDest=audioDest||audioCtx.createMediaStreamDestination();
    audioSrc.connect(audioGain);audioGain.connect(audioCtx.destination);audioGain.connect(audioDest);
    audioGain.gain.value=S.vid.audioVol/100;S.vid.audio={name};updateVideoUI();say('Soundtrack: '+name);
  }catch(_){say('Could not load audio')}
}
$('#recVoice').onclick=async()=>{
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const mr=new MediaRecorder(stream),chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);
    const done=new Promise(r=>mr.onstop=r);mr.start();say('Recording voiceover…');
    await new Promise(r=>setTimeout(r,S.vid.dur*1000));mr.stop();await done;
    stream.getTracks().forEach(t=>t.stop());
    const blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});
    S.voiceover={url:URL.createObjectURL(blob),name:'Voiceover '+new Date().toLocaleTimeString()};
    $('#voiceInfo').textContent=S.voiceover.name;say('Voiceover recorded');
  }catch(_){say('Microphone unavailable')}
};
$('#useVoice').onclick=()=>{if(!S.voiceover)return say('Record a voiceover first');loadAudioUrl(S.voiceover.url,S.voiceover.name)};
$('#exportLoop').onclick=async()=>{
  const old=saveBlob,od=S.vid.dur,ol=S.vid.loop;
  saveBlob=(b,n)=>old(b,n+'-loop');S.vid.dur=3;S.vid.loop=1;
  await recordVideo();S.vid.dur=od;S.vid.loop=ol;saveBlob=old;
};
$('#spriteSheet').onclick=()=>{
  const N=12,cols=4,rows=3,fw=320,fh=Math.round(fw*RAT[S.ratio][2]/RAT[S.ratio][1]);
  const c=document.createElement('canvas');c.width=cols*fw;c.height=rows*fh;const x=c.getContext('2d');
  const oa=S.vid.active,op=S.vid.progress;S.vid.active=1;
  for(let i=0;i<N;i++){
    S.vid.progress=i/(N-1);
    x.save();x.translate((i%cols)*fw,Math.floor(i/cols)*fh);
    drawScene(x,fw,fh,fw/1600,S.vid.progress*S.vid.dur*1000);x.restore();
  }
  S.vid.active=oa;S.vid.progress=op;
  c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='suum-sprites.webp';a.click();say('Sprite sheet exported')},'image/webp',.92);
};
const SOCIAL=[['Reels',1,3,3,30],['TikTok',1,3,3,30],['YouTube',1,2,10,30],['Feed',0,0,5,30],['X',0,2,5,30],['Story',1,3,5,30]];
(function(){const el=$('#socialPresets');el.innerHTML='';SOCIAL.forEach(([n,res,rat,dur,fps])=>{
  const b=document.createElement('button');b.className='tile';b.textContent=n;
  b.onclick=()=>{S.vid.res=res;S.ratio=rat;S.vid.dur=dur;S.vid.fps=fps;S.vid.orient=rat===3?1:0;sync();commit();say('Preset: '+n)};el.append(b);
})})();
function renderQueue(){
  const el=$('#queueList');el.innerHTML='';
  S.queue.forEach((j,i)=>{const row=document.createElement('div');row.className='scene-item';
    row.innerHTML='<span>'+j.name+'</span><button data-a="run">▶</button><button data-a="del">×</button>';
    row.querySelector('[data-a=run]').onclick=async()=>{await restoreState(j.state);await recordVideo()};
    row.querySelector('[data-a=del]').onclick=()=>{S.queue.splice(i,1);renderQueue()};el.append(row)});
}
$('#queueAdd').onclick=()=>{S.queue.push({name:'Job '+(S.queue.length+1),state:sceneState()});renderQueue();say('Added to render queue')};
$('#queueRun').onclick=async()=>{
  const orig=sceneState();
  for(const j of S.queue){say('Rendering '+j.name);await restoreState(j.state);await recordVideo()}
  await restoreState(orig);say('Queue complete');
};
/* command palette */
const CMDS=[
 ['Export image','',()=>exportImg()],['Record video','',()=>recordVideo()],
 ['Focus preview','F',()=>$('#focusBtn').click()],['Turn every device','L',()=>turnAll()],['Turn selected device','R',()=>turnDevice(S.sel)],
 ['Auto-style from screenshot','',()=>autoStyle()],['Auto-compose','',()=>autoCompose()],
 ['Cut out background','',()=>removeBg()],['Upscale 2×','',()=>upscale2()],['Suggest caption','',()=>suggestCap()],
 ['Copy image','',()=>copyImage()],['Paste image','',()=>pasteImage()],['Save scene','',()=>$('#saveScene').click()],
 ['Copy share link','',()=>$('#shareScene').click()],['Export ZIP','',()=>$('#zipAll').click()],
 ['Clear annotations','',()=>$('#clearNotes').click()],['Toggle dark chrome','D',()=>{S.dark=S.dark?0:1;sync();commit()}],
 ['Reset scene','',()=>{const st=preset(1)[0];S.slots=[st];S.n=1;S.sel=0;S.notes=[];S.keys=[];sync();commit()}]
];
let cmdSel=0;
function renderCmds(q=''){
  const list=$('#cmdList');list.innerHTML='';cmdSel=0;
  CMDS.filter(c=>c[0].toLowerCase().includes(q.toLowerCase())).forEach((c,i)=>{
    const b=document.createElement('button');if(i===0)b.classList.add('sel');
    b.innerHTML='<span>'+c[0]+'</span><kbd>'+c[1]+'</kbd>';b.onclick=()=>{c[2]();$('#cmdOverlay').classList.remove('show')};list.append(b);
  });
}
let cmdBack=null;
function openCmd(){cmdBack=document.activeElement;renderCmds('');$('#cmdOverlay').classList.add('show');$('#cmdInput').value='';$('#cmdInput').focus()}
$('#cmdInput').oninput=e=>renderCmds(e.target.value);
$('#cmdInput').onkeydown=e=>{
  const items=[...$('#cmdList').children];if(!items.length)return;
  if(e.key==='ArrowDown'){cmdSel=Math.min(items.length-1,cmdSel+1);items.forEach((b,i)=>b.classList.toggle('sel',i===cmdSel));e.preventDefault()}
  else if(e.key==='ArrowUp'){cmdSel=Math.max(0,cmdSel-1);items.forEach((b,i)=>b.classList.toggle('sel',i===cmdSel));e.preventDefault()}
  else if(e.key==='Enter'){items[cmdSel].click();e.preventDefault()}
  else if(e.key==='Escape'){$('#cmdOverlay').classList.remove('show')}
};
$('#cmdOverlay').onclick=e=>{if(e.target===$('#cmdOverlay'))$('#cmdOverlay').classList.remove('show')};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#cmdOverlay').classList.contains('show')?$('#cmdOverlay').classList.remove('show'):openCmd()}});

/* ==========================================================================
   VIDEO STUDIO — preview, timeline, motion, text, soundtrack
   ========================================================================== */
const PLAY_ICO='<svg viewBox="0 0 24 24" fill="currentColor"><path d="m8 5 11 7-11 7V5Z"/></svg>';
const PAUSE_ICO='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
let audioEl=null,audioCtx=null,audioSrc=null,audioGain=null,audioDest=null;
function updateVideoUI(){
  $('#playBtn').innerHTML=S.vid.playing?PAUSE_ICO:PLAY_ICO;
  $('#scrub').value=Math.round(S.vid.playhead*1000);
  $('#playTime').textContent=(S.vid.playhead*S.vid.dur).toFixed(1)+'s';
  $('#trackName').textContent=S.vid.audio?S.vid.audio.name:'No soundtrack loaded';
  $('#audioVol').value=S.vid.audioVol;
  $('#playAudio').textContent=(audioEl&&!audioEl.paused)?'Pause':'Play';
}
function stopPreview(){S.vid.playing=0;if(audioEl)audioEl.pause();updateVideoUI()}
function togglePreview(){
  if(S.vid.playing){stopPreview();return}
  S.vid.active=1;S.vid.playing=1;
  S.vid.t0=performance.now()-S.vid.playhead*S.vid.dur*1000;
  if(audioEl&&S.vid.audio){audioEl.currentTime=S.vid.playhead*S.vid.dur;audioEl.play().catch(()=>{})}
  let prevP=S.vid.playhead;
  const loop=()=>{
    if(!S.vid.playing)return;
    let p=(performance.now()-S.vid.t0)/(S.vid.dur*1000);
    if(p>=1){if(S.vid.loop){S.vid.t0=performance.now();p=0}else{p=1;S.vid.playing=0;if(audioEl)audioEl.pause()}}
    /* sticker sounds fire as the playhead passes each sticker's entrance, the same moments they are recorded at */
    S.stickers.forEach((st,i)=>{const e=.1+.07*i;if(prevP<e&&p>=e)stkSound(st)});prevP=p;
    S.vid.playhead=Math.max(0,Math.min(1,p));S.vid.progress=S.vid.playhead;
    render();updateVideoUI();
    if(S.vid.playing)requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
$('#playBtn').onclick=togglePreview;
$('#scrub').oninput=e=>{S.vid.active=1;S.vid.playhead=+e.target.value/1000;S.vid.progress=S.vid.playhead;render();updateVideoUI()};
$('#addAudio').onclick=()=>$('#audioFile').click();
$('#audioFile').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  loadAudioUrl(URL.createObjectURL(f),f.name);e.target.value='';
};
$('#playAudio').onclick=async()=>{
  if(!audioEl)return say('Add music first');
  try{if(audioEl.paused){await audioCtx.resume();await audioEl.play()}else audioEl.pause()}catch(_){}
  updateVideoUI();
};
$('#delAudio').onclick=()=>{if(audioEl)audioEl.pause();audioEl=null;S.vid.audio=null;updateVideoUI();say('Soundtrack removed')};
$('#audioVol').oninput=e=>{S.vid.audioVol=+e.target.value;if(audioGain)audioGain.gain.value=S.vid.audioVol/100};

function pickMime(){
  if(typeof MediaRecorder==='undefined')return null;
  const opts=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4;codecs=avc1.42E01E','video/mp4'];
  const list=S.vid.codec===1?opts.filter(m=>m.includes('webm')):S.vid.codec===2?opts.filter(m=>m.includes('mp4')):opts;
  return list.find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(_){return false}})||'';
}
function videoSize(){let[w,h]=VRES[S.vid.res];if(S.vid.orient)[w,h]=[h,w];return[w,h]}
function drawVideoFrame(c,w,h,t){
  S.vid.progress=Math.max(0,Math.min(1,(t-S.vid.t0)/(S.vid.dur*1000)));
  const r=w/h;let lw,lh;
  if(r>=1){lw=1600;lh=Math.max(1,Math.round(1600/r))}else{lh=1600;lw=Math.max(1,Math.round(1600*r))}
  drawScene(c,lw,lh,w/lw,t);
}
function saveBlob(blob,name){
  if(!blob.size){say('Recording produced no data');return}
  const ext=(blob.type||'').includes('mp4')?'mp4':'webm';
  const fn=name+'.'+ext;
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fn;a.click();
  say('Exported '+fn+' ('+(blob.size/1048576).toFixed(1)+' MB)');
}
let recState=null;
async function recordVideo(){
  if(typeof MediaRecorder==='undefined'){say('Video recording is not supported in this browser');return}
  if(recState){say('A recording is already in progress');return}
  const m=S.vid,[w,h]=videoSize(),dur=m.dur*1000,fps=m.fps,mime=pickMime();
  let stkPlan=null;try{await stkReady();stkPlan=await stkAudioPlan(dur)}catch(_){}
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d',{alpha:false});
  const wasActive=m.active,wasPlaying=m.playing;
  m.active=1;m.playing=0;m.playhead=0;m.t0=performance.now();
  drawVideoFrame(x,w,h,performance.now());
  let stream;try{stream=c.captureStream(fps)}catch(e){m.active=wasActive;say('Canvas capture not supported');return}
  if(audioEl&&audioDest){try{await audioCtx.resume();audioEl.currentTime=0;audioEl.play().catch(()=>{});stream.addTrack(audioDest.stream.getAudioTracks()[0])}catch(_){}}
  if(stkPlan&&!stream.getAudioTracks().length){try{stream.addTrack(audioDest.stream.getAudioTracks()[0])}catch(_){}}
  let mr;
  try{mr=new MediaRecorder(stream,{mimeType:mime||undefined,videoBitsPerSecond:Math.round(BITRATE[m.bitrate]*(m.res?2.2:1))})}catch(e){
    stream.getTracks().forEach(t=>t.stop());m.active=wasActive;say('Video encoder unavailable');return;
  }
  const chunks=[];let cancelled=false;
  mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  const stopped=new Promise(resolve=>{mr.onstop=resolve});
  $('#renderOverlay').classList.add('show');
  $('#rinfo').textContent=(m.res?'4K':'FHD')+' · '+fps+' fps · '+m.dur+' s · '+(m.orient?'Portrait':'Landscape')+(m.audio?' · music':'');
  $('#rbarFill').style.width='0%';$('#rpct').textContent='0%';
  $('#rcancel').onclick=()=>{cancelled=true;say('Recording cancelled')};
  recState={mr,stream};
  if(stkPlan)stkPlan.start();
  mr.start(200);
  const t0=performance.now();
  await new Promise(resolve=>{
    let done=false;const finish=()=>{if(done)return;done=true;resolve()};
    const step=t=>{
      if(done||cancelled||t-t0>=dur){finish();return}
      m.playhead=Math.min(1,(t-t0)/dur);
      $('#rbarFill').style.width=(m.playhead*100).toFixed(0)+'%';$('#rpct').textContent=Math.round(m.playhead*100)+'%';
      drawVideoFrame(x,w,h,t);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    /* hidden tabs throttle rAF — guarantee the recorder still finishes */
    setTimeout(finish,dur+1500);
  });
  try{mr.stop()}catch(_){}
  await stopped;
  stream.getTracks().forEach(t=>t.stop());
  if(audioEl)audioEl.pause();
  $('#renderOverlay').classList.remove('show');
  recState=null;m.active=wasActive;m.playing=wasPlaying;updateVideoUI();
  if(cancelled)return;
  const blob=new Blob(chunks,{type:mr.mimeType||mime||'video/webm'});
  const base='suum-'+(m.res?'4k':'fhd')+'-'+(m.orient?'portrait':'landscape')+'-'+m.dur+'s';
  let dl=null;try{dl=await window.claude?.use('downloads')}catch(e){}
  if(dl){try{await dl.save({filename:base+(blob.type.includes('mp4')?'.mp4':'.webm'),data:blob});say('Saved '+base)}catch(e){saveBlob(blob,base)}}
  else saveBlob(blob,base);
}
$('#rec').onclick=recordVideo;

['#exp','#expTop','#expMob'].forEach(s=>$(s).onclick=exportImg);
async function canvasPNG(){return await new Promise(r=>cv.toBlob(r,'image/png'))}
async function copyImage(){
  try{
    if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined')throw new Error('API unavailable');
    const b=await canvasPNG();if(!b)throw new Error('render failed');
    /* 1. proper image clipboard */
    try{await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);say('Image copied — paste it anywhere');return}catch(_){}
    const du=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
    /* 2. select a real <img> and copy it (works in some browsers) */
    try{
      const host=document.createElement('div');host.contentEditable='true';host.style.cssText='position:fixed;left:-9999px;top:0';
      const im=document.createElement('img');im.src=du;host.append(im);document.body.append(host);
      await Promise.race([new Promise(r=>{im.onload=r;im.onerror=r}),new Promise(r=>setTimeout(r,500))]);
      const sel=getSelection(),range=document.createRange();range.selectNodeContents(host);sel.removeAllRanges();sel.addRange(range);
      const ok=document.execCommand('copy');sel.removeAllRanges();host.remove();
      if(ok){say('Image copied to clipboard');return}
    }catch(_){}
    /* 3. data URL text — pasteable back into Suum */
    try{await navigator.clipboard.writeText(du);say('Copied image as data URL — paste back into Suum');return}catch(_){}
    const ta=document.createElement('textarea');ta.value=du;ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(ta);ta.select();
    let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();
    say(ok?'Copied image as data URL':'Clipboard is blocked here — use Export image');
  }catch(e){say('Copy unavailable — use Export image')}
}
$('#cp').onclick=copyImage;

async function pasteImage(){
  try{
    if(navigator.clipboard?.read){
      const items=await navigator.clipboard.read();
      for(const it of items){
        const types=it.types.filter(t=>t.startsWith('image/'));
        if(types.length){
          const blob=await it.getType(types[0]);
          addImages([new File([blob],'pasted-image.'+(types[0].split('/')[1]||'png'),{type:types[0]})]);return;
        }
        if(it.types.includes('text/plain')){
          const txt=await (await it.getType('text/plain')).text();
          if(/^data:image\//.test(txt.trim())){
            const blob=await (await fetch(txt.trim())).blob();
            addImages([new File([blob],'pasted-image.png',{type:blob.type||'image/png'})]);return;
          }
        }
      }
    }
  }catch(_){}
  say('Clipboard read blocked — click the scene and press Ctrl / ⌘ + V');
  $('#abBody').focus?.();
}
$('#pasteBtn').onclick=pasteImage;

$('#undoBtn').onclick=undo;$('#redoBtn').onclick=redo;
/* reset: tap once to arm (turns red), tap again within 3 s to clear everything — Undo brings it all back */
function resetAll(){
  if(LIVESITE.on)stopLive(true);
  Object.assign(S,{slots:preset(1),n:1,sel:0,armed:null,stickers:[],stkSel:-1,notes:[],noteSel:-1,target:null,ratio:1,land:0,fit:0,dark:0,shadow:40,
    bg:0,a:BGS[0][0],b:BGS[0][1],tr:0,keys:[],captions:[],imgTool:null,customFrame:null,
    d3:{on:0,depth:0,mode:'yaw'},bgMedia:{type:'none',url:'',blur:0,tilt:0,reflect:0},
    store:{on:0,title:'Your idea, framed.',sub:'',pos:0,sizes:[0,3,4],slides:[],langs:[],lang:'',base:'en'}});
  boardStop();S.board={shots:[]};S.images=[];S.fx={type:0,amount:60};STK_RT.clear();setView(1,0,0);
  S.vid.active=0;S.vid.playing=0;S.vid.playhead=0;
  sync();commit();say('Scene reset — Undo brings it back');
}
$('#resetBtn').onclick=()=>{
  const b=$('#resetBtn');
  if(b.classList.contains('armed')){clearTimeout(b._t);b.classList.remove('armed');resetAll();return}
  b.classList.add('armed');say('Tap again to reset everything');
  clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('armed'),3000);
};
function setFocus(on){document.body.classList.toggle('focus',on);$('#focusBtn').classList.toggle('on',on);
  try{if(on&&!document.fullscreenElement&&!matchMedia(PHONE_MQ).matches)document.documentElement.requestFullscreen().catch(()=>{});
      if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(_){}
  setTimeout(()=>{setView(VIEW.z,VIEW.x,VIEW.y);render()},60);
  say(on?'Full-screen preview — press F or Esc to exit':'Editor restored')}
$('#focusBtn').onclick=()=>setFocus(!document.body.classList.contains('focus'));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('focus'))setFocus(false)});

/* keep the active tool centred in its rail, and wire the + */
function railFollow(){
  const b=$('.mtabs button[aria-pressed="true"][data-g]');if(!b)return;
  const r=b.parentElement;if(!r||!r.classList.contains('mrail'))return;
  if(!r.clientWidth){b.scrollIntoView({block:'nearest',behavior:'smooth'});return}
  const br=b.getBoundingClientRect(),rr=r.getBoundingClientRect();
  /* the rail runs across the bottom, or down the side when the phone is held sideways */
  if(r.scrollHeight>r.clientHeight+4)r.scrollTo({top:Math.max(0,r.scrollTop+(br.top-rr.top)-(rr.height-br.height)/2),behavior:'smooth'});
  else r.scrollTo({left:Math.max(0,r.scrollLeft+(br.left-rr.left)-(rr.width-br.width)/2),behavior:'smooth'});
}
/* open a panel by name on any layout (the phone tab buttons also set the desktop tabs) */
function openTab(g){const b=$('.mtabs button[data-g="'+g+'"]');if(b)b.click()}
$('#mAdd').onclick=()=>$('#file').click();
const RIGHT_TABS=['style','smart','canvas','3d','export','video'];
const LEFT_TABS=['devices','layers','screens','emoji'];
$$('.mtabs button[data-g]').forEach(b=>b.onclick=()=>{
  const g=b.dataset.g;document.body.dataset.tab=g;if(g==='emoji')stkInit();
  if(RIGHT_TABS.includes(g))document.body.dataset.rtab=g;
  if(LEFT_TABS.includes(g))document.body.dataset.ltab=g;
  $$('.rtabs button[data-ltab]').forEach(x=>press(x,x.dataset.ltab===document.body.dataset.ltab));
  $$('.mtabs button[data-g]').forEach(x=>press(x,x.dataset.g===g));
  $$('.rtabs button').forEach(x=>press(x,x.dataset.rtab===document.body.dataset.rtab));
  $('.main').scrollTop=0;railFollow();
});
$$('.rtabs button').forEach(b=>b.onclick=()=>{
  const g=b.dataset.rtab;document.body.dataset.rtab=g;document.body.dataset.tab=g;
  $$('.rtabs button').forEach(x=>press(x,x.dataset.rtab===g));
  $$('.mtabs button[data-g]').forEach(x=>press(x,x.dataset.g===g));
  $('.panel-right').scrollTop=0;
});
$$('.rtabs button[data-ltab]').forEach(b=>b.onclick=()=>{
  const g=b.dataset.ltab;document.body.dataset.ltab=g;document.body.dataset.tab=g;if(g==='emoji')stkInit();
  $$('.rtabs button[data-ltab]').forEach(x=>press(x,x.dataset.ltab===g));
  $$('.mtabs button[data-g]').forEach(x=>press(x,x.dataset.g===g));
  $('.panel-left').scrollTop=0;
});
function updateTabArrows(){
  $$('.rtabs').forEach(r=>{
    const more=r.parentElement.querySelector('.rtabs-more');
    const morePx=r.scrollWidth-r.clientWidth-r.scrollLeft>6;
    if(more)more.style.display=morePx?'flex':'none';
  });
}
$$('.rtabs').forEach(r=>r.addEventListener('scroll',updateTabArrows));
addEventListener('resize',updateTabArrows);

const TH=['system','light','dark'];let ti=0;try{const t=localStorage.getItem('fk-theme');ti=Math.max(0,TH.indexOf(t))}catch(e){}
const THI={
 system:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>',
 light:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 dark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>'};
function applyTh(){const r=document.documentElement;TH[ti]==='system'?r.removeAttribute('data-theme'):r.dataset.theme=TH[ti];$('#th').innerHTML=THI[TH[ti]];$('#th').title='Theme: '+TH[ti];try{localStorage.setItem('fk-theme',TH[ti])}catch(e){}}
$('#th').onclick=()=>{ti=(ti+1)%3;applyTh()};

const isField=el=>!!el&&(/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||el.isContentEditable);
addEventListener('keydown',e=>{
  const typing=isField(e.target);
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
  if(typing)return;
  if((e.key==='Delete'||e.key==='Backspace')&&S.stkSel>=0){e.preventDefault();stkDelete();return}
  if((e.key==='Delete'||e.key==='Backspace')&&S.noteSel>=0&&S.notes[S.noteSel]){e.preventDefault();noteDelete();return}
  if(e.key==='Escape'&&(S.imgTool||S.noteSel>=0)){S.imgTool=null;S.noteSel=-1;noteUI();sync();return}
  const k=e.key.toLowerCase();
  if(k==='escape'&&!$('#tour').hidden){endTour();return}
  if(k==='0'){setView(1,0,0);return}
  if(k==='escape'&&LIVESITE.on){stopLive();return}
  if(k==='d'){S.dark=S.dark?0:1;sync();commit()}
  else if(k==='l'){turnAll()}
  else if(k==='r'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){turnDevice(S.sel)}
  else if(k==='f'){$('#focusBtn').click()}
  else if(k>='1'&&k<='4'){setLayout(+k)}
  else if(k.startsWith('arrow')&&(e.target===document.body||e.target===document.documentElement)){e.preventDefault();const sl=S.slots[S.sel],d=k==='arrowleft'?-.01:k==='arrowright'?.01:0,v=k==='arrowup'?-.01:k==='arrowdown'?.01:0;sl.x=Math.max(-.6,Math.min(.6,sl.x+d));sl.y=Math.max(-.6,Math.min(.6,sl.y+v));render();clearTimeout(window._nk);window._nk=setTimeout(commit,250)}
});

/* PWA install / offline / share target (manifest.webmanifest + sw.js) */
let deferredPrompt=null;
addEventListener('beforeinstallprompt',e=>{deferredPrompt=e});
$('#installApp').onclick=async()=>{
  if(deferredPrompt){deferredPrompt.prompt();const r=await deferredPrompt.userChoice;deferredPrompt=null;say(r.outcome==='accepted'?'Installing Suum':'Install cancelled');return}
  say('Use your browser menu → Install app / Add to Home screen');
};
