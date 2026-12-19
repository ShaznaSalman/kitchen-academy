/* =========================================================
   COMMUNITY — recipes cooks share with everyone in the app.

   A cook picks a name once ("by Shazna"), then shares any of
   their recipes from ⋯ More. Everyone sees them in "From other
   cooks" on the home page and on #/cooks, can read them and save
   a copy. Only the recipe's words and drawing are shared: never
   photos, the diary or the rest of the journal.
   ========================================================= */
const Community=(()=>{
  const CK='kitchenAcademyCooks',FRESH=5*60e3;let list=null,at=0,loading=null,mine=null;
  const cached=()=>{try{return JSON.parse(localStorage.getItem(CK))||null}catch(e){return null}};
  const shape=r=>({id:r.id,user:r.user_id,rid:r.recipe_id,at:r.updated_at,name:String(r.name||'A shared recipe').slice(0,120),
    art:typeof r.art==='string'&&Object.prototype.hasOwnProperty.call(ART,r.art)?r.art:'dish',cat:String(r.cat||'').slice(0,30),
    cuisine:String(r.cuisine||'').slice(0,40),time:Math.max(0,Math.min(10000,parseInt(r.time)||0)),by:String(r.profiles?.display_name||'a cook').slice(0,40)});
  function all(){if(!list){const c=cached();list=c?.list||[]}return list}
  /* fetch the newest shared recipes (at most every few minutes unless forced) */
  function load(force){if(!cloudOn())return Promise.resolve(all());if(loading)return loading;if(!force&&Date.now()-at<FRESH)return Promise.resolve(all());
    loading=Cloud.community().then(rows=>{list=(rows||[]).map(shape);at=Date.now();try{localStorage.setItem(CK,JSON.stringify({at:new Date().toISOString(),list}))}catch(e){}return list})
      .catch(e=>{console.warn('community:',e.message);return all()}).finally(()=>loading=null);return loading}
  /* which of my recipes are shared: recipe id → shared id */
  async function loadMine(){if(!cloudOn()||!Cloud.user){mine=null;return null}try{const L=await Cloud.myCommunity();mine=Object.fromEntries(L.map(x=>[x.recipe_id,x.id]))}catch(e){}return mine}
  return{all,load,loadMine,get mine(){return mine},stale(){at=0},forget(){mine=null;at=0}}})();

const COOK_ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const cookCard=(c,big)=>`<a class="cookcard${big?' big':''}" href="#/c/${encodeURIComponent(c.id)}" style="--rot:${((hash(c.id)%7)-3)*.8}deg">
  <span class="tape t-${tapeOf(hash(c.id))}"></span><div class="ph">${art(c.art)}</div><b>${esc(c.name)}</b><small>by ${esc(c.by)}</small>
  ${big?`<em>${[c.cuisine,c.time?fmtTime(c.time):''].filter(Boolean).map(esc).join(' · ')}</em>`:''}</a>`;

/* ---------- on the home page: a strip of the newest ---------- */
function drawCooksRow(){const box=$('#cooksRow');if(!box)return;if(!cloudOn()){box.remove();return}
  const paint=()=>{const b=$('#cooksRow');if(!b)return;const L=Community.all();
    b.innerHTML=`<div class="cookshead"><p class="shlbl hand"><b>🌍</b>from other cooks</p>${L.length?`<a class="hand seeall" href="#/cooks">see all ${L.length} →</a>`:''}</div>
      ${L.length?`<div class="cookstrip">${L.slice(0,10).map(c=>cookCard(c)).join('')}</div>`
        :`<p class="hint">No one has shared a recipe yet. Be the first: open one of your recipes, tap <b>⋯ More</b> and choose <b>🌍 Share with everyone</b>.</p>`}`;hydrate(b)};
  paint();Community.load().then(paint)}

/* ---------- #/cooks: everything shared ---------- */
let cookQ='';
function communityPage(el){
  el.innerHTML=`<section class="paper cookspage"><span class="tape t-floral" style="left:42%;--tr:-3deg"></span>
    <h1 class="script">Recipes from other cooks</h1><p class="hand sub">shared by people who use this journal — open one to read it, or save a copy into yours ♡</p>
    <div class="searchline"><span>⌕</span><input id="cq" placeholder="search by dish, cuisine or cook…" value="${esc(cookQ)}" aria-label="Search shared recipes"></div>
    <div class="cooksgrid" id="cooksGrid"><p class="hand">Loading…</p></div>
    <p class="hint">Want to share one of yours? Open it, tap <b>⋯ More</b> and choose <b>🌍 Share with everyone</b>.</p></section>`;
  const paint=()=>{const g=$('#cooksGrid');if(!g)return;const q=cookQ.toLowerCase().trim(),L=Community.all().filter(c=>!q||[c.name,c.cuisine,c.cat,c.by].join(' ').toLowerCase().includes(q));
    g.innerHTML=!cloudOn()?'<p class="hand">Sharing needs cloud sync, which isn’t set up in this copy of the journal.</p>'
      :L.length?L.map(c=>cookCard(c,true)).join(''):`<p class="hand">${q?'Nothing matches — try another word.':'No one has shared a recipe yet.'}</p>`;hydrate(g)};
  $('#cq',el).oninput=e=>{cookQ=e.target.value;paint()};
  if(Community.all().length)paint();Community.load(true).then(paint)}

/* ---------- #/c/<id>: one shared recipe ---------- */
async function communityRecipe(el,id){
  el.innerHTML=`<div class="sharedwrap"><article class="paper sharedpage"><p class="hand">Opening the recipe…</p></article></div>`;
  const fail=t=>{el.innerHTML=`<div class="sharedwrap"><article class="paper sharedpage"><h1 class="script">Oh no!</h1><p class="hand">${t}</p><a class="btn" href="#/cooks">See other cooks’ recipes</a></article></div>`};
  if(!cloudOn())return fail('Shared recipes need cloud sync, which isn’t set up in this copy of the journal.');
  if(!COOK_ID.test(id||''))return fail('That address isn’t quite right.');
  let row;try{row=await Cloud.communityRecipe(id)}catch(x){return fail('Couldn’t open it. Check your connection and try again.')}
  if(location.hash!=='#/c/'+id)return;
  const r=row&&cleanRecipe(row.snapshot);if(!r)return fail('This recipe isn’t shared any more — its cook may have stopped sharing it.');
  const by=String(row.profiles?.display_name||'a cook'),mineToo=Cloud.user&&Cloud.user.id===row.user_id,day=new Date(row.updated_at||row.created_at).toLocaleDateString();
  el.innerHTML=`<div class="sharedwrap"><article class="paper sharedpage"><span class="tape t-gingham" style="--tr:-4deg"></span>
    <p class="hand shby">recipe by <b>${esc(by)}</b> · shared ${esc(day)}</p>
    ${row.hidden?'<p class="hint warnline">Only you can see this: the journal’s owner has hidden it from everyone else.</p>':''}
    <div class="shhero">${art(r.art||'flowers')}</div><h1 class="script">${esc(r.name)}</h1>${r.tagline?`<p class="tagline">${esc(r.tagline)}</p>`:''}
    <p class="meta">${[r.time?'⏱ '+fmtTime(r.time):'','🍽 serves '+r.serves,r.diff,r.cuisine].filter(Boolean).map(esc).join(' · ')}</p>
    ${r.desc?`<p class="desc">${esc(r.desc)}</p>`:''}
    <div class="shcols"><section><h3>Ingredients</h3><ul>${r.ing.map(i=>i[3]?`<li class="ihead">${esc(i[2])}</li>`:`<li>${esc(ingLine(i))}</li>`).join('')}</ul></section>
      <section><h3>Method</h3><ol>${r.steps.map(t=>`<li>${esc(t.t)}${t.w?`<small class="why">${esc(t.w)}</small>`:''}</li>`).join('')}</ol></section></div>
    ${r.notes?`<div class="notes"><h3>Notes</h3><p>${esc(r.notes).replace(/\n/g,'<br>')}</p></div>`:''}
    <div class="row">${mineToo
      ?`<a class="btn primary" href="#/r/${encodeURIComponent(row.recipe_id)}">Open it in my journal</a><button class="btn" id="cmUpd">⟳ Update with my latest version</button><button class="btn" id="cmStop">Stop sharing</button>`
      :`<button class="btn primary" id="cmSave">＋ Save to my journal</button>`}<a class="btn" href="#/cooks">More from other cooks</a></div>${mineToo?'':'<p class="rpline"><button class="linkbtn" id="cmRep">Report this recipe</button></p>'}</article></div>`;
  $('#cmRep',el)&&($('#cmRep',el).onclick=()=>reportModal(row.id,r.name));
  $('#cmSave',el)&&($('#cmSave',el).onclick=()=>{const{by:_,...rest}=r,R={...rest,id:uid('my_'),mine:true,photos:[],from:'by '+by};
    S.mine.push(R);save();toast(`“${R.name}” is in your journal`,'♡');location.hash='#/r/'+R.id});
  $('#cmUpd',el)&&($('#cmUpd',el).onclick=()=>{const mineR=getR(row.recipe_id);if(!mineR)return toast('That recipe isn’t in your journal any more','⚠️');shareEveryone(mineR)});
  $('#cmStop',el)&&($('#cmStop',el).onclick=()=>stopSharing(row.id,r.name,()=>location.hash='#/cooks'))}

/* ---------- sharing one of mine ---------- */
async function cookNameModal(current){return new Promise(res=>{
  const m=modal(`<h2 class="script">🌍 Your cook name</h2><p class="hint">Recipes you share with everyone will say <b>“recipe by …”</b> with this name. Everyone can see it, so use whatever you’re happy with — a first name or a nickname. Your email is never shown.</p>
    <form id="cnF" class="siform"><label class="fl">Cook name<input id="cnI" maxlength="40" required placeholder="e.g. Shazna" value="${esc(current||'')}"></label>
    <p class="sierr" id="cnE" role="alert"></p><button class="btn primary">Save</button></form>`,'cookname');
  let done=false;const fin=v=>{if(done)return;done=true;res(v)};
  const I=$('#cnI',m);I.focus();
  $('#cnF',m).onsubmit=async e=>{e.preventDefault();const v=I.value.replace(/\s+/g,' ').trim();
    if(!v||/[<>]/.test(v))return $('#cnE',m).textContent='Use letters, numbers and spaces (no < or >).';
    try{await Cloud.setName(v);fin(v);closeModal()}catch(x){$('#cnE',m).textContent='Couldn’t save it: '+x.message}};
  const t=setInterval(()=>{if(!document.body.contains(m)){clearInterval(t);fin(null)}},300)})}
async function shareEveryone(r){if(!cloudOn())return;if(!Cloud.user){signInModal(()=>shareEveryone(r));return}
  let name;try{name=await Cloud.myName()}catch(x){return toast('Couldn’t reach the cloud: '+x.message,'⚠️')}
  if(!name){name=await cookNameModal('');if(!name)return}
  const again=Community.mine&&Community.mine[r.id];
  if(!await ask(again?`Update the shared copy of “${r.name}” with your latest version?`
    :`Share “${r.name}” with everyone who uses Kitchen Academy? It will say “recipe by ${name}”. People can read it and save a copy into their own journal. Your photos, diary and the rest of your journal stay private.`,
    {ok:again?'Update it':'Share with everyone',ic:'🌍'}))return;
  try{const id=await Cloud.publish(r.id,cleanRecipe(r));await Community.loadMine();Community.stale();Community.load(true);
    toast(again?'Your shared copy is updated':'Shared with everyone — thank you!','🌍');location.hash='#/c/'+id}
  catch(x){toast('Couldn’t share it: '+x.message,'⚠️')}}
async function stopSharing(id,name,then){
  if(!await ask(`Stop sharing “${name}”? It disappears for everyone. Copies people already saved stay in their journals.`,{ok:'Stop sharing',danger:true,ic:'🌍'}))return;
  try{await Cloud.unpublish(id);await Community.loadMine();Community.stale();Community.load(true);toast('No longer shared','🌍');then&&then()}catch(x){toast(x.message,'⚠️')}}

/* ---------- in My kitchen ---------- */
async function drawMyCommunity(){const box=$('#acCommunity');if(!box)return;
  try{const[name,L]=await Promise.all([Cloud.myName(),Cloud.myCommunity()]);if(!$('#acCommunity'))return;
    box.innerHTML=`<p class="hand cookname">Your cook name: <b>${name?esc(name):'not chosen yet'}</b> <button class="linkbtn" id="acName">${name?'change':'choose one'}</button></p>`+
      (L.length?L.map(s=>`<div class="acshare"><a href="#/c/${encodeURIComponent(s.id)}">${esc(s.name||s.recipe_id)}</a><small>${s.hidden?'hidden by the owner · ':''}${esc(new Date(s.updated_at).toLocaleDateString())}</small><button class="btn sm" data-cstop="${esc(s.id)}" data-cname="${esc(s.name||'')}">stop sharing</button></div>`).join('')
        :'<p class="hint">None yet. Open one of your recipes, tap <b>⋯ More</b> and choose <b>🌍 Share with everyone</b>.</p>');
    $('#acName',box).onclick=async()=>{if(await cookNameModal(name)){toast('Saved — your shared recipes now show it','🌍');Community.stale();drawMyCommunity()}};
    $$('[data-cstop]',box).forEach(b=>b.onclick=()=>stopSharing(b.dataset.cstop,b.dataset.cname,drawMyCommunity))}
  catch(x){box.innerHTML=`<p class="hint">Couldn’t load them (${esc(x.message)}).</p>`}}
