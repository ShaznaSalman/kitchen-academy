/* =========================================================
   READING & COMFORT — text size, an easier font, stronger contrast
   and a calmer page. Kept on this device only (a phone and a laptop
   often need different sizes). Loaded first, so the page never
   flashes at the wrong size.
   ========================================================= */
const Access=(()=>{
  const AK='kitchenAccess',SIZES=[.9,1,1.15,1.3,1.5,1.75],D={size:1,easy:false,hc:false,calm:false};let A={...D};
  try{const v=JSON.parse(localStorage.getItem(AK)||'{}');if(SIZES.includes(v.size))A.size=v.size;for(const k of['easy','hc','calm'])A[k]=v[k]===true}catch(e){}
  function apply(){const h=document.documentElement;h.style.setProperty('--fs',A.size);for(const k of['easy','hc','calm'])h.classList.toggle(k,A[k]);h.classList.toggle('bigtext',A.size>=1.3)}
  function set(p){Object.assign(A,p);try{localStorage.setItem(AK,JSON.stringify(A))}catch(e){}apply()}
  apply();
  return{SIZES,get v(){return A},set,reset(){set({...D})},step(d){const i=Math.max(0,Math.min(SIZES.length-1,SIZES.indexOf(A.size)+d));set({size:SIZES[i]})}}})();

const ACCESS_OPTS=[['easy','Easier font','plain letters instead of handwriting'],['hc','Stronger contrast','darker writing on plain paper'],['calm','Calmer page','no tilting, floating or moving']];
function accessBody(){const a=Access.v;return`<div class="acsize"><button class="btn" data-acs="-1" aria-label="Smaller text"${a.size===Access.SIZES[0]?' disabled':''}><span class="aS">A</span></button><p aria-live="polite"><b>${Math.round(a.size*100)}%</b><small>text size</small></p><button class="btn" data-acs="1" aria-label="Bigger text"${a.size===Access.SIZES.at(-1)?' disabled':''}><span class="aL">A</span></button></div>
  <p class="acsample hand">Whisk 2 eggs with a pinch of salt.</p>
  ${ACCESS_OPTS.map(([k,n,t])=>`<label class="acopt"><input type="checkbox" data-aco="${k}"${a[k]?' checked':''}><span><b>${n}</b><small>${t}</small></span></label>`).join('')}
  <button class="linkbtn" data-acr>Put everything back to normal</button>`}
/* works for the pop-up and for the card in My kitchen: both stay in step */
function drawAccess(focus){document.querySelectorAll('.acbody').forEach(b=>b.innerHTML=accessBody());if(focus)(focus.box.querySelector(focus.sel+':not(:disabled)')||focus.box.querySelector('button:not(:disabled)'))?.focus()}
function accessPanel(){const m=modal(`<h2 class="script">Reading &amp; comfort</h2><div class="acbody">${accessBody()}</div><p class="hint">Saved on this device.</p>`,'access');$('[data-acs="1"]:not(:disabled),[data-acs="-1"]',m)?.focus()}
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-acs],[data-acr],#accessBtn');if(!t)return;if(t.id==='accessBtn')return accessPanel();
  const box=t.closest('.acbody');if(t.dataset.acs)Access.step(+t.dataset.acs);else Access.reset();drawAccess({box,sel:t.dataset.acs?`[data-acs="${t.dataset.acs}"]`:'[data-acr]'});dispatchEvent(new Event('resize'))});
document.addEventListener('change',e=>{const k=e.target.dataset?.aco;if(!k)return;Access.set({[k]:e.target.checked});const box=e.target.closest('.acbody');drawAccess({box,sel:`[data-aco="${k}"]`})});
/* the hidden "skip" link: straight to the page, without changing the address */
document.addEventListener('click',e=>{if(e.target.id==='skip'){e.preventDefault();$('#app').focus()}});
