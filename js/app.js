/* =========================================================
   Kitchen Academy — recipe journal
   ========================================================= */
const TABS=[['','Recipes'],['plan','Meal planner'],['learn','Cooking school'],['tools','Kitchen tools'],['list','Shopping list'],['me','My kitchen']];
const TAPE_CYCLE=['gingham','floral','dots','stripes','kraft','hearts','checker','confetti','lace','mintstripe'];

/* ---------- little helpers ---------- */
function toast(msg,icon='♡'){const t=document.createElement('div');t.className='toast';t.innerHTML=`<span>${icon}</span>${esc(msg)}`;document.body.appendChild(t);setTimeout(()=>t.classList.add('out'),2400);setTimeout(()=>t.remove(),2900)}
function petals(n=60){const k=['♥','✿','❀','♡','✦'],c=['#e39aa0','#9bb08a','#f2c46b','#d08b8e','#c7a7d8'];for(let i=0;i<n;i++){const d=document.createElement('i');d.className='petal';d.textContent=k[i%k.length];
  d.style.cssText=`left:${Math.random()*100}vw;color:${c[i%c.length]};font-size:${12+Math.random()*16}px;animation-duration:${2.4+Math.random()*2.2}s;animation-delay:${Math.random()*.6}s;--dx:${(Math.random()-.5)*140}px`;document.body.appendChild(d);setTimeout(()=>d.remove(),5600)}}
