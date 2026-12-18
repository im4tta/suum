/* ស៊ុម Suum · js/a11y.js — Keyboard stage, scene description, dialog focus.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   ACCESSIBILITY — the stage works from the keyboard, the picture has a text description,
   dialogs take and give back focus, and the render progress is announced as a progress bar.
   ========================================================================== */
const devName=i=>{const sl=S.slots[i];return sl?(DEV.find(z=>z.id===sl.dev)||DEV[0]).n:''};
/* the scene in words, for screen readers (kept short; updated whenever the scene changes) */
function describeScene(){
  const vis=S.slots.map((sl,i)=>({sl,i})).filter(o=>!o.sl.hidden);
  const parts=[vis.length+' device'+(vis.length===1?'':'s')+': '+vis.map(o=>devName(o.i)+(o.sl.img!=null?' with screenshot '+(o.sl.img+1):o.sl.clip!=null?' playing a recording':o.sl.lot!=null?' playing an animation':'')).join(', ')];
  const T=storeTxt();if(S.store.on&&T.title.trim())parts.push('headline “'+T.title+'”');
  if(S.notes.length)parts.push(S.notes.length+' callout'+(S.notes.length===1?'':'s'));
  if(S.stickers.length)parts.push(S.stickers.length+' sticker'+(S.stickers.length===1?'':'s'));
  if(S.d3.on)parts.push('3D view');
  return 'Scene preview, '+(S.target?S.target[0]+' by '+S.target[1]+' pixels':RAT[S.ratio][0])+'. '+parts.join('; ')+'.';
}
function a11ySync(){
  const c=$('#c'),d=describeScene();if(c.getAttribute('aria-label')!==d)c.setAttribute('aria-label',d);
  const n=S.notes[S.noteSel],st=S.stickers[S.stkSel];
  const lab='Stage. Selected: '+(n?NOTE_NAMES[n.type]+' callout':st?'sticker':'device '+(S.sel+1)+', '+devName(S.sel));
  if($('#abBody').getAttribute('aria-label')!==lab)$('#abBody').setAttribute('aria-label',lab);
}
let kbCommit=0;const kbSoon=()=>{clearTimeout(kbCommit);kbCommit=setTimeout(commit,350)};
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
$('#abBody').addEventListener('keydown',e=>{
  if(e.target!==$('#abBody')||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key,far=e.shiftKey?5:1,n=S.notes[S.noteSel],st=S.stickers[S.stkSel],sl=S.slots[S.sel];
  const mv={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];
  let done=true;
  if(mv){
    const dx=mv[0]*.01*far,dy=mv[1]*.01*far;
    if(n){n.x=+(n.x+dx).toFixed(4);n.y=+(n.y+dy).toFixed(4);if(n.x2!=null){n.x2=+(n.x2+dx).toFixed(4);n.y2=+(n.y2+dy).toFixed(4)}}
    else if(st){st.x=+clampN(st.x+dx,0,1).toFixed(4);st.y=+clampN(st.y+dy,0,1).toFixed(4)}
    else{sl.x=clampN(sl.x+dx,-.6,.6);sl.y=clampN(sl.y+dy,-.6,.6)}
    render();kbSoon();
  }else if(k==='+'||k==='='||k==='-'||k==='_'){
    const up=k==='+'||k==='=';
    if(n&&(n.type==='text'||n.type==='badge'||n.type==='arrow'))n.size=clampN((n.size||3)+(up?.5:-.5),1,10);
    else if(n&&RECT_NOTES[n.type]){const R=noteRect(n),f=up?1.1:1/1.1;n.x=R.x;n.y=R.y;n.w=+Math.max(.02,R.w*f).toFixed(4);n.h=+Math.max(.02,R.h*f).toFixed(4)}
    else if(st)st.s=clampN(st.s+(up?1:-1),3,60);
    else sl.s=clampN(+(sl.s*(up?1.05:1/1.05)).toFixed(3),.4,1.6);
    syncSliders();noteUI();render();kbSoon();
    say(n?'Callout size '+(n.size||'changed'):st?'Sticker size '+st.s:'Device '+(S.sel+1)+' size '+Math.round(sl.s*100)+'%');
  }else if(k==='['||k===']'){
    const d=(k===']'?1:-1)*(e.shiftKey?10:2);
    if(st)st.r=((st.r+d+540)%360)-180;else if(!n)sl.r=clampN(sl.r+d,-45,45);else{done=false}
    if(done){render();kbSoon();say((st?'Sticker':'Device '+(S.sel+1))+' rotated to '+Math.round(st?st.r:sl.r)+'°')}
  }else if(k==='n'||k==='N'){
    const vis=S.slots.map((x,i)=>i).filter(i=>!S.slots[i].hidden);if(!vis.length)return;
    const at=vis.indexOf(S.sel),nx=vis[(at+(k==='N'?vis.length-1:1))%vis.length];
    S.sel=nx;S.noteSel=-1;S.stkSel=-1;if(typeof stkSyncUI==='function')stkSyncUI();sync();
    say('Device '+(nx+1)+' of '+S.slots.length+' selected · '+devName(nx));
  }else done=false;
  if(done){e.preventDefault();e.stopPropagation();a11ySync()}
});
/* dialogs: the render card takes focus (Cancel) and gives it back; progress is a real progress bar */
(function(){
  const ov=$('#renderOverlay');let back=null;
  new MutationObserver(()=>{
    if(ov.classList.contains('show')){if(!ov.contains(document.activeElement)){back=document.activeElement;$('#rcancel').focus({preventScroll:true})}}
    else if(back){try{back.focus({preventScroll:true})}catch(_){}back=null}
  }).observe(ov,{attributes:true,attributeFilter:['class']});
  new MutationObserver(()=>{const v=parseInt($('#rpct').textContent)||0;$('#rbar').setAttribute('aria-valuenow',v)}).observe($('#rpct'),{childList:true,characterData:true,subtree:true});
  const cmd=$('#cmdOverlay');
  new MutationObserver(()=>{if(!cmd.classList.contains('show')&&cmdBack){try{cmdBack.focus({preventScroll:true})}catch(_){}cmdBack=null}}).observe(cmd,{attributes:true,attributeFilter:['class']});
})();
window.__a11yReady=true;a11ySync();
