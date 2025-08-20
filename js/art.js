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
