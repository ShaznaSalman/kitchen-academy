/* =========================================================
   ACCOUNT — signing in, the sync badge, the account card in
   My kitchen, share links and the page a share link opens.
   ========================================================= */
const cloudOn=()=>typeof Cloud!=='undefined'&&Cloud.ready;
const ago=iso=>{if(!iso)return'';const s=(Date.now()-new Date(iso))/1000;return s<45?'just now':s<3600?`${Math.round(s/60)} min ago`:s<86400?`${Math.round(s/3600)} hr ago`:new Date(iso).toLocaleDateString()};
const SYNC_TXT={off:['☁','Sign in'],syncing:['☁','Saving…'],ok:['☁','Synced'],offline:['☁','Offline'],error:['☁','Can’t sync']};

/* ---------- the little badge in the header ---------- */
function drawChip(){const c=$('#cloudChip');if(!c)return;const s=Cloud.user?Sync.status:'off',[ic,t]=SYNC_TXT[s]||SYNC_TXT.off;
  c.className='cloudchip s-'+s;c.innerHTML=`<i>${dz('cloud')}</i><span class="ct">${t}</span>`;c.setAttribute('aria-label',t);
  c.title=!Cloud.user?'Sign in to keep your journal in the cloud':s==='ok'?`Saved to your account ${ago(Sync.last)}`:s==='error'?'Couldn’t reach the cloud — will try again: '+Sync.error:s==='offline'?'You’re offline — changes are kept here and sent when you’re back':'Saving your journal…'}
function cloudBoot(){if(!cloudOn())return;Content.boot();
  $('.stats .newbtn').insertAdjacentHTML('beforebegin','<button class="cloudchip" id="cloudChip" type="button"></button>');
  $('#cloudChip').onclick=()=>Cloud.user?(location.hash='#/me/account'):signInModal();
  const redraw=()=>{drawChip();const card=$('#acctCard');if(card){card.outerHTML=accountCard();bindAccount()}};
  Sync.on(redraw);Cloud.onUser(redraw);drawChip();Sync.start();
  if(typeof Community!=='undefined')Cloud.onUser(u=>{if(u)Community.loadMine();else Community.forget()});
  if(typeof Family!=='undefined')Family.start();if(typeof Admin!=='undefined')Cloud.onUser(()=>setTimeout(drawAdminLink))}

/* ---------- signing in: an emailed code, or Google ---------- */
function signInModal(then){
  const m=modal(`<h2 class="script">☁ Keep your journal safe</h2>
    <p class="hint">Sign in to save your recipes, photos and progress to your own private account, and open the same journal on your phone and laptop. No password: we email you a code to type in.</p>
    <form id="siMail" class="siform"><label class="fl">Your email<input type="email" id="siEmail" required autocomplete="email" maxlength="200" placeholder="you@example.com"></label>
      <button class="btn primary">✉ Email me a code</button></form>
    <form id="siCode" class="siform" hidden><p class="hand" id="siSent"></p><label class="fl">The code from the email<input id="siTok" inputmode="numeric" autocomplete="one-time-code" maxlength="10" pattern="[0-9]{6,10}" required placeholder="123456"></label>
      <div class="row"><button type="button" class="btn" id="siBack">← use another email</button><button class="btn primary">Sign in</button></div></form>
    ${Cloud.google?'<div class="sior"><span>or</span></div><button class="btn" id="siGoogle">Continue with Google</button>':''}
    <p class="sierr" id="siErr" role="alert"></p>
    <p class="hint small">Only you can see what’s in your account. You can sign out, or delete it and everything in it, at any time from <b>My kitchen</b>. <a href="#/about">About &amp; privacy</a></p>`,'signin');
  let email='';const err=t=>$('#siErr',m).textContent=t||'',busy=(f,on)=>$$('button',f).forEach(b=>b.disabled=on);
  $('#siEmail',m).focus();
  $('#siMail',m).onsubmit=async e=>{e.preventDefault();err();email=$('#siEmail',m).value.trim().toLowerCase();busy(e.target,true);
    try{await Cloud.sendCode(email);$('#siMail',m).hidden=true;$('#siCode',m).hidden=false;$('#siSent',m).textContent=`We sent an email to ${email}. Type the code from it below. It can take a minute; check your spam folder too.`;$('#siTok',m).focus()}
    catch(x){err(/rate|security purposes|seconds/i.test(x.message)?'Please wait a minute before asking for another code.':'That didn’t work: '+x.message)}finally{busy(e.target,false)}};
  $('#siBack',m).onclick=()=>{$('#siCode',m).hidden=true;$('#siMail',m).hidden=false;err()};
  $('#siCode',m).onsubmit=async e=>{e.preventDefault();err();busy(e.target,true);
    try{await Cloud.verifyCode(email,$('#siTok',m).value.replace(/\s/g,''));closeModal();toast(`Signed in — your journal is syncing`,'☁');then&&then()}
    catch(x){err(/expired|invalid/i.test(x.message)?'That code is wrong or has expired. Ask for a new one.':'That didn’t work: '+x.message)}finally{busy(e.target,false)}};
  $('#siGoogle',m)&&($('#siGoogle',m).onclick=async()=>{try{await Cloud.googleSignIn()}catch(x){err('Google sign-in didn’t work: '+x.message)}})}

/* ---------- the account card in My kitchen ---------- */
function accountCard(){
  if(!cloudOn())return`<article class="note paper-sky acct wide" id="acctCard"><h2>☁ Cloud sync</h2><p class="hint">Cloud sync isn’t switched on for this copy of the journal, so everything stays on this device. (For the journal’s owner: see <b>BACKEND.md</b>.)</p></article>`;
  const u=Cloud.user;
  if(!u)return`<article class="note paper-sky acct wide" id="acctCard"><span class="tape t-denim" style="--tr:2deg"></span><h2>☁ Your account</h2>
    <p class="hand">Sign in to keep your journal safe in the cloud and use it on all your devices.</p><p class="hint">Recipes, photos, progress, plans and decorations all come along. It keeps working offline too.</p>
    <div class="row"><button class="btn primary" id="acIn">☁ Sign in or create an account</button></div></article>`;
  const s=Sync.status,line={ok:`✓ Everything is saved — last synced ${ago(Sync.last)}`,syncing:'⟳ Saving your journal…',offline:'You’re offline. Changes are kept on this device and sent when you’re back.',error:`Couldn’t reach the cloud (${Sync.error}). It will keep trying.`,off:'Not syncing'}[s]||'';const b=Sync.before();
  return`<article class="note paper-sky acct wide" id="acctCard"><span class="tape t-denim" style="--tr:2deg"></span><h2>☁ Your account</h2>
    <p class="hand">Signed in as <b class="email">${esc(u.email||'you')}</b></p><p class="syncline s-${s}">${esc(line)}</p>
    <div class="row"><button class="btn" id="acSync">⟳ Sync now</button><button class="btn" id="acOut">Sign out</button></div>
    ${b?`<p class="hint">When you signed in, this device’s own journal (from ${esc(new Date(b.saved).toLocaleDateString())}) was put aside. <button class="linkbtn" id="acBefore">Bring its recipes back into this journal</button></p>`:''}
    <h3 class="acsub">👪 Family cookbook</h3><p class="hand"><a href="#/family">${Family.group?esc(Family.group.name)+' · open it':'Start or join one'}</a></p>
    <h3 class="acsub">🌍 Shared with everyone in the app</h3><div id="acCommunity" class="acshares"><p class="hint">loading…</p></div>
    <h3 class="acsub">🔗 Recipes you’ve shared by link</h3><div id="acShares" class="acshares"><p class="hint">loading…</p></div>
    <details class="acdanger"><summary>Sign out options & deleting your account</summary>
      <div class="stack"><button class="btn" id="acOutClear">Sign out and clear this device</button><p class="hint">Use this on a shared or borrowed computer. Your journal stays safe in your account.</p>
      <button class="btn danger" id="acDel">Delete my account and everything in it</button></div></details></article>`}
function bindAccount(){const c=$('#acctCard');if(!c||!cloudOn())return;
  $('#acIn',c)&&($('#acIn',c).onclick=()=>signInModal());if(!Cloud.user)return;
  $('#acSync',c).onclick=()=>{Sync.run();toast('Syncing…','☁')};
  $('#acOut',c).onclick=async()=>{if(!await ask('Sign out? Your journal stays on this device, and in your account for next time.',{ok:'Sign out',ic:'☁'}))return;await Sync.signOut(false);toast('Signed out','☁')};
  $('#acOutClear',c).onclick=async()=>{if(!await ask('Sign out and erase the journal from this device? It stays safe in your account.',{ok:'Sign out and clear',danger:true,ic:'🧹'}))return;await Sync.signOut(true)};
  $('#acBefore',c)&&($('#acBefore',c).onclick=()=>{if(Sync.restoreBefore()){toast('Your old recipes are back in the journal','↺');route()}});
  $('#acDel',c).onclick=async()=>{if(!await ask('Delete your account? Your recipes, photos, progress and share links are erased from the cloud for good. Recipes you added to a family cookbook stay there for your family, with your name on them, unless you take them out first. This device keeps its copy until you clear it.',{ok:'Delete my account',danger:true,ic:'⚠️'}))return;
    try{await Cloud.deleteAccount();Sync.forget();toast('Your account and everything in it is deleted','🗑');route()}catch(x){toast('Couldn’t delete the account: '+x.message,'⚠️')}};
  drawShares();if(typeof drawMyCommunity==='function')drawMyCommunity()}
async function drawShares(){const box=$('#acShares');if(!box)return;
  try{const L=await Cloud.myShares();if(!$('#acShares'))return;
    box.innerHTML=L.length?L.map(s=>`<div class="acshare"><a href="${esc(shareURL(s.slug))}" target="_blank" rel="noopener">${esc(s.name||s.recipe_id)}</a><small>${esc(new Date(s.created_at).toLocaleDateString())}</small><button class="btn sm" data-copy="${esc(s.slug)}">copy link</button><button class="btn sm" data-unshare="${esc(s.slug)}">stop sharing</button></div>`).join(''):'<p class="hint">None yet. Open a recipe, tap <b>⋯ More</b> and choose <b>🔗 Share a link</b>.</p>';
    $$('[data-copy]',box).forEach(b=>b.onclick=()=>copyText(shareURL(b.dataset.copy)));
    $$('[data-unshare]',box).forEach(b=>b.onclick=async()=>{if(!await ask('Stop sharing? The link will stop working for everyone.',{ok:'Stop sharing',danger:true,ic:'🔗'}))return;try{await Cloud.deleteShare(b.dataset.unshare);toast('That link no longer works','🔗');drawShares()}catch(x){toast(x.message,'⚠️')}})}
  catch(x){box.innerHTML=`<p class="hint">Couldn’t load your links (${esc(x.message)}).</p>`}}

/* ---------- share links ---------- */
const shareURL=slug=>(/^https?:$/.test(location.protocol)?location.origin+location.pathname:Cloud.siteUrl)+'#/s/'+slug;
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('Link copied — paste it anywhere','🔗')}catch(e){prompt('Copy this link:',t)}}
/* only the recipe's own words and drawing go into a share: never photos, the diary or the rest of the journal */
function cleanRecipe(x){if(!x||typeof x!=='object')return null;
  const s=(v,n)=>typeof v==='string'?v.slice(0,n):'',num=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d},arr=v=>Array.isArray(v)?v:[];
  const ing=arr(x.ing).slice(0,100).filter(Array.isArray).map(i=>{const o=[i[0]==null||i[0]===''?null:num(i[0],0,1e6,null),s(i[1],24),s(i[2],240)];if(i[3])o.push(1);return o}).filter(i=>i[2]);
  const steps=arr(x.steps).slice(0,80).map(t=>({t:s(t&&t.t,1200),w:s(t&&t.w,800),timer:Math.round(num(t&&t.timer,0,86400,0))})).filter(t=>t.t);
  return{name:s(x.name,120).trim()||'A shared recipe',tagline:s(x.tagline,200),desc:s(x.desc,600),from:s(x.from,120),cat:s(x.cat,30),cuisine:s(x.cuisine,40),
    diff:['Easy','Medium','Hard'].includes(x.diff)?x.diff:'Easy',time:Math.round(num(x.time,0,10000,0)),serves:Math.round(num(x.serves,1,100,4)),ing,steps,
    skills:arr(x.skills).slice(0,12).map(v=>s(v,60)).filter(Boolean),notes:s(x.notes,4000),
    art:typeof x.art==='string'&&Object.prototype.hasOwnProperty.call(ART,x.art)?x.art:'',by:s(x.by,80)}}
async function shareLink(r){if(!Cloud.user){signInModal(()=>shareLink(r));return}
  if(!await ask(`Make a link to “${r.name}”? Anyone with the link can read the recipe — its ingredients, steps, notes and drawing. Your photos, diary and the rest of your journal stay private.`,{ok:'Make the link',ic:'🔗'}))return;
  try{const slug=await Cloud.createShare(r.id,{...cleanRecipe(r),by:S.settings.title}),url=shareURL(slug);
    const m=modal(`<h2 class="script">🔗 Your link is ready</h2><p class="hint">Send it to anyone. They can read it, and save a copy into their own journal.</p>
      <div class="row shareurl"><input readonly id="shU" value="${esc(url)}" aria-label="Share link"><button class="btn primary" id="shC">Copy</button></div>
      <p class="hint">You can stop sharing any time from <b>My kitchen</b>.</p>`,'sharelink');
    $('#shU',m).onfocus=e=>e.target.select();$('#shC',m).onclick=()=>copyText(url)}
  catch(x){toast('Couldn’t make the link: '+x.message,'⚠️')}}

/* ---------- the page a share link opens (#/s/<code>) ---------- */
async function sharedPage(el,slug){
  el.innerHTML=`<div class="sharedwrap"><article class="paper sharedpage"><p class="hand">Opening the recipe…</p></article></div>`;
  const fail=t=>{el.innerHTML=`<div class="sharedwrap"><article class="paper sharedpage"><h1 class="script">Oh no!</h1><p class="hand">${t}</p><a class="btn" href="#/">Back to the recipes</a></article></div>`};
  if(!cloudOn())return fail('Share links need cloud sync, which isn’t set up in this copy of the journal.');
  if(!/^[a-f0-9]{20}$/.test(slug||''))return fail('That link isn’t quite right — check it was copied in full.');
  let r;try{r=cleanRecipe(await Cloud.getShare(slug))}catch(x){return fail('Couldn’t open the link. Check your connection and try again.')}
  if(!r)return fail('This link doesn’t work any more — its owner may have stopped sharing it.');
  if(location.hash!=='#/s/'+slug)return;
  el.innerHTML=`<div class="sharedwrap"><article class="paper sharedpage"><span class="tape t-gingham" style="--tr:-4deg"></span>
    <p class="hand shby">a recipe shared from <b>${esc(r.by||'someone’s journal')}</b></p>
    <div class="shhero">${art(r.art||'flowers')}</div><h1 class="script">${esc(r.name)}</h1>${r.tagline?`<p class="tagline">${esc(r.tagline)}</p>`:''}
    <p class="meta">${[r.time?'⏱ '+fmtTime(r.time):'','🍽 serves '+r.serves,r.diff,r.cuisine].filter(Boolean).map(esc).join(' · ')}</p>
    ${r.desc?`<p class="desc">${esc(r.desc)}</p>`:''}
    <div class="shcols"><section><h3>Ingredients</h3><ul>${r.ing.map(i=>i[3]?`<li class="ihead">${esc(i[2])}</li>`:`<li>${esc(ingLine(i))}</li>`).join('')}</ul></section>
      <section><h3>Method</h3><ol>${r.steps.map(t=>`<li>${esc(t.t)}${t.w?`<small class="why">${esc(t.w)}</small>`:''}</li>`).join('')}</ol></section></div>
    ${r.notes?`<div class="notes"><h3>Notes</h3><p>${esc(r.notes).replace(/\n/g,'<br>')}</p></div>`:''}
    <div class="row"><button class="btn primary" id="shSave">＋ Save to my journal</button><a class="btn" href="#/">See my recipes</a></div></article></div>`;
  $('#shSave',el).onclick=()=>{const{by,...rest}=r,R={...rest,id:uid('my_'),mine:true,photos:[],from:r.from||(by?'shared from '+by:'a shared link')};
    S.mine.push(R);save();toast(`“${R.name}” is in your journal`,'♡');location.hash='#/r/'+R.id}}
