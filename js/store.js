/* =========================================================
   Saved state, photos (IndexedDB) and recipe helpers
   ========================================================= */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='kitchenAcademy';
/* an empty journal; recipes live in mine (written by you), edits (changed built-ins) and look (decorations) */
const S_DEF=()=>({fav:[],cooked:{},lessons:{},list:[],pts:0,badges:[],mine:[],edits:{},hidden:[],look:{},stickers:[],settings:{},plan:{},planNote:'',pantry:[],diary:{},cols:[],prices:{},famPhotos:{}});
const S=Object.assign(S_DEF(),JSON.parse(localStorage.getItem(KEY)||'{}'));
const DEF_SET={title:'Kitchen Academy',sub:'my little book of recipes',table:'linen',hand:'Caveat',script:'Dancing Script',accent:'sage',paper:'cream',tips:true,artStyle:'painted'};
S.settings={...DEF_SET,...S.settings};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Your browser storage is full — try removing a few photos','⚠️')}renderHeader?.();
  if(typeof Sync!=='undefined')Sync.touch()}/* tell cloud sync something changed */

/* ---------- looks ---------- */
function lookOf(r){const L=S.look[r.id]||{};const acc=CAT_LOOK[r.cat]||S.settings.accent;
  return{style:{paper:S.settings.paper,accent:acc,tape:'gingham',corner:'gingham',font:S.settings.script,...(r.style||{}),...(L.style||{})},deco:L.deco||(r.mine?[]:defDeco(r))}}
/* a recipe's starting stickers: its category's layout, with the ingredient spots showing
   drawings of what's actually in it (a yoghurt bowl gets berries and honey, not flour and eggs) */
/* "but not" checks are done by hand: older iPhones can't read (?<!…) and would show a blank page */
const butNot=(re,bad)=>({test:n=>re.test(n.replace(bad,' '))});
const ING_ART=[[/sweet ?corn|corn on|\bcorn\b/,'corn'],[/chick ?peas?/,'chickpeas'],[/\beggs?\b/,'eggs'],[/tomato/,'tomato'],[/garlic/,'garlic'],[/onion|shallot/,'onion'],
  [/chill?i(?! sauce)|jalape/,'chili'],[/\blemon/,'lemon'],[/\blime/,'lime'],[/carrot/,'carrot'],[/potato/,'potato'],[/broccoli/,'broccoli'],[/\bpeas\b|edamame/,'peas'],
  [/banana/,'banana'],[/mushroom/,'mushroom'],[/avocado/,'avocado'],[/coconut/,'coconut'],[/honey/,'honey'],[/cinnamon/,'cinnamon'],[/ginger/,'ginger'],[/rosemary/,'rosemary'],
  [/basil/,'basil'],[/\bmint/,'mint'],[/thyme/,'thyme'],[/coriander|cilantro/,'cilantro'],[/curry leaves/,'curryleaves'],[/strawberr/,'strawberry'],[/blueberr|berries/,'blueberries'],
  [/cherr/,'cherries'],[/\bapple/,'apple'],[/mango/,'mango'],[/pineapple/,'pineapple'],[/cucumber/,'cucumber'],[/cabbage/,'cabbage'],[/aubergine|eggplant/,'eggplant'],
  [butNot(/\bpeppers?\b(?! ?corn)/,/(black|and) peppers?\b/g),'bellpepper'],[/cardamom/,'cardamom'],[/cumin/,'cumin'],[/turmeric/,'turmeric'],[/saffron/,'saffron'],[/nutmeg/,'nutmeg'],
  [butNot(/flour/,/(corn ?|gram )flour/g),'flour'],[butNot(/milk/,/(coconut|soya|oat|almond) milk/g),'milk'],[butNot(/butter/,/peanut butter/g),'butter'],[/\bolives\b/,'olive'],[/spinach|kale|lettuce|parsley/,'leaves']];
const DECO_FOOD=new Set(['tomato','garlic','flour','milk','eggs','lemon','chili']);
function ingArt(r){const out=[];for(const i of r.ing||[]){if(i[3])continue;const n=String(i[2]||'').toLowerCase();
  for(const[re,k]of ING_ART)if(re.test(n)&&ART[k]&&!out.includes(k)){out.push(k);break}}return out}
function defDeco(r){const base=(DEF_DECO[r.cat]||DEF_DECO.Snacks).map(d=>({...d})),pick=ingArt(r);let i=0;
  return base.filter(d=>{if(d.k==='flowers'){d.k='leaves';return true}if(!DECO_FOOD.has(d.k))return true;if(i<pick.length){d.k=pick[i++];return true}return false})}
function setLook(id,patch){S.look[id]={...(S.look[id]||{}),...patch};save()}

/* ---------- recipes ---------- */
/* yours, then the family's, then the library. A family version stands in for the library's, unless you keep a private one */
const famMap=()=>typeof Family!=='undefined'&&Family.group?Family.all():new Map();
const allRecipes=()=>{const F=famMap();return[...S.mine.filter(r=>!F.has(r.id)).reverse(),...[...F.values()].filter(r=>!isBuiltIn(r.id)),...RECIPES.filter(r=>!S.hidden.includes(r.id)).map(r=>S.edits[r.id]||F.get(r.id)||r)]};
const getR=id=>allRecipes().find(r=>r.id===id);
function putR(r){if(famMap().has(r.id)&&!S.edits[r.id])return Family.put(r);/* a family recipe: the change is for everyone */
  const i=S.mine.findIndex(x=>x.id===r.id);if(i>=0)S.mine[i]=r;else if(RECIPES.some(x=>x.id===r.id))S.edits[r.id]=r;else S.mine.push(r);save()}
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
