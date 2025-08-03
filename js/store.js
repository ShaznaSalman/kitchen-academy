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
const ACCENTS={sage:['#8fa37c','#dfe6d3'],rose:['#d08b8e','#f5dfdf'],butter:['#d1a23c','#f7ebc4'],sky:['#7f9fb8','#dde8f0'],lavender:['#9d8bb8','#e8e1f1'],terracotta:['#c7714f','#f4dccf'],ink:['#5b4636','#eadfce'],mint:['#6fae9a','#d8eee6'],coral:['#e07a66','#fbe0d8'],plum:['#8e5a7e','#efdbe8'],navy:['#4f6788','#dce3ee'],peach:['#e99a6b','#fbe3d2'],olive:['#8a8f4a','#e9ead2'],berry:['#b5476b','#f6d9e3'],teal:['#3f8f8f','#d6ecec']};
const TAPES={gingham:'Gingham',dots:'Polka dot',stripes:'Stripes',floral:'Floral',kraft:'Kraft',plain:'Plain',hearts:'Hearts',stars:'Starry night',checker:'Checkerboard',grid:'Grid',rainbow:'Rainbow',leaves:'Leaves',cherries:'Cherries',lemons:'Lemons',lace:'Lace',denim:'Denim',confetti:'Confetti',mintstripe:'Mint stripe'};
const CORNERS={gingham:'Gingham',lace:'Polka',stripes:'Candy stripe',floral:'Floral',hearts:'Hearts',photo:'Photo corners',ribbon:'Ribbon bookmark',doily:'Lace doily',washi:'Washi tape',none:'None'};
const TITLE_FONTS=['Dancing Script','Parisienne','Amatic SC','Playfair Display','Caveat Brush','Pacifico','Sacramento','Fredoka','Lobster'];
