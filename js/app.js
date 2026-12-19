/* =========================================================
   Kitchen Academy — recipe journal
   ========================================================= */

/* ---------- little helpers ---------- */
function toast(msg,icon='♡'){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.innerHTML=`<span>${icon}</span>${esc(msg)}`;document.body.appendChild(t);setTimeout(()=>t.classList.add('out'),2400);setTimeout(()=>t.remove(),2900)}
function petals(n=60){const k=['♥','✿','❀','♡','✦'],c=['#e39aa0','#9bb08a','#f2c46b','#d08b8e','#c7a7d8'];for(let i=0;i<n;i++){const d=document.createElement('i');d.className='petal';d.textContent=k[i%k.length];
  d.style.cssText=`left:${Math.random()*100}vw;color:${c[i%c.length]};font-size:${12+Math.random()*16}px;animation-duration:${2.4+Math.random()*2.2}s;animation-delay:${Math.random()*.6}s;--dx:${(Math.random()-.5)*140}px`;document.body.appendChild(d);setTimeout(()=>d.remove(),5600)}}
let audioCtx;function chime(){try{audioCtx=audioCtx||new AudioContext();[0,.28,.56].forEach((t,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='triangle';o.frequency.value=[1047,1319,1568][i];g.gain.setValueAtTime(.18,audioCtx.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+t+.6);o.connect(g);g.connect(audioCtx.destination);o.start(audioCtx.currentTime+t);o.stop(audioCtx.currentTime+t+.65)})}catch(e){}}
function modal(html,cls=''){closeModal();const m=document.createElement('div');m.className='modal';m.id='modal';m.innerHTML=`<div class="mcard paper ${cls}"><span class="tape t-gingham" style="left:50%;--tr:-3deg"></span><button class="mx" aria-label="Close">✕</button>${html}</div>`;
  const from=document.activeElement,card=m.querySelector('.mcard');document.body.appendChild(m);m.onclick=e=>{if(e.target===m||e.target.closest('.mx'))closeModal()};
  card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.tabIndex=-1;const h=card.querySelector('h2');if(h){h.id=h.id||'modalT';card.setAttribute('aria-labelledby',h.id)}
  m.back=()=>{if(from&&from.isConnected&&from!==document.body)from.focus({preventScroll:true})};
  m.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented){e.stopPropagation();return closeModal()}if(e.key!=='Tab')return;
    const f=$$('a[href],button,input,select,textarea,summary,[tabindex="0"]',card).filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const a=document.activeElement;
    if(e.shiftKey&&(a===f[0]||a===card)){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&a===f.at(-1)){e.preventDefault();f[0].focus()}});
  card.focus({preventScroll:true});return card}
function closeModal(){const m=$('#modal');if(!m)return;m.remove();m.back&&m.back()}
const tapeOf=i=>TAPE_CYCLE[Math.abs(i)%TAPE_CYCLE.length];
const coverOf=r=>(r.photos||[])[0];
const swash=`<svg class="swash" viewBox="0 0 300 24" aria-hidden="true"><path d="M4 16 C60 4 120 22 180 12 S270 6 296 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M230 18 c10 -8 22 -8 30 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;

/* ---------- journal-wide settings ---------- */
function applySettings(){const s=S.settings,b=document.body;b.className=b.className.replace(/\btable-\S+/g,'').trim();b.classList.add('table-'+s.table);
  const R=document.documentElement.style;R.setProperty('--hand',`'${s.hand}'`);R.setProperty('--script',`'${s.script}'`);const[a,a2]=ACCENTS[s.accent]||ACCENTS.sage;R.setProperty('--acc',a);R.setProperty('--acc2',a2);
  b.classList.toggle('notips',!s.tips);$('#brandT').textContent=s.title;$('#brandS').textContent=s.sub}
function renderHeader(){$('#hCooked').textContent=Object.keys(S.cooked).length;$('#hLessons').textContent=Object.keys(S.lessons).length;$('#hXp').textContent=S.pts;
  const n=S.list.filter(i=>!i.got).length;$('#listN').textContent=n||'';$('#listN').hidden=!n}
/* pen doodles for the buttons, drawn in the same ink as the page */
const DZ={cook:'M7 13c-4-1-4-7 1-7 1-4 7-4 8 0 5 0 5 6 1 7v6H7zM7 16h10',love:'M12 20C3 14 4 5 8.500 5 11 5 12 7.500 12 8.500 12 7.500 13 5 15.500 5 20 5 21 14 12 20z',made:'M4 13l5 6L20 5',family:'M5 5c3-1.500 5-1 7 1 2-2 4-2.500 7-1v13c-3-1.500-5-1-7 1-2-2-4-2.500-7-1zM12 6v13M8.500 12c-2-1.300-1.500-3-.6-3 .4 0 .6.500.6.700 0-.2.2-.7.600-.7.900 0 1.400 1.700-.6 3z',
  photo:'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600z',deco:'M12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM12 9.500c-2-3-1-6 0-6s2 3 0 6zM14.400 11.200c2-3 5-3 5.300-2s-2 3-5.300 2zM13.500 14c3.500.600 4.700 3.500 4 4.200s-3.500-.800-4-4.200zM10.500 14c-3.500.600-4.700 3.500-4 4.200s3.500-.800 4-4.200zM9.600 11.200c-2-3-5-3-5.300-2s2 3 5.300 2z',
  edit:'M4.500 19.500l1-4.500L16 4.500l3.500 3.500L9 18.500zM14 6.500l3.500 3.500',save:'M7 4h10v16l-5-4-5 4z',share:'M12 15V4M8 7.500L12 3.500l4 4M6 11H4.500v9h15v-9H18',print:'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',more:'M6 12h.01M12 12h.01M18 12h.01',cloud:'M7 18c-5 0-5-6.500-1-7 .5-5.500 8.500-6.500 10-1.500 5 0 5 8.500 0 8.500z',list:'M5 6h2M10 6h9M5 12h2M10 12h9M5 18h2M10 18h9'};
const dz=k=>`<svg class="dz dz-${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${DZ[k]}"/></svg>`;
const TAB_SHORT={'':['cookbook','Recipes'],plan:['calendar','Planner'],learn:['chalkboard','School'],tools:['crock','Tools'],list:['shopbag','Shop'],me:['apron','Kitchen']};
function drawTabs(){$('#tabs').innerHTML=TABS.map(([v,n],i)=>`<a href="#/${v}" data-v="${v}" class="tab tab${i}" aria-label="${esc(n)}"><i class="tico" aria-hidden="true">${art((TAB_SHORT[v]||['flowers'])[0])}</i><span class="tlong">${n}</span><span class="tshort">${(TAB_SHORT[v]||[0,n])[1]}</span>${v==='list'?' <b id="listN" class="tabn" hidden></b>':''}</a>`).join('');$$('#tabs a').forEach(x=>x.classList.toggle('on',x.dataset.v===(location.hash.replace(/^#\/?/,'').split('/')[0])))}
drawTabs();

/* ---------- router ---------- */
let leaving=[];const onLeave=f=>leaving.push(f);
function route(){leaving.forEach(f=>{try{f()}catch(e){}});leaving=[];closeModal();closeCook();document.body.classList.remove('decorating');
  const[v='',a,b]=location.hash.replace(/^#\/?/,'').split('/').map(decodeURIComponent),el=$('#app');el.className='';
  ({'':home,r:recipePage,new:editor,edit:editor,learn,tools,list:shopList,me,plan:planner,fridge,gear:typeof gearPage==='function'?gearPage:home,budget:typeof budgetPage==='function'?budgetPage:home,s:typeof sharedPage==='function'?sharedPage:home,family:typeof familyPage==='function'?familyPage:home,admin:typeof adminPage==='function'?adminPage:home,about:typeof aboutPage==='function'?aboutPage:home,cooks:typeof communityPage==='function'?communityPage:home,c:typeof communityRecipe==='function'?communityRecipe:home}[v]||home)(el,a,b);
  const tab=['admin','about'].includes(v)?'me':['r','new','edit','cooks','c','s','family'].includes(v)?'':['fridge','gear','budget'].includes(v)?'tools':v;$$('#tabs a').forEach(x=>{const on=x.dataset.v===tab;x.classList.toggle('on',on);if(on)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
  hydrate(el);window.scrollTo(0,0)}
addEventListener('hashchange',route);

/* =========================================================
   HOME — the journal cover and a table full of polaroids
   ========================================================= */
let fCat='All',favOnly=false,query='',fDiff='',fCui='',fType='';
const LVL_DOTS={Easy:'●○○',Medium:'●●○',Hard:'●●●'};
function home(el){
  const cats=['All',...new Set(allRecipes().map(r=>r.cat).filter(Boolean))];if(!cats.includes(fCat))fCat='All';
  const cuis=[...new Set(allRecipes().map(r=>r.cuisine).filter(Boolean))];if(fCui&&!cuis.includes(fCui))fCui='';
  const SE=coverSeason(),ca=SE?SE.art:['whisk','flowers','pancakes'],tp=SE?SE.tapes:['gingham','floral'];if(fCol&&!S.cols.some(c=>c.id===fCol))fCol='';
  el.innerHTML=`<section class="cover paper paper-${S.settings.paper}${SE?' season s-'+SE.id:''}">
    <span class="tape t-${tp[0]}" style="left:9%;--tr:-7deg"></span><span class="tape t-${tp[1]}" style="right:11%;--tr:6deg"></span>
    <div class="cover-art ca1">${art(ca[0])}</div><div class="cover-art ca2">${art(ca[1])}</div><div class="cover-art ca3">${art(ca[2])}</div>
    ${SE?SE.float.map((k,i)=>`<span class="sfloat" style="${['left:24%;top:9%','right:27%;top:7%','left:15%;top:52%','right:19%;bottom:10%','left:6%;bottom:7%','right:6%;bottom:30%'][i%6]};--r:${(i%2?1:-1)*(8+i*4)}deg;--d:${i*.6}s">${art(k)}</span>`).join(''):''}
    ${SE?`<p class="hand seasonline">${SE.greet}</p>`:''}<p class="hand kicker">welcome to</p><h1 class="script ttl">${esc(S.settings.title)}</h1><p class="hand sub">${esc(S.settings.sub)} ♡</p>
    <div class="searchline"><span>⌕</span><input id="q" placeholder="search recipes, ingredients or tags…" value="${esc(query)}" aria-label="Search recipes"></div>
  </section>
  <section class="shelf paper" aria-label="Filter recipes">
    <span class="tape t-kraft" style="left:46%;--tr:-3deg"></span>
    <div class="shrow"><p class="shlbl hand"><b>✿</b>what’s cooking?</p>
      <div class="cats">${cats.map((c,i)=>`<button class="washi t-${tapeOf(i)}${c===fCat?' on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div class="tagrack"><div class="lvlpick pickw" id="diff"><button class="tagbtn lvltag${fDiff?' on':''}" id="diffBtn" aria-haspopup="listbox" aria-expanded="false">${fDiff?LVL_DOTS[fDiff]+' '+fDiff.toLowerCase():'any level'} <i>▾</i></button>
        <div class="lvlmenu paper" role="listbox" hidden><span class="tape t-gingham"></span>${[['','any level','✿'],...['Easy','Medium','Hard'].map(d=>[d,d.toLowerCase(),LVL_DOTS[d]])].map(([v,n,ic])=>`<button role="option" data-lv="${v}" class="${fDiff===v?'on':''}" aria-selected="${fDiff===v}"><b>${ic}</b>${n}</button>`).join('')}</div></div>
      <span class="pickw"><button class="tagbtn favtag${favOnly?' on':''}" id="favOnly" aria-pressed="${favOnly}"><b class="hrt">${favOnly?'♥':'♡'}</b> favourites</button></span></div></div>
    <div class="shtabs"><p class="shlbl hand"><b>✦</b>find by</p><div class="shtablist" id="shTabs" role="tablist" aria-label="More ways to find a recipe"></div>
      <a class="fridgelink" href="#/fridge"><span>${art('fridge')}</span><b>What can I cook?</b><small>tick what’s in your fridge</small></a></div>
    <div class="shpanel" id="sp-meals" role="tabpanel" hidden>
      <div class="mealtypes" role="group" aria-label="Easy meals">${MEAL_TYPES.map(([id,ic,n,w])=>`<button class="mtype${fType===id?' on':''}" data-mt="${id}" title="${esc(w)}" aria-pressed="${fType===id}"><i>${ic}</i>${esc(n)}</button>`).join('')}<a class="mtype kitlink" href="#/budget">💰 cook on a budget</a><a class="mtype kitlink" href="#/gear">📖 how to use your microwave, oven &amp; kit</a></div></div>
    ${cuis.length?`<div class="shpanel" id="sp-world" role="tabpanel" hidden>
      <div class="stampwrap"><button class="stnav prev" aria-label="Scroll cuisines left">‹</button>
      <div class="pstamps" id="stamps" role="group" aria-label="Cuisine from around the world">${['',...cuis].map((c,i)=>`<button class="stamp-c sc${i%6}${c===fCui?' on':''}" data-cu="${esc(c)}"><span><i>${c?CUI_IC[c]||'🍽':'🌍'}</i><em>${c?esc(c):'everywhere'}</em><small>${c?allRecipes().filter(r=>r.cuisine===c).length:allRecipes().length}</small></span></button>`).join('')}</div>
      <button class="stnav next" aria-label="Scroll cuisines right">›</button></div></div>`:''}
    <div class="shpanel" id="sp-cols" role="tabpanel" hidden>
      <div class="coltabs" id="colTabs">${colTabsHTML()}</div></div>
    <p class="hand shsum" id="shSum" aria-live="polite"></p>
  </section>
  <section class="famrow" id="famRow" aria-label="Family cookbook" hidden></section>
  <section class="cooksrow paper" id="cooksRow" aria-label="Recipes from other cooks"></section>
  <div class="board" id="board"></div>`;
  const drawTabs=()=>{const box=$('#shTabs',el);if(!box)return;const open=shOpen,col=S.cols.find(c=>c.id===fCol),mt=MEAL_TYPES.find(m=>m[0]===fType);
    const T=[['meals','speedymug','easy meals',mt?mt[1]+' '+mt[2]:'',()=>{fType=''}],...(cuis.length?[['world','globe','around the world',fCui?(CUI_IC[fCui]||'🍽')+' '+fCui:'',()=>{fCui=''}]]:[]),
      ['cols','recipebox','my collections',col?col.name:'',()=>{fCol=''}]];
    box.innerHTML=T.map(([id,ic,n,pick])=>`<span class="shtab${open===id?' open':''}${pick?' has':''}"><button role="tab" data-sh="${id}" aria-selected="${open===id}" aria-controls="sp-${id}"><b>${art(ic)}</b><span>${n}</span>${pick?`<em>${esc(pick)}</em>`:''}<i>${open===id?'▴':'▾'}</i></button>${pick?`<button class="shx" data-shx="${id}" aria-label="Clear ${n}">✕</button>`:''}</span>`).join('');
    $$('.shpanel',el).forEach(p=>p.hidden=p.id!=='sp-'+open);
    $$('[data-sh]',box).forEach(b=>b.onclick=()=>{shOpen=shOpen===b.dataset.sh?'':b.dataset.sh;localStorage.setItem('kitchenShelfTab',shOpen);drawTabs();
      if(shOpen==='world'){const st=$('#stamps',el);st?.onscroll?.()}});
    $$('[data-shx]',box).forEach(b=>b.onclick=()=>{T.find(t=>t[0]===b.dataset.shx)[4]();
      $$('[data-mt]',el).forEach(x=>{x.classList.toggle('on',x.dataset.mt===fType);x.setAttribute('aria-pressed',x.dataset.mt===fType)});$$('[data-cu]',el).forEach(x=>x.classList.toggle('on',x.dataset.cu===fCui));
      const ct=$('#colTabs');if(ct){ct.innerHTML=colTabsHTML();bindColTabs(el)}drawBoard()})};
  homeTabs=drawTabs;drawTabs();
  $$('.cats [data-c]',el).forEach(b=>b.onclick=()=>{fCat=b.dataset.c;$$('.cats [data-c]',el).forEach(x=>x.classList.toggle('on',x===b));drawBoard()});
  $$('[data-mt]',el).forEach(b=>b.onclick=()=>{fType=fType===b.dataset.mt?'':b.dataset.mt;$$('[data-mt]',el).forEach(x=>{x.classList.toggle('on',x.dataset.mt===fType);x.setAttribute('aria-pressed',x.dataset.mt===fType)});drawBoard()});
  $$('[data-cu]',el).forEach(b=>b.onclick=()=>{fCui=b.dataset.cu;$$('[data-cu]',el).forEach(x=>x.classList.toggle('on',x===b));drawBoard()});
  {const st=$('#stamps',el);if(st){$$('.stnav',el).forEach(b=>b.onclick=()=>st.scrollBy({left:(b.classList.contains('next')?1:-1)*st.clientWidth*.7,behavior:'smooth'}));
    const on=$('.on',st);if(on)st.scrollLeft=on.offsetLeft-st.clientWidth/2+on.offsetWidth/2;
    const ends=()=>{st.parentNode.classList.toggle('atL',st.scrollLeft<4);st.parentNode.classList.toggle('atR',st.scrollLeft+st.clientWidth>st.scrollWidth-4)};st.onscroll=ends;ends()}}
  $('#q').oninput=e=>{query=e.target.value;drawBoard()};{const pk=$('#diff'),mn=$('.lvlmenu',pk),btn=$('#diffBtn'),shut=e=>{if(e&&pk.contains(e.target))return;mn.hidden=true;btn.setAttribute('aria-expanded','false');removeEventListener('pointerdown',shut)};
    btn.onclick=()=>{if(!mn.hidden)return shut();mn.hidden=false;btn.setAttribute('aria-expanded','true');addEventListener('pointerdown',shut)};
    pk.onkeydown=e=>{if(e.key==='Escape'){shut();btn.focus()}};
    $$('[data-lv]',mn).forEach(b=>b.onclick=()=>{fDiff=b.dataset.lv;shut();btn.classList.toggle('on',!!fDiff);btn.innerHTML=`${fDiff?LVL_DOTS[fDiff]+' '+fDiff.toLowerCase():'any level'} <i>▾</i>`;
      $$('[data-lv]',mn).forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});drawBoard()});onLeave(()=>removeEventListener('pointerdown',shut))}
  bindColTabs(el);
  $('#favOnly').onclick=e=>{favOnly=!favOnly;const b=e.currentTarget;b.classList.toggle('on',favOnly);b.setAttribute('aria-pressed',favOnly);b.innerHTML=`<b class="hrt">${favOnly?'♥':'♡'}</b> favourites`;drawBoard()};
  drawBoard();if(typeof drawCooksRow==='function')drawCooksRow();if(typeof drawFamRow==='function')drawFamRow()}
function polaroid(r,i,small){const h=hash(r.id),rot=((h%7)-3)*.9,c=coverOf(r),n=S.cooked[r.id],fav=S.fav.includes(r.id),np=(r.photos||[]).length;
  return`<a class="polaroid card${small?' small':''}" href="#/r/${encodeURIComponent(r.id)}" style="--rot:${rot}deg">
    <span class="tape t-${tapeOf(h)}" style="--tr:${(h%9)-4}deg"></span>
    <div class="ph${c?'':' illus'}">${c?`<img data-ref="${esc(c)}" alt="">`:art(r.art||'dish','',lookOf(r).style.art)}${n?`<span class="madestamp">made ×${n}</span>`:''}${r.fam&&!small?'<span class="famtag washi small t-gingham">family</span>':''}${np>1&&!small?`<span class="phcount" title="${np} photos">📷 ${np}</span>`:''}</div>
    ${small?'':`<button class="heart${fav?' on':''}" data-fav="${esc(r.id)}" aria-label="${fav?'Remove from':'Add to'} favourites: ${esc(r.name)}" aria-pressed="${fav}">${fav?'♥':'♡'}</button><button class="bmk${S.cols.some(c=>c.ids.includes(r.id))?' on':''}" data-bmk="${esc(r.id)}" title="Save to a collection" aria-label="Save ${esc(r.name)} to a collection">🔖</button>`}
    <b class="cap">${esc(r.name)}</b>${small?'':`<small>${[fmtTime(r.time),r.serves?'serves '+r.serves:'',(r.diff||'').toLowerCase()].filter(Boolean).join(' · ')}</small>`}</a>`}
let shOpen=localStorage.getItem('kitchenShelfTab')||'',homeTabs=null;
function drawBoard(){const q=query.toLowerCase().trim();
  const list=allRecipes().filter(r=>(fCat==='All'||r.cat===fCat)&&(!fCui||r.cuisine===fCui)&&(!fType||mealOK(r,fType))&&(!fDiff||r.diff===fDiff)&&(!favOnly||S.fav.includes(r.id))&&(!fCol||(S.cols.find(c=>c.id===fCol)?.ids||[]).includes(r.id))&&
    (!q||[r.name,r.tagline,r.cat,r.cuisine,r.from,...(r.skills||[]),...mealTypesOf(r).map(m=>m[2]),...(r.ing||[]).map(i=>i[2])].join(' ').toLowerCase().includes(q)));
  const b=$('#board');homeTabs?.();
  const sum=$('#shSum');if(sum){const on=[fCat!=='All'&&fCat,fDiff&&fDiff.toLowerCase(),favOnly&&'favourites',MEAL_TYPES.find(m=>m[0]===fType)?.[2],fCui,S.cols.find(c=>c.id===fCol)?.name,q&&'“'+query.trim()+'”'].filter(Boolean);
    sum.innerHTML=`<b>${list.length}</b> recipe${list.length===1?'':'s'}${on.length?' · '+on.map(esc).join(' · ')+` <button class="linkbtn" id="clrF">clear all</button>`:''} <a href="#board" class="jump" id="toBoard">↓ see them</a>`;
    $('#toBoard').onclick=e=>{e.preventDefault();b.scrollIntoView({behavior:'smooth',block:'start'})};
    $('#clrF')?.addEventListener('click',()=>{fCat='All';fDiff='';favOnly=false;fType='';fCui='';fCol='';query='';route()})}
  b.innerHTML=`<a class="polaroid card addcard" href="#/new" style="--rot:-1.5deg"><span class="tape t-kraft" style="--tr:3deg"></span><div class="ph"><span class="plus">＋</span><span class="hand">write a new recipe</span></div><b class="cap">add your own</b><small>photos, notes & all</small></a>`+
    (list.length?list.map(r=>polaroid(r)).join(''):`<p class="hand empty">No recipes match — try another word ♡</p>`);
  $$('[data-fav]',b).forEach(x=>x.onclick=e=>{e.preventDefault();toggleFav(x.dataset.fav);drawBoard()});
  $$('[data-bmk]',b).forEach(x=>x.onclick=e=>{e.preventDefault();colPicker(getR(x.dataset.bmk),()=>{const box=$('#colTabs');if(box){box.innerHTML=colTabsHTML();bindColTabs($('#app'))}x.classList.toggle('on',S.cols.some(c=>c.ids.includes(x.dataset.bmk)))})});hydrate(b)}
function toggleFav(id){const i=S.fav.indexOf(id);i<0?S.fav.push(id):S.fav.splice(i,1);save();checkBadges()}

/* =========================================================
   RECIPE — an open spiral-bound book
   ========================================================= */
let panK=1,panNote='',servings=1,got=new Set(),cur=null,decorating=false,selSt=-1;
function recipePage(el,id){const r=getR(id);if(!r){el.innerHTML=`<div class="paper note-404"><h1 class="script">Oh no!</h1><p class="hand">This recipe isn’t in your journal any more. <a href="#/">Back to all recipes</a></p></div>`;return}
  cur=r;servings=r.serves||1;panK=1;panNote='';got=new Set();decorating=false;selSt=-1;drawRecipe(el);
  const key=e=>{if(!decorating||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const L=lookOf(cur),d=L.deco[selSt];if(!d)return;
    const mv={ArrowLeft:[-.5,0],ArrowRight:[.5,0],ArrowUp:[0,-.5],ArrowDown:[0,.5]}[e.key];if(mv){e.preventDefault();d.x+=mv[0];d.y+=mv[1];setLook(cur.id,{deco:L.deco});drawStickers();return}
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();L.deco.splice(selSt,1);selSt=-1;setLook(cur.id,{deco:L.deco});drawStickers()}if(e.key==='Escape')toggleDecorate(false)};
  addEventListener('keydown',key);onLeave(()=>{removeEventListener('keydown',key);$('#tray')?.remove()})}
function ingHTML(r){const k=servings/(r.serves||1)*panK;return(r.ing||[]).map((i,n)=>{if(i[3])return`<li class="ihead">${esc(i[2])}</li>`;const[q,u]=convQ(i[0]!=null?i[0]*k:null,i[1],i[2]);
  return`<li data-n="${n}" class="${got.has(n)?'got':''}" role="checkbox" tabindex="0" aria-checked="${got.has(n)}"><span class="q">${esc([q!=null?fmtQ(q):'',u].filter(Boolean).join(' '))}</span> <span class="nm">${esc(i[2])}</span></li>`}).join('')}
function drawRecipe(el){const r=cur,{style:st}=lookOf(r),[a1,a2]=ACCENTS[st.accent]||ACCENTS.sage,ph=r.photos||[],useArt=!!r.art||!ph.length;
  const heroPh=useArt?null:ph[0],sidePh=useArt?ph[0]:ph[1],gallery=ph.slice(useArt?1:2),fav=S.fav.includes(r.id);
  const pol=(ref,cls,i)=>`<figure class="polaroid photo ${cls}" data-ph="${esc(ref)}" style="--rot:${((hash(ref)%7)-3)*1.2}deg"><span class="tape t-${st.tape}" style="--tr:${(hash(ref)%9)-4}deg"></span><div class="ph"><img data-ref="${esc(ref)}" alt="Photo of ${esc(r.name)}"></div><figcaption class="pcap" contenteditable="plaintext-only" spellcheck="false" data-cap="${esc(ref)}" data-ph-text="✎ write on me" aria-label="Caption for this photo">${esc((r.captions||{})[ref]||'')}</figcaption></figure>`;
  el.innerHTML=`<div class="rtools">
    <a class="back hand" href="#/">← all recipes</a>
    <div class="acts">
      <button class="btn primary" id="cookBtn">${dz('cook')}<span>Start cooking</span></button>
      <button class="btn" id="favBtn" aria-pressed="${fav}">${dz('love')}<span>${fav?'Loved':'Love it'}</span></button>
      <button class="btn" id="madeBtn">${dz('made')}<span>I made this</span></button>
      ${typeof famButton==='function'?famButton(r):''}
      <label class="btn" id="photoBtn">${dz('photo')}<span>Add photos</span><input type="file" id="addPh" accept="image/*" multiple hidden></label>
      <button class="btn" id="decoBtn">${dz('deco')}<span>Decorate</span></button>
      <a class="btn" id="editBtn" href="#/edit/${encodeURIComponent(r.id)}">${dz('edit')}<span>Edit</span></a>
      <button class="btn" id="colBtn" title="Save to a collection">${dz('save')}<span>${S.cols.some(c=>c.ids.includes(r.id))?'In a collection':'Collections'}</span></button>
      <button class="btn" id="shareBtn" title="Share as a picture or PDF" aria-label="Share as a picture or PDF">${dz('share')}<span class="ponly">Share</span></button>
      <button class="btn" id="printBtn" title="Print this recipe" aria-label="Print this recipe">${dz('print')}<span class="ponly">Print</span></button>
      <button class="btn" id="moreBtn" title="More" aria-label="More choices">${dz('more')}<span class="ponly">More</span></button>
    </div></div>
  <article class="book" id="book" style="--acc:${a1};--acc2:${a2};--tfont:'${st.font}'">
    <section class="page left paper-${st.paper}" data-p="L">
      ${cornerHTML(st)}
      <header class="rhead"><div class="ttl">
          <h1 class="rtitle">${esc(r.name)}</h1>${swash}
          ${r.tagline?`<p class="tagline">${esc(r.tagline)}</p>`:''}${r.from?`<p class="from">from ${esc(r.from)}</p>`:''}${typeof famLine==='function'?famLine(r):''}
          <p class="meta">${[r.time?'⏱ '+fmtTime(r.time):'',r.serves?'♨ serves '+r.serves:'',r.diff?'✿ '+r.diff.toLowerCase():'',r.cat?'❀ '+r.cat.toLowerCase():'',r.cuisine?'🌍 '+esc(r.cuisine):''].filter(Boolean).join('<i>·</i>')}</p>
          ${(r.skills||[]).length?`<p class="skills">${r.skills.map((s,i)=>`<span class="washi small t-${tapeOf(i+2)}">${esc(s)}</span>`).join('')}</p>`:''}
          ${mealTagsHTML(r)}
        </div>
        <div class="hero">${heroPh?pol(heroPh,'big'):art(r.art||'dish','heroart',st.art)}</div></header>
      ${r.desc?`<p class="desc">${esc(r.desc)}</p>`:''}
      <h2 class="label">Ingredients</h2>
      <div class="scaler">makes <button id="sM" aria-label="Fewer servings">−</button><b>${servings}</b><button id="sP" aria-label="More servings">+</button> serving${servings>1?'s':''}${servings!==(r.serves||1)?` <button class="reset" id="sR">reset</button>`:''}<span class="unitpick"><select id="uSys" aria-label="Measurements">${[['','as written'],['metric','metric (g, ml)'],['us','cups & ounces']].map(([v,n])=>`<option value="${v}"${(S.settings.units||'')===v?' selected':''}>${n}</option>`).join('')}</select><button class="reset" id="panBtn" title="Scale for a different pan">📏 ${panNote||'pan size'}</button></span></div>
      <ul class="ing" id="ing">${ingHTML(r)||'<li class="hint">No ingredients written yet.</li>'}</ul>
      <button class="btn sm" id="toList">🛒 add what I’m missing to my list</button>
      ${typeof costHTML==='function'?costHTML(r,servings/(r.serves||1)*panK,servings):''}
    </section>
    <div class="rings" aria-hidden="true"></div>
    <section class="page right paper-${st.paper}" data-p="R">${cornerHTML(st)}
      <h2 class="label">Instructions</h2>
      ${sidePh?pol(sidePh,'side'):''}
      <ol class="steps">${(r.steps||[]).map((s,i)=>`<li><span class="n">${i+1}</span><div><p>${esc(s.t)}</p>${s.timer?`<button class="chip" data-tm="${s.timer}">⏱ ${fmtSec(s.timer)}</button>`:''}${s.w?`<p class="why">♡ ${esc(s.w)}</p>`:''}</div></li>`).join('')||'<li class="hint">No steps written yet — tap ✎ Edit to add them.</li>'}</ol>
      ${r.notes?`<div class="notes"><h3>Notes</h3><p>${esc(r.notes).replace(/\n/g,'<br>')}</p></div>`:''}
      ${gallery.length?`<div class="gallery">${gallery.map(g=>pol(g,'mini')).join('')}</div>`:''}
      ${diaryHTML(r)}
      <div class="enjoy">${art('enjoy')}</div>
    </section>
  </article>`;
  const book=$('#book');
  $('#sM').onclick=()=>{if(servings>1){servings--;drawRecipe(el)}};$('#sP').onclick=()=>{if(servings<60){servings++;drawRecipe(el)}};$('#sR')&&($('#sR').onclick=()=>{servings=r.serves;drawRecipe(el)});
  $$('#ing li[data-n]').forEach(li=>{li.onclick=()=>{const n=+li.dataset.n;got.has(n)?got.delete(n):got.add(n);li.classList.toggle('got');li.setAttribute('aria-checked',got.has(n))};li.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();li.click()}}});
  $('#toList').onclick=()=>{const k=servings/(r.serves||1)*panK;let c=0;(r.ing||[]).forEach((i,n)=>{if(!i[3]&&!got.has(n)){S.list.push({t:[i[0]!=null?fmtQ(i[0]*k):'',i[1],i[2]].filter(Boolean).join(' '),from:r.name,got:false});c++}});save();toast(c?`${c} things added to your shopping list`:'You already have everything!','🛒')};
  $('#favBtn').onclick=()=>{toggleFav(r.id);drawRecipe(el)};$('#madeBtn').onclick=()=>markCooked(r);$('#cookBtn').onclick=()=>openCook(r);
  $('#printBtn').onclick=printBook;$('#shareBtn').onclick=()=>shareCard(r);$('#colBtn').onclick=()=>colPicker(r,()=>{const b=$('#colBtn');if(b)b.querySelector('span').textContent=S.cols.some(c=>c.ids.includes(r.id))?'In a collection':'Collections'});bindUnits(el,r);bindDiary(el,r);$('#moreBtn').onclick=()=>moreMenu(r);
  $('#addPh').onchange=async e=>{const f=[...e.target.files];if(!f.length)return;const R=JSON.parse(JSON.stringify(r));R.photos=R.photos||[];
    const here=location.hash;for(const x of f){try{R.photos.push(await saveImage(x))}catch(err){toast('That file isn’t a picture I can read','⚠️')}}putR(R);if(location.hash!==here)return;cur=R;drawRecipe(el);hydrate(el);toast('Photo added to the page','📷')};
  $$('[data-tm]',book).forEach(b=>b.onclick=()=>addTimer(r.name,+b.dataset.tm));
  $$('[data-ph]',book).forEach(f=>f.onclick=e=>{if(e.target.closest('[data-cap]'))return;if(!decorating)photoBox(r,f.dataset.ph,el)});
  bindCaptions(book);
  $('#decoBtn').onclick=()=>toggleDecorate(!decorating);
  if(typeof bindFamLine==='function')bindFamLine(r);
  drawStickers();bindStickers(book);if(decorating){document.body.classList.add('decorating');$('#decoBtn').classList.add('on')}}
/* type a caption right on the polaroid's white strip; it saves when you click away or press Enter */
function bindCaptions(root){$$('[data-cap]',root).forEach(c=>{if(!c.isContentEditable)c.setAttribute('contenteditable','true');
  c.onclick=e=>e.stopPropagation();
  c.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();c.blur()}if(e.key==='Escape'){c.textContent=((cur&&cur.captions)||{})[c.dataset.cap]||'';c.blur()}if(c.textContent.length>=48&&e.key.length===1&&!getSelection().toString())e.preventDefault()};
  c.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,(e.clipboardData.getData('text/plain')||'').replace(/\s+/g,' ').slice(0,48))};
  let tm=0;c.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>c.onblur(true),700)};
  c.onblur=quiet=>{clearTimeout(tm);if(!cur)return;const v=c.textContent.replace(/\s+/g,' ').trim().slice(0,48),ref=c.dataset.cap;if(quiet!==true)c.textContent=v;if(v===((cur.captions||{})[ref]||''))return;
    const R=JSON.parse(JSON.stringify(cur));R.captions={...(R.captions||{})};if(v)R.captions[ref]=v;else delete R.captions[ref];putR(R);cur=R;
    $$(`[data-cap="${CSS.escape(ref)}"]`).forEach(x=>{if(x!==c)x.textContent=v});if(quiet!==true)toast(v?'Caption saved':'Caption removed','✎')}})}
function photoBox(r,ref,el){const cap=(r.captions||{})[ref]||'',all=r.photos||[],at=all.indexOf(ref),N=all.length;
  const m=modal(`${N>1?`<button class="lbnav prev" id="pbPrev" aria-label="Previous photo">‹</button><button class="lbnav next" id="pbNext" aria-label="Next photo">›</button><p class="lbcount hand">${at+1} / ${N}</p>`:''}<figure class="polaroid photo lbpol" style="--rot:${at%2?1.5:-1.5}deg"><div class="ph"><img data-ref="${esc(ref)}" alt=""></div><input class="pcapin" id="pbCap" maxlength="48" placeholder="write a caption…" value="${esc(cap)}" aria-label="Caption"></figure>
    <div class="row"><button class="btn" id="pbCover">★ Use as main photo</button><button class="btn" id="pbDel">🗑 Remove from page</button><button class="btn primary" id="pbOk">✓ Done</button></div>`,'wide');hydrate(m);
  const clone=()=>JSON.parse(JSON.stringify(r)),redraw=R=>{putR(R);r=cur=R;drawRecipe(el);hydrate(el)};
  const saveCap=()=>{const v=$('#pbCap').value.trim();if(v===((r.captions||{})[ref]||''))return;const R=clone();R.captions={...(R.captions||{})};if(v)R.captions[ref]=v;else delete R.captions[ref];redraw(R)};
  $('#pbCap').onkeydown=e=>{if(e.key==='Enter'){saveCap();closeModal()}};$('#pbCap').onchange=saveCap;
  $('#pbOk').onclick=()=>{saveCap();closeModal()};
  if(N>1){const go=d=>{saveCap();const R=cur,L=R.photos||[];if(!L.length)return;const nx=L[(Math.max(0,L.indexOf(ref))+d+L.length)%L.length];closeModal();photoBox(R,nx,el)};
    $('#pbPrev').onclick=()=>go(-1);$('#pbNext').onclick=()=>go(1);
    const key=e=>{if(!m.isConnected)return removeEventListener('keydown',key);if(e.target.id==='pbCap')return;if(e.key==='ArrowLeft'){removeEventListener('keydown',key);go(-1)}else if(e.key==='ArrowRight'){removeEventListener('keydown',key);go(1)}};
    addEventListener('keydown',key)}
  $('#pbCover').onclick=async()=>{saveCap();const R=clone();R.photos=[ref,...R.photos.filter(x=>x!==ref)];if(R.art&&!await ask('Show this photo instead of the drawing at the top of the page?',{ok:'Use the photo',ic:'📷'}))return;R.art=R.art?'':R.art;closeModal();redraw(R)};
  $('#pbDel').onclick=()=>{const R=clone();R.photos=R.photos.filter(x=>x!==ref);if(R.captions)delete R.captions[ref];closeModal();redraw(R);if(!allRecipes().some(x=>(x.photos||[]).includes(ref)))dropImage(ref);toast('Photo removed','🗑')}}
function moreMenu(r){const fam=famMap().has(r.id)&&!S.edits[r.id],mine=!isBuiltIn(r.id),edited=!!S.edits[r.id];
  const m=modal(`<h2 class="script">${esc(r.name)}</h2><div class="stack">
    ${cloudOn()&&typeof Family!=='undefined'&&Family.error!=='setup'?(fam?'<button class="btn" id="mmFamOut">👪 Take out of the family cookbook</button>':''):''}
    <button class="btn" id="mmPlan">📅 Add to my meal plan</button>
    ${typeof cloudOn==='function'&&cloudOn()?`<button class="btn" id="mmLink">🔗 Share a link to this recipe</button>${typeof Community!=='undefined'&&(mine||edited)?`<button class="btn" id="mmEvery">🌍 ${Community.mine&&Community.mine[r.id]?'Update your shared copy':'Share with everyone in the app'}</button>`:''}`:''}
    <button class="btn" id="mmCopy">⧉ Make a copy to customise</button>
    ${edited?'<button class="btn" id="mmRestore">↺ Restore the original recipe</button>':''}
    <button class="btn" id="mmLook">✿ Reset page decorations</button>
    ${fam&&mine?'':`<button class="btn danger" id="mmDel">🗑 ${mine?'Delete this recipe':'Remove from my journal'}</button>`}</div>
    ${mine?'':'<p class="hint">Removed recipes can be brought back from <b>My kitchen</b>.</p>'}`);
  $('#mmFamOut')&&($('#mmFamOut').onclick=()=>famTakeOut(r));
  $('#mmPlan').onclick=()=>dayPicker(r);$('#mmLink')&&($('#mmLink').onclick=()=>{closeModal();shareLink(r)});$('#mmEvery')&&($('#mmEvery').onclick=()=>{closeModal();shareEveryone(r)});
  $('#mmCopy').onclick=()=>{const R=JSON.parse(JSON.stringify(r));delete R.fam;R.id=uid('my_');R.mine=true;R.name=r.name+' (my version)';S.mine.push(R);S.look[R.id]=JSON.parse(JSON.stringify(lookOf(r)));save();closeModal();location.hash='#/r/'+R.id;toast('Copy added to your journal','⧉')};
  $('#mmRestore')&&($('#mmRestore').onclick=async()=>{if(!await ask('Undo all your edits to this recipe?',{ok:'Restore it',ic:'↺'}))return;delete S.edits[r.id];save();closeModal();route()});
  $('#mmLook').onclick=()=>{delete S.look[r.id];save();closeModal();route()};
  $('#mmDel')&&($('#mmDel').onclick=async()=>{if(!await ask(mine?`Delete “${r.name}” and its photos? This can’t be undone.`:`Remove “${r.name}” from your journal?`,{ok:mine?'Delete':'Remove',danger:true,ic:'🗑'}))return;
    if(mine){S.mine=S.mine.filter(x=>x.id!==r.id);(r.photos||[]).forEach(dropImage);delete S.look[r.id]}else S.hidden.push(r.id);
    S.fav=S.fav.filter(x=>x!==r.id);save();closeModal();location.hash='#/';toast(mine?'Recipe deleted':'Recipe removed','🗑')})}
function markCooked(r){S.cooked[r.id]=(S.cooked[r.id]||0)+1;S.pts+=20;(S.diary[r.id]=S.diary[r.id]||[]).push({d:today(),s:0,n:''});save();petals();toast(`${r.name} — made! +20 points`,'🎉');checkBadges();refreshDiary(r);
  const here=location.hash;setTimeout(()=>{if(location.hash===here&&!$('#modal'))diaryModal(r,S.diary[r.id].length-1,true)},350)}

/* ---------- stickers & decorate mode ---------- */
const isEmo=k=>k.startsWith('emo:'),isTxt=k=>k.startsWith('txt:'),isPen=k=>!!ART[k]?.stamp||isTxt(k);
function stickerSVG(k,mode){if(k.startsWith('img_')||k.startsWith('http'))return`<img data-ref="${esc(k)}" alt="" draggable="false">`;
  if(isEmo(k))return`<svg class="art emo" viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="57" font-size="78" text-anchor="middle" dominant-baseline="middle">${esc(k.slice(4))}</text></svg>`;
  if(isTxt(k)){const t=k.slice(4),w=Math.max(70,[...t].length*19+28);return`<svg class="art wtxt" viewBox="0 0 ${w} 62" aria-hidden="true"><text x="${w/2}" y="42" font-size="36" text-anchor="middle" fill="currentColor" textLength="${w-24}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text></svg>`}
  return art(k,'',mode)}
const onPhone=matchMedia('(max-width:980px)');onPhone.addEventListener('change',()=>{if($('#book')&&!decorating)drawStickers()});
function drawStickers(){const book=$('#book');if(!book)return;$$('.stk,.stkrow',book).forEach(s=>s.remove());const L=lookOf(cur);
  if(onPhone.matches&&!decorating){for(const side of['L','R']){const D=L.deco.filter(d=>(d.p==='R')===(side==='R'));if(!D.length)continue;const pg=$(`.page[data-p="${side}"]`,book),at=side==='L'?$('#ing',pg):$('.steps',pg);
      at.insertAdjacentHTML('afterend',`<div class="stkrow" aria-hidden="true">${D.slice(0,12).map(d=>`<span class="stkin${isPen(d.k)?' stamp':''}${d.o?' cut':''}" style="--r:${Math.max(-18,Math.min(18,d.r||0))}deg;--s:${Math.max(.7,Math.min(1.5,d.s||1))}${d.c?';--stc:'+d.c:''}">${stickerSVG(d.k,L.style.art)}</span>`).join('')}</div>`)}hydrate(book);return}
  L.deco.forEach((d,i)=>{const pg=$(`.page[data-p="${d.p==='R'?'R':'L'}"]`,book);pg.insertAdjacentHTML('beforeend',`<div class="stk${isPen(d.k)?' stamp':''}${d.o?' cut':''}${i===selSt?' sel':''}" data-i="${i}" style="left:${d.x}%;top:${d.y}%;--s:${d.s};--r:${d.r||0}deg${d.c?';--stc:'+d.c:''}">${stickerSVG(d.k,L.style.art)}</div>`)});
  hydrate(book);drawStkBar()}
function drawStkBar(){$('#stkBar')?.remove();if(!decorating||selSt<0)return;const st=$(`.stk[data-i="${selSt}"]`);if(!st)return;
  st.insertAdjacentHTML('beforeend',`<div class="stkbar" id="stkBar"><button data-a="rl" title="Rotate left">⟲</button><button data-a="rr" title="Rotate right">⟳</button><button data-a="dn" title="Smaller">−</button><button data-a="up" title="Bigger">+</button><button data-a="fr" title="Bring to front">⤒</button><button data-a="ol" title="White sticker edge on/off">◌</button>${isPen(lookOf(cur).deco[selSt].k)?'<button data-a="cl" title="Change colour">🎨</button>':''}<button data-a="cp" title="Duplicate">⧉</button><button data-a="rm" title="Remove">🗑</button></div>`);
  $$('#stkBar button').forEach(b=>{b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();const L=lookOf(cur),d=L.deco[selSt];
    ({rl:()=>d.r=(d.r||0)-12,rr:()=>d.r=(d.r||0)+12,dn:()=>d.s=Math.max(.2,+(d.s*.85).toFixed(2)),up:()=>d.s=Math.min(4,+(d.s*1.15).toFixed(2)),
      fr:()=>{L.deco.splice(selSt,1);L.deco.push(d);selSt=L.deco.length-1},ol:()=>{d.o=d.o?0:1},cl:()=>{d.c=PENS[(PENS.indexOf(d.c||'')+1)%PENS.length]},cp:()=>{L.deco.push({...d,x:d.x+4,y:d.y+3});selSt=L.deco.length-1},rm:()=>{L.deco.splice(selSt,1);selSt=-1}})[b.dataset.a]();
    setLook(cur.id,{deco:L.deco});S.decorated=1;save();drawStickers()}})}
function bindStickers(book){
  book.addEventListener('pointerdown',e=>{if(!decorating)return;const st=e.target.closest('.stk');if(!st){if(!e.target.closest('.stkbar')){selSt=-1;drawStickers()}return}
    e.preventDefault();const i=+st.dataset.i;if(i!==selSt){selSt=i;$$('.stk.sel',book).forEach(x=>x.classList.remove('sel'));st.classList.add('sel');drawStkBar()}
    const L=lookOf(cur),d=L.deco[i],pg0=st.parentElement.getBoundingClientRect(),ox=e.clientX-(pg0.left+d.x/100*pg0.width),oy=e.clientY-(pg0.top+d.y/100*pg0.height);let moved=false;
    const move=ev=>{moved=true;const pages=$$('.page',book),pg=pages.find(p=>{const b=p.getBoundingClientRect();return ev.clientX>=b.left&&ev.clientX<=b.right&&ev.clientY>=b.top&&ev.clientY<=b.bottom})||st.parentElement;
      if(pg!==st.parentElement)pg.appendChild(st);const b=pg.getBoundingClientRect();d.p=pg.dataset.p;d.x=+((ev.clientX-ox-b.left)/b.width*100).toFixed(1);d.y=+((ev.clientY-oy-b.top)/b.height*100).toFixed(1);
      st.style.left=d.x+'%';st.style.top=d.y+'%'};
    const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);if(moved){setLook(cur.id,{deco:L.deco});S.decorated=1;save();checkBadges()}};
    addEventListener('pointermove',move);addEventListener('pointerup',up)})}
function toggleDecorate(on){decorating=on;selSt=-1;document.body.classList.toggle('decorating',on);$('#decoBtn')?.classList.toggle('on',on);$('#tray')?.remove();drawStickers();
  if(!on)return;const st=lookOf(cur).style;
  document.body.insertAdjacentHTML('beforeend',`<aside class="tray paper" id="tray"><div class="tray-head"><div class="tabs2"><button class="on" data-t="stk">✿ Stickers</button><button data-t="sty">🎨 Page style</button></div>
    <span class="hint">Drag a sticker onto the page (or click it) · drag to move · arrows nudge · Delete removes</span><button class="btn primary sm" id="trayDone">✓ Done</button></div>
    <div class="tray-body" id="trayStk">${paletteChips()}<div id="stkPane" class="stkpane" data-art="${esc(lookOf(cur).style.art||'')}"></div></div>
    <div class="tray-body" id="traySty" hidden>${styleHTML(st)}<div class="row"><button class="btn sm" id="clrStk">Remove all stickers</button><button class="btn sm" id="defStk">Reset to the original look</button></div></div></aside>`);
  const tray=$('#tray');hydrate(tray);$('#tray').style.setProperty('--acc',getComputedStyle($('#book')).getPropertyValue('--acc'));
  $$('.tabs2 button',tray).forEach(b=>b.onclick=()=>{$$('.tabs2 button',tray).forEach(x=>x.classList.toggle('on',x===b));$('#trayStk').hidden=b.dataset.t!=='stk';$('#traySty').hidden=b.dataset.t!=='sty'});
  $('#trayDone').onclick=()=>toggleDecorate(false);
  bindPalette($('#trayStk'),addSticker);
  bindStyle($('#traySty'),st,ns=>{setLook(cur.id,{style:ns});{const pp=$('#stkPane');if(pp){pp.dataset.art=ns.art||'';pp._draw&&pp._draw()}}S.decorated=1;save();const keep=decorating;drawRecipe($('#app'));hydrate($('#app'));if(keep){decorating=true;document.body.classList.add('decorating');$('#decoBtn').classList.add('on')}});
  $('#clrStk').onclick=()=>{setLook(cur.id,{deco:[]});selSt=-1;drawStickers()};
  $('#defStk').onclick=()=>{delete S.look[cur.id];save();toggleDecorate(false);drawRecipe($('#app'));hydrate($('#app'));toggleDecorate(true)}}
let trayGrp='doodle',dragJustEnded=false;
/* the sticker palette, shared by the Decorate tray and the recipe editor; add(k, at) places a sticker, at = drop point */
const paletteChips=()=>`<div class="chips2" role="tablist">${STICKER_GROUPS.map(([g,n])=>`<button type="button" data-g="${g}" class="${g===trayGrp?'on':''}">${n}</button>`).join('')}</div>`;
function bindPalette(root,add){const pane=$('.stkpane',root),draw=()=>drawPane(pane,add);pane._draw=draw;draw();
  $$('.chips2 button',root).forEach(b=>b.onclick=()=>{trayGrp=b.dataset.g;$$('.chips2 button',root).forEach(x=>x.classList.toggle('on',x===b));draw()});
  pane.onclick=e=>{if(dragJustEnded)return;const b=e.target.closest('[data-k]');if(b)add(b.dataset.k)};
  pane.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(b)dragNew(e,b.dataset.k,add)})}
/* drag a new sticker out of the palette: a little ghost follows the pointer and it is placed where you let go */
/* scroll the page while something is dragged near the top or bottom edge (the Decorate tray counts as the bottom) */
function edgeScroll(){let y=-1;const t=setInterval(()=>{if(y<0)return;const bot=$('#tray')?.getBoundingClientRect().top||innerHeight;if(y<80)scrollBy(0,-14);else if(y>bot-60&&y<bot)scrollBy(0,14)},16);
  return{at:v=>y=v,stop:()=>clearInterval(t)}}
function dragNew(e,k,add){if(e.button>0)return;if(e.pointerType==='mouse')e.preventDefault();const sx=e.clientX,sy=e.clientY,col=getComputedStyle(e.target.closest('[data-k]')).color,es=edgeScroll();let gh=null;
  const mv=ev=>{es.at(ev.clientY);if(!gh){if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<6)return;gh=document.createElement('div');gh.className='stk-ghost'+(isPen(k)?' stamp':'');gh.style.color=col;gh.innerHTML=stickerSVG(k,document.querySelector('.stkpane')?.dataset.art);hydrate(gh);document.body.appendChild(gh);document.body.classList.add('dragging-stk')}
    gh.style.left=ev.clientX+'px';gh.style.top=ev.clientY+'px'};
  const end=()=>{es.stop();removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',cancel);gh&&gh.remove();document.body.classList.remove('dragging-stk')},cancel=()=>{end();gh=null};
  const up=ev=>{end();if(!gh)return;dragJustEnded=true;setTimeout(()=>dragJustEnded=false,60);add(k,{x:ev.clientX,y:ev.clientY})};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',cancel)}
function drawPane(pane=$('#stkPane'),add=addSticker){if(!pane)return;const g=STICKER_GROUPS.find(x=>x[0]===trayGrp)||STICKER_GROUPS[0];
  const btn=k=>`<button type="button" data-k="${k}" title="${esc(ART[k].n)}" class="${ART[k].stamp?'stamp':''}">${art(k,'',pane.dataset.art)}</button>`;
  const inp=(id,ph,lbl)=>`<div class="stkadd"><input id="${id}" placeholder="${ph}" maxlength="${id==='emoIn'?12:40}"><button type="button" class="btn sm" data-add="${id}">${lbl}</button></div>`;
  pane.innerHTML=g[0]==='emoji'?inp('emoIn','type or paste any emoji…','+ Add')+`<div class="stkgrid emos">${EMOJI.map(e=>`<button type="button" data-k="emo:${e}" title="${e}">${e}</button>`).join('')}</div>`
    :g[0]==='words'?inp('txtIn','write your own words… e.g. Nana’s secret!','+ Add words')+`<div class="stkgrid wide">${g[2].filter(k=>ART[k]).map(btn).join('')}</div>`
    :g[0]==='mine'?`<div class="stkgrid">${S.stickers.map(k=>`<button type="button" data-k="${k}" class="mine-stk"><img data-ref="${k}" alt="" draggable="false"></button>`).join('')}<label class="upstk" title="Upload your own sticker (PNG with a transparent background works best)">⬆<small>upload a picture</small><input type="file" accept="image/*" hidden id="stkUp"></label></div><p class="hint">Tip: cut-out PNGs (transparent background) look like real stickers. Turn on the white edge with ◌.</p>`
    :`<div class="stkgrid">${(g[0]==='food'&&!g[2].length?FOOD_ART:g[2]).filter(k=>ART[k]).map(btn).join('')}</div>`;
  hydrate(pane);
  $$('[data-add]',pane).forEach(b=>{const i=$('#'+b.dataset.add),go=()=>{const v=i.value.trim();if(!v)return i.focus();add((b.dataset.add==='emoIn'?'emo:':'txt:')+v);i.value=''};b.onclick=go;i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}});
  $('#stkUp',pane)&&($('#stkUp',pane).onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const id=await saveImage(f,{max:600,alpha:true});S.stickers.push(id);save();drawPane(pane,add);add(id)}catch(err){toast('That file isn’t a picture I can read','⚠️')}})}
const defSize=k=>ART[k]?.food?1.3:ART[k]?.stamp?1.1:isTxt(k)?+Math.min(3.2,.8+[...k].length*.09).toFixed(2):isEmo(k)?.55:.8;
/* where a dropped sticker goes, in % of a surface; the sticker is centred on the drop point */
function dropPos(at,box,s,widthPct){const w=s*widthPct;return{x:+Math.max(-w/2,Math.min(100-w/2,(at.x-box.left)/box.width*100-w/2)).toFixed(1),y:+Math.max(-4,Math.min(98,(at.y-box.top)/box.height*100-w*box.width/box.height/2)).toFixed(1)}}
const inBox=(at,b)=>at.x>=b.left&&at.x<=b.right&&at.y>=b.top&&at.y<=b.bottom;
function addSticker(k,at){const book=$('#book'),cy=innerHeight/2,pages=$$('.page',book),s=defSize(k),L=lookOf(cur),extra={r:Math.round((Math.random()-.5)*16),...(isEmo(k)?{o:1}:{})};
  if(at){const pg=pages.find(p=>inBox(at,p.getBoundingClientRect()));if(!pg)return toast('Drop it onto the recipe page','✿');
    L.deco.push({k,p:pg.dataset.p,...dropPos(at,pg.getBoundingClientRect(),s,15),s,...extra})}
  else{let pg=pages.find(p=>{const b=p.getBoundingClientRect();return cy>=b.top&&cy<=b.bottom&&b.left+b.width/2>innerWidth/2-1})||pages.find(p=>{const b=p.getBoundingClientRect();return cy>=b.top&&cy<=b.bottom})||pages[0];
    const b=pg.getBoundingClientRect();L.deco.push({k,p:pg.dataset.p,x:40+Math.random()*16,y:Math.max(2,Math.min(90,(cy-b.top)/b.height*100-6)),s,...extra})}
  selSt=L.deco.length-1;setLook(cur.id,{deco:L.deco});S.decorated=1;save();drawStickers();checkBadges()}
/* shared paper / colour / tape pickers */
function styleHTML(st){return`<div class="stygrid">
  <div><h4>Paper</h4><div class="sw">${Object.entries(PAPERS).map(([k,n])=>`<button data-sty="paper" data-v="${k}" class="pap paper-${k}${st.paper===k?' on':''}" title="${n}"><span>${n}</span></button>`).join('')}</div></div>
  <div><h4>Colour</h4><div class="sw">${Object.entries(ACCENTS).map(([k,[a,b]])=>`<button data-sty="accent" data-v="${k}" class="dot${st.accent===k?' on':''}" title="${k}" style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></button>`).join('')}</div></div>
  <div><h4>Washi tape</h4><div class="sw">${Object.entries(TAPES).map(([k,n])=>`<button data-sty="tape" data-v="${k}" class="tp${st.tape===k?' on':''}" title="${n}"><span class="tape t-${k}"></span></button>`).join('')}</div></div>
  <div><h4>Title lettering</h4><div class="sw">${TITLE_FONTS.map(f=>`<button data-sty="font" data-v="${f}" class="fnt${st.font===f?' on':''}" style="font-family:'${f}'">Aa</button>`).join('')}</div></div>
  <div class="wide"><h4>Drawing style</h4><div class="sw">${[['','Journal default'],...ART_STYLES].map(([k,n])=>`<button data-sty="art" data-v="${k}" class="artsw${(st.art||'').split(':')[0]===k?' on':''}" title="${n}">${k?art('strawberry','',(st.art||'').split(':')[0]===k?st.art:k):'<b>✿</b>'}<span>${k?n:'Same as journal'}</span></button>`).join('')}</div>${duoHTML((st.art||'').startsWith('block:')?st.art.slice(6):curDuo(),(st.art||artStyle()).startsWith('block'))}${inkHTML((st.art||'').startsWith('blueink:')?st.art.slice(8):curInk(),(st.art||artStyle()).startsWith('blueink'))}</div>
  <div><h4>Page corner</h4><div class="sw">${Object.entries(CORNERS).map(([k,n])=>`<button data-sty="corner" data-v="${k}" class="cnr${st.corner===k?' on':''}" title="${n}"><i class="cprev">${k==='none'?'':`<span class="corner c-${k}${k==='lace'?' lace':''}"></span>`}</i><span>${n}</span></button>`).join('')}</div></div></div>`}
function bindStyle(root,st,cb){const row=$('.duorow:not(.inkrow)',root),irow=$('.inkrow',root);
  $$('[data-sty]',root).forEach(b=>b.onclick=e=>{e.preventDefault();let v=b.dataset.v;if(b.dataset.sty==='art'&&v==='block'&&row)v='block:'+row._duo();
    if(b.dataset.sty==='art'&&v==='blueink'&&irow)v='blueink:'+irow._ink();
    st[b.dataset.sty]=v;$$(`[data-sty="${b.dataset.sty}"]`,root).forEach(x=>x.classList.toggle('on',x===b));
    if(b.dataset.sty==='art'){const ef=v||artStyle();if(row)row.hidden=!ef.startsWith('block');if(irow)irow.hidden=!ef.startsWith('blueink')}cb({...st})});
  /* the pen colour of the ink doodle */
  irow&&bindInk(irow,c=>{st.art='blueink:'+c;$$('[data-sty="art"]',root).forEach(x=>x.classList.toggle('on',x.dataset.v==='blueink'));
    const bb=$('[data-sty="art"][data-v="blueink"]',root);if(bb)bb.firstElementChild.outerHTML=art('strawberry','',st.art);cb({...st})});
  /* the two inks of the two-tone print */
  row&&bindDuo(row,d=>{st.art='block:'+d;$$('[data-sty="art"]',root).forEach(x=>x.classList.toggle('on',x.dataset.v==='block'));
    const bb=$('[data-sty="art"][data-v="block"]',root);if(bb)bb.firstElementChild.outerHTML=art('strawberry','',st.art);cb({...st})})}
/* Ink doodle: preset pen colours plus a colour picker */
function inkHTML(c,show){c=hexOf(c)||BLUE;
  return`<div class="duorow inkrow"${show?'':' hidden'}><h5>Pen colour <small>any ink you like</small></h5><div class="sw">${INKS.map(([x,n])=>`<button type="button" class="duo ink${x===c?' on':''}" data-ink="${x}" title="${n}"><i style="background:${x}"></i></button>`).join('')}
    <label class="duopick" title="Mix your own ink"><input type="color" class="inkC" value="${c}"><span>mix my own</span></label></div></div>`}
function bindInk(row,set){const I=$('.inkC',row);let tm=0;row._ink=()=>I.value.toLowerCase();
  const mark=()=>$$('[data-ink]',row).forEach(x=>x.classList.toggle('on',x.dataset.ink===row._ink()));
  $$('[data-ink]',row).forEach(b=>b.onclick=e=>{e.preventDefault();I.value=b.dataset.ink;mark();set(row._ink())});
  I.oninput=()=>{mark();clearTimeout(tm);tm=setTimeout(()=>set(row._ink()),140)}}
/* Two-tone print: preset ink pairs plus two colour pickers */
function duoHTML(duo,show){const[a,b]=(duoOf(duo)||DUO_DEF).split(':');
  return`<div class="duorow"${show?'':' hidden'}><h5>Two-tone inks <small>pick a pair, or mix your own</small></h5><div class="sw">${DUOS.map(([d,n])=>{const[x,y]=d.split(':');return`<button type="button" class="duo${d===a+':'+b?' on':''}" data-duo="${d}" title="${n}"><i style="background:${x}"></i><i style="background:${y}"></i></button>`}).join('')}
    <label class="duopick" title="Bright ink"><input type="color" class="duoA" value="${a}"><span>bright</span></label><label class="duopick" title="Dark ink"><input type="color" class="duoB" value="${b}"><span>dark</span></label></div></div>`}
function bindDuo(row,set){const A=$('.duoA',row),B=$('.duoB',row);let tm=0;
  row._duo=()=>A.value.toLowerCase()+':'+B.value.toLowerCase();
  const mark=()=>{const d=row._duo();$$('[data-duo]',row).forEach(x=>x.classList.toggle('on',x.dataset.duo===d))};
  $$('[data-duo]',row).forEach(b=>b.onclick=e=>{e.preventDefault();[A.value,B.value]=b.dataset.duo.split(':');mark();set(row._duo())});
  [A,B].forEach(i=>i.oninput=()=>{mark();clearTimeout(tm);tm=setTimeout(()=>set(row._duo()),140)})}

/* ---------- printing: each page fitted to its own A4 sheet, photos included ---------- */
const SHEET=[786,1114];/* A4 in CSS px, less a hair so rounding never spills onto a second sheet */
const pdfName=r=>`${r.name} – recipe from ${S.settings.title}`;
let titleBefore='';
addEventListener('beforeprint',()=>{if(cur&&$('#book')&&location.hash.startsWith('#/r/')){titleBefore=document.title;document.title=pdfName(cur)}});
addEventListener('afterprint',()=>{if(titleBefore){document.title=titleBefore;titleBefore=''}});
async function printBook(){const book=$('#book');if(book){hydrate(book);const t0=Date.now();
    /* wait for photos still being read from storage */
    while(Date.now()-t0<4000&&$$('img',book).some(im=>!im.src||!im.complete))await new Promise(r=>setTimeout(r,80))}
  print()}
/* Every printed page is one full A4 sheet, whatever is written on it. All pages of a recipe share one zoom,
   set by whichever page needs the most room; shorter pages simply have more paper at the bottom. */
addEventListener('beforeprint',()=>{const b=$('#book');if(!b)return;const pg=$$('.page',b);if(!pg.length)return;
  const W=Math.max(...pg.map(p=>p.offsetWidth)),z=Math.min(SHEET[0]/W,...pg.map(p=>SHEET[1]/p.offsetHeight));
  pg.forEach(p=>{p.style.setProperty('--pw',Math.floor(SHEET[0]/z)+'px');p.style.setProperty('--pz',z.toFixed(4));p.style.setProperty('--ph',Math.floor(SHEET[1]/z)+'px')})});
addEventListener('afterprint',()=>$$('#book .page').forEach(p=>['--pw','--pz','--ph'].forEach(k=>p.style.removeProperty(k))));

/* =========================================================
   EDITOR — a blank recipe card
   ========================================================= */
const cornerHTML=st=>!st.corner||st.corner==='none'||!CORNERS[st.corner]?'':`<span class="corner c-${st.corner}${st.corner==='lace'?' lace':''}" aria-hidden="true"></span>`;
/* The editor is the notebook spread itself: you write straight onto the pages, and the tray below holds stickers, drawings, photos and page style. */
function editor(el,id){const base=id?getR(id):null,famOn=typeof Family!=='undefined'&&!!Family.group,inFam=famOn&&!!id&&Family.has(id)&&!S.edits[id],famBase=famOn&&id?Family.version(id):null;if(id&&!base){location.hash='#/';return}
  const D=base?JSON.parse(JSON.stringify(base)):{id:uid('my_'),mine:true,name:'',tagline:'',from:'',cat:'',diff:'Easy',time:30,serves:4,ing:[],steps:[],skills:[],notes:'',photos:[],art:''};
  D.photos=D.photos||[];D.diff=D.diff||'Easy';const style={...lookOf(D).style},added=[],removed=[];let saved=false,eSel=-1;
  const edDeco=base?lookOf(D).deco.map(d=>({...d,p:d.p==='R'?'R':'L'})):[];
  const cats=[...new Set([...allRecipes().map(r=>r.cat),'Breakfast','Mains','Baking','Desserts','Snacks','Drinks','Soups','Salads'].filter(Boolean))];
  const cuisines=[...new Set([...Object.keys(CUI_IC),...allRecipes().map(r=>r.cuisine)].filter(Boolean))].sort();
  const back=base?'#/r/'+encodeURIComponent(D.id):'#/',[a1,a2]=ACCENTS[style.accent]||ACCENTS.sage;
  el.innerHTML=`<div class="rtools"><a class="back hand" href="${back}">← ${base?'back to the recipe':'all recipes'}</a>
    <div class="acts"><span class="edhint hand">✎ ${base?'editing':'a new recipe'} — click anything on the page to write on it</span>${famOn?`<label class="edwho hand">for <select id="edWho"><option value="me"${inFam?'':' selected'}>just me</option><option value="fam"${inFam?' selected':''}>my family</option></select></label>`:''}<a class="btn" href="${back}">Cancel</a><button class="btn primary" id="edSave">✓ Save recipe</button></div></div>
  <article class="book edbook" id="ed" style="--acc:${a1};--acc2:${a2};--tfont:'${style.font}'">
    <section class="page left paper-${style.paper}" data-p="L">${cornerHTML(style)}
      <header class="rhead"><div class="ttl">
        <textarea class="rtitle ein" id="fName" rows="1" placeholder="Recipe name…" aria-label="Recipe name" spellcheck="false">${esc(D.name)}</textarea>${swash}
        <input class="tagline ein" id="fTag" value="${esc(D.tagline||'')}" placeholder="a little description ♡" aria-label="A little description">
        <p class="from">from <input class="ein" id="fFrom" value="${esc(D.from||'')}" placeholder="grandma’s kitchen, a cookbook, a friend…" aria-label="Recipe from"></p>
        <p class="meta emeta">⏱ <input class="ein num" id="fTime" type="number" min="0" value="${D.time||''}" aria-label="Time in minutes"> min<i>·</i>♨ serves <input class="ein num" id="fServes" type="number" min="1" value="${D.serves||''}" aria-label="Serves"><i>·</i>
          <span class="lvls" id="fDiff" role="radiogroup" aria-label="Level">${['Easy','Medium','Hard'].map(d=>`<button type="button" role="radio" data-d="${d}" class="${D.diff===d?'on':''}" aria-checked="${D.diff===d}">${LVL_DOTS[d]} ${d.toLowerCase()}</button>`).join('')}</span><i>·</i>
          ❀ <input class="ein cat" id="fCat" list="catList" value="${esc(D.cat||'')}" placeholder="category" aria-label="Category"><datalist id="catList">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></p>
        <p class="etags"><input class="ein" id="fTags" value="${esc((D.skills||[]).join(', '))}" placeholder="tags: comfort food, make-ahead, folding batter…" aria-label="Tags"></p>
        <p class="emt" role="group" aria-label="Easy meal types">${MEAL_TYPES.filter(m=>m[0]!=='quick').map(([id,ic,n])=>`<button type="button" class="mtype sm${(D.tags||[]).includes(id)?' on':''}" data-emt="${id}" aria-pressed="${(D.tags||[]).includes(id)}"><i>${ic}</i>${esc(n)}</button>`).join('')}</p>
      </div>
      <div class="hero ehero" id="eHero" role="button" tabindex="0" title="Choose a drawing or photo"></div></header>
      <div class="ecui" role="group" aria-label="Cuisine"><span class="hand">🌍 cuisine:</span>${cuisines.map(c=>`<button type="button" class="cui${D.cuisine===c?' on':''}" data-cu="${esc(c)}"><i>${CUI_IC[c]||'🍽'}</i>${esc(c)}</button>`).join('')}
          <input class="ein cuiin" id="fCui" value="${esc(D.cuisine||'')}" placeholder="＋ or type another…" aria-label="Cuisine, e.g. Sri Lankan"></div>
      <h2 class="label">Ingredients</h2>
      <p class="ehint">one per line · amounts like “1 ½ cups” scale by themselves · end a line with “:” for a little heading</p>
      <ul class="ing eing" id="fIng"></ul>
      <button type="button" class="addline" id="addIng">＋ add an ingredient</button>
    </section>
    <div class="rings" aria-hidden="true"></div>
    <section class="page right paper-${style.paper}" data-p="R">${cornerHTML(style)}
      <h2 class="label">Instructions</h2>
      <p class="ehint">press Enter for the next step · times like “10 minutes” become timers</p>
      <ol class="steps esteps" id="fSteps"></ol>
      <button type="button" class="addline" id="addStep">＋ add a step</button>
      <div class="notes"><h3>Notes</h3><textarea class="ein" id="fNotes" rows="2" placeholder="Swaps, memories, what to try next time…" aria-label="Notes">${esc(D.notes||'')}</textarea></div>
      <div class="ephotos" id="thumbs"></div>
    </section>
  </article>`;
  document.body.classList.add('decorating','editing');
  document.body.insertAdjacentHTML('beforeend',`<aside class="tray paper edtray" id="tray" style="--acc:${a1};--acc2:${a2}"><div class="tray-head"><div class="tabs2">
      <button type="button" class="on" data-t="stk">✿ Stickers</button><button type="button" data-t="art">🖼 Drawing</button><button type="button" data-t="ph">📷 Photos</button><button type="button" data-t="sty">🎨 Page style</button></div>
    <span class="hint">drag stickers onto either page · click one on the page to turn, resize or remove it</span><button type="button" class="btn sm" id="trayMin" title="Hide or show the tray">▾ hide</button></div>
    <div class="tray-body edpal" id="edPal" data-t="stk">${paletteChips()}<div class="stkpane" data-art="${esc(style.art||'')}"></div></div>
    <div class="tray-body" data-t="art" hidden><div class="artpick" id="artpick"><button type="button" data-a="" class="none${!D.art?' on':''}">no drawing<br><small>use my photo</small></button>${FOOD_ART.map(k=>`<button type="button" data-a="${k}" class="${D.art===k?'on':''}" title="${esc(ART[k].n)}">${art(k,'',style.art)}</button>`).join('')}</div></div>
    <div class="tray-body" data-t="ph" hidden><label class="drop" id="drop"><input type="file" id="edPh" accept="image/*" multiple hidden><b>＋ add photos</b><small>add as many as you like — click to choose, drag them here, or paste</small></label>
      <div class="urlrow"><input id="edUrl" placeholder="…or paste a picture link (https://…)" aria-label="Picture link"><button type="button" class="btn sm" id="edUrlAdd">add</button></div></div>
    <div class="tray-body" data-t="sty" id="edSty" hidden>${styleHTML(style)}</div></aside>`);
  const ed=$('#ed'),tray=$('#tray'),pages=()=>$$('.page',ed);
  const tab=t=>{$$('.tabs2 button',tray).forEach(x=>x.classList.toggle('on',x.dataset.t===t));$$('.tray-body',tray).forEach(b=>b.hidden=b.dataset.t!==t);tray.classList.remove('mini');document.body.classList.remove('traymini');$('#trayMin').textContent='▾ hide'};
  $$('.tabs2 button',tray).forEach(b=>b.onclick=()=>tab(b.dataset.t));
  if(matchMedia('(max-width:820px)').matches){tray.classList.add('mini');document.body.classList.add('traymini');$('#trayMin').textContent='▴ show'}
  $('#trayMin').onclick=()=>{const m=tray.classList.toggle('mini');$('#trayMin').textContent=m?'▴ show':'▾ hide';document.body.classList.toggle('traymini',m)};

  /* ----- growing text boxes ----- */
  const fit=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'};
  ed.addEventListener('input',e=>{if(e.target.matches('textarea.ein'))fit(e.target)});
  $('#fName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#fTag').focus()}});

  /* ----- cuisine: tap a chip or type your own ----- */
  const cuiSync=()=>{const v=$('#fCui').value.trim().toLowerCase();$$('.ecui [data-cu]').forEach(b=>b.classList.toggle('on',b.dataset.cu.toLowerCase()===v))};
  $$('.ecui [data-cu]').forEach(b=>b.onclick=()=>{const on=b.classList.contains('on');$('#fCui').value=on?'':b.dataset.cu;cuiSync()});
  $('#fCui').oninput=cuiSync;
  /* ----- level ----- */
  $$('#fDiff button').forEach(b=>b.onclick=()=>{D.diff=b.dataset.d;$$('#fDiff button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b)})});
  $$('[data-emt]').forEach(b=>b.onclick=()=>{const on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});

  /* ----- ingredients: one line each ----- */
  const ingUl=$('#fIng');
  const ingRow=v=>`<li class="${/:\s*$/.test(v)?'ihead':''}"><input class="ein" value="${esc(v)}" placeholder="e.g. 2 cups flour" aria-label="Ingredient"></li>`;
  ingUl.setLines=(lines,at)=>{const rows=$$('li',ingUl);const html=lines.map(ingRow).join('');if(at)at.insertAdjacentHTML('afterend',html);else ingUl.innerHTML=html||ingRow('');};
  ingUl.setLines((D.ing||[]).map(ingLine).concat(D.ing?.length?[]:['','','']));
  const ingInputs=()=>$$('input',ingUl);
  ingUl.addEventListener('input',e=>e.target.closest('li').classList.toggle('ihead',/:\s*$/.test(e.target.value)));
  ingUl.addEventListener('keydown',e=>{const t=e.target,li=t.closest('li'),all=ingInputs(),i=all.indexOf(t);
    if(e.key==='Enter'){e.preventDefault();const tail=t.value.slice(t.selectionEnd);t.value=t.value.slice(0,t.selectionStart);li.insertAdjacentHTML('afterend',ingRow(tail));const n=li.nextElementSibling.firstChild;n.focus();n.setSelectionRange(0,0)}
    else if(e.key==='Backspace'&&!t.value&&all.length>1){e.preventDefault();li.remove();const p=all[Math.max(0,i-1)];p.focus();p.setSelectionRange(p.value.length,p.value.length)}
    else if(e.key==='ArrowDown'&&all[i+1]){e.preventDefault();all[i+1].focus()}else if(e.key==='ArrowUp'&&all[i-1]){e.preventDefault();all[i-1].focus()}});
  ingUl.addEventListener('paste',e=>{const tx=e.clipboardData?.getData('text')||'';if(!tx.includes('\n'))return;e.preventDefault();const L=tx.split(/\r?\n/).map(s=>s.trim()).filter(Boolean),t=e.target,li=t.closest('li');
    t.value=(t.value.slice(0,t.selectionStart)+L.shift()+t.value.slice(t.selectionEnd)).trim();if(L.length)ingUl.setLines(L,li)});
  $('#addIng').onclick=()=>{ingUl.insertAdjacentHTML('beforeend',ingRow(''));ingUl.lastElementChild.firstChild.focus()};

  /* ----- steps: numbered, with an optional tip ----- */
  const stOl=$('#fSteps');
  const tmOf=t=>{const p=t.trim()&&parseSteps(t)[0];return p&&p.timer?`⏱ ${fmtSec(p.timer)}`:''};
  const stepRow=s=>`<li><span class="n"></span><div><textarea class="ein st" rows="1" placeholder="What to do…" aria-label="Step">${esc(s.t||'')}</textarea><span class="chip tmprev"${tmOf(s.t||'')?'':' hidden'}>${tmOf(s.t||'')}</span>
      <textarea class="ein why" rows="1" placeholder="♡ a tip, or why it works (optional)" aria-label="Tip">${esc(s.w||'')}</textarea></div><button type="button" class="rmstep" title="Remove this step" aria-label="Remove this step">✕</button></li>`;
  const renum=()=>$$('li',stOl).forEach((li,i)=>$('.n',li).textContent=i+1);
  stOl.setText=text=>{const out=[];text.split('\n').map(s=>s.trim()).filter(Boolean).forEach(l=>{const m=/^tip:\s*(.*)$/i.exec(l);if(m&&out.length)out[out.length-1].w=m[1];else out.push({t:l,w:''})});
    stOl.innerHTML=(out.length?out:[{t:''}]).map(stepRow).join('');renum();$$('textarea',stOl).forEach(fit)};
  stOl.innerHTML=((D.steps||[]).length?D.steps:[{t:''},{t:''}]).map(stepRow).join('');renum();
  stOl.addEventListener('input',e=>{if(e.target.matches('.st')){const c=e.target.parentNode.querySelector('.tmprev'),v=tmOf(e.target.value);c.textContent=v;c.hidden=!v}});
  stOl.addEventListener('keydown',e=>{const t=e.target,li=t.closest('li');if(!li)return;
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();li.insertAdjacentHTML('afterend',stepRow({t:''}));renum();$('.st',li.nextElementSibling).focus()}
    else if(e.key==='Backspace'&&t.matches('.st')&&!t.value&&!$('.why',li).value&&$$('li',stOl).length>1){e.preventDefault();const p=li.previousElementSibling||li.nextElementSibling;li.remove();renum();const pt=$('.st',p);pt.focus();pt.setSelectionRange(pt.value.length,pt.value.length)}});
  stOl.addEventListener('paste',e=>{if(!e.target.matches('.st'))return;const tx=e.clipboardData?.getData('text')||'';if(!tx.includes('\n'))return;e.preventDefault();
    const L=tx.split(/\r?\n/).map(s=>s.trim()).filter(Boolean),li=e.target.closest('li');e.target.value=L.shift();fit(e.target);li.insertAdjacentHTML('afterend',L.map(t=>stepRow({t})).join(''));renum();$$('textarea',stOl).forEach(fit)});
  stOl.addEventListener('click',e=>{const b=e.target.closest('.rmstep');if(!b)return;const li=b.closest('li');if($$('li',stOl).length>1)li.remove();else{$('.st',li).value='';$('.why',li).value=''}renum()});
  $('#addStep').onclick=()=>{stOl.insertAdjacentHTML('beforeend',stepRow({t:''}));renum();$('.st',stOl.lastElementChild).focus()};

  /* ----- hero drawing / photo ----- */
  const drawHero=()=>{const h=$('#eHero');h.innerHTML=D.art?art(D.art,'heroart',style.art):D.photos.length?`<figure class="polaroid photo big" style="--rot:-2deg"><span class="tape t-${style.tape}"></span><div class="ph"><img data-ref="${esc(D.photos[0])}" alt=""></div></figure>`:
      `<span class="heroempty"><b>＋</b>choose a drawing<br>or add a photo</span>`;h.insertAdjacentHTML('beforeend','<span class="herochg">✎ change</span>');hydrate(h)};
  const heroOpen=()=>tab(D.art||!D.photos.length?'art':'ph');$('#eHero').onclick=heroOpen;$('#eHero').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();heroOpen()}};
  $$('#artpick button').forEach(b=>b.onclick=()=>{D.art=b.dataset.a;$$('#artpick button').forEach(x=>x.classList.toggle('on',x===b));drawHero()});

  /* ----- photos (shown as polaroids on the right-hand page) ----- */
  const drawThumbs=()=>{const T=$('#thumbs');if(!T)return;T.innerHTML=D.photos.map((p,i)=>`<figure class="thumb polaroid photo" style="--rot:${[-3,2,-1.5,3][i%4]}deg"><div class="ph"><img data-ref="${esc(p)}" alt=""></div><input class="thcap" data-capi="${esc(p)}" value="${esc((D.captions||{})[p]||'')}" placeholder="✎ caption" maxlength="48" aria-label="Caption for this photo">
      <div class="phbar">${i===0?'<span class="cv">main photo</span>':`<button type="button" data-cv="${i}" title="Make this the main photo">★ main</button>`}<button type="button" data-rm="${i}" title="Remove" class="rm">✕</button></div></figure>`).join('')+
      `<label class="addph polaroid" for="edPh" title="Add photos"><b>＋</b><span>add photos</span></label>`;
    hydrate(T);$$('[data-capi]',T).forEach(x=>x.oninput=()=>{D.captions={...(D.captions||{})};const v=x.value.trim();if(v)D.captions[x.dataset.capi]=v;else delete D.captions[x.dataset.capi]});
    $$('[data-rm]',T).forEach(b=>b.onclick=()=>{const[x]=D.photos.splice(+b.dataset.rm,1);removed.push(x);drawThumbs();drawHero()});
    $$('[data-cv]',T).forEach(b=>b.onclick=()=>{const[x]=D.photos.splice(+b.dataset.cv,1);D.photos.unshift(x);drawThumbs();drawHero()});
    const ap=$('.addph',T);['dragenter','dragover'].forEach(t=>ap.addEventListener(t,e=>{e.preventDefault();ap.classList.add('over')}));['dragleave','drop'].forEach(t=>ap.addEventListener(t,()=>ap.classList.remove('over')));
    ap.addEventListener('drop',e=>{e.preventDefault();addFiles([...e.dataTransfer.files])})};
  const addFiles=async files=>{let n=0;for(const f of files){if(!/^image\//.test(f.type))continue;try{const id=await saveImage(f);D.photos.push(id);added.push(id);n++}catch(e){}}
    if(!$('#thumbs')){if(!saved)added.forEach(dropImage);return}
    if(n){if(!base&&D.art==='')$$('#artpick button').forEach(b=>b.classList.toggle('on',b.dataset.a===''));drawThumbs();drawHero();toast(n>1?n+' photos added':'Photo added','📷')}else toast('Those files aren’t pictures I can read','⚠️')};
  drawThumbs();drawHero();
  $('#edPh').onchange=e=>{addFiles([...e.target.files]);e.target.value=''};
  const drop=$('#drop');['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over')}));['dragleave','drop'].forEach(t=>drop.addEventListener(t,()=>drop.classList.remove('over')));
  drop.addEventListener('drop',e=>{e.preventDefault();addFiles([...e.dataTransfer.files])});
  const paste=e=>{const f=[...(e.clipboardData?.files||[])];if(f.length){e.preventDefault();addFiles(f)}};addEventListener('paste',paste);
  $('#edUrlAdd').onclick=()=>{const u=$('#edUrl').value.trim();if(!/^https?:\/\/\S+$/.test(u))return toast('Paste a link that starts with https://','🔗');D.photos.push(u);$('#edUrl').value='';drawThumbs();drawHero()};

  /* ----- page style ----- */
  bindStyle($('#edSty'),style,ns=>{Object.assign(style,ns);const[x1,x2]=ACCENTS[ns.accent]||ACCENTS.sage;
    pages().forEach(p=>{p.className=p.className.replace(/paper-\S+/,'paper-'+ns.paper);$('.corner',p)?.remove();p.insertAdjacentHTML('afterbegin',cornerHTML(ns))});
    [ed,tray].forEach(x=>{x.style.setProperty('--acc',x1);x.style.setProperty('--acc2',x2)});ed.style.setProperty('--tfont',`'${ns.font}'`);
    drawHero();drawEd();drawThumbs();$$('#artpick [data-a]').forEach(b=>{if(b.dataset.a)b.innerHTML=art(b.dataset.a,'',ns.art)});const pp=$('#edPal .stkpane');if(pp){pp.dataset.art=ns.art||'';pp._draw&&pp._draw()}});

  /* ----- stickers, placed on the pages exactly as they will appear ----- */
  const drawEd=()=>{$$('.page>.stk',ed).forEach(x=>x.remove());edDeco.forEach((d,i)=>$(`.page[data-p="${d.p}"]`,ed).insertAdjacentHTML('beforeend',`<div class="stk${isPen(d.k)?' stamp':''}${d.o?' cut':''}${i===eSel?' sel':''}" data-i="${i}" style="left:${d.x}%;top:${d.y}%;--s:${d.s};--r:${d.r||0}deg${d.c?';--stc:'+d.c:''}">${stickerSVG(d.k,style.art)}${i===eSel?
      `<div class="stkbar">${[['rl','⟲','Rotate left'],['rr','⟳','Rotate right'],['dn','−','Smaller'],['up','+','Bigger'],['fr','⤒','Bring to front'],['ol','◌','White sticker edge on/off'],...(isPen(d.k)?[['cl','🎨','Change colour']]:[]),['cp','⧉','Duplicate'],['rm','🗑','Remove']].map(([a,t,n])=>`<button type="button" data-ea="${a}" title="${n}">${t}</button>`).join('')}</div>`:''}</div>`));
    hydrate(ed);$$('[data-ea]',ed).forEach(b=>{b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();const d=edDeco[eSel];
      ({rl:()=>d.r=(d.r||0)-12,rr:()=>d.r=(d.r||0)+12,dn:()=>d.s=Math.max(.2,+(d.s*.85).toFixed(2)),up:()=>d.s=Math.min(4,+(d.s*1.15).toFixed(2)),ol:()=>d.o=d.o?0:1,
        fr:()=>{edDeco.splice(eSel,1);edDeco.push(d);eSel=edDeco.length-1},cp:()=>{edDeco.push({...d,x:d.x+4,y:d.y+3});eSel=edDeco.length-1},
        cl:()=>d.c=PENS[(PENS.indexOf(d.c||'')+1)%PENS.length],rm:()=>{edDeco.splice(eSel,1);eSel=-1}})[b.dataset.ea]();drawEd()}})};
  const pageAt=at=>pages().find(p=>inBox(at,p.getBoundingClientRect()));
  const edAdd=(k,at)=>{const s=defSize(k),extra={r:Math.round((Math.random()-.5)*16),...(isEmo(k)?{o:1}:{})};
    if(at){const pg=pageAt(at);if(!pg)return toast('Drop it onto one of the pages','✿');edDeco.push({k,p:pg.dataset.p,s,...extra,...dropPos(at,pg.getBoundingClientRect(),s,15)})}
    else{const cy=Math.min(innerHeight/2,(tray.getBoundingClientRect().top||innerHeight)-80),pg=pages().find(p=>{const b=p.getBoundingClientRect();return cy>=b.top&&cy<=b.bottom&&b.left+b.width/2>innerWidth/2-1})||pages()[1]||pages()[0],b=pg.getBoundingClientRect();
      edDeco.push({k,p:pg.dataset.p,x:+(40+Math.random()*16).toFixed(1),y:+Math.max(2,Math.min(90,(cy-b.top)/b.height*100-6)).toFixed(1),s,...extra})}
    eSel=edDeco.length-1;drawEd()};
  bindPalette($('#edPal'),edAdd);drawEd();
  ed.addEventListener('pointerdown',e=>{const st=e.target.closest('.stk');if(!st||!ed.contains(st)){if(eSel>=0&&!e.target.closest('.stkbar')){eSel=-1;drawEd()}return}
    if(e.target.closest('.stkbar'))return;e.preventDefault();const i=+st.dataset.i,d=edDeco[i];if(eSel!==i){eSel=i;drawEd()}
    const el2=$(`.page>.stk[data-i="${i}"]`,ed),pg0=el2.parentElement,b0=pg0.getBoundingClientRect(),ox=e.clientX-(b0.left+d.x/100*b0.width),oy=e.clientY-(b0.top+d.y/100*b0.height),es=edgeScroll();
    const mv=ev=>{es.at(ev.clientY);const b=pg0.getBoundingClientRect();d.x=+((ev.clientX-ox-b.left)/b.width*100).toFixed(1);d.y=+((ev.clientY-oy-b.top)/b.height*100).toFixed(1);el2.style.left=d.x+'%';el2.style.top=d.y+'%'};
    const up=ev=>{es.stop();removeEventListener('pointermove',mv);removeEventListener('pointerup',up);const pg=pageAt({x:ev.clientX,y:ev.clientY});
      if(pg&&pg!==pg0){const b=pg.getBoundingClientRect();d.p=pg.dataset.p;d.x=+((ev.clientX-ox-b.left)/b.width*100).toFixed(1);d.y=+((ev.clientY-oy-b.top)/b.height*100).toFixed(1);drawEd()}};
    addEventListener('pointermove',mv);addEventListener('pointerup',up)});
  const key=e=>{if(eSel<0||e.target.closest('input,textarea'))return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();edDeco.splice(eSel,1);eSel=-1;drawEd()}else if(e.key==='Escape'){eSel=-1;drawEd()}};
  addEventListener('keydown',key);

  /* ----- save ----- */
  $('#edSave').onclick=()=>{const name=$('#fName').value.replace(/\s+/g,' ').trim();if(!name){$('#fName').focus();$('#fName').classList.add('need');return toast('Give your recipe a name first','✎')}
    const stepsTxt=$$('li',stOl).map(li=>{const t=$('.st',li).value.replace(/\s+/g,' ').trim(),w=$('.why',li).value.trim();return t?t+(w?'\nTip: '+w:''):''}).filter(Boolean).join('\n');
    Object.assign(D,{name,tagline:$('#fTag').value.trim(),from:$('#fFrom').value.trim(),cat:$('#fCat').value.trim()||'Other',cuisine:$('#fCui').value.trim().replace(/^./,c=>c.toUpperCase()),time:+$('#fTime').value||0,serves:Math.max(1,+$('#fServes').value||1),
      ing:ingInputs().map(i=>i.value).map(parseIng).filter(Boolean),steps:parseSteps(stepsTxt,(base?.steps||[]).map(s=>({...s,w:''}))),notes:$('#fNotes').value.trim(),skills:$('#fTags').value.split(',').map(s=>s.trim()).filter(Boolean)});
    {const t=$$('[data-emt].on').map(b=>b.dataset.emt);if(t.length)D.tags=t;else delete D.tags}
    if(!D.art&&!D.photos.length)D.art='dish';
    const deco=edDeco.map(({...d})=>d);
    const isNew=!base,toFam=famOn&&$('#edWho').value==='fam';delete D.fam;
    if(toFam){Family.put(D,famBase);delete S.edits[D.id]}
    else if(inFam){if(isBuiltIn(D.id))S.edits[D.id]=D;else{D.id=uid('my_');D.mine=true;S.mine.push(D)}save()}/* keep my own version: the family's stays as it is */
    else putR(D);
    setLook(D.id,{style:{...style},deco});if(deco.length&&isNew)S.decorated=1;saved=true;
    removed.forEach(x=>{if(!allRecipes().some(r=>(r.photos||[]).includes(x)))dropImage(x)});
    if(isNew){S.pts+=10;save();checkBadges();petals(40);toast('Your recipe is in the journal! +10 points','✎')}else toast(toFam?'Saved for your whole family':'Recipe saved',toFam?'👪':'✓');
    location.hash='#/r/'+encodeURIComponent(D.id)};
  requestAnimationFrame(()=>{$$('textarea.ein',ed).forEach(fit);if(!base)$('#fName').focus()});document.fonts?.ready.then(()=>$$('textarea.ein',ed).forEach(fit));
  onLeave(()=>{removeEventListener('paste',paste);removeEventListener('keydown',key);$('#tray')?.remove();document.body.classList.remove('editing','decorating','traymini');if(!saved)added.forEach(dropImage)})}

/* =========================================================
   COOK MODE
   ========================================================= */
let cstep=0,cookR=null;
function openCook(r){cookR=r;cstep=0;const k=servings/(r.serves||1)*panK;
  document.body.insertAdjacentHTML('beforeend',`<div class="cook" id="cook"><div class="cook-in">
    <aside class="cook-ing paper paper-ruled"><button class="mx ingx" aria-label="Back to the steps">✕</button><h3>Ingredients</h3><ul>${(r.ing||[]).map(i=>i[3]?`<li class="ihead">${esc(i[2])}</li>`:`<li><span class="q">${esc((([q,u])=>[q!=null?fmtQ(q):'',u].filter(Boolean).join(' '))(convQ(i[0]!=null?i[0]*k:null,i[1],i[2])))}</span> ${esc(i[2])}</li>`).join('')}</ul></aside>
    <section class="cook-page paper"><button class="mx" id="cookX" title="Close (Esc)" aria-label="Stop cooking">✕</button>
      <div class="cookbar"><button class="cbtn cing" id="cIng" aria-pressed="false">${dz('list')} ingredients</button><span class="awake" id="cAwake" hidden>☀ screen stays on</span><button class="cbtn" id="cSm" title="Smaller text">A−</button><button class="cbtn" id="cLg" title="Bigger text">A+</button><button class="cbtn${S.settings.readAloud?' on':''}" id="cSay" title="Read each step aloud">🔊 read aloud</button></div><div class="cdots" id="cDots"></div><p class="cstep" id="cN"></p><p class="ctext" id="cT"></p><div id="cTm"></div><div class="postit" id="cW"></div>
      <div class="cnav"><button class="btn" id="cPrev">← back</button><button class="btn primary" id="cNext">next step →</button></div><p class="hint">← → or space for the next step · tap the big text to go on</p></section></div></div>`);
  $('#cook').style.setProperty('--cz',S.settings.cookSize||1);wakeOn();
  $('#cSm').onclick=()=>cookSize(-.12);$('#cLg').onclick=()=>cookSize(.12);
  $('#cSay').onclick=e=>{S.settings.readAloud=!S.settings.readAloud;save();e.currentTarget.classList.toggle('on',S.settings.readAloud);if(S.settings.readAloud)sayStep();else speechSynthesis?.cancel()};
  $('#cIng').onclick=e=>{const on=$('#cook').classList.toggle('ings');e.currentTarget.setAttribute('aria-pressed',on)};$('#cook .cook-ing').addEventListener('click',e=>{if(e.target.closest('.ingx'))$('#cIng').click()});
  $('#cT').onclick=()=>$('#cNext').click();
  document.body.style.overflow='hidden';$$('#cook .cook-ing li:not(.ihead)').forEach(li=>li.onclick=()=>li.classList.toggle('got'));
  $('#cookX').onclick=closeCook;$('#cPrev').onclick=()=>{if(cstep>0){cstep--;drawStep()}};
  $('#cNext').onclick=()=>{if(cstep<(cookR.steps||[]).length-1){cstep++;drawStep()}else{closeCook();markCooked(cookR)}};drawStep()}
function drawStep(){const st=cookR.steps||[],s=st[cstep]||{t:'No steps written yet.'},n=st.length;
  $('#cDots').innerHTML=st.map((_,i)=>`<i class="${i<cstep?'done':i===cstep?'cur':''}"></i>`).join('');$('#cN').textContent=n?`step ${cstep+1} of ${n}`:'';$('#cT').textContent=s.t;
  $('#cW').innerHTML=s.w?`<b>why it works</b>${esc(s.w)}`:'';$('#cW').hidden=!s.w||!S.settings.tips;
  $('#cTm').innerHTML=s.timer?`<button class="btn" id="cTmB">⏱ start a ${fmtSec(s.timer)} timer</button>`:'';
  if(s.timer)$('#cTmB').onclick=e=>{addTimer(`${cookR.name} · step ${cstep+1}`,s.timer);e.target.textContent='✓ timer running';e.target.disabled=true};
  $('#cPrev').style.visibility=cstep?'visible':'hidden';$('#cNext').textContent=cstep>=n-1?'🎉 all done!':'next step →';if(S.settings.readAloud)sayStep()}
function closeCook(){if($('#cook')){try{speechSynthesis.cancel()}catch(e){}wakeOff()}$('#cook')?.remove();document.body.style.overflow=''}
addEventListener('keydown',e=>{if(!$('#cook'))return;if(e.key==='ArrowRight')$('#cNext').click();if(e.key==='ArrowLeft')$('#cPrev').click();if(e.key===' '&&!/BUTTON|INPUT/.test(e.target.tagName)){e.preventDefault();$('#cNext').click()}if(e.key==='Escape')closeCook()});

/* =========================================================
   TIMERS (keep running while you browse)
   ========================================================= */
let timers=[],tid=0;
function addTimer(label,sec){timers.push({id:++tid,label,end:Date.now()+sec*1000,done:false});drawTimers();toast('Timer started: '+fmtSec(sec),'⏱')}
function drawTimers(){$('#dock').innerHTML=timers.map(t=>{const left=Math.max(0,Math.ceil((t.end-Date.now())/1000));
  return`<div class="tmr${t.done?' done':''}"><b>${t.done?'ding!':String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')}</b><small>${esc(t.label)}</small><button data-x="${t.id}" aria-label="Remove timer">✕</button></div>`}).join('');
  $$('#dock [data-x]').forEach(b=>b.onclick=()=>{timers=timers.filter(t=>t.id!=b.dataset.x);drawTimers()})}
setInterval(()=>{if(!timers.length)return;timers.forEach(t=>{if(!t.done&&Date.now()>=t.end){t.done=true;t.rang=0;toast(t.label+' is ready!','⏰')}if(t.done&&t.rang<3&&(!t.last||Date.now()-t.last>3500)){t.rang++;t.last=Date.now();chime()}});drawTimers()},1000);

/* =========================================================
   COOKING SCHOOL
   ========================================================= */
function learn(el){el.innerHTML=`<div class="pagehead"><h1 class="script">Cooking school</h1><p class="hand sub">little lessons on the why behind good food — pass each quiz to earn a stamp</p></div>
  <div class="cards">${LESSONS.map((l,i)=>`<article class="indexcard${S.lessons[l.id]?' done':''}" style="--rot:${(i%3-1)*1.2}deg"><span class="pin"></span>
    <div class="ic">${l.ic}</div><h2>${l.t}</h2><ul>${l.p.map(p=>`<li>${p}</li>`).join('')}</ul>
    ${S.lessons[l.id]?'<span class="passed">passed ✓</span>':''}<button class="btn ${S.lessons[l.id]?'':'primary'}" data-l="${l.id}">${S.lessons[l.id]?'retake the quiz':'take the quiz'}</button></article>`).join('')}</div>`;
  $$('[data-l]',el).forEach(b=>b.onclick=()=>quiz(LESSONS.find(l=>l.id===b.dataset.l)))}
function quiz(l){let right=0,done=0;const m=modal(`<h2 class="script">${l.ic} ${l.t}</h2>${l.q.map((q,i)=>`<div class="qq"><p><b>${i+1}.</b> ${q.q}</p><div class="qopts">${q.o.map((o,j)=>`<button class="btn" data-i="${i}" data-j="${j}">${o}</button>`).join('')}</div></div>`).join('')}<p class="hand qres" id="qres"></p>`);
  $$('.qopts button',m).forEach(b=>b.onclick=()=>{const q=l.q[b.dataset.i],grp=$$(`.qopts button[data-i="${b.dataset.i}"]`,m);if(grp.some(x=>x.disabled))return;grp.forEach(x=>x.disabled=true);grp[q.a].classList.add('right');
    if(+b.dataset.j===q.a)right++;else b.classList.add('wrong');
    if(++done===l.q.length){if(right===l.q.length){const first=!S.lessons[l.id];S.lessons[l.id]=1;if(first){S.pts+=15;petals()}save();checkBadges();$('#qres').textContent=`Perfect! ${first?'Stamp earned, +15 points ♡':'Still a pro ♡'}`;$('#qres').className='hand qres ok'}
      else $('#qres').textContent=`${right} of ${l.q.length} — read the card again and have another go!`;
      setTimeout(()=>{if(location.hash.startsWith('#/learn'))learn($('#app'))},50)}})}

/* =========================================================
   KITCHEN TOOLS
   ========================================================= */
function tools(el){el.innerHTML=`<div class="pagehead"><h1 class="script">Kitchen tools</h1><p class="hand sub">converters, timers and clever swaps for when you’re missing something</p></div>
  <div class="cards tools">
    <article class="note paper-grid" style="--rot:-1deg"><span class="tape t-gingham" style="--tr:-4deg"></span><h2>⚖️ Unit converter</h2>
      <div class="conv"><input type="number" id="cVal" value="1" step="any" aria-label="Amount"><select id="cFrom" aria-label="From"></select><span>→</span><select id="cTo" aria-label="To"></select></div><p class="big" id="cRes"></p><p class="hint" id="cNote"></p></article>
    <article class="note paper-kraft" style="--rot:1.2deg"><span class="tape t-dots" style="--tr:5deg"></span><h2>🌡️ Oven temperature</h2>
      <div class="conv"><input type="number" id="tVal" value="180" aria-label="Temperature"><select id="tUnit" aria-label="Direction"><option value="C">°C → °F</option><option value="F">°F → °C</option></select></div><p class="big" id="tRes"></p><p class="hint">Fan ovens: about 20 °C / 25 °F lower.</p></article>
    <article class="note postitbg" style="--rot:-1.6deg"><h2>⏱️ Kitchen timers</h2>
      <div class="conv"><input id="tmName" placeholder="what’s cooking?" aria-label="Timer label"><input type="number" id="tmMin" value="5" min="0" step="any" style="width:80px" aria-label="Minutes"> min <button class="btn primary sm" id="tmAdd">start</button></div>
      <div class="conv"><button class="btn sm" data-qt="Soft egg|360">🥚 soft egg</button><button class="btn sm" data-qt="Pasta|600">🍝 pasta</button><button class="btn sm" data-qt="Tea|180">☕ tea</button></div><p class="hint">Timers keep ticking in the corner while you browse.</p></article>
    <a class="note fridgecard" href="#/fridge" style="--rot:1deg"><span class="tape t-mintstripe" style="--tr:4deg"></span><h2>🧺 What can I cook?</h2><p class="hand">Tick what’s in your fridge and cupboard — I’ll find the recipes you can make with the fewest things missing.</p><span class="btn primary sm">open my fridge →</span></a>
    <a class="note fridgecard kitcard" href="#/budget" style="--rot:1.2deg"><span class="tape t-dots" style="--tr:3deg"></span><h2>💰 Cook on a budget</h2><p class="hand">Put in your budget and how many people: see what you can cook, with every ingredient priced. Change prices to match your shop.</p></a>
    <a class="note fridgecard kitcard" href="#/gear" style="--rot:-.8deg"><span class="tape t-floral" style="--tr:-3deg"></span><h2>📖 Kitchen kit guide</h2><p class="hand">Solo, grill or convection microwave? Fan, gas or OTG oven? Air fryer, rice cooker, pressure cooker… what yours is and how to use it.</p></a>
    <section class="swapsec wide"><h2 class="script">🔄 Ingredient swaps</h2>
      <input class="lined" id="subQ" placeholder="missing something? e.g. buttermilk" aria-label="Search swaps"><div class="swapgrid" id="subs"></div></section></div>`;
  $('#cFrom').innerHTML=$('#cTo').innerHTML=Object.entries(UNITS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');$('#cFrom').value='cup';$('#cTo').value='ml';
  const dens=Object.keys(UNITS).filter(k=>UNITS[k][3]),conv=()=>{const v=parseFloat($('#cVal').value)||0,fk=$('#cFrom').value,tk=$('#cTo').value,f=UNITS[fk],t=UNITS[tk];
    if(f[2]!==t[2]&&!dens.includes(fk)&&!dens.includes(tk)){$('#cRes').textContent='—';$('#cNote').textContent='Volume ↔ weight depends on the ingredient. Try one of the “cups of …” units.';return}
    const x=v*f[1]/t[1];$('#cRes').textContent=`${+x.toFixed(x<10?2:0)} ${t[0].replace(/\s*\(.*\)/,'').toLowerCase()}`;$('#cNote').textContent=f[2]!==t[2]?'Using typical densities for that ingredient.':''};
  ['cVal','cFrom','cTo'].forEach(i=>$('#'+i).oninput=conv);conv();
  const tc=()=>{const v=parseFloat($('#tVal').value)||0;$('#tRes').textContent=$('#tUnit').value==='C'?Math.round(v*9/5+32)+' °F':Math.round((v-32)*5/9)+' °C'};$('#tVal').oninput=$('#tUnit').onchange=tc;tc();
  $('#tmAdd').onclick=()=>{const m=parseFloat($('#tmMin').value);if(m>0)addTimer($('#tmName').value||'Timer',Math.round(m*60))};
  $$('[data-qt]',el).forEach(b=>b.onclick=()=>{const[n,s]=b.dataset.qt.split('|');addTimer(n,+s)});
  const subs=()=>{const q=$('#subQ').value.toLowerCase();$('#subs').innerHTML=SUBS.map((s,i)=>[s,i]).filter(([s])=>!q||s.join(' ').toLowerCase().includes(q)).map(([s,i])=>`<div class="swapcard sw${i%5}" style="--rot:${((i*37)%5-2)*.8}deg"><span class="tape t-${tapeOf(i+1)}" style="--tr:${(i%3-1)*4}deg"></span><i class="swic">${s[2]||'🔄'}</i><b>${s[0]}</b><span class="swfor">swap for</span><p>${s[1]}</p></div>`).join('')||'<p class="hint">No swap found — try another word.</p>'};$('#subQ').oninput=subs;subs()}

/* =========================================================
   SHOPPING LIST
   ========================================================= */
function shopList(el){el.innerHTML=`<div class="pagehead"><h1 class="script">Shopping list</h1><p class="hand sub">tick things off as they go in the basket</p></div>
  <div class="notepad"><div class="np-top"></div><div class="np-body paper-ruled">
    <div class="addrow"><input id="addItem" placeholder="add something…" aria-label="Add an item"><button class="btn primary sm" id="addBtn">add</button></div>
    <ul class="slist" id="slist"></ul>
    <div class="row"><button class="btn sm" id="clrGot">remove ticked</button><button class="btn sm" id="clrAll">clear all</button><button class="btn sm" id="cpy">copy list</button></div></div></div>`;
  /* grouped under the recipe each thing is for; things you typed yourself come first */
  const groups=()=>{const g=new Map();S.list.forEach((it,i)=>{const k=it.from||'';if(!g.has(k))g.set(k,[]);g.get(k).push(i)});
    return[...g].sort((a,b)=>(a[0]?1:0)-(b[0]?1:0))};
  const draw=()=>{const G=groups();$('#slist').innerHTML=S.list.length?G.map(([from,ix],gi)=>{const left=ix.filter(i=>!S.list[i].got).length;
      return`<li class="sgroup${left?'':' done'}"><span class="gname">${from?(from.startsWith('meal plan')?'📅 ':'🍲 ')+esc(from):'✏️ my own things'}</span>
        <small>${left?`${left} of ${ix.length} to get`:'all got ✓'}</small><span class="gbtns"><button class="linkbtn" data-gtick="${gi}">${left?'tick all':'untick all'}</button><button class="linkbtn" data-grm="${gi}">remove</button></span></li>`+
      ix.map(i=>{const it=S.list[i];return`<li class="${it.got?'got':''}"><label><input type="checkbox" data-i="${i}" ${it.got?'checked':''}><span class="bx"></span><span class="t">${esc(it.t)}</span></label></li>`}).join('')}).join('')
      :'<li class="hint">Your list is empty — open a recipe and tap “add what I’m missing”.</li>';
    $$('#slist input').forEach(c=>c.onchange=()=>{S.list[c.dataset.i].got=c.checked;save();draw()});
    $$('[data-gtick]').forEach(b=>b.onclick=()=>{const ix=G[b.dataset.gtick][1],v=ix.some(i=>!S.list[i].got);ix.forEach(i=>S.list[i].got=v);save();draw()});
    $$('[data-grm]').forEach(b=>b.onclick=async()=>{const[from,ix]=G[b.dataset.grm];if(!await ask(`Take ${from?'everything for '+from:'your own things'} off the list?`,{ok:'Remove',danger:true,ic:'🛒'}))return;
      const drop=new Set(ix);S.list=S.list.filter((_,i)=>!drop.has(i));save();draw()})};draw();
  $('#addBtn').onclick=()=>{const v=$('#addItem').value.trim();if(v){S.list.push({t:v,from:'',got:false});$('#addItem').value='';save();draw()}};$('#addItem').onkeydown=e=>{if(e.key==='Enter')$('#addBtn').click()};
  $('#clrGot').onclick=()=>{S.list=S.list.filter(i=>!i.got);save();draw()};$('#clrAll').onclick=async()=>{if(S.list.length&&await ask('Clear the whole shopping list?',{ok:'Clear it',danger:true,ic:'🛒'})){S.list=[];save();draw()}};
  $('#cpy').onclick=()=>{navigator.clipboard?.writeText(groups().map(([from,ix])=>{const L=ix.filter(i=>!S.list[i].got).map(i=>'• '+S.list[i].t);return L.length?[from||'My own things',...L].join('\n'):''}).filter(Boolean).join('\n\n')).then(()=>toast('List copied','📋'),()=>toast('Couldn’t copy in this browser','⚠️'))}}

/* =========================================================
   MY KITCHEN — progress, stamps, customising and backups
   ========================================================= */
/* A friendly yes/no question on a scrap of notebook paper, instead of the browser's own "this page says" box. */
function ask(msg,{ok='Yes',no='Cancel',danger=false,ic='✿'}={}){return new Promise(res=>{const w=document.createElement('div');w.className='askwrap';
  w.innerHTML=`<div class="askbox paper" role="alertdialog" aria-modal="true" aria-label="${esc(msg)}"><span class="tape t-gingham"></span><div class="askic">${ic}</div><p>${esc(msg)}</p><div class="row"><button class="btn" data-a="0">${esc(no)}</button><button class="btn ${danger?'danger':'primary'}" data-a="1">${esc(ok)}</button></div></div>`;
  const back=document.activeElement;document.body.appendChild(w);
  const done=v=>{w.classList.add('out');removeEventListener('keydown',k,true);setTimeout(()=>w.remove(),160);back&&back.focus&&back.focus();res(v)};
  const k=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(false)}else if(e.key==='Tab'){const bs=$$('button',w),i=bs.indexOf(document.activeElement);e.preventDefault();bs[(i+(e.shiftKey?bs.length-1:1))%bs.length].focus()}};
  addEventListener('keydown',k,true);w.onclick=e=>{const b=e.target.closest('[data-a]');if(b)done(b.dataset.a==='1');else if(e.target===w)done(false)};
  setTimeout(()=>$('[data-a="1"]',w).focus(),40)})}
/* does this journal have the stamp? (the rules a stamp can use are listed in BACKEND.md) */
function badgeOk(b){const m=r=>!b.f||(b.f==='category'?r.cat:r.cuisine)===b.v,made=()=>allRecipes().filter(r=>S.cooked[r.id]);
  switch(b.rule){
    case'cooked':return(b.f?made().filter(m).length:Object.keys(S.cooked).length)>=b.n;
    case'cooked_all':{const L=RECIPES.filter(m);return L.length>0&&L.every(r=>S.cooked[r.id])}
    case'own_recipes':return S.mine.length>=b.n;
    case'decorated':return!!S.decorated;
    case'lessons':return Object.keys(S.lessons).length>=b.n;
    case'lessons_all':return LESSONS.length>0&&LESSONS.every(l=>S.lessons[l.id]);
    case'loved':return S.fav.length>=b.n;
    case'points':return S.pts>=b.n;
    case'cuisines':return new Set(made().filter(r=>r.cuisine).map(r=>r.cuisine)).size>=b.n;
    case'photo':return allRecipes().some(r=>(r.photos||[]).length);
    case'style':return(S.settings.artStyle||'painted')!=='painted'}
  return false}
function checkBadges(){BADGES.forEach(b=>{if(badgeOk(b)&&!S.badges.includes(b.t)){S.badges.push(b.t);save();setTimeout(()=>toast(`New stamp: ${b.t}!`,'🏅'),900)}})}
function artPreview(){return PREV_ART.filter(k=>ART[k]).map((k,i)=>`<figure style="--d:${i*45}ms">${art(k)}<figcaption>${esc(ART[k].n||k)}</figcaption></figure>`).join('')}
function me(el,sec){const s=S.settings,favs=allRecipes().filter(r=>S.fav.includes(r.id)),hidden=RECIPES.filter(r=>S.hidden.includes(r.id));
  el.innerHTML=`<div class="pagehead"><h1 class="script">My kitchen</h1><p class="hand sub">your progress, stamps and how your journal looks</p></div>
  <div class="mekit">
    <article class="note paper-cream statsnote"><span class="tape t-gingham" style="--tr:-3deg"></span><h2>This journal</h2><div class="kpis">
      <div><b>${allRecipes().length}</b><small>recipes</small></div><div><b>${S.mine.length}</b><small>written by you</small></div><div><b>${Object.keys(S.cooked).length}</b><small>dishes made</small></div><div><b>${S.pts}</b><small>points</small></div></div>${(()=>{const got=BADGES.filter(b=>badgeOk(b)),next=BADGES.find(b=>!badgeOk(b)),pc=Math.round(got.length/BADGES.length*100);
      return`<div class="stampprog"><p class="hand">stamps collected <b>${got.length}</b> of ${BADGES.length}</p><div class="pbar"><i style="width:${pc}%"></i></div></div>
      ${next?`<div class="nextstamp"><span class="ns-ic">${esc(next.ic)}</span><div><small>next stamp to earn</small><b>${esc(next.t)}</b><p>${esc(next.d)}</p></div></div>`:'<p class="hand nextstamp done">Every stamp collected — what a chef! ✿</p>'}`})()}
      ${(()=>{const pool=allRecipes().filter(r=>!S.cooked[r.id]);if(!pool.length)return'';const r=pool[(new Date().getDate()*7)%pool.length],c=coverOf(r);
        return`<a class="trynext" href="#/r/${encodeURIComponent(r.id)}"><span class="tn-pic">${c?`<img data-ref="${esc(c)}" alt="">`:art(r.art||'dish','',lookOf(r).style.art)}</span><span><small>try this next</small><b>${esc(r.name)}</b><em>${[r.cuisine,r.time?fmtTime(r.time):''].filter(Boolean).join(' · ')} — cook it →</em></span></a>`})()}</article>
    <article class="note paper-cream stampsnote"><span class="tape t-floral" style="--tr:3deg"></span><h2>Stamps <small class="hand">${BADGES.filter(b=>badgeOk(b)).length} / ${BADGES.length}</small></h2><div class="stamps">${BADGES.map(b=>`<div class="bstamp${badgeOk(b)?' got':''}" title="${esc(b.d)}"><span>${esc(b.ic)}</span><b>${esc(b.t)}</b><small>${esc(b.d)}</small></div>`).join('')}</div></article>
    <article class="note paper-cream wide"><span class="tape t-dots" style="--tr:-2deg"></span><h2>♥ Loved recipes</h2>${favs.length?`<div class="board mini">${favs.map(r=>polaroid(r,0,true)).join('')}</div>`:'<p class="hint">Tap ♡ on any recipe to keep it here.</p>'}</article>
    <article class="note paper-cream wide" id="custom"><span class="tape t-stripes" style="--tr:2deg"></span><h2>✿ Make it yours</h2>
      <div class="setgrid">
        <label class="field"><span>Journal title</span><input id="sT" value="${esc(s.title)}"></label>
        <label class="field"><span>Little subtitle</span><input id="sS" value="${esc(s.sub)}"></label>
        <div><h4>Table</h4><div class="sw">${Object.entries(TABLES).map(([k,n])=>`<button data-set="table" data-v="${k}" class="tbl table-${k}${s.table===k?' on':''}"><span>${n}</span></button>`).join('')}</div></div>
        <div><h4>Handwriting</h4><div class="sw">${HAND_FONTS.map(f=>`<button data-set="hand" data-v="${f}" class="fnt wide${s.hand===f?' on':''}" style="font-family:'${f}'">${f}</button>`).join('')}</div></div>
        <div><h4>Titles</h4><div class="sw">${TITLE_FONTS.map(f=>`<button data-set="script" data-v="${f}" class="fnt${s.script===f?' on':''}" style="font-family:'${f}'">Recipes</button>`).join('')}</div></div>
        <div><h4>Main colour</h4><div class="sw">${Object.entries(ACCENTS).map(([k,[a,b]])=>`<button data-set="accent" data-v="${k}" class="dot${s.accent===k?' on':''}" title="${k}" style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></button>`).join('')}</div></div>
        <div class="wide"><h4>Drawing style</h4><div class="sw">${ART_STYLES.map(([k,n])=>`<button data-set="artStyle" data-v="${k}" class="artsw${(s.artStyle||'painted')===k?' on':''}" title="${n}">${art('strawberry','',k)}<span>${n}</span></button>`).join('')}</div>${duoHTML(curDuo(),s.artStyle==='block')}${inkHTML(curInk(),s.artStyle==='blueink')}<div class="artprev" id="artPrev" aria-live="polite">${artPreview()}</div></div>
        <div class="wide"><h4>Default paper</h4><div class="sw">${Object.entries(PAPERS).map(([k,n])=>`<button data-set="paper" data-v="${k}" class="pap paper-${k}${s.paper===k?' on':''}"><span>${n}</span></button>`).join('')}</div></div>
        <label class="check"><input type="checkbox" id="sTips" ${s.tips?'checked':''}> show the “why it works” notes under each step</label>
        <div class="wide"><h4>Cover theme</h4><p class="hint">The front page can dress up for the season. Leave it on <b>follow the calendar</b> to change by itself each month, or pick one you love.</p>
          <div class="sw seasons">${[['auto','🗓','follow the calendar',`now: ${seasonOf(new Date()).name}`],['off','✿','everyday cover','no theme'],...SEASON_PICK.map(k=>{const t=seasonTheme(k);return[k,[...SEASONS[k][1]][0],t.name,t.edited?'✎ your version':'']})].map(([k,ic,n,sub])=>`<button class="seasw${seasonMode()===k?' on':''}" data-season="${k}"><i>${ic}</i><b>${n}</b>${sub?`<small>${sub}</small>`:''}</button>`).join('')}</div>
          <h4 class="seh2">Your own themes</h4><div class="sw seasons mine">${myThemes().map(t=>`<button class="seasw own${seasonMode()===t.id?' on':''}" data-season="${t.id}"><i>${esc([...(t.greet||'✿')][0])}</i><b>${esc(t.name)}</b><small>${esc(themeWhen(t))}</small></button>`).join('')}<button class="seasw add" id="seasNew"><i>＋</i><b>make your own theme</b><small>birthdays, anniversaries…</small></button></div>
          <div class="seasedit" id="seasEditRow"></div></div>
      </div><p class="hint">Each recipe page can also have its own paper, colours and stickers — open a recipe and tap <b>✿ Decorate</b>.</p></article>
    <article class="note paper-cream wide accessnote" id="accessCard"><h2>Reading &amp; comfort</h2><div class="acbody">${accessBody()}</div></article>
    ${typeof accountCard==='function'?accountCard():''}
    <article class="note paper-cream wide installnote" id="installCard" hidden></article>
    <article class="note paper-kraft wide"><h2>📦 Keep your journal safe</h2>
      <p class="hint">Your recipes and photos live in this browser on this device. Save a backup file now and then — you can open it on another computer too.</p>
      <div class="row"><button class="btn primary" id="exp">⬇ Save a backup</button><label class="btn">⬆ Open a backup<input type="file" id="imp" accept=".json,application/json" hidden></label>
      ${hidden.length?`<button class="btn" id="unhide">↺ Bring back ${hidden.length} removed recipe${hidden.length>1?'s':''}</button>`:''}<button class="btn danger" id="wipe">Start a fresh journal</button></div></article>
    <p class="wide mefoot"><a class="btn" id="adminLink" href="#/admin" hidden>📋 Looking after the app</a><a class="btn" href="#/about">About &amp; privacy</a></p>
  </div>`;
  hydrate(el);
  $('#sT').oninput=e=>{s.title=e.target.value||DEF_SET.title;save();applySettings()};$('#sS').oninput=e=>{s.sub=e.target.value;save();applySettings()};
  $$('[data-set]',el).forEach(b=>b.onclick=()=>{s[b.dataset.set]=b.dataset.v;$$(`[data-set="${b.dataset.set}"]`,el).forEach(x=>x.classList.toggle('on',x===b));save();applySettings();
    if(b.dataset.set==='artStyle'){const at=$('#tabs [aria-current]')?.dataset.v;drawTabs();renderHeader();$(`#tabs [data-v="${at}"]`)?.setAttribute('aria-current','page');$('.duorow:not(.inkrow)',el).hidden=b.dataset.v!=='block';$('.inkrow',el).hidden=b.dataset.v!=='blueink';const pv=$('#artPrev');pv.innerHTML=artPreview();pv.classList.remove('pop');void pv.offsetWidth;pv.classList.add('pop');toast(`Every drawing is now ${(ART_STYLES.find(x=>x[0]===b.dataset.v)||['',''])[1].toLowerCase()} ♡`,'🎨')}});
  bindInk($('.inkrow',el),c=>{s.inkc=c;save();const bb=$('[data-set="artStyle"][data-v="blueink"]',el);bb.firstElementChild.outerHTML=art('strawberry','','blueink');$('#artPrev').innerHTML=artPreview()});
  bindDuo($('.duorow:not(.inkrow)',el),d=>{s.duo=d;save();const bb=$('[data-set="artStyle"][data-v="block"]',el);bb.firstElementChild.outerHTML=art('strawberry','','block');$('#artPrev').innerHTML=artPreview()});
  $('#sTips').onchange=e=>{s.tips=e.target.checked;save();applySettings()};const drawSeasEdit=()=>{const row=$('#seasEditRow',el),v=seasonMode();if(v==='off'){row.innerHTML='';return}const id=v==='auto'?seasonId(new Date()):v,t=seasonTheme(id);
    row.innerHTML=`<button class="btn sm" id="seasEdit">✎ ${t.mine?'Edit':'Customise'} the ${esc(t.name)} theme</button><span class="hint">${t.mine?`shows ${esc(themeWhen(t.base))}`:'change its greeting, drawings, stickers and washi'}</span>`;$('#seasEdit',row).onclick=()=>seasonEditor(id,()=>me(el))};drawSeasEdit();$('#seasNew',el).onclick=()=>seasonEditor('new',()=>me(el));
  $$('[data-season]',el).forEach(b=>b.onclick=()=>{s.season=b.dataset.season;delete s.seasonal;save();$$('[data-season]',el).forEach(x=>x.classList.toggle('on',x===b));
    drawSeasEdit();toast(s.season==='auto'?'The cover will follow the calendar 🗓':s.season==='off'?'Back to the everyday cover':`Cover theme: ${b.querySelector('b').textContent} — have a look on Recipes`,'✿')});
  if(typeof bindAccount==='function')bindAccount();if(typeof drawAdminLink==='function')drawAdminLink();if(sec==='account')requestAnimationFrame(()=>$('#acctCard')?.scrollIntoView({block:'center'}));
  $('#exp').onclick=exportJournal;$('#imp').onchange=e=>e.target.files[0]&&importJournal(e.target.files[0]);
  $('#unhide')&&($('#unhide').onclick=()=>{S.hidden=[];save();me(el);toast('Recipes are back in your journal','↺')});
  $('#wipe').onclick=async()=>{if(!await ask('Erase all your recipes, photos, progress and settings? Save a backup first if you might want them.',{ok:'Erase everything',danger:true,ic:'⚠️'}))return;
    try{for(const k of await IDB.keys())await IDB.del(k)}catch(e){}localStorage.removeItem(KEY);location.hash='#/';location.reload()}}
async function exportJournal(){toast('Packing up your journal…','📦');const refs=photoRefs(),images={};
  for(const r of refs){let b=memImg.get(r);if(!b)try{b=await IDB.get(r)}catch(e){}if(b)images[r]=typeof b==='string'?b:await blobToDataURL(b)}
  const blob=new Blob([JSON.stringify({app:'kitchen-academy',v:2,saved:new Date().toISOString(),state:S,images})],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=`recipe-journal-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Backup saved','⬇')}
async function importJournal(file){try{const d=JSON.parse(await file.text());if(d.app!=='kitchen-academy'||!d.state)throw Error();
    if(!await ask('Replace this journal with the one in the backup file?',{ok:'Replace it',ic:'📦'}))return;
    for(const[k,v]of Object.entries(d.images||{})){const b=await(await fetch(v)).blob();try{await IDB.put(k,b)}catch(e){memImg.set(k,b)}urlCache.delete(k)}
    localStorage.setItem(KEY,JSON.stringify(d.state));location.hash='#/';location.reload()}catch(e){toast('That doesn’t look like a journal backup','⚠️')}}

/* =========================================================
   SEASONAL COVER — the front page dresses up for the month
   ========================================================= */
/* the built-in themes (SEASONS) and their dates (SEASON_DATES) live in data.js; the cloud's content tables can replace them */
const SEASON_PICK=Object.keys(SEASONS);
const isoDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const myThemes=()=>(typeof S!=='undefined'&&S.settings.myThemes)||[];
/* your own theme is showing on day d: once (between two dates) or every year (month & day only, may wrap past New Year) */
function myThemeOn(d){const ds=isoDay(d),md=ds.slice(5);return myThemes().find(t=>{if(!t.from)return false;const to=t.to||t.from;
  if(!t.yearly)return ds>=t.from&&ds<=to;const a=t.from.slice(5),b=to.slice(5);return a<=b?md>=a&&md<=b:md>=a||md<=b})}
/* which theme shows on day d: your own themes first; otherwise the matching date row with the highest priority */
function seasonId(d){const mine=myThemeOn(d);if(mine)return mine.id;const ds=isoDay(d),md=ds.slice(5);let best=null;
  for(const r of SEASON_DATES){if(!SEASONS[r.s])continue;const a=r.from,b=r.to||r.from,ma=a.slice(5),mb=b.slice(5);
    const on=r.yearly?(ma<=mb?md>=ma&&md<=mb:md>=ma||md<=mb):ds>=a&&ds<=b;
    if(on&&(!best||r.p>best.p))best=r}
  return best?best.s:SEASONS.autumn?'autumn':Object.keys(SEASONS)[0]}
function seasonTheme(id){const ok=k=>ART[k]?k:'flowers',my=myThemes().find(t=>t.id===id);
  if(my)return{id,name:my.name,greet:my.greet,tapes:my.tapes,art:my.art.map(ok),float:my.float.filter(k=>ART[k]),base:my,mine:true,edited:false};
  const[name,greet,tapes,art,float]=SEASONS[id]||SEASONS.autumn,E=((typeof S!=='undefined'&&S.settings.seasonEdits)||{})[id]||{};
  return{id:SEASONS[id]?id:'autumn',name,greet:E.greet||greet,tapes:E.tapes||tapes,art:(E.art||art).map(ok),float:(E.float||float).filter(k=>ART[k]),base:{greet,tapes,art,float},edited:!!Object.keys(E).length}}
const seasonOf=d=>seasonTheme(seasonId(d));
/* the cover theme: 'auto' follows the calendar, 'off' is the everyday cover, or one theme picked by hand */
const seasonMode=()=>{const v=S.settings.season||(S.settings.seasonal===false?'off':'auto');return v==='auto'||v==='off'||SEASONS[v]||myThemes().some(t=>t.id===v)?v:'auto'};
function coverSeason(){const v=seasonMode();return v==='off'?null:v==='auto'?seasonOf(new Date()):seasonTheme(v)}
const fmtMD=(iso,yr)=>iso?new Date(iso+'T12:00').toLocaleDateString(undefined,yr?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'short'}):'';
const themeWhen=t=>{const a=fmtMD(t.from,!t.yearly),b=t.to&&t.to!==t.from?fmtMD(t.to,!t.yearly):'';return(b?`${a} – ${b}`:a)+(t.yearly?' · every year':'')};

/* the theme editor: greeting, the three big drawings, little floating stickers and two washi tapes.
   id is a built-in season, one of your own themes, or 'new' to make one from scratch */
function seasonEditor(id,done){const isNew=id==='new',own=isNew||myThemes().some(t=>t.id===id),t=isNew?null:seasonTheme(id),td=isoDay(new Date()),
    W=isNew?{name:'',greet:'',art:['cake','flowers','goldsparkle'],float:['sparkle','dhearts'],tapes:['floral','hearts'],from:td,to:isoDay(new Date(Date.now()+2*864e5)),yearly:true}
      :{name:t.name,greet:t.greet,art:[...t.art],float:[...t.float],tapes:[...t.tapes],...(own?{from:t.base.from,to:t.base.to||t.base.from,yearly:!!t.base.yearly}:{})};
  let target='a0',q='';const title=isNew?'a new theme':t.name;
  const FEST=(STICKER_GROUPS.find(g=>g[0]==='festive')||[,,[]])[2],keys=[...new Set([...FEST,...Object.keys(ART).filter(k=>!ART[k].stamp||ART[k].doodle)])];
  const m=modal(`<h2 class="script">✎ ${isNew?'Make your own theme':esc(t.name)+' theme'}</h2><p class="hint">${own?'Dress the cover up for a day that matters to you — a birthday, an anniversary, exam week… It shows by itself on the dates you choose.':`Make the cover your own for ${esc(t.name)}. Changes show on the Recipes page.`}</p>
    <div class="secprev" id="sePrev"></div>
    ${own?`<div class="sewhen"><label class="fl">Theme name<input id="seN" maxlength="30" placeholder="e.g. Amma’s birthday" value="${esc(W.name)}"></label>
      <label class="fl">From<input type="date" id="seFrom" value="${W.from||td}"></label><label class="fl">To<input type="date" id="seTo" value="${W.to||W.from||td}"></label>
      <label class="check"><input type="checkbox" id="seYr" ${W.yearly?'checked':''}> every year</label></div>`:''}
    <label class="fl">Greeting<input id="seG" maxlength="80" placeholder="${own?'e.g. 🎂 Happy birthday, Amma!':''}" value="${esc(W.greet)}"></label>
    <h4 class="seh">Big drawings <small>tap one, then pick a new drawing below</small></h4><div class="seslots" id="seSlots"></div>
    <h4 class="seh">Little floating stickers <small>up to 6 · tap one to take it off</small></h4><div class="sefloats" id="seFl"></div>
    <div class="segal"><input id="seQ" class="lined" placeholder="search drawings… e.g. holly, snow, sparkle, cake" aria-label="Search drawings"><div class="segrid" id="seGrid"></div></div>
    <h4 class="seh">Washi tapes</h4><div class="setapes">${[0,1].map(n=>`<div class="sw">${Object.entries(TAPES).map(([k,nm])=>`<button type="button" class="tp" data-tape="${n}:${k}" title="${nm}"><span class="tape t-${k}"></span></button>`).join('')}</div>`).join('')}</div>
    <div class="row">${own?(isNew?'':'<button class="btn danger" id="seDel">🗑 Delete this theme</button>'):'<button class="btn" id="seReset">↺ back to the original</button>'}<button class="btn primary" id="seSave">${isNew?'＋ Make my theme':'Save my theme'}</button></div>`,'wide seasoncard');
  const draw=()=>{
    $('#sePrev',m).innerHTML=`<span class="tape t-${W.tapes[0]}" style="left:8%;--tr:-6deg"></span><span class="tape t-${W.tapes[1]}" style="right:8%;--tr:5deg"></span><div class="sp-a sp1">${art(W.art[0])}</div><div class="sp-a sp2">${art(W.art[1])}</div><div class="sp-a sp3">${art(W.art[2])}</div>${W.float.map((k,i)=>`<span class="sp-f" style="${['left:30%;top:10%','right:30%;top:12%','left:22%;bottom:12%','right:24%;bottom:10%','left:42%;bottom:6%','right:42%;top:4%'][i%6]}">${art(k)}</span>`).join('')}<p class="hand seasonline">${esc(W.greet||'your greeting goes here')}</p><p class="script sp-t">${esc(S.settings.title)}</p>`;
    $('#seSlots',m).innerHTML=W.art.map((k,i)=>`<button type="button" class="seslot${target==='a'+i?' on':''}" data-slot="a${i}" title="${esc(ART[k]?.n||k)}">${art(k)}<small>${['left','bottom left','right'][i]}</small></button>`).join('');
    $('#seFl',m).innerHTML=W.float.map((k,i)=>`<button type="button" class="sefl" data-rmf="${i}" title="Take off ${esc(ART[k]?.n||k)}">${art(k)}<i>✕</i></button>`).join('')+(W.float.length<6?`<button type="button" class="sefl add${target==='f'?' on':''}" data-slot="f">＋</button>`:'');
    const L=keys.filter(k=>!q||(k+' '+(ART[k].n||'')).toLowerCase().includes(q));
    $('#seGrid',m).innerHTML=L.map(k=>`<button type="button" data-pick="${k}" title="${esc(ART[k].n||k)}">${art(k)}</button>`).join('')||'<p class="hint">No drawing by that name.</p>';
    $$('.setapes .sw',m).forEach((sw,n)=>$$('[data-tape]',sw).forEach(b=>b.classList.toggle('on',b.dataset.tape===n+':'+W.tapes[n])));
    $$('[data-slot]',m).forEach(b=>b.onclick=()=>{target=b.dataset.slot;draw()});
    $$('[data-rmf]',m).forEach(b=>b.onclick=()=>{W.float.splice(+b.dataset.rmf,1);draw()});
    $$('[data-pick]',m).forEach(b=>b.onclick=()=>{const k=b.dataset.pick;if(target==='f'){if(W.float.length<6)W.float.push(k)}else{W.art[+target.slice(1)]=k;target=target==='a2'?'a0':'a'+(+target.slice(1)+1)}draw()})};
  $('#seG',m).oninput=e=>{W.greet=e.target.value;$('#sePrev .seasonline',m).textContent=W.greet||'your greeting goes here'};
  $('#seQ',m).oninput=e=>{q=e.target.value.toLowerCase().trim();draw()};
  $$('[data-tape]',m).forEach(b=>b.onclick=()=>{const[n,k]=b.dataset.tape.split(':');W.tapes[+n]=k;draw()});
  if(own){$('#seN',m).oninput=e=>W.name=e.target.value;$('#seYr',m).onchange=e=>W.yearly=e.target.checked;
    $('#seFrom',m).onchange=e=>{W.from=e.target.value;if(!W.to||W.to<W.from){W.to=W.from;$('#seTo',m).value=W.from}};$('#seTo',m).onchange=e=>W.to=e.target.value}
  $('#seReset',m)&&($('#seReset',m).onclick=()=>{const E={...(S.settings.seasonEdits||{})};delete E[id];S.settings.seasonEdits=E;save();closeModal();toast(`${t.name} is back to the original`,'↺');done&&done()});
  $('#seDel',m)&&($('#seDel',m).onclick=async()=>{const nm=t.name;closeModal();if(!await ask(`Delete your “${nm}” theme?`,{ok:'Delete it',danger:true,ic:'🗑'})){seasonEditor(id,done);return}
    S.settings.myThemes=myThemes().filter(x=>x.id!==id);if(S.settings.season===id)S.settings.season='auto';save();toast(`“${nm}” is deleted`,'🗑');done&&done()});
  $('#seSave',m).onclick=()=>{
    if(own){const name=W.name.trim();if(!name){toast('Give your theme a name first','✎');$('#seN',m).focus();return}if(!W.from){toast('Pick the day it starts','📅');return}
      const rec={id:isNew?'my'+Date.now().toString(36):id,name,greet:W.greet.trim()||`✿ ${name}`,art:W.art,float:W.float,tapes:W.tapes,from:W.from,to:W.to&&W.to>=W.from?W.to:W.from,yearly:W.yearly};
      S.settings.myThemes=isNew?[...myThemes(),rec]:myThemes().map(x=>x.id===id?rec:x);if(isNew)S.settings.season=rec.id;save();closeModal();
      toast(isNew?`“${name}” is on your cover now. Pick “follow the calendar” and it will show only on ${themeWhen(rec)}`:`Your “${name}” theme is saved ♡`,'✿');done&&done();return}
    S.settings.seasonEdits={...(S.settings.seasonEdits||{}),[id]:{greet:W.greet.trim()||t.base.greet,art:W.art,float:W.float,tapes:W.tapes}};save();closeModal();toast(`Your ${t.name} theme is saved ♡`,'✿');done&&done()};
  draw()}

/* =========================================================
   COLLECTIONS — your own named groups of recipes
   ========================================================= */
let fCol='';
function colTabsHTML(){return`<button class="coltab${!fCol?' on':''}" data-col="">all recipes</button>`+
  S.cols.map((c,i)=>`<button class="coltab ct${i%6}${fCol===c.id?' on':''}" data-col="${c.id}">${esc(c.ic||'🔖')} ${esc(c.name)} <small>${c.ids.filter(id=>getR(id)).length}</small></button>`).join('')+
  `<button class="coltab add" id="colNew">＋ new collection</button>${fCol?'<button class="coltab edit" id="colEdit" title="Rename or delete this collection">✎ edit</button>':''}`}
function bindColTabs(el){const box=$('#colTabs',el);if(!box)return;const redo=()=>{box.innerHTML=colTabsHTML();bindColTabs(el);drawBoard()};
  $$('[data-col]',box).forEach(b=>b.onclick=()=>{fCol=b.dataset.col;redo()});
  $('#colNew',box).onclick=()=>colEditModal(null,redo);
  $('#colEdit',box)&&($('#colEdit',box).onclick=()=>colEditModal(S.cols.find(c=>c.id===fCol),redo))}
function colEditModal(c,done){const m=modal(`<h2 class="script">${c?'Edit collection':'A new collection'}</h2>
  <label class="fl">Name<input id="cnName" value="${esc(c?.name||'')}" placeholder="e.g. Sunday lunch, Quick dinners" maxlength="30"></label>
  <p class="hint">A little icon for its tab</p><div class="icpick">${COL_IC.map(x=>`<button type="button" class="${(c?.ic||'🔖')===x?'on':''}" data-ic="${x}">${x}</button>`).join('')}</div>
  <p class="hint">${c?'Add recipes from any recipe page with the 🔖 button.':'Then add recipes from any recipe page with the 🔖 button.'}</p>
  <div class="row">${c?'<button class="btn danger" id="cnDel">🗑 Delete collection</button>':''}<button class="btn primary" id="cnOk">${c?'Save':'Create it'}</button></div>`);
  let ic=c?.ic||'🔖';$$('[data-ic]',m).forEach(b=>b.onclick=()=>{ic=b.dataset.ic;$$('[data-ic]',m).forEach(x=>x.classList.toggle('on',x===b))});
  const nm=$('#cnName',m);setTimeout(()=>nm.focus(),30);nm.onkeydown=e=>{if(e.key==='Enter')$('#cnOk',m).click()};
  $('#cnOk',m).onclick=()=>{const n=nm.value.trim();if(!n){nm.focus();return}if(c){c.name=n;c.ic=ic}else S.cols.push({id:uid('col_'),name:n,ic,ids:[]});save();closeModal();toast(c?'Collection saved':`“${n}” is ready — add recipes with 🔖`,'🔖');done&&done()};
  $('#cnDel',m)&&($('#cnDel',m).onclick=async()=>{if(!await ask(`Delete the “${c.name}” collection? Its recipes stay in your journal.`,{ok:'Delete',danger:true,ic:'🔖'}))return;S.cols=S.cols.filter(x=>x!==c);if(fCol===c.id)fCol='';save();closeModal();done&&done()})}
function colPicker(r,changed){const draw=()=>{const m=modal(`<h2 class="script">🔖 Save to a collection</h2><p class="hint">${esc(r.name)}</p>
  <div class="colpick">${S.cols.map((c,i)=>`<label class="colrow ct${i%6}"><input type="checkbox" data-c="${c.id}" ${c.ids.includes(r.id)?'checked':''}><span class="bx"></span><b>${esc(c.ic||'🔖')} ${esc(c.name)}</b><small>${c.ids.length} recipe${c.ids.length===1?'':'s'}</small></label>`).join('')||'<p class="hand">No collections yet — make your first one below ♡</p>'}</div>
  <div class="addrow"><input id="cpNew" placeholder="new collection, e.g. Quick dinners" maxlength="30" aria-label="New collection name"><button class="btn primary sm" id="cpAdd">＋ add</button></div>`);
  $$('[data-c]',m).forEach(x=>x.onchange=()=>{const c=S.cols.find(c=>c.id===x.dataset.c);c.ids=x.checked?[...new Set([...c.ids,r.id])]:c.ids.filter(i=>i!==r.id);save();toast(x.checked?`Saved to ${c.name}`:`Taken out of ${c.name}`,'🔖');changed&&changed();draw()});
  const add=()=>{const n=$('#cpNew',m).value.trim();if(!n)return;S.cols.push({id:uid('col_'),name:n,ic:'🔖',ids:[r.id]});save();toast(`Saved to ${n}`,'🔖');changed&&changed();draw()};
  $('#cpAdd',m).onclick=add;$('#cpNew',m).onkeydown=e=>{if(e.key==='Enter')add()}};draw()}

/* =========================================================
   MEAL PLANNER — a week on a notebook spread
   ========================================================= */
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
let planQ='';
const miniArt=r=>coverOf(r)?`<img data-ref="${esc(coverOf(r))}" alt="">`:art(r.art||'dish','',lookOf(r).style.art);
function planner(el){const plan=S.plan;DAYS.forEach((_,i)=>{plan[i]=(plan[i]||[]).filter(id=>getR(id))});
  const total=DAYS.reduce((n,_,i)=>n+plan[i].length,0),todayI=(new Date().getDay()+6)%7,[a1,a2]=ACCENTS[S.settings.accent]||ACCENTS.sage;
  const dayHTML=i=>`<div class="pday${i===todayI?' today':''}" data-day="${i}"><h3><span>${DAYS[i]}</span>${i===todayI?'<em>today</em>':''}</h3><ul class="pdrop">${plan[i].map((id,j)=>{const r=getR(id);
      return`<li class="pmeal" draggable="true" data-day="${i}" data-j="${j}"><span class="pm-art">${miniArt(r)}</span><a href="#/r/${encodeURIComponent(id)}">${esc(r.name)}</a><button class="pmx" data-x="${i}:${j}" aria-label="Remove ${esc(r.name)}">✕</button></li>`}).join('')}
    <li class="padd"><button class="addday" data-add="${i}">＋ add a dish</button></li></ul></div>`;
  el.innerHTML=`<div class="pagehead"><h1 class="script">Meal planner</h1><p class="hand sub">put a recipe on each day, then shop for the whole week in one go</p></div>
  <div class="planwrap">
    <aside class="planpick paper"><span class="tape t-kraft" style="left:38%;--tr:-4deg"></span><h3 class="hand">✿ recipe box</h3>
      <input id="ppQ" class="lined" placeholder="find a recipe…" value="${esc(planQ)}" aria-label="Find a recipe"><div class="pplist" id="ppList"></div><p class="hint">Drag a card onto a day — or tap “＋ add a dish”.</p></aside>
    <div class="planmain">
      <article class="book planbook" style="--acc:${a1};--acc2:${a2}">
        <section class="page left paper-${S.settings.paper}">${[0,1,2,3].map(dayHTML).join('')}</section>
        <div class="rings" aria-hidden="true"></div>
        <section class="page right paper-${S.settings.paper}">${[4,5,6].map(dayHTML).join('')}
          <div class="pnotes"><h3>notes for the week</h3><textarea id="pNote" rows="3" placeholder="birthday on Saturday · use up the spinach…">${esc(S.planNote||'')}</textarea></div></section>
      </article>
      <div class="planbar"><span class="hand">${total?`${total} dish${total===1?'':'es'} planned this week ♡`:'Nothing planned yet — start with tonight!'}</span>
        <button class="btn primary" id="planShop" ${total?'':'disabled'}>🛒 Add the whole week to my shopping list</button><button class="btn" id="planClr" ${total?'':'disabled'}>clear the week</button></div></div></div>`;
  const drawList=()=>{const q=planQ.toLowerCase();$('#ppList').innerHTML=allRecipes().filter(r=>!q||[r.name,r.cuisine,r.cat].join(' ').toLowerCase().includes(q)).map(r=>
      `<div class="ppcard" draggable="true" data-id="${esc(r.id)}" title="Drag onto a day"><span class="pm-art">${miniArt(r)}</span><span><b>${esc(r.name)}</b><small>${[r.cuisine,fmtTime(r.time)].filter(Boolean).join(' · ')}</small></span></div>`).join('')||'<p class="hint">No recipes match.</p>';
    hydrate($('#ppList'));$$('.ppcard',el).forEach(c=>c.ondragstart=e=>{e.dataTransfer.setData('text/plain','new:'+c.dataset.id);e.dataTransfer.effectAllowed='copy'})};
  $('#ppQ').oninput=e=>{planQ=e.target.value;drawList()};drawList();
  $$('.pmeal',el).forEach(c=>c.ondragstart=e=>{e.dataTransfer.setData('text/plain','mv:'+c.dataset.day+':'+c.dataset.j);e.dataTransfer.effectAllowed='move'});
  $$('.pday',el).forEach(d=>{d.ondragover=e=>{e.preventDefault();d.classList.add('over')};d.ondragleave=e=>{if(!d.contains(e.relatedTarget))d.classList.remove('over')};
    d.ondrop=e=>{e.preventDefault();d.classList.remove('over');const v=e.dataTransfer.getData('text/plain'),to=+d.dataset.day;
      if(v.startsWith('new:')&&getR(v.slice(4)))plan[to].push(v.slice(4));else if(v.startsWith('mv:')){const[,f,j]=v.split(':'),[id]=plan[f].splice(+j,1);if(id)plan[to].push(id)}else return;save();planner(el)}});
  $$('[data-x]',el).forEach(b=>b.onclick=()=>{const[i,j]=b.dataset.x.split(':');plan[i].splice(+j,1);save();planner(el)});
  $$('[data-add]',el).forEach(b=>b.onclick=()=>recipeChooser(+b.dataset.add,()=>planner(el)));
  $('#pNote').oninput=e=>{S.planNote=e.target.value;save()};
  $('#planShop').onclick=()=>{const n=planToList();toast(n?`${n} things added to your shopping list`:'Everything is already on your list','🛒')};
  $('#planClr').onclick=async()=>{if(!await ask('Clear every dish from this week’s plan?',{ok:'Clear the week',danger:true,ic:'📅'}))return;S.plan={};save();planner(el)};
  hydrate(el)}
function recipeChooser(day,done){const m=modal(`<h2 class="script">${DAYS[day]}</h2><input class="lined" id="rcQ" placeholder="find a recipe…" aria-label="Find a recipe"><div class="rclist" id="rcList"></div>`,'choosecard');
  const draw=()=>{const q=$('#rcQ',m).value.toLowerCase();$('#rcList',m).innerHTML=allRecipes().filter(r=>!q||[r.name,r.cuisine,r.cat].join(' ').toLowerCase().includes(q)).map(r=>`<button class="ppcard" data-id="${esc(r.id)}"><span class="pm-art">${miniArt(r)}</span><span><b>${esc(r.name)}</b><small>${[r.cuisine,fmtTime(r.time)].filter(Boolean).join(' · ')}</small></span></button>`).join('');
    hydrate(m);$$('[data-id]',m).forEach(b=>b.onclick=()=>{(S.plan[day]=S.plan[day]||[]).push(b.dataset.id);save();closeModal();toast(`Added to ${DAYS[day]}`,'📅');done&&done()})};
  $('#rcQ',m).oninput=draw;draw();setTimeout(()=>$('#rcQ',m).focus(),30)}
function dayPicker(r){const todayI=(new Date().getDay()+6)%7,m=modal(`<h2 class="script">📅 Which day?</h2><p class="hint">${esc(r.name)}</p><div class="daypick">${DAYS.map((d,i)=>`<button class="btn${i===todayI?' primary':''}" data-d="${i}">${d}${i===todayI?' (today)':''}</button>`).join('')}</div>`);
  $$('[data-d]',m).forEach(b=>b.onclick=()=>{(S.plan[b.dataset.d]=S.plan[b.dataset.d]||[]).push(r.id);save();closeModal();toast(`${r.name} is on ${DAYS[b.dataset.d]} ♡`,'📅')})}
function planToList(){const m=new Map();
  DAYS.forEach((_,d)=>(S.plan[d]||[]).forEach(id=>{const r=getR(id);if(!r)return;(r.ing||[]).forEach(i=>{if(i[3]||!i[2])return;const key=(i[1]||'')+'|'+i[2].toLowerCase().trim(),e=m.get(key)||{q:0,hasQ:false,u:i[1],n:i[2],from:new Set()};
    if(i[0]!=null){e.q+=i[0];e.hasQ=true}e.from.add(r.name);m.set(key,e)})}));
  let c=0;m.forEach(e=>{const t=[e.hasQ?fmtQ(e.q):'',e.u,e.n].filter(Boolean).join(' ');if(S.list.some(x=>!x.got&&x.t===t))return;
    S.list.push({t,from:'meal plan · '+[...e.from].slice(0,2).join(', ')+(e.from.size>2?' …':''),got:false});c++});save();return c}

/* =========================================================
   WHAT CAN I COOK? — tick what's in the fridge
   ========================================================= */
const sing=w=>w.split(' ').map(x=>x.length>3?x.replace(/ies$/,'y').replace(/oes$/,'o').replace(/([^s])s$/,'$1'):x).join(' ');
function coreName(n){return sing(String(n).toLowerCase().replace(/\(.*?\)/g,' ').split(/,|;| or | for | to serve| to taste/)[0]
  .replace(/\b(fresh(ly)?|large|small|medium|big|ripe|chopped|sliced|thinly|finely|roughly|diced|grated|cooked|shredded|minced|crushed|ground|whole|unsalted|salted|softened|melted|warm|cold|hot|boiling|dried|extra|virgin|soft|optional|of|a|an|the|some|few|thick|thin|julienned|peeled|halved|beaten|frozen|canned|tinned|toasted|leftover|day-old|good|quality|heaped|level|generous|pinch|handful)\b/g,' ')
  .replace(/[^a-zÀ-ɏ ]/g,' ').replace(/\s+/g,' ').trim())}
function haveIng(core,pantry){if(!core)return true;const c=' '+core+' ';return pantry.some(p=>{p=sing(p.toLowerCase().trim());return p&&(p===core||(p.length>2&&c.includes(' '+p+' '))||(core.length>2&&(' '+p+' ').includes(c)))})}
function fridge(el){const freq=new Map();allRecipes().forEach(r=>new Set((r.ing||[]).filter(i=>!i[3]).map(i=>coreName(i[2]))).forEach(c=>{if(c&&c.length>1)freq.set(c,(freq.get(c)||0)+1)}));
  const names=[...freq.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(x=>x[0]).filter(n=>!STAPLES.includes(n));
  let fq='';const stap=()=>S.settings.staples!==false;
  el.innerHTML=`<div class="pagehead"><h1 class="script">What can I cook?</h1><p class="hand sub">tick what’s in your fridge and cupboard — the best matches float to the top</p></div>
  <div class="fridgewrap">
    <section class="fridge"><div class="fdoor"><span class="fhandle" aria-hidden="true"></span><h3 class="hand">my fridge & cupboard</h3>
      <div class="addrow"><input id="fq" placeholder="search or add, e.g. paneer" aria-label="Search or add an ingredient"><button class="btn sm" id="fAdd">＋ add</button></div>
      <label class="check"><input type="checkbox" id="fStap" ${stap()?'checked':''}> I always have salt, pepper, oil & water</label>
      <div class="magnets" id="mags"></div>
      <div class="row"><span class="hand" id="fCount"></span><button class="btn sm" id="fClr">empty the fridge</button></div></div></section>
    <section class="cancook"><h2 class="script">You could make…</h2><div id="canList"></div></section></div>`;
  const pantry=()=>[...S.pantry,...(stap()?STAPLES:[])];
  const drawMags=()=>{const q=fq.toLowerCase().trim(),mine=S.pantry.filter(p=>!names.includes(p)),list=[...mine,...names].filter(n=>!q||n.includes(q));
    $('#mags').innerHTML=list.slice(0,q?80:54).map((n,i)=>`<button class="mag mg${hash(n)%6}${S.pantry.includes(n)?' on':''}" data-m="${esc(n)}" style="--r:${(hash(n)%7-3)*.9}deg">${esc(n)}</button>`).join('')+(q&&!list.includes(q)?`<button class="mag add" data-m="${esc(q)}">＋ “${esc(q)}”</button>`:'');
    $$('[data-m]',el).forEach(b=>b.onclick=()=>{const n=b.dataset.m;S.pantry=S.pantry.includes(n)?S.pantry.filter(x=>x!==n):[...S.pantry,n];save();if(b.classList.contains('add')){fq='';$('#fq').value=''}drawMags();drawCan()});
    $('#fCount').textContent=S.pantry.length?`${S.pantry.length} thing${S.pantry.length===1?'':'s'} in the fridge`:'the fridge is empty'};
  const drawCan=()=>{const P=pantry(),out=$('#canList');
    if(!S.pantry.length){out.innerHTML='<p class="hand empty">Tick a few things on the fridge door and I’ll find recipes for them ♡</p>';return}
    const rows=allRecipes().map(r=>{const ings=(r.ing||[]).filter(i=>!i[3]&&i[2]),miss=ings.filter(i=>!haveIng(coreName(i[2]),P));return{r,n:ings.length,miss}}).filter(x=>x.n&&x.miss.length<x.n)
      .sort((a,b)=>a.miss.length-b.miss.length||(b.n-b.miss.length)-(a.n-a.miss.length)).slice(0,14);
    out.innerHTML=rows.map(({r,n,miss},i)=>`<article class="cancard" style="--rot:${(i%3-1)*.7}deg"><a class="cc-art" href="#/r/${encodeURIComponent(r.id)}">${miniArt(r)}</a>
      <div class="cc-body"><a href="#/r/${encodeURIComponent(r.id)}"><b>${esc(r.name)}</b></a><small>${[r.cuisine,fmtTime(r.time)].filter(Boolean).join(' · ')}</small>
        <div class="pbar"><i style="width:${Math.round((n-miss.length)/n*100)}%"></i></div>
        <p class="cc-have">${miss.length?`you have <b>${n-miss.length}</b> of ${n}`:'<b>you have everything!</b> 🎉'}</p>
        ${miss.length?`<p class="cc-miss">${miss.slice(0,6).map(i=>`<span>${esc(i[2])}</span>`).join('')}${miss.length>6?`<span>+${miss.length-6} more</span>`:''}</p><button class="btn sm" data-shop="${esc(r.id)}">🛒 add missing to my list</button>`:''}</div></article>`).join('')||'<p class="hand empty">Nothing matches yet — tick a few more things ♡</p>';
    hydrate(out);
    $$('[data-shop]',out).forEach(b=>b.onclick=()=>{const r=getR(b.dataset.shop);let c=0;(r.ing||[]).forEach(i=>{if(i[3]||!i[2]||haveIng(coreName(i[2]),pantry()))return;S.list.push({t:ingLine(i),from:r.name,got:false});c++});save();toast(`${c} things added to your shopping list`,'🛒')})};
  $('#fq').oninput=e=>{fq=e.target.value;drawMags()};
  $('#fq').onkeydown=e=>{if(e.key==='Enter')$('#fAdd').click()};
  $('#fAdd').onclick=()=>{const n=sing($('#fq').value.toLowerCase().trim());if(!n)return;if(!S.pantry.includes(n))S.pantry.push(n);save();fq='';$('#fq').value='';drawMags();drawCan()};
  $('#fStap').onchange=e=>{S.settings.staples=e.target.checked;save();drawCan()};
  $('#fClr').onclick=async()=>{if(!S.pantry.length)return;if(!await ask('Take everything out of the fridge?',{ok:'Empty it',ic:'🧺'}))return;S.pantry=[];save();drawMags();drawCan()};
  drawMags();drawCan()}

/* =========================================================
   COOKING DIARY — a little log every time you cook
   ========================================================= */
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const fmtDay=s=>{const d=new Date(s+'T12:00');return isNaN(d)?s:d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})};
function diaryHTML(r){const L=S.diary[r.id]||[];if(!L.length)return'';
  return`<div class="diary"><h3>📔 Cooking diary</h3><ul>${L.map((e,i)=>[e,i]).reverse().map(([e,i])=>`<li><span class="dd">${fmtDay(e.d)}</span><span class="ds" aria-label="${e.s||0} of 5 stars">${e.s?'★'.repeat(e.s)+'<i>'+'★'.repeat(5-e.s)+'</i>':''}</span>${e.n?`<p>${esc(e.n)}</p>`:''}<button class="dedit" data-de="${i}" title="Edit this entry" aria-label="Edit this diary entry">✎</button></li>`).join('')}</ul></div>`}
function bindDiary(el,r){$$('[data-de]',el).forEach(b=>b.onclick=()=>diaryModal(r,+b.dataset.de))}
function refreshDiary(r){const book=$('#book');if(!book||!cur||cur.id!==r.id)return;const old=$('.diary',book),h=diaryHTML(r);
  if(old)old.outerHTML=h;else if(h)$('.page.right .enjoy',book)?.insertAdjacentHTML('beforebegin',h);bindDiary(book,r)}
function diaryModal(r,i,fresh){const L=S.diary[r.id]||[],e=L[i];if(!e)return;let st=e.s||0;
  const m=modal(`<h2 class="script">${fresh?'How did it go?':'Diary entry'}</h2><p class="hint">${esc(r.name)}${fresh?' — jot it down for next time':''}</p>
    <div class="stars" id="dStars" role="group" aria-label="Rating">${[1,2,3,4,5].map(n=>`<button type="button" data-s="${n}" aria-label="${n} star${n>1?'s':''}">★</button>`).join('')}</div>
    <label class="fl">Date<input type="date" id="dDate" value="${e.d}"></label>
    <label class="fl">Note to future me<textarea id="dNote" rows="3" placeholder="less chilli next time · the kids loved it…">${esc(e.n||'')}</textarea></label>
    <div class="row">${fresh?'':'<button class="btn danger" id="dDel">🗑 Remove</button>'}<button class="btn" id="dSkip">${fresh?'skip':'cancel'}</button><button class="btn primary" id="dSave">📔 save to my diary</button></div>`,'diarycard');
  const paint=()=>$$('#dStars button',m).forEach(b=>b.classList.toggle('on',+b.dataset.s<=st));paint();
  $$('#dStars button',m).forEach(b=>b.onclick=()=>{st=+b.dataset.s===st?0:+b.dataset.s;paint()});
  $('#dSkip',m).onclick=closeModal;
  $('#dSave',m).onclick=()=>{e.s=st;e.d=$('#dDate',m).value||e.d;e.n=$('#dNote',m).value.trim();save();closeModal();refreshDiary(r);toast('Saved in your cooking diary','📔')};
  $('#dDel',m)&&($('#dDel',m).onclick=async()=>{if(!await ask('Remove this diary entry?',{ok:'Remove',danger:true,ic:'📔'}))return;L.splice(i,1);save();closeModal();refreshDiary(r)})}

/* =========================================================
   SHARE — a recipe card picture in the page's own style
   ========================================================= */
async function shareCard(r){const m=modal(`<h2 class="script">📤 Share this recipe</h2><p class="hint">A recipe card in this page’s paper, colours, lettering and drawing style.</p>
    <div class="sharepv" id="shPv"><p class="hand">drawing your card…</p></div>
    <div class="row"><button class="btn primary" id="shPng" disabled>⬇ Save picture</button>${navigator.canShare?'<button class="btn" id="shShare" disabled>📤 Share…</button>':''}<button class="btn" id="shPdf">📄 Save as PDF</button></div>
    <p class="hint">For a PDF, pick <b>Save as PDF</b> as the printer — it will be named “<span id="shName"></span>.pdf”.</p>`,'sharecard');
  $('#shPdf',m).onclick=()=>{closeModal();printBook()};$('#shName',m)&&($('#shName',m).textContent=pdfName(r));
  let blob;try{blob=await cardBlob(r)}catch(e){$('#shPv',m).innerHTML='<p class="hand">Sorry — this browser couldn’t draw the card. “Save as PDF” still works.</p>';return}
  if(!document.body.contains(m))return;const u=URL.createObjectURL(blob),fname=`${(r.name.replace(/[\/:*?"<>|]+/g,'').trim()||'Recipe')} – recipe card.png`;
  $('#shPv',m).innerHTML=`<img src="${u}" alt="Recipe card for ${esc(r.name)}">`;
  $('#shPng',m).disabled=false;$('#shPng',m).onclick=()=>{const a=document.createElement('a');a.href=u;a.download=fname;document.body.appendChild(a);a.click();a.remove();toast('Recipe card saved','⬇')};
  const sh=$('#shShare',m);if(sh){const f=new File([blob],fname,{type:'image/png'});if(navigator.canShare({files:[f]})){sh.disabled=false;sh.onclick=()=>navigator.share({files:[f],title:r.name,text:`${r.name} — from my recipe journal ♡`}).catch(()=>{})}else sh.remove()}}
function wrapText(g,t,w){const out=[];String(t).split('\n').forEach(par=>{let line='';par.split(/\s+/).forEach(word=>{const tryL=line?line+' '+word:word;if(g.measureText(tryL).width>w&&line){out.push(line);line=word}else line=tryL});out.push(line)});return out}
async function cardBlob(r){const{style:st}=lookOf(r),[a1,a2]=ACCENTS[st.accent]||ACCENTS.sage,W=1200,H=1680,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const hand=`"${S.settings.hand}", cursive`,tf=`"${st.font}", cursive`,ink='#4a3a2e',ink2='#7a6656';
  try{await Promise.all([`32px ${hand}`,`700 32px ${hand}`,`80px ${tf}`].map(f=>document.fonts.load(f)))}catch(e){}
  const pg=$('#book .page.left'),bgc=pg&&getComputedStyle(pg).backgroundColor;g.fillStyle=bgc&&!/rgba\(0, 0, 0, 0\)|transparent/.test(bgc)?bgc:'#fbf6ec';g.fillRect(0,0,W,H);
  if(/ruled|index|music/.test(st.paper)){g.strokeStyle='rgba(120,150,190,.22)';g.lineWidth=2;for(let y=150;y<H-40;y+=44){g.beginPath();g.moveTo(40,y);g.lineTo(W-40,y);g.stroke()}}
  if(/grid|checked|dotted/.test(st.paper)){g.fillStyle='rgba(120,150,190,.25)';for(let y=40;y<H;y+=36)for(let x=40;x<W;x+=36){g.beginPath();g.arc(x,y,1.6,0,7);g.fill()}}
  const grad=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.75);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(120,85,45,.14)');g.fillStyle=grad;g.fillRect(0,0,W,H);
  g.setLineDash([10,8]);g.strokeStyle=a1;g.globalAlpha=.55;g.lineWidth=3;g.strokeRect(28,28,W-56,H-56);g.setLineDash([]);g.globalAlpha=1;
  /* washi tape */
  g.save();g.translate(W/2,34);g.rotate(-.04);g.globalAlpha=.85;g.fillStyle=a2;g.fillRect(-120,-22,240,44);g.fillStyle='rgba(255,255,255,.8)';for(let x=-110;x<120;x+=18)for(let y=-12;y<20;y+=18){g.beginPath();g.arc(x,y,3.5,0,7);g.fill()}g.restore();
  /* the drawing or photo, top right */
  const hero=$('#book .hero');let pic=null,isPhoto=false;
  if(hero){const im=$('img',hero),sv=$('svg',hero);
    if(im&&im.src){try{pic=await loadImage(im.src);isPhoto=true}catch(e){}}
    else if(sv){const cl=sv.cloneNode(true);cl.setAttribute('xmlns','http://www.w3.org/2000/svg');cl.setAttribute('width','720');cl.setAttribute('height','612');cl.setAttribute('color',getComputedStyle(sv).color);
      const defs=$('#artDefs');if(defs)cl.insertAdjacentHTML('afterbegin','<defs>'+defs.innerHTML+'</defs>');
      try{pic=await loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(cl)))}catch(e){}}}
  if(pic){if(isPhoto){g.save();g.translate(940,250);g.rotate(.05);g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=18;g.shadowOffsetY=6;g.fillStyle='#fffdf8';g.fillRect(-190,-170,380,400);g.shadowColor='transparent';
      const s=Math.max(350/pic.width,330/pic.height),sw=350/s,sh=330/s;g.drawImage(pic,(pic.width-sw)/2,(pic.height-sh)/2,sw,sh,-175,-155,350,330);g.restore()}
    else g.drawImage(pic,760,70,400,340)}
  /* title block */
  g.fillStyle=ink;let ts=84,tl;do{g.font=`${ts}px ${tf}`;tl=wrapText(g,r.name,640);ts-=4}while(tl.length>2&&ts>48);
  let y=140;tl.forEach(l=>{g.fillText(l,70,y);y+=ts*1.1});
  g.strokeStyle=a1;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(74,y-ts*.45);g.bezierCurveTo(200,y-ts*.75,360,y-ts*.2,560,y-ts*.5);g.stroke();y+=10;
  if(r.tagline){g.font=`36px ${hand}`;g.fillStyle=ink2;wrapText(g,r.tagline,640).slice(0,2).forEach(l=>{g.fillText(l,72,y);y+=42})}
  g.font=`30px ${hand}`;g.fillStyle=ink2;const meta=[r.time?'⏱ '+fmtTime(r.time):'',r.serves?'serves '+r.serves:'',r.diff?r.diff.toLowerCase():'',r.cuisine||''].filter(Boolean).join('  ·  ');if(meta){g.fillText(meta,72,y+8);y+=48}
  const top=Math.max(y+20,440);
  /* two columns, shrinking the writing until it all fits */
  const ings=(r.ing||[]),steps=r.steps||[],k=servings/(r.serves||1)*(cur&&cur.id===r.id?panK:1);
  const layout=(sc,draw)=>{let yi=top+60*sc,ys=top+60*sc;const fs=30*sc,lh=fs*1.32,lx=70,lw=390,sx=510,sw=620;
    if(draw){g.font=`${Math.round(52*sc)}px ${tf}`;g.fillStyle=a1;g.fillText('Ingredients',lx,top+40*sc);g.fillText('Method',sx,top+40*sc)}
    ings.forEach(i=>{if(i[3]){g.font=`700 ${fs}px ${hand}`;if(draw){g.fillStyle=ink;g.fillText(i[2],lx,yi+fs)}yi+=lh*1.15;return}
      const[q,u]=convQ(i[0]!=null?i[0]*k:null,i[1],i[2]),qt=[q!=null?fmtQ(q):'',u].filter(Boolean).join(' ');g.font=`${fs}px ${hand}`;
      wrapText(g,(qt?qt+' ':'')+i[2],lw-34*sc).forEach((l,j)=>{if(draw){if(!j){g.fillStyle=a1;g.fillText('♥',lx,yi+fs)}g.fillStyle=ink;g.fillText(l,lx+34*sc,yi+fs)}yi+=lh})});
    steps.forEach((s,n)=>{g.font=`${fs}px ${hand}`;const L=wrapText(g,s.t,sw-58*sc);
      if(draw){g.fillStyle=a1;g.beginPath();g.arc(sx+19*sc,ys+fs*.62,19*sc,0,7);g.fill();g.fillStyle='#fff';g.font=`700 ${Math.round(24*sc)}px ${hand}`;g.textAlign='center';g.fillText(n+1,sx+19*sc,ys+fs*.62+8*sc);g.textAlign='left';g.font=`${fs}px ${hand}`;g.fillStyle=ink}
      L.forEach(l=>{if(draw)g.fillText(l,sx+58*sc,ys+fs);ys+=lh});
      if(s.w&&S.settings.tips){g.font=`italic ${Math.round(22*sc)}px Georgia, serif`;wrapText(g,'♡ '+s.w,sw-58*sc).forEach(l=>{if(draw){g.fillStyle=ink2;g.fillText(l,sx+58*sc,ys+22*sc)}ys+=27*sc})}
      ys+=12*sc});
    return Math.max(yi,ys)};
  let sc=1;while(sc>.5&&layout(sc,false)>H-110)sc-=.04;layout(sc,true);
  g.strokeStyle=a2;g.lineWidth=3;g.beginPath();g.moveTo(480,top+10);g.lineTo(480,H-120);g.stroke();
  g.font=`30px ${hand}`;g.fillStyle=ink2;g.textAlign='center';g.fillText(`♡ from ${S.settings.title} ♡`,W/2,H-58);g.textAlign='left';
  return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('no image')),'image/png'))}

/* =========================================================
   HANDS-FREE COOKING — screen stays on, big text, read aloud
   ========================================================= */
let wakeL=null;
async function wakeOn(){try{wakeL=await navigator.wakeLock?.request('screen');if(wakeL&&$('#cAwake')){$('#cAwake').hidden=false;wakeL.addEventListener('release',()=>{wakeL=null})}}catch(e){}}
function wakeOff(){try{wakeL&&wakeL.release()}catch(e){}wakeL=null}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&$('#cook')&&!wakeL)wakeOn()});
function cookSize(d){const v=Math.min(1.8,Math.max(.7,(S.settings.cookSize||1)+d));S.settings.cookSize=+v.toFixed(2);save();$('#cook')?.style.setProperty('--cz',v)}
function sayStep(){try{const s=(cookR.steps||[])[cstep];if(!s||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(`Step ${cstep+1}. ${s.t}`);u.rate=.95;speechSynthesis.speak(u)}catch(e){}}

/* =========================================================
   MEASUREMENTS & PAN SIZE
   ========================================================= */
const r5=x=>x>=20?Math.round(x/5)*5:Math.round(x*10)/10,q4=x=>Math.max(.125,Math.round(x*4)/4);
function convQ(q,u,name){const sys=S.settings.units||'';if(q==null||!sys||!u)return[q,u];const n=(name||'').toLowerCase(),d=DENS.find(x=>n.includes(x[0]));
  if(sys==='metric'){if(u==='cup')return d?[r5(q*d[1]),'g']:[r5(q*240),'ml'];if(u==='oz')return[r5(q*28.35),'g'];if(u==='lb')return q*453.6>=1000?[+(q*.4536).toFixed(2),'kg']:[r5(q*453.6),'g'];if(u==='floz')return[r5(q*29.57),'ml'];return[q,u]}
  if(u==='g'||u==='kg'){const g0=u==='kg'?q*1000:q;if(d)return[q4(g0/d[1]),'cup'];return g0>=454?[Math.round(g0/453.6*4)/4,'lb']:[q4(g0/28.35),'oz']}
  if(u==='ml'||u==='l'){const ml=u==='l'?q*1000:q;if(ml<15)return[q4(ml/5),'tsp'];if(ml<60)return[q4(ml/15),'tbsp'];return[q4(ml/240),'cup']}
  return[q,u]}
function bindUnits(el,r){const sel=$('#uSys',el);if(sel)sel.onchange=()=>{S.settings.units=sel.value;save();drawRecipe(el);hydrate(el);toast(sel.value?`Showing ${sel.options[sel.selectedIndex].text}`:'Showing the recipe as written','⚖️')};
  const pb=$('#panBtn',el);if(!pb)return;pb.onclick=()=>{const m=modal(`<h2 class="script">📏 A different pan?</h2><p class="hint">Tell me the pan the recipe uses and the one you have — every ingredient is scaled to fill it.</p>
    <div class="panrow"><label class="fl">Shape<select id="pShape"><option value="round">round</option><option value="rect">square / rectangle</option></select></label></div>
    <div class="panrow"><b class="hand">recipe’s pan</b><label class="fl"><span class="pl">diameter</span> cm<input type="number" id="pA1" value="20" min="5" step="1"></label><label class="fl pr" hidden>× cm<input type="number" id="pA2" value="20" min="5" step="1"></label></div>
    <div class="panrow"><b class="hand">my pan</b><label class="fl"><span class="pl">diameter</span> cm<input type="number" id="pB1" value="23" min="5" step="1"></label><label class="fl pr" hidden>× cm<input type="number" id="pB2" value="23" min="5" step="1"></label></div>
    <p class="big hand" id="pRes"></p><div class="row"><button class="btn" id="pReset">use the recipe’s own pan</button><button class="btn primary" id="pOk">scale it</button></div>`,'pancard');
    const v=id=>Math.max(1,parseFloat($('#'+id,m).value)||1),rect=()=>$('#pShape',m).value==='rect';
    const f=()=>rect()?(v('pB1')*v('pB2'))/(v('pA1')*v('pA2')):(v('pB1')/v('pA1'))**2;
    const show=()=>{$$('.pr',m).forEach(x=>x.hidden=!rect());$$('.pl',m).forEach(x=>x.textContent=rect()?'side':'diameter');const k=f();$('#pRes',m).textContent=`× ${k.toFixed(2)} — ${k>1.05?'about '+Math.round((k-1)*100)+'% more of everything':k<.95?'about '+Math.round((1-k)*100)+'% less of everything':'about the same'}`};
    $$('input,select',m).forEach(x=>x.oninput=show);show();
    $('#pReset',m).onclick=()=>{panK=1;panNote='';closeModal();drawRecipe(el);hydrate(el)};
    $('#pOk',m).onclick=()=>{panK=f();panNote=`${rect()?v('pB1')+'×'+v('pB2'):v('pB1')} cm pan ×${panK.toFixed(2)}`;closeModal();drawRecipe(el);hydrate(el);toast('Scaled for your pan','📏')}}}

/* ---------- start ---------- */
applySettings();renderHeader();if(typeof cloudBoot==='function')cloudBoot();route();

/* the header: every handwriting has its own width, so measure, and tighten one step at a time until the tabs fit whole */
function fitHeader(){const t=$('.top');if(!t)return;t.classList.remove('fit1','fit2','fit3','fit4');if(innerWidth<821)return;
  const tight=()=>$$('#tabs .tab').some(x=>x.scrollWidth>x.clientWidth+1)||t.scrollWidth>t.clientWidth+1;
  for(let i=1;i<=4&&tight();i++)t.classList.add('fit'+i)}
addEventListener('resize',fitHeader);new MutationObserver(fitHeader).observe(document.documentElement,{attributes:true,attributeFilter:['style','class']});
new MutationObserver(fitHeader).observe($('.top'),{childList:true,subtree:true,characterData:true});
if(document.fonts){document.fonts.ready.then(fitHeader);document.fonts.addEventListener?.('loadingdone',fitHeader)}fitHeader();
Updates.start();
