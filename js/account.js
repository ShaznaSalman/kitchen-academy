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

