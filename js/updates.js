/* =========================================================
   UPDATES — telling people what's new, and counting visits.

   One strip of paper under the header shows, in this order:
     1. a new version has arrived while the app was open → Refresh
     2. a message from the admin panel → shown once per device
     3. what's new in this version → shown once, not to newcomers

   Counting: a random number for this device and the day it opened
   the app. No name, email, recipes or place. People can turn it
   off on the About & privacy page, which also deletes the count.
   ========================================================= */
/* newest first. Add one when you release something people should know about (and change VERSION in sw.js) */
const NEWS=[
  {id:'2026-12-19',title:'New in your recipe journal',items:['22 new little bites: mini pancakes with all their toppings, and finger foods for parties','A family cookbook that your whole family can add to and change','A phone version with all the drawings, stickers and buttons','Bigger text, an easier font and stronger contrast: tap AA at the top','Reporting a shared recipe that isn’t right']}
];
const Updates=(()=>{
  const NK='kitchenNews',MK='kitchenMessage',DK='kitchenDevice',OFF='kitchenNoCount';
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  /* someone who has been here before, seen before anything new is saved */
  const returning=!!(get('kitchenAcademy')||get(NK)||('serviceWorker' in navigator&&navigator.serviceWorker.controller));
  let ready=false,message=null;
  function next(){
    if(ready)return{icon:'🎉',html:'<b>A new version is ready.</b> Refresh to get it. Nothing you’ve saved is lost.',act:'Refresh',go:()=>location.reload(),shut:()=>{ready=false}};
    if(message&&get(MK)!==String(message.id))return{icon:'💌',html:esc(message.body),shut:()=>put(MK,message.id)};
    if(returning&&NEWS[0]&&get(NK)!==NEWS[0].id)return{icon:'✿',html:`<b>${esc(NEWS[0].title)}</b>`,act:'See what’s new',go:()=>{put(NK,NEWS[0].id);draw();showNews()},shut:()=>put(NK,NEWS[0].id)};
    return null}
  function draw(){const old=$('#newsbar'),n=next();if(!n){old?.remove();return}
    const b=old||document.createElement('aside');b.id='newsbar';b.className='newsbar paper paper-cream';b.setAttribute('role','status');
    b.innerHTML=`<span class="tape t-floral"></span><span class="nbic">${n.icon==='💌'?art('envelope'):n.icon==='🎉'?art('gift'):art('cookbook')}</span><p>${n.html}</p>${n.act?`<button class="btn primary sm" data-nb="go">${n.act}</button>`:''}<button class="nbx" data-nb="x" aria-label="Close this message">✕</button>`;
    if(!old)$('.top').after(b);
    $('[data-nb="go"]',b)&&($('[data-nb="go"]',b).onclick=n.go);$('[data-nb="x"]',b).onclick=()=>{n.shut();draw()}}
  function showNews(){modal(`<h2 class="script">What’s new</h2>${NEWS.slice(0,3).map(n=>`<h3 class="hand newsday">${new Date(n.id+'T12:00').toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}</h3><ul class="newslist">${n.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`).join('')}`,'newscard')}

  /* ---------- messages and counting ---------- */
  const quiet=/^(localhost|127\.|\[::1\])/.test(location.hostname)||location.protocol==='file:';/* testing on your own computer isn't a visitor */
  const device=()=>{let d=get(DK);if(!d&&crypto.randomUUID){d=crypto.randomUUID();put(DK,d)}return get(DK)};
  const kind=()=>{const s=Math.min(screen.width,screen.height),touch=matchMedia('(pointer:coarse)').matches;return!touch?'computer':s<600?'phone':'tablet'};
  let pinged='';
  async function ping(force){if(!cloudOn()||get(OFF)||(quiet&&!force))return;const key=isoDay(new Date())+(Cloud.user?'+':'')+(Pwa.installed?'i':'');if(pinged===key)return;const d=device();if(!d)return;
    try{await Cloud.rpc('app_ping',{p_id:d,p_kind:kind(),p_installed:Pwa.installed});pinged=key}catch(e){/* not set up yet, or offline: try again later */}}
  async function load(){if(!cloudOn())return;try{message=await Cloud.notice();draw()}catch(e){}}
  async function setCount(on){if(on){try{localStorage.removeItem(OFF)}catch(e){}pinged='';return ping()}
    const d=get(DK);put(OFF,'1');try{localStorage.removeItem(DK)}catch(e){}if(d&&cloudOn())try{await Cloud.rpc('app_forget',{p_id:d})}catch(e){toast('Couldn’t reach the cloud to delete the old count. It won’t be added to.','⚠️')}}

  function start(){if(!returning&&NEWS[0])put(NK,NEWS[0].id);draw();
    addEventListener('newversion',()=>{ready=true;draw()});
    const go=()=>{load();ping()};go();if(cloudOn())Cloud.onUser(()=>ping());
    let last=Date.now();const wake=()=>{if(document.visibilityState==='visible'&&Date.now()-last>15*60e3){last=Date.now();go();Pwa.check()}};
    document.addEventListener('visibilitychange',wake);setInterval(wake,5*60e3)}
  return{start,draw,load,ping,showNews,setCount,get counting(){return!get(OFF)},get message(){return message}}})();

/* ---------- #/about ---------- */
function aboutPage(el){const mail=(typeof CLOUD_CONFIG!=='undefined'&&CLOUD_CONFIG.contact)||'';
  el.innerHTML=`<div class="pagehead"><h1 class="script">About &amp; privacy</h1><p class="hand sub">what this journal keeps, and who can see it</p></div>
  <article class="note paper-cream aboutnote"><span class="tape t-gingham"></span>
    <h2>Without signing in</h2><p>Your recipes, photos and settings stay in this browser on this device. Clearing the browser’s data erases them, so save a backup from <a href="#/me">My kitchen</a> now and then.</p>
    <h2>When you sign in</h2><p>We keep your email address, so you can sign in, and a copy of your journal: recipes, photos, plans and progress. It’s there so you can open it on your other devices. Other people using the app can’t see it.</p>
    <h2>What other people can see</h2><ul><li><b>Recipes you share with everyone:</b> the recipe and your cook name. Never your email or photos.</li><li><b>A family cookbook:</b> its recipes, and the name you chose there, are seen by the people in that family.</li><li><b>A share link:</b> anyone with the link can read that one recipe.</li></ul>
    <h2>Counting visits</h2><p>To know how many people use the app, we keep a random number for each device, the days it opened the app, whether it’s a phone, tablet or computer, whether the app is installed, and whether someone has signed in on it. No names, no recipes and no places. Nothing is sold or used for adverts.</p>
    <label class="acopt"><input type="checkbox" id="abCount" ${Updates.counting?'checked':''}><span><b>Count this device</b><small>Turning it off also deletes what was counted.</small></span></label>
    <h2>Deleting your things</h2><p>In <a href="#/me/account">My kitchen</a> you can stop sharing a recipe, leave a family cookbook, or delete your account and everything in it. Recipes you gave to a family cookbook stay with that family.</p>
    <h2>Who helps run it</h2><p>Accounts and cloud copies are stored by Supabase. The lettering is loaded from Google Fonts.</p>
    ${mail?`<h2>Questions</h2><p>Write to <a class="email" href="mailto:${esc(mail)}">${esc(mail)}</a>${/0/.test(mail)?' (that’s a zero, not the letter O)':''}. <button class="linkbtn" id="abCopy">Copy the address</button></p>`:''}
    <div class="row"><button class="btn" id="abNews">See what’s new</button><a class="btn" href="#/">Back to the recipes</a></div></article>`;
  $('#abNews').onclick=Updates.showNews;$('#abCopy')&&($('#abCopy').onclick=async()=>{try{await navigator.clipboard.writeText(mail);toast('Email address copied','💌')}catch(e){prompt('Copy this address:',mail)}});$('#abCount').onchange=async e=>{await Updates.setCount(e.target.checked);toast(e.target.checked?'This device is counted again':'This device isn’t counted any more','✓')}}

/* ---------- reporting a shared recipe ---------- */
const REPORT_WHY=[['unsafe','It could make someone ill or hurt'],['rude','It’s rude or hurtful'],['copied','It’s copied from someone else'],['spam','It’s advertising or not a recipe'],['other','Something else']];
function reportModal(id,name){const m=modal(`<h2 class="script">Report this recipe</h2><p class="hint">“${esc(name)}”. The cook won’t be told who reported it.</p><form id="rpF" class="siform"><fieldset class="rpwhy"><legend class="fl">What’s wrong with it?</legend>${REPORT_WHY.map(([k,t],i)=>`<label class="acopt"><input type="radio" name="why" value="${k}"${i?'':' required'}><span>${t}</span></label>`).join('')}</fieldset>
    <label class="fl">Anything to add? (optional)<textarea name="note" rows="2" maxlength="500"></textarea></label><p class="sierr" role="alert"></p><button class="btn primary">Send report</button></form>`,'report');
  $('#rpF',m).onsubmit=async e=>{e.preventDefault();const f=e.target,b=$('button.primary',f);b.disabled=true;
    try{await Cloud.rpc('app_report',{p_recipe:id,p_reason:f.elements.why.value,p_note:f.elements.note.value});closeModal();toast('Thank you. We’ll have a look.','💌')}catch(x){$('.sierr',f).textContent='Couldn’t send it: '+x.message;b.disabled=false}}}
