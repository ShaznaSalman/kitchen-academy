/* =========================================================
   Hand-drawn watercolour illustrations (inline SVG)
   Each piece is a list of shapes: filled "washes" get a
   watercolour filter, and a wobbly ink outline is drawn on top.
   ========================================================= */
const INK='#5b4636';
const C=(cx,cy,r,f,o)=>({t:'circle',a:`cx="${cx}" cy="${cy}" r="${r}"`,f,o});
const E=(cx,cy,rx,ry,f,o,tr)=>({t:'ellipse',a:`cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${tr?` transform="${tr}"`:''}`,f,o});
const P=(d,f,o,tr)=>({t:'path',a:`d="${d}"${tr?` transform="${tr}"`:''}`,f,o});
const L=(d,s,w=2.5)=>({t:'path',a:`d="${d}"`,s,w});
const R=(x,y,w,h,rx,f,tr,o)=>({t:'rect',a:`x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"${tr?` transform="${tr}"`:''}`,f,o});
const TL=(len,...a)=>{const t=T(...a);t.a+=` textLength="${len}" lengthAdjust="spacingAndGlyphs"`;return t};
const T=(x,y,txt,size,fill,tr,font='Caveat')=>({txt,a:`x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-family="${font},cursive" font-weight="700"${tr?` transform="${tr}"`:''}`,fill});
const leaf=(x,y,ang,len,col)=>P(`M0 0 q${len*.45} ${-len*.42} ${len} 0 q${-len*.55} ${len*.42} ${-len} 0z`,col,1,`translate(${x} ${y}) rotate(${ang})`);
const shadow=(cx,cy,rx,ry)=>({...E(cx,cy,rx,ry,'rgba(140,110,80,.2)',0),h:1});
const steam=(x,y)=>L(`M${x} ${y} q-7 -9 0 -18 q7 -9 0 -18`,'#cdbfac',2.2);
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const flower=(cx,cy,r,col)=>[...[0,72,144,216,288].map(a=>C(cx+Math.cos(a*Math.PI/180)*r*.8,cy+Math.sin(a*Math.PI/180)*r*.8,r*.62,col)),C(cx,cy,r*.38,'#f2c46b')];
const plate=(cx,cy,rx,ry)=>[shadow(cx,cy+6,rx+4,ry+3),E(cx,cy,rx,ry,'#efe7d9'),E(cx,cy-2,rx*.74,ry*.66,'#faf6ee')];
const bowl=(cx,cy,rx,depth,body,band)=>[shadow(cx,cy+depth+4,rx,10),P(`M${cx-rx} ${cy} Q${cx-rx+6} ${cy+depth} ${cx} ${cy+depth} Q${cx+rx-6} ${cy+depth} ${cx+rx} ${cy}Z`,body),
  ...(band?[L(`M${cx-rx+8} ${cy+depth*.36} Q${cx} ${cy+depth*.95} ${cx+rx-8} ${cy+depth*.36}`,band,3.2)]:[]),E(cx,cy,rx,rx*.25,'#e9e0d0')];
const sprinkle=(seed,n,x0,y0,w,h,fn)=>{const r=seeded(seed);return Array.from({length:n},()=>fn(x0+r()*w,y0+r()*h,r()))};
/* points & angles along a quadratic curve, for sprigs and stems */
const bez=([x0,y0],[x1,y1],[x2,y2],t)=>[(1-t)**2*x0+2*(1-t)*t*x1+t*t*x2,(1-t)**2*y0+2*(1-t)*t*y1+t*t*y2];
const bang=([x0,y0],[x1,y1],[x2,y2],t)=>Math.atan2(2*(1-t)*(y1-y0)+2*t*(y2-y1),2*(1-t)*(x1-x0)+2*t*(x2-x1))*180/Math.PI;
const along=(a,b,c,n,fn,t0=.1,t1=.96)=>Array.from({length:n},(_,i)=>{const t=t0+(t1-t0)*i/Math.max(1,n-1),[x,y]=bez(a,b,c,t);return fn(+x.toFixed(1),+y.toFixed(1),bang(a,b,c,t),t,i)}).flat();
const stem=(a,b,c,col='#6f8a5a',w=2)=>L(`M${a} Q${b} ${c}`,col,w);
const needle=(x,y,ang,len,col,wd=.16)=>{const r=ang*Math.PI/180,cx=(x+Math.cos(r)*len/2).toFixed(1),cy=(y+Math.sin(r)*len/2).toFixed(1);return E(cx,cy,+(len/2).toFixed(1),+(len*wd).toFixed(1),col,1,`rotate(${ang.toFixed(1)} ${cx} ${cy})`)};
const vleaf=(x,y,ang,len,col,vein='rgba(70,100,50,.55)')=>{const r=ang*Math.PI/180;return[leaf(x,y,ang,len,col),L(`M${x} ${y} l${(Math.cos(r)*len*.8).toFixed(1)} ${(Math.sin(r)*len*.8).toFixed(1)}`,vein,1.1)]};
const petalRing=(cx,cy,n,len,wd,col,c2='#f2c46b',cr)=>[...Array.from({length:n},(_,i)=>needle(cx,cy,i*360/n+7,len,col,wd)),C(cx,cy,cr||len*.32,c2)];
/* doodles: pen strokes in the sticker's own colour */
const D=(d,w=3,f,fo)=>({t:'path',a:`d="${d}"`,dl:1,w,f,fo});
const heartD=(x,y,s)=>`M${x} ${y+s*.9} C${x-s*1.3} ${y+s*.1} ${x-s*1.1} ${y-s*.8} ${x-s*.45} ${y-s*.75} C${x-s*.15} ${y-s*.72} ${x} ${y-s*.4} ${x} ${y-s*.25} C${x} ${y-s*.4} ${x+s*.15} ${y-s*.72} ${x+s*.45} ${y-s*.75} C${x+s*1.1} ${y-s*.8} ${x+s*1.3} ${y+s*.1} ${x} ${y+s*.9}`;
const starD=(cx,cy,R,r,n=5,rot=-90)=>'M'+Array.from({length:n*2},(_,i)=>{const a=(rot+i*180/n)*Math.PI/180,q=i%2?r:R;return`${(cx+Math.cos(a)*q).toFixed(1)} ${(cy+Math.sin(a)*q).toFixed(1)}`}).join(' L')+'Z';
const sparkD=(cx,cy,R)=>`M${cx} ${cy-R} Q${cx+R*.14} ${cy-R*.14} ${cx+R} ${cy} Q${cx+R*.14} ${cy+R*.14} ${cx} ${cy+R} Q${cx-R*.14} ${cy+R*.14} ${cx-R} ${cy} Q${cx-R*.14} ${cy-R*.14} ${cx} ${cy-R}Z`;
const pt=(x,y,a,d)=>[+(x+Math.cos(a*Math.PI/180)*d).toFixed(1),+(y+Math.sin(a*Math.PI/180)*d).toFixed(1)];
const tleaf=(x,y,ang,col,sz)=>{const[cx,cy]=pt(x,y,ang,5);return E(cx,cy,+(4.2*sz).toFixed(1),+(2.6*sz).toFixed(1),col,1,`rotate(${ang.toFixed(0)} ${cx} ${cy})`)};
const f1=v=>+(+v).toFixed(1);
const grains=(seed,n,x,y,w,h,cols,l=3)=>sprinkle(seed,n,x,y,w,h,(a,b,q)=>E(f1(a),f1(b),l,f1(l*.42),cols[Math.floor(q*cols.length)%cols.length],0,`rotate(${Math.round(q*360)} ${f1(a)} ${f1(b)})`));
const dots=(seed,n,x,y,w,h,r,col)=>sprinkle(seed,n,x,y,w,h,(a,b)=>C(f1(a),f1(b),r,col,0));
const eggHalf=(x,y,s=1)=>[E(x,y,f1(14*s),f1(10*s),'#fffaf0'),C(f1(x+s),y,f1(6*s),'#f2a93a',0)];
const chiliP=(x,y,rot,col='#d9473f',s=1)=>P('M0 0 C4 8 14 18 30 20 C18 12 10 4 6 -4Z',col,1,`translate(${x} ${y}) rotate(${rot}) scale(${s})`);
const limeW=(x,y,r,rot=0)=>[P(`M${x-r} ${y} A${r} ${r} 0 0 0 ${x+r} ${y}Z`,'#8fbf4a',1,`rotate(${rot} ${x} ${y})`),P(`M${x-r*.8} ${y} A${r*.8} ${r*.8} 0 0 0 ${x+r*.8} ${y}Z`,'#d7ec9a',0,`rotate(${rot} ${x} ${y})`)];

/* festive helpers: a spiky holly leaf and a six-armed snowflake */
const hollyLeaf=(x,y,ang,l,col)=>{const q=(a,b)=>`${f1(a*l)} ${f1(b*l)}`,[ex,ey]=pt(x,y,ang,l*.86);
  return[P(`M0 0 Q${q(.1,-.06)} ${q(.2,-.3)} Q${q(.3,-.12)} ${q(.42,-.33)} Q${q(.52,-.14)} ${q(.64,-.3)} Q${q(.74,-.1)} ${q(.84,-.2)} Q${q(.92,-.04)} ${q(1,0)} Q${q(.92,.04)} ${q(.84,.2)} Q${q(.74,.1)} ${q(.64,.3)} Q${q(.52,.14)} ${q(.42,.33)} Q${q(.3,.12)} ${q(.2,.3)} Q${q(.1,.06)} 0 0Z`,col,1,`translate(${x} ${y}) rotate(${ang})`),
    L(`M${x} ${y} L${ex} ${ey}`,'rgba(220,240,210,.55)',1.3)]};
const flakeD=(cx,cy,R)=>Array.from({length:6},(_,i)=>{const a=i*60-90,[x,y]=pt(cx,cy,a,R),br=(t,l)=>{const[bx,by]=pt(cx,cy,a,R*t),[p1,q1]=pt(bx,by,a+45,l),[p2,q2]=pt(bx,by,a-45,l);return`M${p1} ${q1} L${bx} ${by} L${p2} ${q2}`};
  return`M${cx} ${cy} L${x} ${y} ${br(.5,R*.3)} ${br(.76,R*.2)}`}).join(' ');
const flake=(cx,cy,R)=>[L(flakeD(cx,cy,R),'#7fa6c9',f1(Math.max(2.2,R*.11))),L(flakeD(cx,cy,R),'#e4eef7',f1(Math.max(.8,R*.04))),C(cx,cy,f1(R*.15),'#bcd6ea')];

const ART={
 /* ---------- food ---------- */
 pancakes:{face:[100,102,44],n:'Pancakes',food:1,vb:'0 36 200 132',p:()=>{
   /* a short stack on a pink-rimmed plate, golden syrup, a pat of melting butter and berries */
   const out=[E(100,140,94,24,'rgba(140,90,60,.16)',0),E(100,134,92,26,'#f2c3c8',0),E(100,131,80,20,'#fdf3f2',0),L('M8 134 a92 26 0 1 0 184 0 a92 26 0 1 0 -184 0','#b98a86',1.2),L('M20 131 a80 20 0 1 0 160 0 a80 20 0 1 0 -160 0','rgba(185,138,134,.6)',1),L('M30 136 Q100 160 170 136','rgba(255,255,255,.6)',2)];
   [[112,74,0],[99,71,-2],[86,73,2],[73,70,0]].forEach(([y,w,dx])=>{const cx=100+dx,t=14;
     const side=`M${cx-w} ${y} C${cx-w-4} ${y+t*.3} ${cx-w-4} ${y+t*.7} ${cx-w} ${y+t} A${w} 11 0 0 0 ${cx+w} ${y+t} C${cx+w+4} ${y+t*.7} ${cx+w+4} ${y+t*.3} ${cx+w} ${y}`;
     out.push(P(side+'Z','#e3a45c',0),E(cx,y+t*.3,w-1,11,'#f2c47f',0),
       L(`M${cx-w+6} ${y+t*.6} Q${cx-w*.35} ${y+t+7} ${cx+w*.25} ${y+t+4}`,'rgba(255,240,210,.6)',2),
       L(`M${cx-w+3} ${y+t*.9} Q${cx} ${y+t+15} ${cx+w-3} ${y+t*.9}`,'rgba(150,80,30,.4)',2.6),
       E(cx,y,w-1,11,'#f9dfae',0),L(side,'#a7672f',1.2))});
   out.push(L('M31 73 A69 11 0 0 1 169 73','#b97a3e',1.1));const n0=out.length;
   /* golden syrup over the top and down the sides */
   const SY='#ee9f2e',rim=x=>+(73+10.5*Math.sqrt(Math.max(0,1-((x-100)/69)**2))).toFixed(1);
   out.push(P('M40 76 Q42 64 100 63 Q158 64 162 76 Q150 84 100 85 Q50 84 40 76Z',SY));
   [[46,104,4],[62,96,4.2],[86,124,5],[110,104,4.4],[132,118,4.8],[150,96,4],[160,84,3]].forEach(([x,y1,r])=>{const y0=rim(x)-3;
     out.push(P(`M${x-r} ${y0} L${x-r*.8} ${y1} a${r} ${r*1.1} 0 0 0 ${r*1.8} 0 L${x+r} ${y0}Z`,SY,0),L(`M${x-r*.35} ${y0+4} L${x-r*.3} ${y1-2}`,'rgba(255,236,180,.75)',1.3))});
   out.push(E(86,126,9,3,SY,0),E(132,121,7,2.5,SY,0),L('M56 70 Q100 65 144 70','rgba(255,236,180,.7)',1.5));
   /* melting butter */
   out.push(P('M74 72 Q70 62 88 60 Q112 57 128 63 Q136 71 120 76 Q98 81 80 78Z','rgba(252,226,130,.92)',0),E(96,66,10,3,'rgba(255,248,215,.7)',0),
     P('M88 64 L87 52 Q87 48 91 48 L113 46 Q117 46 117 50 L118 62 Q110 67 100 67 Q92 67 88 64Z','#f2cc55'),
     P('M87 52 Q87 48 91 48 L113 46 Q117 46 117 50 Q110 54 100 54 Q92 54 87 52Z','#fff0b4',0),
     L('M90 58 Q90 64 96 65','rgba(255,250,220,.8)',1.6),P('M115 62 Q120 66 119 74 Q117 77 115 74 Q114 68 112 64Z','#f6d55e',0));
   /* berries */
   const drupe=(cx,cy,R,c1,c2,hi)=>{const o=[C(cx,cy,R,c1,0)];for(const[rr,n,ph]of[[0,1,0],[.5,6,.3],[.9,11,0]])for(let i=0;i<n;i++){const a=(i/n*2+ph)*Math.PI,x=+(cx+Math.cos(a)*R*rr).toFixed(1),y=+(cy+Math.sin(a)*R*rr*.92).toFixed(1);
       o.push(C(x,y,+(R*.3).toFixed(1),(i+n)%2?c1:c2,0),C(+(x-R*.09).toFixed(1),+(y-R*.1).toFixed(1),+(R*.08).toFixed(1),hi,0))}return o};
   const rasp=(x,y,r)=>[...drupe(x,y,r,'#d9485e','#ef6f80','rgba(255,225,230,.8)'),P(`M${x-4} ${y-r+1} l4 -4 l4 4 l-4 -1z`,'#5f9a4a',0)];
   const blue=(x,y,r)=>[C(x,y,r,'#3e4f8c',0),C(x+r*.15,y+r*.2,r*.75,'#33406f',0),E(x-r*.35,y-r*.38,r*.32,r*.2,'rgba(205,220,250,.7)',0,`rotate(-30 ${x} ${y})`),
     P(`M${x-2} ${y-r+1.5} l2 1.6 l2 -1.6 l-.8 2.6 l-2.4 0z`,'#20284a',0)];
   out.push(...blue(70,68,6.5),...rasp(132,64,9),...blue(146,74,6),...blue(118,78,5.5),
     ...[leaf(106,48,-60,13,'#5f9a4a'),leaf(106,48,-120,11,'#73ad5c')].map(q=>({...q,o:0})),
     ...blue(36,126,7),...blue(64,146,6.5),...blue(78,150,6.5),...blue(150,146,6.5),...rasp(168,128,9));
   return out.map((q,i)=>i>=n0?{...q,sd:1}:q)}},
 pasta:{n:'Pasta',food:1,p:()=>[...bowl(100,92,72,58,'#f3ede2','#9db3cc'),E(100,92,64,13,'#f7f1e6'),E(100,88,52,14,'#efd28c'),
   L('M58 90 q12 -12 24 0 t24 0 t24 0','#d9b25c',2),L('M64 84 q10 -10 20 0 t20 0 t20 0','#d9b25c',2),L('M70 95 q10 -6 20 0 t20 0 t20 0','#d9b25c',2),
   E(100,80,26,10,'#cf553f'),C(92,78,3,'#b8402f',0),C(108,82,3,'#b8402f',0),
   leaf(104,72,-38,26,'#6f9a5a'),leaf(96,72,-150,22,'#7fa86a'),...sprinkle(3,8,78,82,44,10,(x,y)=>C(x,y,1.6,'#fff7dc',0))]},
 wok:{n:'Stir-fry',food:1,p:()=>[shadow(95,150,80,10),R(150,76,48,9,4,'#9a6a43','rotate(-10 150 80)'),P('M20 82 Q30 146 95 146 Q160 146 170 82Z','#625c56'),E(95,82,75,14,'#4f4a45'),E(95,82,68,11,'#a88b5e'),
   R(60,70,18,7,3,'#ecd0a4','rotate(-15 69 73)'),R(100,72,20,7,3,'#e6c290','rotate(10 110 75)'),R(118,66,16,6,3,'#ecd0a4','rotate(-25 126 69)'),
   R(78,65,16,5,2,'#d9614c','rotate(20 86 67)'),R(126,77,16,5,2,'#e3a33f','rotate(-10 134 79)'),R(70,78,14,5,2,'#d9614c','rotate(-30 77 80)'),
   C(52,72,6,'#5f8f4e'),C(58,67,6,'#6f9a5a'),C(46,68,5,'#5f8f4e'),C(140,68,6,'#6f9a5a'),C(146,73,5,'#5f8f4e'),
   L('M87 64 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0','#7fa86a',1.8),L('M107 66 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0','#7fa86a',1.8),steam(72,52),steam(96,46),steam(120,52)]},
 omelette:{n:'Omelette',food:1,p:()=>[...plate(100,112,86,28),P('M44 110 Q70 62 120 72 Q160 82 158 104 Q120 132 44 110Z','#f2cf62'),L('M56 106 Q96 76 146 100','#dcb043',2.4),
   ...[[80,92],[96,86],[112,88],[126,94],[90,100]].map(([x,y])=>L(`M${x} ${y} l5 -3`,'#5e8f4a',2)),C(150,124,8,'#d9614c'),C(138,130,7,'#e07a5f'),leaf(36,118,-20,18,'#7fa36a'),leaf(36,118,20,16,'#8fb07a')]},
 cookies:{n:'Cookies',food:1,p:()=>[shadow(100,150,86,10),...[[100,74,34,'#d9a968',1],[66,112,36,'#d6a464',2],[134,112,36,'#dcae6f',3]].flatMap(([x,y,r,c,s])=>[C(x,y,r,c),C(x+r*.15,y-r*.15,r*.55,'rgba(255,240,210,.25)',0),...sprinkle(s*7,7,x-r*.65,y-r*.65,r*1.3,r*1.3,(a,b,q)=>C(a,b,2.6+q*2,'#5a3b2a',0))]),
   ...sprinkle(11,6,30,140,140,14,(x,y)=>C(x,y,1.8,'#c99a5e',0))]},
 curry:{n:'Curry',food:1,p:()=>[...bowl(100,92,74,58,'#efe1cc','#c9785a'),E(100,92,66,13,'#df8a3a'),...sprinkle(5,12,56,84,88,14,(x,y)=>C(x,y,4.2,'#f0cb86')),
   leaf(70,90,-20,20,'#557f45'),leaf(118,86,200,20,'#5e8a4e'),leaf(104,96,-60,16,'#557f45'),L('M84 90 q10 -8 20 0 q-8 6 -16 2','#fbf1dc',2.4),steam(78,64),steam(102,58),steam(126,64)]},
 guac:{n:'Guacamole',food:1,p:()=>[shadow(118,150,62,9),P('M60 96 Q66 148 118 148 Q170 148 176 96Z','#a59e95'),E(118,96,58,15,'#8f877e'),E(118,94,52,12,'#9fc15d'),E(118,88,40,12,'#a7c867'),
   ...sprinkle(9,10,90,80,56,14,(x,y)=>C(x,y,1.8,'#6f9840',0)),R(104,82,5,5,1,'#d9614c'),R(126,86,5,5,1,'#d9614c'),R(114,78,4,4,1,'#f3eef5'),
   P('M150 76 l22 -22 l6 30z','#e9c46a'),P('M138 70 l12 -26 l16 22z','#e2b95c'),
   P('M30 150 C10 150 12 112 30 92 C40 80 52 82 58 96 C70 120 58 150 30 150Z','#4f6b2f'),P('M32 144 C18 144 20 114 33 98 C41 89 49 91 53 101 C62 121 52 144 32 144Z','#cfe08f',0),C(37,124,10,'#8b5a35'),
   P('M150 152 a18 18 0 0 1 36 0z','#9cc24a'),P('M153 152 a15 15 0 0 1 30 0z','#d4e98f',0),L('M168 152 l-10 -10 M168 152 l0 -14 M168 152 l10 -10','#b5d36a',1.4)]},
 bread:{n:'Bread',food:1,p:()=>[R(14,118,176,22,10,'#c49a6c'),P('M30 120 C26 70 70 54 100 54 C130 54 174 70 170 120Z','#d79b56'),P('M36 98 C40 68 72 60 100 60 C128 60 160 68 164 98 C140 86 60 86 36 98Z','#c7843f',0),
   L('M62 80 q12 -8 24 2','#f1d29a',3),L('M92 74 q12 -8 24 2','#f1d29a',3),L('M122 78 q12 -8 22 4','#f1d29a',3),...sprinkle(4,14,50,64,100,20,(x,y)=>C(x,y,1.3,'#fff8e8',0)),
   L('M182 118 q-6 -40 2 -80','#b48a4a',2),...[0,1,2,3,4].flatMap(i=>[E(180-i*.4,48+i*13,3.4,7,'#ddb86c',1,`rotate(-25 ${180-i*.4} ${48+i*13})`),E(188-i*.4,52+i*13,3.4,7,'#d6ae60',1,`rotate(25 ${188-i*.4} ${52+i*13})`)])]},
 bananabread:{n:'Banana bread',food:1,p:()=>[R(10,118,180,20,10,'#c49a6c'),P('M24 120 L30 70 Q34 60 46 60 L124 60 Q136 60 138 70 L142 120Z','#a8693a'),P('M32 72 Q84 50 136 72 Q84 64 32 72Z','#8a502c',0),
   P('M122 122 L132 74 Q136 66 146 66 L166 70 Q176 72 173 82 L160 126Z','#e3b77d'),L('M132 74 Q136 66 146 66 L166 70 Q176 72 173 82','#8a502c',4),...sprinkle(6,8,136,80,28,38,(x,y)=>C(x,y,2,'#8a5a36',0)),
   P('M30 152 C64 164 128 162 162 142 C152 137 140 141 128 143 C96 150 68 148 38 138Z','#f2d25a'),L('M162 142 l7 -5','#6b4a2a',3),L('M34 140 l-6 -4','#8a7a3a',3)]},
 cake:{n:'Cake',food:1,p:()=>[E(100,142,72,10,'#e8e3dc'),R(92,142,16,16,3,'#ddd6cc'),E(100,158,30,5,'#e8e3dc'),R(44,84,112,56,8,'#f6e4c6'),L('M46 104 H154','#e7a6a8',5),L('M46 122 H154','#e7a6a8',5),
   P('M42 88 Q42 74 100 74 Q158 74 158 88 L158 92 q-6 10 -12 0 q-6 12 -12 0 q-8 10 -14 0 q-6 12 -14 0 q-6 10 -14 0 q-8 12 -14 0 q-6 10 -14 0 q-6 10 -12 0Z','#fbeef2'),
   C(100,64,9,'#c8434b'),L('M100 56 q4 -14 14 -18','#6b8a4a',2),C(70,74,5,'#d9534f'),C(130,74,5,'#55649a'),C(82,72,4,'#55649a'),C(118,72,4,'#d9534f')]},
 cupcake:{n:'Cupcake',food:1,p:()=>[shadow(100,152,44,7),P('M62 100 L72 150 L128 150 L138 100Z','#e7a6a8'),...[74,88,100,112,126].map(x=>L(`M${x} 104 L${x+(x-100)*.14} 146`,'#d98c95',2)),
   P('M58 102 Q54 82 76 80 Q74 62 100 58 Q126 62 124 80 Q146 82 142 102 Q100 112 58 102Z','#fbe7ef'),L('M70 94 Q100 104 130 94','#efcbd8',2.4),L('M80 76 Q100 86 120 76','#efcbd8',2.4),
   C(100,50,8,'#c8434b'),L('M100 43 q3 -10 10 -13','#6b8a4a',2),...sprinkle(8,10,70,70,60,26,(x,y,q)=>R(x,y,6,2.2,1,['#9db3cc','#f2c46b','#9bb08a','#d68c8f'][Math.floor(q*4)],`rotate(${q*180} ${x} ${y})`,0))]},
 salad:{n:'Salad',food:1,p:()=>[...bowl(100,90,74,58,'#eae4d7','#9bb08a'),E(100,90,66,13,'#dfe8c9'),
   ...sprinkle(12,11,50,70,100,22,(x,y,q)=>leaf(x,y,q*360,22,['#6f9a5a','#8fb46a','#557f45','#a6c77a'][Math.floor(q*4)])),
   C(76,82,6,'#d9534f'),C(122,78,6,'#e0614c'),C(104,88,5.5,'#d9534f'),C(90,74,7,'#cfe3b0'),C(90,74,4,'#eef5dd',0),C(132,88,7,'#cfe3b0'),C(132,88,4,'#eef5dd',0)]},
 soup:{n:'Soup',food:1,p:()=>[...plate(100,128,86,18),...bowl(100,90,64,50,'#d8a184','#f3e5d0'),E(100,90,56,11,'#e7954a'),L('M82 88 q10 -7 20 0 q-8 5 -16 2','#fbe9d4',2.4),
   leaf(112,86,-30,14,'#6f9a5a'),leaf(116,88,40,12,'#7fa86a'),...sprinkle(2,6,70,84,60,8,(x,y)=>C(x,y,1.4,'#6b3f2a',0)),R(150,58,8,62,4,'#d7cfc3','rotate(28 154 89)'),steam(84,60),steam(104,54)]},
 noodles:{n:'Noodles',food:1,p:()=>[...bowl(100,92,72,58,'#f1ebe0','#c9554a'),E(100,92,64,13,'#e8b86a'),
   L('M50 92 q10 -10 20 0 t20 0 t20 0 t20 0 t18 0','#f5dc9a',2.6),L('M56 86 q10 -8 20 0 t20 0 t20 0 t20 0','#f5dc9a',2.6),
   E(122,84,12,9,'#fbf6ea'),C(122,84,5,'#f2a93a'),R(70,80,18,9,3,'#d98c6a','rotate(-10 79 84)'),...sprinkle(14,8,70,78,60,10,(x,y)=>L(`M${x-2} ${y} a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0`,'#7fa86a',1.4)),
   L('M120 26 L176 92','#b48a5a',4),L('M134 22 L182 88','#a87e50',4)]},
 pizza:{n:'Pizza',food:1,p:()=>[shadow(100,150,70,8),P('M100 150 L40 48 Q100 20 160 48Z','#f2c867'),P('M40 48 Q100 20 160 48 L156 56 Q100 30 44 56Z','#d9a35a'),
   P('M100 140 L48 56 Q100 34 152 56Z','#e8873f',0),...[[86,70],[116,66],[100,96],[90,116],[120,94]].map(([x,y])=>C(x,y,8,'#c0453b')),leaf(70,72,-30,14,'#5f8f4e'),leaf(124,112,10,14,'#6f9a5a'),
   ...sprinkle(16,8,70,60,60,60,(x,y)=>C(x,y,2,'#fff3c4',0))]},
 pie:{n:'Pie',food:1,p:()=>{const s=[E(100,118,86,30,'#d9d2c4'),E(100,108,78,25,'#d9a35a'),E(100,106,66,19,'#b8434b')];
   for(let k=-3;k<=3;k++){const x=100+k*17,h=19*Math.sqrt(Math.max(0,1-(k*17/66)**2));s.push(L(`M${x} ${106-h} L${x} ${106+h}`,'#e8bd72',6))}
   for(let k=-1;k<=1;k++){const y=106+k*10,w=66*Math.sqrt(Math.max(0,1-(k*10/19)**2));s.push(L(`M${100-w} ${y} L${100+w} ${y}`,'#e2b46c',6))}return[shadow(100,128,90,10),...s]}},
 tea:{n:'Tea',food:1,p:()=>[E(100,140,72,14,'#efe8dc'),E(100,138,40,7,'#e4dccd',0),L('M148 92 q24 0 20 20 q-4 16 -24 12','#e3d9c8',7),P('M50 80 Q54 136 100 136 Q146 136 150 80Z','#f5efe4'),
   E(100,80,50,11,'#ece3d5'),E(100,81,44,8,'#b7804a'),...[[76,104],[100,112],[124,104]].flatMap(([x,y])=>flower(x,y,4,'#e7a6a8')),C(160,140,12,'#f3d65a'),C(160,140,9,'#fbf0b0',0),steam(86,60),steam(110,56)]},
 croissant:{n:'Croissant',food:1,p:()=>{const o=[shadow(100,138,86,9)];
   /* crescent of rolled pastry: overlapping layers, outer ones first so the fat middle sits on top */
   o.push(P('M58 122 Q30 136 20 124 Q30 112 60 110Z','#cf8538'),P('M142 122 Q170 136 180 124 Q170 112 140 110Z','#cf8538'));
   for(const i of[-2,2,-1,1,0]){const a=i*34,r=a*Math.PI/180,cx=+(100+46*Math.sin(r)).toFixed(1),cy=+(142-46*Math.cos(r)+Math.abs(i)*6).toFixed(1),rx=23-Math.abs(i)*4,ry=32-Math.abs(i)*5;
     o.push(E(cx,cy,rx,ry,['#eab062','#dd9b4b','#d08b3f'][Math.abs(i)],1,`rotate(${a} ${cx} ${cy})`),
       E(+(cx-rx*.2).toFixed(1),+(cy-ry*.3).toFixed(1),rx*.5,ry*.38,'rgba(255,228,175,.55)',0,`rotate(${a} ${cx} ${cy})`),
       {...L(`M${cx-rx*.8} ${cy+ry*.1} Q${cx} ${cy+ry*.45} ${cx+rx*.8} ${cy+ry*.1}`,'rgba(160,90,30,.45)',1.4),a:`d="M${(cx-rx*.8).toFixed(1)} ${(cy+ry*.1).toFixed(1)} Q${cx} ${(cy+ry*.45).toFixed(1)} ${(cx+rx*.8).toFixed(1)} ${(cy+ry*.1).toFixed(1)}" transform="rotate(${a} ${cx} ${cy})"`})}
   o.push(...sprinkle(19,10,64,84,72,30,(x,y)=>C(+x.toFixed(1),+y.toFixed(1),1,'rgba(255,240,210,.7)',0)));return o}},
 dish:{n:'Covered dish',food:1,p:()=>[shadow(100,144,90,10),E(100,134,88,14,'#e9e2d6'),P('M28 132 Q28 54 100 54 Q172 54 172 132Z','#d6dcdc'),P('M48 120 Q50 80 84 66 Q62 88 60 122Z','rgba(255,255,255,.65)',0),C(100,48,8,'#bcc4c4'),...flower(150,140,6,'#e7a6a8')]},

 /* ---------- stickers & doodles ---------- */
 whisk:{n:'Whisk',vb:'0 0 120 120',tr:'rotate(-35 60 60)',p:()=>[R(54,72,12,44,6,'#c99a68'),R(52,66,16,9,2,'#b0a99f'),L('M60 68 C28 40 36 6 60 6 C84 6 92 40 60 68','#9e978e',2.2),L('M60 68 C40 40 46 10 60 8 C74 10 80 40 60 68','#9e978e',2.2),L('M60 68 C54 40 55 10 60 8 C65 10 66 40 60 68','#9e978e',2.2)]},
 spoon:{n:'Wooden spoon',vb:'0 0 120 120',tr:'rotate(35 60 60)',p:()=>[R(55,48,10,68,5,'#c99a68'),E(60,28,17,24,'#d2a674'),E(60,30,10,15,'#c08e5a',0)]},
 rollingpin:{n:'Rolling pin',vb:'0 0 120 120',tr:'rotate(-25 60 60)',p:()=>[R(4,56,18,10,5,'#c99a68'),R(98,56,18,10,5,'#c99a68'),R(18,50,84,22,10,'#dcb582'),L('M26 56 H94','#ecd3a8',2)]},
 flour:{n:'Flour bag',vb:'0 0 120 120',p:()=>[shadow(60,116,44,5),P('M24 40 Q20 30 30 26 L90 26 Q100 30 96 40 L102 104 Q104 114 92 114 L28 114 Q16 114 18 104Z','#efe5d0'),P('M30 26 L40 12 L52 22 L60 10 L70 22 L80 12 L90 26Z','#e5d8bd'),
   L('M28 36 Q60 44 92 36','#b9a07a',2.4),T(60,76,'FLOUR',17,'#8a7058',0,'Amatic SC'),L('M60 98 L60 84','#b9a07a',1.4),...[0,1,2].flatMap(i=>[E(56,88+i*4,2,4,'#d6b97c',0,`rotate(-30 56 ${88+i*4})`),E(64,88+i*4,2,4,'#d6b97c',0,`rotate(30 64 ${88+i*4})`)])]},
 milk:{n:'Milk bottle',vb:'0 0 120 120',p:()=>[shadow(60,116,32,4),P('M44 22 L76 22 L76 34 Q90 44 90 60 L90 108 Q90 116 82 116 L38 116 Q30 116 30 108 L30 60 Q30 44 44 34Z','#f6f4ef'),R(42,12,36,11,3,'#b9cfd9'),
   R(34,64,52,26,4,'#e6edf0',0,0),T(60,84,'MILK',17,'#7d8f99',0,'Amatic SC'),L('M38 62 L38 104','#ffffff',3)]},
 eggs:{n:'Eggs',vb:'0 0 120 120',p:()=>[shadow(62,104,48,7),E(44,72,22,28,'#f3e5cf'),E(78,78,22,28,'#ead3b4'),E(38,64,5,8,'rgba(255,255,255,.6)',0)]},
 butter:{n:'Butter',vb:'0 0 120 120',p:()=>[E(60,84,54,16,'#eef0f2'),P('M26 70 L76 60 L96 70 L46 82Z','#fbe7a1'),P('M26 70 L46 82 L46 96 L26 84Z','#f3d77a'),P('M46 82 L96 70 L96 84 L46 96Z','#f0cf6a')]},
 flowers:{n:'Flower sprig',vb:'0 0 120 120',p:()=>[L('M60 116 Q58 80 38 48','#7f9a6b',2),L('M60 116 Q62 76 82 38','#7f9a6b',2),L('M60 116 Q60 90 60 62','#7f9a6b',2),leaf(56,96,-150,18,'#9bb08a'),leaf(62,90,-30,18,'#9bb08a'),leaf(50,74,-160,14,'#8fae7a'),
   ...flower(38,46,9,'#e7a6a8'),...flower(82,36,9,'#dd9aa6'),...flower(60,60,8,'#f0bfc1'),C(28,64,4,'#e7a6a8'),C(92,58,4,'#f0bfc1')]},
 leaves:{n:'Leafy sprig',vb:'0 0 120 120',p:()=>[L('M18 112 Q60 70 104 12','#7f9a6b',2),...[0,1,2,3,4,5].flatMap(i=>{const x=26+i*14,y=102-i*16;return[leaf(x,y,-100-i*4,20,i%2?'#9bb08a':'#8fae7a'),leaf(x,y,-10-i*4,20,i%2?'#8fae7a':'#a6c08f')]})]},
 heart:{n:'Heart',vb:'0 0 120 120',p:()=>[P('M60 104 C20 76 14 46 34 34 C48 26 58 36 60 44 C62 36 72 26 86 34 C106 46 100 76 60 104Z','#e39aa0'),E(42,48,7,4,'rgba(255,255,255,.45)',0,'rotate(-30 42 48)')]},
 strawberry:{n:'Strawberry',vb:'0 0 120 120',p:()=>[P('M60 110 C30 92 22 58 36 46 C46 38 56 44 60 44 C64 44 74 38 84 46 C98 58 90 92 60 110Z','#d9534f'),...sprinkle(21,12,38,52,44,44,(x,y)=>E(x,y,1.4,2.4,'#f6e3a0',0)),
   P('M60 46 L46 32 L58 38 L60 24 L64 38 L76 30 L68 46Z','#6f9a5a')]},
 lemon:{n:'Lemon',vb:'0 0 120 120',p:()=>[E(52,58,36,27,'#f3d65a',1,'rotate(-20 52 58)'),C(84,86,24,'#f6e27e'),C(84,86,20,'#fbf0b0',0),...[0,60,120,180,240,300].map(a=>L(`M84 86 l${Math.cos(a*Math.PI/180)*18} ${Math.sin(a*Math.PI/180)*18}`,'#f2d35a',1.6)),leaf(22,40,-140,20,'#7fa36a')]},
 blueberries:{n:'Blueberries',vb:'0 0 120 120',p:()=>[...[[44,64,14],[70,58,15],[58,82,14],[84,82,13],[34,88,11]].flatMap(([x,y,r])=>[C(x,y,r,'#55649a'),C(x-r*.35,y-r*.35,r*.22,'#aab4d8',0),L(`M${x-3} ${y-r+3} l3 3 l3 -3`,'#2f3a5e',1.2)]),leaf(84,40,-30,22,'#7fa36a')]},
 cherries:{n:'Cherries',vb:'0 0 120 120',p:()=>[L('M40 80 Q48 40 76 20','#6b8a4a',2),L('M80 86 Q74 50 76 20','#6b8a4a',2),leaf(76,20,-20,24,'#7fa36a'),C(40,86,15,'#c8434b'),C(80,92,15,'#b83a43'),C(35,81,4,'rgba(255,255,255,.45)',0),C(75,87,4,'rgba(255,255,255,.45)',0)]},
 tomato:{n:'Tomato',vb:'0 0 120 120',p:()=>[C(60,68,36,'#d9534f'),E(44,54,9,5,'rgba(255,255,255,.45)',0,'rotate(-30 44 54)'),P('M60 36 L46 26 L58 30 L60 18 L64 30 L78 24 L66 36Z','#6f9a5a')]},
 garlic:{n:'Garlic',vb:'0 0 120 120',p:()=>[P('M60 18 C62 30 66 36 76 44 C96 58 96 92 76 104 C66 110 54 110 44 104 C24 92 24 58 44 44 C54 36 58 30 60 18Z','#f4efe6'),L('M60 40 Q50 70 56 104','#d8cfc0',1.6),L('M60 40 Q74 70 66 104','#d8cfc0',1.6),L('M56 104 l-2 8 M64 104 l2 8','#c9bba6',1.4)]},
 chili:{n:'Chilli',vb:'0 0 120 120',p:()=>[P('M30 42 C40 72 70 102 106 104 C82 90 62 60 52 36Z','#d9473f'),L('M41 39 Q40 24 52 18','#6b8a4a',3),E(46,56,3,8,'rgba(255,255,255,.4)',0,'rotate(-30 46 56)')]},
 mushroom:{n:'Mushroom',vb:'0 0 120 120',p:()=>[R(48,60,24,44,10,'#f2e8da'),P('M18 66 Q18 24 60 24 Q102 24 102 66Z','#c98a5e'),C(44,44,6,'#f4e6d4',0),C(70,38,5,'#f4e6d4',0),C(84,54,5,'#f4e6d4',0)]},
 wheat:{n:'Wheat',vb:'0 0 120 120',p:()=>[L('M60 116 Q58 70 50 22','#b48a4a',2),L('M62 116 Q66 74 78 30','#b48a4a',2),...[0,1,2,3].flatMap(i=>[E(48-i*.5,30+i*12,3.5,7,'#ddb86c',1,`rotate(-25 ${48-i*.5} ${30+i*12})`),E(56-i*.5,34+i*12,3.5,7,'#d6ae60',1,`rotate(25 ${56-i*.5} ${34+i*12})`),E(74-i*.5,38+i*12,3.5,7,'#ddb86c',1,`rotate(-15 ${74-i*.5} ${38+i*12})`),E(82,42+i*12,3.5,7,'#d6ae60',1,`rotate(30 82 ${42+i*12})`)])]},
 honey:{n:'Honey jar',vb:'0 0 120 120',p:()=>[P('M30 46 Q26 54 26 66 L26 100 Q26 112 40 112 L80 112 Q94 112 94 100 L94 66 Q94 54 90 46Z','#e8a93c'),P('M22 46 L98 46 L92 30 L28 30Z','#e7a6a8'),L('M40 32 L38 46 M56 30 L56 46 M72 30 L74 46','#f4cfd1',2),R(36,68,48,24,5,'#fbf1dc'),T(60,86,'honey',16,'#a3702a')]},
 teapot:{n:'Teapot',vb:'0 0 120 120',p:()=>[shadow(58,110,44,6),L('M22 60 Q2 76 24 92','#a9c3d0',6),P('M86 72 Q104 66 112 46 L117 48 Q112 74 92 86Z','#bcd3df'),E(56,76,36,30,'#bcd3df'),E(56,47,19,6,'#a9c3d0'),C(56,39,5,'#a9c3d0'),
   ...flower(44,78,5,'#e7a6a8'),...flower(68,70,4,'#f0bfc1'),leaf(52,90,-10,10,'#9bb08a')]},
 star:{n:'Star',vb:'0 0 120 120',p:()=>[P('M60 14 L72 46 L106 48 L80 70 L90 104 L60 84 L30 104 L40 70 L14 48 L48 46Z','#f2d27a')]},

 /* herbs & flowers */
 rosemary:{n:'Rosemary sprig',vb:'0 0 120 120',p:()=>{const a=[30,114],b=[44,62],c=[92,10],a2=[34,112],b2=[22,84],c2=[16,50];return[stem(a,b,c,'#7a6a4a',2.2),stem(a2,b2,c2,'#7a6a4a',1.8),
   ...along(a,b,c,12,(x,y,g,t,i)=>[{...needle(x,y,g-60+(i%3)*6,21-t*9,i%2?'#7fa076':'#94b38a',.14),o:i%2},{...needle(x,y,g+60-(i%2)*6,21-t*9,i%2?'#8aa982':'#6f9468',.14),o:1-i%2}],.08,.98),
   ...along(a2,b2,c2,7,(x,y,g,t,i)=>[{...needle(x,y,g-58,15-t*6,i%2?'#94b38a':'#7fa076',.15),o:i%2},{...needle(x,y,g+58,15-t*6,'#8aa982',.15),o:1-i%2}],.15,.98)]}},
 thyme:{n:'Thyme',vb:'0 0 120 120',p:()=>{const S=[[[60,116],[54,70],[34,22]],[[60,116],[66,64],[90,24]],[[60,116],[60,80],[62,36]]];return[...S.map(([a,b,c])=>stem(a,b,c,'#8a7a5a',1.5)),
   ...S.flatMap(([a,b,c])=>along(a,b,c,6,(x,y,g,t,i)=>[{...tleaf(x,y,g-70,i%2?'#9dbb88':'#8aab76',1-t*.35),o:i%2},{...tleaf(x,y,g+70,'#a8c495',1-t*.35),o:1-i%2}],.3,.98))]}},
 basil:{n:'Basil',vb:'0 0 120 120',p:()=>[L('M60 118 Q58 90 60 56','#6f8a4a',3),...vleaf(60,104,-148,40,'#5f9a4a'),...vleaf(60,102,-32,40,'#6aa552'),...vleaf(60,80,-160,34,'#73ad5c'),...vleaf(60,78,-20,34,'#5f9a4a'),
   ...vleaf(60,58,-122,28,'#82b86a'),...vleaf(60,58,-58,28,'#73ad5c'),...vleaf(60,56,-90,22,'#8fc078')]},
 mint:{n:'Mint',vb:'0 0 120 120',p:()=>[L('M58 118 Q60 80 62 30','#7a9a5a',2.4),...[0,1,2,3].flatMap(i=>{const y=100-i*20,l=30-i*5;return[...vleaf(59+i*.8,y,-160+i*12,l,i%2?'#8cc47e':'#7dba70','rgba(60,110,60,.5)'),...vleaf(60+i*.8,y-3,-20-i*12,l,i%2?'#7dba70':'#93cc85','rgba(60,110,60,.5)')]}),...vleaf(62,32,-92,16,'#a2d494')]},
 lavender:{n:'Lavender',vb:'0 0 120 120',p:()=>{const S=[[[56,118],[50,70],[32,14]],[[58,118],[62,66],[62,8]],[[60,118],[72,72],[92,18]]];return[...S.map(([a,b,c])=>stem(a,b,c,'#7f9a6b',1.6)),
   ...S.flatMap(([a,b,c],k)=>along(c,b,a,9,(x,y,g,t,i)=>[needle(x,y,g+180-35,7,['#9b86c4','#8a74b8','#b3a0d8'][(i+k)%3],.32),needle(x,y,g+180+35,7,['#8a74b8','#b3a0d8','#9b86c4'][(i+k)%3],.32)],0,.4)),leaf(54,96,-130,18,'#9bb08a'),leaf(62,92,-50,18,'#8fae7a')]}},
 olive:{n:'Olive branch',vb:'0 0 120 120',p:()=>{const a=[12,108],b=[54,72],c=[110,24];return[stem(a,b,c,'#8a7a5a',2),...along(a,b,c,8,(x,y,g,t,i)=>needle(x,y,g+(i%2?-48:48),24-t*8,i%2?'#9aab7c':'#86996a',.2),.1,.96),
   E(50,90,6,8,'#5b5f3a',1,'rotate(-30 50 90)'),E(78,64,6,8,'#7d8b45',1,'rotate(-20 78 64)'),E(40,78,5.5,7.5,'#6a6f40',1,'rotate(20 40 78)'),C(48,87,1.6,'rgba(255,255,255,.5)',0),C(76,61,1.6,'rgba(255,255,255,.5)',0)]}},
 bay:{n:'Bay leaves',vb:'0 0 120 120',p:()=>{const a=[24,112],b=[52,60],c=[96,16];return[stem(a,b,c,'#7a6a4a',2.2),...along(a,b,c,6,(x,y,g,t,i)=>vleaf(x,y,g+(i%2?-42:42),34-t*12,i%2?'#5f7f4a':'#6f8f55','rgba(40,70,30,.45)'),.12,.92),...vleaf(96,16,-40,18,'#7f9c62')]}},
 fern:{n:'Fern',vb:'0 0 120 120',p:()=>{const a=[22,116],b=[40,40],c=[104,14];return[stem(a,b,c,'#6f8a4a',1.8),...along(a,b,c,13,(x,y,g,t,i)=>[leaf(x,y,g-68,22*(1-t)+5,i%2?'#7fae6a':'#6f9e5a'),leaf(x,y,g+68,22*(1-t)+5,i%2?'#6f9e5a':'#8fbc78')],.06,.97)]}},
 daisy:{n:'Daisies',vb:'0 0 120 120',p:()=>[L('M46 118 Q48 84 40 52','#7f9a6b',2),L('M64 118 Q70 90 84 70','#7f9a6b',2),leaf(46,100,-150,20,'#9bb08a'),leaf(64,104,-40,18,'#8fae7a'),
   ...petalRing(40,42,13,24,.2,'#fdfcf6','#f2c14e',7),...petalRing(84,66,11,18,.22,'#fdfcf6','#f2c14e',5.5)]},
 tulip:{n:'Tulips',vb:'0 0 120 120',p:()=>[L('M48 118 Q46 80 40 50','#6f9a5a',2.4),L('M66 118 Q72 84 82 58','#6f9a5a',2.4),P('M48 118 Q22 98 22 70 Q40 84 50 110Z','#8fb46a'),P('M66 118 Q100 100 98 72 Q80 84 64 110Z','#7fa86a'),
   P('M28 36 Q30 58 40 58 Q52 58 54 36 Q48 44 46 30 Q41 40 40 30 Q36 42 34 30 Q30 42 28 36Z','#e7838f'),P('M34 32 Q40 52 46 32 Q42 46 40 30Z','#f0a6ae',0),
   P('M70 44 Q72 66 82 66 Q94 66 96 44 Q90 52 88 38 Q83 48 82 38 Q78 50 76 38 Q72 50 70 44Z','#f2c46b'),P('M76 40 Q82 60 88 40 Q84 54 82 38Z','#f7dc94',0)]},
 /* mushrooms & veg */
 mushrooms:{n:'Mushroom cluster',vb:'0 0 120 120',p:()=>[shadow(60,112,52,6),
   P('M72 110 Q70 84 74 64 L90 64 Q94 84 92 110Z','#f4ece0'),P('M66 70 L98 70 Q104 40 82 32 Q58 30 54 60 Q54 70 66 70Z','#c8434b'),E(82,72,15,3.6,'#ebe0cf'),
   C(68,50,4.6,'#fffaf0'),C(82,40,3.6,'#fffaf0'),C(92,54,4,'#fffaf0'),C(77,60,2.6,'#fffaf0'),C(64,40,2.4,'#fffaf0'),
   P('M30 112 Q30 96 34 84 L44 84 Q46 96 46 112Z','#f2e8da'),P('M18 88 Q18 66 38 64 Q58 66 58 88 Q38 94 18 88Z','#b98557'),L('M24 86 Q38 90 52 86','#8d6440',1.2),
   P('M50 112 Q49 102 52 96 L58 96 Q60 102 60 112Z','#f2e8da'),P('M44 98 Q44 84 55 83 Q66 84 66 98 Q55 101 44 98Z','#d3a374'),
   L('M8 112 l4 -10 l2 10 M104 112 l3 -9 l3 9 M98 112 l2 -6','#7fa36a',1.6),leaf(14,110,-120,12,'#8fae7a')]},
 toadstool:{n:'Toadstool',vb:'0 0 120 120',p:()=>[shadow(60,110,40,6),P('M48 110 Q44 84 50 62 L70 62 Q76 84 72 110Z','#f6efe3'),P('M50 76 Q60 84 70 76 L72 82 Q60 90 48 82Z','#ebe0cf'),
   P('M16 62 Q14 20 60 18 Q106 20 104 62 Q60 74 16 62Z','#d24b45'),P('M24 56 Q30 30 52 24 Q34 36 30 58Z','rgba(255,255,255,.28)',0),
   ...[[38,38,6],[60,30,5],[82,38,6.5],[50,52,4.5],[74,54,5],[94,54,3.5],[28,54,3.5]].map(([x,y,r])=>E(x,y,r,r*.8,'#fffaf0')),L('M30 112 l3 -10 l3 10 M84 112 l3 -12 l3 12 M90 112 l2 -6','#7fa36a',1.6)]},
 carrot:{n:'Carrot',vb:'0 0 120 120',p:()=>[P('M34 44 Q46 32 58 42 L100 108 Q98 112 94 110Z','#ee8a3c'),...[0,1,2,3].map(i=>L(`M${46+i*10} ${52+i*14} l6 -3`,'#c96a28',1.4)),
   P('M40 40 Q24 14 30 8 Q38 22 44 36Z','#6f9a5a'),P('M44 38 Q44 10 54 6 Q52 24 48 38Z','#7fae6a'),P('M48 40 Q62 18 72 20 Q60 30 52 42Z','#5f8f4e')]},
 apple:{n:'Apple',vb:'0 0 120 120',p:()=>[shadow(60,110,36,5),P('M60 34 C40 22 16 32 18 62 C20 92 44 110 60 102 C76 110 100 92 102 62 C104 32 80 22 60 34Z','#d6453f'),
   P('M30 50 C34 40 44 38 50 40 C42 44 36 52 34 62Z','rgba(255,255,255,.35)',0),P('M78 52 C92 56 96 76 88 88 C92 72 86 60 78 52Z','rgba(240,170,60,.5)',0),L('M60 36 Q58 22 64 12','#6b4a2a',3),leaf(64,18,-20,26,'#7fa36a')]},
 pear:{n:'Pear',vb:'0 0 120 120',p:()=>[shadow(60,112,32,5),P('M60 18 C50 18 48 32 46 44 C44 58 24 66 26 88 C28 106 44 112 60 112 C76 112 92 106 94 88 C96 66 76 58 74 44 C72 32 70 18 60 18Z','#cfd56a'),
   P('M76 70 C90 78 90 96 78 104 C84 92 84 80 76 70Z','rgba(220,140,70,.45)',0),L('M60 20 Q60 10 66 4','#6b4a2a',2.6),leaf(64,10,10,22,'#7fa36a')]},
 peach:{n:'Peach',vb:'0 0 120 120',p:()=>[shadow(60,110,38,5),C(60,66,40,'#f6b886'),P('M64 30 C84 34 100 54 98 74 C94 94 78 104 62 106 C84 92 90 60 64 30Z','rgba(232,110,100,.55)',0),L('M60 28 Q48 64 60 104','rgba(200,110,80,.6)',1.8),leaf(62,28,-60,24,'#7fa36a'),leaf(62,28,-150,18,'#8fae7a')]},
 orangeslice:{n:'Orange slice',vb:'0 0 120 120',p:()=>[C(60,60,44,'#ef9a3c'),C(60,60,38,'#fbe6b8',0),C(60,60,34,'#f5b34e'),...[0,45,90,135,180,225,270,315].map(a=>L(`M60 60 l${(Math.cos(a*Math.PI/180)*33).toFixed(1)} ${(Math.sin(a*Math.PI/180)*33).toFixed(1)}`,'#fbe6b8',2.6)),C(60,60,5,'#fbe6b8',0),...sprinkle(31,10,32,32,56,56,(x,y)=>E(x.toFixed(1),y.toFixed(1),1.2,2.6,'rgba(255,240,200,.7)',0))]},
 cinnamon:{n:'Cinnamon sticks',vb:'0 0 120 120',p:()=>[R(14,48,92,16,6,'#9a5a34','rotate(-24 60 56)'),R(18,66,92,16,6,'#ad6a3e','rotate(-14 64 74)'),
   L('M30 64 L96 34','#c98a5a',1.4),L('M32 82 L102 64','#c98a5a',1.4),...flower(92,100,6,'#f0bfc1')]},
 staranise:{n:'Star anise',vb:'0 0 120 120',p:()=>[...Array.from({length:8},(_,i)=>needle(60,60,i*45,40,i%2?'#9a5a34':'#87502e',.34)),C(60,60,6,'#6e3a1e'),...Array.from({length:8},(_,i)=>{const[x,y]=pt(60,60,i*45,24);return E(x,y,3.4,2.2,'#e3b37a',0,`rotate(${i*45} ${x} ${y})`)})]},
 pumpkin:{n:'Pumpkin',vb:'0 0 120 120',p:()=>[shadow(60,108,50,6),E(32,74,20,30,'#e5853a'),E(88,74,20,30,'#e5853a'),E(46,74,20,32,'#f0974a'),E(74,74,20,32,'#f0974a'),E(60,74,18,33,'#f4a556'),
   P('M56 44 Q54 32 60 22 L66 24 Q62 34 64 44Z','#6b7a3a'),L('M64 30 q14 -10 20 2 q-6 8 -12 0','#7fa36a',1.6),leaf(66,34,-20,18,'#7fa36a')]},
 avocado:{n:'Avocado',vb:'0 0 120 120',p:()=>[P('M60 10 C40 10 36 36 30 52 C20 78 30 112 60 112 C90 112 100 78 90 52 C84 36 80 10 60 10Z','#4f6b2f'),P('M60 18 C46 18 44 40 38 56 C30 78 38 104 60 104 C82 104 90 78 82 56 C76 40 74 18 60 18Z','#cfe08f',0),
   P('M60 26 C50 26 48 44 44 58 C38 76 44 96 60 96 C76 96 82 76 76 58 C72 44 70 26 60 26Z','#e2ec9f',0),C(60,72,16,'#8b5a35'),C(55,67,4,'rgba(255,255,255,.35)',0)]},
 fig:{n:'Figs',vb:'0 0 120 120',p:()=>[P('M40 22 C34 36 14 48 14 72 C14 92 28 104 42 104 C58 104 70 92 70 72 C70 48 48 36 44 22Z','#7b4a78'),P('M24 60 C26 50 32 46 36 44 C30 52 28 62 28 70Z','rgba(255,255,255,.25)',0),L('M42 22 l-2 -10','#6b5a3a',3),
