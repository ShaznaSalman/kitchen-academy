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
