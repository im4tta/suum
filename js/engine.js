/* ស៊ុម Suum · js/engine.js — Canvas drawing: device frames, screens, live screens, 3D meshes (WebGL), the scene.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   DRAWING ENGINE
   ========================================================================== */
const shade=(hex,a)=>{const n=parseInt(hex.slice(1),16),t=a<0?0:255,p=Math.abs(a);
  return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(t-v)*p).toString(16).padStart(2,'0')).join('')};
const mg=(c,x,w,col)=>{const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,shade(col,.42));g.addColorStop(.035,shade(col,-.12));g.addColorStop(.5,col);g.addColorStop(.965,shade(col,-.26));g.addColorStop(1,shade(col,.32));return g};
const vg=(c,y,h,col)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,shade(col,.35));g.addColorStop(1,shade(col,-.3));return g};

function geo(d){
  let sw=d.w,sh=d.h;
  const top=d.k==='browser'?(d.win?38:44):(d.tb||0), chin=d.chin||0;
  const pt=d.k==='watch'?46:0, pb=d.k==='watch'?46:(d.extra||0);
  const bh=sh+2*d.b+top+chin;
  return {sw,sh,top,chin,pt,pb,bw:sw+2*d.b,bh,W:sw+2*d.b,H:bh+pt+pb};
}

function skeleton(c,x,y,w,h,dk){
  c.fillStyle=dk?'#171A2B':'#EAE8F2';c.fillRect(x,y,w,h);
  c.fillStyle=dk?'rgba(255,255,255,.09)':'rgba(20,20,40,.08)';
  const u=Math.min(w,h)*.055,m=w*.08;
  c.beginPath();c.roundRect(x+m,y+h*.13,w*.42,u*1.2,u/2);c.fill();
  c.beginPath();c.roundRect(x+m,y+h*.13+u*2,w*.26,u*.8,u/2);c.fill();
  for(let i=0;i<3;i++){c.beginPath();c.roundRect(x+m,y+h*(.32+i*.2),w-2*m,h*.15,u);c.fill()}
}

function liveContent(c,x,y,w,h,mode,t,dk){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(mode==='off'){skeleton(c,x,y,w,h,dk)}
  else if(mode==='aurora'){
    c.fillStyle='#0C1020';c.fillRect(x,y,w,h);
    const cols=[['#FF5C35',.5,.3],['#FFA24A',.2,.65],['#2FA98E',.8,.55],['#E8426D',.6,.15]];
    cols.forEach(([col,cx,cy],i)=>{
      const px=x+w*(cx+Math.sin(t*.0007+i)*.08), py=y+h*(cy+Math.cos(t*.0009+i*1.7)*.08);
      const g=c.createRadialGradient(px,py,0,px,py,w*.75);
      g.addColorStop(0,col+'CC');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x,y,w,h);
    });
    const gl=c.createLinearGradient(x,y,x+w,y+h);gl.addColorStop(0,'rgba(255,255,255,.10)');gl.addColorStop(1,'transparent');c.fillStyle=gl;c.fillRect(x,y,w,h);
  }
  else if(mode==='clock'){
    c.fillStyle='#0D1424';c.fillRect(x,y,w,h);
    const g=c.createRadialGradient(x+w*.25,y+h*.18,0,x+w*.25,y+h*.18,w);g.addColorStop(0,'rgba(255,92,53,.20)');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x,y,w,h);
    const now=new Date(), hh=String(now.getHours()).padStart(2,'0'), mm=String(now.getMinutes()).padStart(2,'0');
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='rgba(255,255,255,.55)';c.font='500 '+Math.round(w*.055)+'px Inter,sans-serif';
    c.fillText(now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}).toUpperCase(),x+w/2,y+h*.28);
    c.fillStyle='#FFF';c.font='600 '+Math.round(w*.23)+'px "Space Grotesk",sans-serif';
    c.fillText(hh+':'+mm,x+w/2,y+h*.47);
    c.strokeStyle='rgba(255,92,53,.35)';c.lineWidth=Math.max(2,w*.009);
    c.beginPath();c.arc(x+w/2,y+h*.74,w*.085,-Math.PI/2,-Math.PI/2+(t%60000)/60000*Math.PI*2);c.stroke();
    c.fillStyle='rgba(255,255,255,.35)';c.font='500 '+Math.round(w*.04)+'px Inter,sans-serif';c.fillText('SUUM',x+w/2,y+h*.74);
  }
  else if(mode==='music'){
    const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#2A150F');g.addColorStop(1,'#7A2E1C');c.fillStyle=g;c.fillRect(x,y,w,h);
    const s=Math.min(w,h)*.42, ax=x+w*.5-s/2, ay=y+h*.16;
    const ag=c.createLinearGradient(ax,ay,ax+s,ay+s);ag.addColorStop(0,'#FF8A4A');ag.addColorStop(1,'#E8426D');c.fillStyle=ag;c.beginPath();c.roundRect(ax,ay,s,s,s*.12);c.fill();
    c.fillStyle='rgba(255,255,255,.9)';c.textAlign='center';c.textBaseline='middle';c.font='600 '+Math.round(w*.048)+'px "Space Grotesk",sans-serif';c.fillText('Golden Hour',x+w/2,y+h*.68);
    c.fillStyle='rgba(255,255,255,.45)';c.font='500 '+Math.round(w*.035)+'px Inter,sans-serif';c.fillText('Suum Radio',x+w/2,y+h*.75);
    const bw=w*.012, gap=w*.016, n=16, tot=n*(bw+gap)-gap, st=x+(w-tot)/2;
    for(let i=0;i<n;i++){const a=Math.abs(Math.sin(t*.004+i*.7))*.7+.15;c.fillStyle='#FF7A45';c.beginPath();c.roundRect(st+i*(bw+gap),y+h*.86-h*.06*a,bw,h*.06*a,bw/2);c.fill()}
  }
  else if(mode==='weather'){
    const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#1E6E8C');g.addColorStop(1,'#7CC6C0');c.fillStyle=g;c.fillRect(x,y,w,h);
    c.save();c.translate(x+w*.36,y+h*.32);c.rotate(t*.0002);c.strokeStyle='rgba(255,224,130,.9)';c.lineWidth=Math.max(2,w*.008);
    for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(w*.07,0);c.lineTo(w*.11,0);c.stroke()}c.restore();
    c.fillStyle='#FFE082';c.beginPath();c.arc(x+w*.36,y+h*.32,w*.075,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.ellipse(x+w*.66,y+h*.46,w*.13,h*.07,0,0,7);c.ellipse(x+w*.56,y+h*.44,w*.09,h*.055,0,0,7);c.fill();
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#FFF';c.font='600 '+Math.round(w*.2)+'px "Space Grotesk",sans-serif';c.fillText('24°',x+w/2,y+h*.72);
    c.fillStyle='rgba(255,255,255,.7)';c.font='500 '+Math.round(w*.04)+'px Inter,sans-serif';c.fillText('Sunny · Phnom Penh',x+w/2,y+h*.85);
  }
  else if(mode==='dashboard'){
    c.fillStyle='#101418';c.fillRect(x,y,w,h);
    c.fillStyle='#1B2229';c.beginPath();c.roundRect(x+w*.07,y+h*.09,w*.86,h*.07,w*.02);c.fill();
    c.fillStyle='rgba(255,255,255,.8)';c.textAlign='left';c.textBaseline='middle';c.font='600 '+Math.round(w*.035)+'px "Space Grotesk",sans-serif';c.fillText('Overview',x+w*.11,y+h*.125);
    const n=8, bw=w*.07, gap=w*.025, st=x+w*.13;
    for(let i=0;i<n;i++){const v=.25+Math.abs(Math.sin(t*.0018+i*.6))*.65;c.fillStyle=i%3===0?'#FF5C35':'#33506B';c.beginPath();c.roundRect(st+i*(bw+gap),y+h*.78-v*h*.5,bw,v*h*.5,bw*.25);c.fill()}
    c.fillStyle='rgba(255,255,255,.35)';c.font='500 '+Math.round(w*.028)+'px Inter,sans-serif';c.fillText('LIVE  •  24 HOURS',x+w*.11,y+h*.88);
  }
  c.restore();
}

/* what a device's screen shows: a screenshot first, then a screen recording (el:null while the video loads) */
function screenSrc(sl){
  const im=sl.img!=null?S.images[sl.img]:null;
  if(im&&im.img)return{el:im.img,w:im.img.naturalWidth,h:im.img.naturalHeight};
  const cl=sl.clip!=null?S.clips[sl.clip]:null;
  if(cl&&cl.el)return cl.el.readyState>=2&&cl.el.videoWidth?{el:cl.el,w:cl.el.videoWidth,h:cl.el.videoHeight}:{el:null};
  return null;
}
/* landscape: phones and tablets can turn sideways, each on its own (sl.land).
   S.land is the old scene-wide flip; it still turns everything until sync() folds it into the devices. */
const turnable=d=>!!d&&(d.k==='phone'||d.k==='tab');
const landOf=sl=>!!sl&&turnable(devOf(sl))&&!!((sl.land?1:0)^(S.land?1:0));
function drawDevice(c,d,sl,f,K,t){
  const g=geo(d), x=-g.W/2, y=-g.H/2+g.pt, col=finOf(sl)[1], dk=S.dark, sh=S.noShadow?0:S.shadow;
  const screenX=x+d.b, screenY=y+d.b+g.top, sw=g.sw, shh=g.sh;
  c.save();

  /* watch bands */
  if(d.k==='watch'&&!S._3d){
    c.fillStyle=col;
    c.beginPath();c.roundRect(x+g.W*.22,y-g.pt+6,g.W*.56,g.pt+22,14);c.fill();
    c.beginPath();c.roundRect(x+g.W*.22,y+g.bh-22,g.W*.56,g.pt+22,14);c.fill();
    if(d.crown){c.fillStyle=shade(col,-.2);c.beginPath();c.roundRect(x+g.W-2,y+g.bh*.35,9,g.bh*.13,4);c.fill()}
  }

  if(d.round){
    /* circular smartwatch */
    const R=g.bw/2, cy=y+g.bh/2;
    c.shadowColor='rgba(0,0,0,'+(sh/100)+')';c.shadowBlur=70*f*K*(sh/50);c.shadowOffsetY=32*f*K*(sh/50);
    c.fillStyle=S._3d?'#0a0a0c':mg(c,x,g.bw,col);c.beginPath();c.arc(0,cy,R,0,7);c.fill();c.shadowColor='transparent';
    c.fillStyle='#050506';c.beginPath();c.arc(0,cy,R-d.b,0,7);c.fill();
    c.save();c.beginPath();c.arc(0,cy,R-d.b,0,7);c.clip();
    const img=screenSrc(sl);
    if(img&&!img.el){c.fillStyle='#000';c.fillRect(-(R-d.b),cy-(R-d.b),(R-d.b)*2,(R-d.b)*2)}
    else if(img){const iw=img.w,ih=img.h,s=(S.fit?Math.min:Math.max)((R-d.b)*2/iw,(R-d.b)*2/ih);c.drawImage(img.el,-(iw*s)/2,cy-(ih*s)/2,iw*s,ih*s)}
    else liveContent(c,-(R-d.b),cy-(R-d.b),(R-d.b)*2,(R-d.b)*2,sl.live,t,dk);
    c.restore();
    c.fillStyle='#000';c.beginPath();c.arc(0,screenY+8,5,0,7);c.fill();
    c.restore();return;
  }

  /* side buttons */
  if((d.k==='phone'||d.k==='tab')&&!S._3d){
    c.fillStyle=shade(col,-.18);
    [[.16,.055],[.25,.09]].forEach(([a,b])=>{c.beginPath();c.roundRect(x-3,y+g.bh*a,4,g.bh*b,2);c.fill()});
    c.beginPath();c.roundRect(x+g.bw-1,y+g.bh*.24,4,g.bh*.12,2);c.fill();
  }

  /* body shadow + fill */
  c.shadowColor='rgba(0,0,0,'+(sh/100)+')';c.shadowBlur=70*f*K*(sh/50);c.shadowOffsetY=34*f*K*(sh/50);
  const glass3d=S._3d&&d.k!=='browser'&&d.k!=='monitor';
  c.fillStyle=d.k==='browser'?(dk?'#1E1F24':'#F1F2F5'):glass3d?'#0a0a0c':mg(c,x,g.bw,col);
  c.beginPath();c.roundRect(x,y,g.bw,g.bh,d.rb);c.fill();
  c.shadowColor='transparent';

  /* laptop base / monitor stand */
  if(d.k==='laptop'&&!S._3d){
    c.fillStyle=vg(c,y+g.bh,g.pb,col);c.beginPath();c.roundRect(x-g.W*.06,y+g.bh,g.W*1.12,g.pb,[0,0,18,18]);c.fill();
    c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.roundRect(-g.W*.075,y+g.bh,g.W*.15,7,[0,0,8,8]);c.fill();
  }
  if(d.k==='monitor'&&!S._3d){
    c.fillStyle=vg(c,y+g.bh,g.pb,col);c.fillRect(-56,y+g.bh-2,112,g.pb-12);
    c.beginPath();c.roundRect(-160,y+g.bh+g.pb-14,320,14,7);c.fill();
  }
  if(d.k!=='browser'){c.fillStyle='#050506';c.beginPath();c.roundRect(x+3,y+3,g.bw-6,g.bh-6,Math.max(d.rb-3,2));c.fill()}
  c.strokeStyle=glass3d?'rgba(255,255,255,.1)':'rgba(255,255,255,.32)';c.lineWidth=1.4;c.beginPath();c.roundRect(x+.75,y+.75,g.bw-1.5,g.bh-1.5,Math.max(d.rb-1,2));c.stroke();

  /* browser chrome */
  if(d.k==='browser'){
    const bar=dk?'#2A2B31':'#E6E7EB';c.fillStyle=bar;c.beginPath();c.roundRect(x,y,g.bw,g.top,[d.rb,d.rb,0,0]);c.fill();
    if(d.win){
      c.fillStyle='#3A3C44';c.fillRect(x+g.bw-138,y,138,g.top);
      ['#E8E8E8','#E8E8E8','#E8E8E8'].forEach((p,i)=>{c.fillStyle=p;c.fillRect(x+g.bw-120+i*34,y+14,12,2);c.fillRect(x+g.bw-120+i*34,y+19,12,2)});
    } else {
      ['#FF5F57','#FEBE2E','#28C840'].forEach((p,i)=>{c.fillStyle=p;c.beginPath();c.arc(x+24+i*22,y+22,6.5,0,7);c.fill()});
      c.fillStyle=dk?'#3A3C44':'#FFF';c.beginPath();c.roundRect(x+g.bw*.25,y+9,g.bw*.5,26,13);c.fill();
      c.fillStyle=dk?'#9AA1B4':'#7A8092';c.font='13px Inter,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('yourapp.com',x+g.bw/2,y+22);
    }
  }

  /* screen */
  const rr=(d.rs||0)*(sl.rsx||1);
  c.save();c.beginPath();c.roundRect(screenX,screenY,sw,shh,d.k==='browser'?[0,0,rr,rr]:rr);c.clip();
  /* a device turned sideways shows its screen the right way up: the content is turned back by a quarter turn */
  const L=landOf(sl);let ax=screenX,ay=screenY,aw=sw,ah=shh;
  c.save();
  if(L){c.translate(screenX+sw/2,screenY+shh/2);c.rotate(Math.PI/2);aw=shh;ah=sw;ax=-aw/2;ay=-ah/2}
  const img=screenSrc(sl);
  if(img&&!img.el){c.fillStyle='#000';c.fillRect(ax,ay,aw,ah)}
  else if(img){
    const iw=img.w,ih=img.h,cr=sl.crop||[0,0,0,0];
    const cx0=iw*cr[3],cy0=ih*cr[0],cw=Math.max(8,iw*(1-cr[1]-cr[3])),ch=Math.max(8,ih*(1-cr[0]-cr[2]));
    const s=(S.fit?Math.min:Math.max)(aw/cw,ah/ch)*(sl.iscale||1);
    c.imageSmoothingQuality='high';
    c.drawImage(img.el,cx0,cy0,cw,ch,ax+(aw-cw*s)/2+(sl.ix||0)*aw,ay+(ah-ch*s)/2+(sl.iy||0)*ah,cw*s,ch*s);
  } else if(sl.lot!=null&&S.lotties[sl.lot]){
    c.fillStyle=dk?'#0d1424':'#f4f6fb';c.fillRect(ax,ay,aw,ah);
    const lw=Math.min(1100,Math.max(128,Math.round(aw*f*K/64)*64)),fc=lotFrame(sl.lot,lw,Math.round(lw*ah/aw),t);
    if(fc)c.drawImage(fc,ax,ay,aw,ah);
  } else liveContent(c,ax,ay,aw,ah,sl.live,t,dk);
  if(sl.sbar&&d.k!=='browser'&&d.k!=='laptop'&&d.k!=='monitor')drawStatusBar(c,ax,ay,aw,sl.sbar,d,L);
  c.restore();

  /* details on screen */
  if(d.fold){const gr=c.createLinearGradient(screenX+sw/2-12,0,screenX+sw/2+12,0);gr.addColorStop(0,'transparent');gr.addColorStop(.5,'rgba(0,0,0,.30)');gr.addColorStop(1,'transparent');c.fillStyle=gr;c.fillRect(screenX+sw/2-12,screenY,24,shh)}
  if(d.cam==='notch'){c.fillStyle='#000';c.beginPath();c.roundRect(screenX+sw*.37,screenY,sw*.26,Math.max(8,shh*.026),[0,0,10,10]);c.fill()}
  if(d.cam==='home'&&!d.chin){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.arc(screenX+sw/2,screenY+shh-shh*.055,shh*.032,0,7);c.stroke()}
  const gl=c.createLinearGradient(screenX,screenY,screenX+sw*.9,screenY+shh*.6);gl.addColorStop(0,'rgba(255,255,255,.13)');gl.addColorStop(.38,'rgba(255,255,255,.035)');gl.addColorStop(.381,'transparent');c.fillStyle=gl;c.fillRect(screenX,screenY,sw,shh);
  c.restore();

  /* front camera hardware */
  c.fillStyle='#000';
  if(d.cam==='island'){
    c.beginPath();c.roundRect(x+g.bw/2-sw*.15,screenY+11,sw*.3,sw*.085,sw*.045);c.fill();
    const lx=x+g.bw/2+sw*.15-sw*.045,ly=screenY+11+sw*.0425,rg=c.createRadialGradient(lx,ly,0,lx,ly,sw*.026);
    rg.addColorStop(0,'#2A3A66');rg.addColorStop(.5,'#0C1226');rg.addColorStop(1,'#000');c.fillStyle=rg;c.beginPath();c.arc(lx,ly,sw*.026,0,7);c.fill();
  } else if(d.cam==='punch'){
    c.beginPath();c.arc(x+g.bw/2,screenY+18,9,0,7);c.fill();c.strokeStyle='rgba(120,140,200,.35)';c.lineWidth=1.5;c.beginPath();c.arc(x+g.bw/2,screenY+18,5,0,7);c.stroke();
  } else if(d.cam==='dot'){
    const r=d.k==='laptop'?4:5;c.beginPath();c.arc(0,y+d.b/2,r,0,7);c.fill();
  }
  /* iMac chin logo */
  if(d.cam==='home'&&d.chin){
    const hr=d.chin*.3,hy=screenY+shh+(g.bh-(screenY-y)-shh)/2;
    c.strokeStyle='rgba(150,150,160,.55)';c.lineWidth=2.4;c.beginPath();c.arc(0,hy,hr,0,7);c.stroke();
    const ty=y+(screenY-y)/2;c.fillStyle='#1a1a1e';c.beginPath();c.roundRect(-sw*.07,ty-3,sw*.14,6,3);c.fill();
    c.fillStyle='#000';c.beginPath();c.arc(-sw*.13,ty,5,0,7);c.fill();
  }
  if(d.k==='monitor'&&d.chin>60){c.fillStyle=shade(col,-.35);c.beginPath();c.arc(0,screenY+shh+d.chin*.52,6,0,7);c.fill()}
  c.restore();
}

/* generic status bar (time, signal, wifi, battery) drawn over the top of a phone or tablet screen */
function drawStatusBar(c,x,y,w,mode,d,land){
  const col=mode===2?'#111214':'#ffffff',island=d.cam==='island'&&!land,fs=Math.max(10,w*(d.k==='tab'||land?.018:.04));
  const cy=y+fs*(island?1.55:1.2),pad=w*(d.k==='tab'?.03:land?.06:island?.085:.05);
  c.save();c.fillStyle=col;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';
  c.font='600 '+fs*1.12+'px Inter,system-ui,sans-serif';c.textBaseline='middle';c.textAlign='left';
  c.fillText('9:41',x+pad+(island?w*.025:0),cy);
  let rx=x+w-pad;const bw=fs*1.95,bh=fs*.92;
  c.globalAlpha=.5;c.lineWidth=fs*.09;c.beginPath();c.roundRect(rx-bw,cy-bh/2,bw,bh,bh*.3);c.stroke();
  c.fillRect(rx+fs*.07,cy-bh*.17,fs*.1,bh*.34);c.globalAlpha=1;
  c.beginPath();c.roundRect(rx-bw+fs*.13,cy-bh/2+fs*.13,(bw-fs*.26)*.78,bh-fs*.26,bh*.18);c.fill();
  rx-=bw+fs*.6;
  c.lineWidth=fs*.13;const wx=rx-fs*.55,wy=cy+fs*.34;
  [.9,.58,.28].forEach(r=>{c.beginPath();c.arc(wx,wy,fs*r,-Math.PI*.78,-Math.PI*.22);c.stroke()});
  c.beginPath();c.arc(wx,wy-fs*.02,fs*.09,0,7);c.fill();
  rx-=fs*1.45;
  for(let i=0;i<4;i++){const h=fs*(.32+.2*i),bx=rx-(4-i)*fs*.3;c.beginPath();c.roundRect(bx,cy+fs*.45-h,fs*.2,h,fs*.05);c.fill()}
  c.restore();
}
function motionOf(p,W,H){
  const m=S.vid;
  if(!m.active)return null;
  if(S.keys.length>1){
    const ks=[...S.keys].sort((a,b)=>a.t-b.t);
    let a=ks[0],b=ks[ks.length-1];
    for(let i=0;i<ks.length-1;i++)if(p>=ks[i].t&&p<=ks[i+1].t){a=ks[i];b=ks[i+1];break}
    const u=(p-a.t)/Math.max(.0001,b.t-a.t),L=(x,y)=>x+(y-x)*u;
    return{x:L(a.x,b.x)*W,y:L(a.y,b.y)*H,sc:L(a.s,b.s),rot:L(a.r,b.r)};
  }
  if(m.motion==='none')return null;
  const pp=m.loop?(1-Math.cos(p*Math.PI*2))/2:p;
  const e=(EASES[m.curve]||(m.ease?EASES.linear:EASES.smooth))(pp);
  const a=m.intensity/100;let x=0,y=0,sc=1,rot=0;
  if(m.motion==='zoomIn')sc=1+a*.22*e;
  else if(m.motion==='zoomOut')sc=1+a*.22*(1-e);
  else if(m.motion==='pan')x=-a*W*.08*(e*2-1);
  else if(m.motion==='orbit')rot=a*7*(e*2-1);
  else if(m.motion==='pulse')sc=1+Math.sin(p*Math.PI*2)*a*.08;
  return{x,y,sc,rot};
}
/* ---------- real device specs (published dimensions, mm) ----------
   mm:[width,height,depth]  r: body corner radius  bz: front bezel
   side: 'flat' | 'round' rail profile  back: rear camera layout  btn: button layout */
const SPEC={
 i16p:{mm:[71.5,149.6,8.25],r:11.6,bz:1.6,side:'flat',back:'ip16pro',btn:'ipPro'},
 i16pm:{mm:[77.6,163,8.25],r:12.6,bz:1.6,side:'flat',back:'ip16pro',btn:'ipPro'},
 i15:{mm:[71.6,147.6,7.8],r:11,bz:2,side:'flat',back:'ip15',btn:'ip'},
 se:{mm:[67.3,138.4,7.3],r:9.6,keep:1,side:'round',back:'ipse',btn:'ipse'},
 s24u:{mm:[79,162.3,8.6],r:3.4,bz:1.6,side:'flat',back:'s24u',btn:'sam'},
 s24:{mm:[70.6,147,7.6],r:9,bz:1.8,side:'flat',back:'s24',btn:'sam'},
 p9p:{mm:[72,152.8,8.5],r:10,bz:1.8,side:'flat',back:'pixel3',btn:'pix'},
 op12:{mm:[75.8,164.3,9.15],r:8.5,bz:1.6,side:'round',back:'op12',btn:'op'},
 x14u:{mm:[75.3,161.4,9.2],r:9,bz:1.6,side:'round',back:'xu',btn:'sam'},
 zf6o:{mm:[132.6,153.5,5.6],r:5.5,bz:2.6,side:'flat',back:'fold',btn:'fold',spine:'v'},
 zf6c:{mm:[68.1,153.5,12.1],r:5.5,bz:2,side:'flat',back:'fold',btn:'fold'},
 zfl6:{mm:[71.9,165.1,6.9],r:7,bz:2,side:'flat',back:'flip',btn:'sam',spine:'h'},
 ip13:{mm:[215.5,281.6,5.1],r:11,bz:5.6,side:'flat',back:'ipadpro',btn:'ipad'},
 ip11:{mm:[178.5,247.6,6.1],r:10,bz:7.5,side:'flat',back:'ipad1',btn:'ipad'},
 tab9:{mm:[208.6,326.4,5.5],r:8,bz:5.5,side:'flat',back:'tabs',btn:'tab'},
 mbp14:{mm:[312.6,221.2,15.5],lid:4.8,base:10.7,back:'mac'},
 mbp16:{mm:[355.7,248.1,16.8],lid:5,base:11.8,back:'mac'},
 mba13:{mm:[304.1,215,11.3],lid:4,base:7.3,back:'mac'},
 imac:{mm:[547,461,11.5],back:'imac',stand:'imac'},
 sd:{mm:[623,478,30],back:'mac',stand:'sd'},
 uw:{mm:[611,363,49],back:'dell',stand:'dell'},
 wu2:{mm:[44,49,14.4],r:10.5,bz:3.2,side:'round',back:'watch',btn:'ultra'},
 ws10:{mm:[39,46,9.7],r:10.5,bz:2.4,side:'round',back:'watch',btn:'aw'},
 gw7:{mm:[44.4,44.4,9.7],r:22.2,bz:3,side:'round',back:'watch',btn:'gw'},
 br:{mm:[300,169,2],back:'plain'}, brw:{mm:[300,169,2],back:'plain'},
 i18p:{mm:[71.9,150,8.75],r:11.6,bz:1.5,side:'flat',back:'ip17pro',btn:'ipPro'},
 i18pm:{mm:[78,163.4,8.75],r:12.6,bz:1.5,side:'flat',back:'ip17pro',btn:'ipPro'},
 iair2:{mm:[74.7,156.2,5.64],r:12,bz:1.7,side:'flat',back:'iair',btn:'ipPro'},
 s26u:{mm:[78.1,163.6,7.9],r:6.5,bz:1.5,side:'flat',back:'s26u',btn:'sam'},
 s26:{mm:[71.7,149.6,7.2],r:9.5,bz:1.6,side:'flat',back:'s26',btn:'sam'},
 p11:{mm:[72,152.8,8.6],r:10,bz:2,side:'flat',back:'pixel2',btn:'pix'},
 p11p:{mm:[71.9,152.7,8.4],r:10,bz:1.8,side:'flat',back:'pixel3',btn:'pix'},
 op15:{mm:[76.7,161.4,8.1],r:8,bz:1.4,side:'flat',back:'op15',btn:'op'},
 x16u:{mm:[77.6,162.9,8.3],r:9,bz:1.5,side:'round',back:'xu',btn:'sam'},
 m8p:{mm:[75,161.2,8.3],r:9,bz:1.6,side:'round',back:'honor',btn:'sam'},
 iduo_o:{mm:[164.6,117.8,5.2],r:8,bz:2.6,side:'flat',back:'duo',btn:'ipFold',spine:'v'},
 iduo_c:{mm:[84.1,117.8,11.3],r:10,bz:2,side:'flat',back:'duo',btn:'ipFold'},
 zf8o:{mm:[161.4,123.9,4.5],r:6,bz:2.4,side:'flat',back:'fold',btn:'fold',spine:'v'},
 zf8c:{mm:[81.9,123.9,9.7],r:7,bz:2,side:'flat',back:'fold',btn:'fold'},
 p11f:{mm:[150.4,155.2,5.2],r:7,bz:2.6,side:'flat',back:'pfold',btn:'pix',spine:'v'},
 zflip8:{mm:[75.2,166.7,6.1],r:7,bz:2,side:'flat',back:'flip',btn:'sam',spine:'h'},
 ipm5:{mm:[215.5,281.6,5.1],r:11,bz:5.6,side:'flat',back:'ipadpro',btn:'ipad'},
 ipmini:{mm:[134.8,195.4,6.3],r:10,bz:7,side:'flat',back:'ipad1',btn:'ipad'},
 tabs12:{mm:[208.5,326.3,5.1],r:8,bz:5.5,side:'flat',back:'tabs',btn:'tab'},
 mbp14m6:{mm:[312.6,221.2,15.5],lid:4.8,base:10.7,back:'mac'},
 mbp16m6:{mm:[355.7,248.1,16.8],lid:5,base:11.8,back:'mac'},
 mbaM5:{mm:[304.1,215,11.3],lid:4,base:7.3,back:'mac'},
 imacM6:{mm:[547,461,11.5],back:'imac',stand:'imac'},
 w12:{mm:[40,46,9.7],r:10.5,bz:2.4,side:'round',back:'watch',btn:'aw'},
 wu4:{mm:[44,49,12],r:10.5,bz:3.2,side:'round',back:'watch',btn:'ultra'},
 wse3:{mm:[38,44,10.7],r:9.6,bz:3,side:'round',back:'watch',btn:'aw'},
 gw9:{mm:[43.7,43.7,8.64],r:21.85,bz:3,side:'round',back:'watch',btn:'gw'},
 pw5:{mm:[45,45,12.3],r:22.5,bz:3.4,side:'round',back:'watch',btn:'pw'}
};
/* real body proportions: keep each device's on-screen width, derive bezel, height and corners from mm */
DEV.forEach(d=>{
  const sp=SPEC[d.id];if(!sp||!/phone|tab|watch/.test(d.k))return;
  const [W,H]=sp.mm,u=(d.w+2*d.b)/W;
  if(sp.keep){const ex=Math.max(0,H*u-d.h-2*d.b);d.tb=Math.round(ex/2);d.chin=Math.round(ex-d.tb)}
  else{d.b=Math.max(4,Math.round(sp.bz*u));d.w=Math.round(W*u-2*d.b);d.h=Math.round(H*u-2*d.b)}
  d.rb=Math.round(sp.r*u);d.rs=Math.max(6,Math.round(d.rb-d.b*1.1));
});

/* rear camera layouts, measured in mm from the top-left corner as you look at the back */
function backLayout(key,W,H){
  const L={mods:[],lens:[],dec:[],logo:null,glass:null};
  const mod=(o)=>{o.lens=o.lens||[];o.dec=o.dec||[];L.mods.push(o);return o};
  switch(key){
  case 'ip16pro':mod({s:'rr',x:3.4,y:3.4,w:36,h:36.6,r:9.6,raise:1.1,mat:'glass',
      lens:[[12.6,12.2,14.2],[12.6,28,14.2],[26.8,20.1,14.2]],dec:[['flash',27.3,8.6,5],['lidar',27.3,31.4,4.6],['mic',21.4,20.1,1.2]]});
    L.logo={t:'apple',x:W/2,y:H*.5,s:15};break;
  case 'ip17pro':mod({s:'rr',x:.7,y:3,w:W-1.4,h:37.5,r:10.5,raise:1.4,mat:'body',
      lens:[[13,12.6,14.2],[13,28.6,14.2],[27.2,20.6,14.2]],dec:[['flash',W-10.5,13.4,5],['lidar',W-10.5,27.8,4.6],['mic',W-17,20.6,1.2]]});
    L.glass={x:4.5,y:44,w:W-9,h:H-49,r:8};L.logo={t:'apple',x:W/2,y:H*.6,s:14};break;
  case 'iair':mod({s:'rr',x:.7,y:3,w:W-1.4,h:19.5,r:9.7,raise:2.8,mat:'body',
      lens:[[13,12.75,12.4]],dec:[['flash',24.5,12.75,4.4],['dot',W-14,12.75,2.6],['dot',W-19,12.75,4.2]]});
    L.logo={t:'apple',x:W/2,y:H*.52,s:15};break;
  case 'ip15':mod({s:'rr',x:4,y:4,w:29.5,h:29.5,r:8.2,raise:1,mat:'glass',
      lens:[[11.2,11.2,12],[22.3,22.3,12]],dec:[['flash',22.6,10.4,4.2],['mic',11.6,22.4,1.2]]});
    L.logo={t:'apple',x:W/2,y:H*.5,s:15};break;
  case 'ipse':L.lens.push([7.6,7.4,7.4,.8]);L.dec.push(['flash',15.4,7.4,3.4]);L.logo={t:'apple',x:W/2,y:H*.5,s:14};break;
  case 'duo':mod({s:'rr',x:4.5,y:4.5,w:43,h:17.5,r:8.75,raise:1.6,mat:'body',
      lens:[[13.25,13.25,12.2],[29.5,13.25,12.2]],dec:[['flash',41.2,13.25,4]]});
    L.logo={t:'apple',x:W>120?W*.25:W/2,y:H*.55,s:13};break;
  case 's24u':[[11.6,12.6,13.5],[11.6,26.4,13.5],[11.6,40.2,13.5],[25.4,26.4,10]].forEach(l=>L.lens.push([...l,1.3]));
    L.dec.push(['flash',25.4,13.5,4.2],['dot',25.4,37.5,3]);L.logo={t:'text',v:'SAMSUNG',x:W/2,y:H-17,s:2.6};break;
  case 's24':[[11,11.5,11.8],[11,24,11.8],[11,36.5,11.8]].forEach(l=>L.lens.push([...l,1.2]));
    L.dec.push(['flash',21.6,11.5,4]);L.logo={t:'text',v:'SAMSUNG',x:W/2,y:H-16,s:2.5};break;
  case 's26u':mod({s:'rr',x:4.4,y:4.4,w:15.8,h:43.6,r:7.9,raise:.9,mat:'body',lens:[[12.3,12.3,13],[12.3,26.2,13],[12.3,40.1,13]]});
    L.lens.push([26,26.2,9.6,1.4]);L.dec.push(['flash',26,13,4.2],['dot',26,37.6,3]);L.logo={t:'text',v:'SAMSUNG',x:W/2,y:H-17,s:2.6};break;
  case 's26':mod({s:'rr',x:5,y:5,w:13.4,h:38.6,r:6.7,raise:.9,mat:'body',lens:[[11.7,11.7,10.8],[11.7,24.3,10.8],[11.7,36.9,10.8]]});
    L.dec.push(['flash',22.6,11.7,4]);L.logo={t:'text',v:'SAMSUNG',x:W/2,y:H-16,s:2.5};break;
  case 'pixel3':case 'pixel2':{const m=mod({s:'rr',x:4.2,y:12,w:W-8.4,h:15.6,r:7.8,raise:2.6,mat:'body',
      lens:key==='pixel3'?[[15.2,19.8,10.4],[26.6,19.8,9.4],[37.6,19.8,9.4]]:[[15.2,19.8,10.4],[26.6,19.8,9.4]],
      dec:[['flash',W-21,19.8,4],['dot',W-14.8,19.8,3]]});m.visor={x:8.2,y:13.8,w:(key==='pixel3'?44:33),h:12,r:6};
    L.logo={t:'g',x:W/2,y:H*.66,s:7};break}
  case 'pfold':{const m=mod({s:'rr',x:4.5,y:7.5,w:56,h:15.5,r:7.75,raise:2.4,mat:'body',
      lens:[[13,15.25,9.6],[24.4,15.25,9],[35.6,15.25,9]],dec:[['flash',46,15.25,4],['dot',52.5,15.25,2.8]]});m.visor={x:6.8,y:9.3,w:35,h:11.9,r:5.95};
    L.logo={t:'g',x:W*.25,y:H*.62,s:7};break}
  case 'op12':mod({s:'circle',x:21.8,y:22.4,d:37,raise:1.6,mat:'body',lens:[[15.6,16.2,11.2],[28.2,16.2,11.2],[15.6,28.8,11.2]],dec:[['h',28.2,28.8,6]]});
    L.dec.push(['flash',44.6,12.4,4]);L.logo={t:'text',v:'OnePlus',x:W/2,y:H*.62,s:3};break;
  case 'op15':mod({s:'rr',x:4.6,y:4.6,w:31,h:31,r:9.5,raise:1.5,mat:'body',lens:[[12.6,12.6,11],[12.6,27.6,11],[27.6,12.6,11]],dec:[['flash',27.6,27.6,4.4]]});
    L.logo={t:'text',v:'OnePlus',x:W/2,y:H*.62,s:3};break;
  case 'xu':mod({s:'circle',x:W/2,y:30,d:52,raise:2.6,mat:'dark',lens:[[W/2-10.4,19.6,15.6],[W/2+10.4,19.6,15.6],[W/2-10.4,40.4,15.6],[W/2+10.4,40.4,15.6]],dec:[['flash',W/2,30,3.2]]});
    L.logo={t:'text',v:'Xiaomi',x:W/2,y:H-18,s:2.8};break;
  case 'honor':mod({s:'rr',x:W/2-20.5,y:8,w:41,h:41,r:13.5,raise:2.2,mat:'dark',lens:[[W/2-9.4,19,13.4],[W/2+9.4,19,13.4],[W/2-9.4,37.6,13.4]],dec:[['flash',W/2+9.4,33.8,4],['dot',W/2+9.4,41.2,2.6]]});
    L.logo={t:'text',v:'HONOR',x:W/2,y:H-18,s:2.8};break;
  case 'fold':mod({s:'rr',x:5,y:5,w:13.4,h:38.6,r:6.7,raise:.9,mat:'body',lens:[[11.7,11.7,10.8],[11.7,24.3,10.8],[11.7,36.9,10.8]]});
    L.dec.push(['flash',22.4,11.7,4]);L.logo={t:'text',v:'SAMSUNG',x:W>110?W*.25:W/2,y:H-16,s:2.5};break;
  case 'flip':L.cover={x:1.6,y:1.6,w:W-3.2,h:H/2-4.6,r:6.8};
    L.lens.push([10.6,11.2,10.4,1],[23.2,11.2,10.4,1]);L.dec.push(['flash',33,11.2,3.6]);L.logo={t:'text',v:'SAMSUNG',x:W/2,y:H-16,s:2.5};break;
  case 'ipadpro':mod({s:'rr',x:6.2,y:6.2,w:21.6,h:33,r:8.8,raise:1.2,mat:'dark',lens:[[17,15.4,11.8]],dec:[['lidar',17,30,6],['flash',23.4,25.4,3.4],['mic',10.4,25.4,1.2]]});
    L.logo={t:'apple',x:W/2,y:H/2,s:26};break;
  case 'ipad1':L.lens.push([9.6,9.6,8.4,1]);L.dec.push(['mic',16.8,9.6,1.2]);L.logo={t:'apple',x:W/2,y:H/2,s:24};break;
  case 'tabs':L.lens.push([14,14,10.8,1],[14,28.2,10.8,1]);L.dec.push(['flash',24.6,14,3.6]);L.logo={t:'text',v:'SAMSUNG',x:W/2,y:H-22,s:4.6};break;
  case 'watch':mod({s:'circle',x:W/2,y:H/2,d:Math.min(W,H)*.74,raise:1.6,mat:'sensor'});break;
  case 'mac':L.logo={t:'apple',x:W/2,y:H/2,s:W*.085};break;
  case 'imac':L.logo={t:'apple',x:W/2,y:H*.36,s:W*.06};break;
  case 'dell':L.vents=1;L.logo={t:'ring',x:W/2,y:H*.4,s:W*.05};break;
  }
  return L;
}
/* hardware buttons: side L/R/T (as seen from the front), span in mm from the top (or left for T) */
function buttonLayout(key){
  const B={
    ipPro:[['L',25.5,33,'act'],['L',40,52.5],['L',56,68.5],['R',44,62],['R',100,118,'cc']],
    ip:[['L',26,32,'act'],['L',40,52],['L',55.5,67.5],['R',44,61.5]],
    ipse:[['L',23.5,29],['L',36,46],['L',49,59],['R',36,48]],
    ipFold:[['T',8,20],['T',24,36],['R',20,34]],
    sam:[['R',32,58],['R',64,77]],
    pix:[['R',36,47],['R',52,73]],
    op:[['L',32,41,'act'],['R',40,52],['R',58,78]],
    fold:[['R',30,52],['R',58,72]],
    ipad:[['T',-40,-22],['R',14,30],['R',33,49]],
    tab:[['T',-62,-50],['T',-46,-26]],
    aw:[['crown',.32],['R',.55,.72]],
    ultra:[['crown',.4],['R',.6,.78],['L',.32,.5,'orange']],
    gw:[['R',.3,.42],['R',.58,.7]],
    pw:[['crown',.5]]
  };
  return B[key]||[];
}

/* ---------- mesh building ---------- */
function rrOutline(cx,cy,w,h,r,n){
  r=Math.max(.01,Math.min(r,w/2,h/2));n=n||10;const pts=[];
  const cs=[[cx+w/2-r,cy-h/2+r,-Math.PI/2],[cx+w/2-r,cy+h/2-r,0],[cx-w/2+r,cy+h/2-r,Math.PI/2],[cx-w/2+r,cy-h/2+r,Math.PI]];
  cs.forEach(([x,y,a0])=>{for(let i=0;i<=n;i++){const a=a0+i/n*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a);pts.push({a:x+ca*r,b:y+sa*r,na:ca,nb:sa})}});
  return pts;
}
function circOutline(cx,cy,R,n){n=n||48;const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push({a:cx+Math.cos(a)*R,b:cy+Math.sin(a)*R,na:Math.cos(a),nb:Math.sin(a)})}return p}
function Mesh(){return{groups:new Map()}}
function mPush(M,tex,tri){let g=M.groups.get(tex);if(!g){g=[];M.groups.set(tex,g)}g.push(...tri)}
function V(x,y,z,u,v,n){return{x,y,z,u,v,n}}
function quad(M,tex,a,b,c,d){mPush(M,tex,[a,b,c,a,c,d])}
function fan(M,tex,ring,center){for(let i=0;i<ring.length;i++)mPush(M,tex,[center,ring[i],ring[(i+1)%ring.length]])}
/* extrude a 2D outline: basis maps (a,b,c) -> (x,y,z); caps get textures with uv(a,b) */
function prism(M,outline,c0,c1,basis,o){
  const P=(a,b,c)=>[basis.o[0]+a*basis.A[0]+b*basis.B[0]+c*basis.C[0],basis.o[1]+a*basis.A[1]+b*basis.B[1]+c*basis.C[1],basis.o[2]+a*basis.A[2]+b*basis.B[2]+c*basis.C[2]];
  const N=(na,nb,nc)=>[na*basis.A[0]+nb*basis.B[0]+nc*basis.C[0],na*basis.A[1]+nb*basis.B[1]+nc*basis.C[1],na*basis.A[2]+nb*basis.B[2]+nc*basis.C[2]];
  const n=outline.length,side=o.side;
  for(let i=0;i<n;i++){
    const p=outline[i],q=outline[(i+1)%n],np=N(p.na,p.nb,0),nq=N(q.na,q.nb,0);
    const v=(pt,c,nn)=>{const r=P(pt.a,pt.b,c);return V(r[0],r[1],r[2],.5,.5,nn)};
    quad(M,side,v(p,c0,np),v(q,c0,nq),v(q,c1,nq),v(p,c1,np));
  }
  const cap=(c,tex,uv,sgn)=>{
    if(!tex)return;const nn=N(0,0,sgn);
    let ca=0,cb=0;outline.forEach(p=>{ca+=p.a;cb+=p.b});ca/=n;cb/=n;
    const mk=(a,b)=>{const r=P(a,b,c),t=uv?uv(a,b):[.5,.5];return V(r[0],r[1],r[2],t[0],t[1],nn)};
    fan(M,tex,outline.map(p=>mk(p.a,p.b)),mk(ca,cb));
  };
  cap(c0,o.cap0,o.uv0,-Math.sign(c1-c0));cap(c1,o.cap1,o.uv1,Math.sign(c1-c0));
}

/* ---------- textures ---------- */
const TEXC=new Map();
function cached(key,fn){if(TEXC.has(key))return TEXC.get(key);if(TEXC.size>80)TEXC.clear();const c=fn();c._keep=1;TEXC.set(key,c);return c}
function canvasOf(w,h){const c=document.createElement('canvas');c.width=Math.max(2,Math.round(w));c.height=Math.max(2,Math.round(h));return c}
function glassCol(col){return shade(col,-.06)}
function lensTex(col){
  return cached('lens'+col,()=>{
    const c=canvasOf(256,256),x=c.getContext('2d'),C=128;
    const ring=x.createLinearGradient(0,0,256,256);ring.addColorStop(0,shade(col,.5));ring.addColorStop(.5,shade(col,-.15));ring.addColorStop(1,shade(col,.25));
    x.fillStyle=ring;x.beginPath();x.arc(C,C,128,0,7);x.fill();
    x.fillStyle='#0b0c0f';x.beginPath();x.arc(C,C,112,0,7);x.fill();
    const gl=x.createRadialGradient(C-18,C-22,6,C,C,96);gl.addColorStop(0,'#2b3350');gl.addColorStop(.45,'#0d1120');gl.addColorStop(1,'#030407');
    x.fillStyle=gl;x.beginPath();x.arc(C,C,96,0,7);x.fill();
    x.strokeStyle='rgba(120,140,190,.22)';x.lineWidth=3;[78,58,38].forEach(r=>{x.beginPath();x.arc(C,C,r,0,7);x.stroke()});
    x.fillStyle='#010103';x.beginPath();x.arc(C,C,26,0,7);x.fill();
    x.strokeStyle='rgba(150,110,220,.35)';x.lineWidth=7;x.beginPath();x.arc(C,C,66,3.6,4.5);x.stroke();
    x.strokeStyle='rgba(90,200,160,.22)';x.lineWidth=5;x.beginPath();x.arc(C,C,48,.4,1.1);x.stroke();
    x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(C-34,C-38,13,8,-.7,0,7);x.fill();
    return c;
  });
}
function decal(x,type,X,Y,D,col){
  const r=D/2;
  if(type==='flash'){x.fillStyle='#d9d2bb';x.beginPath();x.arc(X,Y,r,0,7);x.fill();
    x.fillStyle='#efe9d4';x.beginPath();x.arc(X,Y,r*.72,0,7);x.fill();
    x.strokeStyle='rgba(160,140,90,.5)';x.lineWidth=r*.12;for(let i=1;i<4;i++){x.beginPath();x.arc(X,Y,r*.18*i,0,7);x.stroke()}}
  else if(type==='lidar'){x.fillStyle=shade(col,-.3);x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.fillStyle='#0a0a0c';x.beginPath();x.arc(X,Y,r*.8,0,7);x.fill();
    x.fillStyle='rgba(90,90,110,.6)';x.beginPath();x.arc(X-r*.2,Y-r*.2,r*.22,0,7);x.fill()}
  else if(type==='mic'){x.fillStyle='rgba(0,0,0,.65)';x.beginPath();x.arc(X,Y,r,0,7);x.fill()}
  else if(type==='dot'){x.fillStyle='#0c0d10';x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.fillStyle='rgba(120,130,160,.35)';x.beginPath();x.arc(X-r*.25,Y-r*.25,r*.3,0,7);x.fill()}
  else if(type==='h'){x.strokeStyle=shade(col,-.35);x.lineWidth=D*.12;x.beginPath();x.arc(X,Y,r,0,7);x.stroke();
    x.fillStyle=shade(col,-.35);x.font='700 '+(D*.6)+'px Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('H',X,Y+D*.03)}
}
function drawLogo(x,lg,u,col){
  if(!lg)return;const X=lg.x*u,Y=lg.y*u,S2=lg.s*u,ink=shade(col,col&&lum(col)>.5?-.16:.2);
  x.save();
  if(lg.t==='apple'){
    /* generic fruit mark built from arcs */
    const m=canvasOf(S2*1.2,S2*1.3),mx=m.getContext('2d'),s=S2,cx=m.width/2,cy=m.height*.57;
    mx.fillStyle='#000';mx.beginPath();
    mx.moveTo(cx,cy-s*.33);
    mx.bezierCurveTo(cx-s*.1,cy-s*.42,cx-s*.5,cy-s*.44,cx-s*.48,cy-s*.02);
    mx.bezierCurveTo(cx-s*.46,cy+s*.32,cx-s*.26,cy+s*.56,cx-s*.12,cy+s*.53);
    mx.bezierCurveTo(cx-s*.04,cy+s*.51,cx+s*.04,cy+s*.51,cx+s*.12,cy+s*.53);
    mx.bezierCurveTo(cx+s*.26,cy+s*.56,cx+s*.46,cy+s*.3,cx+s*.48,cy-s*.02);
    mx.bezierCurveTo(cx+s*.5,cy-s*.44,cx+s*.1,cy-s*.42,cx,cy-s*.33);mx.fill();
    mx.beginPath();mx.ellipse(cx+s*.1,cy-s*.56,s*.08,s*.17,.75,0,7);mx.fill();
    mx.globalCompositeOperation='destination-out';mx.beginPath();mx.arc(cx+s*.58,cy-s*.08,s*.17,0,7);mx.fill();
    mx.globalCompositeOperation='source-in';const g=mx.createLinearGradient(0,0,m.width,m.height);g.addColorStop(0,shade(ink,.08));g.addColorStop(1,shade(ink,-.08));mx.fillStyle=g;mx.fillRect(0,0,m.width,m.height);
    x.globalAlpha=.85;x.drawImage(m,X-m.width/2,Y-m.height*.57);
  }else if(lg.t==='g'){
    x.strokeStyle=ink;x.lineWidth=S2*.2;x.beginPath();x.arc(X,Y,S2*.42,.25,Math.PI*2-.6);x.stroke();
    x.beginPath();x.moveTo(X+S2*.05,Y);x.lineTo(X+S2*.52,Y);x.stroke();
  }else if(lg.t==='ring'){x.strokeStyle=ink;x.lineWidth=S2*.06;x.beginPath();x.arc(X,Y,S2*.5,0,7);x.stroke()}
  else if(lg.t==='text'){x.fillStyle=ink;x.globalAlpha=.75;x.font='600 '+S2+'px Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';
    if('letterSpacing' in x)x.letterSpacing=(S2*.22)+'px';x.fillText(lg.v,X,Y)}
  x.restore();
}
function lum(h){const n=parseInt(h.slice(1),16);return((n>>16)*.299+(n>>8&255)*.587+(n&255)*.114)/255}
function backTex(d,sp,col,bw,bh,u,q){
  return cached(['bk',d.id,col,Math.round(bw*q),Math.round(bh*q)].join('|'),()=>{
    const c=canvasOf(bw*q,bh*q),x=c.getContext('2d');x.scale(q,q);
    const [W,H]=sp.mm,L=backLayout(sp.back,W,H);
    const g=x.createLinearGradient(0,0,bw,bh);g.addColorStop(0,shade(col,.1));g.addColorStop(.5,col);g.addColorStop(1,shade(col,-.1));
    x.fillStyle=g;x.fillRect(0,0,bw,bh);
    const sh=x.createLinearGradient(0,0,bw*.8,bh*.5);sh.addColorStop(0,'rgba(255,255,255,.10)');sh.addColorStop(.5,'rgba(255,255,255,0)');x.fillStyle=sh;x.fillRect(0,0,bw,bh);
    if(L.glass){const G=L.glass;x.fillStyle=glassCol(col);x.beginPath();x.roundRect(G.x*u,G.y*u,G.w*u,G.h*u,G.r*u);x.fill();
      x.strokeStyle=shade(col,-.18);x.lineWidth=Math.max(1,.25*u);x.stroke()}
    if(L.cover){const G=L.cover;x.fillStyle='#0b0b0e';x.beginPath();x.roundRect(G.x*u,G.y*u,G.w*u,G.h*u,G.r*u);x.fill();
      const rg=x.createLinearGradient(G.x*u,G.y*u,(G.x+G.w)*u,(G.y+G.h)*u);rg.addColorStop(0,'rgba(255,255,255,.12)');rg.addColorStop(.4,'rgba(255,255,255,0)');x.fillStyle=rg;x.fill()}
    if(sp.spine==='v'){const sx=bw/2-2.6*u;const sg=x.createLinearGradient(sx,0,sx+5.2*u,0);sg.addColorStop(0,shade(col,-.25));sg.addColorStop(.5,shade(col,.12));sg.addColorStop(1,shade(col,-.25));x.fillStyle=sg;x.fillRect(sx,0,5.2*u,bh)}
    if(sp.spine==='h'){x.fillStyle=shade(col,-.3);x.fillRect(0,bh/2-.4*u,bw,.8*u)}
    if(L.vents){x.fillStyle=shade(col,-.12);for(let i=0;i<22;i++)x.fillRect(bw*.3+i*bw*.018,bh*.12,bw*.006,bh*.1)}
    L.dec.forEach(([t,X,Y,D])=>decal(x,t,X*u,Y*u,D*u,col));
    drawLogo(x,L.logo,u,col);
    return c;
  });
}
function moduleTex(m,col,u,q,key){
  const w=(m.s==='circle'?m.d:m.w)*u,h=(m.s==='circle'?m.d:m.h)*u;
  return cached(['mod',key,col,Math.round(w*q)].join('|'),()=>{
    const c=canvasOf(w*q,h*q),x=c.getContext('2d');x.scale(q,q);
    const base=m.mat==='dark'?'#17181b':m.mat==='glass'?glassCol(col):m.mat==='sensor'?'#121315':col;
    const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,shade(base,.12));g.addColorStop(1,shade(base,-.1));x.fillStyle=g;x.fillRect(0,0,w,h);
    const ox=m.s==='circle'?m.x-m.d/2:m.x,oy=m.s==='circle'?m.y-m.d/2:m.y;
    if(m.mat==='sensor'){
      const C=w/2;x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=w*.02;[.42,.3].forEach(r=>{x.beginPath();x.arc(C,C,w*r,0,7);x.stroke()});
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;x.fillStyle=i%2?'#2d6b45':'#5b2a2a';x.beginPath();x.arc(C+Math.cos(a)*w*.22,C+Math.sin(a)*w*.22,w*.035,0,7);x.fill()}
      x.fillStyle='#0a0b0c';x.beginPath();x.arc(C,C,w*.1,0,7);x.fill();
    }
    if(m.visor){const v=m.visor;x.fillStyle='#0c0d10';x.beginPath();x.roundRect((v.x-ox)*u,(v.y-oy)*u,v.w*u,v.h*u,v.r*u);x.fill()}
    m.dec.forEach(([t,X,Y,D])=>decal(x,t,(X-ox)*u,(Y-oy)*u,D*u,col));
    return c;
  });
}
function keyboardTex(col,w,h,q){
  return cached(['kb',col,Math.round(w*q)].join('|'),()=>{
    const c=canvasOf(w*q,h*q),x=c.getContext('2d');x.scale(q,q);
    x.fillStyle=shade(col,.04);x.fillRect(0,0,w,h);
    const kw=w*.74,kx=(w-kw)/2,ky=h*.06,kh=h*.068,gap=Math.max(2,kw*.004);
    const rows=[[...Array(14)].map(()=>1),[...Array(13)].map(()=>1).concat(1.6),[1.5].concat([...Array(12)].map(()=>1),1.1),
      [1.8].concat([...Array(11)].map(()=>1),1.8),[2.3].concat([...Array(10)].map(()=>1),2.3),[1,1,1,1.3,5.6,1.3,1,1,1,1]];
    x.fillStyle='#0f0f11';x.beginPath();x.roundRect(kx-gap*2,ky-gap*2,kw+gap*4,kh*5.6+gap*4,8);x.fill();
    let yy=ky;
    rows.forEach((r,ri)=>{const tot=r.reduce((a,b)=>a+b,0),rh=ri===0?kh*.6:kh;let xx=kx;
      r.forEach(k=>{const ww=k/tot*kw;x.fillStyle='#232427';x.beginPath();x.roundRect(xx+gap/2,yy+gap/2,ww-gap,rh-gap,4);x.fill();xx+=ww});yy+=rh});
    x.fillStyle=shade(col,-.1);[w*.045,w*.955-w*.06].forEach(sx=>{for(let i=0;i<34;i++)for(let j=0;j<7;j++){x.beginPath();x.arc(sx+j*w*.009,ky+i*kh*5.6/34,w*.0016,0,7);x.fill()}});
    x.strokeStyle=shade(col,-.14);x.lineWidth=1.5;x.fillStyle=shade(col,.07);x.beginPath();x.roundRect(w*.3,h*.5,w*.4,h*.42,12);x.fill();x.stroke();
    return c;
  });
}

/* ---------- full device mesh (local units = 2D drawing units, origin at device centre) ---------- */
function buildDeviceMesh(d,sl,g,frontTex,q){
  const M=Mesh(),sp=SPEC[d.id]||{mm:[g.bw/5,g.bh/5,6],back:'plain'},col=finOf(sl)[1];
  const bw=g.bw,bh=g.bh,yTop=-g.H/2+g.pt,yc=yTop+bh/2,u=bw/sp.mm[0];
  const isLap=d.k==='laptop',T=Math.max(2,(isLap?sp.lid:sp.mm[2])*u);
  const ow=frontTex.width/q,oh=frontTex.height/q;
  const rail=solidTex(col),railDark=solidTex(shade(col,-.22));
  /* rail profile: [inset,z,normalZ] segments */
  let prof;
  if(sp.side==='round'){const bd=T*.2;prof=[];const n=7;for(let i=0;i<=n;i++){const th=-Math.PI/2+i/n*Math.PI,a=T/2*Math.cos(th),bz=bd*Math.sin(th),l=Math.hypot(a,bz);prof.push([bd*(1-Math.cos(th)),T/2*Math.sin(th),bz/l,a/l])}}
  else{const c=Math.min(T*.12,.45*u);prof=[[c,-T/2,-.7,.7],[0,-T/2+c,-.7,.7],[0,-T/2+c,0,1],[0,T/2-c,0,1],[0,T/2-c,.7,.7],[c,T/2,.7,.7]]}
  const ins0=prof[0][0],ins1=prof[prof.length-1][0];
  const outline=d.round?circOutline(0,yc,bw/2,72):rrOutline(0,yc,bw,bh,d.rb,12);
  const off=(p,i)=>({x:p.a-p.na*i,y:p.b-p.nb*i});
  /* rail */
  const segs=sp.side==='round'?prof.slice(0,-1).map((p,i)=>[p,prof[i+1]]):[[prof[0],prof[1]],[prof[2],prof[3]],[prof[4],prof[5]]];
  for(let i=0;i<outline.length;i++){
    const p=outline[i],r=outline[(i+1)%outline.length];
    segs.forEach(([s0,s1])=>{
      const v=(pt,s)=>{const o=off(pt,s[0]);return V(o.x,o.y,s[1],.5,.5,[pt.na*s[3],pt.nb*s[3],s[2]])};
      quad(M,rail,v(p,s0),v(r,s0),v(r,s1),v(p,s1));
    });
  }
  /* front glass + back panel */
  const fr=outline.map(p=>off(p,ins0)),bk=outline.map(p=>off(p,ins1));
  const sxF=bw/(bw-2*ins0),syF=bh/(bh-2*ins0);
  const fV=(p)=>{const X=p.x*sxF,Y=yc+(p.y-yc)*syF;return V(p.x,p.y,-T/2,(X+ow/2)/ow,(Y+oh/2)/oh,[0,0,-1])};
  fan(M,frontTex,fr.map(fV),fV({x:0,y:yc}));
  const bT=backTex(d,sp,col,bw,bh,u,q);
  const sxB=bw/(bw-2*ins1),syB=bh/(bh-2*ins1);
  const bV=(p)=>{const X=p.x*sxB,Y=yc+(p.y-yc)*syB;return V(p.x,p.y,T/2,(bw/2-X)/bw,(Y-yTop)/bh,[0,0,1])};
  fan(M,bT,bk.map(bV),bV({x:0,y:yc}));
  /* camera modules + lenses on the back (mm from back-view top-left -> local) */
  const [W,H]=sp.mm,L=backLayout(sp.back,W,H);
  const toX=mx=>bw/2-mx*u,toY=my=>yTop+my*u;
  const backBasis=z0=>({o:[0,0,z0],A:[1,0,0],B:[0,1,0],C:[0,0,1]});
  const lensAt=(lx,ly,ld,z0,raise)=>{
    const R=ld*u/2,cx=toX(lx),cy=toY(ly);
    prism(M,circOutline(cx,cy,R,36),z0,z0+raise*u,backBasis(0),{side:solidTex(shade(col,-.12)),cap1:lensTex(col),uv1:(a,b)=>[.5-(a-cx)/(2*R),.5+(b-cy)/(2*R)]});
  };
  L.mods.forEach((m,mi)=>{
    const tex=moduleTex(m,col,u,q,d.id+mi+sp.back);
    let ol,ox,oy,mw,mh;
    if(m.s==='circle'){ol=circOutline(toX(m.x),toY(m.y),m.d*u/2,56);ox=m.x-m.d/2;oy=m.y-m.d/2;mw=mh=m.d}
    else{ol=rrOutline(toX(m.x+m.w/2),toY(m.y+m.h/2),m.w*u,m.h*u,m.r*u,10);ox=m.x;oy=m.y;mw=m.w;mh=m.h}
    const sideCol=m.mat==='dark'||m.mat==='sensor'?solidTex('#1c1d20'):solidTex(shade(col,-.08));
    prism(M,ol,T/2-.2*u,T/2+m.raise*u,backBasis(0),{side:sideCol,cap1:tex,uv1:(a,b)=>[((bw/2-a)/u-ox)/mw,((b-yTop)/u-oy)/mh]});
    m.lens.forEach(([lx,ly,ld])=>lensAt(lx,ly,ld,T/2+m.raise*u,1.5));
  });
  L.lens.forEach(([lx,ly,ld,raise])=>lensAt(lx,ly,ld,T/2-.1*u,raise||1));
  /* buttons */
  const btnCol=solidTex(shade(col,-.1));
  buttonLayout(sp.btn).forEach(b=>{
    const [side,a0,a1,kind]=b,watch=d.k==='watch';
    if(side==='crown'){
      const R=3.6*u,cy=yTop+bh*a0;
      prism(M,circOutline(cy,0,R,28),bw/2-.4*u,bw/2+2.8*u,{o:[0,0,0],A:[0,1,0],B:[0,0,1],C:[1,0,0]},{side:solidTex(shade(col,-.05)),cap1:solidTex(shade(col,.15)),uv1:null});
      return;
    }
    const pr=(kind==='cc'?.3:.6)*u,th=Math.min(T*.42,2.4*u),tex=kind==='cc'?solidTex('#3a3b40'):kind==='orange'?solidTex('#F26B1D'):btnCol;
    let s0=a0,s1=a1;
    if(watch){s0=yTop+bh*a0;s1=yTop+bh*a1}else if(side==='T'){const sx=v=>v<0?bw/2+v*u:-bw/2+v*u;s0=sx(a0);s1=sx(a1)}else{s0=yTop+a0*u;s1=yTop+a1*u}
    const len=Math.abs(s1-s0),mid=(s0+s1)/2,ol=rrOutline(mid,0,len,th,th/2,6);
    if(side==='T')prism(M,ol,yTop+.6*u,yTop-pr,{o:[0,0,0],A:[1,0,0],B:[0,0,1],C:[0,1,0]},{side:tex,cap1:tex});
    else{const sg=side==='L'?-1:1;prism(M,ol,sg*(bw/2-.6*u),sg*(bw/2+pr),{o:[0,0,0],A:[0,1,0],B:[0,0,1],C:[1,0,0]},{side:tex,cap1:tex})}
  });
  /* watch bands curving away behind the case */
  if(d.k==='watch'){
    const bandW=Math.min(bw*.62,24*u),tb=2.6*u,bandTex=solidTex(shade(col,-.15)),R=26*u;
    [-1,1].forEach(dir=>{
      const y0=dir<0?yTop+4*u:yTop+bh-4*u,pts=[];
      for(let i=0;i<=14;i++){const a=i/14*Math.PI*.5;pts.push({y:y0+dir*(Math.sin(a)*R),z:R*(1-Math.cos(a))})}
      for(let i=0;i<pts.length-1;i++){
        const p=pts[i],r=pts[i+1],ty=r.y-p.y,tz=r.z-p.z,l=Math.hypot(ty,tz),ny=-tz/l*dir,nz=ty/l*dir;
        const cs=(pt,s)=>({y:pt.y+ny*s*tb/2,z:pt.z+nz*s*tb/2});
        [[-1,[0,-ny,-nz]],[1,[0,ny,nz]]].forEach(([s,n])=>{const A=cs(p,s),B=cs(r,s);
          quad(M,bandTex,V(-bandW/2,A.y,A.z,.5,.5,n),V(bandW/2,A.y,A.z,.5,.5,n),V(bandW/2,B.y,B.z,.5,.5,n),V(-bandW/2,B.y,B.z,.5,.5,n))});
        [-1,1].forEach(sx=>{const A0=cs(p,-1),A1=cs(p,1),B0=cs(r,-1),B1=cs(r,1),X=sx*bandW/2;
          quad(M,bandTex,V(X,A0.y,A0.z,.5,.5,[sx,0,0]),V(X,A1.y,A1.z,.5,.5,[sx,0,0]),V(X,B1.y,B1.z,.5,.5,[sx,0,0]),V(X,B0.y,B0.z,.5,.5,[sx,0,0]))});
      }
    });
  }
  /* laptop base with keyboard deck */
  if(isLap){
    const D=(sp.mm[1]-2)*u,Tb=sp.base*u,yB=yTop+bh,zBack=T/2+1*u;
    const kb=keyboardTex(col,bw,D,Math.min(q,1.5));
    prism(M,rrOutline(0,zBack-D/2,bw,D,Math.min(d.rb,9*u),8),yB,yB+Tb,{o:[0,0,0],A:[1,0,0],B:[0,0,1],C:[0,1,0]},
      {side:solidTex(shade(col,-.05)),cap0:kb,uv0:(a,b)=>[(a+bw/2)/bw,(zBack-b)/D],cap1:solidTex(shade(col,-.3))});
  }
  /* monitor stands */
  if(sp.stand){
    const yB=yTop+bh,floor=-g.H/2+g.H,box=(cx,cy,cz,w,h,dz,c)=>prism(M,rrOutline(cx,cz,w,dz,Math.min(w,dz)*.08,4),cy-h/2,cy+h/2,{o:[0,0,0],A:[1,0,0],B:[0,0,1],C:[0,1,0]},{side:c,cap0:c,cap1:c});
    const sc=solidTex(shade(col,-.04));
    if(sp.stand==='imac'){box(0,(yc+floor)/2,T/2+8*u,146*u,floor-yc,6*u,sc);box(0,floor-3*u,T/2+30*u,146*u,6*u,150*u,sc)}
    else if(sp.stand==='sd'){box(0,(yc+floor)/2,T/2+10*u,128*u,floor-yc,7*u,sc);box(0,floor-3*u,T/2+40*u,128*u,6*u,170*u,sc)}
    else{const dk=solidTex('#2a2c31');box(0,(yc+floor)/2,T/2+30*u,60*u,floor-yc,24*u,dk);box(0,floor-6*u,T/2+30*u,240*u,12*u,180*u,dk)}
  }
  return{M,T,front:fr.map(p=>[p.x,p.y,-T/2])};
}

/* ---------- WebGL: perspective-correct, depth-tested, lit ---------- */
const GL={c:null,gl:null,prog:null,buf:null,tex:null,ready:false,loc:{}};
function ensureGL(w,h){
  if(!GL.c){GL.c=document.createElement('canvas');GL.gl=GL.c.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,depth:true});}
  const gl=GL.gl;if(!gl)return false;
  if(GL.c.width!==w||GL.c.height!==h){GL.c.width=w;GL.c.height=h}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(!GL.ready){
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
    const vs=sh(gl.VERTEX_SHADER,'attribute vec4 aPos;attribute vec2 aUV;attribute vec2 aL;uniform vec2 uRes;varying vec2 vUV;varying vec2 vL;void main(){vec2 p=aPos.xy/uRes*2.0-1.0;gl_Position=vec4(p.x*aPos.w,-p.y*aPos.w,aPos.z*aPos.w,aPos.w);vUV=aUV;vL=aL;}');
    const fs=sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D uTex;uniform float uAlpha;varying vec2 vUV;varying vec2 vL;void main(){vec4 t=texture2D(uTex,vUV);if(t.a<0.02)discard;gl_FragColor=vec4(min(t.rgb*vL.x+vec3(vL.y),vec3(1.0)),t.a*uAlpha);}');
    GL.prog=gl.createProgram();gl.attachShader(GL.prog,vs);gl.attachShader(GL.prog,fs);gl.linkProgram(GL.prog);
    ['aPos','aUV','aL'].forEach(k=>GL.loc[k]=gl.getAttribLocation(GL.prog,k));
    ['uRes','uAlpha','uTex'].forEach(k=>GL.loc[k]=gl.getUniformLocation(GL.prog,k));
    GL.buf=gl.createBuffer();GL.tex=gl.createTexture();
    GL.ready=true;
  }
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  return true;
}
function rot3(sl,land){
  const ry=(sl.ry||0)*Math.PI/180,rx=(sl.rx||0)*Math.PI/180,rz=(sl.rz||0)*Math.PI/180;
  const cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
  return(x,y,z)=>{if(land){const t=x;x=y;y=-t}
    const x1=x*cy+z*sy,z1=-x*sy+z*cy,y2=y*cx-z1*sx,z2=y*sx+z1*cx;
    return[x1*cz-y2*sz,x1*sz+y2*cz,z2]};
}
function drawMeshGL(M,R,f,cx,cy,P,K,alpha){
  const gl=GL.gl,W=GL.c.width,H=GL.c.height;
  gl.useProgram(GL.prog);gl.uniform2f(GL.loc.uRes,W,H);gl.uniform1i(GL.loc.uTex,0);gl.uniform1f(GL.loc.uAlpha,alpha==null?1:alpha);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  const Ld=[-.38,-.55,-.74],Hv=(()=>{const h=[Ld[0],Ld[1],Ld[2]-1],l=Math.hypot(...h);return h.map(v=>v/l)})();
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,GL.tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.bindBuffer(gl.ARRAY_BUFFER,GL.buf);
  const st=32;
  gl.enableVertexAttribArray(GL.loc.aPos);gl.enableVertexAttribArray(GL.loc.aUV);gl.enableVertexAttribArray(GL.loc.aL);
  M.groups.forEach((tris,tex)=>{
    const need=tris.length*8;if(!GL.scratch||GL.scratch.length<need)GL.scratch=new Float32Array(Math.ceil(need*1.5));
    const a=GL.scratch;
    tris.forEach((v,i)=>{
      const p=R(v.x*f,v.y*f,v.z*f),n=R(v.n[0],v.n[1],v.n[2]);
      const zz=Math.max(-P*.9,p[2]),w=(P+zz)/P;
      const dif=Math.max(0,-(n[0]*Ld[0]+n[1]*Ld[1]+n[2]*Ld[2])),spec=Math.pow(Math.max(0,-(n[0]*Hv[0]+n[1]*Hv[1]+n[2]*Hv[2])),28);
      const dif2=Math.max(0,n[0]*.45+n[1]*-.5+n[2]*.74);
      const front=v.n[2]<-.99&&v.z<0;
      const sh=front?.9+.1*dif:.58+.5*dif+.42*dif2,sp=front?0:spec*.35;
      const o=i*8;a[o]=(cx+p[0]/w)*K;a[o+1]=(cy+p[1]/w)*K;a[o+2]=zz/(P*3);a[o+3]=w;a[o+4]=v.u;a[o+5]=v.v;a[o+6]=sh;a[o+7]=sp;
    });
    if(!GL.texMap)GL.texMap=new WeakMap();
    let gt=tex._keep?GL.texMap.get(tex):GL.tex,fresh=!tex._keep;
    if(!gt){gt=gl.createTexture();GL.texMap.set(tex,gt);fresh=true}
    gl.bindTexture(gl.TEXTURE_2D,gt);
    if(fresh&&!tex._keep&&GL.texW===tex.width&&GL.texH===tex.height){gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,tex)}
    else if(fresh){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex);if(!tex._keep){GL.texW=tex.width;GL.texH=tex.height}
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);}
    gl.bufferData(gl.ARRAY_BUFFER,a.subarray(0,need),gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(GL.loc.aPos,4,gl.FLOAT,false,st,0);
    gl.vertexAttribPointer(GL.loc.aUV,2,gl.FLOAT,false,st,16);
    gl.vertexAttribPointer(GL.loc.aL,2,gl.FLOAT,false,st,24);
    gl.drawArrays(gl.TRIANGLES,0,tris.length);
  });
}
/* ---------- canvas fallback (no WebGL): perspective-correct front face via homography ---------- */
function project3(u,v,cx,cy,P,sl,zOff){
  const p=rot3(sl,0)(u,v,zOff||0),zz=Math.max(-P*.85,p[2]),k=P/(P+zz);
  return{x:cx+p[0]*k,y:cy+p[1]*k,z:zz};
}
function drawTri(ctx,img,s,d){
  const det=(s[1].x-s[0].x)*(s[2].y-s[0].y)-(s[2].x-s[0].x)*(s[1].y-s[0].y);
  if(Math.abs(det)<.0001)return;
  const a=((d[1].x-d[0].x)*(s[2].y-s[0].y)-(d[2].x-d[0].x)*(s[1].y-s[0].y))/det;
  const b=((d[2].x-d[0].x)*(s[1].x-s[0].x)-(d[1].x-d[0].x)*(s[2].x-s[0].x))/det;
  const cc=((d[1].y-d[0].y)*(s[2].y-s[0].y)-(d[2].y-d[0].y)*(s[1].y-s[0].y))/det;
  const dd=((d[2].y-d[0].y)*(s[1].x-s[0].x)-(d[1].y-d[0].y)*(s[2].x-s[0].x))/det;
  const e=d[0].x-a*s[0].x-b*s[0].y,f=d[0].y-cc*s[0].x-dd*s[0].y;
  const mx=(d[0].x+d[1].x+d[2].x)/3,my=(d[0].y+d[1].y+d[2].y)/3;
  const dg=d.map(p=>({x:p.x+(p.x-mx)*.02,y:p.y+(p.y-my)*.02}));
  ctx.save();ctx.beginPath();ctx.moveTo(dg[0].x,dg[0].y);ctx.lineTo(dg[1].x,dg[1].y);ctx.lineTo(dg[2].x,dg[2].y);ctx.closePath();
  ctx.clip();ctx.transform(a,b,cc,dd,e,f);ctx.drawImage(img,0,0);ctx.restore();
}
function drawTextured(ctx,img,q,n){
  /* projective (homography) interpolation so straight lines stay straight */
  const W=img.width,H=img.height;
  const hom=(()=>{const [p0,p1,p2,p3]=q;
    const dx1=p1.x-p2.x,dx2=p3.x-p2.x,dy1=p1.y-p2.y,dy2=p3.y-p2.y,sx=p0.x-p1.x+p2.x-p3.x,sy=p0.y-p1.y+p2.y-p3.y,den=dx1*dy2-dx2*dy1;
    const g=(sx*dy2-dx2*sy)/den,h=(dx1*sy-sx*dy1)/den;
    return[p1.x-p0.x+g*p1.x,p3.x-p0.x+h*p3.x,p0.x,p1.y-p0.y+g*p1.y,p3.y-p0.y+h*p3.y,p0.y,g,h]})();
  const map=(u,v)=>{const [a,b,c,d,e,f,g,h]=hom,w=g*u+h*v+1;return{x:(a*u+b*v+c)/w,y:(d*u+e*v+f)/w}};
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u0=i/n,u1=(i+1)/n,v0=j/n,v1=(j+1)/n;
    const d00=map(u0,v0),d10=map(u1,v0),d11=map(u1,v1),d01=map(u0,v1);
    const s00={x:u0*W,y:v0*H},s10={x:u1*W,y:v0*H},s11={x:u1*W,y:v1*H},s01={x:u0*W,y:v1*H};
    drawTri(ctx,img,[s00,s10,s11],[d00,d10,d11]);
    drawTri(ctx,img,[s00,s11,s01],[d00,d11,d01]);
  }
}
function solidTex(col){
  if(!GL._solids)GL._solids={};
  if(GL._solids[col])return GL._solids[col];
  const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');
  x.fillStyle=col;x.fillRect(0,0,4,4);c._keep=1;GL._solids[col]=c;return c;
}
/* the device's front is painted into one reused canvas (a new one every frame churns memory on phones) */
const OFF3D={cv:null};
function sharedOff(w,h){
  w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));
  if(!OFF3D.cv)OFF3D.cv=document.createElement('canvas');
  const cv3=OFF3D.cv,x=cv3.getContext('2d');
  if(cv3.width!==w||cv3.height!==h){cv3.width=w;cv3.height=h}else{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h)}
  return cv3;
}
function drawDevice3D(c,W,H,K,t,sl,d,g,f,cx,cy,staggerAlpha){
  const pad=8,q=Math.max(1,Math.min(3,f*K,4096/(g.W+pad*2),4096/(g.H+pad*2)));
  const ow=g.W+pad*2,oh=g.H+pad*2,off=sharedOff(ow*q,oh*q);
  const oc=off.getContext('2d');oc.imageSmoothingQuality='high';oc.scale(q,q);oc.translate(ow/2,oh/2);
  const oldNo=S.noShadow;S.noShadow=1;S._3d=1;
  drawDevice(oc,d,sl,1,q,t);
  if(S.customFrame&&S.customFrame.img){
    const fi=S.customFrame.img,fs=S.customFrame.scale/100,fw=g.W*fs,fh=fi.height*fw/fi.width,by=-g.H/2+g.pt+g.bh/2;
    oc.drawImage(fi,-fw/2,by-fh/2,fw,fh);
  }
  S.noShadow=oldNo;S._3d=0;
  const Ld=landOf(sl),pw=(Ld?g.H:g.W)*f,ph=(Ld?g.W:g.H)*f;
  const P=Math.max(pw,ph)*(6-5*S.d3.depth/100);
  const R=rot3(sl,Ld);
  const {M,front}=buildDeviceMesh(d,sl,g,off,q);
  const proj=([x,y,z])=>{const p=R(x*f,y*f,z*f),zz=Math.max(-P*.9,p[2]),k=P/(P+zz);return{x:cx+p[0]*k,y:cy+p[1]*k,z:zz}};
  const fp=front.map(proj);
  if(S.shadow>0){
    const sx=fp.reduce((a,p)=>a+p.x,0)/fp.length,sy=fp.reduce((a,p)=>a+p.y,0)/fp.length+ph*.52;
    c.save();c.globalAlpha=(staggerAlpha==null?1:staggerAlpha)*(S.shadow/100)*.32;
    const sg=c.createRadialGradient(sx,sy,0,sx,sy,Math.max(pw,ph)*.6);
    sg.addColorStop(0,'rgba(0,0,0,.55)');sg.addColorStop(1,'transparent');
    c.fillStyle=sg;c.beginPath();c.ellipse(sx,sy,Math.max(pw,ph)*.6,Math.max(pw,ph)*.16,0,0,7);c.fill();c.restore();
  }
  if(GL.gl&&GL.ready)drawMeshGL(M,R,f,cx,cy,P,K,staggerAlpha);
  else{
    const hw=g.W/2,hh=g.H/2,cs=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([x,y])=>proj([x,y,0]));
    c.save();if(staggerAlpha!=null)c.globalAlpha=staggerAlpha;drawTextured(c,off,cs,10);c.restore();
  }
  const xs=fp.map(p=>p.x),ys=fp.map(p=>p.y);
  return{cx:(Math.min(...xs)+Math.max(...xs))/2,cy:(Math.min(...ys)+Math.max(...ys))/2,
    w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys),z:fp.reduce((a,p)=>a+p.z,0)/fp.length};
}
function drawScene(c,W,H,K,t){
  c.save();c.scale(K,K);c.clearRect(0,0,W,H);
  const m=S.vid,p=Math.max(0,Math.min(1,m.progress||0));
  const px=m.active&&m.parallax?Math.sin(p*Math.PI*2)*W*.04:0;
  const hasBg=drawBackdrop(c,W,H);
  if(!S.tr&&!hasBg){
    const g=c.createLinearGradient(px,0,W+px,H);g.addColorStop(0,S.a);g.addColorStop(1,S.b);c.fillStyle=g;c.fillRect(-Math.abs(px),0,W+Math.abs(px)*2,H);
    const rg=c.createRadialGradient(W*.3+px,H*.2,0,W*.3+px,H*.2,Math.max(W,H)*.8);rg.addColorStop(0,'rgba(255,255,255,.26)');rg.addColorStop(1,'transparent');c.fillStyle=rg;c.fillRect(0,0,W,H);
    const v2=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.4,W/2,H/2,Math.max(W,H)*.8);v2.addColorStop(0,'transparent');v2.addColorStop(1,'rgba(0,0,0,.26)');c.fillStyle=v2;c.fillRect(0,0,W,H);
  }
  const mv=motionOf(p,W,H);
  const STA=storeArea(W,H);
  S.boxes=[];
  c.save();
  if(mv){c.translate(W/2+mv.x,H/2+mv.y);c.rotate(mv.rot*Math.PI/180);c.scale(mv.sc,mv.sc);c.translate(-W/2,-H/2)}
  if(S.d3.on){
    const glOK=ensureGL(c.canvas.width,c.canvas.height);
    const list=S.slots.map((sl,i)=>{
      if(sl.hidden)return null;
      const d=DEV.find(z=>z.id===sl.dev)||DEV[0],g=geo(d);
      const Ld=landOf(sl),bw=Ld?g.H:g.W,bh=Ld?g.W:g.H,P=Math.max(W,H);
      const z=[[-bw/2,-bh/2],[bw/2,-bh/2],[bw/2,bh/2],[-bw/2,bh/2]]
        .reduce((a,[u,v])=>a+project3(u,v,0,0,P,sl).z,0)/4;
      return{i,z};
    }).filter(Boolean);
    list.sort((a,b)=>a.z-b.z);
    list.forEach(o=>{
      const i=o.i,sl=S.slots[i],d=DEV.find(z=>z.id===sl.dev)||DEV[0],g=geo(d);
      const Ld=landOf(sl),bw=Ld?g.H:g.W,bh=Ld?g.W:g.H;
      const f=Math.min(STA.w*STA.fill/bw,STA.h*STA.fill/bh)*sl.s;
      const cx=STA.cx+sl.x*STA.w,cy=STA.cy+sl.y*STA.h;
      const al=m.active&&m.stagger?Math.max(0,Math.min(1,(p-i*.07)/.28)):null;
      const box=drawDevice3D(c,W,H,K,t,sl,d,g,f,cx,cy,al);
      S.boxes[i]={cx:box.cx,cy:box.cy,w:box.w,h:box.h,a:0,land:Ld};
    });
    if(glOK){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(GL.c,0,0);c.restore()}
  }else{
  S.slots.forEach((sl,i)=>{
    if(sl.hidden){S.boxes[i]=null;return}
    const d=DEV.find(z=>z.id===sl.dev)||DEV[0], g=geo(d);
    const Ld=landOf(sl),bw=Ld?g.H:g.W, bh=Ld?g.W:g.H;
    const f=Math.min(STA.w*STA.fill/bw,STA.h*STA.fill/bh)*sl.s;
    const cx=STA.cx+sl.x*STA.w, cy=STA.cy+sl.y*STA.h, rot=sl.r*Math.PI/180;
    /* the selection box is already sized for the turned device, so its angle is just the device's own tilt */
    const a=rot;
    c.save();c.translate(cx,cy);c.rotate(rot);
    if(Ld)c.rotate(-Math.PI/2);
    if(m.active&&m.stagger){const sp=Math.max(0,Math.min(1,(p-i*.07)/.28));c.globalAlpha=sp;c.translate(0,(1-sp)*bh*.12)}
    c.scale(f,f);
    drawDevice(c,d,sl,f,K,t);
    if(S.customFrame&&S.customFrame.img){
      const fi=S.customFrame.img,fs=S.customFrame.scale/100;
      const fw=g.W*fs,fh=fi.height*fw/fi.width,by=-g.H/2+g.pt+g.bh/2;
      c.drawImage(fi,-fw/2,by-fh/2,fw,fh);
    }
    c.restore();
    if(S.bgMedia.reflect>0){
      c.save();c.translate(cx,cy);c.rotate(rot);if(Ld)c.rotate(-Math.PI/2);
      c.translate(0,(bh*f)/2+8);c.scale(f,-f);c.globalAlpha=S.bgMedia.reflect/100*.42;
      drawDevice(c,d,sl,f,K,t);c.restore();
    }
    S.boxes[i]={cx,cy,w:bw*f,h:bh*f,a,f,land:Ld};
  });
  }
  if(S.bgMedia.reflect>0&&!S.tr){
    const gf=c.createLinearGradient(0,H*.6,0,H);gf.addColorStop(0,'transparent');gf.addColorStop(1,S.a);
    c.fillStyle=gf;c.fillRect(0,H*.6,W,H*.4);
  }
  drawFx(c,W,H,t);drawStoreText(c,W,H);drawNotes(c,W,H);drawStickers(c,W,H,K);
  c.restore();
  if(m.active&&m.text){
    const al=m.loop?1:Math.max(0,Math.min(1,p/.1,(1-p)/.1));
    const y=m.textPos===0?H*.12:H*.88,fs=W*m.textSize/100;
    let title=m.title,dy=0;
    if(m.textAnim===1)dy=(1-Math.min(1,p/.15))*fs*.9;
    if(m.textAnim===2)title=m.title.slice(0,Math.floor(m.title.length*Math.min(1,p/.55)));
    c.save();c.globalAlpha=al;c.textAlign='center';c.textBaseline='middle';
    c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=fs*.5;
    c.fillStyle='#fff';c.font='700 '+fs+'px '+S.brand.font+',sans-serif';c.fillText(title,W/2,y+dy);
    c.shadowBlur=0;c.fillStyle='rgba(255,255,255,.78)';c.font='500 '+(fs*.42)+'px Inter,sans-serif';c.fillText(m.sub,W/2,y+fs*.85+dy);
    c.restore();
  }
  if(m.active&&S.captions.length){
    const tt=m.playhead*m.dur,cap=S.captions.find(c=>tt>=c.start&&tt<=c.end);
    if(cap){const fs=W*.026;c.save();c.textAlign='center';c.textBaseline='middle';
      const tw=Math.min(W*.9,c.fillText?c.measureText(cap.text).width+W*.04:W*.6);
      c.fillStyle='rgba(0,0,0,.62)';c.beginPath();c.roundRect(W/2-tw/2,H*.9-fs,tw,fs*2,fs*.4);c.fill();
      c.font='600 '+fs+'px Inter,sans-serif';c.fillStyle='#fff';c.fillText(cap.text,W/2,H*.9);c.restore();
    }
  }
  if(m.active&&m.mark){
    c.save();c.globalAlpha=.65;c.textAlign='right';c.textBaseline='bottom';
    c.fillStyle='#fff';c.font='600 '+(W*.017)+'px Inter,sans-serif';c.fillText(m.markText,W*.96,H*.96);c.restore();
  }
  c.restore();
}

function drawOverlay(){
  const W=cv.width,H=cv.height;ox.clearRect(0,0,W,H);drawStickerSel(ox,W,H);drawNoteSel(ox,W,H);
  const b=S.boxes[S.sel];if(!b)return;
  ox.save();ox.translate(b.cx,b.cy);ox.rotate(b.a);
  ox.strokeStyle='#FF5C35';ox.lineWidth=Math.max(1.5,W*.0012);ox.setLineDash([W*.012,W*.009]);
  const pad=W*.012;ox.strokeRect(-b.w/2-pad,-b.h/2-pad,b.w+pad*2,b.h+pad*2);
  ox.setLineDash([]);
  const hs=W*.011;ox.fillStyle='#FF5C35';ox.strokeStyle='#fff';ox.lineWidth=Math.max(1,W*.0008);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{ox.beginPath();ox.rect(sx*(b.w/2+pad)-hs/2,sy*(b.h/2+pad)-hs/2,hs,hs);ox.fill();ox.stroke()});
  ox.restore();
  const label='DEVICE '+(S.sel+1);
  ox.font='600 '+Math.round(W*.013)+'px Inter,sans-serif';
  const tw=ox.measureText(label).width+W*.02;
  ox.fillStyle='#FF5C35';ox.beginPath();ox.roundRect(b.cx-tw/2,b.cy-b.h/2-Math.min(b.h*.5,W*.06)-W*.03,tw,W*.026,W*.008);ox.fill();
  ox.fillStyle='#fff';ox.textAlign='center';ox.textBaseline='middle';ox.fillText(label,b.cy-b.cy+b.cx,b.cy-b.h/2-Math.min(b.h*.5,W*.06)-W*.03+W*.013);
}
