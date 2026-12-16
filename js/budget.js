/* =========================================================
   COOK ON A BUDGET
   What a recipe costs, from the price list (PRICES, which the journal's owner can
   change in the database) and your own prices (S.prices, saved with the journal).
   - each ingredient is matched to the price item whose words fit it best
   - the amount is turned into that item's unit (kg, l, each, tin or pack)
   - you pay for what goes in the pot, not the whole packet
   ========================================================= */
const U_G={g:1,kg:1000,ml:1,l:1000,tbsp:15,tsp:5,spoon:15,cup:240,cups:240,handful:30,handfuls:30,pinch:.5,dash:1,drizzle:5,slice:30,slices:30,
  clove:5,cloves:5,head:400,bunch:150,bunches:150,tin:400,tins:400,can:400,stick:20,sprig:2,cm:5,scoops:60,sheets:3,pack:85};
const COUNT=['','each','piece','pieces','pcs'];
const wordRe={};
const hasWord=(name,w)=>(wordRe[w]||(wordRe[w]=new RegExp('(^|[^a-z])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z]|$)'))).test(name);
function priceItem(name){name=String(name||'').toLowerCase().replace(/\(.*?\)/g,' ');let best=null,len=0;
  for(const it of PRICES)for(const w of it.k)if(w.length>len&&hasWord(name,w)){best=it;len=w.length}
  return best}
/* ---------- where a price comes from: your own price > today's market price > the list ----------
   Market prices (MARKET_PRICES) are the Central Bank's daily report, written to the database each
   weekday by the update-prices job. You pick a market, or let the app use the one nearest you. */
const MKT_KEY='kitchenMarket',NEAR_KEY='kitchenNearMarket',MAX_KM=80;
const SRC={cbsl:'Central Bank daily report',harti:'HARTI weekly bulletin'},SRC_SHORT={cbsl:'Central Bank',harti:'HARTI'},STALE={cbsl:4,harti:35};
const PLACES=()=>({...MARKETS,...TOWNS});
const placeName=id=>(PLACES()[id]?.name||id).replace(/ \(.*\)/,'');
/* where the cook is: the nearest town we know. Only its name and distance are kept, on this device */
const nearPlace=()=>{try{const v=JSON.parse(localStorage.getItem(NEAR_KEY)||'null'),t=v&&(v.t||v.m);return t&&PLACES()[t]?{t,km:+v.km||0}:null}catch{return null}};
/* the choice: 'auto' (near me), 'town:<id>', 'avg' (the whole country) or 'list'. An older saved market id still works */
const mktChoice=()=>{const v=localStorage.getItem(MKT_KEY)||'auto';if(['auto','avg','list'].includes(v))return v;const t=v.replace(/^town:/,'');return PLACES()[t]?'town:'+t:'auto'};
/* the place prices are looked up from: a town {id,name,lat,lng}, null (the country's average) or 'list' */
const originNow=()=>{const c=mktChoice();if(c==='list')return'list';if(c==='avg')return null;const t=c==='auto'?nearPlace()?.t:c.slice(5);return t?{id:t,...PLACES()[t]}:null};
/* an item's market price: the nearest market (within MAX_KM) that has it, preferring the newer report when two
   are about as close; otherwise each market's newest price averaged over the whole country */
function marketPrice(it,o=originNow()){if(o==='list')return null;const rows=MARKET_PRICES.filter(x=>x.id===it.id&&MARKETS[x.m]);if(!rows.length)return null;
  if(o){const near=rows.map(x=>({x,km:kmBetween(o,MARKETS[x.m])})).filter(r=>r.km<=MAX_KM).sort((a,b)=>a.km-b.km);
    if(near.length){const{x,km}=near.filter(r=>r.km<=near[0].km+10).sort((a,b)=>b.x.d.localeCompare(a.x.d)||a.km-b.km)[0];
      return{p:x.p,m:x.m,s:x.s,d:x.d,src:x.src,km:Math.round(km)}}}
  const last={};for(const x of rows)if(!last[x.m]||x.d>last[x.m].d)last[x.m]=x;const L=Object.values(last);
  return{p:L.reduce((a,x)=>a+x.p,0)/L.length,m:'avg',s:[...new Set(L.map(x=>x.s))].sort().join('+'),d:L.map(x=>x.d).sort().pop(),src:`${L.length} market${L.length>1?'s':''}`}}
function priceSrc(it){const v=S.prices?.[it.id];if(typeof v==='number'&&v>=0)return{p:v,from:'mine'};
  const mp=marketPrice(it);return mp?{...mp,from:'market'}:{p:it.p,from:'list'}}
const priceOf=it=>priceSrc(it).p;
const daysOld=d=>d?Math.max(0,Math.round((Date.now()-new Date(d+'T12:00:00+05:30'))/864e5)):null;
const reportDate=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const mktName=m=>m==='avg'?'all of Sri Lanka (average)':MARKETS[m]?.name||'the price list';
const srcTitle=x=>`${mktName(x.m)} · ${x.s.split('+').map(s=>SRC[s]||s).join(' & ')} · ${x.d}${x.src?' · '+x.src:''}`;
/* distance in km between two points on the Earth */
function kmBetween(a,b){const R=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dg=r(b.lng-a.lng);
  const h=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dg/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(h)))}
function nearestPlace(pos){let best=null;for(const[t,v]of Object.entries(PLACES())){const km=kmBetween(pos,v);if(!best||km<best.km)best={t,km}}return best}
/* where the prices came from, e.g. "Kandy (HARTI, 26 Nov) · Dambulla (Central Bank, 16 Dec)" */
function usedHTML(list){const g={};for(const x of list){const k=x.m+'|'+x.s;(g[k]||=({...x,n:0})).n++;if(x.d>g[k].d)g[k].d=x.d}
  return Object.values(g).sort((a,b)=>b.n-a.n).slice(0,4).map(x=>{const old=daysOld(x.d),late=x.s.split('+').some(s=>old>(STALE[s]||7));
    return`<span title="${esc(srcTitle(x))}">${esc(x.m==='avg'?'Sri Lanka average':placeName(x.m))} (${x.s.split('+').map(s=>SRC_SHORT[s]||s).join(' & ')}, ${reportDate(x.d)}${late?` <em class="stale">${old} days old</em>`:''})</span>`}).join(' · ')}
/* one line saying where the prices come from: for a recipe (c), or for the whole price list */
function priceNote(c){const o=originNow();
  if(o==='list'||!MARKET_PRICES.length)return`Prices from the price list${PRICE_LIST.updated?' ('+esc(PRICE_LIST.updated)+')':''}.`;
  const used=c?c.lines.map(l=>l.src).filter(x=>x?.from==='market'):PRICES.map(it=>marketPrice(it,o)).filter(Boolean);
  if(!used.length)return'No market prices for these ingredients yet — prices from the price list.';
  return`${c?`<b>${used.length}</b> ingredient${used.length===1?'':'s'} at market prices: `:`Market prices for <b>${used.length}</b> ingredients: `}${usedHTML(used)}${c?'; the rest from the price list.':'. Everything else from the price list.'}`}
/* how many of the item's units an amount is (null if it can't be worked out) */
function unitsOf(it,amt,unit){unit=String(unit||'').toLowerCase();const g=U_G[unit];
  if(['each','tin','pack'].includes(it.u)){
    if(COUNT.includes(unit)||(it.u==='tin'&&/^(tins?|can)$/.test(unit))||(it.u==='pack'&&/^packs?$/.test(unit)))return amt;
    return g!=null&&it.g?amt*g/it.g:null}
  if(COUNT.includes(unit))return it.g?amt*it.g/1000:null;
  if(it.u==='kg'&&/^(tins?|can)$/.test(unit))return amt*.4;
  return g!=null?amt*g/1000:null}
/* one recipe: each ingredient's cost for k times the recipe */
function costOf(r,k=1){const lines=[];let total=0,missing=0;
  for(const i of r.ing||[]){if(i[3])continue;const it=priceItem(i[2]);
    if(i[0]==null){lines.push({i,it,cost:0,taste:true});continue}
    const n=it?unitsOf(it,i[0]*k,i[1]):null,src=it&&n!=null?priceSrc(it):null,cost=src?n*src.p:null;
    if(cost==null)missing++;else total+=cost;lines.push({i,it,cost,src})}
  return{lines,total,missing,k}}
const money=v=>`${PRICE_LIST.currency||'Rs'} ${v<1&&v>0?'<1':Math.round(v).toLocaleString('en-LK')}`;
const moneyR=v=>`${PRICE_LIST.currency||'Rs'} ${(Math.round(v/10)*10).toLocaleString('en-LK')}`;

/* the box under a recipe's ingredients */
function costHTML(r,k,serv){const c=costOf(r,k);if(!c.lines.length)return'';
  return`<details class="costbox"><summary><b>💰 about ${moneyR(c.total)}</b> for ${serv} serving${serv>1?'s':''} · ${moneyR(c.total/serv)} each${c.missing?` <small>(+${c.missing} not priced)</small>`:''}</summary>
    ${costLines(c)}<p class="hint">${priceNote(c)} <a href="#/budget">Choose your town</a> · <a href="#/budget/prices">use your shop’s prices →</a></p></details>`}
function costLines(c){return`<table class="costtab"><tbody>${c.lines.map(l=>{const{i,it,cost,taste}=l;return`<tr class="${cost==null?'nop':''}"><td>${esc([i[0]!=null?fmtQ(i[0]*(c.k||1)):'',i[1]].filter(Boolean).join(' '))}</td><td>${esc(i[2])}</td>
    <td${l.src?.from==='market'?` class="mk" title="${esc(srcTitle(l.src))}"`:l.src?.from==='mine'?' class="mine" title="your price"':''}>${taste?'—':cost==null?`<a href="#/budget/prices" title="${it?'can’t work out how much':'not in the price list'}">?</a>`:money(cost)}</td></tr>`}).join('')}</tbody>
    <tfoot><tr><td></td><td>Total</td><td>${moneyR(c.total)}</td></tr></tfoot></table>`}

/* #/budget — find what you can cook for your money; #/budget/prices — the price list */
let bAmt=+localStorage.getItem('kitchenBudget')||1500,bPeople=+localStorage.getItem('kitchenBudgetPeople')||2,bType='';
function budgetPage(el,sec){
  el.innerHTML=`<div class="pagehead"><h1 class="script">Cook on a budget</h1><p class="hand sub">tell me your budget and I’ll show what you can cook, with every ingredient priced</p></div>
    <div class="budgetform paper"><span class="tape t-kraft" style="left:44%;--tr:-3deg"></span>
      <label>my budget <span class="cur">${esc(PRICE_LIST.currency||'Rs')}</span><input type="number" id="bAmt" min="0" step="50" value="${bAmt}" aria-label="Budget"></label>
      <label>for <input type="number" id="bPeople" min="1" max="30" value="${bPeople}" aria-label="People"> people</label>
      <div class="mealtypes" role="group" aria-label="Meal type"><button class="mtype sm${bType?'':' on'}" data-bt="">✿ anything</button>${MEAL_TYPES.map(([id,ic,n])=>`<button class="mtype sm${bType===id?' on':''}" data-bt="${id}"><i>${ic}</i>${esc(n)}</button>`).join('')}</div>
    </div>
    <div class="marketbar" id="mBar"></div>
    <p class="hand budgetsum" id="bSum"></p>
    <div class="budgetgrid" id="bList"></div>
    <section class="note paper-cream pricesec" id="prices"><span class="tape t-gingham" style="--tr:2deg"></span><h2>🧾 Price list</h2>
      <p class="hint">${esc(PRICE_LIST.source||'')}${PRICE_LIST.updated?` <b>Last updated: ${esc(PRICE_LIST.updated)}.</b>`:''}</p>
      <p class="pricelinks">Check today’s prices:
        <a href="https://www.cbsl.gov.lk/en/statistics/economic-indicators/price-report" target="_blank" rel="noopener">Central Bank daily price report</a> ·
        <a href="https://www.harti.gov.lk/weekly-price.php" target="_blank" rel="noopener">HARTI weekly bulletin</a> ·
        <a href="https://www.keellssuper.com/" target="_blank" rel="noopener">Keells</a> ·
        <a href="https://cargillsonline.com/" target="_blank" rel="noopener">Cargills Online</a></p>
      <div class="row"><input class="lined" id="pQ" placeholder="find an ingredient…" aria-label="Find an ingredient"><button class="btn sm" id="pReset">use the list’s prices again</button></div>
      <table class="pricetab"><thead><tr><th>Ingredient</th><th>Price for</th><th>List price</th><th>Market today</th><th>My price</th></tr></thead><tbody id="pBody"></tbody></table></section>`;
  const draw=()=>{const k=bPeople,rows=allRecipes().filter(r=>!bType||mealOK(r,bType)).map(r=>{const c=costOf(r,k/(r.serves||1));return{r,c}}).filter(x=>x.c.lines.length&&x.c.total>0)
      .sort((a,b)=>a.c.total-b.c.total),fit=rows.filter(x=>x.c.total<=bAmt),over=rows.filter(x=>x.c.total>bAmt&&x.c.total<=bAmt*1.2);
    $('#bSum').innerHTML=fit.length?`<b>${fit.length}</b> dish${fit.length>1?'es':''} fit ${money(bAmt)} for ${k} ${k>1?'people':'person'} (${money(bAmt/k)} each)${over.length?` · ${over.length} more are just over`:''}`
      :`Nothing fits ${money(bAmt)} for ${k} yet${rows.length?` — the cheapest is ${moneyR(rows[0].c.total)}`:''}.`;
    const card=({r,c},over)=>`<div class="bcard${over?' over':''}">${polaroid(r,0,true)}
      <p class="bcost"><b>${moneyR(c.total)}</b> · ${moneyR(c.total/k)} each${over?` <em>${moneyR(c.total-bAmt)} over</em>`:` <em class="left">${moneyR(bAmt-c.total)} left</em>`}${c.missing?`<small>+${c.missing} not priced</small>`:''}</p>
      <button class="hand bpopbtn" data-bpop="${esc(r.id)}">🧾 ingredients &amp; prices</button></div>`;
    $('#bList').innerHTML=fit.map(x=>card(x)).join('')+(over.length?`<h3 class="hand overh">just over budget</h3>`+over.map(x=>card(x,1)).join(''):'');hydrate($('#bList'));
    $$('[data-bpop]',el).forEach(b=>b.onclick=()=>{const x=[...fit,...over].find(x=>x.r.id===b.dataset.bpop);if(x)costPopup(x.r,x.c,k)})};
  /* the full price list for one dish, in a popup so the cards stay in line */
  const costPopup=(r,c,k)=>{const left=bAmt-c.total,m=modal(`<div class="bpop">
      <div class="bpophead"><div class="bpopart">${art(r.art||'dish')}</div><div><h2 class="script">${esc(r.name)}</h2>
        <p class="hand">for ${k} ${k>1?'people':'person'} · <b>${moneyR(c.total)}</b> · ${moneyR(c.total/k)} each ·
        ${left>=0?`<em class="left">${moneyR(left)} left</em>`:`<em class="overt">${moneyR(-left)} over</em>`}</p></div></div>
      ${costLines(c)}<p class="hint">${priceNote(c)}</p>
      <div class="row"><a class="btn primary sm" href="#/r/${encodeURIComponent(r.id)}">open the recipe →</a><button class="btn sm" id="bpShop">🛒 add all to my shopping list</button></div></div>`,'bpopcard');
    $('#bpShop',m).onclick=()=>{let n=0;for(const i of r.ing||[]){if(i[3]||!i[2])continue;S.list.push({t:[i[0]!=null?fmtQ(i[0]*c.k):'',i[1],i[2]].filter(Boolean).join(' '),from:r.name,got:false});n++}
      save();closeModal();toast(`${n} things added to your shopping list`,'🛒')}};
  const prices=()=>{const q=$('#pQ').value.toLowerCase().trim();
    $('#pBody').innerHTML=PRICES.filter(it=>!q||[it.n,...it.k].join(' ').toLowerCase().includes(q)).map(it=>{const mine=S.prices?.[it.id];
      return`<tr><td>${esc(it.n)}</td><td>${it.u==='each'?'1 each':it.u==='tin'?'1 tin':it.u==='pack'?'1 pack':'1 '+it.u}</td><td>${money(it.p)}</td><td>${(mp=>mp?`<span class="mk" title="${esc(srcTitle(mp))}">${money(mp.p)}</span>`:'<small>—</small>')(marketPrice(it,originNow()==='list'?null:originNow()))}</td>
        <td><input type="number" min="0" step="10" data-pid="${esc(it.id)}" value="${mine??''}" placeholder="${it.p}" aria-label="My price for ${esc(it.n)}"></td></tr>`}).join('');
    $$('[data-pid]',el).forEach(i=>i.onchange=()=>{const v=i.value===''?null:Math.max(0,+i.value);S.prices=S.prices||{};if(v==null||!Number.isFinite(v))delete S.prices[i.dataset.pid];else S.prices[i.dataset.pid]=v;save();draw()})};
  $('#bAmt').oninput=e=>{bAmt=Math.max(0,+e.target.value||0);localStorage.setItem('kitchenBudget',bAmt);draw()};
  $('#bPeople').oninput=e=>{bPeople=Math.min(30,Math.max(1,Math.round(+e.target.value||1)));localStorage.setItem('kitchenBudgetPeople',bPeople);draw()};
  $$('[data-bt]',el).forEach(b=>b.onclick=()=>{bType=b.dataset.bt;$$('[data-bt]',el).forEach(x=>x.classList.toggle('on',x===b));draw()});
  $('#pQ').oninput=prices;$('#pReset').onclick=()=>{if(!S.prices||!Object.keys(S.prices).length)return;if(confirm('Go back to the price list for every ingredient?')){S.prices={};save();prices();draw()}};
  const bar=()=>{const c=mktChoice(),near=nearPlace(),town=c.startsWith('town:')?c.slice(5):null;
    const label=c==='list'?'🧾 the price list only':c==='avg'?'⚖️ all of Sri Lanka':town?'🏙️ '+placeName(town):near?'📍 near '+placeName(near.t):'📍 near me';
    const towns=Object.entries(PLACES()).map(([t,v])=>[t,v.name]).sort((a,b)=>a[1].localeCompare(b[1]));
    const opt=(v,ic,n,extra='')=>`<button role="option" data-mk="${v}" class="${v===c?'on':''}" aria-selected="${v===c}"${extra}><b>${ic}</b>${esc(n)}</button>`;
    $('#mBar').innerHTML=`<span class="hand mklbl">prices from</span><span class="pickw lvlpick mktpick"><button class="tagbtn" id="mBtn" aria-haspopup="listbox" aria-expanded="false">${esc(label)} <i>▾</i></button>
        <div class="lvlmenu paper" role="listbox" aria-label="Where to take prices from" hidden><span class="tape t-gingham"></span>
          ${opt('auto','📍',near?'near me · '+placeName(near.t):'near me (uses your location)')}${opt('avg','⚖️','all of Sri Lanka (average)')}${opt('list','🧾','the price list only')}
          <p class="mksep hand">or pick a town</p><input class="mkfind" id="mFind" placeholder="type a town…" aria-label="Find a town">
          <div class="mktowns">${towns.map(([t,n])=>opt('town:'+t,MARKETS[t]?'🏪':'🏙️',n,` data-name="${esc(n.toLowerCase())}"`)).join('')}</div></div></span>
      <button class="btn sm" id="mLoc">${near?'find me again':'use my location'}</button>
      <span class="hint" id="mMsg">${MARKET_PRICES.length?priceNote():'Market prices aren’t set up yet, so the price list is used.'}${c==='auto'&&near&&near.km>150?` You are ${Math.round(near.km).toLocaleString('en-LK')} km from ${esc(placeName(near.t))}: these are Sri Lankan prices.`:''}</span>`;
    {const pk=$('.mktpick',el),mn=$('.lvlmenu',pk),btn=$('#mBtn'),find=$('#mFind'),shut=e=>{if(e&&pk.contains(e.target))return;mn.hidden=true;btn.setAttribute('aria-expanded','false');removeEventListener('pointerdown',shut)};
      btn.onclick=()=>{if(!mn.hidden)return shut();mn.hidden=false;btn.setAttribute('aria-expanded','true');addEventListener('pointerdown',shut);const on=$('.on',mn);on?.scrollIntoView({block:'nearest'});on?.focus()};
      pk.onkeydown=e=>{if(e.key==='Escape'){shut();btn.focus()}};
      find.oninput=()=>{const q=find.value.toLowerCase().trim();$$('.mktowns [data-mk]',mn).forEach(b=>b.hidden=!!q&&!b.dataset.name.includes(q))};
      find.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$$('.mktowns [data-mk]',mn).find(b=>!b.hidden)?.click()}};
      $$('[data-mk]',mn).forEach(b=>b.onclick=()=>{shut();const v=b.dataset.mk;localStorage.setItem(MKT_KEY,v);if(v==='auto'&&!nearPlace())locate();else{bar();draw();prices()}})}
    $('#mLoc').onclick=locate};
  /* only the nearest town's name and distance are kept, on this device; the position itself is not */
  const locate=()=>{const msg=$('#mMsg');if(!navigator.geolocation){msg.textContent='This browser can’t share your location — pick a town instead.';return}
    msg.textContent='finding you…';
    navigator.geolocation.getCurrentPosition(p=>{const n=nearestPlace({lat:p.coords.latitude,lng:p.coords.longitude});
        localStorage.setItem(NEAR_KEY,JSON.stringify({t:n.t,km:Math.round(n.km)}));localStorage.setItem(MKT_KEY,'auto');bar();draw();prices()},
      e=>{msg.textContent=e.code===1?'Location is turned off for this site — pick a town instead.':'Couldn’t find your location — pick a town instead.'},
      {enableHighAccuracy:false,timeout:15000,maximumAge:36e5})};
  bar();draw();prices();if(sec==='prices')setTimeout(()=>$('#prices').scrollIntoView({behavior:'smooth'}),60)}
