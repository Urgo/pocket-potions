'use strict';
/* All artwork is drawn here with canvas paths; there are no image files.
   Room units: one floor tile is an 80x40 diamond. Item sprites have their origin at the tile centre on the floor. */
const OUT = '#3b2114';
const TAU = Math.PI*2;
const shade = (hex,a) => { // a<0 darker, a>0 lighter
  const n=parseInt(hex.slice(1),16), t=a<0?0:255, k=Math.abs(a);
  const f=v=>Math.round(v+(t-v)*k);
  return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;
};
function fs(c,f,s,w){ if(f){c.fillStyle=f;c.fill();} if(s){c.strokeStyle=s;c.lineWidth=w||2.4;c.lineJoin=c.lineCap='round';c.stroke();} }
function E(c,x,y,rx,ry,f,s,w,rot){ c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,TAU);fs(c,f,s,w); }
function RR(c,x,y,w,h,r,f,s,lw){ c.beginPath();c.roundRect(x,y,w,h,r);fs(c,f,s,lw); }
function PG(c,p,f,s,w){ c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();fs(c,f,s,w); }
const pcache={};
function D(c,d,f,s,w){ const p=pcache[d]||(pcache[d]=new Path2D(d)); if(f){c.fillStyle=f;c.fill(p);} if(s){c.strokeStyle=s;c.lineWidth=w||2.4;c.lineJoin=c.lineCap='round';c.stroke(p);} }
function L(c,x1,y1,x2,y2,s,w){ c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);fs(c,0,s||OUT,w); }
const at=(c,x,y,s,r,f)=>{ c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1)c.scale(s,s);f(c);c.restore(); };
const iso=(x,y,z)=>[(x-y)*40,(x+y)*20-z];
/* isometric box; x,y in tile units around the centre, z in pixels */
function box(c,x0,y0,x1,y1,z0,z1,col,o){
  const s=o===0?0:OUT;
  PG(c,[iso(x0,y1,z0),iso(x1,y1,z0),iso(x1,y1,z1),iso(x0,y1,z1)],shade(col,-.12),s,2);
  PG(c,[iso(x1,y1,z0),iso(x1,y0,z0),iso(x1,y0,z1),iso(x1,y1,z1)],shade(col,-.34),s,2);
  PG(c,[iso(x0,y0,z1),iso(x1,y0,z1),iso(x1,y1,z1),iso(x0,y1,z1)],shade(col,.16),s,2);
}
const shadow=(c,rx,ry,y)=>E(c,0,y||0,rx,ry,'rgba(30,12,8,.28)');
function star(c,x,y,r,f,s,w,n=5,k=.48){ c.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,q=i%2?r*k:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();fs(c,f,s,w); }
function heart(c,x,y,r,f,s,w){ c.beginPath();c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.8,y-r*1.2,x,y-r*.4);c.bezierCurveTo(x+r*.8,y-r*1.2,x+r*1.5,y-r*.1,x,y+r*.9);fs(c,f,s,w); }
function skull(c,x,y,s){ at(c,x,y,s,0,()=>{ D(c,'M-13,-4C-14,-20 14,-20 13,-4C13,2 9,3 8,5L7,11L-7,11L-8,5C-9,3 -13,2 -13,-4Z','#f1e6cf',OUT);E(c,-5.5,-4,3.8,4.6,OUT);E(c,5.5,-4,3.8,4.6,OUT);D(c,'M0,1L-2,5L2,5Z',OUT);L(c,-2.5,8,-2.5,11,OUT,1.5);L(c,2.5,8,2.5,11,OUT,1.5); }); }

/* ---------- bottles ---------- */
const BSHAPE=[
 ['M-5,-34L-5,-26C-20,-20 -18,0 0,0C18,0 20,-20 5,-26L5,-34Z',-14],
 ['M-5,-40L-5,-28C-12,-24 -13,-4 -11,0L11,0C13,-4 12,-24 5,-28L5,-40Z',-17],
 ['M-5,-38L-5,-28L-17,-3Q-17,0 -13,0L13,0Q17,0 17,-3L5,-28L5,-38Z',-11],
 ['M-6,-32L-6,-26L-14,-22L-14,-3Q-14,0 -11,0L11,0Q14,0 14,-3L14,-22L6,-26L6,-32Z',-14],
 ['M-4,-42L-4,-25C-22,-22 -20,-2 -12,0L12,0C20,-2 22,-22 4,-25L4,-42Z',-12],
];
function bottle(c,id,t){
  const p=POT[id], sh=BSHAPE[p[8]], col=p[9], d=sh[0], top=+d.match(/^M-?\d+,(-?\d+)/)[1];
  D(c,d,'rgba(225,242,250,.92)');
  const P=pcache[d]; c.save();c.clip(P);
  c.fillStyle=col;c.fillRect(-24,-21,48,24);
  c.fillStyle=shade(col,-.22);c.fillRect(4,-21,24,24);
  E(c,0,-21,20,2.6,shade(col,.4));
  E(c,-5,-7,1.8,1.8,'rgba(255,255,255,.7)');E(c,3,-12,1.3,1.3,'rgba(255,255,255,.7)');E(c,-1,-16,1,1,'rgba(255,255,255,.7)');
  c.restore();
  D(c,d,0,OUT,2.2);
  L(c,-9,-15,-8,-6,'rgba(255,255,255,.75)',2.6);
  RR(c,-5.5,top-7,11,8,2.5,'#b98350',OUT,2);
  if(p[1]) star(c,7,-8,5,'#ffd84a',OUT,1.3);
}

/* ---------- ingredients, about 40px, centred on 0,0 ---------- */
const petals=(c,n,r,rx,ry,f,s,w)=>{for(let i=0;i<n;i++){c.save();c.rotate(i*TAU/n);E(c,0,-r,rx,ry,f,s||OUT,w||1.6);c.restore();}};
const leafy=(c)=>{ D(c,'M0,2Q2,12 0,20',0,'#3f7a2c',3);D(c,'M0,14Q-12,12 -13,4Q-3,4 0,14Z','#5aa63c',OUT,1.6);D(c,'M0,17Q11,16 13,8Q3,7 0,17Z','#4a9032',OUT,1.6); };
const rose=(c,a,b)=>{ E(c,0,0,12,11,a,OUT,1.8);D(c,'M-11,0C-8,9 8,9 11,-1C5,5 -5,5 -11,0Z',b);D(c,'M-7,-4C-3,-9 6,-8 6,-2C5,3 -4,3 -4,-2C-3,-5 2,-5 2,-2',0,b,1.8); };
const ART_ING={
 thorn:c=>{leafy(c);D(c,'M0,8L5,7L0,11M0,17L-5,18L0,20',0,OUT,1.6);at(c,0,-6,1,0,()=>rose(c,'#e2293f','#a3142e'));},
 moon:c=>{leafy(c);at(c,0,-5,1,0,()=>{petals(c,5,7,5,8,'#fff8ea');E(c,0,0,4.5,4.5,'#ffd35a',OUT,1.5);});},
 mandrake:c=>{D(c,'M0,-8Q-12,-18 -7,-20Q0,-16 0,-9Q2,-20 9,-19Q9,-11 0,-8Z','#5aa63c',OUT,1.7);D(c,'M-8,-6C-12,4 -8,8 -13,15C-6,16 -4,12 -2,19C2,18 3,12 5,13C8,16 12,15 13,13C7,8 12,2 8,-6C4,-10 -4,-10 -8,-6Z','#c98d4e',OUT,2);E(c,-3,-1,1.6,2,OUT);E(c,4,-1,1.6,2,OUT);E(c,.5,5,2.4,1.8,OUT);},
 violet:c=>{D(c,'M2,20Q8,4 0,-6',0,'#3f7a2c',3);D(c,'M4,14Q-8,16 -12,8Q0,4 4,14Z','#5aa63c',OUT,1.6);at(c,-3,-6,1,-.4,()=>{petals(c,5,6.5,5,6.5,'#8a5ad8');E(c,0,1,3,3,'#ffd35a');E(c,-3,-3,1.3,1.8,OUT);E(c,3,-3,1.3,1.8,OUT);});},
 flax:c=>{for(const k of[-8,-4,0,4,8])D(c,`M${k*.5},18Q${k*.4},0 ${k*1.4},-18`,0,k%8?'#e8cf82':'#cfae58',3.4);RR(c,-8,2,16,6,3,'#b8503a',OUT,1.7);},
 wolf:c=>{D(c,'M0,20Q-3,0 2,-18',0,'#3f7a2c',3);for(const[x,y]of[[-6,8],[6,3],[-6,-3],[5,-9],[0,-17]])at(c,x,y,1,0,()=>{D(c,'M-5,4C-7,-7 7,-7 5,4Q0,1 -5,4Z','#5a52b8',OUT,1.6);});},
 shroom:c=>{D(c,'M-5,0Q-6,14 -8,18L8,18Q6,14 5,0Z','#f1e6cf',OUT,1.8);D(c,'M-18,2C-18,-22 18,-22 18,2Q0,8 -18,2Z','#8a4ab8',OUT,2);E(c,-9,-6,3,2.4,'#e8c8ff');E(c,8,-8,3.4,2.6,'#e8c8ff');E(c,0,-13,2.5,1.8,'#e8c8ff');E(c,-3,8,1.5,2.4,OUT);E(c,3,8,1.5,2.4,OUT);},
 fairy:c=>{D(c,'M-13,16C-18,2 -8,-4 -6,-8L6,-8C8,-4 18,2 13,16Z','#d7b6f2',OUT,2);D(c,'M-8,-8Q0,-20 8,-8Z','#c49be8',OUT,1.8);L(c,-7,-8,7,-8,'#ffd35a',3);star(c,0,5,6.5,'#fff2a8',OUT,1.3,4,.35);star(c,-14,-12,4,'#fff2a8',0,0,4,.3);star(c,13,-15,5,'#fff2a8',0,0,4,.3);},
 fire:c=>{leafy(c);D(c,'M0,6C-14,2 -12,-8 -7,-13C-7,-8 -4,-8 -3,-10C-3,-16 1,-19 3,-22C3,-15 7,-13 8,-9C10,-10 10,-13 10,-13C15,-3 10,5 0,6Z','#ff7a22',OUT,1.8);D(c,'M0,4C-7,1 -5,-5 -1,-9C0,-5 5,-4 4,0C3,3 2,4 0,4Z','#ffe05a');},
 sundew:c=>{D(c,'M0,20Q-2,6 0,-4',0,'#5a9a3c',3);for(let i=0;i<9;i++){const a=i*TAU/9;L(c,0,-6,Math.cos(a)*15,-6+Math.sin(a)*13,'#d8416a',1.8);E(c,Math.cos(a)*15,-6+Math.sin(a)*13,2.6,2.6,'#ff9db8',OUT,1.1);}E(c,0,-6,8,7.5,'#a8d04a',OUT,1.8);},
 nettle:c=>{D(c,'M0,20L0,6',0,'#3f7a2c',3);D(c,'M0,-20L6,-13L11,-12L10,-5L14,0L8,4L6,10L0,9L-6,10L-8,4L-14,0L-10,-5L-11,-12L-6,-13Z','#6cbf4a',OUT,1.9);E(c,-4,-6,1.6,2.2,OUT);E(c,4,-6,1.6,2.2,OUT);E(c,0,2,3,4,'#8a1f2c',OUT,1.4);D(c,'M14,-14L14,-21L19,-22',0,OUT,1.6);E(c,12.4,-13.5,2.2,1.7,OUT);},
 clover:c=>{D(c,'M0,0Q2,12 6,19',0,'#3f7a2c',3);for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4+.78);heart(c,0,-8,7.5,'#4db848',OUT,1.7);c.restore();}},
 bella:c=>{D(c,'M0,-4Q-14,-20 -16,-6Q-8,-1 0,-4Q14,-20 16,-6Q8,-1 0,-4Z','#5aa63c',OUT,1.7);for(const[x,y]of[[-7,4],[7,4],[0,12]]){E(c,x,y,7,7,'#2e2146',OUT,1.8);E(c,x-2,y-2.4,1.8,1.6,'#a795d6');}},
 amulet:c=>{D(c,'M-12,-19Q-10,-3 0,-1Q10,-3 12,-19',0,'#d9a227',2.6);E(c,0,7,11.5,11.5,'#f2bd3a',OUT,2);E(c,0,7,7,7,'#38b8b0',OUT,1.6);star(c,0,7,4.6,'#e6fffb',0,0,4,.35);},
 petal:c=>{for(const[x,y,r]of[[-8,5,-.6],[8,3,.7],[0,-8,0],[1,13,1.6]])at(c,x,y,1,r,()=>D(c,'M0,8C-9,3 -8,-8 0,-7C8,-8 9,3 0,8Z','#ff5a78',OUT,1.7));},
 moth:c=>{for(const[x,y]of[[-8,7],[8,7],[0,-5]]){E(c,x,y,9,9,'#f4f1fb',OUT,1.8);E(c,x-3,y-3,2.4,2,'#fff');D(c,`M${x-2},${y+5}Q${x+4},${y+5} ${x+5},${y}`,0,'#b7aed2',1.6);}},
 seaweed:c=>{for(const[x,k]of[[-8,1],[0,-1],[8,1]])D(c,`M${x},19Q${x+8*k},10 ${x},2T${x},-16`,0,OUT,7);for(const[x,k]of[[-8,1],[0,-1],[8,1]])D(c,`M${x},19Q${x+8*k},10 ${x},2T${x},-16`,0,x?'#2f9a6a':'#46c08a',4);},
 clue:c=>{D(c,'M-12,-10C-4,-20 12,-16 12,-4C20,2 14,14 6,11C4,20 -4,20 -5,12C-18,14 -18,0 -12,-10Z','#a9d63a',OUT,2);D(c,'M-4,-6C-3,-12 6,-11 5,-5C5,-1 0,-1 0,3',0,OUT,3);E(c,0,8,2,2,OUT);},
 lamp:c=>{D(c,'M-10,-2C-22,-6 -20,10 -8,8C-4,14 8,14 10,6C14,4 18,-2 20,-6C12,-6 8,-4 6,-4C2,-8 -6,-8 -10,-2Z','#f2bd3a',OUT,2);D(c,'M-5,-7Q0,-15 4,-6Z','#d9a227',OUT,1.6);D(c,'M20,-8Q14,-14 19,-20',0,'#8fb4ff',3);},
 carrot:c=>{D(c,'M0,-8Q-10,-22 -4,-21Q0,-18 0,-10Q3,-22 8,-19Q8,-12 0,-8Z','#5aa63c',OUT,1.7);D(c,'M-8,-6Q0,-12 8,-6Q6,8 0,20Q-6,8 -8,-6Z','#ff8a2a',OUT,2);L(c,-5,0,0,0,'#c95f12',1.7);L(c,1,7,5,6,'#c95f12',1.7);star(c,11,6,4.5,'#fff2a8',OUT,1);},
 dream:c=>{D(c,'M6,-18C-14,-16 -16,14 6,17C-3,8 -4,-8 6,-18Z','#ffe47a',OUT,2);star(c,10,-4,6,'#fff',OUT,1.2,4,.35);star(c,9,10,3.6,'#ffd8f0',OUT,1,4,.35);},
 glow:c=>{E(c,0,2,18,17,'rgba(140,255,80,.35)');RR(c,-10,-10,20,26,5,'#e8f6e0',OUT,2);RR(c,-8,-2,16,16,3,'#7bff3d');RR(c,-11,-16,22,7,3,'#7a7a88',OUT,1.8);E(c,-2,5,3,3,'#d8ffc0');},
 compass:c=>{E(c,0,0,17,17,'#d9a227',OUT,2);E(c,0,0,12.5,12.5,'#fff6dc',OUT,1.6);at(c,0,0,1,.7,()=>{D(c,'M0,-10L3.4,0L-3.4,0Z','#d8303a',OUT,1);D(c,'M0,10L3.4,0L-3.4,0Z','#4a5a7a',OUT,1);});},
 tie:c=>{D(c,'M-6,-19L6,-19L4,-11L9,10L0,20L-9,10L-4,-11Z','#3f6be0',OUT,2);D(c,'M-5,-6L5,-9M-7,3L7,-2M-8,11L8,5',0,'#ffd84a',2.6);},
 nugget:c=>{D(c,'M-16,8L-12,-6L-2,-13L10,-9L17,3L12,13L-8,15Z','#ffc21f',OUT,2);D(c,'M-12,-6L-2,0L10,-9M-2,0L-1,14',0,'#c98a12',1.8);star(c,8,-14,5,'#fff',0,0,4,.3);},
 bubbles:c=>{for(const[x,y,r]of[[-5,4,12],[9,-7,8],[9,11,5]]){E(c,x,y,r,r,'rgba(170,224,255,.85)',OUT,1.7);E(c,x-r*.35,y-r*.35,r*.25,r*.2,'#fff');}},
 peanut:c=>{at(c,0,0,1,.5,()=>{D(c,'M0,-18C11,-18 11,-5 6,0C12,6 11,19 0,19C-11,19 -12,6 -6,0C-11,-5 -11,-18 0,-18Z','#d9a25c',OUT,2);D(c,'M-4,-11L4,-5M4,-11L-4,-5M-5,6L5,13M5,6L-5,13',0,'#a8703a',1.5);});star(c,12,-12,5,'#d08aff',OUT,1.1);},
 wisp:c=>{D(c,'M0,-19C2,-8 15,-4 12,8C9,19 -9,19 -12,8C-14,-2 -4,-6 0,-19Z','#7ff0e0',OUT,1.9);D(c,'M0,-4C3,2 7,4 5,9C2,14 -4,13 -5,8C-6,4 -2,2 0,-4Z','#f2fffd');E(c,-3,5,1.5,2.2,OUT);E(c,3,5,1.5,2.2,OUT);},
 apple:c=>{D(c,'M0,-8C-18,-16 -20,8 -6,16Q0,18 6,16C20,8 18,-16 0,-8Z','#c8f0ff',OUT,2);D(c,'M0,-8L-8,2L0,16L8,2Z','#8fd0f2');D(c,'M-8,2L8,2',0,'#fff',1.5);L(c,0,-8,2,-17,OUT,2.6);D(c,'M2,-14Q10,-20 12,-13Q6,-9 2,-14Z','#5aa63c',OUT,1.5);},
 pinwheel:c=>{L(c,0,0,0,20,OUT,4);L(c,0,0,0,20,'#f1e6cf',2);['#e23a3a','#fff','#3a62d8','#fff'].forEach((f,i)=>at(c,0,-4,1,i*TAU/4,()=>D(c,'M0,0L0,-15L11,-8Z',f,OUT,1.6)));E(c,0,-4,2.6,2.6,'#ffd84a',OUT,1.2);},
 steel:c=>{L(c,0,4,0,20,'#6a7484',3.4);D(c,'M0,15L-10,12L-6,7Z','#9aa6b8',OUT,1.6);at(c,0,-6,1,0,()=>rose(c,'#c3ccd9','#7a8698'));},
};

/* ---------- plants ---------- */
function plant(c,k,ready){
  shadow(c,30,14,2);
  box(c,-.3,-.3,.3,.3,3,19,'#9a5a30');
  PG(c,[iso(-.24,-.24,19),iso(.24,-.24,19),iso(.24,.24,19),iso(-.24,.24,19)],'#4a2c1a');
  for(const[x,y]of[[-.3,.3],[.3,.3],[.3,-.3]]){const p=iso(x,y,17);E(c,p[0],p[1],3,3,'#f2bd3a',OUT,1.3);}
  if(k==='shroom'){ [[-11,-30,.8],[12,-28,.75],[1,-40,1.05]].forEach(p=>ready?at(c,p[0],p[1]+6,p[2],0,ART_ING.shroom):at(c,p[0],p[1]+12,p[2]*.45,0,ART_ING.shroom)); return; }
  if(k==='fairy'){ D(c,'M0,-20Q-4,-50 8,-62Q20,-66 22,-54',0,OUT,6);D(c,'M0,-20Q-4,-50 8,-62Q20,-66 22,-54',0,'#5aa63c',3.4);D(c,'M0,-24Q-20,-26 -22,-40Q-4,-42 0,-24Z','#6cbf4a',OUT,1.8);
    if(ready){E(c,22,-44,17,17,'rgba(255,240,150,.35)');at(c,22,-42,.95,0,ART_ING.fairy);at(c,-14,-46,.6,0,ART_ING.fairy);}else E(c,22,-49,5,6,'#d7b6f2',OUT,1.6); return; }
  const g=k==='flax'?'#b9b45a':k==='bella'?'#3f6a3a':'#4f9a3a';
  D(c,'M-24,-24C-34,-38 -22,-52 -14,-50C-10,-64 12,-64 15,-50C27,-50 32,-36 22,-24Q0,-14 -24,-24Z',g,OUT,2.2);
  D(c,'M-20,-26C-28,-38 -18,-48 -12,-46C-8,-58 6,-58 8,-52C-4,-46 -8,-34 0,-24Z',shade(g,.18));
  D(c,'M-14,-34q4,-5 8,0M8,-32q4,-5 8,0M-2,-44q4,-5 8,0',0,shade(g,-.3),1.6);
  const spots=[[-16,-38,.72],[14,-42,.72],[-1,-54,.76],[2,-32,.72]];
  for(const s of spots) ready?at(c,s[0],s[1],s[2],0,ART_ING[k]):E(c,s[0],s[1],3.4,4,'#a9d67a',OUT,1.4);
}

/* ---------- tables, cauldrons, decorations ---------- */
function table(c,o){
  shadow(c,38,18,2);
  for(const[x,y]of[[-.36,.36],[.36,-.36],[.36,.36]])box(c,x-.05,y-.05,x+.05,y+.05,0,24,shadeHex(o.c,-.2));
  box(c,-.44,-.44,.44,.44,22,30,o.c);
  if(o.c==='#8a4f28'||o.c==='#c08a4a')for(const y of[-.2,.08,.3]){const a=iso(-.42,y,30),b=iso(.42,y,30);L(c,a[0],a[1],b[0],b[1],shade(o.c,-.2),1.4);}
  if(o.c==='#f6b7cf')for(let i=0;i<4;i++){const a=iso(-.44+i*.24,.44,30),b=iso(-.36+i*.24,.44,22);L(c,a[0]+3,a[1]+3,b[0]+3,b[1],'#e0315c',3);}
  if(o.c==='#d9dde8'){D(c,'M-20,-32Q-6,-26 4,-34T22,-28',0,'#aab2c6',1.5);}
  if(o.scroll){const p=iso(-.28,.1,31);at(c,p[0],p[1],1,.4,()=>{RR(c,-9,-4,18,8,3,'#f4e3b4',OUT,1.6);L(c,-4,-1,4,-1,'#a8703a',1.2);});}
}
function shadeHex(h,a){const n=parseInt(h.slice(1),16),t=a<0?0:255,k=Math.abs(a),f=v=>Math.round(v+(t-v)*k).toString(16).padStart(2,'0');return '#'+f(n>>16)+f(n>>8&255)+f(n&255);}
function cauldron(c,o,liq){
  shadow(c,37,17,3);
  const k=o.c;
  for(const x of[-20,20])D(c,`M${x-5},-8L${x-6},5L${x+6},5L${x+5},-8Z`,shade(k,-.3),OUT,2);
  D(c,'M0,-2L-6,9L6,9L4,-2Z',shade(k,-.2),OUT,2);
  D(c,'M-27,-42C-46,-28 -38,2 0,3C38,2 46,-28 27,-42Z',k,OUT,2.6);
  D(c,'M-25,-38C-40,-26 -34,-6 -14,0C-26,-10 -26,-28 -16,-38Z',shade(k,.25));
  D(c,'M34,-24C32,-8 20,0 6,2C26,3 40,-10 34,-24Z',shade(k,-.32));
  E(c,0,-42,31,12,shade(k,.12),OUT,2.6);
  E(c,0,-42,25,8.6,liq||'#241a2c',OUT,1.8);
  if(liq){E(c,-7,-44,9,2.4,shade(liq,.45));}
  if(k==='#f08ab8')for(const[x,y]of[[-18,-22],[4,-16],[20,-24],[-6,-6]])E(c,x,y,3.4,3.4,'#fff',0);
  if(k==='#6b3fb0'){star(c,0,-17,10,'#ffd84a',OUT,1.8);E(c,-22,-22,3,3,'#ffd84a',OUT,1.2);E(c,22,-22,3,3,'#ffd84a',OUT,1.2);}
  if(k==='#c06a34')for(const x of[-24,-9,9,24])E(c,x,-29+Math.abs(x)*-.12+3,2.4,2.4,'#ffd0a0',OUT,1);
  E(c,-37,-27,4,7,0,OUT,3);E(c,37,-27,4,7,0,OUT,3);
}
const rug=(c,o)=>{ PG(c,[[0,-19],[38,0],[0,19],[-38,0]],o.c,OUT,1.6);PG(c,[[0,-14],[28,0],[0,14],[-28,0]],0,o.d,2.4);PG(c,[[0,-6],[12,0],[0,6],[-12,0]],o.d); };
const ART_DECOR={
 chair:c=>{shadow(c,24,12,2);for(const[x,y]of[[-.22,.22],[.22,-.22],[.22,.22]])box(c,x-.04,y-.04,x+.04,y+.04,0,18,'#7a4526');box(c,-.28,-.28,.28,.28,17,23,'#a8683a');box(c,-.28,-.28,-.2,.28,23,58,'#9a5a30');for(const y of[-.12,.08]){const a=iso(-.2,y,54),b=iso(-.2,y,30);L(c,a[0],a[1],b[0],b[1],'#5a3018',3);}},
 fern:c=>{shadow(c,28,13,2);box(c,-.26,-.26,.26,.26,2,18,'#b5683a');L(c,0,-14,0,-30,OUT,8);L(c,0,-14,0,-30,'#8a5a30',4);D(c,'M-22,-34C-34,-42 -26,-58 -18,-58C-16,-74 14,-76 18,-60C30,-58 32,-42 22,-34C12,-24 -12,-24 -22,-34Z','#3f8f3a',OUT,2.3);D(c,'M-20,-38C-28,-46 -20,-55 -14,-54C-12,-66 4,-70 10,-64C-6,-60 -10,-44 -4,-32Z','#62b84c');for(const[x,y]of[[-10,-44],[8,-52],[12,-38],[-2,-60]])D(c,`M${x-3},${y}q3,-4 6,0`,0,'#2a6a2a',1.8);},
 barrel:c=>{shadow(c,27,13,2);D(c,'M-20,-50C-28,-34 -28,-14 -20,2Q0,14 20,2C28,-14 28,-34 20,-50Z','#a8683a',OUT,2.4);D(c,'M8,-46C14,-30 14,-10 8,8Q16,6 20,2C28,-14 28,-34 20,-50Z','#83491f');D(c,'M-25,-36Q0,-24 25,-36M-25,-12Q0,2 25,-12',0,'#5a5a68',4.4);E(c,0,-50,20,8,'#c98a4a',OUT,2.2);D(c,'M-4,-18L-4,-8L8,-8',0,'#f2bd3a',4);},
 candles:c=>{shadow(c,22,11,2);D(c,'M-12,2L-3,-4L-3,-26L3,-26L3,-4L12,2Q0,8 -12,2Z','#7a5a3a',OUT,2);skull(c,0,-36,1.05);D(c,'M-5,-49L-5,-62Q0,-65 5,-62L5,-49Q2,-46 0,-49Q-3,-44 -5,-49Z','#fff2d0',OUT,1.8);D(c,'M0,-64C-6,-70 0,-76 0,-80C4,-75 6,-69 0,-64Z','#ffb52e',OUT,1.5);},
 books:c=>{shadow(c,40,18,2);box(c,-.2,-.44,.2,.44,0,96,'#8a4f28');const cs=['#c0392b','#3f8a5a','#4a78c4','#d9a227','#8a4ab8'];
   for(let r=0;r<3;r++){const z=8+r*29;PG(c,[iso(.2,-.38,z),iso(.2,.38,z),iso(.2,.38,z+24),iso(.2,-.38,z+24)],'#3a2014',OUT,1.6);
     for(let i=0;i<5;i++){const a=.34-i*.145,h=14+((i*7+r*5)%8);if(r===1&&i===3){const p=iso(.2,a-.05,z+7);skull(c,p[0],p[1],.5);continue;}PG(c,[iso(.2,a-.11,z),iso(.2,a,z),iso(.2,a,z+h),iso(.2,a-.11,z+h)],cs[(i+r*2)%5],OUT,1.3);}}
   const p=iso(0,.1,96);at(c,p[0],p[1]+2,.62,0,()=>bottle(c,'swamp'));},
 lectern:c=>{shadow(c,24,12,2);D(c,'M-14,4L-4,-4L-4,-36L4,-36L4,-4L14,4Q0,10 -14,4Z','#8a4f28',OUT,2.2);D(c,'M-26,-44L0,-34L26,-48L2,-58Z','#a8683a',OUT,2.2);D(c,'M-22,-47Q-10,-52 0,-41Q8,-54 23,-51L3,-61Z','#fff6dc',OUT,1.8);D(c,'M-13,-49L-3,-47M6,-51L16,-53',0,'#a8703a',1.4);star(c,-14,-70,4,'#c8f08a',0,0,4,.3);star(c,8,-76,5,'#c8f08a',0,0,4,.3);},
 pumpkin:c=>{shadow(c,28,13,2);E(c,-13,-19,14,20,'#e8791e',OUT,2.2);E(c,13,-19,14,20,'#c95f12',OUT,2.2);E(c,0,-19,14,21,'#f59335',OUT,2.2);D(c,'M-2,-39Q-2,-50 7,-52L10,-48Q3,-46 4,-39Z','#5a8a3a',OUT,2);D(c,'M-13,-24L-5,-28L-4,-20ZM13,-24L5,-28L4,-20ZM-14,-13Q0,-8 14,-13Q8,0 0,0Q-8,0 -14,-13Z','#ffe05a',OUT,1.8);D(c,'M-4,-10L0,-6L4,-10Z','#f59335',OUT,1.2);},
 hat:c=>{shadow(c,28,13,2);D(c,'M-8,-40C-20,-68 -10,-76 -5,-62L-2,-42ZM6,-40C10,-72 22,-72 16,-56L10,-40Z','#fbf5f8',OUT,2);D(c,'M-8,-48C-13,-64 -9,-66 -6,-58ZM9,-48C12,-64 17,-64 13,-54Z','#ffb0c8');E(c,1,-38,15,13,'#fbf5f8',OUT,2.2);E(c,-4,-40,2,3,OUT);E(c,7,-40,2,3,OUT);E(c,2,-34,2.4,1.8,'#ff7a9a');D(c,'M-22,-30L-17,2Q0,10 17,2L22,-30Q0,-22 -22,-30Z','#2e2a3a',OUT,2.4);D(c,'M-19.500,-8Q0,0 19.500,-8L18,0Q0,8 -18,0Z','#b23a3a');D(c,'M-31,-31Q0,-16 31,-31Q31,-37 22,-37Q24,-30 0,-28Q-24,-30 -22,-37Q-31,-37 -31,-31Z','#423c54',OUT,2.2);},
 globe:c=>{shadow(c,24,12,2);D(c,'M-15,4L-4,-8L-3,-18L3,-18L4,-8L15,4Q0,10 -15,4Z','#8a4f28',OUT,2);E(c,0,-42,23,23,'#2c3f8c',OUT,2.4);D(c,'M-20,-50Q-6,-40 -14,-26Q-22,-34 -20,-50ZM4,-62Q16,-56 14,-44Q4,-42 2,-50Z','#5a86d8');for(const[x,y,r]of[[-4,-52,4],[10,-34,4],[-8,-32,3],[2,-42,2.4]])star(c,x,y,r,'#ffe07a',0);D(c,'M-13,-67A28,28 0 0 1 20,-22',0,'#f2bd3a',3.4);},
 orb:c=>{shadow(c,24,12,2);D(c,'M-18,4L-12,-18L12,-18L18,4Q0,12 -18,4Z','#6b3fb0',OUT,2.2);D(c,'M-13,-18Q0,-10 13,-18L15,-8Q0,0 -15,-8Z','#f2bd3a',OUT,1.6);E(c,0,-38,22,22,'#b9a4f2',OUT,2.4);D(c,'M-16,-32Q-4,-46 4,-34T18,-38Q16,-20 0,-18Q-13,-20 -16,-32Z','#8a6ae0');E(c,-8,-47,5,4,'#fff');star(c,6,-42,4,'#fff',0,0,4,.3);},
 armorst:c=>{shadow(c,24,12,2);box(c,-.26,-.26,.26,.26,0,8,'#6a6474');D(c,'M-10,-10L-9,-34L-1,-34L-2,-10ZM10,-10L9,-34L1,-34L2,-10Z','#8a96a8',OUT,2);D(c,'M-17,-62Q0,-70 17,-62L12,-32Q0,-26 -12,-32Z','#aab6c8',OUT,2.2);D(c,'M2,-66Q14,-64 17,-62L12,-32Q6,-29 2,-29Z','#7f8b9e');for(const x of[-18,18]){D(c,`M${x},-58L${x*1.1},-34`,0,OUT,10);D(c,`M${x},-58L${x*1.1},-34`,0,'#9aa6b8',6);}D(c,'M-12,-66L-12,-80Q0,-94 12,-80L12,-66Q0,-60 -12,-66Z','#aab6c8',OUT,2.2);L(c,-8,-76,9,-76,OUT,3.4);D(c,'M0,-88Q-4,-104 -16,-98Q-12,-90 0,-88Z','#c92f3a',OUT,2);L(c,23,-4,23,-86,OUT,5);L(c,23,-4,23,-86,'#8a5a30',2.6);D(c,'M23,-86L31,-80L23,-68L23,-86L17,-96Z','#c3ccd9',OUT,1.8);},
 clock:c=>{shadow(c,28,13,2);box(c,-.22,-.26,.22,.26,0,100,'#7a4526');const p=iso(.22,0,82),q=iso(.22,0,42);D(c,`M${p[0]-9},${p[1]-26}L${p[0]-20},${p[1]-22}`,0,OUT,0.1);E(c,p[0],p[1],8.5,11,'#fff6dc',OUT,2);L(c,p[0],p[1],p[0],p[1]-7,OUT,1.8);L(c,p[0],p[1],p[0]+4,p[1]-1,OUT,1.8);PG(c,[[q[0]-7,q[1]-14],[q[0]+7,q[1]-21],[q[0]+7,q[1]+17],[q[0]-7,q[1]+24]],'#3a2014',OUT,1.6);L(c,q[0],q[1]-16,q[0]+1,q[1]+4,'#f2bd3a',1.8);E(c,q[0]+1,q[1]+7,4,5,'#f2bd3a',OUT,1.3);const t=iso(0,0,100);D(c,`M${t[0]-19},${t[1]}L${t[0]},${t[1]-20}L${t[0]+19},${t[1]}L${t[0]},${t[1]+10}Z`,'#8a4f28',OUT,2);},
 applest:c=>{shadow(c,26,12,2);D(c,'M-15,4L-5,-6L-5,-20L5,-20L5,-6L15,4Q0,10 -15,4Z','#5a3a8c',OUT,2);E(c,0,-21,23,8,'#7a52b0',OUT,2.2);D(c,'M0,-54C-24,-64 -27,-32 -9,-22Q0,-19 9,-22C27,-32 24,-64 0,-54Z','#c81f3a',OUT,2.4);D(c,'M0,-54C-24,-64 -27,-32 -9,-22C-16,-34 -14,-48 0,-46C2,-38 8,-40 8,-46C14,-46 16,-38 20,-42C20,-56 12,-60 0,-54Z','#8fd83a');E(c,-6,-38,2.6,3.4,OUT);E(c,6,-38,2.6,3.4,OUT);L(c,-3,-30,3,-30,OUT,2);L(c,0,-54,3,-66,OUT,3.4);},
 throne:c=>{shadow(c,32,15,2);box(c,-.32,-.32,.32,.32,4,24,'#d9a227');box(c,-.26,-.26,.28,.28,24,30,'#b02040');box(c,-.34,-.34,-.2,.34,20,80,'#d9a227');PG(c,[iso(-.2,-.24,32),iso(-.2,.24,32),iso(-.2,.24,72),iso(-.2,-.24,72)],'#c92f4a',OUT,1.6);for(const y of[-.34,.34]){const p=iso(-.27,y,84);E(c,p[0],p[1],5,5,'#ffe07a',OUT,1.7);}const p=iso(-.27,0,90);heart(c,p[0],p[1],8,'#c92f4a',OUT,1.8);box(c,-.2,.24,.3,.34,24,40,'#d9a227');},
 fountain:c=>{shadow(c,40,19,3);D(c,'M-38,-10Q-36,12 0,16Q36,12 38,-10Z','#a8b0c4',OUT,2.4);E(c,0,-11,38,17,'#c9d0e0',OUT,2.4);E(c,0,-11,31,12.5,'#b85af0',OUT,1.8);D(c,'M-5,-10L-4,-42L4,-42L5,-10Z','#a8b0c4',OUT,2);D(c,'M-18,-46Q-14,-34 0,-34Q14,-34 18,-46Z','#a8b0c4',OUT,2);E(c,0,-46,18,6.5,'#d08aff',OUT,2);D(c,'M-15,-44Q-23,-30 -19,-12M15,-44Q23,-30 19,-12M0,-50Q-3,-64 0,-68Q3,-64 0,-50',0,'#e0b0ff',4);star(c,0,-74,6,'#fff2a8',OUT,1.3,4,.4);},
};

/* ---------- wall pieces: drawn flat, the renderer skews them; origin at slot centre, eye level ---------- */
const ART_WALL={
 window:c=>{D(c,'M-15,24L-15,-12Q0,-32 15,-12L15,24Z','#ffe9a0',OUT,2.4);D(c,'M-15,24L-15,-12Q0,-32 15,-12L15,24Z',0,'#8a4f28',5);D(c,'M-18,26L-18,-13Q0,-37 18,-13L18,26Z',0,OUT,2);D(c,'M0,-24L0,24M-14,2L14,2',0,'#8a4f28',3.4);RR(c,-20,24,40,6,2,'#a8683a',OUT,2);},
 portrait:c=>{RR(c,-17,-24,34,46,3,'#e0a82e',OUT,2.4);RR(c,-12,-19,24,36,1,'#6a9ad0',OUT,1.6);c.save();c.beginPath();c.rect(-12,-19,24,36);c.clip();at(c,-1,44,.62,0,()=>person(c,GODMOTHER,{}));c.restore();},
 shelf:c=>{RR(c,-19,8,38,6,2,'#a8683a',OUT,2);D(c,'M-13,14L-13,22L-7,14ZM13,14L13,22L7,14Z','#8a4f28',OUT,1.6);at(c,-10,8,.62,0,()=>bottle(c,'suds'));at(c,1,8,.56,0,()=>bottle(c,'wisps'));skull(c,12,1,.55);},
 torch:c=>{D(c,'M-6,16L0,24L6,16L3,2L-3,2Z','#5a5a68',OUT,2);RR(c,-9,-1,18,5,2,'#7a7a88',OUT,1.8);RR(c,-4,-15,8,15,2,'#fff2d0',OUT,1.7);E(c,0,-22,15,15,'rgba(255,200,80,.28)');D(c,'M0,-15C-7,-20 -1,-27 0,-32C4,-26 7,-20 0,-15Z','#ffb52e',OUT,1.5);},
 mask:c=>{D(c,'M8,-26C-22,-24 -22,20 8,24C-3,12 -4,-10 8,-26Z','#ffe07a',OUT,2.4);E(c,-8,-5,2.2,3,OUT);D(c,'M-9,8Q-4,11 0,8',0,OUT,1.8);star(c,11,-3,7,'#fff2a8',OUT,1.7);},
 seapic:c=>{RR(c,-19,-22,38,42,3,'#8a4f28',OUT,2.4);RR(c,-14,-17,28,32,1,'#2f8ac0',OUT,1.6);D(c,'M-14,6Q-7,1 0,6T14,6L14,15L-14,15Z','#1f6a9c');D(c,'M-4,8C-8,0 6,0 6,-6',0,'#3fc08a',5);E(c,3,-8,4.6,4.6,'#ffd9bd',OUT,1.2);D(c,'M-2,-7Q0,-16 8,-12Q9,-4 7,-1Q9,-10 3,-10Z','#e0502e');D(c,'M-4,8L-10,5L-7,13Z','#3fc08a',OUT,1);},
 banner:c=>{L(c,-18,-26,18,-26,OUT,6);L(c,-18,-26,18,-26,'#e0a82e',3);D(c,'M-14,-25L14,-25L14,26L0,16L-14,26Z','#7a2f8c',OUT,2.2);D(c,'M4,-25L14,-25L14,26L4,19Z','#5c2070');at(c,0,8,.72,0,()=>bottle(c,'fizzy'));},
 cuckoo:c=>{D(c,'M-16,14L-16,-10L0,-28L16,-10L16,14Z','#8a4f28',OUT,2.3);D(c,'M-21,-8L0,-32L21,-8',0,OUT,6);D(c,'M-21,-8L0,-32L21,-8',0,'#4f9a3a',3);E(c,0,1,9,9,'#fff6dc',OUT,1.7);D(c,'M0,1L0,-5M0,1L4,3',0,OUT,1.7);E(c,0,-16,4,4,'#3a2014');D(c,'M0,-16L8,-16',0,'#ffb52e',3);D(c,'M-7,14L-7,27M7,14L7,23',0,OUT,1.5);D(c,'M-10,27L-4,27L-7,34ZM4,23L10,23L7,30Z','#a8683a',OUT,1.3);},
 glass:c=>{const d='M-17,28L-17,-12Q0,-38 17,-12L17,28Z';D(c,d,'#4a78d8');c.save();c.clip(pcache[d]);[['#e0405a',-17,-34],['#ffd03a',0,-34],['#46b870',-17,8],['#a85ae0',0,8]].forEach(p=>{c.fillStyle=p[0];c.fillRect(p[1],p[2],17,p[2]<0?20:22);});c.restore();E(c,0,-3,10,10,'#ffe9a0',OUT,2);at(c,0,7,.45,0,()=>bottle(c,'cupid'));D(c,'M0,-28L0,-13M0,8L0,28M-17,-3L-10,-3M10,-3L17,-3',0,OUT,2);D(c,d,0,OUT,3.4);},
};

/* ---------- pets: face right, origin at feet ---------- */
const eye=(c,x,y,r)=>{E(c,x,y,r,r*1.25,'#fff',OUT,1.3);E(c,x+r*.3,y+r*.15,r*.5,r*.65,'#241612');};
const ART_PET={
 egg:c=>{shadow(c,17,8,1);D(c,'M0,-38C16,-34 20,0 0,1C-20,0 -16,-34 0,-38Z','#cfe8b0',OUT,2.3);D(c,'M0,-38C16,-34 20,0 0,1C12,-6 10,-28 0,-38Z','#a4cc84');for(const[x,y]of[[-7,-16],[4,-25],[5,-8]])E(c,x,y,3,3.4,'#7a5ac0');},
 cat:(c,t)=>{shadow(c,20,9);D(c,'M-16,-10Q-32,-14 -27,-34',0,OUT,8);D(c,'M-16,-10Q-32,-14 -27,-34',0,'#3a3450',4.6);D(c,'M-18,0C-22,-22 4,-26 13,-16L14,0Z','#3a3450',OUT,2.2);D(c,'M2,-36L1,-49L11,-42L18,-42L26,-48L26,-32Q26,-20 14,-20Q2,-20 2,-36Z','#3a3450',OUT,2.2);eye(c,9,-32,3.8);eye(c,19,-32,3.8);E(c,14,-26,1.7,1.3,'#ff8aa8');E(c,12,-16,3,3,'#f2bd3a',OUT,1.2);},
 toad:c=>{shadow(c,20,9);D(c,'M-19,0C-26,-24 24,-26 21,0Z','#6fae3f',OUT,2.3);D(c,'M-6,0Q4,-14 16,0Z','#d8eaa0');E(c,-14,-1,8,4,'#5a9430',OUT,1.8);E(c,15,-1,8,4,'#5a9430',OUT,1.8);eye(c,2,-22,5);eye(c,14,-22,5);D(c,'M-2,-12Q8,-7 18,-12',0,OUT,1.9);D(c,'M-4,-28L18,-28M0,-28L1,-44L14,-44L14,-28Z','#2e2a3a',OUT,2.2);L(c,1,-32,14,-32,'#c92f3a',3);},
 owl:c=>{shadow(c,16,8);D(c,'M0,-46C22,-46 20,0 2,1C-18,0 -18,-46 0,-46Z','#f7f3ec',OUT,2.3);D(c,'M-12,-30Q-20,-14 -8,-4Q0,-14 -4,-28Z','#cfc6bb',OUT,1.7);eye(c,1,-34,5.5);eye(c,12,-34,5.5);D(c,'M4,-29L10,-29L7,-23Z','#ffb52e',OUT,1.4);D(c,'M2,-16l3,3l3,-3M4,-9l3,3l3,-3',0,'#a89c8e',1.5);D(c,'M-2,1l-2,4M3,1l0,4M8,0l2,4',0,'#e89a22',2.4);},
 unicorn:c=>{shadow(c,28,11);D(c,'M-22,-28Q-40,-28 -34,-4Q-26,-10 -20,-20Z','#d08af0',OUT,2);for(const x of[-18,-8,8,17])RR(c,x-3.500,-16,8,17,2,'#fbf6ff',OUT,1.9);D(c,'M-24,-32Q0,-40 20,-32L22,-14Q0,-6 -24,-14Z','#fff',OUT,2.2);D(c,'M8,-30L14,-56Q22,-66 30,-56L42,-46Q42,-38 32,-40L24,-40L22,-22Z','#fff',OUT,2.2);D(c,'M22,-60L30,-82L29,-59Z','#ffd03a',OUT,1.8);D(c,'M8,-26Q0,-44 12,-58Q18,-66 24,-60Q14,-52 16,-40Q16,-30 8,-26Z','#d08af0',OUT,2);D(c,'M14,-36Q10,-46 18,-56',0,'#ff9dd0',3);E(c,28,-52,2.2,3.2,OUT);E(c,38,-45,1.2,1.2,OUT);},
 dragon:c=>{shadow(c,27,11);D(c,'M-14,-10Q-36,-4 -36,-22L-41,-26L-31,-28Q-28,-16 -12,-20Z','#3f8fd8',OUT,2);D(c,'M-8,-30L-30,-58L-22,-32L-32,-34L-14,-18Z','#8a5ae0',OUT,2);D(c,'M-16,0C-22,-30 6,-36 14,-20L16,0Z','#4aa3ec',OUT,2.3);D(c,'M4,0Q2,-18 12,-22L15,0Z','#d6f0ff');E(c,-10,0,9,4.5,'#3f8fd8',OUT,1.8);E(c,14,0,8,4,'#3f8fd8',OUT,1.8);D(c,'M-4,-44C-6,-64 24,-66 26,-46L38,-40Q40,-28 24,-28Q-2,-26 -4,-44Z','#4aa3ec',OUT,2.3);D(c,'M0,-56L-6,-68L8,-61ZM12,-61L14,-74L20,-59Z','#ffd03a',OUT,1.7);eye(c,10,-46,5);eye(c,22,-47,4.6);E(c,33,-38,1.4,1.4,OUT);D(c,'M12,-34Q22,-31 32,-34',0,OUT,1.8);},
 phoenix:c=>{shadow(c,22,9);D(c,'M-8,-16Q-34,-12 -40,-34Q-32,-26 -28,-30Q-30,-42 -24,-46Q-22,-34 -8,-28Z','#ff8a22',OUT,2);D(c,'M-14,-6C-18,-32 4,-44 14,-30C20,-16 12,0 0,0Q-10,0 -14,-6Z','#f0482e',OUT,2.3);D(c,'M-10,-24Q-20,-6 0,-6Q8,-14 0,-26Z','#ffb52e',OUT,1.8);E(c,13,-42,11,11,'#f0482e',OUT,2.2);D(c,'M8,-52Q2,-66 12,-62Q14,-72 20,-62Q26,-62 18,-51Z','#ffd03a',OUT,1.8);eye(c,16,-43,3.8);D(c,'M23,-42L34,-37L22,-35Z','#ffd03a',OUT,1.6);D(c,'M-3,0l-1,5M5,0l1,5',0,'#e89a22',2.6);},
};
function drawItem(c,t,st){ // st: {liq, ready, egg}
  st=st||{}; const a=cat(t);
  if(a.cat==='cauldron')cauldron(c,a.o,st.liq);
  else if(a.cat==='table')table(c,a.o);
  else if(a.cat==='rug')rug(c,a.o);
  else if(a.cat==='plant')plant(c,a.o.ing,st.ready!==false);
  else if(a.cat==='pet')ART_PET[st.egg?'egg':t](c);
  else if(a.cat==='wall')ART_WALL[t](c);
  else ART_DECOR[t](c);
}

/* ---------- people: origin at feet, facing right, about 105 tall ---------- */
function person(c,P,o){
  o=o||{}; const S=P.s||1; c.save(); c.scale(S,S);
  const w=o.walk!==undefined?Math.sin(o.walk):0, sk=P.skin, top=P.top, nose=P.nose||1;
  if(P.cape)D(c,'M-13,-52Q-26,-20 -22,-4Q-4,2 14,-4L12,-50Z',P.cape,OUT,2.2);
  if(P.wings)for(const k of[-1,1]){D(c,k<0?'M-8,-46C-40,-76 -48,-40 -34,-38C-42,-28 -26,-24 -8,-36Z':'M8,-46C36,-74 44,-42 32,-38C38,-30 24,-26 8,-36Z','#fff',OUT,2);}
  // legs
  if(P.genie){D(c,'M-14,-26C-18,-8 10,-10 4,2C-2,8 -12,4 -10,0C2,-2 14,-6 14,-26Z',P.genie,OUT,2.2);}
  else for(const k of[-1,1]){const x=k*6+w*k*7,l=Math.max(0,w*k)*3;L(c,k*6,-24,x,-5-l,OUT,11);L(c,k*6,-24,x,-5-l,P.robe?sk:P.bot,7);E(c,x+3,-3-l,8,4.500,P.shoe||'#5a3018',OUT,2);}
  // back arm
  const arm=(sx,hx,hy,cl)=>{c.beginPath();c.moveTo(sx,-46);c.quadraticCurveTo((sx+hx)/2-3,(hy-46)/2+4,hx,hy);c.strokeStyle=OUT;c.lineWidth=P.brawny?16:11;c.lineCap='round';c.stroke();c.strokeStyle=cl;c.lineWidth=P.brawny?11.500:6.500;c.stroke();E(c,hx,hy,5,5,P.fur||sk,OUT,1.9);};
  const sl=P.brawny?sk:top;
  arm(-10,o.up?-22:-16-w*6,o.up?-66:-24,shade(sl[0]==='#'?sl:'#888888',-.15));
  if(P.hairBack!==0&&(P.style==='long'||P.style==='curls')&&!P.bald){P.style==='long'?D(c,'M-20,-84C-26,-60 -22,-44 -16,-38Q0,-32 10,-44L12,-80Z',P.hair,OUT,2.2):[[-16,-64],[-19,-75],[-14,-53],[-4,-50]].forEach(q=>E(c,q[0],q[1],8,8,P.hair,OUT,2));}
  if(P.style==='mane'){D(c,'M-22,-92C-44,-80 -34,-30 -22,-14Q0,-8 22,-16C32,-40 34,-84 14,-100Z',P.hair,OUT,2.4);D(c,'M-24,-70Q-28,-44 -20,-24M-14,-60Q-18,-40 -10,-20M16,-56Q20,-40 14,-22',0,shade(P.hair,-.25),2);}
  // body
  if(P.genie)D(c,'M-14,-50Q0,-56 14,-50L14,-24Q0,-18 -14,-24Z',top,OUT,2.3);
  else if(P.robe){D(c,'M-12,-52Q0,-57 12,-52L19,-10Q0,-2 -19,-10Z',P.bot,OUT,2.3);D(c,'M-12,-52Q0,-57 12,-52L14,-32Q0,-27 -14,-32Z',top);D(c,'M8,-52L12,-52L19,-10L10,-7Z','rgba(40,10,20,.18)');D(c,'M-14,-32Q0,-27 14,-32',0,OUT,1.8);}
  else {D(c,'M-13,-52Q0,-57 13,-52L15,-22Q0,-15 -15,-22Z',top,OUT,2.3);D(c,'M8,-53L13,-52L15,-22L8,-19Z','rgba(40,10,20,.18)');D(c,'M-14.500,-28Q0,-21 14.500,-28',0,OUT,4);D(c,'M-1,-27L5,-27L5,-22L-1,-22Z','#f2bd3a',OUT,1.3);}
  if(P.apron)D(c,'M-6,-48L9,-48L13,-14Q3,-9 -8,-13Z','#f8f2e2',OUT,1.8);
  if(P.tieArt)at(c,4,-38,.62,0,ART_ING.tie);
  // head
  if(P.frog){E(c,2,-68,25,18,'#6fc04a',OUT,2.4);D(c,'M-15,-64Q4,-52 21,-65',0,OUT,2.4);E(c,-13,-66,3.500,2.500,'#ff9db0');crown(c,2,-97,.72);eyeBig(c,-8,-86,8);eyeBig(c,13,-86,8);}
  else {
    const h=P.fur||sk;
    if(P.bunnyEars){for(const[x,r]of[[-8,-.25],[6,.12]])at(c,x,-90,1,r,()=>{E(c,0,-14,6,17,'#fbf5f8',OUT,2);E(c,0,-13,2.6,11,'#ffb0c8');});}
    if(P.fur)D(c,'M-16,-86L-20,-106L-4,-94ZM6,-94L18,-106L18,-86Z',P.fur,OUT,2.2);
    E(c,1,-73,20,21,h,OUT,2.4);
    D(c,'M10,-91C24,-84 24,-60 6,-53C16,-62 17,-80 10,-91Z','rgba(80,20,20,.13)');
    if(P.ears)D(c,'M-14,-76L-36,-84L-17,-64Z',h,OUT,2.1);else if(!P.fur)E(c,-13,-71,4.500,6,h,OUT,1.9);
    if(P.beard&&!P.bald)D(c,'M-15,-68Q-14,-40 6,-38Q22,-44 21,-66Q14,-58 4,-60Q-8,-58 -15,-68Z',P.beard,OUT,2.2);
    if(P.fur){D(c,'M4,-72L26,-70Q32,-62 20,-58L4,-57Z',shade(P.fur,.25),OUT,2);E(c,27,-69,4.500,3.500,OUT);D(c,'M10,-60L12,-55L15,-60ZM19,-60L21,-55L23,-60Z','#fff',OUT,1);}
    if(o.sleep){D(c,'M0,-76q4,4 8,0M11,-76q4,4 8,0',0,OUT,2.4);}
    else if(P.buttons){for(const x of[4,16]){E(c,x,-77,5,5,'#5a86d8',OUT,1.7);D(c,`M${x-2},-79l4,4M${x+2},-79l-4,4`,0,OUT,1.4);}}
    else for(const[x,r]of[[4,5.200],[15,4.800]]){E(c,x,-77,r,r*1.3,'#fff',OUT,1.6);E(c,x+1.800,-76,2.3,o.blink?.6:3.300,'#241612');}
    if(P.lash)D(c,'M-1,-83l-3,-3M2,-85l-1,-4',0,OUT,1.6);
    if(!P.fur){c.save();c.translate(12,-70);c.scale(nose,nose>1?nose*.9:1);D(c,'M-2,-3Q11,-2 9,4Q4,7 -2,4Z',h,OUT,1.9/nose+.4);c.restore();}
    E(c,-3,-66,4,2.600,'rgba(240,90,90,.35)');
    if(!P.beard||P.bald)P.stitch?D(c,'M0,-60L18,-60M3,-63L3,-57M8,-63L8,-57M13,-63L13,-57',0,OUT,1.7):o.happy?D(c,'M1,-62Q8,-60 16,-63Q14,-53 7,-54Q2,-55 1,-62Z','#8a1f2c',OUT,1.7):D(c,'M3,-60Q9,-56 15,-61',0,OUT,1.9);
    else if(o.happy)D(c,'M5,-61Q10,-58 15,-61Q12,-55 9,-56Z','#8a1f2c',OUT,1.3);else D(c,'M6,-60Q10,-58 14,-60',0,OUT,1.7);
    if(P.fangs)D(c,'M5,-59l1.500,4l1.500,-4ZM12,-59l1.500,4l1.500,-4Z','#fff',OUT,.8);
    if(P.stache)D(c,'M12,-65Q0,-70 -2,-60Q8,-58 12,-63Q18,-58 25,-62Q22,-70 12,-65Z',P.stache,OUT,1.6);
    // hair
    if(!P.bald&&!P.fur){
      if(P.style==='bun')E(c,-6,-97,10,9,P.hair,OUT,2.1);
      D(c,P.style==='mane'?'M-21,-70C-34,-104 0,-116 16,-104C30,-98 24,-86 22,-80Q16,-92 6,-90Q-10,-90 -12,-72Z':P.beard&&P.hat===undefined?'M-19,-72C-24,-98 10,-102 19,-86Q4,-90 -8,-84Q-12,-78 -12,-70Z':'M-20,-68C-26,-98 6,-102 20,-85Q12,-88 4,-84Q-8,-82 -11,-68Z',P.hair,OUT,2.2);
    }
    if(P.bald)star(c,-2,-88,5,'#fff',0,0,4,.3);
    if(P.glasses)D(c,'M-2,-77a6.500,6.500 0 1 0 13,0a6.500,6.500 0 1 0 -13,0M11,-77a5.500,5.500 0 1 0 11,0a5.500,5.500 0 1 0 -11,0M-2,-78L-13,-74',0,'#6a5a7a',1.9);
    hat(c,P);
  }
  if(P.flower)for(let i=0;i<10;i++){const a=i*TAU/10;at(c,1+Math.cos(a)*24,-73+Math.sin(a)*24,1,a+Math.PI/2,()=>D(c,'M0,8C-9,4 -8,-9 0,-9C8,-9 9,4 0,8Z','#ffdf3a',OUT,1.7));}
  // front arm
  arm(11,o.up?26:o.drink?24:17+w*6,o.up?-68:o.drink?-58:-24,sl);
  if(o.drink)at(c,27,-52,.62,-.9,()=>bottle(c,o.drink));
  if(P.bow){D(c,'M20,-46Q36,-28 20,-8',0,OUT,5);D(c,'M20,-46Q36,-28 20,-8',0,'#c98a4a',2.6);L(c,20,-46,20,-8,'#fff',1.2);}
  if(P.sword)D(c,'M18,-26L38,-52L42,-54L41,-49L22,-23Z','#d8e0ec',OUT,1.8);
  if(P.helmD){E(c,2,-74,29,29,'rgba(150,215,245,.38)',OUT,3);E(c,2,-74,29,29,0,'#d9a227',2);D(c,'M-18,-52Q2,-42 22,-52L20,-45Q2,-36 -17,-45Z','#d9a227',OUT,2);D(c,'M-16,-92Q-8,-101 2,-100',0,'#fff',3);}
  c.restore();
}
function eyeBig(c,x,y,r){E(c,x,y,r,r,'#fff',OUT,2);E(c,x+2,y+1,r*.45,r*.55,'#241612');}
function crown(c,x,y,s){at(c,x,y,s,0,()=>{D(c,'M-15,4L-18,-14L-8,-6L0,-19L8,-6L18,-14L15,4Q0,9 -15,4Z','#ffcf3a',OUT,2.2);E(c,0,-1,2.800,3.400,'#e0304a',OUT,1);});}
function hat(c,P){
  const k=P.hc||'#444466';
  switch(P.hat){
   case'wizard':D(c,'M-26,-86Q0,-78 27,-88L12,-94Q4,-120 -12,-134Q-10,-112 -14,-92Z',k,OUT,2.3);star(c,-3,-106,5,'#ffe07a',0);star(c,3,-93,3.5,'#ffe07a',0);break;
   case'witch':D(c,'M-14,-90Q-12,-112 -22,-130Q2,-126 13,-92Z',k,OUT,2.3);D(c,'M-32,-86Q0,-76 33,-90Q20,-96 12,-93Q0,-88 -14,-91Q-24,-92 -32,-86Z',k,OUT,2.3);D(c,'M-14,-94Q0,-89 12,-95L11,-101Q0,-95 -14,-100Z','#e0a82e',OUT,1.4);break;
   case'crown':crown(c,1,-93,1);break;
   case'helm':D(c,'M-21,-66C-26,-100 24,-104 22,-72L16,-86L-10,-84L-12,-62Z','#aab6c8',OUT,2.3);D(c,'M-2,-98Q-12,-118 -30,-108Q-22,-96 -8,-95Z','#c92f3a',OUT,2);break;
   case'hood':D(c,'M-18,-48C-34,-92 2,-112 23,-86Q10,-90 2,-84Q-10,-80 -8,-56Z',k,OUT,2.3);break;
   case'elf':D(c,'M-22,-82Q-20,-104 -34,-112Q8,-114 22,-86Q0,-92 -22,-82Z',k,OUT,2.3);E(c,-35,-112,4.500,4.500,'#ffe07a',OUT,1.6);break;
   case'bonnet':D(c,'M-22,-72C-30,-104 14,-106 20,-86Q6,-92 -6,-84Q-10,-78 -10,-68Z','#fffaf0',OUT,2.2);break;
   case'kerchief':D(c,'M-19,-86C-14,-104 14,-104 19,-88Q0,-94 -19,-86Z',k,OUT,2.1);D(c,'M-18,-86L-30,-82L-24,-92Z',k,OUT,1.8);break;
   case'feather':D(c,'M-25,-86Q0,-80 26,-90Q14,-108 -4,-106Q-18,-104 -25,-86Z',k,OUT,2.3);D(c,'M-10,-96Q-26,-120 -34,-116Q-30,-98 -12,-90Z','#e0502e',OUT,1.8);break;
   case'deer':D(c,'M-22,-82C-22,-106 20,-108 22,-86Q0,-94 -22,-82Z','#b58a52',OUT,2.3);D(c,'M20,-88L34,-82Q26,-78 16,-84ZM-22,-84L-32,-76Q-20,-74 -14,-80Z','#94683a',OUT,2);D(c,'M-8,-99L-6,-86M6,-101L8,-88M-16,-93L16,-94',0,'#94683a',1.6);break;
   case'pirate':D(c,'M-28,-84Q-20,-112 0,-106Q22,-112 28,-88Q0,-98 -28,-84Z','#2e2a3a',OUT,2.3);skull(c,0,-98,.5);D(c,'M-16,-86L22,-74',0,OUT,2);E(c,15,-77,6,6.500,'#1c1620',OUT,1);break;
   case'party':D(c,'M-12,-90L4,-126L16,-92Q2,-86 -12,-90Z','#e85be0',OUT,2.2);D(c,'M-7,-100L12,-103M-2,-111L8,-113',0,'#ffe07a',3.4);E(c,4,-127,5,5,'#7fdc4a',OUT,1.6);break;
   case'night':D(c,'M-21,-80Q-10,-112 -40,-96Q-44,-80 -38,-70Q-2,-122 21,-86Q0,-94 -21,-80Z','#6a8ad8',OUT,2.2);E(c,-38,-68,5,5,'#fff',OUT,1.7);break;
   case'top':D(c,'M-18,-88L-16,-122L16,-122L18,-88Z','#f4f1ea',OUT,2.2);for(const x of[-10,1,11])L(c,x,-120,x,-98,'#d8303a',4.6);D(c,'M-18,-97L18,-97L18,-90L-18,-90Z','#3a5fcf');D(c,'M-28,-87Q0,-79 29,-89Q0,-93 -28,-87Z','#3a5fcf',OUT,2.1);break;
   case'full':D(c,'M-21,-58L-21,-78Q-18,-102 2,-102Q24,-100 23,-78L22,-58Q2,-48 -21,-58Z','#b6c0cf',OUT,2.4);D(c,'M8,-101Q24,-98 23,-78L22,-58L10,-54Z','#8a96a8');D(c,'M-6,-78L22,-78M2,-68L2,-62M9,-68L9,-62M16,-68L16,-62',0,OUT,3.2);D(c,'M0,-101Q-8,-122 -26,-114Q-18,-104 -6,-100Z','#c92f3a',OUT,2);break;
  }
}
/* How each potion changes the drinker: figure overrides plus motion and particles. */
const tint=(P,col,o)=>({...P,skin:col,hair:shadeHex(col,-.25),top:shadeHex(col,-.12),bot:shadeHex(col,-.3),shoe:shadeHex(col,-.4),beard:P.beard?shadeHex(col,-.25):0,hc:shadeHex(col,-.2),...o});
const FX={
 love:{fx:'heart',hover:22}, invis:{alpha:.2,fx:'spark'}, dash:{speed:2.6,fx:'dust'}, suds:{fx:'bubble'},
 tonic:{m:P=>({...P,style:'mane',bald:0,hat:'',beard:P.robe?P.beard:P.hair})}, wolfy:{m:P=>({...P,fur:'#8a6a4c',hat:'',beard:0,style:'',ears:0}),fx:'dust'},
 wereman:{m:P=>({...P,skin:'#f0c8a0',fur:0,bald:0,hat:'',beard:0,stache:'#7a4526',hair:'#7a4526',brawny:1,robe:0,top:'#d8b48a',bot:'#4a5a7a'})},
 stink:{fx:'stink'}, aerial:{hover:64,fx:'spark'}, blast:{m:P=>tint(P,'#4a4048',{style:'',hat:''}),fx:'smoke',up:1}, rain:{cloud:1,fx:'rain'},
 bliz:{m:P=>tint(P,'#a9def5'),fx:'snow',cloud:2}, party:{m:P=>({...P,hat:'party'}),fx:'confetti',dance:1}, fizzy:{fx:'coin',hop:6},
 swamp:{m:P=>({...P,skin:'#5f9a4a',hair:'#2f6a3a',style:'long',hat:'',ears:1,beard:0,top:'#3f6a3a',bot:'#2c5030'}),fx:'drip'}, remover:{m:P=>({...P,bald:1,hat:'',beard:0,style:''})},
 dance:{dance:1,fx:'note',up:1}, barf:{m:P=>({...P,skin:'#b4d67a'}),fx:'drip'}, prince:{m:P=>({...P,frog:1,skin:'#6fc04a',style:'',beard:0}),hop:22}, shut:{m:P=>({...P,hat:'night'}),sleep:1,fx:'zzz'},
 brawny:{m:P=>({...P,brawny:1,robe:0}),scale:1.18,up:1}, tempest:{cloud:3,fx:'bolt',spin:1},
 cupid:{m:P=>({...P,wings:1,bow:1,hat:''}),hover:34,fx:'heart'}, granny:{m:P=>({...GODMOTHER,skin:P.skin,s:.86,top:'#b08ad0',bot:'#9a74bc'}),fx:'dust'}, diver:{m:P=>({...P,helmD:1,hat:'',style:''}),fx:'bubble',hover:14},
 detect:{m:P=>({...P,hat:'deer',cape:'#94683a'}),fx:'query'}, genie:{m:P=>({...P,genie:'#5a86e8',hat:'',robe:0,skin:'#7ab0f0',style:'bun'}),hover:16,fx:'spark'}, bunny:{m:P=>({...P,bunnyEars:1,hat:''}),hop:30},
 butter:{m:P=>({...P,flower:1,hat:'',style:'',beard:0}),fx:'petal'}, radio:{m:P=>({...P,skin:'#7fe04a',hair:'#2f5a1a',hat:'',brawny:1,robe:0,top:'#6a4a8c',beard:0}),scale:1.32,fx:'glow',up:1}, pirate:{m:P=>({...P,hat:'pirate',sword:1})},
 dad:{m:P=>({...P,hat:'',stache:'#5a3a22',glasses:1,tieArt:1,robe:0,top:'#f0ead8',bot:'#8a7a5a',beard:0,style:''})}, golden:{m:P=>tint(P,'#ffc83a'),fx:'spark'}, bath:{ball:1,hover:44,fx:'bubble'},
 voodoo:{m:P=>({...tint(P,'#c9a06a'),buttons:1,stitch:1}),fx:'smoke2',dance:1}, wisps:{fx:'wisp',alpha:.75}, slumber:{lie:1,sleep:1,fx:'zzz'}, patriot:{m:P=>({...P,hat:'top'}),fx:'firework',up:1},
 armor:{m:P=>({...P,hat:'full',top:'#aab6c8',bot:'#8a96a8',robe:0,cape:'#c92f3a',sword:1,beard:0,style:''}),fx:'spark'},
};
function cloud(c,x,y,k){ const f=k===3?'#4a5068':k===2?'#e4f2fa':'#93a4bc'; D(c,`M${x-26},${y}C${x-40},${y-16} ${x-18},${y-24} ${x-12},${y-18}C${x-6},${y-34} ${x+14},${y-30} ${x+15},${y-18}C${x+34},${y-24} ${x+38},${y-2} ${x+24},${y}Z`,f,OUT,2.2); }

/* ---------- interface symbols ---------- */
const ART_UI={
 coin:c=>{E(c,0,0,17,17,'#f5b82e',OUT,2.4);E(c,0,0,12,12,'#ffd95e','#b87a10',1.8);star(c,0,0,8,'#e89a16',0);D(c,'M-9,-9Q-4,-14 3,-13',0,'#fff8d0',2.6);},
 gem:c=>{D(c,'M-18,-5L-9,-15L9,-15L18,-5L0,17Z','#4fc3f7',OUT,2.4);D(c,'M-18,-5L-9,-15L-6,-5Z','#bff0ff');D(c,'M-6,-5L0,-15L6,-5Z','#e8fbff');D(c,'M6,-5L18,-5L0,17Z','#1f8fd0');D(c,'M-18,-5L18,-5M-6,-5L0,17L6,-5',0,'#12699c',1.4);},
 xp:c=>{star(c,0,1,20,'#ffc52e',OUT,2.6,5,.55);star(c,0,1,12,'#ffe48a',0,0,5,.55);},
 pop:c=>{D(c,'M-15,-1L-6,-1C-2,-6 0,-10 0,-17C5,-20 9,-13 6,-4L15,-4Q19,-2 16,3Q18,8 13,10Q13,16 7,16L-6,14L-15,14Z','#ffe0b8',OUT,2.4);D(c,'M-19,-3L-10,-3L-10,16L-19,16Z','#6a4ad0',OUT,2.2);D(c,'M6,3L14,3M5,9L12,9',0,'#c99a6a',1.8);},
 heart:c=>heart(c,0,1,15,'#e8304a',OUT,2.4), heart0:c=>heart(c,0,1,15,'#b9a98c',OUT,2.4),
 lock:c=>{D(c,'M-8,-3L-8,-10C-8,-20 8,-20 8,-10L8,-3',0,OUT,7);D(c,'M-8,-3L-8,-10C-8,-20 8,-20 8,-10L8,-3',0,'#b8bcc8',3.4);RR(c,-13,-4,26,20,4,'#f2bd3a',OUT,2.4);E(c,0,4,3,3,OUT);L(c,0,5,0,10,OUT,2.8);},
 main:c=>{D(c,'M-15,-16Q-18,-20 -10,-19L12,-19L12,14Q12,19 6,18L-14,18Q-10,16 -12,12Z','#fff0c8',OUT,2.4);D(c,'M-7,-10L7,-10M-7,-4L6,-4M-7,2L2,2',0,'#b0824a',2);D(c,'M-3,14Q4,-8 20,-20Q20,-4 3,8Z','#7ab6e8',OUT,2);L(c,-3,14,10,-6,OUT,1.6);},
 edit:c=>{at(c,0,0,1,.78,()=>{RR(c,-3,-8,6,28,2,'#b0703a',OUT,2);RR(c,-12,-18,24,11,2,'#9aa6b8',OUT,2.3);});at(c,0,0,1,-.78,()=>{RR(c,-3,-6,6,26,2,'#5a6a80',OUT,2);D(c,'M-8,-20L-8,-10Q0,-4 8,-10L8,-20L3,-20L3,-13L-3,-13L-3,-20Z','#c3ccd9',OUT,2);});},
 shop:c=>{D(c,'M-7,-8C-7,-22 7,-22 7,-8',0,OUT,5);D(c,'M-7,-8C-7,-22 7,-22 7,-8',0,'#f1e6cf',2);D(c,'M-14,-9L14,-9L17,18L-17,18Z','#d8304a',OUT,2.4);D(c,'M7,-9L14,-9L17,18L9,18Z','#a81f38');at(c,-1,15,.56,0,()=>bottle(c,'fizzy'));},
 social:c=>{at(c,-9,56,.72,0,()=>person(c,LOOKS[6],{}));at(c,10,58,.72,0,()=>person(c,LOOKS[12],{}));},
 book:c=>{D(c,'M-20,-14Q-9,-20 0,-12Q9,-20 20,-14L20,14Q9,8 0,16Q-9,8 -20,14Z','#a8683a',OUT,2.4);D(c,'M-16,-13Q-8,-17 0,-9Q8,-17 16,-13L16,10Q8,6 0,12Q-8,6 -16,10Z','#fff6dc',OUT,1.6);D(c,'M0,-9L0,12M-12,-7L-4,-5M-12,-1L-4,1M4,-5L12,-7M4,1L12,-1',0,'#b0824a',1.7);},
 set:c=>{for(let i=0;i<8;i++)at(c,0,0,1,i*TAU/8,()=>RR(c,-4,-19,8,10,2,'#9aa6b8',OUT,2));E(c,0,0,13,13,'#9aa6b8',OUT,2.3);E(c,0,0,5.500,5.500,'#5a3a22',OUT,2);},
 help:c=>{E(c,0,0,18,18,'#5a9ae0',OUT,2.4);D(c,'M-6,-5C-6,-14 7,-13 6,-5C6,0 0,0 0,4',0,'#fff',4.4);E(c,0,10.500,2.800,2.800,'#fff');},
 bang:c=>{E(c,0,0,19,19,'#f6ead0',OUT,2.4);E(c,0,0,15,15,0,'#c9a46a',1.6);D(c,'M-4,-12L6,-13L3,3L-2,3Z','#d8261c',OUT,1.5);E(c,0,9,3.400,3.200,'#d8261c',OUT,1.4);},
 gift:c=>{RR(c,-15,-6,30,22,2,'#ffc02e',OUT,2.4);RR(c,-18,-12,36,9,2,'#ffd45e',OUT,2.2);RR(c,-3.500,-12,7,28,0,'#d8304a',OUT,1.5);D(c,'M0,-12C-16,-14 -10,-26 0,-14C10,-26 16,-14 0,-12Z','#d8304a',OUT,2);},
 trash:c=>{D(c,'M-13,8Q-18,-4 -6,-8Q-2,-16 7,-9Q17,-6 13,6Q6,13 -13,8Z','#cfc4ae',OUT,2.2);D(c,'M-7,-2L0,2L6,-4M-3,6L3,5',0,'#8a7a62',1.8);D(c,'M8,3Q18,-2 20,7Q13,13 8,3Z','#c98a4a',OUT,1.7);},
 home:c=>{D(c,'M-13,-2L-13,17L13,17L13,-2Z','#e8c088',OUT,2.3);D(c,'M-20,0L0,-19L20,0Z','#3f8fb8',OUT,2.4);RR(c,-4,4,9,13,2,'#8a4f28',OUT,1.8);},
 bag:c=>{D(c,'M-9,-12C-22,2 -18,18 0,18C18,18 22,2 9,-12Z','#a8683a',OUT,2.4);D(c,'M-10,-17Q0,-11 10,-17L8,-9L-8,-9Z','#c08a4a',OUT,2);L(c,-9,-9,9,-9,'#f2bd3a',3);},
 save:c=>{RR(c,-16,-12,32,28,3,'#8a4f28',OUT,2.4);D(c,'M-16,-3L16,-3',0,'#f2bd3a',4);D(c,'M-16,-12Q0,-24 16,-12Z','#a8683a',OUT,2.4);RR(c,-4,-6,8,9,2,'#f2bd3a',OUT,1.7);},
 check:c=>{E(c,0,0,17,17,'#5ab83a',OUT,2.4);D(c,'M-8,0L-2,7L9,-7',0,'#fff',5);},
 cloud:c=>{at(c,0,8,.62,0,()=>cloud(c,0,0,1));for(const x of[-11,0,11])L(c,x+2,11,x-2,19,'#4f9ae8',3.4);},
 full:c=>{RR(c,-19,-14,38,28,4,'#7ab6e8',OUT,2.4);D(c,'M-13,-3L-13,-9L-6,-9M13,-3L13,-9L6,-9M-13,3L-13,9L-6,9M13,3L13,9L6,9',0,'#fff',3.4);},
 bubbleq:c=>D(c,'M0,0',0,0),
};

/* ---------- auto-fitted icons ---------- */
const iconCache={}; let iconPad;
function drawKey(c,key){
  const i=key.indexOf(':'),k=key.slice(0,i),v=key.slice(i+1);
  if(k==='pot')bottle(c,v); else if(k==='ing')ART_ING[v](c); else if(k==='item')drawItem(c,v,{liq:cat(v).cat==='cauldron'?'#8be05a':0});
  else if(k==='ui')ART_UI[v](c); else if(k==='who')person(c,LOOKS[v],{happy:1}); else if(k==='keep')person(c,KEEPERS[v],{happy:1}); else if(k==='god')person(c,GODMOTHER,{happy:1});
  else if(k==='wall'){c.save();c.translate(-60,0);wallTex(c,v,3,0);c.strokeStyle=OUT;c.lineWidth=2.4;c.strokeRect(0,-WALLH,120,WALLH);c.restore();}
  else if(k==='floor'){c.save();c.scale(.6,.6);c.translate(0,-60);drawFloor(c,3,v,['#4a7a3a']);c.restore();}
  else if(k==='door')drawDoor(c,v);
  else if(k==='sky'){c.save();c.beginPath();c.roundRect(-75,-110,150,110,8);c.clip();c.translate(-75,-110);drawBackdrop(c,150,110,{clear:'sunny',random:'dusk',rainbow:'sunny',petals:'sunny',leaves:'autumn'}[v]||'night',1);if(v==='random'){c.font='900 70px Coustard, serif';c.textAlign='center';c.lineWidth=9;c.lineJoin='round';c.strokeStyle=OUT;c.strokeText('?',75,80);c.fillStyle='#ffe07a';c.fillText('?',75,80);c.textAlign='left';}else{drawWeather(c,150,110,v,8.12,0);drawWeather(c,150,110,v,8.12,1);}c.restore();}
  else if(k==='back'){c.save();c.beginPath();c.roundRect(-75,-110,150,110,8);c.clip();c.translate(-75,-110);drawBackdrop(c,150,110,v,1);c.restore();}
}
function icon(key){
  if(iconCache[key])return iconCache[key];
  if(!iconPad){iconPad=document.createElement('canvas');iconPad.width=480;iconPad.height=600;}
  const c=iconPad.getContext('2d',{willReadFrequently:true});c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,480,600);c.setTransform(3,0,0,3,240,440);drawKey(c,key);
  const d=c.getImageData(0,0,480,600).data;let x0=480,y0=600,x1=0,y1=0;
  for(let y=0;y<600;y+=2)for(let x=0;x<480;x+=2)if(d[(y*480+x)*4+3]>90){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const o=document.createElement('canvas');o.width=x1-x0+6;o.height=y1-y0+6;o.getContext('2d').drawImage(iconPad,3-x0,3-y0);
  return iconCache[key]=o;
}
/* Fill every <canvas data-ic="kind:id"> under root. data-crop="1" shows head and shoulders. */
function paint(root){
  root.querySelectorAll('canvas[data-ic]').forEach(e=>{
    if(e.dataset.done===e.dataset.ic)return; e.dataset.done=e.dataset.ic;
    const w=+e.dataset.w||48,h=+e.dataset.h||w,r=2;e.width=w*r;e.height=h*r;e.style.width=w+'px';e.style.height=h+'px';
    const im=icon(e.dataset.ic),c=e.getContext('2d');c.imageSmoothingQuality='high';
    if(e.dataset.crop){const s=w*r/Math.min(im.width,190);c.drawImage(im,(w*r-im.width*s)/2,2,im.width*s,im.height*s);}
    else{const s=Math.min(w*r/im.width,h*r/im.height);c.drawImage(im,(w*r-im.width*s)/2,(h*r-im.height*s)/2,im.width*s,im.height*s);}
  });
}
const ic=(key,w,h,x)=>`<canvas data-ic="${key}" data-w="${w||24}" data-h="${h||w||24}" ${x||''} aria-hidden="true"></canvas>`;

/* ---------- room shell: floor, walls, door, backdrop ---------- */
const WALLH=132;
function drawFloor(c,N,kind,moss){
  // slab edge and lawn
  const g=isoP=>isoP;
  PG(c,[[0,-14],[N*40+34,N*20],[0,N*40+22],[-N*40-34,N*20]],moss[0],shadeHex(moss[0],-.35),3);
  PG(c,[[-N*40,N*20],[0,N*40],[0,N*40+9],[-N*40,N*20+9]],'#6b4a34',OUT,2);PG(c,[[N*40,N*20],[0,N*40],[0,N*40+9],[N*40,N*20+9]],'#4f3324',OUT,2);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    c.save();c.translate((x-y)*40,(x+y+1)*20);
    const T=[[0,-20],[40,0],[0,20],[-40,0]],h=((x*73^y*151)*2654435761>>>0)%7/7, mid=Math.max(Math.abs(x-(N-1)/2),Math.abs(y-(N-1)/2));
    let a,ln;
    if(kind==='wood'){const dark=mid<N/2-1&&((x+y)%2===0||mid<1.6);a=shadeHex(dark?'#8f5f3c':'#c69a6c',(h-.5)*.12);ln='#7a4f30';PG(c,T,a);for(let i=1;i<4;i++){const k=i*10;L(c,-40+k,k/2,k,-20+k/2,shadeHex(a,-.16),1.1);}L(c,-20+h*24,-10+4,-14+h*24,-3,shadeHex(a,-.25),1.1);}
    else if(kind==='check'){a=(x+y)%2?'#f2ead8':'#4b4658';PG(c,T,a);PG(c,[[0,-20],[40,0],[34,0],[0,-17]],'rgba(255,255,255,.18)');ln='#322c3c';}
    else if(kind==='cobble'){PG(c,T,'#6b6672');for(const[p,q,r]of[[0,-11,11],[-18,-1,11],[17,0,12],[0,9,11]])E(c,p,q,r,r*.52,shadeHex('#a39cab',(h-.5)*.25+(p>0?-.06:.04)),'#4d4854',1.2);}
    else if(kind==='honey'){a=(x+y)%2?'#e0aa58':'#d2953f';PG(c,T,a);PG(c,[[0,-12],[24,0],[0,12],[-24,0]],shadeHex(a,.18),'#a56a22',1.2);ln='#a56a22';}
    else if(kind==='violet'){const path=Math.abs(x-(N>>1))<1||Math.abs(y-(N>>1))<1;a=path?'#a45ac4':shadeHex('#6b6878',(h-.5)*.14);PG(c,T,a);if(path)PG(c,[[0,-13],[26,0],[0,13],[-26,0]],0,'#c78be2',1.5);ln='#443f52';}
    else{a=shadeHex('#8d9a86',(h-.5)*.2);PG(c,T,a);ln='#4f6a3a';if(h>.5){D(c,'M-26,-2q5,-8 9,0q5,-5 7,2q-9,5 -16,-2Z','#6aa544');}}
    if(ln)PG(c,T,0,ln,1);
    c.restore();
  }
}
function wallTex(c,kind,N,side){ // flat coords: x 0..N*40, y -WALLH..0
  const W=N*40,H=WALLH,sh=side?-.16:0,F=(h)=>shadeHex(h,sh);
  const fill=f=>{c.fillStyle=F(f);c.fillRect(0,-H,W,H);};
  if(kind==='plank'){for(let i=0;i<N*2;i++){const k=((i*37)%5)/5;c.fillStyle=F(shadeHex('#a87850',(k-.5)*.22));c.fillRect(i*20,-H,20,H);L(c,i*20,-H,i*20,0,F('#5e3a22'),1.7);E(c,i*20+10,-30-k*70,2.600,5,0,F('#7a5030'),1.2);}}
  else if(kind==='plaster'){fill('#f0dcb4');for(let i=0;i<N*2;i++)D(c,`M${i*20+4},${-24-(i*53)%90}q6,-4 12,0`,0,F('#d9bf8e'),1.8);for(let i=0;i<=N;i+=2){c.fillStyle=F('#8a5a34');c.fillRect(i*40-5,-H,10,H);}}
  else if(kind==='green'){fill('#7fae5c');c.fillStyle=F('#6b9a4a');for(let i=0;i<N*2;i++)c.fillRect(i*20,-H,10,H);}
  else if(kind==='pink'){fill('#e88fb4');for(let y=0;y<4;y++)for(let i=0;i<N*2;i++){const x=i*20+(y%2)*10,q=-H+18+y*30;D(c,`M${x},${q-9}q7,7 0,16q-7,-9 0,-16Z`,F('#f4b4cf'));E(c,x,q+10,2,2,F('#c96490'));}}
  else if(kind==='stone'){fill('#8f8c9a');for(let y=0;y<7;y++)for(let i=-1;i<N*1.4;i++){const x=i*30+(y%2)*15,k=((i*31+y*17)%5+5)%5/5;RR(c,x+1,-H+y*19+1,28,17,3,F(shadeHex('#a9a6b4',(k-.5)*.18)),F('#63606e'),1.2);}}
  else if(kind==='night'){fill('#2b2f66');for(let i=0;i<N*5;i++){const x=(i*67)%W,y=-H+8+(i*41)%(H-22);i%3?E(c,x,y,1.400,1.400,F('#cfd6ff')):star(c,x,y,4.500,F('#ffe07a'),0);}}
  else{fill('#fbe6ee');c.save();c.beginPath();c.rect(0,-H,W,H);c.clip();for(let i=-6;i<N*2;i++)PG(c,[[i*22,0],[i*22+10,0],[i*22+H*.6+10,-H],[i*22+H*.6,-H]],F('#f07a9c'));c.restore();}
  if(kind!=='plank'&&kind!=='stone'){c.fillStyle=F('#8a5a34');c.fillRect(0,-12,W,12);L(c,0,-12,W,-12,OUT,1.6);}
  c.fillStyle='rgba(40,16,20,.13)';c.fillRect(0,-H,W,14);
}
function drawDoor(c,k){ // flat, origin bottom centre
  const S={oak:'#8a4f28',red:'#c0342e',round:'#4f8a4a',iron:'#6a7080',star:'#4a3a9c'}[k];
  const d=k==='round'?'M-24,0L-24,-44C-24,-98 24,-98 24,-44L24,0Z':'M-23,0L-23,-78Q0,-98 23,-78L23,0Z';
  D(c,d,S,OUT,3);c.save();c.clip(pcache[d]);
  if(k!=='round')for(const x of[-11,0,11])L(c,x,0,x,-96,shadeHex(S,-.25),1.8);else E(c,0,-52,14,14,'#ffe9a0',OUT,2.4),L(c,0,-66,0,-38,OUT,2),L(c,-14,-52,14,-52,OUT,2);
  c.restore();
  if(k==='star'){star(c,0,-58,12,'#ffe07a',OUT,2);star(c,-11,-32,5,'#ffe07a',0);star(c,11,-26,5,'#ffe07a',0);}
  if(k==='iron')for(const y of[-20,-46,-72])for(const x of[-17,-6,6,17])E(c,x,y,2.200,2.200,'#b8c0d0',OUT,1);
  if(k==='oak'||k==='red')for(const y of[-18,-68])L(c,-22,y,8,y,'#4a4650',4.500);
  E(c,15,-38,3.600,3.600,'#f2bd3a',OUT,1.6);
}
function drawBackdrop(c,w,h,k,t){
  const G={night:['#0d1b4c','#24489a'],dusk:['#4a2a6c','#f08a7a'],forest:['#0f3a3a','#3f8a5a'],snow:['#3a5a9c','#bcd8f0'],candy:['#7a3a9c','#ffb0d0'],sunny:['#4aa6ec','#c8ecff'],sea:['#3f9fe0','#d8f2ff'],autumn:['#7a4a7c','#ffc07a'],grave:['#1c1636','#54607c'],castle:['#4a3a8c','#f8a8b8']}[k];
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,G[0]);g.addColorStop(1,G[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
  const day=k==='sunny'||k==='sea';if(!day)for(let i=0;i<60;i++){const x=(i*197.3)%w,y=(i*91.7)%(h*.8),a=.45+.4*Math.sin(t*1.3+i*2.1);c.globalAlpha=k==='forest'?a*.5:a*.85;i%9?E(c,x,y,1.300,1.300,'#fff'):star(c,x,y,5,'#fff6c8',0,0,4,.28);}
  c.globalAlpha=1;const m=Math.min(w,h);
  if(day){E(c,w*.84,h*.2,m*.13,m*.13,'rgba(255,240,150,.4)');E(c,w*.84,h*.2,m*.085,m*.085,'#ffe25a');for(let i=0;i<4;i++){const x=((i*.31+.08+t*.004)%1.3-.15)*w,y=h*(.13+.09*(i%3)),q=m*.0016;at(c,x,y,q,0,()=>D(c,'M-44,14C-66,12 -60,-14 -38,-12C-32,-36 6,-38 14,-18C36,-28 58,2 40,14Z','rgba(255,255,255,.9)'));}}
  if(k==='grave'){E(c,w*.84,h*.2,m*.1,m*.1,'rgba(230,245,190,.25)');E(c,w*.84,h*.2,m*.08,m*.08,'#eaf2c0');}
  if(k==='night'||k==='dusk'){E(c,w*.84,h*.2,m*.085,m*.085,k==='dusk'?'#ffe0b0':'#fdf3cf');E(c,w*.84+m*.03,h*.2-m*.012,m*.072,m*.072,k==='dusk'?'#8a4a7c':'#142a66');}
  const hill=(y,f,a,q)=>{c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+40;x+=40)c.lineTo(x,h*y+Math.sin(x/w*7+q)*h*a);c.lineTo(w,h);c.closePath();c.fillStyle=f;c.fill();};
  const F={night:['#1c3f7c','#173461'],dusk:['#9a4a7c','#6c3468'],forest:['#1f5f44','#174a36'],snow:['#dcebf8','#f6fbff'],candy:['#e884b8','#c85a9c'],sunny:['#8fd060','#6fb848'],sea:['#2f86c8','#f2dca0'],autumn:['#b8602c','#8c4422'],grave:['#38405c','#262c44'],castle:['#8a5a9c','#5f7c52']}[k];
  if(k==='castle')at(c,w*.2,h*.74,m*.0042,0,()=>{const q='#7a5aa0';D(c,'M-52,10L-52,-46L-34,-46L-34,-34L-16,-34L-16,-70L14,-70L14,-34L32,-34L32,-52L50,-52L50,10Z',q);D(c,'M-56,-46L-43,-76L-30,-46ZM-20,-70L-1,-112L18,-70ZM28,-52L41,-80L54,-52Z','#c8608c');D(c,'M-1,-112L-1,-124L12,-119L-1,-115',"#ffd84a");for(const[x,y]of[[-43,-32],[-6,-54],[5,-54],[41,-38],[-22,-18],[20,-18]])RR(c,x-3,y,6,11,3,'#ffe28a');RR(c,-9,-14,16,26,8,'#4a3568');});
  if(k==='sea'){c.fillStyle=F[0];c.fillRect(0,h*.68,w,h);for(let i=0;i<16;i++){const x=((i*.17+t*.012*(1+i%3))%1.1)*w,y=h*(.7+.011*(i%8));L(c,x-14,y,x+14,y,'rgba(255,255,255,.4)',2);}at(c,w*(.16+.02*Math.sin(t*.2)),h*.69,m*.0016,Math.sin(t)*.04,()=>{D(c,'M-34,0L34,0L22,16L-24,16Z','#a8502c',OUT,2.4);L(c,0,0,0,-58,OUT,3);D(c,'M3,-56L32,-8L3,-8Z','#fff6e0',OUT,2);D(c,'M-3,-46L-24,-8L-3,-8Z','#ff8a7a',OUT,2);});}
  else hill(.72,F[0],.04,1);
  for(let i=0;i<Math.ceil(w/90)+1;i++){const x=i*90+((i*53)%40),y=h*.79,s=(.8+((i*29)%10)/14)*Math.min(1,h/360);
    if(k==='forest'||k==='snow'||k==='night')at(c,x,y,s,0,()=>D(c,'M0,-90L26,-46L14,-48L34,-10L-34,-10L-14,-48L-26,-46Z',shadeHex(F[1],k==='snow'?-.22:-.12)));
    if(k==='sunny'||k==='autumn'){const f=k==='sunny'?['#4f9a3a','#5cab44']:['#e07a26','#d0482a','#eda832'];at(c,x,y,s*.95,0,()=>{RR(c,-5,-36,10,34,2,'#6b4228');E(c,0,-56,30,32,f[i%f.length]);E(c,-9,-64,13,12,shadeHex(f[i%f.length],.16));});}
    if(k==='grave'){if(i%3===1)at(c,x,y+6,s*1.1,0,()=>D(c,'M-3,0L-4,-34L-22,-54M-4,-40L4,-70L16,-84M0,-54L18,-60M-14,-46L-16,-62',0,'#17192c',5));else at(c,x,y+h*.03,s*1.05,(i%5-2)*.05,()=>{i%2?D(c,'M-13,2L-13,-24Q0,-42 13,-24L13,2Z','#78809c'):D(c,'M-4,2L-4,-18L-14,-18L-14,-26L-4,-26L-4,-38L4,-38L4,-26L14,-26L14,-18L4,-18L4,2Z','#69718e');});}
    if(k==='candy'&&i%2)at(c,x,y,s,0,()=>{c.fillStyle='#fff';c.fillRect(-4,-60,8,60);E(c,0,-72,24,24,'#ff6fa5');E(c,0,-72,14,14,'#fff');E(c,0,-72,6,6,'#ff6fa5');});}
  hill(.8,F[1],.03,3);
}

/* Weather. Every flake and drop is worked out from the clock, so there is nothing to simulate or store.
   front=0 paints the sky behind the shop, front=1 paints what falls in front of it. */
const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function drawWeather(c,w,h,k,t,front){
  if(k==='clear'||k==='random')return; const n=Math.round(clamp01(w*h/9e5)*70+18),fr=v=>v-Math.floor(v),wet=k==='rain'||k==='storm';
  const each=(m,f)=>{for(let i=0;i<m;i++)f(i,fr(i*.6180+.13),fr(i*.7549+.4));}, off=front?.37:0;
  if(wet){ if(!front){c.fillStyle=k==='storm'?'rgba(16,20,44,.42)':'rgba(40,56,90,.22)';c.fillRect(0,0,w,h);
      if(k==='storm'){const u=t%11,b=Math.floor(t/11);if(u<.5){const x=w*(.12+.76*fr(b*.618)),y=h*.62;c.globalAlpha=1-u*2;c.beginPath();c.moveTo(x,0);for(let i=1;i<7;i++)c.lineTo(x+(i%2?1:-1)*w*.025*(1+fr(b*.3+i*.4)),y*i/6);fs(c,0,'rgba(190,210,255,.5)',9);fs(c,0,'#fffbe0',3.4);c.globalAlpha=1;if(!calm){c.fillStyle='rgba(220,230,255,'+(.2*(1-u*2)).toFixed(3)+')';c.fillRect(0,0,w,h);}}}}
    const m=k==='storm'?n*1.6:n,sl=k==='storm'?.26:.1; c.beginPath(); each(m,(i,a,b)=>{const s=(k==='storm'?1.5:1.05)+a*.5,y=fr(b+off+t*s)*(h+40)-20,x=fr(a+off+i*.013)*(w+h*sl)-y*sl,l=13+a*9;c.moveTo(x,y);c.lineTo(x-l*sl,y+l);}); fs(c,0,front?'rgba(190,222,255,.5)':'rgba(170,205,250,.65)',1.7); return; }
  if(k==='snow'){ c.fillStyle='#fff';c.globalAlpha=front?.8:.95;c.beginPath();each(n*1.3,(i,a,b)=>{const y=fr(b+off+t*(.05+a*.05))*(h+20)-10,x=fr(a+off+i*.013)*w+Math.sin(t*.9+i)*16,r=1.4+fr(i*.37)*2.3;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);});c.fill();c.globalAlpha=1;return; }
  if(k==='leaves'||k==='petals'){ const col=k==='leaves'?['#e8872a','#d0482a','#f0b83a','#a8622a']:['#ffc4da','#ff9fc4','#ffe4ee']; each(n*.55,(i,a,b)=>{const y=fr(b+off+t*(.045+a*.045))*(h+40)-20,x=fr(a+off+i*.013+t*.012)*(w+60)-30+Math.sin(t+i)*24,q=.75+b*.5;c.save();c.translate(x,y);c.rotate(t*(.6+a)+i);c.scale(q,q*(.45+.55*Math.abs(Math.sin(t*1.4+i))));D(c,k==='leaves'?'M-9,0Q-3,-8 9,0Q-3,8 -9,0Z':'M0,7C-7,2 -6,-7 0,-4C6,-7 7,2 0,7Z',col[i%col.length],k==='leaves'?'rgba(59,33,20,.55)':'rgba(190,80,130,.45)',1.1);c.restore();});return; }
  if(k==='fireflies'){ each(n*.4,(i,a,b)=>{const x=fr(a+off)*w+Math.sin(t*.5+i*2)*34,y=h*(.25+.7*fr(b+off))+Math.cos(t*.4+i*3)*26,g=Math.max(0,Math.sin(t*1.5+i*1.7));c.globalAlpha=g*.35;E(c,x,y,10,10,'#e8ff7a');c.globalAlpha=g;E(c,x,y,2.6,2.6,'#fbffc8');});c.globalAlpha=1;return; }
  if(k==='fog'){ for(let i=0;i<6;i++){const rw=w*.42+110,x=fr(i*.29+off+t*.008*(1+i%3*.5))*(w+rw*2)-rw,y=h*(.42+.1*i)-(front?0:h*.12),g=c.createRadialGradient(0,0,0,0,0,rw);g.addColorStop(0,`rgba(226,232,244,${front?.24:.5})`);g.addColorStop(1,'rgba(226,232,244,0)');c.save();c.translate(x,y);c.scale(1,.24);c.fillStyle=g;c.fillRect(-rw,-rw,rw*2,rw*2);c.restore();}return; }
  if(front)return;
  if(k==='stars'){ for(let i=0;i<5;i++){const T=3.4+i*.9,u=(t+i*1.3)%T,b=Math.floor((t+i*1.3)/T);if(u>1.1)continue;const q=u/1.1,x=w*fr(b*.618+i*.23)+q*w*.26,y=h*.42*fr(b*.37+i*.41)+q*h*.17,l=Math.min(110,w*.2),g=c.createLinearGradient(x,y,x-l,y-l*.45);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=Math.sin(q*Math.PI);L(c,x,y,x-l,y-l*.45,g,2.8);star(c,x,y,6,'#fff6c0',0,0,4,.34);}c.globalAlpha=1;return; }
  if(k==='rainbow'){ const r=h*.7,y=h*.85,bw=r*.028;c.globalAlpha=.72+.08*Math.sin(t*.6);['#ff5a5a','#ff9d3a','#ffe04a','#5ed06a','#4aa8ff','#8a6af0'].forEach((f,i)=>{c.beginPath();c.arc(w/2,y,r-i*bw,Math.PI,TAU);c.strokeStyle=f;c.lineWidth=bw+1;c.stroke();});c.globalAlpha=1; }
}
const clamp01=v=>Math.max(0,Math.min(1,v));
