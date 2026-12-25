/* ស៊ុម Suum · js/state.js — Scene state (S), layout presets, export sizes.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   STATE
   ========================================================================== */
/* the phone layout (bottom tabs) is used on narrow screens and on phones held sideways; keep in step with css/app.css */
const PHONE_MQ='(max-width:860px),(orientation:landscape) and (max-height:500px) and (max-width:1000px)';
const SIDEWAYS_MQ='(orientation:landscape) and (max-height:500px) and (max-width:1000px)';
/* landscape: TURN.auto turns a device when its screen gets wider than tall; TURN.note is a pending message for the next pop-up */
const TURN={auto:true,note:null};
try{TURN.auto=localStorage.getItem('fk-autoturn')!=='0'}catch(_){}
const slot=(dev='i16p')=>({dev,finish:0,custom:null,crop:null,sbar:0,rsx:1,lot:null,clip:null,img:null,x:0,y:0,s:1,r:0,live:'clock',ix:0,iy:0,iscale:1,hidden:0,ry:0,rx:0,rz:0});
function preset(n){
  const sets={
    1:[slot('i16p')],
    2:[{...slot('i16p'),x:-.26,y:0,s:.68,r:-4},{...slot('s24u'),x:.26,y:0,s:.68,r:4}],
    3:[{...slot('i16p'),x:-.32,y:.02,s:.55,r:-6},{...slot('i16p'),x:0,y:-.02,s:.58,r:0},{...slot('s24u'),x:.32,y:.02,s:.55,r:6}],
    4:[{...slot('i16p'),x:-.27,y:-.23,s:.44,r:-5},{...slot('s24u'),x:.27,y:-.23,s:.44,r:5},{...slot('p9p'),x:-.27,y:.23,s:.44,r:-4},{...slot('ip11'),x:.27,y:.23,s:.44,r:4}]
  };
  return sets[n];
}
const S={
  slots:preset(1), n:1, sel:0, ratio:1, fit:0, dark:0, shadow:40,
  a:BGS[0][0], b:BGS[0][1], bg:0, tr:0, fmt:'png', k:2,
  liveOn:true, images:[], armed:null, boxes:[],
  store:{on:0,title:'Your idea, framed.',sub:'',pos:0,sizes:[0,3,4],slides:[],langs:[],lang:'',base:'en'},
  fx:{type:0,amount:60}, lotties:[], clips:[], board:{shots:[]},
  notes:[], noteSel:-1, stickers:[], stkSel:-1, imgTool:null, toolColor:'#FF5C35',
  d3:{on:0,depth:0,mode:'yaw'},
  bgMedia:{type:'none',url:'',blur:0,tilt:0,reflect:0}, customFrame:null,
  brand:{font:'Space Grotesk',logo:'Suum',colors:['#FF5C35','#1B1D22','#EDE4D9']},
  scenes:[], queue:[], keys:[], captions:[], voiceover:null,
  vid:{res:0,orient:0,dur:5,fps:30,motion:'none',ease:1,intensity:35,
       stagger:0,parallax:0,loop:0,text:0,title:'Your idea, framed.',sub:'Made with Suum',
       textPos:1,textSize:4,textAnim:0,mark:0,markText:'Suum',codec:0,bitrate:1,
       active:0,progress:0,playhead:0,playing:0,t0:0,audio:null,audioVol:70}
};
const MOTIONS=[['none','None','<circle cx="12" cy="12" r="6"/>'],
 ['zoomIn','Zoom in','<circle cx="12" cy="12" r="4"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3"/>'],
 ['zoomOut','Zoom out','<circle cx="12" cy="12" r="8"/><path d="M9 12h6"/>'],
 ['pan','Pan','<path d="M3 12h18m-5-5 5 5-5 5"/>'],
 ['orbit','Orbit','<path d="M4 12a8 8 0 1 1 16 0 8 8 0 0 1-16 0Z"/><path d="m14 8 3 4-3 4"/>'],
 ['pulse','Pulse','<path d="M2 12h4l3-7 4 14 3-7h6"/>']];
const BITRATE=[4000000,10000000,20000000,40000000];
const VRES=[[1920,1080],[3840,2160]], VFPS=[30,60], VDUR=[3,5,10];

const cv=$('#c'), cx=cv.getContext('2d'), ov=$('#ov'), ox=ov.getContext('2d');
const SIZES=[
 ['App Store · iPhone 6.9″',1320,2868],['App Store · iPhone 6.5″',1284,2778],['App Store · iPad 13″',2064,2752],
 ['Google Play · phone',1080,1920],['Product Hunt gallery',1270,760],['X / Twitter post',1600,900],
 ['Instagram post 4:5',1080,1350],['Instagram story 9:16',1080,1920],['LinkedIn post',1200,627],['Open Graph / link preview',1200,630],['YouTube thumbnail',1280,720]];
const dim=()=>{const[,w,h]=S.target?[0,S.target[0],S.target[1]]:RAT[S.ratio],m=1600,q=Math.max(w,h);return[Math.round(m*w/q),Math.round(m*h/q)]};
