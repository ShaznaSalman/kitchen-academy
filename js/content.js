/* =========================================================
   CONTENT — the things the journal's owner can change in the
   cloud without touching code: built-in recipes, ingredient
   swaps, lessons, cover themes and the dates they show.

   The app ships with its own copy (data.js), so it always
   works. When the cloud is set up, the latest content is
   fetched in the background and kept on this device, so it
   is there straight away next time — even offline.
   ========================================================= */
const Content=(()=>{
  const CK='kitchenAcademyContent',FRESH=10*60e3,ID=/^[A-Za-z0-9_-]{1,80}$/,DAY=/^\d{4}-\d{2}-\d{2}$/;
  let BUILT=null,lastFetch=0;
  const clone=v=>JSON.parse(JSON.stringify(v));
  const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',arr=v=>Array.isArray(v)?v:[],
    int=(v,a,b,d)=>{v=Number(v);return Number.isInteger(v)&&v>=a&&v<=b?v:d},num=v=>v==null||v===''||!Number.isFinite(Number(v))?null:Number(v);

  /* ---------- table rows → the shapes the app uses (anything odd is dropped) ---------- */
  function recipe(r){if(!r||!ID.test(r.id||'')||!str(r.name,120).trim())return null;
    return{id:r.id,cuisine:str(r.cuisine,40),tagline:str(r.tagline,200),art:ART[r.drawing]?r.drawing:'flowers',name:str(r.name,120),emoji:str(r.emoji,16),
      bg:/^#[0-9a-f]{3,8}$/i.test(r.colour||'')?r.colour:'#f3ead6',cat:str(r.category,30),diff:['Easy','Medium','Hard'].includes(r.difficulty)?r.difficulty:'Easy',
      time:int(r.minutes,0,10000,30),serves:int(r.serves,1,100,4),skills:arr(r.skills).map(v=>str(v,60)).filter(Boolean),desc:str(r.description,600),
      ing:arr(r.ingredients).filter(Array.isArray).map(i=>{const o=[num(i[0]),str(i[1],24),str(i[2],240)];if(i[3])o.push(1);return o}).filter(i=>i[2]),
      steps:arr(r.steps).filter(s=>s&&typeof s.t==='string'&&s.t).map(s=>{const o={t:str(s.t,1200)},t=int(s.timer,1,86400,0);if(typeof s.w==='string')o.w=str(s.w,800);if(t)o.timer=t;return o})}}
  const swap=r=>r&&str(r.missing,120)&&str(r.swap,400)?[str(r.missing,120),str(r.swap,400),str(r.icon,16)||'🔄']:null;
  function lesson(r){if(!r||!ID.test(r.id||'')||!str(r.title,80))return null;
    const q=arr(r.quiz).filter(x=>x&&typeof x.q==='string'&&Array.isArray(x.o)&&x.o.length>1).map(x=>{const o=x.o.slice(0,6).map(v=>str(String(v),200));return{q:str(x.q,300),o,a:int(x.a,0,o.length-1,0)}});
    return{id:r.id,ic:str(r.icon,16)||'📘',t:str(r.title,80),p:arr(r.points).map(v=>str(v,400)).filter(Boolean),q}}
  function theme(r){if(!r||!/^[a-z0-9_-]{1,30}$/.test(r.id||'')||!str(r.name,40))return null;const pick=(v,n,f)=>{const a=arr(v).filter(k=>typeof k==='string').slice(0,n);while(a.length<n&&f)a.push(f[a.length]);return a};
    return[r.id,[str(r.name,40),str(r.greeting,120)||'✿ '+r.name,pick(r.tapes,2,['floral','hearts']).map((k,i)=>TAPES[k]?k:['floral','hearts'][i]),pick(r.drawings,3,['cake','flowers','heart']),pick(r.floating,6)]]}
  const dateRow=r=>r&&typeof r.season_id==='string'&&DAY.test(r.starts_on||'')&&(r.ends_on==null||DAY.test(r.ends_on))?{s:r.season_id,from:r.starts_on,to:r.ends_on||r.starts_on,yearly:!!r.every_year,p:int(r.priority,-1000,1000,0)}:null;

  function parse(raw){const L=(rows,f)=>arr(rows).map(f).filter(Boolean);
    return{recipes:L(raw.recipes,recipe),swaps:L(raw.swaps,swap),lessons:L(raw.lessons,lesson),seasons:L(raw.seasons,theme),dates:L(raw.dates,dateRow)}}

  /* ---------- put content in place (an empty table keeps the built-in copy) ---------- */
  const fill=(target,items)=>{target.splice(0,target.length,...items)};
  function apply(c){
    if(!BUILT)BUILT={recipes:clone(RECIPES),swaps:clone(SUBS),lessons:clone(LESSONS),seasons:clone(SEASONS),dates:clone(SEASON_DATES)};
    c=c||{};
    fill(RECIPES,c.recipes?.length?c.recipes:clone(BUILT.recipes));
    fill(SUBS,c.swaps?.length?c.swaps:clone(BUILT.swaps));
    fill(LESSONS,c.lessons?.length?c.lessons:clone(BUILT.lessons));
    const th=c.seasons?.length?Object.fromEntries(c.seasons):clone(BUILT.seasons);
    for(const k of Object.keys(SEASONS))delete SEASONS[k];Object.assign(SEASONS,th);
    if(typeof SEASON_PICK!=='undefined')fill(SEASON_PICK,Object.keys(SEASONS));
    fill(SEASON_DATES,c.dates?.length?c.dates:clone(BUILT.dates))}

  const cached=()=>{try{return JSON.parse(localStorage.getItem(CK))}catch(e){return null}};
  /* fetch the latest content; redraw if it changed and nothing is being edited */
  async function refresh(force){if(!cloudOn()||(!force&&Date.now()-lastFetch<FRESH))return false;lastFetch=Date.now();
    let c;try{c=parse(await Cloud.content())}catch(e){console.warn('content:',e.message);return false}/* tables not set up yet, or offline: keep what we have */
    const old=cached();if(old&&JSON.stringify(old.c)===JSON.stringify(c))return false;
    try{localStorage.setItem(CK,JSON.stringify({at:new Date().toISOString(),c}))}catch(e){}
    apply(c);
    const v=location.hash.replace(/^#\/?/,'').split('/')[0],busy=['new','edit'].includes(v)||$('#modal')||$('.askwrap')||$('#cook')||document.body.classList.contains('decorating');
    if(!busy){const y=scrollY;route();scrollTo(0,y)}
    return true}
  function boot(){apply(cached()?.c);if(!cloudOn())return;refresh(true);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh()})}

  return{boot,refresh,apply,parse,get cachedAt(){return cached()?.at||''}}})();
