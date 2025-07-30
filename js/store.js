/* =========================================================
   Saved state, photos (IndexedDB) and recipe helpers
   ========================================================= */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='kitchenAcademy';
const S=Object.assign({fav:[],cooked:{},lessons:{},list:[],pts:0,badges:[],mine:[],edits:{},hidden:[],look:{},stickers:[],settings:{},plan:{},planNote:'',pantry:[],diary:{},cols:[]},JSON.parse(localStorage.getItem(KEY)||'{}'));
const DEF_SET={title:'Kitchen Academy',sub:'my little book of recipes',table:'linen',hand:'Caveat',script:'Dancing Script',accent:'sage',paper:'cream',tips:true,artStyle:'painted'};
S.settings={...DEF_SET,...S.settings};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Your browser storage is full — try removing a few photos','⚠️')}renderHeader?.()}

/* ---------- looks ---------- */
const PAPERS={cream:'Cream',ruled:'Lined',grid:'Graph',dotted:'Dotted',kraft:'Kraft',blush:'Blush',sage:'Sage',aged:'Old & loved',lemon:'Lemon',sky:'Sky',lilac:'Lilac',mint:'Mint',index:'Index card',checked:'Gingham',linen:'Linen',music:'Music sheet',wash:'Watercolour wash'};
