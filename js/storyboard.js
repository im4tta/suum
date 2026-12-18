/* ស៊ុម Suum · js/storyboard.js — Storyboard: several shots in one video, with transitions.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   STORYBOARD — several shots in one video. Each shot is a saved look of the scene (devices, screens, colours,
   callouts, stickers, motion, text) with its own length, joined by a transition. Preview, MP4 and GIF all draw it.
   ========================================================================== */
const BOARD_TR=['cut','fade','slide','zoom','wipe'],BOARD_TR_N=['Cut','Fade','Slide','Zoom','Wipe'],BOARD_TR_S=.5;
const SHOT_KEYS=['slots','n','sel','land','dark','shadow','a','b','bg','tr','notes','stickers','store','fx','d3'];
const SHOT_VID=['motion','ease','intensity','stagger','parallax','loop','text','title','sub','textPos','textSize','textAnim','mark','markText'];
const BOARD={playing:false,t0:0,keep:null,cache:new Map(),A:null,B:null};
function shotNow(){
  const o={};SHOT_KEYS.forEach(k=>{if(S[k]!==undefined)o[k]=k==='store'?storeCopy():JSON.parse(JSON.stringify(S[k]))});
  o.vid={};SHOT_VID.forEach(k=>{o.vid[k]=S.vid[k]});return o;
}
/* a shot's look, parsed once and reused for every frame */
function shotObj(sh){let o=BOARD.cache.get(sh.state);if(!o){o=JSON.parse(sh.state);BOARD.cache.set(sh.state,o);if(BOARD.cache.size>40)BOARD.cache.delete(BOARD.cache.keys().next().value)}return o}
function shotPut(o){SHOT_KEYS.forEach(k=>{if(o[k]!==undefined)S[k]=o[k]});Object.assign(S.vid,o.vid||{})}
/* everything a storyboard frame may change, so the editor can be put back exactly */
const boardKeep=()=>{const o={};SHOT_KEYS.forEach(k=>{o[k]=S[k]});o.vid={...S.vid};o.boxes=S.boxes;o.target=S.target;return o};
function boardPut(k){SHOT_KEYS.forEach(kk=>{S[kk]=k[kk]});Object.assign(S.vid,k.vid);S.boxes=k.boxes;S.target=k.target}
const boardDur=()=>S.board.shots.reduce((a,s)=>a+s.dur,0);
/* which shot plays at time T (seconds), its local time, and the transition coming in */
function boardAt(T){
  const sh=S.board.shots;let t=Math.max(0,T),i=0;
  while(i<sh.length-1&&t>=sh[i].dur){t-=sh[i].dur;i++}
  const inTr=i>0&&sh[i].tr!=='cut'&&t<BOARD_TR_S;
  return{i,t,tr:inTr?sh[i].tr:'cut',u:inTr?t/BOARD_TR_S:1};
}
function boardCanvas(key,w,h){let c=BOARD[key];if(!c){c=BOARD[key]=document.createElement('canvas')}if(c.width!==w||c.height!==h){c.width=w;c.height=h}return c}
/* draw one shot at local time t (s) into context x of w×h pixels */
function shotFrame(x,w,h,idx,t){
  const sh=S.board.shots[idx];shotPut(shotObj(sh));
  const m=S.vid;m.active=1;m.dur=sh.dur;m.progress=Math.max(0,Math.min(1,t/sh.dur));m.playhead=m.progress;
  const r=w/h;let lw,lh;if(r>=1){lw=1600;lh=Math.max(1,Math.round(1600/r))}else{lh=1600;lw=Math.max(1,Math.round(1600*r))}
  drawScene(x,lw,lh,w/lw,t*1000);
}
function boardMix(x,w,h,f,A,B){
  const e=EASES.smooth(Math.max(0,Math.min(1,f.u)));
  x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);
  if(f.tr==='fade'){x.drawImage(A,0,0);x.globalAlpha=e;x.drawImage(B,0,0)}
  else if(f.tr==='slide'){x.drawImage(A,-e*w,0);x.drawImage(B,(1-e)*w,0)}
  else if(f.tr==='zoom'){
    const za=1+e*.25;x.globalAlpha=1-e;x.drawImage(A,w/2-w*za/2,h/2-h*za/2,w*za,h*za);
    const zb=.85+.15*e;x.globalAlpha=e;x.drawImage(B,w/2-w*zb/2,h/2-h*zb/2,w*zb,h*zb);
  }else{x.drawImage(A,0,0);x.beginPath();x.rect(0,0,w*e,h);x.clip();x.drawImage(B,0,0)}
  x.restore();
}
/* a storyboard frame at time T (s), with the transition from the previous shot while one runs.
   seek=true (exports): screen recordings are moved to the exact time of each shot first. */
async function drawBoardAt(x,w,h,T,seek){
  const keep=boardKeep(),f=boardAt(T),sh=S.board.shots;
  const one=async(c,i,t)=>{if(seek){shotPut(shotObj(sh[i]));await clipsAt(t*1000)}shotFrame(c,w,h,i,t)};
  try{
    if(f.tr==='cut'){await one(x,f.i,f.t);return}
    const A=boardCanvas('A',w,h),B=boardCanvas('B',w,h);
    await one(A.getContext('2d'),f.i-1,sh[f.i-1].dur+f.t);await one(B.getContext('2d'),f.i,f.t);
    boardMix(x,w,h,f,A,B);
  }finally{boardPut(keep)}
}
/* the same frame without any waiting, for the live preview */
function drawBoardNow(x,w,h,T){
  const keep=boardKeep(),f=boardAt(T),sh=S.board.shots;
  try{
    if(f.tr==='cut'){shotFrame(x,w,h,f.i,f.t);return}
    const A=boardCanvas('A',w,h),B=boardCanvas('B',w,h);
    shotFrame(A.getContext('2d'),w,h,f.i-1,sh[f.i-1].dur+f.t);shotFrame(B.getContext('2d'),w,h,f.i,f.t);
    boardMix(x,w,h,f,A,B);
  }finally{boardPut(keep)}
}
/* live preview in the stage, in real time (recordings just play along) */
function boardPlay(){
  if(BOARD.playing)return boardStop();
  if(S.board.shots.length<1)return say('Add a shot first');
  BOARD.playing=true;BOARD.t0=performance.now();CLIP.hold=true;S.clips.forEach(c=>c.el&&c.el.play().catch(()=>{}));
  $('#boardPlay').textContent='Stop';say('Playing the storyboard · '+boardDur().toFixed(1)+' s');
}
function boardStop(){if(!BOARD.playing)return;BOARD.playing=false;CLIP.hold=false;$('#boardPlay').textContent='Play storyboard';render()}
function boardFrame(c,w,h){
  const T=((performance.now()-BOARD.t0)/1000)%Math.max(.1,boardDur());
  drawBoardNow(c,w,h,T);
  const el=$('#boardTime');if(el)el.textContent=T.toFixed(1)+' / '+boardDur().toFixed(1)+' s';
}
function shotThumb(){const c=document.createElement('canvas'),[w,h]=dim(),k=120/Math.max(w,h);c.width=Math.round(w*k);c.height=Math.round(h*k);
  const keep=boardKeep();try{S.vid.active=0;drawScene(c.getContext('2d'),w,h,k,0)}finally{boardPut(keep)}return c.toDataURL('image/jpeg',.6)}
function boardAdd(){
  boardStop();const sh=S.board.shots;
  sh.push({state:JSON.stringify(shotNow()),dur:Math.min(5,Math.max(2,S.vid.dur)),tr:sh.length?'fade':'cut',thumb:shotThumb()});
  renderBoard();commit();say('Shot '+sh.length+' added · '+boardDur().toFixed(1)+' s in all. Change the scene, then add the next one');
}
function boardLoad(i){boardStop();const sh=S.board.shots[i];if(!sh)return;shotPut(JSON.parse(sh.state));S.board.cur=i;sync();commit();say('Shot '+(i+1)+' is in the editor — change it, then Update')}
function boardUpdate(i){boardStop();const sh=S.board.shots[i];if(!sh)return;sh.state=JSON.stringify(shotNow());sh.thumb=shotThumb();renderBoard();commit();say('Shot '+(i+1)+' updated')}
function renderBoard(){
  const box=$('#boardList');if(!box)return;const sh=S.board.shots;
  /* rebuild only when something changed, so focus stays put for keyboard users */
  const sig=sh.map(x=>x.dur+x.tr+(x.thumb||'').length+':'+x.state.length).join('|');
  if(box.dataset.sig===sig&&box.children.length===sh.length){boardButtons();return}
  box.dataset.sig=sig;box.innerHTML='';
  sh.forEach((s,i)=>{
    const row=document.createElement('div');row.className='shot-row';
    row.innerHTML='<img alt=""><div class="shot-main"><div class="shot-top"><b></b><select class="shot-dur" aria-label="Shot length"></select><select class="shot-tr" aria-label="Transition into this shot"></select></div>'+
      '<div class="shot-acts"><button type="button" data-a="load">Edit</button><button type="button" data-a="upd">Update</button><button type="button" data-a="up" aria-label="Move earlier">↑</button><button type="button" data-a="down" aria-label="Move later">↓</button><button type="button" data-a="del" aria-label="Delete shot">×</button></div></div>';
    row.querySelector('img').src=s.thumb||'';row.querySelector('b').textContent='Shot '+(i+1);
    const d=row.querySelector('.shot-dur');[1,1.5,2,3,4,5,6,8,10].forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v+' s';d.append(o)});d.value=s.dur;
    d.onchange=()=>{s.dur=+d.value;renderBoard();commit()};
    const tr=row.querySelector('.shot-tr');BOARD_TR.forEach((v,k)=>{const o=document.createElement('option');o.value=v;o.textContent=BOARD_TR_N[k];tr.append(o)});tr.value=i?s.tr:'cut';tr.disabled=!i;
    tr.onchange=()=>{s.tr=tr.value;commit()};
    row.querySelector('[data-a=load]').onclick=()=>boardLoad(i);
    row.querySelector('[data-a=upd]').onclick=()=>boardUpdate(i);
    row.querySelector('[data-a=up]').onclick=()=>{if(i>0){[sh[i-1],sh[i]]=[sh[i],sh[i-1]];renderBoard();commit()}};
    row.querySelector('[data-a=down]').onclick=()=>{if(i<sh.length-1){[sh[i+1],sh[i]]=[sh[i],sh[i+1]];renderBoard();commit()}};
    row.querySelector('[data-a=del]').onclick=()=>{boardStop();sh.splice(i,1);renderBoard();commit()};
    box.append(row);
  });
  boardButtons();
}
function boardButtons(){
  const sh=S.board.shots;$('#boardCount').textContent=sh.length?sh.length+' · '+boardDur().toFixed(1)+' s':'0';
  ['boardPlay','boardMp4','boardGif'].forEach(id=>{$('#'+id).disabled=!sh.length});
}
$('#boardAdd').onclick=boardAdd;
$('#boardPlay').onclick=boardPlay;
$('#boardMp4').onclick=()=>{boardStop();exportMp4({board:true})};
$('#boardGif').onclick=()=>{boardStop();exportGif({board:true})};
$('#boardClear').onclick=()=>{if(!S.board.shots.length)return;boardStop();S.board.shots=[];renderBoard();commit();say('Storyboard cleared — Undo brings it back')};
/* any edit stops the preview so the editor shows the real scene */
$('#abBody').addEventListener('pointerdown',()=>boardStop(),true);
window.__boardReady=true;renderBoard();
