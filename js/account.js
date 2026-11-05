/* =========================================================
   ACCOUNT — signing in, the sync badge, the account card in
   My kitchen, share links and the page a share link opens.
   ========================================================= */
const cloudOn=()=>typeof Cloud!=='undefined'&&Cloud.ready;
const ago=iso=>{if(!iso)return'';const s=(Date.now()-new Date(iso))/1000;return s<45?'just now':s<3600?`${Math.round(s/60)} min ago`:s<86400?`${Math.round(s/3600)} hr ago`:new Date(iso).toLocaleDateString()};
const SYNC_TXT={off:['☁','Sign in'],syncing:['☁','Saving…'],ok:['☁','Synced'],offline:['☁','Offline'],error:['☁','Can’t sync']};

/* ---------- the little badge in the header ---------- */
function drawChip(){const c=$('#cloudChip');if(!c)return;const s=Cloud.user?Sync.status:'off',[ic,t]=SYNC_TXT[s]||SYNC_TXT.off;
  c.className='cloudchip s-'+s;c.innerHTML=`<i>${ic}</i>${t}`;
  c.title=!Cloud.user?'Sign in to keep your journal in the cloud':s==='ok'?`Saved to your account ${ago(Sync.last)}`:s==='error'?'Couldn’t reach the cloud — will try again: '+Sync.error:s==='offline'?'You’re offline — changes are kept here and sent when you’re back':'Saving your journal…'}
function cloudBoot(){if(!cloudOn())return;
  $('.stats .newbtn').insertAdjacentHTML('beforebegin','<button class="cloudchip" id="cloudChip" type="button"></button>');
  $('#cloudChip').onclick=()=>Cloud.user?(location.hash='#/me/account'):signInModal();
  const redraw=()=>{drawChip();const card=$('#acctCard');if(card){card.outerHTML=accountCard();bindAccount()}};
  Sync.on(redraw);Cloud.onUser(redraw);drawChip();Sync.start()}

/* ---------- signing in: an emailed code, or Google ---------- */
function signInModal(then){
  const m=modal(`<h2 class="script">☁ Keep your journal safe</h2>
    <p class="hint">Sign in to save your recipes, photos and progress to your own private account, and open the same journal on your phone and laptop. No password — we email you a sign-in link.</p>
    <form id="siMail" class="siform"><label class="fl">Your email<input type="email" id="siEmail" required autocomplete="email" maxlength="200" placeholder="you@example.com"></label>
      <button class="btn primary">✉ Email me a sign-in link</button></form>
    <form id="siCode" class="siform" hidden><p class="hand" id="siSent"></p><label class="fl">The code from the email<input id="siTok" inputmode="numeric" autocomplete="one-time-code" maxlength="10" pattern="[0-9]{6,10}" required placeholder="123456"></label>
      <div class="row"><button type="button" class="btn" id="siBack">← use another email</button><button class="btn primary">Sign in</button></div></form>
    ${Cloud.google?'<div class="sior"><span>or</span></div><button class="btn" id="siGoogle">Continue with Google</button>':''}
    <p class="sierr" id="siErr" role="alert"></p>
    <p class="hint small">Only you can see what’s in your account. You can sign out, or delete it and everything in it, at any time from <b>My kitchen</b>.</p>`,'signin');
  let email='';const err=t=>$('#siErr',m).textContent=t||'',busy=(f,on)=>$$('button',f).forEach(b=>b.disabled=on);
  $('#siEmail',m).focus();
  $('#siMail',m).onsubmit=async e=>{e.preventDefault();err();email=$('#siEmail',m).value.trim().toLowerCase();busy(e.target,true);
    try{await Cloud.sendCode(email);$('#siMail',m).hidden=true;$('#siCode',m).hidden=false;$('#siSent',m).textContent=`We sent an email to ${email}. Open it on this device and tap the sign-in link — or, if it shows a code, type it below. It can take a minute; check your spam folder too.`;$('#siTok',m).focus()}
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
    <p class="hand">Signed in as <b>${esc(u.email||'you')}</b></p><p class="syncline s-${s}">${esc(line)}</p>
    <div class="row"><button class="btn" id="acSync">⟳ Sync now</button><button class="btn" id="acOut">Sign out</button></div>
    ${b?`<p class="hint">When you signed in, this device’s own journal (from ${esc(new Date(b.saved).toLocaleDateString())}) was put aside. <button class="linkbtn" id="acBefore">Bring its recipes back into this journal</button></p>`:''}
    <h3 class="acsub">🔗 Recipes you’ve shared</h3><div id="acShares" class="acshares"><p class="hint">loading…</p></div>
    <details class="acdanger"><summary>Sign out options & deleting your account</summary>
      <div class="stack"><button class="btn" id="acOutClear">Sign out and clear this device</button><p class="hint">Use this on a shared or borrowed computer. Your journal stays safe in your account.</p>
      <button class="btn danger" id="acDel">Delete my account and everything in it</button></div></details></article>`}
function bindAccount(){const c=$('#acctCard');if(!c||!cloudOn())return;
  $('#acIn',c)&&($('#acIn',c).onclick=()=>signInModal());if(!Cloud.user)return;
  $('#acSync',c).onclick=()=>{Sync.run();toast('Syncing…','☁')};
  $('#acOut',c).onclick=async()=>{if(!await ask('Sign out? Your journal stays on this device, and in your account for next time.',{ok:'Sign out',ic:'☁'}))return;await Sync.signOut(false);toast('Signed out','☁')};
  $('#acOutClear',c).onclick=async()=>{if(!await ask('Sign out and erase the journal from this device? It stays safe in your account.',{ok:'Sign out and clear',danger:true,ic:'🧹'}))return;await Sync.signOut(true)};
  $('#acBefore',c)&&($('#acBefore',c).onclick=()=>{if(Sync.restoreBefore()){toast('Your old recipes are back in the journal','↺');route()}});
  $('#acDel',c).onclick=async()=>{if(!await ask('Delete your account? Your recipes, photos, progress and share links are erased from the cloud for good. This device keeps its copy until you clear it.',{ok:'Delete my account',danger:true,ic:'⚠️'}))return;
    try{await Cloud.deleteAccount();Sync.forget();toast('Your account and everything in it is deleted','🗑');route()}catch(x){toast('Couldn’t delete the account: '+x.message,'⚠️')}};
  drawShares()}
async function drawShares(){const box=$('#acShares');if(!box)return;
  try{const L=await Cloud.myShares();if(!$('#acShares'))return;
    box.innerHTML=L.length?L.map(s=>`<div class="acshare"><a href="${esc(shareURL(s.slug))}" target="_blank" rel="noopener">${esc(s.name||s.recipe_id)}</a><small>${esc(new Date(s.created_at).toLocaleDateString())}</small><button class="btn sm" data-copy="${esc(s.slug)}">copy link</button><button class="btn sm" data-unshare="${esc(s.slug)}">stop sharing</button></div>`).join(''):'<p class="hint">None yet. Open a recipe, tap <b>⋯ More</b> and choose <b>🔗 Share a link</b>.</p>';
    $$('[data-copy]',box).forEach(b=>b.onclick=()=>copyText(shareURL(b.dataset.copy)));
    $$('[data-unshare]',box).forEach(b=>b.onclick=async()=>{if(!await ask('Stop sharing? The link will stop working for everyone.',{ok:'Stop sharing',danger:true,ic:'🔗'}))return;try{await Cloud.deleteShare(b.dataset.unshare);toast('That link no longer works','🔗');drawShares()}catch(x){toast(x.message,'⚠️')}})}
  catch(x){box.innerHTML=`<p class="hint">Couldn’t load your links (${esc(x.message)}).</p>`}}

