/* ស៊ុម Suum · js/canvas.js — Backdrops, custom frames, cropping, callouts, pointer interaction on the stage.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   CANVAS — backdrop media, frames, crop, annotations
   ========================================================================== */
function drawBackdrop(c,W,H){
  const bm=S.bgMedia;
  if(bm.type==='none'||!bm.src)return false;
  const src=bm.type==='video'?bm.video:bm.img;
  if(!src)return false;
  const w=bm.type==='video'?src.videoWidth:src.naturalWidth,h=bm.type==='video'?src.videoHeight:src.naturalHeight;
  if(!w||!h)return false;
  c.save();
  if(bm.blur)c.filter='blur('+bm.blur+'px)';
  const t=bm.tilt/100;
  c.translate(W/2,H/2);c.transform(1,t*.25,0,1,0,0);c.scale(1+Math.abs(t)*.25,1+Math.abs(t)*.25);
  const s=Math.max(W/w,H/h)*1.15;c.drawImage(src,-w*s/2,-h*s/2,w*s,h*s);
  c.restore();
  return true;
}
/* Callouts: text (plain or label), arrows, numbered badges, highlight boxes, spotlight and blur.
   Positions are fractions of the scene, so they hold at every export size. Bounds are kept for hit-testing. */
const NOTE_BOX=[];
const RECT_NOTES={highlight:[.16,.07],blur:[.15,.08],spot:[.22,.14]};
function noteRect(n){
  const d=RECT_NOTES[n.type]||[.1,.1],w=n.w!=null?n.w:d[0],h=n.h!=null?n.h:d[1];
  return{x:Math.min(n.x,n.x+w),y:Math.min(n.y,n.y+h),w:Math.abs(w),h:Math.abs(h)};
}
const lightHex=h=>{const v=parseInt(String(h||'#000').slice(1,7),16);return((v>>16&255)*.299+(v>>8&255)*.587+(v&255)*.114)>165};
let blurTmp=null;
function drawNotes(c,W,H){
  NOTE_BOX.length=0;
  S.notes.forEach((n,i)=>{
    const x=n.x*W,y=n.y*H,col=n.color||'#FF5C35',sz=n.size||3;
    c.save();
    if(n.type==='text'){
      const fs=W*sz/100,txt=String(n.text||'Text');
      c.font='700 '+fs+'px '+S.brand.font+',sans-serif';c.textAlign='left';c.textBaseline='middle';
      const tw=c.measureText(txt).width;
      if(n.style===1){
        const px=fs*.55,py=fs*.38;
        c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=fs*.6;c.shadowOffsetY=fs*.12;
        c.fillStyle=col;c.beginPath();c.roundRect(x-px,y-fs/2-py,tw+px*2,fs+py*2,(fs+py*2)/2);c.fill();
        c.shadowColor='transparent';c.fillStyle=lightHex(col)?'#16181d':'#fff';c.fillText(txt,x,y);
        NOTE_BOX[i]={x:(x-px)/W,y:(y-fs/2-py)/H,w:(tw+px*2)/W,h:(fs+py*2)/H};
      }else{
        c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=fs*.4;c.fillStyle=col;c.fillText(txt,x,y);
        NOTE_BOX[i]={x:x/W,y:(y-fs*.6)/H,w:tw/W,h:fs*1.2/H};
      }
    }else if(n.type==='arrow'){
      c.strokeStyle=col;c.fillStyle=col;c.lineWidth=Math.max(2,W*.0013*sz);c.lineCap='round';
      const x2=(n.x2!=null?n.x2:n.x+.15)*W,y2=(n.y2!=null?n.y2:n.y+.1)*H,a=Math.atan2(y2-y,x2-x),h=Math.max(W*.012,c.lineWidth*3.4);
      c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=c.lineWidth*1.5;
      c.beginPath();c.moveTo(x,y);c.lineTo(x2-Math.cos(a)*h*.6,y2-Math.sin(a)*h*.6);c.stroke();
      c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-h*Math.cos(a-.5),y2-h*Math.sin(a-.5));c.lineTo(x2-h*Math.cos(a+.5),y2-h*Math.sin(a+.5));c.closePath();c.fill();
      NOTE_BOX[i]={x:Math.min(x,x2)/W,y:Math.min(y,y2)/H,w:Math.abs(x2-x)/W,h:Math.abs(y2-y)/H};
    }else if(n.type==='badge'){
      const r=W*sz/100*.75;
      c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=r*.6;c.shadowOffsetY=r*.12;
      c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.shadowColor='transparent';
      c.lineWidth=Math.max(1.5,r*.12);c.strokeStyle='rgba(255,255,255,.9)';c.stroke();
      c.fillStyle=lightHex(col)?'#16181d':'#fff';c.font='800 '+(r*1.05)+'px '+S.brand.font+',sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillText(String(n.text||1),x,y+r*.04);
      NOTE_BOX[i]={x:(x-r)/W,y:(y-r)/H,w:r*2/W,h:r*2/H};
    }else{
      const R=noteRect(n),rx=R.x*W,ry=R.y*H,rw=R.w*W,rh=R.h*H,rr=Math.min(W*.012,rw/2,rh/2);
      NOTE_BOX[i]={...R};
      if(n.type==='highlight'){
        c.fillStyle=col+'40';c.beginPath();c.roundRect(rx,ry,rw,rh,rr);c.fill();
        c.strokeStyle=col;c.lineWidth=Math.max(2,W*.002);c.stroke();
      }else if(n.type==='spot'){
        c.fillStyle='rgba(6,8,14,.58)';c.beginPath();c.rect(-W,-H,W*3,H*3);c.roundRect(rx,ry,rw,rh,rr*1.5);c.fill('evenodd');
        c.strokeStyle=col;c.lineWidth=Math.max(2,W*.002);c.beginPath();c.roundRect(rx,ry,rw,rh,rr*1.5);c.stroke();
      }else if(n.type==='blur'){
        /* real blur of whatever is underneath: shrink that part of the canvas, then scale it back up smoothly */
        const m=c.getTransform(),P=[[rx,ry],[rx+rw,ry],[rx,ry+rh],[rx+rw,ry+rh]].map(([u,v])=>[m.a*u+m.c*v+m.e,m.b*u+m.d*v+m.f]);
        const cw=c.canvas.width,ch=c.canvas.height;
        const bx=Math.max(0,Math.floor(Math.min(...P.map(q=>q[0])))),by=Math.max(0,Math.floor(Math.min(...P.map(q=>q[1]))));
        const bw=Math.min(cw,Math.ceil(Math.max(...P.map(q=>q[0]))))-bx,bh=Math.min(ch,Math.ceil(Math.max(...P.map(q=>q[1]))))-by;
        if(bw>2&&bh>2){
          const k=Math.max(6,Math.round(Math.max(cw,ch)*.016)),tw=Math.max(1,Math.round(bw/k)),th=Math.max(1,Math.round(bh/k));
          blurTmp=blurTmp||document.createElement('canvas');if(blurTmp.width<tw||blurTmp.height<th){blurTmp.width=Math.max(tw,blurTmp.width);blurTmp.height=Math.max(th,blurTmp.height)}
          const bt=blurTmp.getContext('2d');bt.clearRect(0,0,tw,th);bt.imageSmoothingEnabled=true;bt.imageSmoothingQuality='high';bt.drawImage(c.canvas,bx,by,bw,bh,0,0,tw,th);
          c.beginPath();c.roundRect(rx,ry,rw,rh,rr);c.clip();c.setTransform(1,0,0,1,0,0);
          c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(blurTmp,0,0,tw,th,bx,by,bw,bh);
        }
      }
    }
    c.restore();
  });
}
/* the selection frame and drag handles, drawn on the overlay only (never exported) */
function drawNoteSel(o,W,H){
  const i=S.noteSel,n=S.notes[i],b=NOTE_BOX[i];if(!n||!b)return;
  const hs=Math.max(8,W*.009);o.save();o.lineWidth=Math.max(1.5,W*.0012);
  const dot=(x,y)=>{o.fillStyle='#fff';o.strokeStyle='#FF5C35';o.beginPath();o.arc(x,y,hs/1.6,0,7);o.fill();o.stroke()};
  if(n.type==='arrow'){dot(n.x*W,n.y*H);dot((n.x2!=null?n.x2:n.x+.15)*W,(n.y2!=null?n.y2:n.y+.1)*H)}
  else{
    const p=W*.006;o.strokeStyle='#fff';o.setLineDash([W*.008,W*.006]);o.strokeRect(b.x*W-p,b.y*H-p,b.w*W+p*2,b.h*H+p*2);o.setLineDash([]);
    if(RECT_NOTES[n.type])dot((b.x+b.w)*W,(b.y+b.h)*H);
  }
  o.restore();
}
/* which callout (and which handle) is under the pointer: topmost first */
function hitNote(p){
  const W=cv.width,H=cv.height,tol=Math.max(10,W*.012);
  for(let k=S.notes.length-1;k>=0;k--){
    const n=S.notes[k],b=NOTE_BOX[k];if(!b)continue;
    if(n.type==='arrow'){
      const ax=n.x*W,ay=n.y*H,bx=(n.x2!=null?n.x2:n.x+.15)*W,by=(n.y2!=null?n.y2:n.y+.1)*H;
      if(Math.hypot(p.x-bx,p.y-by)<tol*1.3)return{i:k,h:'b'};
      if(Math.hypot(p.x-ax,p.y-ay)<tol*1.3)return{i:k,h:'a'};
      const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((p.x-ax)*dx+(p.y-ay)*dy)/L));
      if(Math.hypot(p.x-(ax+t*dx),p.y-(ay+t*dy))<tol)return{i:k,h:'body'};
      continue;
    }
    if(RECT_NOTES[n.type]&&k===S.noteSel&&Math.hypot(p.x-(b.x+b.w)*W,p.y-(b.y+b.h)*H)<tol*1.3)return{i:k,h:'br'};
    if(p.x>=b.x*W-tol/2&&p.x<=(b.x+b.w)*W+tol/2&&p.y>=b.y*H-tol/2&&p.y<=(b.y+b.h)*H+tol/2){
      if(n.type==='spot'&&!(k===S.noteSel))continue;   /* the spotlight's frame only grabs once it is selected… */
      return{i:k,h:'body'};
    }
  }
  /* …otherwise a click near a spotlight's edge selects it */
  for(let k=S.notes.length-1;k>=0;k--){const n=S.notes[k],b=NOTE_BOX[k];if(n.type!=='spot'||!b)continue;
    const inX=p.x>=b.x*W-tol&&p.x<=(b.x+b.w)*W+tol,inY=p.y>=b.y*H-tol&&p.y<=(b.y+b.h)*H+tol;
    const nearEdge=Math.min(Math.abs(p.x-b.x*W),Math.abs(p.x-(b.x+b.w)*W),Math.abs(p.y-b.y*H),Math.abs(p.y-(b.y+b.h)*H))<tol;
    if(inX&&inY&&nearEdge)return{i:k,h:'body'}}
  return null;
}
let NOTEDRAG=null;
const NOTE_NAMES={text:'Text',arrow:'Arrow',badge:'Badge',highlight:'Highlight',spot:'Spotlight',blur:'Blur'};
function noteStart(p,id){
  const nx=p.x/cv.width,ny=p.y/cv.height,col=S.toolColor,tool=S.imgTool;let n;
  if(tool==='text')n={type:'text',x:nx,y:ny,text:'Your text',color:col,size:3,style:1};
  else if(tool==='badge')n={type:'badge',x:nx,y:ny,text:String(S.notes.filter(q=>q.type==='badge').length+1),color:col,size:3};
  else if(tool==='arrow')n={type:'arrow',x:nx,y:ny,x2:nx,y2:ny,color:col,size:3};
  else n={type:tool,x:nx,y:ny,w:0,h:0,color:col};
  S.notes.push(n);S.noteSel=S.notes.length-1;
  NOTEDRAG={i:S.noteSel,h:tool==='arrow'?'b':RECT_NOTES[tool]?'br':'body',id,x:p.x,y:p.y,o:{...n},made:true,moved:false};
  if(tool!=='badge'){S.imgTool=null}
  noteUI();render();
}
function noteMove(p){
  const d=NOTEDRAG,n=S.notes[d.i];if(!n)return;
  const dx=(p.x-d.x)/cv.width,dy=(p.y-d.y)/cv.height,o=d.o;if(Math.abs(dx)+Math.abs(dy)>.002)d.moved=true;
  const cl=v=>+Math.max(-.2,Math.min(1.2,v)).toFixed(4);
  if(d.h==='body'){n.x=cl(o.x+dx);n.y=cl(o.y+dy);if(n.type==='arrow'){n.x2=cl((o.x2!=null?o.x2:o.x+.15)+dx);n.y2=cl((o.y2!=null?o.y2:o.y+.1)+dy)}}
  else if(d.h==='a'){n.x=cl(o.x+dx);n.y=cl(o.y+dy)}
  else if(d.h==='b'){n.x2=cl((o.x2!=null?o.x2:o.x+.15)+dx);n.y2=cl((o.y2!=null?o.y2:o.y+.1)+dy)}
  else if(d.h==='br'){const R=noteRect(o);n.x=R.x;n.y=R.y;n.w=+(R.w+dx).toFixed(4);n.h=+(R.h+dy).toFixed(4);if(!d.made){n.w=Math.max(.02,n.w);n.h=Math.max(.02,n.h)}}
  render();
}
function noteEnd(){
  const d=NOTEDRAG;NOTEDRAG=null;const n=S.notes[d.i];if(!n)return;
  if(d.made){
    /* a click without a drag gets a sensible default size */
    if(n.type==='arrow'&&Math.hypot((n.x2-n.x)*cv.width,(n.y2-n.y)*cv.height)<12){n.x2=+(n.x+.15).toFixed(4);n.y2=+(n.y+.1).toFixed(4)}
    if(RECT_NOTES[n.type]){const R=noteRect(n);if(R.w<.015||R.h<.015){const dd=RECT_NOTES[n.type];n.w=dd[0];n.h=dd[1]}else{n.x=R.x;n.y=R.y;n.w=R.w;n.h=R.h}}
    sync();commit();say(NOTE_NAMES[n.type]+' added — drag it to move'+(n.type==='text'?', type to edit':'')+(S.imgTool==='badge'?'. Tap again for the next number':''));
    if(n.type==='text'){const t=$('#noteText');if(t&&!matchMedia('(pointer: coarse)').matches){t.focus();t.select()}}
  }else if(d.moved){commit()}
  noteUI();render();
}
function noteDelete(){if(S.noteSel<0||!S.notes[S.noteSel])return;S.notes.splice(S.noteSel,1);S.noteSel=-1;noteUI();sync();commit();say('Annotation deleted')}
/* the editor for the selected callout */
function noteUI(){
  const ed=$('#noteEdit');if(!ed)return;const n=S.notes[S.noteSel];
  ed.hidden=!n;$$('#tools .tile').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===S.imgTool?'true':'false'));
  if(!n)return;
  $('#noteEditLbl').textContent=NOTE_NAMES[n.type]+' '+(S.noteSel+1)+' of '+S.notes.length;
  const hasText=n.type==='text'||n.type==='badge';$('#noteText').hidden=!hasText;
  if(hasText&&document.activeElement!==$('#noteText'))$('#noteText').value=n.text||'';
  $('#noteText').placeholder=n.type==='badge'?'Badge number or letter':'Callout text';
  $('#noteStyle').hidden=n.type!=='text';$$('#noteStyle button').forEach((b,k)=>b.setAttribute('aria-pressed',(n.style||0)===k?'true':'false'));
  const sizeOk=n.type==='text'||n.type==='badge'||n.type==='arrow';$('#noteSizeRow').hidden=!sizeOk;
  if(sizeOk){const r=$('#noteSize');r.value=n.size||3;$('#noteSizeVal').textContent=r.value;fillRange(r)}
  $('#toolColor').value=n.color||'#FF5C35';
}
seg($('#bgType'),['None','Image','Video'],i=>{
  S.bgMedia.type=['none','image','video'][i];sync();say('Backdrop: '+S.bgMedia.type);
});
$('#addBgMedia').onclick=()=>$('#bgFile').click();
$('#bgFile').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const url=URL.createObjectURL(f);S.bgMedia.url=url;
  if(f.type.startsWith('video/')){
    S.bgMedia.type='video';const v=document.createElement('video');v.src=url;v.loop=true;v.muted=true;v.playsInline=true;v.play().catch(()=>{});S.bgMedia.video=v;
  }else{
    S.bgMedia.type='image';const im=new Image();im.onload=()=>{S.bgMedia.img=im;say('Backdrop image loaded')};im.src=url;
  }
  sync();e.target.value='';
};
[['bgBlur','blur','px'],['bgTilt','tilt','%'],['bgRef','reflect','%'],['frameScale','frameScale','%'],['imgZoom','imgZoom','%'],['imgX','imgX','%'],['imgY','imgY','%']].forEach(([id,key,suf])=>{
  const el=$('#'+id);el.oninput=()=>{
    const v=+el.value;
    if(key==='frameScale')S.customFrame&&(S.customFrame.scale=v);
    else if(key==='imgZoom')S.slots[S.sel].iscale=v/100;
    else if(key==='imgX')S.slots[S.sel].ix=v/100;
    else if(key==='imgY')S.slots[S.sel].iy=v/100;
    else S.bgMedia[key]=v;
    $('#'+id+'Val').textContent=v+suf;fillRange(el);render();
  };fillRange(el);
});
[['cropT',0],['cropR',1],['cropB',2],['cropL',3]].forEach(([id,k])=>{
  const el=$('#'+id);el.oninput=()=>{const sl=S.slots[S.sel];sl.crop=(sl.crop||[0,0,0,0]).slice();sl.crop[k]=+el.value/100;$('#'+id+'Val').textContent=el.value+'%';fillRange(el);render()};el.onchange=commit;fillRange(el);
});
$('#scorner').oninput=e=>{S.slots[S.sel].rsx=+e.target.value/100;$('#scornerVal').textContent=e.target.value+'%';fillRange(e.target);render()};
$('#scorner').onchange=commit;
seg($('#sbar'),['Off','Light','Dark'],i=>{S.slots[S.sel].sbar=i;sync();commit()});
$('#addFrame').onclick=()=>$('#frameFile').click();
$('#frameFile').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const im=new Image();im.onload=()=>{S.customFrame={img:im,scale:100,url:URL.createObjectURL(f)};sync();say('Custom frame loaded — set its transparent screen area in your PNG')};im.src=URL.createObjectURL(f);e.target.value='';
};
const TOOLS=[['text','Text','M5 6h14M12 6v13'],['arrow','Arrow','M4 20 20 4m-7 0h7v7'],['badge','Badge','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM11 9l2-1v8'],
 ['highlight','Highlight','M4 6h16v12H4z'],['spot','Spotlight','M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM3 3h18v18H3z'],['blur','Blur','M4 12h16M8 8h8M8 16h8']];
(function(){const el=$('#tools');el.innerHTML='';TOOLS.forEach(([id,n,ico])=>{
  const b=document.createElement('button');b.className='tile';b.type='button';b.dataset.t=id;b.title=n;b.setAttribute('aria-pressed','false');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ico+'"/></svg><span>'+n+'</span>';
  b.onclick=()=>{S.imgTool=S.imgTool===id?null:id;S.stkSel=-1;say(S.imgTool?n+': '+(RECT_NOTES[id]||id==='arrow'?'drag on the scene to draw it':'tap the scene to place it'):'Tool off');sync()};el.append(b);
})})();
$('#toolColor').oninput=e=>{S.toolColor=e.target.value;const n=S.notes[S.noteSel];if(n){n.color=e.target.value;render()}};
$('#toolColor').onchange=()=>{if(S.notes[S.noteSel])commit()};
$('#clearNotes').onclick=()=>{if(!S.notes.length)return;S.notes=[];S.noteSel=-1;noteUI();sync();commit();say('Annotations cleared')};
$('#delNote').onclick=noteDelete;
$('#noteText').oninput=e=>{const n=S.notes[S.noteSel];if(n){n.text=e.target.value;render()}};
$('#noteText').onchange=()=>{if(S.notes[S.noteSel])commit()};
$('#noteText').onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.target.blur()}};
seg($('#noteStyle'),['Plain','Label'],k=>{const n=S.notes[S.noteSel];if(n){n.style=k;noteUI();sync();commit()}});
$('#noteSize').oninput=e=>{const n=S.notes[S.noteSel];if(n){n.size=+e.target.value;$('#noteSizeVal').textContent=e.target.value;fillRange(e.target);render()}};
$('#noteSize').onchange=()=>{if(S.notes[S.noteSel])commit()};
$('#noteFront').onclick=()=>{const i=S.noteSel,n=S.notes[i];if(!n)return;S.notes.splice(i,1);S.notes.push(n);S.noteSel=S.notes.length-1;noteUI();sync();commit()};
$('#noteDup').onclick=()=>{const n=S.notes[S.noteSel];if(!n)return;const c={...n,x:+(n.x+.03).toFixed(4),y:+(n.y+.03).toFixed(4)};if(c.x2!=null){c.x2=+(c.x2+.03).toFixed(4);c.y2=+(c.y2+.03).toFixed(4)}
  if(c.type==='badge')c.text=String(S.notes.filter(q=>q.type==='badge').length+1);S.notes.push(c);S.noteSel=S.notes.length-1;noteUI();sync();commit();say('Duplicated')};
$('#imgToolToggle').onclick=()=>{S.imgDrag=!S.imgDrag;$('#imgToolToggle').textContent='Drag-inside-screen mode: '+(S.imgDrag?'ON':'OFF');say(S.imgDrag?'Drag inside a screen to crop':'Drag moves devices')};
