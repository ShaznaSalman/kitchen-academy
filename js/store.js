/* =========================================================
   Saved state, photos (IndexedDB) and recipe helpers
   ========================================================= */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='kitchenAcademy';
/* an empty journal; recipes live in mine (written by you), edits (changed built-ins) and look (decorations) */
const S_DEF=()=>({fav:[],cooked:{},lessons:{},list:[],pts:0,badges:[],mine:[],edits:{},hidden:[],look:{},stickers:[],settings:{},plan:{},planNote:'',pantry:[],diary:{},cols:[]});
const S=Object.assign(S_DEF(),JSON.parse(localStorage.getItem(KEY)||'{}'));
const DEF_SET={title:'Kitchen Academy',sub:'my little book of recipes',table:'linen',hand:'Caveat',script:'Dancing Script',accent:'sage',paper:'cream',tips:true,artStyle:'painted'};
S.settings={...DEF_SET,...S.settings};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Your browser storage is full — try removing a few photos','⚠️')}renderHeader?.();
  if(typeof Sync!=='undefined')Sync.touch()}/* tell cloud sync something changed */

/* ---------- looks ---------- */
const PAPERS={cream:'Cream',ruled:'Lined',grid:'Graph',dotted:'Dotted',kraft:'Kraft',blush:'Blush',sage:'Sage',aged:'Old & loved',lemon:'Lemon',sky:'Sky',lilac:'Lilac',mint:'Mint',index:'Index card',checked:'Gingham',linen:'Linen',music:'Music sheet',wash:'Watercolour wash'};
const ACCENTS={sage:['#8fa37c','#dfe6d3'],rose:['#d08b8e','#f5dfdf'],butter:['#d1a23c','#f7ebc4'],sky:['#7f9fb8','#dde8f0'],lavender:['#9d8bb8','#e8e1f1'],terracotta:['#c7714f','#f4dccf'],ink:['#5b4636','#eadfce'],mint:['#6fae9a','#d8eee6'],coral:['#e07a66','#fbe0d8'],plum:['#8e5a7e','#efdbe8'],navy:['#4f6788','#dce3ee'],peach:['#e99a6b','#fbe3d2'],olive:['#8a8f4a','#e9ead2'],berry:['#b5476b','#f6d9e3'],teal:['#3f8f8f','#d6ecec']};
const TAPES={gingham:'Gingham',dots:'Polka dot',stripes:'Stripes',floral:'Floral',kraft:'Kraft',plain:'Plain',hearts:'Hearts',stars:'Starry night',checker:'Checkerboard',grid:'Grid',rainbow:'Rainbow',leaves:'Leaves',cherries:'Cherries',lemons:'Lemons',lace:'Lace',denim:'Denim',confetti:'Confetti',mintstripe:'Mint stripe'};
const CORNERS={gingham:'Gingham',lace:'Polka',stripes:'Candy stripe',floral:'Floral',hearts:'Hearts',photo:'Photo corners',ribbon:'Ribbon bookmark',doily:'Lace doily',washi:'Washi tape',none:'None'};
const TITLE_FONTS=['Dancing Script','Parisienne','Amatic SC','Playfair Display','Caveat Brush','Pacifico','Sacramento','Fredoka','Lobster'];
const HAND_FONTS=['Caveat','Patrick Hand','Kalam','Indie Flower','Shadows Into Light','Gochi Hand','Reenie Beanie','Nanum Pen Script'];
const TABLES={linen:'Linen',wood:'Wooden table',marble:'Marble',gingham:'Gingham cloth',blush:'Rose linen',cork:'Cork board',tiles:'Kitchen tiles',picnic:'Picnic cloth',mintwood:'Painted wood'};
const CAT_LOOK={Breakfast:'sage',Mains:'terracotta',Baking:'rose',Snacks:'sage',Desserts:'rose',Drinks:'sky'};
const DEF_DECO={
  Breakfast:[{k:'whisk',p:'R',x:78,y:1,s:1.1,r:-12},{k:'flour',p:'L',x:70,y:55,s:1.25,r:-6},{k:'milk',p:'L',x:85,y:52,s:1.05,r:6},{k:'eggs',p:'L',x:74,y:71,s:1,r:0},{k:'flowers',p:'L',x:2,y:88,s:.9,r:-8},{k:'heart',p:'L',x:58,y:4,s:.35,r:-12}],
  Baking:[{k:'rollingpin',p:'R',x:76,y:1,s:1.1,r:0},{k:'flour',p:'L',x:72,y:55,s:1.25,r:-6},{k:'eggs',p:'L',x:78,y:72,s:1,r:0},{k:'wheat',p:'L',x:2,y:87,s:.9,r:-10},{k:'heart',p:'L',x:58,y:4,s:.35,r:-12}],
  Mains:[{k:'spoon',p:'R',x:80,y:1,s:1.1,r:0},{k:'tomato',p:'L',x:74,y:56,s:.9,r:0},{k:'garlic',p:'L',x:86,y:66,s:.75,r:10},{k:'leaves',p:'L',x:2,y:88,s:.9,r:0},{k:'heart',p:'L',x:58,y:4,s:.35,r:-12}],
  Snacks:[{k:'lemon',p:'L',x:74,y:57,s:1.1,r:0},{k:'chili',p:'R',x:82,y:2,s:.8,r:0},{k:'leaves',p:'L',x:2,y:88,s:.9,r:0},{k:'heart',p:'L',x:58,y:4,s:.35,r:-12}]};
function lookOf(r){const L=S.look[r.id]||{};const acc=CAT_LOOK[r.cat]||S.settings.accent;
  return{style:{paper:S.settings.paper,accent:acc,tape:'gingham',corner:'gingham',font:S.settings.script,...(r.style||{}),...(L.style||{})},deco:L.deco||(r.mine?[]:(DEF_DECO[r.cat]||DEF_DECO.Snacks)).map(d=>({...d}))}}
function setLook(id,patch){S.look[id]={...(S.look[id]||{}),...patch};save()}

/* ---------- recipes ---------- */
const allRecipes=()=>[...[...S.mine].reverse(),...RECIPES.filter(r=>!S.hidden.includes(r.id)).map(r=>S.edits[r.id]||r)];
const getR=id=>allRecipes().find(r=>r.id===id);
function putR(r){const i=S.mine.findIndex(x=>x.id===r.id);if(i>=0)S.mine[i]=r;else if(RECIPES.some(x=>x.id===r.id))S.edits[r.id]=r;else S.mine.push(r);save()}
const isBuiltIn=id=>RECIPES.some(r=>r.id===id);
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- photos: IndexedDB, with an in-memory fallback ---------- */
const IDB=(()=>{let dbp;const open=()=>dbp||(dbp=new Promise((res,rej)=>{const q=indexedDB.open('kitchenAcademyPhotos',1);q.onupgradeneeded=()=>q.result.createObjectStore('img');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}));
  const tx=async(mode,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction('img',mode),q=fn(t.objectStore('img'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
  return{put:(k,v)=>tx('readwrite',s=>s.put(v,k)),get:k=>tx('readonly',s=>s.get(k)),del:k=>tx('readwrite',s=>s.delete(k)),keys:()=>tx('readonly',s=>s.getAllKeys())}})();
const urlCache=new Map(),memImg=new Map();
async function imgURL(ref){if(!ref)return'';if(/^(https?:|data:|blob:)/.test(ref))return ref;if(urlCache.has(ref))return urlCache.get(ref);
  let b=memImg.get(ref);if(!b)try{b=await IDB.get(ref)}catch(e){}
  if(!b&&typeof Sync!=='undefined')b=await Sync.fetchPhoto(ref);/* a photo added on another device */
  if(!b)return'';const u=typeof b==='string'?b:URL.createObjectURL(b);urlCache.set(ref,u);return u}
function hydrate(root=document){$$('img[data-ref]',root).forEach(async im=>{if(im.dataset.done)return;im.dataset.done=1;const u=await imgURL(im.dataset.ref);if(u)im.src=u;else im.closest('.polaroid,.thumb,.sticker')?.classList.add('missing')})}
const loadImage=src=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=src});
async function shrink(file,max=1500,keepAlpha=false){const u=URL.createObjectURL(file);try{const im=await loadImage(u),k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    return await new Promise(r=>c.toBlob(r,keepAlpha?'image/png':'image/jpeg',.86))}finally{URL.revokeObjectURL(u)}}
async function saveImage(file,opt={}){if(!/^image\//.test(file.type))throw Error('not an image');const blob=await shrink(file,opt.max||1500,opt.alpha),id=uid('img_');
  try{await IDB.put(id,blob)}catch(e){memImg.set(id,blob);toast('Photos can’t be saved permanently in this browser — export a backup to keep them','⚠️')}
  urlCache.set(id,URL.createObjectURL(blob));return id}
function dropImage(ref){if(ref&&ref.startsWith('img_')){IDB.del(ref).catch(()=>{});memImg.delete(ref);urlCache.delete(ref)}}
/* every photo the journal uses: recipe photos, your own stickers and stickers stuck on pages */
const photoRefs=()=>[...new Set([...allRecipes().flatMap(r=>r.photos||[]),...S.stickers,...Object.values(S.look).flatMap(l=>(l.deco||[]).map(d=>d.k))].filter(r=>typeof r==='string'&&r.startsWith('img_')))];
const blobToDataURL=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});

/* ---------- turning typed text into ingredients and steps ---------- */
const FRAC={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3,'⅛':.125};
const UNIT_RE=/^(cups?|tbsps?|tablespoons?|tbs|tsps?|teaspoons?|kg|g|grams?|ml|millilit(?:re|er)s?|litres?|liters?|l|oz|ounces?|lbs?|pounds?|pinch(?:es)?|handfuls?|cloves?|cans?|tins?|sticks?|slices?|bunch(?:es)?|sprigs?|dash(?:es)?|pieces?|packets?)(?=\s|$|\.)\.?/i;
const UNIT_NORM={cups:'cup',tablespoon:'tbsp',tablespoons:'tbsp',tbs:'tbsp',tbsps:'tbsp',teaspoon:'tsp',teaspoons:'tsp',tsps:'tsp',gram:'g',grams:'g',millilitre:'ml',millilitres:'ml',milliliter:'ml',milliliters:'ml',litre:'l',litres:'l',liter:'l',liters:'l',ounce:'oz',ounces:'oz',lbs:'lb',pound:'lb',pounds:'lb',pinches:'pinch',handfuls:'handful'};
function toNum(s){s=s.trim();let m;if((m=s.match(/^(\d+)\s+(\d+)\/(\d+)$/)))return+m[1]+m[2]/m[3];if((m=s.match(/^(\d+)\/(\d+)$/)))return m[1]/m[2];
  if((m=s.match(/^(\d*\.?\d*)\s*([½¼¾⅓⅔⅛])$/)))return(+m[1]||0)+FRAC[m[2]];return+s}
function parseIng(line){line=line.trim().replace(/^[-•*♥♡·]\s*/,'');if(!line)return null;
  if(/:$/.test(line)||/^#/.test(line))return[null,'',line.replace(/^#+\s*|:$/g,''),1];
  if(/^\d+\s*[-–]\s*\d+/.test(line))return[null,'',line];
  const m=line.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d*\.?\d+\s*[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛])\s*/);let q=null,u='';
  if(m){q=toNum(m[1]);line=line.slice(m[0].length)}
  const um=q!=null&&line.match(UNIT_RE);if(um){u=UNIT_NORM[um[1].toLowerCase()]||um[1].toLowerCase();line=line.slice(um[0].length).trim().replace(/^of\s+/i,'')}
  return[q,u,line]}
function fmtQ(q){if(q==null||q==='')return'';if(q>=10)return Math.round(q)+'';const whole=Math.floor(q),fr=q-whole,F=[[0,''],[.125,'⅛'],[.25,'¼'],[.333,'⅓'],[.5,'½'],[.667,'⅔'],[.75,'¾'],[1,'']];
  let best=F[0];F.forEach(f=>{if(Math.abs(fr-f[0])<Math.abs(fr-best[0]))best=f});const w=best[0]===1?whole+1:whole;return((w?w:'')+best[1])||'a little'}
const ingLine=i=>i[3]?i[2]+':':[i[0]!=null?fmtQ(i[0]):'',i[1],i[2]].filter(Boolean).join(' ');
const TIME_RE=/(\d+(?:\.\d+)?)\s*(?:[-–]|to)?\s*(?:\d+)?\s*(hours?|hrs?|minutes?|mins?|seconds?|secs?)\b/i;
function timerOf(t){if(/°/.test(t.split(TIME_RE)[0]?.slice(-4)||''))return 0;const m=t.match(TIME_RE);if(!m)return 0;const n=+m[1],u=m[2].toLowerCase();return Math.round(u.startsWith('h')?n*3600:u.startsWith('s')?n:n*60)}
function parseSteps(text,old=[]){const out=[];text.split('\n').map(s=>s.trim()).filter(Boolean).forEach(line=>{line=line.replace(/^(\d+[.)]|step\s*\d+[:.)]?|[-•*])\s*/i,'');
  const tip=line.match(/^(tip|why|note)\s*[:\-–]\s*(.+)$/i);if(tip&&out.length){out[out.length-1].w=(out[out.length-1].w?out[out.length-1].w+' ':'')+tip[2];return}
  const prev=old.find(o=>o.t===line);out.push({t:line,w:prev?.w||'',timer:prev?prev.timer||0:timerOf(line)})});return out}
const stepsText=st=>st.map(s=>s.t+(s.w?`\nTip: ${s.w}`:'')).join('\n');
const fmtTime=m=>!m?'':m>=60?`${Math.floor(m/60)} hr${m%60?' '+m%60+' min':''}`:m+' min';
const fmtSec=s=>s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:s>=60?`${Math.floor(s/60)}m${s%60?' '+s%60+'s':''}`:s+'s';
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7);
