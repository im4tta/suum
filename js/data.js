/* ស៊ុម Suum · js/data.js — Device and finish data: real dimensions, cameras and colours.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   DATA — real devices, real finishes
   ========================================================================== */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const press=(el,on)=>el.setAttribute('aria-pressed',on?'true':'false');

const DEV=[
 /* Phones */
 {id:'i16p', g:'Phones', n:'iPhone 16 Pro',        w:402,h:874,b:11,rb:58,rs:48,cam:'island',rot:1,k:'phone'},
 {id:'i16pm',g:'Phones', n:'iPhone 16 Pro Max',    w:440,h:956,b:12,rb:62,rs:52,cam:'island',rot:1,k:'phone'},
 {id:'i15',  g:'Phones', n:'iPhone 15',            w:393,h:852,b:11,rb:56,rs:46,cam:'island',rot:1,k:'phone'},
 {id:'se',   g:'Phones', n:'iPhone SE (3rd gen)',  w:375,h:667,b:12,rb:28,rs:12,cam:'home',k:'phone'},
 {id:'s24u', g:'Phones', n:'Galaxy S24 Ultra',     w:412,h:915,b:8, rb:17,rs:14,cam:'punch',rot:1,k:'phone',flat:1},
 {id:'s24',  g:'Phones', n:'Galaxy S24',           w:360,h:800,b:8, rb:24,rs:18,cam:'punch',rot:1,k:'phone',flat:1},
 {id:'p9p',  g:'Phones', n:'Pixel 9 Pro',          w:412,h:915,b:9, rb:36,rs:28,cam:'punch',rot:1,k:'phone'},
 {id:'op12', g:'Phones', n:'OnePlus 12',           w:393,h:852,b:9, rb:30,rs:24,cam:'punch',rot:1,k:'phone'},
 {id:'x14u', g:'Phones', n:'Xiaomi 14 Ultra',      w:412,h:915,b:10,rb:32,rs:24,cam:'punch',rot:1,k:'phone'},
 /* Foldables */
 {id:'zf6o', g:'Foldables', n:'Galaxy Z Fold6 · open',   w:718,h:792,b:10,rb:26,rs:18,cam:'punch',fold:1,rot:1,k:'phone'},
 {id:'zf6c', g:'Foldables', n:'Galaxy Z Fold6 · closed', w:344,h:792,b:9, rb:22,rs:16,cam:'punch',rot:1,k:'phone'},
 {id:'zfl6', g:'Foldables', n:'Galaxy Z Flip6',          w:380,h:748,b:10,rb:28,rs:20,cam:'punch',fold:1,rot:1,k:'phone'},
 /* Tablets */
 {id:'ip13', g:'Tablets', n:'iPad Pro 13″ (M4)', w:1032,h:1376,b:26,rb:52,rs:28,cam:'dot',rot:1,k:'tab'},
 {id:'ip11', g:'Tablets', n:'iPad Air 11″',      w:834,h:1194,b:24,rb:46,rs:26,cam:'dot',rot:1,k:'tab'},
 {id:'tab9', g:'Tablets', n:'Galaxy Tab S9 Ultra',w:912,h:1480,b:22,rb:36,rs:22,cam:'punch',rot:1,k:'tab'},
 /* Computers */
 {id:'mbp14',g:'Computers',n:'MacBook Pro 14″', w:1512,h:982,b:20,rb:26,rs:8,cam:'notch',extra:26,k:'laptop'},
 {id:'mbp16',g:'Computers',n:'MacBook Pro 16″', w:1728,h:1117,b:22,rb:28,rs:8,cam:'notch',extra:28,k:'laptop'},
 {id:'mba13',g:'Computers',n:'MacBook Air 13″', w:1440,h:900,b:18,rb:22,rs:8,cam:'dot',extra:22,k:'laptop'},
 {id:'imac', g:'Computers',n:'iMac 24″',         w:1440,h:900,b:12,rb:20,chin:96,cam:'dot',extra:76,k:'monitor'},
 {id:'sd',   g:'Computers',n:'Studio Display',   w:1440,h:900,b:10,rb:16,chin:32,cam:'dot',extra:74,k:'monitor'},
 {id:'uw',   g:'Computers',n:'UltraSharp 27″',   w:2560,h:1440,b:12,rb:14,cam:'dot',extra:88,k:'monitor'},
 /* Wearables */
 {id:'wu2', g:'Wearables', n:'Apple Watch Ultra 2', w:410,h:502,b:18,rb:100,rs:82,cam:'dot',k:'watch',crown:1},
 {id:'ws10',g:'Wearables', n:'Apple Watch Series 10',w:396,h:484,b:16,rb:110,rs:92,cam:'dot',k:'watch',crown:1},
 {id:'gw7', g:'Wearables', n:'Galaxy Watch7',      w:420,h:420,b:16,rb:210,rs:184,cam:'dot',k:'watch',round:1},
 /* Web */
 {id:'br',  g:'Web', n:'Browser · macOS',   w:1280,h:720,b:0,rb:14,rs:14,k:'browser'},
 {id:'brw', g:'Web', n:'Browser · Windows', w:1280,h:720,b:0,rb:4,rs:4,k:'browser',win:1},
 /* --- 2026 lineup --- */
 {id:'i18p', g:'Phones', n:'iPhone 18 Pro',          w:402,h:874,b:11,rb:58,rs:48,cam:'island',rot:1,k:'phone'},
 {id:'i18pm',g:'Phones', n:'iPhone 18 Pro Max',      w:440,h:956,b:12,rb:62,rs:52,cam:'island',rot:1,k:'phone'},
 {id:'iair2',g:'Phones', n:'iPhone Air 2',           w:393,h:852,b:9, rb:54,rs:44,cam:'island',rot:1,k:'phone'},
 {id:'s26u', g:'Phones', n:'Galaxy S26 Ultra',       w:412,h:915,b:8, rb:17,rs:14,cam:'punch',rot:1,k:'phone',flat:1},
 {id:'s26',  g:'Phones', n:'Galaxy S26',             w:360,h:800,b:8, rb:24,rs:18,cam:'punch',rot:1,k:'phone',flat:1},
 {id:'p11',  g:'Phones', n:'Pixel 11',               w:393,h:852,b:9, rb:36,rs:28,cam:'punch',rot:1,k:'phone'},
 {id:'p11p', g:'Phones', n:'Pixel 11 Pro',           w:412,h:915,b:9, rb:36,rs:28,cam:'punch',rot:1,k:'phone'},
 {id:'op15', g:'Phones', n:'OnePlus 15',             w:393,h:852,b:9, rb:30,rs:24,cam:'punch',rot:1,k:'phone'},
 {id:'x16u', g:'Phones', n:'Xiaomi 16 Ultra',        w:412,h:915,b:10,rb:32,rs:24,cam:'punch',rot:1,k:'phone'},
 {id:'m8p',  g:'Phones', n:'Honor Magic8 Pro',       w:412,h:915,b:9, rb:30,rs:24,cam:'punch',rot:1,k:'phone'},
 {id:'iduo_o',g:'Foldables',n:'iPhone Duo · open',   w:600,h:760,b:11,rb:34,rs:24,cam:'punch',fold:1,rot:1,k:'phone'},
 {id:'iduo_c',g:'Foldables',n:'iPhone Duo · closed', w:380,h:820,b:10,rb:40,rs:28,cam:'punch',rot:1,k:'phone'},
 {id:'zf8o', g:'Foldables',n:'Galaxy Z Fold8 · open',w:718,h:792,b:10,rb:26,rs:18,cam:'punch',fold:1,rot:1,k:'phone'},
 {id:'zf8c', g:'Foldables',n:'Galaxy Z Fold8 · closed',w:344,h:792,b:9,rb:22,rs:16,cam:'punch',rot:1,k:'phone'},
 {id:'p11f', g:'Foldables',n:'Pixel 11 Pro Fold',    w:700,h:780,b:10,rb:30,rs:22,cam:'punch',fold:1,rot:1,k:'phone'},
 {id:'zflip8',g:'Foldables',n:'Galaxy Z Flip8',      w:380,h:748,b:10,rb:28,rs:20,cam:'punch',fold:1,rot:1,k:'phone'},
 {id:'ipm5', g:'Tablets', n:'iPad Pro M5 13″',      w:1032,h:1376,b:26,rb:52,rs:28,cam:'dot',rot:1,k:'tab'},
 {id:'ipmini',g:'Tablets',n:'iPad mini (2026)',     w:744,h:1133,b:22,rb:44,rs:24,cam:'dot',rot:1,k:'tab'},
 {id:'tabs12',g:'Tablets',n:'Galaxy Tab S12 Ultra', w:912,h:1480,b:22,rb:36,rs:22,cam:'punch',rot:1,k:'tab'},
 {id:'mbp14m6',g:'Computers',n:'MacBook Pro 14″ M6',w:1512,h:982,b:20,rb:26,rs:8,cam:'notch',extra:26,k:'laptop'},
 {id:'mbp16m6',g:'Computers',n:'MacBook Pro 16″ M6',w:1728,h:1117,b:22,rb:28,rs:8,cam:'notch',extra:28,k:'laptop'},
 {id:'mbaM5',g:'Computers',n:'MacBook Air 13″ M5',  w:1440,h:900,b:18,rb:22,rs:8,cam:'dot',extra:22,k:'laptop'},
 {id:'imacM6',g:'Computers',n:'iMac 24″ M6',        w:1440,h:900,b:12,rb:20,chin:96,cam:'dot',extra:76,k:'monitor'},
 {id:'w12',  g:'Wearables',n:'Apple Watch Series 12',w:396,h:484,b:16,rb:110,rs:92,cam:'dot',k:'watch',crown:1},
 {id:'wu4',  g:'Wearables',n:'Apple Watch Ultra 4', w:410,h:502,b:18,rb:100,rs:82,cam:'dot',k:'watch',crown:1},
 {id:'wse3', g:'Wearables',n:'Apple Watch SE 3',    w:390,h:470,b:16,rb:104,rs:86,cam:'dot',k:'watch',crown:1},
 {id:'gw9',  g:'Wearables',n:'Galaxy Watch9',       w:420,h:420,b:16,rb:210,rs:184,cam:'dot',k:'watch',round:1},
 {id:'pw5',  g:'Wearables',n:'Pixel Watch 5',       w:420,h:420,b:16,rb:210,rs:184,cam:'dot',k:'watch',round:1}
];
/* the screen size each device reports (CSS points), kept before the real-proportion pass reshapes w and h: used to recognise screenshots */
DEV.forEach(d=>{d.pw=d.w;d.ph=d.h});

const FINISH=[
 ['Natural Titanium','#92908A'],['Desert Titanium','#B9A48C'],['Black Titanium','#363638'],
 ['White Titanium','#E6E5E2'],['Midnight','#2E2F38'],['Starlight','#E8E1D2'],
 ['Space Black','#1E1F21'],['Silver','#D5D5D9'],['Phantom Black','#2B2D31'],
 ['Alpine Green','#6E7F73'],['Ultramarine','#4A6FA5'],['Rose Titanium','#C8A6A0'],
 ['Product Red','#B92A2E'],['Sandy Gray','#A9A297']
];

/* real colourways per model (manufacturer names; hex sampled from product photography) */
const FINS={
 ip16pro:[['Black Titanium','#3C3C3D'],['White Titanium','#F2F1ED'],['Natural Titanium','#C2BCB2'],['Desert Titanium','#BFA48F']],
 ip15:[['Black','#35393B'],['Blue','#CED5D9'],['Green','#CAD4C5'],['Yellow','#E6E0C1'],['Pink','#E3C8CA']],
 ipse:[['Midnight','#232A31'],['Starlight','#F0EADE'],['(PRODUCT)RED','#BF0013']],
 ip18pro:[['Silver','#E3E4E5'],['Glacier Blue','#B8CCDA'],['Burgundy','#5E1F2A'],['Deep Black','#2B2C2E']],
 iair:[['Space Black','#2E2E30'],['Cloud White','#F2F2EE'],['Light Gold','#E9DCC4'],['Sky Blue','#D6E3EE']],
 duo:[['Star White','#EEECE6'],['Night Sky','#24262B']],
 s24u:[['Titanium Black','#3B3B3D'],['Titanium Gray','#8D8A85'],['Titanium Violet','#4F4757'],['Titanium Yellow','#E8DDB8']],
 s24:[['Onyx Black','#2C2D30'],['Marble Gray','#C8C7C3'],['Cobalt Violet','#6E6A92'],['Amber Yellow','#E9DFA9']],
 s26:[['Black','#2A2B2E'],['White','#F0F0EE'],['Sky Blue','#BBD0E3'],['Cobalt Violet','#5B4F7A'],['Pink Gold','#E6CCC0'],['Silver Shadow','#B9BBBE']],
 p9p:[['Obsidian','#2E2F31'],['Porcelain','#EEE7DA'],['Hazel','#8E9182'],['Rose Quartz','#EBC9C3']],
 p11:[['Obsidian','#2E2F31'],['Frost','#DCE3EA'],['Pistachio','#C7D3A6'],['Hibiscus','#D9536F']],
 p11p:[['Obsidian','#2B2C2E'],['Fog','#CBCFD0'],['Canyon','#B07A5A'],['Olive','#6F7457']],
 p11f:[['Obsidian','#2B2C2E'],['Olive','#6F7457']],
 op12:[['Silky Black','#1E1F21'],['Flowy Emerald','#2F5A4C'],['Glacial White','#ECEDEE']],
 op15:[['Infinite Black','#1C1D1F'],['Sand Storm','#CFC2A6'],['Ultra Violet','#6B5B8E']],
 xu:[['Black','#232325'],['White','#EEEDEA'],['Titanium','#9E9C98']],
 honor:[['Black','#202123'],['Snow White','#F1F0EC'],['Sunrise Gold','#D9C3A0'],['Sky Cyan','#A5C9C8']],
 zf6:[['Silver Shadow','#B9BBBE'],['Pink','#E8C9CC'],['Navy','#26304A']],
 zfl6:[['Silver Shadow','#B9BBBE'],['Blue','#A9C3DD'],['Yellow','#F0E2A2'],['Mint','#C9E2D3']],
 zf8:[['Graphite','#3A3B3E'],['Cream','#E9E1D2'],['Lavender','#C7BEDC'],['Pistachio','#C6D3A9']],
 zflip8:[['Graphite','#3A3B3E'],['Cream','#E9E1D2'],['Pink','#EBC6CC'],['Mint','#C5E3D4']],
 ipadpro:[['Space Black','#2E2F31'],['Silver','#E2E3E4']],
 ipad:[['Space Gray','#6C6E70'],['Starlight','#E9E2D3'],['Blue','#A9B8C8'],['Purple','#C9C0D6']],
 tab9:[['Graphite','#4A4B4D'],['Beige','#E3DACB']],
 tab12:[['Gray','#6E6F72'],['Silver','#D3D4D6']],
 mbp:[['Space Black','#2E2E30'],['Silver','#E3E4E5']],
 mba:[['Midnight','#2E3641'],['Starlight','#F0E6D6'],['Silver','#E3E4E5'],['Sky Blue','#C6D7E2']],
 imac:[['Blue','#3B6BA3'],['Green','#3D7A55'],['Pink','#D7666F'],['Yellow','#E9B84A'],['Orange','#E36E3C'],['Purple','#6E5BA6'],['Silver','#D4D5D7']],
 sd:[['Silver','#D5D6D8']],
 dell:[['Black','#2A2B2E']],
 wultra:[['Natural Titanium','#BDB8AE'],['Black Titanium','#2D2D2F']],
 ws10:[['Jet Black','#1C1C1E'],['Silver','#DADBDD'],['Rose Gold','#E7C9BC'],['Slate Titanium','#5A5B5E'],['Natural Titanium','#BDB8AE'],['Gold Titanium','#D6BE96']],
 w12:[['Space Gray','#5E6064'],['Black','#1E1F21'],['Light Gold','#E7D8BE'],['Dark Bronze','#6B5340'],['Natural Titanium','#BDB8AE'],['Radiant Gold','#D8B784'],['Pearl White','#F2EFE8'],['Night Blue','#22304A']],
 wse:[['Midnight','#232A31'],['Starlight','#EDE6D7']],
 gw:[['Graphite','#3A3B3E'],['Silver','#D3D4D6'],['Green','#4C5A4B'],['Cream','#E9E2D2']],
 pw:[['Obsidian','#2B2C2E'],['Fog','#CBCFD0'],['Canyon','#B07A5A'],['Olive','#6F7457']],
 web:[['Graphite','#3A3B3E'],['Silver','#D5D6D8']]
};
const DEVFIN={i16p:'ip16pro',i16pm:'ip16pro',i15:'ip15',se:'ipse',s24u:'s24u',s24:'s24',p9p:'p9p',op12:'op12',x14u:'xu',
 zf6o:'zf6',zf6c:'zf6',zfl6:'zfl6',ip13:'ipadpro',ip11:'ipad',tab9:'tab9',mbp14:'mbp',mbp16:'mbp',mba13:'mba',imac:'imac',sd:'sd',uw:'dell',
 wu2:'wultra',ws10:'ws10',gw7:'gw',br:'web',brw:'web',i18p:'ip18pro',i18pm:'ip18pro',iair2:'iair',s26u:'s26',s26:'s26',p11:'p11',p11p:'p11p',
 op15:'op15',x16u:'xu',m8p:'honor',iduo_o:'duo',iduo_c:'duo',zf8o:'zf8',zf8c:'zf8',p11f:'p11f',zflip8:'zflip8',ipm5:'ipadpro',ipmini:'ipad',
 tabs12:'tab12',mbp14m6:'mbp',mbp16m6:'mbp',mbaM5:'mba',imacM6:'imac',w12:'w12',wu4:'wultra',wse3:'wse',gw9:'gw',pw5:'pw'};
const devOf=sl=>DEV.find(z=>z.id===sl.dev)||DEV[0];
const finList=d=>FINS[DEVFIN[d.id]]||FINS.web;
const finOf=sl=>{if(sl.custom)return['Custom',sl.custom];const L=finList(devOf(sl));return L[((sl.finish||0)%L.length+L.length)%L.length]};
function nearestIn(L,hex){
  const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;let best=0,bd=1e9;
  L.forEach((f,i)=>{const v=parseInt(f[1].slice(1),16),dr=(v>>16)-r,dg=((v>>8)&255)-g,db=(v&255)-b,d=dr*dr+dg*dg+db*db;if(d<bd){bd=d;best=i}});
  return best;
}
/* keep the nearest real colour when a slot switches model */
function setDev(sl,id){const hex=finOf(sl)[1];sl.dev=id;sl.finish=nearestIn(finList(devOf(sl)),hex)}

const BGS=[
 ['#EDE4D9','#C9BBA9'],['#1B1D22','#3A3F4A'],['#FFB49A','#FF5C35'],
 ['#0E2E2A','#1F665A'],['#F6F3EC','#DCD5C7'],['#12203A','#2B4870'],
 ['#E9D9C6','#B9906B'],['#20211F','#4A4C45']
];

const RAT=[['1:1',1,1],['4:5',4,5],['16:9',16,9],['9:16',9,16],['3:2',3,2]];
const LAYOUTS=['single','duo','trio','quad'];
const LOOKS=[
 {n:'Studio',  bg:['#EDE4D9','#C9BBA9'],finish:0,shadow:38,dark:0,live:'clock'},
 {n:'Ember',   bg:['#2A1108','#FF5C35'],finish:2,shadow:56,dark:1,live:'aurora'},
 {n:'Mint',    bg:['#0E2E2A','#1F665A'],finish:9,shadow:46,dark:1,live:'weather'},
 {n:'Paper',   bg:['#F8F5EE','#E0D9CB'],finish:3,shadow:22,dark:0,live:'dashboard'},
 {n:'Midnight',bg:['#0B1020','#22304C'],finish:8,shadow:62,dark:1,live:'clock'},
 {n:'Coral',   bg:['#FFC2AE','#FF7346'],finish:12,shadow:34,dark:0,live:'music'}
];
const LIVE=[
 ['clock','Clock','<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>'],
 ['aurora','Aurora','<path d="M3 15c3-8 6 2 9-6s6 5 9-3"/>'],
 ['music','Music','<path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>'],
 ['weather','Weather','<circle cx="8" cy="8" r="3"/><path d="M7 17h10a3 3 0 0 0 0-6 5 5 0 0 0-9-1 3.5 3.5 0 0 0-1 7Z"/>'],
 ['dashboard','Charts','<path d="M4 19V9m5 10V5m5 14v-7m5 7V8"/>'],
 ['off','Blank','<rect x="4" y="4" width="16" height="16" rx="2"/>']
];
