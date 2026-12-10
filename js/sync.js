/* =========================================================
   SYNC — keeps this device's journal and the cloud in step.

   The device stays in charge of the screen, so the journal works
   offline. Changes are found by comparing each recipe (and the
   rest of the journal) with a fingerprint of what was last synced:
     push  → photos first, then changed recipes, then the journal
     pull  → recipes the server stored since last time, then the journal
   Two devices editing the same recipe: the newest edit wins.
   Two devices changing the journal: the two versions are merged.
   ========================================================= */
const Sync=(()=>{
  const MK='kitchenAcademySync',PRE='kitchenAcademyBeforeSync',RKEYS=['mine','edits','look'],ID_OK=/^[A-Za-z0-9_-]{1,80}$/,MAX_ROW=250000;
  let M=read(),scanT=0,pend=false,retryT=0,running=null,again=false,applying=false,status='off',error='',fails=0;const ls=new Set(),photoJobs=new Map();

  function read(){try{return JSON.parse(localStorage.getItem(MK))||{}}catch(e){return{}}}
  const keep=()=>{try{localStorage.setItem(MK,JSON.stringify(M))}catch(e){}};
  const set=(s,e='')=>{status=s;error=e;ls.forEach(f=>{try{f(s,e)}catch(x){}})};

  /* fingerprints: key order is sorted, because the database stores JSON with its own key order */
  const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v??null);
  function fp(v){const s=canon(v);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
    a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
  const GONE='x';/* the fingerprint of a recipe that isn't there */

  /* ---------- the journal, seen as rows ---------- */
  function records(){const out={},at=id=>out[id]||(out[id]={});
    S.mine.forEach(r=>{if(r&&r.id)at(r.id).mine=r});
    for(const[id,r]of Object.entries(S.edits))at(id).edit=r;
    for(const[id,l]of Object.entries(S.look))at(id).look=l;
    return out}
  const journalOf=()=>{const j={};for(const k in S)if(!RKEYS.includes(k))j[k]=S[k];return j};
  function applyRecipe(id,d){const i=S.mine.findIndex(r=>r.id===id);
    if(d&&d.mine&&typeof d.mine==='object'){const r={...d.mine,id};if(i>=0)S.mine[i]=r;else S.mine.push(r)}else if(i>=0)S.mine.splice(i,1);
    if(d&&d.edit&&typeof d.edit==='object')S.edits[id]={...d.edit,id};else delete S.edits[id];
    if(d&&d.look&&typeof d.look==='object')S.look[id]=d.look;else delete S.look[id]}
  function applyJournal(j){if(!j||typeof j!=='object')return;const D=S_DEF();
    for(const k in j)if(!RKEYS.includes(k)&&k in D&&typeof j[k]===typeof D[k]&&Array.isArray(j[k])===Array.isArray(D[k]))S[k]=j[k];
    S.settings={...DEF_SET,...S.settings}}

  /* Two versions of the journal → one, by comparing each with the last version both
     devices agreed on (base): whatever only one side changed is kept; added items from
     both sides are kept, removed items stay removed; counters add up; if both changed
     the same setting, this device's choice wins. */
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v),keyOf=v=>isObj(v)&&v.id!=null?'id:'+v.id:canon(v);
  function merge3(base,a,b,path=''){const ca=canon(a),cb=canon(b);if(ca===cb)return a;const c0=canon(base);
    if(ca===c0)return b;if(cb===c0)return a;
    if(typeof a==='number'&&typeof b==='number'&&/^(pts|cooked)\b/.test(path))return a+b-(typeof base==='number'?base:0);
    if(isObj(a)&&isObj(b)){const o={},B0=isObj(base)?base:{};
      for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const v=merge3(B0[k],a[k],b[k],path?path+'.'+k:k);if(v!==undefined)o[k]=v}return o}
    if(Array.isArray(a)&&Array.isArray(b)){const B0=Array.isArray(base)?base:[],ka=new Map(a.map(v=>[keyOf(v),v])),kb=new Map(b.map(v=>[keyOf(v),v])),k0=new Map(B0.map(v=>[keyOf(v),v])),out=[];
      for(const k of new Set([...ka.keys(),...kb.keys()])){const A=ka.has(k),B=kb.has(k);if(k0.has(k)&&!(A&&B))continue;
        out.push(A&&B?merge3(k0.get(k),ka.get(k),kb.get(k),path):A?ka.get(k):kb.get(k))}return out}
    return a}
  const blankJournal=()=>{const D=S_DEF();RKEYS.forEach(k=>delete D[k]);D.settings={...DEF_SET};return D};

  /* save S without counting it as a new local change, then redraw if it is safe to */
  function commit(){applying=true;try{save()}finally{applying=false}
    const v=location.hash.replace(/^#\/?/,'').split('/')[0],busy=['new','edit'].includes(v)||$('#modal')||$('.askwrap')||document.body.classList.contains('decorating')||document.querySelector('.cook');
    if(busy){toast('Your journal was updated from another device','☁');return}
    const y=scrollY;applySettings();route();scrollTo(0,y)}

  /* ---------- noticing changes ---------- */
  /* called by save(): note when each recipe changed (that time decides which edit wins), then sync */
  function touch(){if(applying||!M.user)return;clearTimeout(scanT);pend=true;scanT=setTimeout(()=>{pend=false;stamp();run()},1200)}
  function stamp(){if(!M.user)return;const R=records(),now=new Date().toISOString();M.h=M.h||{};M.t=M.t||{};
    for(const id in R)if(M.h[id]!==fp(R[id])&&!M.t[id])M.t[id]=now;
    for(const id in M.h)if(!R[id]&&M.h[id]!==GONE&&!M.t[id])M.t[id]=now;keep()}

  /* ---------- the sync round ---------- */
  function run(){if(running){again=true;return running}
    running=(async()=>{
      await null;/* finish only after `running` is set, even when there's nothing to do */
      try{const u=Cloud.user;if(!u){set('off');return}
        if(!navigator.onLine){set('offline');return}
        set('syncing');
        if(M.user!==u.id)await firstSync(u);
        stamp();
        let changed=false;
        await pushPhotos();
        changed=await pushRecipes()||changed;
        changed=await pushJournal()||changed;
        changed=await pullRecipes()||changed;
        changed=await pullJournal()||changed;
        M.last=new Date().toISOString();keep();fails=0;set('ok');
        if(changed)commit();
        tidyPhotos()}
      catch(e){fails++;console.warn('sync:',e);
        if(e.status===401||/JWT|not signed in/i.test(e.message)){set('off');return}
        set(navigator.onLine?'error':'offline',e.message);
        clearTimeout(retryT);retryT=setTimeout(run,Math.min(300000,5000*2**Math.min(fails,6)))}
      finally{running=null;if(again){again=false;setTimeout(run,300)}}})();
    return running}

  /* the first time this account syncs on this device */
  async function firstSync(u){
    const[rj,n]=await Promise.all([Cloud.pullJournal(),Cloud.countRecipes()]),remote=!!rj||n>0,local=hasLocal();let mode='merge';
    if(!remote)mode='upload';
    else if(!local)mode='download';
    else if(M.prev&&M.prev!==u.id)mode=await ask('This device still holds the journal of a different account. Swap it for this account’s journal? (A copy is kept on this device in case you need it back.)',{ok:'Use this account’s journal',no:'Put them together',ic:'☁'})?'download':'merge';
    else mode=await ask(`Your account already has a journal (${n} recipe${n===1?'':'s'}), and this device has one too. Put them together? Nothing is lost either way — a copy of this device’s journal is kept.`,{ok:'Put them together',no:'Use the account’s journal',ic:'☁'})?'merge':'download';
    M={user:u.id,h:{},t:{},rc:null,jAt:null,jh:null,jb:null,up:{}};
    if(mode==='download'){
      try{localStorage.setItem(PRE,JSON.stringify({saved:new Date().toISOString(),state:S}))}catch(e){}
      const D=S_DEF();for(const k in D)S[k]=D[k];S.settings={...DEF_SET};
      M.jh=fp(journalOf())/* a blank journal: let the account's one replace it */}
    keep()}
  const hasLocal=()=>S.mine.length||Object.keys(S.edits).length||Object.keys(S.look).length||S.fav.length||Object.keys(S.cooked).length||Object.keys(S.diary).length||S.cols.length||S.list.length||S.pts>0;

  /* ---------- push ---------- */
  async function pushPhotos(){M.up=M.up||{};
    for(const ref of photoRefs()){if(M.up[ref])continue;let b=memImg.get(ref);if(!b)try{b=await IDB.get(ref)}catch(e){}if(!b)continue;
      if(typeof b==='string')b=await(await fetch(b)).blob();
      await Cloud.uploadPhoto(ref,b);M.up[ref]=1;keep()}}

  async function pushRecipes(){const R=records(),rows=[];let changed=false;
    for(const id in M.t){if(!ID_OK.test(id))continue;const d=R[id]||null,h=d?fp(d):GONE;
      if(h===(M.h[id]??GONE)){delete M.t[id];continue}
      if(d&&canon(d).length>MAX_ROW){console.warn('sync: recipe too large to sync',id);continue}
      rows.push({id,data:d,deleted:!d,client_updated_at:M.t[id],_h:h})}
    for(let i=0;i<rows.length;i+=100){const batch=rows.slice(i,i+100),sent=new Map(batch.map(r=>[r.id,r]));
      const back=await Cloud.pushRecipes(batch.map(({_h,...r})=>r));
      for(const row of back||[]){const mine=sent.get(row.id);if(!mine)continue;const sh=row.deleted?GONE:fp(row.data);
        if(sh!==mine._h){/* a newer edit from another device won */
          const now=records()[row.id];if((now?fp(now):GONE)!==mine._h)continue;/* edited again meanwhile: next round */
          applyRecipe(row.id,row.deleted?null:row.data);changed=true}
        M.h[row.id]=sh;if(M.t[row.id]===mine.client_updated_at)delete M.t[row.id]}
      keep()}
    return changed}

  async function pushJournal(){let changed=false;
    for(let tries=0;tries<3;tries++){const j=journalOf(),h=fp(j);if(h===M.jh)return changed;
      const r=await Cloud.pushJournal(j,M.jAt);if(!r)throw Error('The journal didn’t save');
      if(r.applied){M.jAt=r.updated_at;M.jh=h;M.jb=j;keep();return changed}
      /* someone else saved first: merge theirs into ours and try again */
      applyJournal(merge3(M.jb||blankJournal(),j,r.data||{}));M.jAt=r.updated_at;M.jb=r.data||{};changed=true;keep()}
    return changed}

  /* ---------- pull ---------- */
  async function pullRecipes(){
    const since=M.rc?new Date(new Date(M.rc).getTime()-120000).toISOString():null;/* a little overlap, so nothing slips between */
    const rows=await Cloud.pullRecipes(since),R=records();let changed=false;
    for(const row of rows){const sh=row.deleted?GONE:fp(row.data),known=M.h[row.id]??GONE,local=R[row.id]?fp(R[row.id]):GONE;
      if(!M.rc||new Date(row.updated_at)>new Date(M.rc))M.rc=row.updated_at;
      if(sh===known)continue;
      if(local!==known&&M.t[row.id])continue;/* changed here too and not sent yet: next push decides */
      applyRecipe(row.id,row.deleted?null:row.data);M.h[row.id]=sh;changed=true}
    keep();return changed}

  async function pullJournal(){const r=await Cloud.pullJournal();if(!r||r.updated_at===M.jAt)return false;
    if(fp(journalOf())!==M.jh){await pushJournal();return true}/* changed on both: pushJournal merges */
    applyJournal(r.data);M.jAt=r.updated_at;M.jh=fp(journalOf());M.jb=r.data;keep();return true}

  /* ---------- photos made on another device arrive when first shown ---------- */
  function fetchPhoto(ref){if(!Cloud.ready||!Cloud.user||!/^img_[A-Za-z0-9_]+$/.test(ref))return Promise.resolve(null);
    if(!photoJobs.has(ref))photoJobs.set(ref,(async()=>{try{const b=await Cloud.downloadPhoto(ref);if(!b)return null;
        try{await IDB.put(ref,b)}catch(e){memImg.set(ref,b)}M.up=M.up||{};M.up[ref]=1;keep();return b}
      catch(e){return null}finally{setTimeout(()=>photoJobs.delete(ref),30000)}})());
    return photoJobs.get(ref)}

  /* once a day, remove cloud photos nothing uses any more (older than two days, so a photo
     just added on another device is never caught before its recipe arrives) */
  async function tidyPhotos(){if(M.tidy&&Date.now()-M.tidy<864e5)return;M.tidy=Date.now();keep();
    try{const used=new Set(photoRefs()),old=Date.now()-2*864e5,files=await Cloud.listPhotos();
      const gone=files.filter(f=>!used.has(f.name)&&new Date(f.created_at||0).getTime()<old).map(f=>f.name);
      if(gone.length){await Cloud.removePhotos(gone);gone.forEach(r=>delete M.up[r]);keep()}}catch(e){console.warn('sync: tidy',e)}}

  /* ---------- signing in and out ---------- */
  function start(){if(!Cloud.ready)return;
    Cloud.onUser(u=>{if(u)run();else{set('off')}});
    addEventListener('online',()=>run());addEventListener('offline',()=>set(Cloud.user?'offline':'off'));
    let lastFocus=0;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-lastFocus>20000){lastFocus=Date.now();run()}});
    setInterval(()=>{if(document.visibilityState==='visible'&&Cloud.user&&!running)run()},90000);
    Cloud.init().then(u=>{if(u)run()}).catch(e=>{console.warn('cloud:',e);set('error',e.message);if(/sign-in link/.test(e.message)&&typeof toast==='function')setTimeout(()=>toast(e.message,'⚠️'),600)})}

  async function signOut(clearDevice){await Cloud.signOut();M={prev:M.user};keep();set('off');
    if(clearDevice){try{for(const k of await IDB.keys())await IDB.del(k)}catch(e){}localStorage.removeItem(KEY);localStorage.removeItem(PRE);localStorage.removeItem(MK);location.hash='#/';location.reload()}}
  function forget(){M={};keep();localStorage.removeItem(PRE)}

  const before=()=>{try{return JSON.parse(localStorage.getItem(PRE))}catch(e){return null}};
  function restoreBefore(){const b=before();if(!b||!b.state)return false;const st=b.state,D=S_DEF();
    /* bring the old device journal back next to the account's: recipes and journal merged in */
    for(const r of st.mine||[])if(!S.mine.some(x=>x.id===r.id))S.mine.push(r);
    S.edits={...(st.edits||{}),...S.edits};S.look={...(st.look||{}),...S.look};
    const j={};for(const k in D)if(!RKEYS.includes(k))j[k]=k in st?st[k]:D[k];applyJournal(merge3(blankJournal(),journalOf(),j));
    localStorage.removeItem(PRE);save();return true}

  return{start,touch,run,fetchPhoto,signOut,forget,restoreBefore,before,
    on:f=>{ls.add(f);return()=>ls.delete(f)},
    /* resolves once nothing is waiting to sync */
    async settled(){for(;;){await new Promise(r=>setTimeout(r,200));if(!running&&!pend&&!again)return status}},
    get status(){return status},get error(){return error},get last(){return M.last||''},
    /* for tests */
    _:{merge3,blankJournal,fp,records,journalOf,get M(){return M}}}})();
