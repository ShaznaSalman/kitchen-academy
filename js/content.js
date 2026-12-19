/* =========================================================
   CONTENT — the things the journal's owner can change in the
   cloud without touching code: built-in recipes, swaps,
   lessons, cover themes and their dates, stamps, cuisines,
   units, sticker groups, the look choices and a few lists.

   The app ships with its own copy (data.js), so it always
   works. When the cloud is set up, the latest content is
   fetched in the background and kept on this device, so it
   is there straight away next time — even offline. A table
   (or one kind of look choice) with no rows keeps the
   built-in copy.
   ========================================================= */
const Content=(()=>{
  const CK='kitchenAcademyContent',FRESH=10*60e3,ID=/^[A-Za-z0-9_-]{1,80}$/,DAY=/^\d{4}-\d{2}-\d{2}$/,HEX=/^#[0-9a-f]{3,8}$/i,HEX6=/^#[0-9a-f]{6}$/i,FONT=/^[A-Za-z0-9 ]{2,40}$/;
  const clone=v=>JSON.parse(JSON.stringify(v));
  /* the copy the app ships with, taken before anything changes it */
  const BUILT=clone({RECIPES,GEAR,PRICES,PRICE_LIST,SUBS,LESSONS,SEASONS,SEASON_DATES,BADGES,CUI_IC,UNITS,DENS,STAPLES,STICKER_GROUPS,EMOJI,PAPERS,TABLES,CORNERS,TAPES,ART_STYLES,
    ACCENTS,TITLE_FONTS,HAND_FONTS,INKS,DUOS,PENS,COL_IC,CAT_LOOK,TABS,PREV_ART,TAPE_CYCLE,DEF_DECO});
  let lastFetch=0;
  const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',arr=v=>Array.isArray(v)?v:[],
    int=(v,a,b,d)=>{v=Number(v);return Number.isInteger(v)&&v>=a&&v<=b?v:d},num=v=>v==null||v===''||!Number.isFinite(Number(v))?null:Number(v),
    fin=(v,a,b)=>{v=Number(v);return Number.isFinite(v)&&v>=a&&v<=b?v:null};

  /* ---------- table rows → the shapes the app uses (anything odd is dropped) ---------- */
  function recipe(r){if(!r||!ID.test(r.id||'')||!str(r.name,120).trim())return null;
    return{id:r.id,cuisine:str(r.cuisine,40),tagline:str(r.tagline,200),art:ART[r.drawing]?r.drawing:(BUILT.RECIPES.find(b=>b.id===r.id&&ART[b.art])?.art||'dish'),name:str(r.name,120),emoji:str(r.emoji,16),
      bg:HEX.test(r.colour||'')?r.colour:'#f3ead6',cat:str(r.category,30),diff:['Easy','Medium','Hard'].includes(r.difficulty)?r.difficulty:'Easy',
      time:int(r.minutes,0,10000,30),serves:int(r.serves,1,100,4),skills:arr(r.skills).map(v=>str(v,60)).filter(Boolean),desc:str(r.description,600),
      ing:arr(r.ingredients).filter(Array.isArray).map(i=>{const o=[num(i[0]),str(i[1],24),str(i[2],240)];if(i[3])o.push(1);return o}).filter(i=>i[2]),
      steps:arr(r.steps).filter(s=>s&&typeof s.t==='string'&&s.t).map(s=>{const o={t:str(s.t,1200)},t=int(s.timer,1,86400,0);if(typeof s.w==='string')o.w=str(s.w,800);if(t)o.timer=t;return o}),
      ...tagsOf(r.tags)}}
  /* meal types (student, microwave…): only ones the app knows, each once */
  const tagsOf=v=>{const t=[...new Set(arr(v).filter(k=>MEAL_TYPES.some(m=>m[0]===k)))];return t.length?{tags:t}:{}};
  const GROUPS=['microwave','oven','hob','machine','tool'],lines=(v,n)=>arr(v).map(x=>str(x,400).trim()).filter(Boolean).slice(0,n);
  function price(r){if(!r||!/^[a-z0-9_-]{1,40}$/.test(r.id||'')||!str(r.name,60).trim())return null;
    const p=fin(r.price,0,1e9),u=['kg','l','each','tin','pack'].includes(r.unit)?r.unit:null,k=[...new Set(arr(r.keywords).map(w=>str(w,40).toLowerCase().trim()).filter(Boolean))].slice(0,40);
    if(p==null||!u||!k.length)return null;const o={id:r.id,n:str(r.name,60),k,u,p},g=fin(r.piece_grams,.01,1e5);if(g!=null)o.g=g;return o}
  /* today's market prices (written each weekday by the update-prices job from the Central Bank's report) */
  function market(r){if(!r||!/^[a-z0-9_-]{1,40}$/.test(r.price_id||'')||!MARKETS[r.market])return null;const p=fin(r.price,0,1e9);
    if(p==null||!DAY.test(r.reported_on||''))return null;return{id:r.price_id,m:r.market,s:r.source==='harti'?'harti':'cbsl',p,d:r.reported_on,src:str(r.report_item??r.cbsl_item,120)}}
  function gear(r){if(!r||!/^[a-z0-9_-]{1,40}$/.test(r.id||'')||!GROUPS.includes(r.kind)||!str(r.name,60).trim())return null;
    return{id:r.id,g:r.kind,icon:str(r.icon,16)||'🍳',name:str(r.name,60),what:str(r.what,600),best:str(r.best_for,400),how:lines(r.how,12),tips:lines(r.tips,10),avoid:lines(r.avoid,10)}}
  const swap=r=>r&&str(r.missing,120)&&str(r.swap,400)?[str(r.missing,120),str(r.swap,400),str(r.icon,16)||'🔄']:null;
  function lesson(r){if(!r||!ID.test(r.id||'')||!str(r.title,80))return null;
    const q=arr(r.quiz).filter(x=>x&&typeof x.q==='string'&&Array.isArray(x.o)&&x.o.length>1).map(x=>{const o=x.o.slice(0,6).map(v=>str(String(v),200));return{q:str(x.q,300),o,a:int(x.a,0,o.length-1,0)}});
    return{id:r.id,ic:str(r.icon,16)||'📘',t:str(r.title,80),p:arr(r.points).map(v=>str(v,400)).filter(Boolean),q}}
  function theme(r){if(!r||!/^[a-z0-9_-]{1,30}$/.test(r.id||'')||!str(r.name,40))return null;const pick=(v,n,f)=>{const a=arr(v).filter(k=>typeof k==='string').slice(0,n);while(a.length<n&&f)a.push(f[a.length]);return a};
    return[r.id,[str(r.name,40),str(r.greeting,120)||'✿ '+r.name,pick(r.tapes,2,['floral','hearts']).map((k,i)=>BUILT.TAPES[k]?k:['floral','hearts'][i]),pick(r.drawings,3,['cake','flowers','heart']),pick(r.floating,6)]]}
  const dateRow=r=>r&&typeof r.season_id==='string'&&DAY.test(r.starts_on||'')&&(r.ends_on==null||DAY.test(r.ends_on))?{s:r.season_id,from:r.starts_on,to:r.ends_on||r.starts_on,yearly:!!r.every_year,p:int(r.priority,-1000,1000,0)}:null;

  const RULES=['cooked','cooked_all','own_recipes','decorated','lessons','lessons_all','loved','points','cuisines','photo','style'];
  function badge(r){if(!r||!ID.test(r.id||'')||!str(r.title,40)||!RULES.includes(r.rule))return null;
    const b={id:r.id,ic:str(r.icon,16)||'🏅',t:str(r.title,40),d:str(r.description,120),rule:r.rule},n=int(r.amount,1,100000,0);
    if(n)b.n=n;else if(['cooked','own_recipes','lessons','loved','points','cuisines'].includes(r.rule))b.n=1;
    if(['category','cuisine'].includes(r.match_field)&&str(r.match_value,40)){b.f=r.match_field;b.v=str(r.match_value,40)}return b}
  const cuisine=r=>r&&str(r.name,40).trim()?[str(r.name,40),str(r.icon,16)||'🌍']:null;
  function unit(r){if(!r||!/^[a-z0-9_]{1,20}$/.test(r.id||'')||!str(r.label,40))return null;const f=fin(r.factor,1e-6,1e6);if(f==null||!['volume','mass','cup_of'].includes(r.kind))return null;
    const u=[str(r.label,40),f,r.kind==='volume'?'v':'m'];if(r.kind==='cup_of')u.push(1);return[r.id,u]}
  const density=r=>{const g=fin(r&&r.grams_per_cup,1,2000);return g!=null&&str(r.ingredient,40).trim()?[str(r.ingredient,40).toLowerCase(),g]:null};
  const staple=r=>r&&str(r.name,40).trim()?str(r.name,40).toLowerCase():null;
  function group(r){if(!r||!/^[a-z0-9_-]{1,30}$/.test(r.id||'')||!str(r.label,40))return null;
    const items=arr(r.items).filter(k=>typeof k==='string'&&k).map(k=>r.id==='emoji'?str(k,12):k).filter(k=>r.id==='emoji'||ART[k]).slice(0,400);
    return[r.id,str(r.label,40),items]}
  /* look choices: the ones drawn with the app's own styles must be names it knows; colours, fonts and icons can be new */
  const KNOWN={paper:'PAPERS',table:'TABLES',corner:'CORNERS',tape:'TAPES'};
  function option(r){if(!r||typeof r.kind!=='string'||typeof r.id!=='string'||!r.id||r.id.length>60)return null;const k=r.kind,id=r.id,lb=str(r.label,40)||id;
    if(KNOWN[k])return BUILT[KNOWN[k]][id]?{k,id,v:lb}:null;
    switch(k){
      case'art_style':return BUILT.ART_STYLES.some(x=>x[0]===id)?{k,id,v:[id,lb]}:null;
      case'tab':{const route=id==='recipes'?'':id;return BUILT.TABS.some(x=>x[0]===route)?{k,id,v:[route,lb]}:null}
      case'accent':return/^[a-z0-9_-]{1,30}$/.test(id)&&HEX.test(r.value||'')&&HEX.test(r.value2||'')?{k,id,v:[r.value,r.value2]}:null;
      case'title_font':case'hand_font':return FONT.test(id)?{k,id,v:id}:null;
      case'ink':return HEX6.test(id)?{k,id,v:[id.toLowerCase(),lb]}:null;
      case'duo':return/^#[0-9a-f]{6}:#[0-9a-f]{6}$/i.test(id)?{k,id,v:[id.toLowerCase(),lb]}:null;
      case'pen':return id==='default'?{k,id,v:''}:HEX.test(id)?{k,id,v:id}:null;
      case'collection_icon':return id.length<=16?{k,id,v:id}:null;
      case'category_accent':return str(r.value,30)&&id.length<=30?{k,id,v:r.value}:null}
    return null}
  function setting(r){if(!r||typeof r.key!=='string')return null;const v=r.value;
    switch(r.key){
      case'preview_drawings':{const a=arr(v).filter(k=>typeof k==='string'&&ART[k]).slice(0,16);return a.length?['PREV_ART',a]:null}
      case'tape_cycle':{const a=arr(v).filter(k=>BUILT.TAPES[k]).slice(0,30);return a.length?['TAPE_CYCLE',a]:null}
      case'default_stickers':{if(!v||typeof v!=='object'||Array.isArray(v))return null;const o={};
        for(const[cat,list]of Object.entries(v).slice(0,40)){const L=arr(list).filter(d=>d&&typeof d.k==='string'&&ART[d.k]).slice(0,20).map(d=>({k:d.k,p:d.p==='R'?'R':'L',x:fin(d.x,-50,150)??50,y:fin(d.y,-50,150)??50,s:fin(d.s,.1,5)??1,r:fin(d.r,-360,360)??0}));
          if(L.length&&cat.length<=30)o[cat]=L}
        return Object.keys(o).length?['DEF_DECO',o]:null}
      case'price_list':{if(!v||typeof v!=='object'||Array.isArray(v))return null;return['PRICE_LIST',{currency:str(v.currency,8)||'Rs',updated:str(v.updated,20),source:str(v.source,300)}]}}
    return null}

  function parse(raw){const L=(rows,f)=>arr(rows).map(f).filter(Boolean);
    const rs=arr(raw.recipes);if(rs.length&&rs.every(r=>r&&'sort' in r&&!('tags' in r))){/* the table is older than meal types: keep the built-in ones until its SQL is run */
      const tg=Object.fromEntries(BUILT.RECIPES.filter(r=>r.tags).map(r=>[r.id,r.tags]));
      raw={...raw,recipes:[...rs.map(r=>r&&tg[r.id]?{...r,tags:tg[r.id]}:r),...BUILT.RECIPES.filter(b=>b.tags&&!rs.some(r=>r?.id===b.id)).map(b=>({id:b.id,name:b.name,tagline:b.tagline,description:b.desc,category:b.cat,cuisine:b.cuisine,difficulty:b.diff,minutes:b.time,serves:b.serves,drawing:b.art,emoji:b.emoji,colour:b.bg,skills:b.skills,ingredients:b.ing,steps:b.steps,tags:b.tags}))]}}
    const now=arr(raw.recipes),isNew=new Set(BITES.map(b=>b.id));if(now.length>=50&&!now.some(r=>isNew.has(r?.id)))/* the whole library, but from before the little bites */raw={...raw,recipes:[...now.map(r=>r&&PARTY_IDS.includes(r.id)&&Array.isArray(r.tags)&&!r.tags.includes('party')?{...r,tags:[...r.tags,'party']}:r),
      ...BUILT.RECIPES.filter(b=>isNew.has(b.id)).map(b=>({id:b.id,name:b.name,tagline:b.tagline,description:b.desc,category:b.cat,cuisine:b.cuisine,difficulty:b.diff,minutes:b.time,serves:b.serves,drawing:b.art,emoji:b.emoji,colour:b.bg,skills:b.skills,ingredients:b.ing,steps:b.steps,tags:b.tags}))]};
    return{recipes:L(raw.recipes,recipe),gear:L(raw.gear,gear),prices:L(raw.prices,price),markets:L(raw.markets,market),swaps:L(raw.swaps,swap),lessons:L(raw.lessons,lesson),seasons:L(raw.seasons,theme),dates:L(raw.dates,dateRow),
      badges:L(raw.badges,badge),cuisines:L(raw.cuisines,cuisine),units:L(raw.units,unit),densities:L(raw.densities,density),staples:L(raw.staples,staple),
      groups:L(raw.groups,group),options:L(raw.options,option),settings:L(raw.settings,setting)}}

  /* ---------- put content in place, keeping the same arrays and objects the app already holds ---------- */
  const fill=(target,items)=>{target.splice(0,target.length,...items)};
  const swapObj=(target,o)=>{for(const k of Object.keys(target))delete target[k];Object.assign(target,o)};
  const loaded=new Set();
  function loadFonts(){if(typeof document==='undefined')return;
    const extra=[...TITLE_FONTS,...HAND_FONTS].filter(f=>![...BUILT.TITLE_FONTS,...BUILT.HAND_FONTS].includes(f)&&!loaded.has(f));
    for(const f of extra){loaded.add(f);const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(f).replace(/%20/g,'+')+'&display=swap';document.head.appendChild(l)}}
  function apply(c){c=c||{};const B=k=>clone(BUILT[k]),has=v=>v&&v.length;
    fill(RECIPES,has(c.recipes)?c.recipes:B('RECIPES'));
    fill(GEAR,has(c.gear)?c.gear:B('GEAR'));
    fill(PRICES,has(c.prices)?c.prices:B('PRICES'));
    fill(MARKET_PRICES,has(c.markets)?c.markets:[]);
    fill(SUBS,has(c.swaps)?c.swaps:B('SUBS'));
    fill(LESSONS,has(c.lessons)?c.lessons:B('LESSONS'));
    swapObj(SEASONS,has(c.seasons)?Object.fromEntries(c.seasons):B('SEASONS'));
    if(typeof SEASON_PICK!=='undefined')fill(SEASON_PICK,Object.keys(SEASONS));
    fill(SEASON_DATES,has(c.dates)?c.dates:B('SEASON_DATES'));
    fill(BADGES,has(c.badges)?c.badges:B('BADGES'));
    swapObj(CUI_IC,has(c.cuisines)?Object.fromEntries(c.cuisines):B('CUI_IC'));
    swapObj(UNITS,has(c.units)?Object.fromEntries(c.units):B('UNITS'));
    fill(DENS,has(c.densities)?c.densities:B('DENS'));
    fill(STAPLES,has(c.staples)?c.staples:B('STAPLES'));
    if(has(c.groups)){fill(STICKER_GROUPS,c.groups.map(x=>x[0]==='emoji'?[x[0],x[1],[]]:x));/* the emoji themselves live in EMOJI */const e=c.groups.find(x=>x[0]==='emoji');fill(EMOJI,e&&e[2].length?e[2]:B('EMOJI'))}
    else{fill(STICKER_GROUPS,B('STICKER_GROUPS'));fill(EMOJI,B('EMOJI'))}
    /* look choices, one kind at a time */
    const of=k=>arr(c.options).filter(o=>o.k===k);
    const objKind=(k,name,val=o=>o.v)=>{const L=of(k);swapObj(window_[name],L.length?Object.fromEntries(L.map(o=>[o.id,val(o)])):B(name))};
    const arrKind=(k,name)=>{const L=of(k);fill(window_[name],L.length?L.map(o=>o.v):B(name))};
    objKind('paper','PAPERS');objKind('table','TABLES');objKind('corner','CORNERS');objKind('tape','TAPES');objKind('accent','ACCENTS');
    arrKind('art_style','ART_STYLES');arrKind('tab','TABS');arrKind('title_font','TITLE_FONTS');arrKind('hand_font','HAND_FONTS');
    arrKind('ink','INKS');arrKind('duo','DUOS');arrKind('pen','PENS');arrKind('collection_icon','COL_IC');
    {const L=of('category_accent').filter(o=>ACCENTS[o.v]);swapObj(CAT_LOOK,L.length?Object.fromEntries(L.map(o=>[o.id,o.v])):B('CAT_LOOK'))}
    /* single settings */
    const set=Object.fromEntries(arr(c.settings));
    fill(PREV_ART,set.PREV_ART||B('PREV_ART'));fill(TAPE_CYCLE,set.TAPE_CYCLE||B('TAPE_CYCLE'));swapObj(DEF_DECO,set.DEF_DECO||B('DEF_DECO'));swapObj(PRICE_LIST,set.PRICE_LIST||B('PRICE_LIST'));
    loadFonts();
    if(typeof drawTabs==='function'){drawTabs();if(typeof renderHeader==='function')renderHeader()}}
  const window_={PAPERS,TABLES,CORNERS,TAPES,ACCENTS,ART_STYLES,TABS,TITLE_FONTS,HAND_FONTS,INKS,DUOS,PENS,COL_IC};

  const cached=()=>{try{return JSON.parse(localStorage.getItem(CK))}catch(e){return null}};
  /* fetch the latest content; redraw if it changed and nothing is being edited */
  async function refresh(force){if(!cloudOn()||(!force&&Date.now()-lastFetch<FRESH))return false;lastFetch=Date.now();
    let raw;try{raw=await Cloud.content()}catch(e){console.warn('content:',e.message);return false}/* offline, or not set up: keep what we have */
    const c=parse(raw),old=cached();
    for(const k in c)if(raw[k]==null&&old?.c?.[k])c[k]=old.c[k];/* a table that couldn't be read this time keeps its last copy */if(old&&JSON.stringify(old.c)===JSON.stringify(c))return false;
    try{localStorage.setItem(CK,JSON.stringify({at:new Date().toISOString(),c}))}catch(e){}
    apply(c);
    const v=location.hash.replace(/^#\/?/,'').split('/')[0],busy=['new','edit'].includes(v)||$('#modal')||$('.askwrap')||$('#cook')||document.body.classList.contains('decorating');
    if(!busy){const y=scrollY;route();scrollTo(0,y)}
    return true}
  function boot(){apply(cached()?.c);if(!cloudOn())return;refresh(true);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh()})}

  return{boot,refresh,apply,parse,BUILT,get cachedAt(){return cached()?.at||''}}})();
