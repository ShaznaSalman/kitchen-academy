/* =========================================================
   Kitchen Academy — recipe journal
   ========================================================= */
const TABS=[['','Recipes'],['plan','Meal planner'],['learn','Cooking school'],['tools','Kitchen tools'],['list','Shopping list'],['me','My kitchen']];
const TAPE_CYCLE=['gingham','floral','dots','stripes','kraft','hearts','checker','confetti','lace','mintstripe'];

/* ---------- little helpers ---------- */
function toast(msg,icon='♡'){const t=document.createElement('div');t.className='toast';t.innerHTML=`<span>${icon}</span>${esc(msg)}`;document.body.appendChild(t);setTimeout(()=>t.classList.add('out'),2400);setTimeout(()=>t.remove(),2900)}
function petals(n=60){const k=['♥','✿','❀','♡','✦'],c=['#e39aa0','#9bb08a','#f2c46b','#d08b8e','#c7a7d8'];for(let i=0;i<n;i++){const d=document.createElement('i');d.className='petal';d.textContent=k[i%k.length];
  d.style.cssText=`left:${Math.random()*100}vw;color:${c[i%c.length]};font-size:${12+Math.random()*16}px;animation-duration:${2.4+Math.random()*2.2}s;animation-delay:${Math.random()*.6}s;--dx:${(Math.random()-.5)*140}px`;document.body.appendChild(d);setTimeout(()=>d.remove(),5600)}}
let audioCtx;function chime(){try{audioCtx=audioCtx||new AudioContext();[0,.28,.56].forEach((t,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='triangle';o.frequency.value=[1047,1319,1568][i];g.gain.setValueAtTime(.18,audioCtx.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+t+.6);o.connect(g);g.connect(audioCtx.destination);o.start(audioCtx.currentTime+t);o.stop(audioCtx.currentTime+t+.65)})}catch(e){}}
function modal(html,cls=''){closeModal();const m=document.createElement('div');m.className='modal';m.id='modal';m.innerHTML=`<div class="mcard paper ${cls}"><span class="tape t-gingham" style="left:50%;--tr:-3deg"></span><button class="mx" aria-label="Close">✕</button>${html}</div>`;
  document.body.appendChild(m);m.onclick=e=>{if(e.target===m||e.target.closest('.mx'))closeModal()};return m.querySelector('.mcard')}
function closeModal(){$('#modal')?.remove()}
const tapeOf=i=>TAPE_CYCLE[Math.abs(i)%TAPE_CYCLE.length];
const coverOf=r=>(r.photos||[])[0];
const swash=`<svg class="swash" viewBox="0 0 300 24" aria-hidden="true"><path d="M4 16 C60 4 120 22 180 12 S270 6 296 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M230 18 c10 -8 22 -8 30 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
