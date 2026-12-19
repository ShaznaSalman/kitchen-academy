/* =========================================================
   FAMILY — one cookbook a whole family can add to and change.

   Family recipes sit on the same table as everyone's own. When a
   library recipe is in the family cookbook, the family's version
   shows instead of the original. Changes are kept on this device
   first and sent when there's a connection; if someone else got
   there first, you choose which version to keep (the other stays
   under "earlier versions"). Photos stay private to each person.
   ========================================================= */
const Family=(()=>{
  const FK='kitchenAcademyFamily',blank=()=>({user:'',group:null,rows:{},rev:0,queue:{}});
  let F=read(),busy=null,again=false,unlisten=null,error='',memo=null;const subs=new Set();
  function read(){try{return{...blank(),...JSON.parse(localStorage.getItem(FK)||'{}')}}catch(e){return blank()}}
  const keep=()=>{memo=null;try{localStorage.setItem(FK,JSON.stringify(F))}catch(e){}};
  const tell=()=>subs.forEach(f=>{try{f()}catch(e){console.warn(e)}});
  /* what may go into (and come out of) the family cookbook: the recipe's words, drawing and meal types */
  const clean=x=>{const r=cleanRecipe(x);if(!r)return null;delete r.by;r.tags=(Array.isArray(x.tags)?x.tags:[]).filter(t=>typeof t==='string').slice(0,12).map(t=>t.slice(0,30));return r};
  const same=(a,b)=>Sync._.fp(clean(a))===Sync._.fp(clean(b));
  const live=id=>{const q=F.queue[id],r=F.rows[id];if(q)return q.del?null:q.data;return r&&!r.deleted?r.data:null};
  const mine=id=>(S.famPhotos||{})[id]||{};
  const ids=()=>F.group?[...new Set([...Object.keys(F.rows),...Object.keys(F.queue)])].filter(live):[];
  /* every family recipe, in the shape the rest of the app uses (with this person's own photos on it) */
  function all(){if(memo)return memo;memo=new Map();for(const id of ids()){const d=clean(live(id));if(d)memo.set(id,{...d,id,fam:true,mine:!isBuiltIn(id),photos:mine(id).photos||[],captions:mine(id).captions||{}})}return memo}
  const get=id=>all().get(id)||null;
  /* a private copy on this device, so nothing is lost when someone leaves */
  function toPrivate(id,d){const R={...clean(d),id,photos:mine(id).photos||[],captions:mine(id).captions||{}};
    if(isBuiltIn(id)){if(!S.edits[id])S.edits[id]=R}else{R.mine=true;const i=S.mine.findIndex(r=>r.id===id);if(i>=0)S.mine[i]={...S.mine[i],...R};else S.mine.push(R)}}
  /* keep: 'all' when leaving, 'mine' when removed by someone, 'unsent' when signing out (the rest comes back on signing in), 'none' for a different person */
  function reset(how){if(F.group&&how!=='none'){const me=F.user;for(const id of ids())if(how==='all'||F.queue[id]||(how==='mine'&&F.rows[id]?.created_by===me))toPrivate(id,live(id));save()}
    F=blank();keep();unlisten&&unlisten();unlisten=null;error='';tell()}

  function take(row){const id=row.recipe_id;F.rows[id]={data:row.data,deleted:row.deleted,version:row.version,created_by:row.created_by,created_name:row.created_name,created_at:row.created_at,updated_by:row.updated_by,updated_name:row.updated_name,updated_at:row.updated_at}}
  async function send(){for(const id of Object.keys(F.queue)){const q=F.queue[id];
      let a;try{a=q.del?await Cloud.famRemove(id):await Cloud.famSave(id,q.data,q.base??null)}
      catch(e){if(!/^(22|23|54|P0)/.test(e.code||''))throw e;/* no connection, or not in the family: try again later */
        /* the database won't take this one: keep it as a private copy, and carry on with the others */
        if(F.queue[id]===q){delete F.queue[id];if(!q.del){toPrivate(id,q.data);save()}keep();toast(`“${clean(q.data||{name:'That recipe'}).name}” couldn’t go in the family cookbook, so it’s saved just for you`,'⚠️')}continue}
      if(F.queue[id]!==q){if(a.saved&&F.queue[id]){take(a.row);F.queue[id].base=a.row.version;keep()}continue}/* changed again meanwhile: goes next time */
      if(a.saved){if(a.row)take(a.row);delete F.queue[id];keep();continue}
      /* someone else changed it first */
      const was=F.rows[id];take(a.row);const name=clean(q.data).name,who=a.row.updated_name,gone=a.row.deleted;
      if(!gone&&same(a.row.data,q.data)){delete F.queue[id];keep();continue}
      const yes=await ask(gone?`${who} took “${name}” out of the family cookbook while you were changing it. Put it back with your changes?`
        :`${who} changed “${name}” too. Keep your version? ${who}’s will stay under “earlier versions”.`,{ok:gone?'Put it back':'Keep mine',no:gone?'Leave it out':`Use ${who}’s`,ic:'👪'});
      if(F.queue[id]!==q)continue;
      if(yes)q.base=gone?null:a.row.version;else delete F.queue[id];
      keep();if(yes)again=true;if(!was&&!yes)tell()}}
  async function pull(){const first=!F.rev,news=[];
    for(;;){const rows=await Cloud.famPull(F.group.id,F.rev);
      for(const r of rows){const old=F.rows[r.recipe_id];if(!first&&r.updated_by!==F.user&&(!old||old.version<r.version))news.push(r);if(!old||old.version<=r.version)take(r);F.rev=Math.max(F.rev,Number(r.rev))}
      keep();if(rows.length<200)break}
    return news}
  function run(){if(!cloudOn()||!Cloud.user)return Promise.resolve();if(busy){again=true;return busy}
    return busy=(async()=>{await null;let news=[];
      try{const u=Cloud.user.id;if(F.user&&F.user!==u)reset('none');
        do{again=false;const g=await Cloud.famGroup(u);
          if(!g){if(F.group){const n=F.group.name;reset('mine');toast(`You’re no longer in “${n}”. Recipes you added are still in your journal.`,'👪')}F.user=u;keep();break}
          if(F.group&&F.group.id!==g.id)reset('mine');
          F.user=u;F.group=g;keep();await send();news.push(...await pull())}while(again);
        error='';if(F.group&&!unlisten)unlisten=Cloud.famListen(F.group.id,()=>setTimeout(run,300))}
      catch(e){error=/PGRST20[25]|42P01/.test(e.code||'')?'setup':e.message||'no connection';console.warn('family:',e.message)}
      finally{busy=null}
      if(news.length){const n=news.length,r=news[n-1];toast(n===1?`${r.updated_name} ${r.deleted?'took out':'changed'} “${String(r.data?.name||'a recipe').slice(0,60)}”`:`${n} family recipes changed`,'👪')}
      tell();return news})()}

  /* put a recipe (new, or changed) into the cookbook. base: the version it was changed from */
  function put(r,base){const d=clean(r);if(!d||!F.group)return;S.famPhotos={...(S.famPhotos||{}),[r.id]:{photos:r.photos||[],captions:r.captions||{}}};
    const now=live(r.id);if(!now||!same(now,d)){const q=F.queue[r.id],row=F.rows[r.id];F.queue[r.id]={data:d,base:q?q.base??null:row?(row.deleted?null:base||row.version):null}}
    keep();save();tell();run()}
  function remove(id){const q=F.queue[id];if(q&&!F.rows[id])delete F.queue[id];else F.queue[id]={del:true};keep();tell();run()}

  function start(){if(!cloudOn())return;
    Cloud.onUser((u,ev)=>{if(u)run();else if(ev==='SIGNED_OUT')reset('unsent')});if(Cloud.user)run();
    addEventListener('online',run);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')run()});
    setInterval(()=>{if(document.visibilityState==='visible'&&F.group)run()},60000)}
  return{_reset:reset,start,run,put,remove,get,all,clean,same,on:f=>subs.add(f),
    get group(){return F.group},get error(){return error},get user(){return F.user},has:id=>!!get(id),info:id=>F.rows[id]||null,waiting:id=>id?!!F.queue[id]:Object.keys(F.queue).length,version:id=>F.rows[id]?.version||null,
    async create(name,me){await Cloud.famCreate(name,me);await run()},async join(code,me){await Cloud.famJoin(code,me);await run()},
    async leave(keepAll){await run();await Cloud.famLeave();reset(keepAll?'all':'mine')},
    async refreshGroup(){F.group=await Cloud.famGroup(Cloud.user.id);keep();tell()}}})();

const famAgo=iso=>{const t=ago(iso);return/\d{4}/.test(t)?'on '+t:t};
/* "added by Amma · changed by Dila, 2 hr ago" */
function famBy(id){const i=Family.info(id);if(!i)return'added by you · waiting to send';const me=n=>n===i.created_name&&i.created_by===Family.user||n===i.updated_name&&i.updated_by===Family.user;
  return`added by ${i.created_by===Family.user?'you':esc(i.created_name)}`+(i.version>1?` · changed by ${i.updated_by===Family.user?'you':esc(i.updated_name)} ${esc(famAgo(i.updated_at))}`:` ${esc(famAgo(i.created_at))}`)+(Family.waiting(id)?' · <b>waiting to send</b>':'')}
/* the line under a recipe's title */
function famLine(r){if(!Family.has(r.id))return'';
  if(S.edits[r.id])return`<p class="famline">${art('familybook')}<span>This is your private version. Your family has its own. <button class="linkbtn" id="famUse">Use the family’s version</button></span></p>`;
  return`<p class="famline">${art('familybook')}<span>family recipe, ${famBy(r.id)} ${Family.version(r.id)>1?'<button class="linkbtn" id="famHist">earlier versions</button>':''}</span></p>`}
/* the button next to "I made this": add it, or (once it's in) open the cookbook */
function famButton(r){if(!cloudOn()||Family.error==='setup')return'';
  return Family.has(r.id)&&!S.edits[r.id]?`<a class="btn fambtn in" id="famBtn" href="#/family">${dz('family')}<span>In family book</span></a>`:`<button class="btn fambtn" id="famBtn">${dz('family')}<span>${Family.has(r.id)?'Share my version':'Add to family'}</span></button>`}
function bindFamLine(r){const fb=$('#famBtn');if(fb&&fb.tagName==='BUTTON')fb.onclick=()=>famAdd(r);$('#famHist')?.addEventListener('click',()=>famHistory(r));
  $('#famUse')?.addEventListener('click',async()=>{if(!await ask('Show the family’s version instead of yours? Your private changes to this recipe are removed.',{ok:'Use the family’s',ic:'👪'}))return;delete S.edits[r.id];save();route()})}
async function famHistory(r){const m=modal(`<h2 class="script">Earlier versions</h2><p class="hint">${esc(r.name)}</p><div id="fhL" class="famlist"><p class="hand">Loading…</p></div>`,'');
  let L;try{L=await Cloud.famHistory(Family.group.id,r.id)}catch(e){$('#fhL',m).innerHTML='<p class="hand">Couldn’t load them. Check your connection and try again.</p>';return}
  $('#fhL',m).innerHTML=L.map((h,i)=>{const d=Family.clean(h.data);return`<details class="famver"><summary><b>${esc(h.saved_name)}</b> ${esc(new Date(h.saved_at).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}))}</summary>
    <p>${d.ing.map(x=>esc(ingLine(x))).join(', ')}</p><ol>${d.steps.map(s=>`<li>${esc(s.t)}</li>`).join('')}</ol>${d.notes?`<p>${esc(d.notes)}</p>`:''}<button class="btn sm" data-back="${i}">Put this version back</button></details>`}).join('')||'<p class="hand">This is the first version.</p>';
  $$('[data-back]',m).forEach(b=>b.onclick=()=>{const cur=Family.get(r.id);Family.put({...Family.clean(L[b.dataset.back].data),id:r.id,photos:cur?.photos,captions:cur?.captions});closeModal();route();toast('That version is back for everyone','👪')})}

/* move one of mine (or my version of a library recipe) into the family cookbook */
let famWant='';/* a recipe someone wanted to add before they had a family: it goes in as soon as they do */
async function famAdd(r){if(!Cloud.user)return signInModal(()=>Family.run().then(()=>famAdd(r)));
  if(!Family.group){famWant=r.id;location.hash='#/family';return toast(`Start or join a family cookbook, and “${r.name}” goes in it`,'👪')}
  if(Family.has(r.id)&&!await ask(`Your family already has its own “${r.name}”. Replace it with yours? The old one stays under “earlier versions”.`,{ok:'Use mine',ic:'👪'}))return;
  Family.put(r,Family.version(r.id));delete S.edits[r.id];save();route();toast(`“${r.name}” is in the family cookbook`,'👪')}
async function famTakeOut(r){if(!await ask(`Take “${r.name}” out of the family cookbook? It goes for everyone in your family${isBuiltIn(r.id)?', and the original recipe comes back':''}.`,{ok:'Take it out',danger:true,ic:'👪'}))return;
  const lib=isBuiltIn(r.id)||S.mine.some(x=>x.id===r.id);Family.remove(r.id);closeModal();if(lib)route();else location.hash='#/family';toast('Taken out of the family cookbook','👪')}

/* pick several recipes at once from the cookbook's own page */
function famPicker(){const m=modal(`<h2 class="script">Add recipes</h2><input class="lined" id="fpQ" placeholder="find a recipe…" aria-label="Find a recipe"><div class="fplist" id="fpL"></div><div class="row"><button class="btn primary" id="fpGo" disabled>Add</button></div>`,'fampick');
  const on=new Set(),pool=allRecipes().filter(r=>!Family.has(r.id)).sort((a,b)=>a.name.localeCompare(b.name)),go=$('#fpGo',m);
  const draw=()=>{const q=$('#fpQ',m).value.toLowerCase().trim(),L=pool.filter(r=>!q||[r.name,r.cat,r.cuisine].join(' ').toLowerCase().includes(q));
    $('#fpL',m).innerHTML=L.map(r=>`<label class="fprow"><input type="checkbox" value="${esc(r.id)}"${on.has(r.id)?' checked':''}><span class="fppic">${art(r.art||'dish')}</span><span><b>${esc(r.name)}</b><small>${[r.cat,r.cuisine].filter(Boolean).map(esc).join(' · ')}</small></span></label>`).join('')||'<p class="hand">Nothing matches.</p>'};
  $('#fpQ',m).oninput=draw;$('#fpL',m).onchange=e=>{const v=e.target.value;e.target.checked?on.add(v):on.delete(v);go.disabled=!on.size;go.textContent=on.size?`Add ${on.size} recipe${on.size===1?'':'s'}`:'Add'};
  go.onclick=()=>{for(const id of on){const r=getR(id);if(r){Family.put(r);delete S.edits[id]}}save();closeModal();route();toast(`${on.size} recipe${on.size===1?'':'s'} added to the family cookbook`,'👪')};draw();$('#fpQ',m).focus()}

/* ---------- on the home page ---------- */
const famCard=(title,line,pics,tag)=>`<a class="famcard paper paper-cream" href="#/family"><span class="tape t-gingham"></span><span class="fampic">${art('familybook')}</span>
  <span class="famtxt"><small class="hand">our family cookbook</small><b class="script">${title}</b><em class="hand">${line}</em></span>
  <span class="famfan" aria-hidden="true">${pics.map((k,i)=>`<i style="--i:${i-(pics.length-1)/2}">${art(k)}</i>`).join('')}</span>${tag?`<span class="famcount washi small t-floral">${tag}</span>`:''}</a>`;
function drawFamRow(){const b=$('#famRow');if(!b)return;if(!cloudOn()||Family.error==='setup'){b.hidden=true;return}b.hidden=false;const g=Family.group,n=Family.all().size;
  if(!g){b.innerHTML=famCard('Start a family cookbook','one book of recipes that your whole family can add to and change',['cake','ricecurry','cookies']);return}
  const last=[...Family.all().keys()].map(id=>[id,Family.info(id)]).filter(x=>x[1]).sort((a,c)=>c[1].updated_at.localeCompare(a[1].updated_at))[0];
  const pics=[...Family.all().entries()].sort((a,c)=>String(Family.info(c[0])?.updated_at||'~').localeCompare(String(Family.info(a[0])?.updated_at||'~'))).slice(0,3).map(x=>x[1].art||'dish');
  b.innerHTML=famCard(esc(g.name),last?`${last[1].updated_by===Family.user?'you':esc(last[1].updated_name)} ${last[1].version>1?'changed':'added'} ${esc(Family.get(last[0]).name)}, ${esc(famAgo(last[1].updated_at))}`:'no recipes yet: add your first one',pics,`${n} recipe${n===1?'':'s'}`)}

/* ---------- #/family ---------- */
function familyPage(el){
  const head=(t,s)=>`<div class="pagehead"><h1 class="script">${t}</h1><p class="hand sub">${s}</p></div>`,g=Family.group;
  if(!cloudOn()){el.innerHTML=head('Family cookbook','this copy of the journal has no cloud sync');return}
  if(Family.error==='setup'){el.innerHTML=head('Family cookbook','almost ready')+`<article class="note paper-cream famnote"><p>The family cookbook still needs switching on in the database. If this is your app, run <b>20261220000000_family_cookbook.sql</b> in Supabase.</p></article>`;return}
  if(!Cloud.user&&!g){el.innerHTML=head('Family cookbook','one cookbook the whole family can add to and change')+`<article class="note paper-cream famnote"><h2>How it works</h2><ul class="famhow"><li>Everyone in the family sees the same recipes, on their own phone or laptop.</li><li>Anyone can change one, and it says who did.</li><li>Library recipes can have your family’s own version.</li></ul>
      <div class="row"><button class="btn primary" id="fmIn">Sign in to start</button></div></article>`;$('#fmIn').onclick=()=>signInModal(()=>Family.run().then(()=>route()));return}
  if(!g){el.innerHTML=head('Family cookbook','one cookbook the whole family can add to and change')+`<div class="famtwo">
      <article class="note paper-cream"><span class="tape t-gingham"></span><h2>Start one</h2><form id="fmNew" class="siform"><label class="fl">Name of the cookbook<input name="fam" required maxlength="60" placeholder="e.g. Perera family"></label><label class="fl">What they call you<input name="who" required maxlength="40" placeholder="e.g. Amma"></label><button class="btn primary">Start our cookbook</button></form></article>
      <article class="note paper-cream"><span class="tape t-floral"></span><h2>Join one</h2><form id="fmJoin" class="siform"><label class="fl">Invite code<input name="code" required maxlength="20" autocomplete="off" autocapitalize="characters" placeholder="ABCDE-FGHJK"></label><label class="fl">What they call you<input name="who" required maxlength="40" placeholder="e.g. Dila"></label><button class="btn primary">Join</button></form></article></div><p class="sierr famerr" id="fmErr" role="alert">${Family.error&&Family.error!=='setup'?esc('Couldn’t reach the cloud: '+Family.error):''}</p>`;
    const go=(f,fn)=>f.onsubmit=async e=>{e.preventDefault();$('#fmErr').textContent='';$$('button',f).forEach(b=>b.disabled=true);try{await fn(f.elements);const w=famWant&&getR(famWant);famWant='';route();if(w&&Family.group)famAdd(w)}catch(x){const t=$('#fmErr');if(t)t.textContent=/family_(group|member)_name/.test(x.message)?'Names can’t be blank or have < or > in them.':x.message;$$('button',f).forEach(b=>b.disabled=false)}};
    go($('#fmNew'),v=>Family.create(v.fam.value.trim(),v.who.value.trim()));go($('#fmJoin'),v=>Family.join(v.code.value,v.who.value.trim()));return}
  const L=[...Family.all().values()].sort((a,b)=>a.name.localeCompare(b.name)),me=(g.people||[]).find(p=>p.user_id===Family.user),code=g.invite_code.slice(0,5)+'-'+g.invite_code.slice(5);
  el.innerHTML=head(esc(g.name),`${L.length} recipe${L.length===1?'':'s'}, ${g.people.length} ${g.people.length===1?'person':'people'}`)+
    (Family.error?`<p class="hand famoff">No connection right now. ${Family.waiting()?`${Family.waiting()} change${Family.waiting()===1?'':'s'} will be sent later.`:'You can still read everything.'}</p>`:'')+
    (L.length?`<div class="row famadd"><button class="btn primary" id="fmAdd">＋ Add recipes</button></div><div class="famgrid">${L.map(r=>`<div>${polaroid(S.edits[r.id]||r)}<p class="famby">${famBy(r.id)}</p></div>`).join('')}</div>`
      :`<article class="note paper-cream famnote"><h2>Add your first recipe</h2><p>Choose some here, or open any recipe and tap <b>👪 Add to family</b>.</p><div class="row"><button class="btn primary" id="fmAdd">Choose recipes</button><a class="btn" href="#/new">Write a new one</a></div></article>`)+
    `<article class="note paper-cream famnote"><span class="tape t-gingham"></span><h2>Who’s in it</h2><ul class="fampeople">${g.people.map(p=>`<li><b>${esc(p.name)}</b>${p.user_id===Family.user?' (you)':''}${p.owner?' <small>runs it</small>':''}${me?.owner&&p.user_id!==Family.user?` <button class="linkbtn" data-out="${p.user_id}" data-n="${esc(p.name)}">remove</button>`:''}</li>`).join('')}</ul>
      <p class="famcode">Invite code <b>${esc(code)}</b> <button class="btn sm" id="fmCopy">Copy</button></p><p class="hint">Anyone with this code can join, and can add and change recipes. ${me?.owner?'<button class="linkbtn" id="fmNewCode">Make a new code</button>':''}</p>
      <p class="hint">Photos stay private: your family sees the words and the drawing.</p><button class="linkbtn" id="fmLeave">Leave this cookbook</button></article>`;
  const safe=f=>async()=>{try{await f()}catch(x){toast(x.message,'⚠️')}};
  $('#fmAdd').onclick=famPicker;
  $('#fmCopy').onclick=async()=>{try{await navigator.clipboard.writeText(code);toast('Invite code copied','👪')}catch(e){prompt('Copy this code:',code)}};
  $('#fmNewCode')&&($('#fmNewCode').onclick=safe(async()=>{if(!await ask('Make a new invite code? The old one stops working. People already here stay.',{ok:'New code',ic:'👪'}))return;await Cloud.famNewCode();await Family.refreshGroup();route()}));
  $$('[data-out]',el).forEach(b=>b.onclick=safe(async()=>{if(!await ask(`Remove ${b.dataset.n} from the family cookbook? The invite code changes too.`,{ok:'Remove',danger:true,ic:'👪'}))return;await Cloud.famKick(b.dataset.out);await Family.refreshGroup();route()}));
  $('#fmLeave').onclick=safe(async()=>{if(!await ask(g.people.length===1?'You’re the only one here, so leaving closes this cookbook for good. Your recipes are copied into your own journal.':'Leave this cookbook? Copies of its recipes stay in your own journal, but you won’t get changes any more.',{ok:'Leave',danger:true,ic:'👪'}))return;await Family.leave(true);route();toast('You left the cookbook. Its recipes are in your journal.','👪')});
  $$('[data-fav]',el).forEach(x=>x.onclick=e=>{e.preventDefault();toggleFav(x.dataset.fav);route()});$$('[data-bmk]',el).forEach(x=>x.onclick=e=>{e.preventDefault();colPicker(getR(x.dataset.bmk),()=>{})})}

/* redraw what's on screen when the family changes something, but never while someone is busy */
Family.on(()=>{drawFamRow();const v=location.hash.replace(/^#\/?/,'').split('/')[0];
  if(['new','edit'].includes(v)||$('#modal')||$('.askwrap')||$('.cook')||document.body.classList.contains('decorating')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  if(v===''&&$('#board'))drawBoard();else if(v==='r'||v==='family'){const y=scrollY;route();scrollTo(0,y)}});
