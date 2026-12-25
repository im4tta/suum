/* ស៊ុម Suum · js/render.js — Render loop, pop-up messages, undo and redo.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   RENDER / TOAST / HISTORY
   ========================================================================== */
let tt,lastFrame=0;
function render(){
  const[w,h]=dim();
  if(cv.width!==w||cv.height!==h){cv.width=ov.width=w;cv.height=ov.height=h}
  const m=S.vid;clipsPreview();
  if(BOARD.playing){boardFrame(cx,w,h);drawOverlay();return}
  if(m.active){m.progress=m.playhead;drawScene(cx,w,h,1,m.playhead*m.dur*1000)}
  else{m.progress=0;drawScene(cx,w,h,1,performance.now())}
  drawOverlay();
  const d=DEV.find(z=>z.id===S.slots[S.sel].dev)||DEV[0];
  $('#abTitle').textContent=d.n+'  ·  device '+(S.sel+1);
  $('#abRatio').textContent=RAT[S.ratio][0];
  $('#abRes').textContent=S.target?S.target[0]+' × '+S.target[1]:(w*S.k)+' × '+(h*S.k);
  placeLive();
}
const FRAME_MS=matchMedia('(prefers-reduced-motion: reduce)').matches?100:matchMedia('(pointer: coarse)').matches?45:33;
/* nothing on screen moves when every device shows a screenshot (or is blank) and there is no video backdrop */
const sceneIdle=()=>!BOARD.playing&&!S.vid.active&&!S.fx.type&&S.bgMedia.type!=='video'&&S.slots.every(sl=>sl.hidden||sl.img!=null||(sl.live==='off'&&sl.lot==null&&sl.clip==null));
function tick(t){
  requestAnimationFrame(tick);
  if(!S.liveOn||document.hidden)return;
  if(t-lastFrame<(sceneIdle()?500:FRAME_MS))return;
  lastFrame=t;render();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
/* feedback is a pop-up only (no status line); longer messages stay a little longer */
/* say(msg, {label, fn}) adds one button to the pop-up (for example "Undo"); a pending landscape note rides along */
function say(msg,act){
  if(TURN.note){const n=TURN.note;TURN.note=null;msg=msg?msg+' · '+n.text:n.text;act=act||n.act}
  const el=$('#toast');el.textContent='';const tx=document.createElement('span');tx.className='toast-msg';tx.textContent=msg;el.append(tx);
  const acts=(Array.isArray(act)?act:act?[act]:[]).slice(0,2);
  acts.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.className='toast-act'+(i?' alt':'');b.textContent=a.label;b.onclick=()=>{el.classList.remove('show');a.fn()};el.append(b)});
  act=acts.length?acts:null;el.classList.toggle('has-act',!!act);el.classList.add('show');clearTimeout(tt);
  tt=setTimeout(()=>el.classList.remove('show'),act?6500:Math.min(5000,Math.max(2200,1400+String(msg).length*32)));
}

let hist=[],histI=[],hi=-1;
function snap(){return JSON.stringify({board:{shots:S.board.shots.map(x=>({...x}))},fx:{...S.fx},notes:S.notes.map(n=>({...n})),store:storeCopy(),stickers:S.stickers.map(s=>({...s})),stkSel:S.stkSel,target:S.target||null,slots:S.slots,n:S.n,sel:S.sel,ratio:S.ratio,fit:S.fit,dark:S.dark,shadow:S.shadow,a:S.a,b:S.b,bg:S.bg,tr:S.tr,fmt:S.fmt,k:S.k})}
function commit(){if(typeof tplSoon==='function')tplSoon();hist=hist.slice(0,hi+1);histI=histI.slice(0,hi+1);hist.push(snap());histI.push(S.images.slice());hi=hist.length-1;histUI();autoSoon()}
function restore(str){const o=JSON.parse(str);if(!o.board)o.board={shots:[]};Object.assign(S,o);sync();render()}
function undo(){if(hi>0){hi--;if(histI[hi])S.images=histI[hi].slice();restore(hist[hi]);histUI();say('Undone')}}
function redo(){if(hi<hist.length-1){hi++;if(histI[hi])S.images=histI[hi].slice();restore(hist[hi]);histUI();say('Redone')}}
function histUI(){$('#undoBtn').disabled=hi<=0;$('#redoBtn').disabled=hi>=hist.length-1}
