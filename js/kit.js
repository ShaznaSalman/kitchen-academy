/* =========================================================
   EASY MEALS & THE KITCHEN KIT GUIDE
   Meal types (student, busy parents, microwave, one pot, quick) and the
   guide to kinds of microwave, oven, hob, machine and pan (#/gear).
   ========================================================= */
const mealOK=(r,t)=>(r.tags||[]).includes(t)||(t==='quick'&&r.time>0&&r.time<=15);
const mealTypesOf=r=>MEAL_TYPES.filter(m=>mealOK(r,m[0]));
function mealTagsHTML(r){const m=mealTypesOf(r);if(!m.length)return'';
  return`<p class="mtags">${m.map(([id,ic,n])=>`<a class="mtype sm" href="#/" data-gomt="${id}"><i>${ic}</i>${esc(n)}</a>`).join('')}</p>`+
    ((r.tags||[]).includes('microwave')?`<p class="mwnote hand">📡 Times are for an 800 W microwave. <a href="#/gear/microwave">Yours is different? Work out your time →</a></p>`:'')}

/* microwave wattage: the same food needs more time in a weaker microwave */
const MW_KEY='kitchenMicrowaveWatts';
const mwWatts=()=>{const w=+localStorage.getItem(MW_KEY);return w>=300&&w<=2000?w:800};
const fmtMS=s=>{s=Math.max(5,Math.round(s/5)*5);const m=Math.floor(s/60),r=s%60;return m?`${m} min${r?' '+r+' s':''}`:r+' s'};
const POWER=[['High','100%','boiling water, veg, mug meals, porridge'],['Medium-high','70%','reheating plated food, cooking fish'],['Medium','50%','reheating dense food evenly, rice, stews'],
  ['Medium-low','30%','defrosting, melting chocolate'],['Low','10%','softening butter, keeping food warm']];
const OVEN=[[140,120,1,275,'slow cooking, meringues'],[150,130,2,300,'rich fruit cake'],[170,150,3,325,'biscuits, slow roasts'],[180,160,4,350,'most cakes and bakes'],
  [190,170,5,375,'muffins, pies'],[200,180,6,400,'roast veg and chicken, traybakes'],[220,200,7,425,'bread, crisp potatoes'],[230,210,8,450,'pizza, flatbreads']];

function kitHelper(g){
  if(g==='microwave')return`<article class="note paper-grid kithelp" style="--rot:-.6deg"><span class="tape t-dots" style="--tr:-3deg"></span><h2>⏱️ What time for my microwave?</h2>
    <p class="hand">Find the watts on the sticker inside the door (or the back). Weaker microwaves need longer.</p>
    <div class="conv mwcalc"><label>recipe says <input type="number" id="mwMin" value="2" min="0" step="0.5" aria-label="Minutes in the recipe"> min</label>
      <label>at <input type="number" id="mwFrom" value="800" min="300" max="2000" step="50" aria-label="Recipe's microwave watts"> W</label>
      <label>mine is <input type="number" id="mwTo" value="${mwWatts()}" min="300" max="2000" step="50" aria-label="My microwave's watts"> W</label></div>
    <p class="big" id="mwRes"></p>
    <table class="kittable"><caption class="hand">Power levels</caption><tbody>${POWER.map(([n,p,u])=>`<tr><th>${n}</th><td>${p}</td><td>${u}</td></tr>`).join('')}</tbody></table></article>`;
  if(g==='oven')return`<article class="note paper-kraft kithelp" style="--rot:.6deg"><span class="tape t-gingham" style="--tr:3deg"></span><h2>🌡️ Oven temperatures</h2>
    <p class="hand">Same heat, four ways of writing it. Air fryers: about 20 °C lower than conventional, and a bit less time.</p>
    <table class="kittable"><thead><tr><th>Conventional</th><th>Fan</th><th>Gas</th><th>°F</th><th>good for</th></tr></thead>
      <tbody>${OVEN.map(([c,f,g,F,u])=>`<tr><td>${c} °C</td><td>${f} °C</td><td>${g}</td><td>${F}</td><td>${u}</td></tr>`).join('')}</tbody></table></article>`;
  return''}

function gearCard(it,i){return`<article class="note gear${i%3===1?' postitbg':''}" style="--rot:${((hash(it.id)%5)-2)*.5}deg" id="gear-${esc(it.id)}">
  <h2><i class="gic">${esc(it.icon)}</i>${esc(it.name)}</h2>
  ${it.what?`<p class="what">${esc(it.what)}</p>`:''}${it.best?`<p class="best"><b>Best for:</b> ${esc(it.best)}</p>`:''}
  ${it.how.length||it.tips.length||it.avoid.length?`<details><summary class="hand">how to use it</summary>
    ${it.how.length?`<ol class="how">${it.how.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:''}
    ${it.tips.length?`<ul class="tips">${it.tips.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}
    ${it.avoid.length?`<div class="avoid"><b>⚠️ Careful</b><ul>${it.avoid.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>`:''}</details>`:''}</article>`}

function gearPage(el,grp){if(grp&&!GEAR_GROUPS.some(g=>g[0]===grp))grp='';
  el.innerHTML=`<div class="pagehead"><h1 class="script">Kitchen kit guide</h1><p class="hand sub">what kind of microwave, oven or pan you’ve got, and how to use it</p></div>
    <p class="gearback"><a class="back hand" href="#/tools">← kitchen tools</a></p>
    <div class="gearnav" role="group" aria-label="Kinds of kit">${[['','✿','Everything'],...GEAR_GROUPS].map(([id,ic,n])=>`<a class="mtype${grp===id?' on':''}" href="#/gear${id?'/'+id:''}" aria-current="${grp===id}"><i>${ic}</i>${esc(n)}</a>`).join('')}</div>
    <div id="gearBody"></div>`;
  const groups=GEAR_GROUPS.filter(g=>!grp||g[0]===grp);
  $('#gearBody').innerHTML=groups.map(([id,ic,n])=>{const items=GEAR.filter(x=>x.g===id),help=kitHelper(id),
    try_=id==='microwave'?allRecipes().filter(r=>(r.tags||[]).includes('microwave')):[];
    if(!items.length&&!help)return'';
    return`<section class="gearsec"><h2 class="script">${ic} ${esc(n)}</h2>
      <div class="cards gearcards">${help}${items.map(gearCard).join('')}</div>
      ${try_.length?`<h3 class="hand trythis">try these in your microwave</h3><div class="board mini">${try_.map((r,i)=>polaroid(r,i,true)).join('')}</div>`:''}</section>`}).join('')||`<p class="hand empty">Nothing here yet.</p>`;
  const calc=()=>{const m=parseFloat($('#mwMin')?.value)||0,f=+$('#mwFrom').value||800,t=+$('#mwTo').value||800;
    $('#mwRes').textContent=m>0&&t>0?`≈ ${fmtMS(m*60*f/t)} in yours`:'—';if(t>=300&&t<=2000)try{localStorage.setItem(MW_KEY,t)}catch(e){}};
  if($('#mwMin')){['mwMin','mwFrom','mwTo'].forEach(i=>$('#'+i).oninput=calc);calc()}
  hydrate(el)}

/* the recipe page's meal-type stickers jump back to the front page, filtered */
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-gomt]');if(!a)return;e.preventDefault();fType=a.dataset.gomt;location.hash='#/'});

/* My kitchen: install the journal as an app (works offline once opened) */
function drawInstall(){const c=$('#installCard');if(!c||typeof Pwa==='undefined')return;
  if(Pwa.installed||(!Pwa.canInstall&&!Pwa.ios)){c.hidden=true;return}c.hidden=false;
  c.innerHTML=`<span class="tape t-mintstripe" style="--tr:2deg"></span><h2>📲 Put the journal on your home screen</h2>
    <p class="hint">Install it like an app: it opens in its own window and works with no internet once you’ve opened it.</p>
    ${Pwa.canInstall?'<div class="row"><button class="btn primary" id="inst">📲 Install Kitchen Academy</button></div>':'<p class="hint">On iPhone or iPad: tap <b>Share</b> ⬆ in Safari, then <b>Add to Home Screen</b>.</p>'}`;
  const b=$('#inst',c);if(b)b.onclick=()=>Pwa.install()}
addEventListener('pwa',drawInstall);
addEventListener('hashchange',()=>setTimeout(drawInstall));addEventListener('load',()=>setTimeout(drawInstall));
