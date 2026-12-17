/* ស៊ុម Suum · js/store.js — Store screenshots: headlines, store sets, languages, ZIP export.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   STORE SCREENSHOTS — a headline above the device, exported at every store size at once
   ========================================================================== */
function storeArea(W,H){
  const st=S.store,tx=storeTxt();
  if(!st.on||!tx.title.trim())return{h:H,cy:H/2,w:W,cx:W/2,band:0,fill:.78};
  /* wide canvases: headline beside the device instead of above it */
  if(W/H>=1.25)return{h:H,cy:H/2,w:W*.5,cx:st.pos===0?W*.74:W*.26,band:0,side:true,fill:.9};
  const band=Math.min(H*.34,Math.max(H*.2,tx.sub.trim()?H*.3:H*.24)),h=H-band;
  return{h,cy:st.pos===0?band+h/2:h/2,w:W,cx:W/2,band,fill:.92};
}
function wrapText(c,text,maxW){
  const words=text.split(/\s+/).filter(Boolean),lines=[];let cur='';
  words.forEach(w=>{const t=cur?cur+' '+w:w;if(c.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t});
  if(cur)lines.push(cur);return lines;
}
function drawStoreText(c,W,H){
  const st=S.store,A=storeArea(W,H),T=storeTxt();if(!A.band&&!A.side)return;
  const dark=(()=>{try{return(lum(S.a)+lum(S.b))/2<.55}catch(_){return true}})()||S.tr;
  const col=dark?'#ffffff':'#17181c';
  let fs=A.side?Math.min(H*.115,W*.05):Math.min(W*.072,A.band*.3);
  c.save();c.direction=T.rtl?'rtl':'ltr';c.textAlign=A.side?(T.rtl?'right':'left'):'center';c.textBaseline='top';
  const fam=S.brand.font+',"Noto Sans Khmer",sans-serif';
  let lines;
  const maxW=A.side?W*.4:W*.84,maxLines=A.side?3:2;
  for(let k=0;k<10;k++){c.font='700 '+fs+'px '+fam;lines=wrapText(c,T.title,maxW);if(lines.length<=maxLines)break;fs*=.9}
  const subFs=fs*.5,hasSub=!!T.sub.trim();
  c.font='500 '+subFs+'px '+fam;const subLines=hasSub?wrapText(c,T.sub,A.side?W*.4:W*.8).slice(0,A.side?3:2):[];
  const th=lines.length*fs*1.14+(subLines.length?fs*.28+subLines.length*subFs*1.3:0);
  const tx=A.side?(st.pos===0?W*.07:W*.55)+(T.rtl?W*.4:0):W/2;
  let y=A.side?(H-th)/2:(st.pos===0?0:H-A.band)+(A.band-th)/2;
  if(!S.tr){c.shadowColor=dark?'rgba(0,0,0,.25)':'rgba(255,255,255,.25)';c.shadowBlur=fs*.2}
  c.fillStyle=col;c.font='700 '+fs+'px '+fam;
  lines.forEach(l=>{c.fillText(l,tx,y);y+=fs*1.14});
  if(subLines.length){y+=fs*.28;c.globalAlpha=.72;c.font='500 '+subFs+'px '+fam;subLines.forEach(l=>{c.fillText(l,tx,y);y+=subFs*1.3})}
  c.restore();
}
const storeCopy=()=>({...S.store,_force:undefined,sizes:[...S.store.sizes],slides:(S.store.slides||[]).map(s=>({...s,tr:{...(s.tr||{})}})),langs:(S.store.langs||[]).map(l=>({...l}))});
/* Store languages: the base headline plus any number of translations. Each translation has its own headline,
   subtitle and slide headlines; an empty field falls back to the base language. The ZIP gets one folder per language. */
const STORE_LANGS=[['en','English'],['km','ខ្មែរ · Khmer'],['fr','Français'],['de','Deutsch'],['es','Español'],['it','Italiano'],['pt-BR','Português (Brasil)'],
 ['ja','日本語'],['ko','한국어'],['zh-Hans','简体中文'],['zh-Hant','繁體中文'],['th','ไทย'],['vi','Tiếng Việt'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],
 ['hi','हिन्दी'],['ar','العربية'],['he','עברית'],['ru','Русский'],['tr','Türkçe'],['nl','Nederlands'],['pl','Polski'],['sv','Svenska']];
const RTL_LANGS=['ar','he'];
const langName=code=>(STORE_LANGS.find(l=>l[0]===code)||[code,code])[1];
const storeLang=()=>{const st=S.store;return st.lang?(st.langs||[]).find(l=>l.code===st.lang)||null:null};
/* the words drawn right now: an export override, the language being edited, or the base */
function storeTxt(){
  const st=S.store;if(st._force)return st._force;
  const L=storeLang();
  if(!L)return{title:st.title,sub:st.sub,rtl:RTL_LANGS.includes(st.base||'en')};
  return{title:L.title.trim()?L.title:st.title,sub:L.sub.trim()?L.sub:st.sub,rtl:RTL_LANGS.includes(L.code)};
}
/* every line of one language, for the bulk box: headline, subtitle, then one line per slide */
function langLines(code){
  const st=S.store,slides=st.slides||[];
  if(!code)return[st.title,st.sub,...slides.map(s=>s.title)];
  const L=(st.langs||[]).find(l=>l.code===code);if(!L)return[];
  return[L.title,L.sub,...slides.map(s=>(s.tr||{})[code]||'')];
}
function setLangLines(code,lines){
  const st=S.store,slides=st.slides||[];
  if(!code){st.title=lines[0]||st.title;st.sub=lines[1]||'';slides.forEach((s,i)=>{if(lines[i+2]!=null&&lines[i+2].trim())s.title=lines[i+2]})}
  else{const L=st.langs.find(l=>l.code===code);if(!L)return;L.title=lines[0]||'';L.sub=lines[1]||'';slides.forEach((s,i)=>{s.tr={...(s.tr||{}),[code]:lines[i+2]||''}})}
}
function renderLangs(){
  const box=$('#storeLangs');if(!box)return;const st=S.store;box.innerHTML='';
  const chip=(code,label,removable)=>{
    const w=document.createElement('div');w.className='lang-chip';
    const b=document.createElement('button');b.type='button';b.className='tiny-btn';b.dataset.notr='';b.textContent=label;
    b.setAttribute('aria-pressed',(st.lang||'')===code?'true':'false');b.title='Edit the '+label+' headlines';
    b.onclick=()=>{st.lang=code;if(code){const L=storeLang();const i=st.slides.findIndex(s=>S.slots.some(x=>!x.hidden&&x.img===s.img));if(L&&i>=0){L.title=(st.slides[i].tr||{})[code]||''}}sync();say('Editing '+label+(code?' — empty fields show the base text':''))};
    w.append(b);
    if(removable){const x=document.createElement('button');x.type='button';x.className='tiny-btn';x.textContent='×';x.setAttribute('aria-label','Remove '+label);
      x.onclick=()=>{st.langs=st.langs.filter(l=>l.code!==code);(st.slides||[]).forEach(sl=>{if(sl.tr)delete sl.tr[code]});if(st.lang===code)st.lang='';sync();commit();say(label+' removed')};w.append(x)}
    box.append(w);
  };
  chip('',langName(st.base||'en')+' · base',false);
  (st.langs||[]).forEach(l=>chip(l.code,langName(l.code),true));
  const sel=$('#storeLangAdd');sel.innerHTML='<option value="">+ Add a language…</option>';
  STORE_LANGS.forEach(([c,n])=>{if(c!==(st.base||'en')&&!(st.langs||[]).some(l=>l.code===c)){const o=document.createElement('option');o.value=c;o.textContent=n;o.dataset.notr='';sel.append(o)}});
  const bs=$('#storeBase');if(bs.options.length!==STORE_LANGS.length){bs.innerHTML='';STORE_LANGS.forEach(([c,n])=>{const o=document.createElement('option');o.value=c;o.textContent=n;o.dataset.notr='';bs.append(o)})}
  bs.value=st.base||'en';
  const bulk=$('#storeBulk');if(document.activeElement!==bulk)bulk.value=langLines(st.lang||'').join('\n');
  $('#storeBulkLbl').textContent='All '+langName(st.lang||st.base||'en')+' headlines, one per line';
}
$('#storeLangAdd').onchange=e=>{
  const c=e.target.value;if(!c)return;const st=S.store;st.langs=st.langs||[];
  st.langs.push({code:c,title:'',sub:''});st.lang=c;sync();commit();
  say(langName(c)+' added — type its headlines; empty ones use the base text');
};
$('#storeBase').onchange=e=>{const st=S.store,c=e.target.value;st.langs=(st.langs||[]).filter(l=>l.code!==c);(st.slides||[]).forEach(sl=>{if(sl.tr)delete sl.tr[c]});st.base=c;if(st.lang===c)st.lang='';sync();commit();say('Base language: '+langName(c))};
$('#storeBulkApply').onclick=()=>{setLangLines(S.store.lang||'',$('#storeBulk').value.split('\n'));sync();commit();say('Headlines updated')};
$('#storeBulkCopy').onclick=async()=>{const t=langLines('').join('\n');try{await navigator.clipboard.writeText(t);say('Base headlines copied — paste them to your translator')}catch(_){$('#storeBulk').value=t;say('Copy the text from the box')}};


const slug=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'slide';
async function storeZip(){
  const st=S.store,picks=st.sizes.filter(i=>SIZES[i]);
  if(!picks.length)return say('Pick at least one size');
  const slides=(st.slides||[]).map((sl,k)=>({...sl,k})).filter(sl=>S.images[sl.img]);
  const jobs=slides.length?slides:[null],langs=[{code:'',L:null},...(st.langs||[]).map(L=>({code:L.code,L}))],multi=langs.length>1;
  if(!slides.length&&!st.title.trim())say('Tip: add a headline to make these store-ready');
  const btn=$('#storeZip');btn.disabled=true;
  const keep={target:S.target,on:st.on,imgs:S.slots.map(x=>x.img)},files=[];
  const ext={png:'png',jpg:'jpg',webp:'webp'}[S.fmt],total=picks.length*jobs.length*langs.length;let n=0;
  const pick=(a,b)=>a&&a.trim()?a:b;
  try{
    st.on=1;
    for(const lg of langs){
      const code=lg.code||st.base||'en',rtl=RTL_LANGS.includes(code),root=multi?'suum-store/'+code+'/':'suum-store/';
      for(const pk of picks){
        const z=SIZES[pk],dir=slug(z[0])+'-'+z[1]+'x'+z[2];S.target=[z[1],z[2]];
        for(let j=0;j<jobs.length;j++){
          const job=jobs[j];say('Rendering '+(++n)+'/'+total+' · '+z[0]+(multi?' · '+langName(code):''));
          const baseT=job?job.title:st.title,baseS=job?(job.sub||''):st.sub;
          st._force=lg.L?{title:pick(job?(job.tr||{})[lg.code]:lg.L.title,baseT),sub:pick(lg.L.sub,baseS),rtl}:{title:baseT,sub:baseS,rtl};
          if(job)S.slots.forEach(x=>{if(!x.hidden)x.img=job.img});
          const bl=await blobOf();if(!bl)continue;
          const name=job?root+dir+'/'+String(j+1).padStart(2,'0')+'-'+slug(job.title)+'.'+ext:(multi?root:'')+'suum-'+dir+'.'+ext;
          files.push({name,data:new Uint8Array(await bl.arrayBuffer())});
        }
      }
    }
  }finally{delete st._force;S.target=keep.target;st.on=keep.on;S.slots.forEach((x,k)=>{x.img=keep.imgs[k]});btn.disabled=false;sync()}
  if(!files.length)return say('Nothing rendered — try a smaller size');
  const zip=makeZIP(files),a=document.createElement('a');a.href=URL.createObjectURL(zip);a.download='suum-store-screenshots.zip';a.click();
  say('Exported '+files.length+' image'+(files.length>1?'s':'')+(multi?' in '+langs.length+' languages':'')+' as a ZIP');
}
function renderSlides(){
  const box=$('#slideList');if(!box)return;
  /* never rebuild the list under the cursor: that would drop the focus and the typing */
  const slides=S.store.slides||[],langKey=S.store.lang||'';
  if(box.contains(document.activeElement)&&box.children.length===slides.length&&box.dataset.lang===langKey){$('#slideCount').textContent=slides.length;return}
  box.innerHTML='';box.dataset.lang=langKey;
  (S.store.slides||[]).forEach((sl,i)=>{
    const im=S.images[sl.img],row=document.createElement('div');row.className='slide-row';
    row.innerHTML='<img alt="" src="'+(im?im.url:'')+'"><input class="vinput" aria-label="Slide '+(i+1)+' headline" placeholder="Headline"><button class="tiny-btn" type="button" aria-label="Remove slide">✕</button>';
    const inp=row.querySelector('input'),L=storeLang();
    if(L){inp.value=(sl.tr||{})[L.code]||'';inp.placeholder=sl.title;inp.lang=L.code;inp.dir=RTL_LANGS.includes(L.code)?'rtl':'ltr'}else inp.value=sl.title;
    inp.oninput=()=>{if(L){sl.tr={...(sl.tr||{}),[L.code]:inp.value};L.title=inp.value}else{sl.title=inp.value;S.store.title=inp.value}render()};inp.onchange=commit;
    inp.onfocus=()=>{S.slots.forEach(x=>{if(!x.hidden)x.img=sl.img});S.store.title=sl.title;S.store.sub=sl.sub||'';if(L)L.title=(sl.tr||{})[L.code]||'';sync()};
    row.querySelector('button').onclick=()=>{S.store.slides.splice(i,1);sync();commit()};
    box.append(row);
  });
  $('#slideCount').textContent=(S.store.slides||[]).length;
}
$('#slidesFromShots').onclick=()=>{
  if(!S.images.length)return say('Add screenshots first');
  S.store.slides=S.images.map((im,i)=>({img:i,title:i===0?S.store.title:'Headline '+(i+1),sub:''}));
  (S.store.langs||[]).forEach(l=>{if(l.title)S.store.slides[0].tr={[l.code]:l.title}});
  sync();commit();say(S.images.length+' slides ready — edit each headline');
};
$('#slidesClear').onclick=()=>{S.store.slides=[];sync();commit()};
(function(){
  const box=$('#storeSizes');box.innerHTML='';
  SIZES.forEach((z,i)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.i=i;
    b.innerHTML='<span class="swdot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg></span>'+z[0]+' <span class="kbd" data-notr>'+z[1]+'×'+z[2]+'</span>';
    b.onclick=()=>{const k=S.store.sizes.indexOf(i);k>=0?S.store.sizes.splice(k,1):S.store.sizes.push(i);sync();commit()};box.append(b)});
})();
$('#storeOn').onclick=()=>{S.store.on=S.store.on?0:1;sync();commit()};
$('#storeTitle').oninput=e=>{const L=storeLang();if(L)L.title=e.target.value;else S.store.title=e.target.value;render()};$('#storeTitle').onchange=commit;
$('#storeSub').oninput=e=>{const L=storeLang();if(L)L.sub=e.target.value;else S.store.sub=e.target.value;render()};$('#storeSub').onchange=commit;
seg($('#storePos'),['Headline top / left','Headline bottom / right'],i=>{S.store.pos=i;sync();commit()});
$('#storeZip').onclick=storeZip;
function storeSync(){
  const st=S.store;
  $('#storeOn').setAttribute('aria-pressed',st.on?'true':'false');
  if(st.lang&&!storeLang())st.lang='';
  const L=storeLang(),ti=$('#storeTitle'),su=$('#storeSub'),dir=L&&RTL_LANGS.includes(L.code)?'rtl':'ltr';
  if(ti!==document.activeElement)ti.value=L?L.title:st.title;
  if(su!==document.activeElement)su.value=L?L.sub:st.sub;
  ti.placeholder=L?st.title||'Headline':'Headline';su.placeholder=L?st.sub||'Subtitle (optional)':'Subtitle (optional)';
  ti.dir=su.dir=dir;ti.lang=su.lang=L?L.code:(st.base||'en');
  ti.setAttribute('aria-label','Store headline · '+langName(L?L.code:(st.base||'en')));
  renderLangs();
  $$('#storePos button').forEach((b,i)=>b.setAttribute('aria-pressed',i===st.pos?'true':'false'));
  $$('#storeSizes .chip').forEach(b=>b.setAttribute('aria-pressed',st.sizes.includes(+b.dataset.i)?'true':'false'));
  renderSlides();
  $('#storeZip').textContent='Export '+st.sizes.length+' size'+(st.sizes.length===1?'':'s')+' (ZIP)';
}
