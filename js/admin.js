/* =========================================================
   ADMIN — #/admin, for the people listed in app_admins.
   The page itself holds nothing secret: every number and every
   button is checked again by the database.
   ========================================================= */
const Admin=(()=>{let yes=false,who='';
  async function check(){if(!cloudOn()||!Cloud.user){yes=false;who='';return false}if(who===Cloud.user.id)return yes;try{yes=await Cloud.rpc('app_is_admin',{})===true;who=Cloud.user.id}catch(e){yes=false}return yes}
  return{check,get yes(){return yes}}})();

/* the ways in: a button in the header on every page, and one on My kitchen. Only admins ever see them */
async function drawAdminLink(){const yes=await Admin.check();for(const id of['#adminChip','#adminLink']){const b=$(id);if(b)b.hidden=!yes}}

async function adminPage(el){
  const head=s=>`<div class="pagehead"><h1 class="script">Looking after the app</h1><p class="hand sub">${s}</p></div>`;
  const note=t=>{el.innerHTML=head('for admins only')+`<article class="note paper-cream aboutnote"><p>${t}</p></article>`};
  if(!cloudOn())return note('This copy of the app has no cloud.');
  el.innerHTML=head('counting…');
  for(let i=0;i<20&&!Cloud.user;i++)await new Promise(r=>setTimeout(r,150));/* opening the page directly: wait for the sign-in to be remembered */
  if(location.hash.split('/')[1]!=='admin')return;
  if(!Cloud.user){note('Sign in with the admin account to see this page. <button class="btn primary sm" id="adIn">Sign in</button>');$('#adIn').onclick=()=>signInModal(()=>route());return}
  let o,L;try{[o,L]=await Promise.all([Cloud.rpc('admin_overview',{}),Cloud.rpc('admin_shared',{})])}
  catch(x){return note(/Only an admin/.test(x.message)?'You’re signed in as <b class="email">'+esc(Cloud.user.email||'')+'</b>, and that account isn’t an admin yet. Sign in with the admin email, or add this one: see “The admin panel” in BACKEND.md. Then refresh this page.':/PGRST202/.test(x.code||'')?'The admin panel still needs switching on: run 20261221000000_admin.sql in Supabase.':'Couldn’t load the numbers: '+esc(x.message))}
  if(location.hash.split('/')[1]!=='admin')return;
  const N=n=>Number(n||0).toLocaleString(),mb=b=>b/1048576<10?(b/1048576).toFixed(1):Math.round(b/1048576),pc=(a,b)=>b?Math.round(a/b*100)+'%':'0%',days=o.days||[],max=Math.max(4,...days.map(d=>d.n)),step=max<=5?1:Math.ceil(max/4),top=Math.ceil(max/step)*step,
    dayName=(d,o2)=>new Date(d+'T12:00').toLocaleDateString(undefined,o2),long={weekday:'long',day:'numeric',month:'long'},age=o.prices?Math.round((new Date(o.today)-new Date(o.prices))/864e5):null;
  const tile=(n,t,s='')=>`<div class="adtile"><b>${n}</b><span>${t}</span>${s?`<small>${s}</small>`:''}</div>`;
  const health=(ok,t,s)=>`<li class="${ok?'ok':'bad'}"><i aria-hidden="true">${ok?'✓':'!'}</i><span><b>${t}</b><small>${s}</small></span></li>`;
  el.innerHTML=head('how many people use it, and anything that needs you')+`<div class="adgrid">
    <article class="note paper-cream wide"><span class="tape t-gingham"></span><h2>People</h2><p class="hint">Counted by device, so someone with a phone and a laptop counts twice. People who turned counting off aren’t included.</p>
      <div class="adtiles">${tile(N(o.active_today),'today')}${tile(N(o.active_7),'in the last 7 days',`${N(o.new_7)} new`)}${tile(N(o.active_30),'in the last 30 days')}${tile(N(o.devices),'ever',`${pc(o.back,o.devices)} came back another day`)}${tile(N(o.installed),'installed the app')}${tile(N(o.accounts),'accounts',`${N(o.accounts_7)} new this week`)}</div>
      <h3 class="hand adh">Devices each day, last 30 days</h3>
      <div class="adchart"><div class="adgridlines" aria-hidden="true">${Array.from({length:Math.round(top/step)+1},(_,i)=>`<i style="bottom:${i*step/top*100}%"><span>${i*step}</span></i>`).join('')}</div>
        <div class="adbars" id="adBars" role="img" aria-label="Devices each day for the last 30 days. The table below has every number.">${days.map((d,i)=>`<div data-i="${i}"><i style="height:${d.n/top*100}%"></i></div>`).join('')}</div>
        <div class="adtip" id="adTip" hidden></div><div class="adaxis" aria-hidden="true"><span>${days.length?dayName(days[0].d,{day:'numeric',month:'short'}):''}</span><span>${days.length?dayName(days[Math.floor(days.length/2)].d,{day:'numeric',month:'short'}):''}</span><span>today</span></div></div>
      <details class="adtable"><summary class="hand">Show as a table</summary><table class="kittable"><thead><tr><th>Day</th><th>Devices</th></tr></thead><tbody>${[...days].reverse().map(d=>`<tr><td>${dayName(d.d,long)}</td><td>${N(d.n)}</td></tr>`).join('')}</tbody></table></details>
      <p class="adkinds">${['phone','tablet','computer'].map(k=>`<span><b>${N(o.kinds?.[k])}</b> ${k}${o.kinds?.[k]===1?'':'s'}</span>`).join('')}</p></article>
    <article class="note paper-cream"><span class="tape t-dots"></span><h2>What they’ve made</h2><div class="adtiles two">${tile(N(o.recipes),'recipes saved in accounts')}${tile(N(o.shared),'shared with everyone')}${tile(N(o.families),'family cookbooks',`${N(o.family_people)} people`)}${tile(N(o.family_recipes),'family recipes')}</div></article>
    <article class="note paper-cream"><span class="tape t-stripes"></span><h2>Is everything all right?</h2><ul class="adhealth">
      ${health(!Number(o.reports),Number(o.reports)?`${N(o.reports)} report${Number(o.reports)===1?'':'s'} to look at`:'No reports waiting',Number(o.reports)?'See the shared recipes below':'Nobody has reported a recipe')}
      ${health(age!=null&&age<=4,age==null?'No market prices':`Market prices are ${age<=0?'from today':age===1?'1 day old':age+' days old'}`,age!=null&&age<=4?'Updating as they should':'The daily price update isn’t running')}
      ${health(o.db_bytes<400*1048576,`Database: ${mb(o.db_bytes)} MB`,'The free plan holds 500 MB')}${health(o.photo_bytes<800*1048576,`Photos: ${mb(o.photo_bytes)} MB`,'The free plan holds about 1,000 MB')}</ul></article>
    <article class="note paper-cream wide"><span class="tape t-floral"></span><h2>Tell everyone something</h2><p class="hint">It shows at the top of the app, once for each person, the next time they open it.</p>
      ${o.notice?`<p class="adnow"><b>Showing now:</b> ${esc(o.notice)} <button class="linkbtn" id="adOff">take it down</button></p>`:''}
      <form id="adMsg" class="adform"><label class="fl">Message<textarea name="body" rows="2" maxlength="280" required placeholder="e.g. Avurudu recipes are here. Happy New Year!"></textarea></label><button class="btn primary">Show to everyone</button></form></article>
    <article class="note paper-cream wide"><span class="tape t-kraft"></span><h2>Recipes shared with everyone</h2>${L.length?`<ul class="adlist">${L.map(r=>`<li class="${r.hidden?'off':''}${Number(r.reports)?' rep':''}"><div><a href="#/c/${esc(r.id)}"><b>${esc(r.name||'A recipe')}</b></a><small>by ${esc(r.cook)} · ${esc(new Date(r.updated_at).toLocaleDateString())}${r.hidden?' · hidden':''}</small>${(r.reasons||[]).map(x=>`<p class="adwhy"><b>Reported:</b> ${esc((REPORT_WHY.find(w=>w[0]===x.why)||['',x.why])[1])}${x.note?` “${esc(x.note)}”`:''}</p>`).join('')}</div>
      <div class="row">${Number(r.reports)&&!r.hidden?`<button class="btn sm" data-hide="${esc(r.id)}" data-to="false">It’s fine</button>`:''}<button class="btn sm${r.hidden?'':' danger'}" data-hide="${esc(r.id)}" data-to="${!r.hidden}">${r.hidden?'Show again':'Hide it'}</button></div></li>`).join('')}</ul>`:'<p class="hand">Nobody has shared a recipe yet.</p>'}</article></div>`;
  const bars=$('#adBars'),tip=$('#adTip');
  const show=e=>{const b=e.target.closest('[data-i]');$$('.on',bars).forEach(x=>x.classList.remove('on'));if(!b){tip.hidden=true;return}b.classList.add('on');const d=days[b.dataset.i];tip.innerHTML=`<b>${N(d.n)}</b> ${dayName(d.d,long)}`;tip.hidden=false;
    const w=bars.clientWidth,x=b.offsetLeft+b.offsetWidth/2;tip.style.left=bars.offsetLeft+Math.max(80,Math.min(w-80,x))+'px'};
  bars.onpointermove=bars.onpointerdown=show;bars.onpointerleave=()=>{tip.hidden=true;$$('.on',bars).forEach(x=>x.classList.remove('on'))};
  const act=async(f,msg)=>{try{await f();toast(msg,'✓');Updates.load();if(typeof Community!=='undefined')Community.stale();const y=scrollY;await adminPage(el);scrollTo(0,y)}catch(x){toast('That didn’t work: '+x.message,'⚠️')}};
  $('#adMsg').onsubmit=async e=>{e.preventDefault();const t=e.target.elements.body.value.trim();if(!t)return;if(/[<>]/.test(t))return toast('Messages can’t have < or > in them','⚠️');if(await ask(`Show this to everyone who uses the app? “${t}”`,{ok:'Show it',ic:'💌'}))act(()=>Cloud.rpc('admin_notice',{p_body:t}),'Everyone will see it')};
  $('#adOff')&&($('#adOff').onclick=()=>act(()=>Cloud.rpc('admin_notice',{p_body:''}),'Message taken down'));
  $$('[data-hide]',el).forEach(b=>b.onclick=()=>act(()=>Cloud.rpc('admin_hide',{p_recipe:b.dataset.hide,p_hidden:b.dataset.to==='true'}),b.dataset.to==='true'?'Hidden from everyone':'Everyone can see it'))}
