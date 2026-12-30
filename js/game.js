'use strict';
/* State, saving, simulation, rendering and input. S is saved; R is what is happening right now. */
const SAVE='pocketpotions-save-v1', DOORY=4;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let S=null, storageOK=true;
const R={t:0,cust:[],drops:[],parts:[],floats:[],pets:{},keeper:{x:3.5,y:5.5,path:[]},spawn:2,cam:{x:0,y:0,z:1},edit:0,sel:null,ask:null,visit:null,dirty:1,playing:0,q:2};
const V=()=>R.visit||S;

/* ---------- save data ---------- */
const NEWS=2;   // raise this when there is something to announce to people who already have a shop
function newGame(){ return {v:1,name:'My Potion Shop',look:0,coins:800,gems:6,xp:0,pop:20,N:7,wall:'plank',floor:'wood',door:'oak',back:'night',sky:'clear',
  have:{wall:['plank'],floor:['wood'],door:['oak'],back:['night'],sky:['clear','random']},next:10,
  items:[{i:1,t:'cauldron',x:3,y:3},{i:2,t:'table',x:5,y:1},{i:3,t:'p_thorn',x:1,y:1,at:0},{i:4,t:'window',w:0,x:2},{i:5,t:'portrait',w:1,x:3}],
  inv:{},ing:{},brewed:{},done:{},prog:{},stats:{served:0,brews:0,bottled:0,took:0},karma:0,gifts:{},friends:[],daily:'',tut:0,
  gen:[],gid:0,goals:0,day:{d:'',g:[]},week:{d:'',g:[]},gdays:0,book:{},bookd:{},stars:0,tro:0,news:NEWS,cv:CURVE,loc:'home',rooms:{},deeds:{},
  set:{pace:'quick',spoil:0,sfx:1,music:1,wx:1},last:Date.now()}; }
const num=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?clamp(v,a,b):d;};
const str=(v,n)=>String(v==null?'':v).slice(0,n);
function cleanItems(list,N){
  const out=[]; let id=1;
  for(const o of Array.isArray(list)?list.slice(0,300):[]){
    if(!o||!own(CAT,o.t))continue; const a=cat(o.t),n={i:id++,t:o.t,x:Math.floor(num(o.x,0,N-1,0))};
    if(a.cat==='wall')n.w=o.w?1:0; else n.y=Math.floor(num(o.y,0,N-1,0));
    if(o.f)n.f=1; if(o.at)n.at=num(o.at,0,4e12,0); if(o.hatch)n.hatch=num(o.hatch,0,4e12,0);
    if(o.b&&own(POT,o.b.p))n.b={p:o.b.p,s:o.b.s==='stir'?'stir':'brew',n:num(o.b.n,0,3,0),a:num(o.b.a,0,4e12,0),e:num(o.b.e,0,4e12,0)};
    if(o.q&&own(POT,o.q.p)&&num(o.q.n,0,9999,0)>0)n.q={p:o.q.p,n:Math.floor(num(o.q.n,1,9999,1)),c:Math.floor(num(o.q.c,0,1e6,0)),x:Math.floor(num(o.q.x,0,1e5,0))};
    out.push(n);
  } return out;
}
function cleanRoom(o){ const N=Math.floor(num(o.N,7,14,7)), g=(T,v,d)=>own(T,v)?v:d;
  return {name:str(o.name,28)||'A Potion Shop',look:Math.floor(num(o.look,0,KEEPERS.length-1,0)),lvl:Math.floor(num(o.lvl,1,999,1)),stars:Math.floor(num(o.stars,0,999,0)),N,wall:g(WALLS,o.wall,'plank'),floor:g(FLOORS,o.floor,'wood'),door:g(DOORS,o.door,'oak'),back:g(BACKS,o.back,'night'),sky:g(WEATHER,o.sky,'clear'),items:cleanItems(o.items,N)}; }
const cleanMap=(m,T,max)=>{const o={};if(m&&typeof m==='object')for(const k in m)if(own(T,k)){const v=Math.floor(num(m[k],0,max,0));if(v)o[k]=v;}return o;};
function convertXp(x,cv){ if(cv===CURVE)return x; const E=l=>Math.round(xpEarly(l));let l=1;while(E(l+1)<=x)l++; const k=(x-E(l))/(E(l+1)-E(l));return xpFor(l)+Math.floor(k*(xpFor(l+1)-xpFor(l))); }   // same level, same share of the way to the next
const ROOM=['items','next','N','wall','floor','door','back','sky','pop'];   // what each shop has of its own; everything else is shared
function cleanShop(o){ const r=cleanRoom(o),s={last:num(o.last,0,4e12,Date.now())}; r.next=r.items.length+1;r.pop=num(o.pop,0,1e5,20);for(const k of ROOM)s[k]=r[k];return s; }
function cleanSave(o){
  if(!o||typeof o!=='object'||!Array.isArray(o.items))return null;
  const b=newGame(), r=cleanRoom(o), s={...b,...r}; delete s.lvl; s.next=s.items.length+1;
  s.coins=Math.floor(num(o.coins,0,1e9,0));s.gems=Math.floor(num(o.gems,0,1e6,0));s.xp=convertXp(Math.floor(num(o.xp,0,1e8,0)),o.cv);s.cv=CURVE;s.pop=num(o.pop,0,1e5,20);s.karma=Math.floor(num(o.karma,0,1e6,0));
  const T={wall:WALLS,floor:FLOORS,door:DOORS,back:BACKS,sky:WEATHER};
  for(const k in T)s.have[k]=[...new Set([...b.have[k],...(Array.isArray(o.have&&o.have[k])?o.have[k]:[]).filter(v=>own(T[k],v)),s[k]])];
  s.inv=cleanMap(o.inv,CAT,999);s.ing=cleanMap(o.ing,ING,1e5);s.brewed=cleanMap(o.brewed,POT,1e6);
  const Q=Object.fromEntries(QUESTS.map(q=>[q[0],1]));s.done=cleanMap(o.done,Q,1);s.prog=cleanMap(o.prog,Q,1e6);
  for(const k in s.stats)s.stats[k]=Math.floor(num(o.stats&&o.stats[k],0,1e9,0));
  s.gen=(Array.isArray(o.gen)?o.gen:[]).slice(0,3).map(cleanGen).filter(Boolean); s.gid=Math.floor(num(o.gid,0,1e9,0));s.goals=Math.floor(num(o.goals,0,1e9,0));
  for(const g of s.gen){const v=Math.floor(num(o.prog&&o.prog[g.id],0,1e9,0));if(v)s.prog[g.id]=v;}
  for(const k of['day','week']){const w=o[k]||{};s[k]={d:str(w.d,10),g:(Array.isArray(w.g)?w.g:[]).slice(0,3).map(cleanGoal).filter(Boolean)};}
  s.gdays=Math.floor(num(o.gdays,0,1e6,0));s.book=cleanMap(o.book,POT,FULLBOOK);s.bookd=cleanMap(o.bookd,POT,1);s.tro=Math.floor(num(o.tro,0,1e4,0));s.news=Math.floor(num(o.news,0,NEWS,0));
  s.rooms={};s.loc='home';if(o.rooms&&typeof o.rooms==='object')for(const k in SHOPS)if(own(o.rooms,k)&&o.rooms[k]&&Array.isArray(o.rooms[k].items)&&k!==o.loc)s.rooms[k]=cleanShop(o.rooms[k]); if(own(SHOPS,o.loc)&&(o.loc==='home'||s.rooms.home))s.loc=o.loc; if(s.loc==='home')delete s.rooms.home;
  s.deeds=cleanMap(o.deeds,SHOPS,1);for(const k of[s.loc,...Object.keys(s.rooms)])if(k!=='home')s.deeds[k]=1;
  s.gifts={};if(o.gifts)for(const n of NEIGHBORS)if(o.gifts[n.id])s.gifts[n.id]=str(o.gifts[n.id],10);
  s.friends=(Array.isArray(o.friends)?o.friends:[]).slice(0,12).map(cleanRoom); s.friends.forEach((f,i)=>{const d=o.friends[i]&&o.friends[i].gift;if(d)f.gift=str(d,10);});
  s.daily=str(o.daily,10);s.tut=Math.floor(num(o.tut,0,99,0));
  const e=o.set||{};s.set={pace:e.pace==='classic'?'classic':'quick',spoil:e.spoil?1:0,sfx:e.sfx?1:0,music:e.music?1:0,wx:e.wx===0?0:1};
  s.last=num(o.last,0,4e12,Date.now()); return s;
}
function save(){ if(!S||!R.playing)return; S.last=Date.now(); try{const j=JSON.stringify({...S,items:S.items.filter(i=>!i.isNew)});localStorage.setItem(SAVE,j);storageOK=true;}catch(e){storageOK=false;} }
const readSlot=k=>{try{return cleanSave(JSON.parse(localStorage.getItem(k)));}catch(e){return null;}};
const loadSave=()=>readSlot(SAVE)||readSlot(SAVE+'-bak');   // the spare is a copy from the start of the last day played
function spare(){ try{const k=SAVE+'-bak',d=today();if(localStorage.getItem(k+'-day')===d)return;const j=localStorage.getItem(SAVE);if(j&&readSlot(SAVE)){localStorage.setItem(k,j);localStorage.setItem(k+'-day',d);}}catch(e){} }
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))), dec=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))));
const saveCode=()=>'PPSAVE-'+enc(S);
const shopCode=()=>'PPSHOP-'+enc({name:S.name,look:S.look,lvl:level(),stars:S.stars,N:S.N,wall:S.wall,floor:S.floor,door:S.door,back:S.back,sky:S.sky,
  items:S.items.map(i=>{const o={t:i.t,x:i.x};if(i.y!==undefined)o.y=i.y;if(i.w)o.w=1;if(i.f)o.f=1;if(i.q)o.q=i.q;return o;})});
function readCode(s,pre){ s=s.replace(/\s+/g,''); if(!s.startsWith(pre))return null; try{return dec(s.slice(pre.length));}catch(e){return null;} }

/* Inside another site's frame (such as a claude.ai artifact) Apple browsers erase saves when the app closes. */
const framed=(()=>{try{return self!==top;}catch(e){return true;}})(), forgets=framed&&/Apple/.test(navigator.vendor||'');

/* ---------- rules ---------- */
const level=()=>{let l=1;while(xpFor(l+1)<=S.xp)l++;return l;};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
const dur=s=>(S.set.pace==='classic'?s:30*Math.pow(s/30,.6))*1000;           // quick mode squeezes 12 hours to about 40 minutes
const rankOf=id=>{const n=S.brewed[id]||0;return RANKS.filter(r=>n>=r[1]).length;}, mastered=id=>rankOf(id)>0;
const brewTime=id=>dur(POT[id][3])*SHOPS[S.loc][5];
const starBonus=()=>1+.1*Math.min(S.stars,20);
const yieldOf=id=>{const p=pot(id),r=rankOf(id),k=r?RANKS[r-1][2]:1,b=starBonus(),h=SHOPS[S.loc];return {qty:Math.round(p.qty*(r?1.5:1)),coins:Math.round(p.coins*k*b*h[3]),xp:Math.ceil(p.xp*b*h[4]-1e-6)};}; // mastery bonus (orig)
const popMax=()=>50+S.items.reduce((a,i)=>a+cat(i.t).pop,0)+WALLS[S.wall][3]+FLOORS[S.floor][3]+DOORS[S.door][3]+BACKS[S.back][3]+WEATHER[S.sky][3];
/* Surprise Me picks a new sky every four minutes, never the same twice running. */
const SKIES=Object.keys(WEATHER).filter(k=>k!=='random');
function skyNow(){ const k=V().sky||'clear';if(k!=='random')return k; const n=Math.floor(Date.now()/240e3),at=n=>((n*7919+(n>>3)*104729)%SKIES.length+SKIES.length)%SKIES.length,a=at(n);return SKIES[a===at(n-1)?(a+1)%SKIES.length:a]; }
const karmaHearts=()=>Math.min(5,Math.floor(Math.sqrt(S.karma)*2)/2);
const addIng=(k,n)=>{S.ing[k]=(S.ing[k]||0)+n;};
const maxCaul=()=>MAXCAUL.filter(l=>l<=level()).length;
const count=f=>S.items.filter(i=>f===i.t||f==='cat:'+cat(i.t).cat).length;
const missing=id=>{const o={},g=POT[id][4];for(const k in g){const d=g[k]-(S.ing[k]||0);if(d>0)o[k]=d;}return o;};
const caulDone=i=>i.b&&i.b.s==='brew'&&Date.now()>=i.b.e;
const spoiled=i=>S.set.spoil&&caulDone(i)&&Date.now()>i.b.e+Math.max(600e3,(i.b.e-i.b.a)*2);
const grown=i=>Date.now()>=(i.at||0), hatched=i=>!i.hatch||Date.now()>=i.hatch;
const rushCost=i=>Math.max(1,Math.ceil((i.b.e-Date.now())/(S.set.pace==='classic'?1800e3:600e3)));
const time=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return s<60?s+'s':s<3600?Math.floor(s/60)+'m'+(s%60&&s<600?' '+s%60+'s':''):Math.floor(s/3600)+'h'+(Math.floor(s%3600/60)?' '+Math.floor(s%3600/60)+'m':'');};
const written=()=>{const l=level();return QUESTS.filter(q=>!S.done[q[0]]&&q[2]<=l).slice(0,3);}, activeQuests=()=>[...written(),...S.gen.map(genQuest)];
function questProg(q){ const[k,a,n]=q[5]; let v=S.prog[q[0]]||0;
  if(k==='own')v=count(a);else if(k==='size')v=Math.max(S.N,...Object.values(S.rooms).map(r=>r.N));else if(k==='shops')v=1+Object.keys(S.deeds).length;else if(k==='master')v=Object.keys(S.brewed).filter(mastered).length;else if(k==='serve'&&n>500)v=S.stats.served;
  return Math.min(v,n); }
function ev(k,a,n=1){ for(const q of activeQuests()){const t=q[5];if(t[0]===k&&(t[1]===''||t[1]===a)){S.prog[q[0]]=(S.prog[q[0]]||0)+n;}}
  for(const d of[...S.day.g,...S.week.g])if(!d.done&&d.k===k&&(!d.a||d.a===a)){d.v+=n;if(d.v>=d.n)goalDone(d);} checkQuests(); }
function checkQuests(){ fillGoals(); const n=activeQuests().filter(q=>questProg(q)>=q[5][2]).length; if(n>(R.qReady||0)){toast('A request is finished! Open the quest book to collect.');sfx('quest');} R.qReady=n; hud(); }
function finishQuest(id){ const q=activeQuests().find(q=>q[0]===id); if(!q||S.done[id]||questProg(q)<q[5][2])return; if(id[0]==='g'){S.gen=S.gen.filter(g=>g.id!==id);delete S.prog[id];S.goals++;}else S.done[id]=1;const r=q[6];S.coins+=r[0];S.gems+=r[2];R.qReady=0;gainXp(r[1]);sfx('coin');checkQuests();save(); }
function gainXp(n){ const a=level();S.xp+=n;const b=level(); if(b>a){let c=0;for(let l=a+1;l<=b;l++)c+=50*l;S.gems+=2*(b-a);S.coins+=c;const t=giveTrophies();sfx('level');save();setTimeout(()=>levelUp(a,b,c,t),500);} hud(); }
function setPop(d){ S.pop=clamp(S.pop+d,0,popMax()); }

/* ---------- requests, challenges and rewards that never run out ---------- */
const KIND={brew:1,serve:1,earn:1,harvest:1,clean:1,vip:1,gift:1};
function cleanGoal(o){ if(!o||!own(KIND,o.k))return null; const I=(v,b,d)=>Math.floor(num(v,0,b,d)); return {k:o.k,a:own(POT,o.a)?o.a:'',n:Math.max(1,I(o.n,1e7,1)),v:I(o.v,1e7,0),c:I(o.c,1e6,0),x:I(o.x,1e4,0),g:I(o.g,100,0),done:o.done?1:0}; }
function cleanGen(o){ const g=cleanGoal(o);if(!g||!/^g\d{1,9}$/.test(o.id))return null; delete g.v;delete g.done; return {...g,id:o.id,s:Math.floor(num(o.s,0,ASKS[g.k].length-1,0)),w:Math.floor(num(o.w,0,WHO.length-1,0))}; }
const goalText=(k,a)=>k==='brew'?(a?'Brew '+POT[a][0]:'Brew any potions'):k==='serve'?(a?'Sell '+POT[a][0]:'Serve customers'):{earn:'Earn coins from sales',harvest:'Harvest ingredients',clean:'Pick up litter',vip:'Serve special orders',gift:'Leave gifts for neighbors'}[k];
function genQuest(g){ const t=ASKS[g.k][g.s],f=s=>s.replace('{w}',WHO[g.w]).replace('{p}',g.a?POT[g.a][0]:''),cap=s=>s[0].toUpperCase()+s.slice(1); return [g.id,t[0],1,cap(f(t[1])),cap(f(t[2])),[g.k,g.a,g.n,goalText(g.k,g.a)],[g.c,g.x,g.g]]; }
const canMake=()=>Object.keys(POT).map(pot).filter(p=>!p.rare&&p.lvl<=level()&&(!p.ing.amulet||count('cat:pet')));
function newRequest(){ const l=level(),up=1+Math.min(1,S.goals/60),busy=new Set(activeQuests().map(q=>q[5][0]+q[5][1]));
  for(let i=0;;i++){ const k=pick(['brew','brew','brew','brew','serve','earn','harvest','clean','vip','gift']); let a='',n=1,hard=1;
    if(k==='brew'){const p=pick(canMake().sort((x,y)=>y.lvl-x.lvl).slice(0,12));a=p.id;hard=p.sec>=14400?1.5:p.sec>=3600?1.2:1;n=Math.round((p.sec>=14400?2:p.sec>=3600?3:4)*up);}
    else if(k==='harvest'&&!count('cat:plant')&&i<40)continue;
    else n=Math.round({serve:Math.min(200,30+l*4),earn:Math.ceil(l*1.6)*100,harvest:15+l,clean:6,vip:4,gift:2}[k]*(k==='gift'?1:up));
    if(busy.has(k+a)&&i<40)continue;
    return {id:'g'+(++S.gid),k,a,n,s:rnd(ASKS[k].length),w:rnd(WHO.length),c:Math.round((120+70*l)*hard*up/10)*10,x:Math.round((4+l*1.5)*hard*up),g:hard>1.3||S.goals%5===4?3:2}; } }
const weekKey=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
function fillGoals(){ const l=level(); if(S.tut<=TUT.length||l<2)return;
  const mk=(k,n,c,x,g)=>({k,a:'',n,v:0,c,x,g,done:0});
  if(S.day.d!==today()){ const p=[['serve',Math.min(60,12+2*l)],['brew',4],['earn',l*100],['clean',3],['vip',2],['gift',1]];if(count('cat:plant'))p.push(['harvest',9]);
    const g=[];while(g.length<3)g.push(mk(...p.splice(rnd(p.length),1)[0],40+25*l,2+(l>>1),1)); S.day={d:today(),g}; }
  if(S.week.d!==weekKey()){ const[k,n]=pick([['serve',Math.min(500,120+15*l)],['brew',30],['earn',l*1200],['vip',12],...(count('cat:plant')?[['harvest',90]]:[])]); S.week={d:weekKey(),g:[mk(k,n,300+150*l,10+3*l,12)]}; }
  if(l>2)while(written().length+S.gen.length<3)S.gen.push(newRequest()); }
function goalDone(d){ d.v=d.n;d.done=1; const wk=S.week.g.includes(d),all=!wk&&S.day.g.every(g=>g.done); S.coins+=d.c;S.gems+=d.g+(all?3:0);sfx('quest');
  toast(wk?`Weekly challenge done! +${d.g} gems and ${fmt(d.c)} coins.`:all?`All of today's challenges done! +${d.g+3} gems.`:`Daily challenge done! +${fmt(d.c)} coins and ${d.g} gem${d.g>1?'s':''}.`); gainXp(d.x); }
/* A trophy for every fifth level, kept in Storage. Past the last trophy it is a pile of gems instead. */
function giveTrophies(){ const out=[]; for(let l=S.tro+5;l<=level();l+=5){S.tro=l;const t='award'+l/5;if(own(CAT,t)){S.inv[t]=(S.inv[t]||0)+1;out.push(t);}else{S.gems+=15;out.push('gems');}} return out; }
/* Guest book: which kinds of guest have been seen under each potion, one bit per guest. */
const FULLBOOK=2**LOOKS.length-1, bits=n=>{let c=0;for(;n;n>>=1)c+=n&1;return c;}, seen=(p,l)=>(S.book[p]||0)>>l&1, bookCount=()=>Object.values(S.book).reduce((a,n)=>a+bits(n),0);
function sticker(c){ const p=c.pot;if(seen(p,c.L))return; S.book[p]=(S.book[p]||0)|1<<c.L; if(S.book[p]===FULLBOOK&&!S.bookd[p]){S.bookd[p]=1;S.gems+=10;sfx('level');toast(`Every guest has tried ${POT[p][0]}! Page complete: +10 gems.`);} }
/* Seasons */
function seasonNow(d=new Date()){ const n=(d.getMonth()+1)*100+d.getDate(); return Object.keys(SEASONS).find(k=>{const[,a,b]=SEASONS[k],x=a[0]*100+a[1],y=b[0]*100+b[1];return x<=y?n>=x&&n<=y:n>=x||n<=y;})||''; }
/* Extra shops: the one you are in lives directly in S, the others wait in S.rooms and keep brewing and selling. */
const resetRoom=()=>Object.assign(R,{cust:[],drops:[],pets:{},parts:[],floats:[],sel:null,ask:null,block:null,dirty:1,edit:0,keeper:{x:3.5,y:5.5,path:[]}});
function goShop(id){ if(id===S.loc||!S.rooms[id]||R.visit)return; const now=Date.now(),out={last:now};for(const k of ROOM)out[k]=S[k]; const r=S.rooms[id];S.rooms[S.loc]=out;delete S.rooms[id];for(const k of ROOM)S[k]=r[k];S.loc=id;
  resetRoom();modeUI();fit();setPop(0);catchUp(now-r.last);save();checkQuests();toast('Welcome to the '+SHOPS[id][0]+'!'); }
function openBranch(id){ const s=SHOPS[id];if(!s||id===S.loc||S.rooms[id]||s[2]>level()||!S.deeds[id]&&!pay(s[1],0))return; S.deeds[id]=1;const n=newGame(),L=s[7];
  S.rooms[id]={items:[{i:1,t:'cauldron',x:3,y:3},{i:2,t:'table',x:5,y:1},{i:3,t:'table',x:5,y:3}],next:4,N:7,wall:L.wall,floor:L.floor,door:L.door,back:L.back,sky:L.sky,pop:40,last:Date.now()};
  for(const k of['wall','floor','door','back','sky'])if(!S.have[k].includes(L[k]))S.have[k].push(L[k]); acts.close();sfx('level');goShop(id); }
const readyIn=r=>r.items.filter(caulDone).length;
/* Grand reopening: levels, coins and room size start again; belongings, gems, ranks, trophies and the guest book stay. */
function reopen(){ if(level()<REOPEN||R.visit)return; const o=S,hm=o.rooms.home||o,n=newGame(),inv={...o.inv}; for(const i of[...o.items,...Object.values(o.rooms).flatMap(r=>r.items)])inv[i.t]=(inv[i.t]||0)+1; for(const i of n.items)if(inv[i.t]){if(!--inv[i.t])delete inv[i.t];}
  S={...o,items:n.items,next:n.next,inv,N:n.N,xp:0,coins:800+500*(o.stars+1),pop:40,done:{},prog:{},gen:[],rooms:{},loc:'home',wall:hm.wall,floor:hm.floor,door:hm.door,back:hm.back,sky:hm.sky,stars:o.stars+1,day:{...o.day},last:Date.now()};
  Object.assign(R,{cust:[],drops:[],pets:{},parts:[],sel:null,ask:null,keeper:{x:3.5,y:5.5,path:[]}});queue.length=0;$('veil').hidden=true;begin();save();sfx('level'); }

/* ---------- actions ---------- */
function startBrew(it,id){ if(Object.keys(missing(id)).length)return false; const g=POT[id][4];for(const k in g)S.ing[k]-=g[k]; it.b={p:id,s:'stir',n:0,a:0,e:0};sfx('plop');walkTo(it);save();return true; }
function stir(it){ it.b.n++;sfx('stir');burst(it.x+.5,it.y+.5,'bubble',6,44); if(it.b.n>=3){it.b.s='brew';it.b.a=Date.now();it.b.e=it.b.a+brewTime(it.b.p);float(it,'Brewing!','#fff');} }
function bottleUp(it){
  const id=it.b.p;
  if(spoiled(it)){it.b=null;float(it,'Spoiled! Emptied out','#c8e08a');sfx('sad');return;}
  const T=S.items.filter(i=>cat(i.t).cat==='table'), t=T.find(i=>i.q&&i.q.p===id)||T.filter(i=>!i.q).sort((a,b)=>Math.hypot(a.x-it.x,a.y-it.y)-Math.hypot(b.x-it.x,b.y-it.y))[0];
  if(!t){toast('Every table is taken. Buy another table, or wait for one to sell out.');sfx('no');return;}
  const y=yieldOf(id),was=rankOf(id); if(t.q){t.q.n+=y.qty;t.q.c+=y.coins;t.q.x+=y.xp;}else t.q={p:id,n:y.qty,c:y.coins,x:y.xp};
  it.b=null;S.brewed[id]=(S.brewed[id]||0)+1;S.stats.brews++;S.stats.bottled+=y.qty;sfx('cork');burst(t.x+.5,t.y+.5,'spark',10,50);float(t,'+'+y.qty+' '+POT[id][0],'#fff');walkTo(t);
  const rk=rankOf(id);if(rk>was){S.gems+=RANKS[rk-1][3];setTimeout(()=>masteredMsg(id,rk),400);} ev('brew',id);save();
}
function harvest(it){ // goes straight into the pantry; nothing to pick up
  const a=cat(it.t),pet=a.cat==='pet',id=pet?'amulet':a.o.ing,n=a.o.n,p=pet?R.pets[it.i]:{x:it.x+.5,y:it.y+.5};
  addIng(id,n);it.at=Date.now()+dur(a.o.every);R.floats.push({x:p.x,y:p.y,h:62,s:'+'+n+' '+ING[id][0],c:'#fff',t:0,ic:'ing:'+id});burst(p.x,p.y,'spark',9,50);
  if(pet)sfx('pet');else{sfx('pluck');walkTo(it);ev('harvest','',n);} save(); }
function drop(k,v,x,y,id){ if(k!=='trash'){const d={k,v,id,x,y,h:{coin:44,xp:70,ing:96,gem:122}[k]};R.drops.push(d);take(d);return;}   // earnings go straight to the bank; only litter lands on the floor
  const a=Math.random()*TAU,r=.35+Math.random()*.5; R.drops.push({k,v,id,x0:x,y0:y,x:clamp(x+Math.cos(a)*r,.3,V().N-.3),y:clamp(y+Math.sin(a)*r,.3,V().N-.3),t:0}); }
function take(d){ const i=R.drops.indexOf(d);if(i<0)return;R.drops.splice(i,1); const lab={coin:'+'+d.v,xp:'+'+d.v+' XP',gem:'+1 gem',trash:'Tidy!',ing:'+1'}[d.k];
  R.floats.push({x:d.x,y:d.y,h:d.h||20,s:lab,t:0,ic:d.k==='ing'?'ing:'+d.id:'ui:'+d.k,c:'#fff'});
  if(d.k==='coin'){S.coins+=d.v;S.stats.took++;sfx('coin');ev('earn','',d.v);}else if(d.k==='xp'){gainXp(d.v);sfx('xp');}else if(d.k==='gem'){S.gems++;sfx('xp');}else if(d.k==='ing'){addIng(d.id,1);sfx('pluck');}else{setPop(1);sfx('sweep');ev('clean','');}
  hud(); }
const float=(it,s,c)=>R.floats.push({x:it.x+.5,y:it.y+.5,h:64,s,c,t:0});

/* ---------- layout ---------- */
const layer=t=>{const c=cat(t).cat;return c==='rug'?'rug':c==='wall'?'wall':c==='pet'?'pet':'floor';};
function canPlace(it,x,y,w){ const l=layer(it.t),N=S.N;
  if(l==='wall')return x>=0&&x<N&&!(w===0&&x===DOORY)&&!S.items.some(o=>o!==it&&layer(o.t)==='wall'&&o.x===x&&(o.w||0)===w);
  if(x<0||y<0||x>=N||y>=N)return false; if(l==='pet')return true;
  if(l==='floor'&&y===DOORY&&x<2)return false;
  return !S.items.some(o=>o!==it&&layer(o.t)===l&&o.x===x&&o.y===y); }
function freeSpot(it){ const N=S.N,l=layer(it.t);
  if(l==='wall'){for(const w of[1,0])for(let x=0;x<N;x++)if(canPlace(it,x,0,w))return{x,w};return null;}
  const c=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(canPlace(it,x,y))c.push({x,y,d:Math.hypot(x-N/2+.5,y-N/2+.5)}); c.sort((a,b)=>a.d-b.d);return c[0]||null; }
function blocked(){ const s=new Set();for(const i of V().items)if(layer(i.t)==='floor')s.add(i.x+','+i.y);return s; }
function route(fx,fy,tx,ty){ // breadth-first; ends beside the target if it is solid. Falls back to a straight line.
  const N=V().N,B=R.block||(R.block=blocked()),k=(x,y)=>x+','+y,sx=clamp(Math.floor(fx),0,N-1),sy=clamp(Math.floor(fy),0,N-1),goal=B.has(k(tx,ty));
  const ok=(x,y)=>goal?Math.abs(x-tx)+Math.abs(y-ty)===1:x===tx&&y===ty, P={[k(sx,sy)]:null},Q=[[sx,sy]];
  while(Q.length){const[x,y]=Q.shift(); if(ok(x,y)&&!(goal&&B.has(k(x,y)))){const o=[];let c=[x,y];while(c){o.unshift([c[0]+.5,c[1]+.5]);c=P[k(c[0],c[1])];}return o.slice(1).length?o.slice(1):[[x+.5,y+.5]];}
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,q=k(u,v);if(u<0||v<0||u>=N||v>=N||q in P||B.has(q))continue;P[q]=[x,y];Q.push([u,v]);}}
  return [[clamp(tx+(tx<fx?1:0),0,N-1)+.5,ty+.5]]; }
function walkTo(it){ if(!R.visit)R.keeper.path=route(R.keeper.x,R.keeper.y,it.x,it.y); }
function relayout(){ R.block=null;R.dirty=1;if(!R.visit)setPop(0); }
function move(o,sp,dt){ if(!o.path||!o.path.length)return false; const[x,y]=o.path[0],dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy),s=sp*dt; const sx=dx-dy; if(Math.abs(sx)>.02)o.flip=sx<0; if(d<=s){o.x=x;o.y=y;o.path.shift();}else{o.x+=dx/d*s;o.y+=dy/d*s;} o.w=(o.w||0)+dt*10*Math.max(1,sp/2);return true; }

/* ---------- customers ---------- */
function spawn(){ const c={L:rnd(LOOKS.length),x:-.35,y:DOORY+.5,path:[[.5,DOORY+.5]],st:'in',a:0,t:0,seed:Math.random()*9}; R.cust.push(c); }
function stock(){ return V().items.filter(i=>i.q&&i.q.n>0&&cat(i.t).cat==='table'); }
function wander(c){ const N=V().N,B=R.block||(R.block=blocked());for(let k=0;k<12;k++){const x=rnd(N),y=rnd(N);if(!B.has(x+','+y)){c.path=route(c.x,c.y,x,y);return;}} }
function goBuy(c,t){ c.tb=t;c.st='go';c.path=route(c.x,c.y,t.x,t.y); }
function leave(c){ c.st='out';c.path=[...route(c.x,c.y,0,DOORY),[-.4,DOORY+.5]]; if(R.ask===c)R.ask=null; }
/* XP for one bottle out of n. Whole points are shared out at random in fair proportion, so a table that is topped up forever still pays all its XP. */
const xpShare=q=>{const v=q.x/q.n,f=Math.floor(v);return f+(Math.random()<v-f?1:0);};
function drink(c){ const t=c.tb,q=t.q; if(!q||q.n<1)return false; c.pot=q.p; const inv=!!R.visit;
  if(!inv){ const co=Math.round(q.c/q.n),x=xpShare(q);q.n--;q.c-=co;q.x-=x;c.pay=co*(c.vip?3:1);c.xp=x+(c.vip?1:0);if(q.n<=0)t.q=null; } c.st='drink';c.t=0;c.flip=(t.x-t.y)<(c.x-c.y);return true; }
function custStep(c,dt){
  c.t+=dt;c.a=Math.min(1,c.a+dt*3); const f=c.fx?FX[c.fx]:null,moving=move(c,1.8*(f&&f.speed||1),dt);c.moving=moving;
  if(c.fx){c.ft-=dt; if(f.fx&&Math.random()<dt*(f.fx==='rain'||f.fx==='snow'||f.fx==='confetti'?16:5))part(c,f.fx); if(c.ft<=0&&c.st!=='out'){burst(c.x,c.y,'puff',8,40);c.fx=null;}}
  if(moving)return;
  switch(c.st){
   case'in':{ const s=stock(); if(!s.length){c.st='look';c.t=0;wander(c);break;}
     const t=pick(s); if(!R.visit&&S.tut>6&&level()>1&&!R.cust.some(o=>o.st==='ask')&&Math.random()<.16){c.st='ask';c.want=t.q.p;c.t=0;wander(c);break;} goBuy(c,t);break; }
   case'look': if(c.t>5){const s=stock();if(s.length)goBuy(c,pick(s));else{c.say='sad';if(!R.visit&&S.pop>12)setPop(-1);leave(c);}} break;
   case'ask': if(!stock().some(i=>i.q.p===c.want)||c.t>45){c.say='sad';setPop(-1);leave(c);} break;
   case'go': if(!drink(c)){c.st='look';c.t=4;} break;
   case'drink': if(c.t>1.3){ c.fx=c.pot;c.ft=11+Math.random()*7;burst(c.x,c.y,'puff',12,50);burst(c.x,c.y,'spark',8,60);sfx('poof',1);
       if(!R.visit){ drop('coin',c.pay,c.x,c.y); if(c.xp)drop('xp',c.xp,c.x,c.y); S.stats.served++;ev('serve',c.pot);if(c.vip)ev('vip','');sticker(c);
         if(Math.random()<.10){const ks=Object.keys(ING).filter(k=>ING[k][1]&&ING[k][6]<=level());drop('ing',1,c.x,c.y,pick(ks));}
         if(Math.random()<.012)drop('gem',1,c.x,c.y);
         if(Math.random()<(c.vip?1:.34))setPop(1); if(Math.random()<.13&&R.drops.filter(d=>d.k==='trash').length<8)drop('trash',1,c.x,c.y); }
       c.st='play';c.t=0;c.n=0;if(!FX[c.fx].lie)wander(c); } break;
   case'play': if(c.fx&&FX[c.fx].lie){if(c.ft<1)leave(c);}else if(c.t>1.4){c.t=0;if(!c.fx||++c.n>4)leave(c);else wander(c);} break;
   case'out': c.gone=1; }
}
/* ---------- particles ---------- */
function part(c,k){ const f=c.fx?FX[c.fx]:{},h=(f.hover||0)+(k==='rain'||k==='snow'||k==='bolt'?118:50); if(R.parts.length>260)return;
  const g=(vx,vh,life,o)=>R.parts.push({k,x:c.x,y:c.y,ox:(Math.random()-.5)*40,h:h+(Math.random()-.5)*30,vx,vh,t:0,l:life,r:Math.random()*TAU,c:pick(['#ff5a78','#ffd03a','#5ad0ff','#8fe05a','#c98aff']),...o});
  if(k==='rain'||k==='snow')g(0,k==='rain'?-210:-60,k==='rain'?.55:1.8,{h}); else if(k==='drip'||k==='petal'||k==='confetti')g((Math.random()-.5)*20,-34,1.3,{h:h+30}); else g((Math.random()-.5)*26,26+Math.random()*16,1.5); }
function burst(x,y,k,n,h){ for(let i=0;i<n;i++){const a=Math.random()*TAU;R.parts.push({k,x,y,ox:Math.cos(a)*8,h:h+Math.sin(a)*8,vx:Math.cos(a)*50,vh:Math.sin(a)*36+16,t:0,l:.7+Math.random()*.3,r:a,c:'#fff'});} }
function drawPart(c,p){ const k=1-p.t/p.l; c.globalAlpha=Math.min(1,k*2);
  switch(p.k){
   case'heart':heart(c,0,0,6,'#ff5a88',OUT,1.3);break; case'bubble':E(c,0,0,5,5,'rgba(190,232,255,.7)','#5a9ac0',1.3);break; case'spark':star(c,0,0,6*k+2,'#fff2a8',0,0,4,.3);break;
   case'puff':E(c,0,0,7+8*(1-k),7+8*(1-k),'#fff8ee');break; case'dust':E(c,0,0,4+3*(1-k),3+2*(1-k),'#d9c4a0');break; case'stink':D(c,'M-6,6q-6,-6 0,-10t0,-10',0,'#a4c82b',3.4);break;
   case'rain':L(c,0,0,0,10,'#7fc0ff',2);break; case'snow':E(c,0,0,2.6,2.6,'#fff');break; case'smoke':E(c,0,0,6+8*(1-k),6+8*(1-k),'#6a6470');break; case'smoke2':E(c,0,0,5+6*(1-k),5+6*(1-k),'#a85ac8');break;
   case'confetti':c.rotate(p.r+p.t*6);c.fillStyle=p.c;c.fillRect(-3,-2,6,4);break; case'coin':E(c,0,0,5*Math.abs(Math.cos(p.t*8))+1,5,'#ffd03a',OUT,1.2);break;
   case'note':E(c,-2,4,3.6,2.8,p.c,OUT,1.2);D(c,'M1,4L1,-8L7,-6',0,OUT,1.8);break; case'zzz':c.font='900 '+(10+8*(1-k))+'px Coustard, serif';c.lineWidth=3;c.strokeStyle=OUT;c.strokeText('z',0,0);c.fillStyle='#fff';c.fillText('z',0,0);break;
   case'query':c.font='900 15px Coustard, serif';c.lineWidth=3;c.strokeStyle=OUT;c.strokeText('?',0,0);c.fillStyle='#ffe07a';c.fillText('?',0,0);break;
   case'drip':E(c,0,0,3,4.4,'#9ad04a',OUT,1);break; case'petal':c.rotate(p.r);E(c,0,0,5,3,'#ffdf3a',OUT,1);break; case'glow':E(c,0,0,5*k+2,5*k+2,'#b4ff6a');break;
   case'wisp':at(c,0,0,.5,0,ART_ING.wisp);break; case'bolt':D(c,'M4,-8L-4,4L1,4L-4,16L7,1L2,1Z','#ffe85a',OUT,1.2);break;
   case'firework':for(let i=0;i<8;i++){const a=i*TAU/8,q=4+14*(1-k);L(c,Math.cos(a)*q,Math.sin(a)*q,Math.cos(a)*(q+4),Math.sin(a)*(q+4),i%2?'#ff4a4a':'#7aa8ff',2.4);}break;
  } c.globalAlpha=1; }

/* ---------- pets ---------- */
function petStep(it,dt){ const p=R.pets[it.i]||(R.pets[it.i]={x:it.x+.5,y:it.y+.5,wait:1+Math.random()*4}); if(!hatched(it)&&!R.visit){p.x=it.x+.5;p.y=it.y+.5;return p;}
  if(R.edit){p.x=it.x+.5;p.y=it.y+.5;p.path=[];return p;}
  p.moving=move(p,.8,dt); if(!p.moving&&(p.wait-=dt)<0){p.wait=3+Math.random()*7;wander(p);} return p; }

/* ---------- time away ---------- */
function catchUp(ms){ if(ms<60e3||S.tut<7)return; const sold=[];let left=Math.min(ms,12*3600e3)/6000,coins=0,xp=0,n=0; for(const t of S.items){const was=n,p=t.q&&t.q.p;while(t.q&&left>1){const q=t.q,c=Math.round(q.c/q.n),x=xpShare(q);q.n--;q.c-=c;q.x-=x;coins+=c;xp+=x;n++;left--;if(q.n<1)t.q=null;}if(n>was)sold.push([p,n-was]);}
  if(n){S.coins+=coins;S.stats.served+=n;for(const[p,k]of sold)ev('serve',p,k);ev('earn','',coins);awayMsg(ms,n,coins,xp);if(xp)gainXp(xp);} }

/* ---------- main loop ---------- */
let cv,cx2,W=0,H=0,dpr=1,lastT=0,wall=Date.now(),saveT=0,hudT=0,backC,backT=0,roomC,roomQ=0; const spr={};
function step(dt){
  R.t+=dt; const room=V();
  R.spawn-=dt; const busy=R.visit||stock().length, cap=R.visit?6:Math.min(18,6+Math.floor(S.pop/25)+S.N-7);
  if(R.spawn<0&&!R.edit){ const k=karmaHearts(); R.spawn=(R.visit?4:(5.2-3.6*Math.sqrt(Math.min(1,S.pop/300)))*(1-k*.03))*(busy?1:2.6)*(.7+Math.random()*.6); if(R.cust.filter(c=>c.st!=='out').length<cap&&(R.visit||S.stats.bottled>0))spawn(); }
  if(!R.edit)for(const c of R.cust)custStep(c,dt); R.cust=R.cust.filter(c=>!c.gone);
  for(const i of room.items)if(cat(i.t).cat==='pet')petStep(i,dt);
  R.keeper.moving=move(R.keeper,3.4,dt);
  for(const d of[...R.drops]){d.t+=dt;if(d.k!=='trash'&&d.t>14)take(d);}
  for(const p of R.parts){p.t+=dt;p.ox+=p.vx*dt;p.h+=p.vh*dt;} R.parts=R.parts.filter(p=>p.t<p.l);
  for(const f of R.floats)f.t+=dt; R.floats=R.floats.filter(f=>f.t<1.5);
  if(!R.visit)tutStep();
  if((hudT-=dt)<0){hudT=.5;hud();liveTick();} if((saveT-=dt)<0){saveT=4;save();}
}
function frame(ts){ requestAnimationFrame(frame); const now=Date.now(),gap=now-wall;wall=now; let dt=Math.min(.1,(ts-lastT)/1000||0);lastT=ts;
  if(!R.playing){titleFrame(dt);return;} if(gap>60e3&&!R.visit)catchUp(gap); step(dt);render(); }

/* ---------- camera ---------- */
const P2=(x,y)=>[(x-y)*40,(x+y)*20];
function fit(){ const N=V().N,w=N*80+50,top=WALLH+34,h=N*40+top+34,short=H<460,pt=short?54:W<620?96:70,pb=short?8:W<620?92:84; const z=Math.min(W/w,(H-pt-pb)/h); R.cam.min=Math.min(z*.8,.5);
  R.cam.z=W<H?Math.max(z,Math.min(1,H/900)):z; R.cam.z=clamp(R.cam.z,.45,2); R.cam.x=0;R.cam.y=(N*40-top)/2-(pt-pb)/2/R.cam.z; clampCam(); }
function clampCam(){ const c=R.cam,N=V().N;c.z=clamp(c.z,c.min||.4,2.6);c.x=clamp(c.x,-N*40,N*40);c.y=clamp(c.y,-WALLH,N*40); }
const toWorld=(sx,sy)=>[(sx-W/2)/R.cam.z+R.cam.x,(sy-H/2)/R.cam.z+R.cam.y];
const toScreen=(wx,wy)=>[(wx-R.cam.x)*R.cam.z+W/2,(wy-R.cam.y)*R.cam.z+H/2];
function resize(){ W=innerWidth;H=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;backT=0;if(S)fit(); }

/* ---------- rendering ---------- */
function sprite(key,fn){ const q=R.q; let e=spr[key]; if(!e||e.q!==q){e=spr[key]={q,c:document.createElement('canvas')};e.c.width=130*q;e.c.height=170*q;const c=e.c.getContext('2d');c.setTransform(q,0,0,q,65*q,140*q);fn(c);} return e.c; }
function blit(c,key,fn,x,y,flip,sx=1,sy=1){ const s=sprite(key,fn);c.save();c.translate(x,y);c.scale(flip?-sx:sx,sy);c.drawImage(s,-65,-140,130,170);c.restore(); }
function wallMat(c,w,x){ w?c.transform(1,.5,0,1,(x+.5)*40,(x+.5)*20-74):c.transform(1,-.5,0,1,-(x+.5)*40,(x+.5)*20-74); }
function drawRoomShell(){
  const r=V(),N=r.N,q=Math.min(R.q,N>9?2:2.5),bw=N*80+120,bh=N*40+WALLH+90; if(!roomC)roomC=document.createElement('canvas');roomC.width=bw*q;roomC.height=bh*q;roomC.bw=bw;roomC.bh=bh;
  const c=roomC.getContext('2d');c.setTransform(q,0,0,q,bw/2*q,(WALLH+40)*q);
  const lawn={night:'#2f6a3a',dusk:'#5a7a3a',forest:'#2a6a34',snow:'#e8f2fa',candy:'#7ad08a',sunny:'#5cab44',sea:'#d8bc78',autumn:'#a8622a',grave:'#3a4a48',castle:'#5f8c4a',moon:'#9a9cb4',deep:'#8a9a6a'}[r.back];
  drawFloor(c,N,r.floor,[lawn]);
  for(const w of[0,1]){c.save();w?c.transform(1,.5,0,1,0,0):c.transform(1,-.5,0,1,-N*40,N*20);wallTex(c,r.wall,N,w);
    c.strokeStyle=OUT;c.lineWidth=2.6;c.strokeRect(0,-WALLH,N*40,WALLH);c.restore();}
  const t=WALLH,e=N*40;PG(c,[[-e,N*20-t],[0,-t],[e,N*20-t],[e+9,N*20-t-4],[0,-t-9],[-e-9,N*20-t-4]],'#7a4d2e',OUT,2.4);
  PG(c,[[-e,N*20-t],[-e-9,N*20-t-4],[-e-9,N*20-4],[-e,N*20]],'#5e3a22',OUT,2.4);PG(c,[[e,N*20-t],[e+9,N*20-t-4],[e+9,N*20-4],[e,N*20]],'#4c2e1b',OUT,2.4);
  c.save();c.transform(1,-.5,0,1,-(DOORY+.5)*40,(DOORY+.5)*20);c.scale(.86,1.02);drawDoor(c,r.door);if(r.stars){const n=Math.min(r.stars,5),w=n*13+12;RR(c,-w/2,-117,w,19,6,'#5a3a8c',OUT,2);for(let i=0;i<n;i++)star(c,(i-(n-1)/2)*13,-107,6,'#ffd84a',OUT,1.2);if(r.stars>5){c.font='900 11px Coustard, serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle=OUT;c.strokeText(r.stars,0,-103);c.fillStyle='#fff';c.fillText(r.stars,0,-103);c.textAlign='left';}}c.restore();
  for(const i of r.items)if(cat(i.t).cat==='wall'&&i!==R.sel){c.save();wallMat(c,i.w||0,i.x);ART_WALL[i.t](c);c.restore();
    if(i.t==='window'||i.t==='glass'){const p=i.w?[i.x+.5,0]:[0,i.x+.5];c.save();c.globalAlpha=.16;const a=i.w?[[p[0]-.4,.3],[p[0]+.4,.3],[p[0]+1,2.2],[p[0]-.1,2.2]]:[[.3,p[1]-.4],[.3,p[1]+.4],[2.2,p[1]+1],[2.2,p[1]-.1]];PG(c,a.map(q=>P2(q[0],q[1])),i.t==='glass'?'#ffb0f0':'#fff2b0');c.restore();}}
  R.dirty=0;roomQ=R.q; }
function sign(c,s,y,col){ c.font='900 12px Coustard, serif';const w=c.measureText(s).width+16;c.textAlign='center';c.textBaseline='middle';R0(c,-w/2,y-10,w,20,col||'#d9a55c');c.fillStyle='#3b2114';c.fillText(s,0,y+1);c.textAlign='left';c.textBaseline='alphabetic'; }
const R0=(c,x,y,w,h,f)=>RR(c,x,y,w,h,5,f,OUT,2.2);
function bar(c,y,k,col){ RR(c,-24,y,48,9,4.500,'#2c1a12',OUT,2);if(k>.03)RR(c,-22,y+2,44*k,5,2.500,col); }
function balloon(c,y,key,s=30){ D(c,`M-6,${y+20}L0,${y+30}L7,${y+20}Z`,'#fffaf0',OUT,2);E(c,0,y,23,22,'#fffaf0',OUT,2.2);D(c,`M-5,${y+20}L0,${y+27}L6,${y+20}Z`,'#fffaf0');const im=icon(key),k=s/Math.max(im.width,im.height);c.drawImage(im,-im.width*k/2,y-im.height*k/2,im.width*k,im.height*k); }
function figure(c,L,o){ const P=o.fx&&FX[o.fx].m?FX[o.fx].m(L):L,f=o.fx?FX[o.fx]:{},t=R.t+(o.seed||0);
  let h=f.hover?f.hover*(1-Math.min(1,Math.max(0,1-(o.ft||9))))+Math.sin(t*2.2)*5:0; if(f.hop)h+=Math.abs(Math.sin(t*(f.hop>15?5:8)))*f.hop;
  c.save();c.globalAlpha=(o.a===undefined?1:o.a); E(c,0,0,20,9,'rgba(30,12,8,.26)');
  if(f.alpha)c.globalAlpha*=f.alpha; const s=(f.scale||1)*.92; c.translate(0,-h); if(f.lie){c.translate(0,-14);E(c,0,8,54,17,'#c8f0ff',OUT,2.4);E(c,0,5,46,12,'#eaffff');c.translate(-46*(o.flip?-1:1),0);c.rotate(o.flip?-Math.PI/2:Math.PI/2);}
  if(f.dance){c.rotate(Math.sin(t*7)*.13);c.translate(0,-Math.abs(Math.sin(t*7))*5);} if(f.spin)c.scale(Math.cos(t*7),1);
  c.save();c.scale(o.flip?-s:s,s*(1+Math.sin(t*3)*.008));
  if(o.shake)c.rotate(Math.sin(t*40)*.05);
  person(c,P,{walk:o.moving&&!f.hover?o.w:undefined,happy:o.happy,up:f.up||o.up,drink:o.drink,sleep:f.sleep,blink:(t%3.7)<.12});c.restore();
  if(f.cloud){cloud(c,0,-124+Math.sin(t*2)*2,f.cloud);} if(f.ball){E(c,0,-52,62,62,'rgba(190,232,255,.3)','#e8fbff',3);D(c,'M-44,-74Q-34,-98 -12,-102',0,'#fff',4);}
  c.restore(); }
function render(){
  const c=cx2,cam=R.cam,room=V(),now=Date.now(),t=R.t; c.setTransform(1,0,0,1,0,0);
  if((backT-=1)<0||!backC||backC.k!==room.back||backC.width!==Math.ceil(W)||backC.height!==Math.ceil(H)){backT=9;if(!backC)backC=document.createElement('canvas');if(backC.width!==Math.ceil(W)||backC.height!==Math.ceil(H)){backC.width=Math.ceil(W);backC.height=Math.ceil(H);}backC.k=room.back;drawBackdrop(backC.getContext('2d'),W,H,room.back,t);}
  c.drawImage(backC,0,0,cv.width,cv.height); const sky=skyNow();c.setTransform(dpr,0,0,dpr,0,0);drawWeather(c,W,H,sky,t,0);
  R.q=clamp(Math.ceil(cam.z*dpr*2)/2,1,3); if(R.dirty||roomQ!==R.q||R.shell!==room){R.shell=room;drawRoomShell();}
  const Z=cam.z*dpr;c.setTransform(Z,0,0,Z,(W/2-cam.x*cam.z)*dpr,(H/2-cam.y*cam.z)*dpr);
  c.drawImage(roomC,-roomC.bw/2,-WALLH-40,roomC.bw,roomC.bh);
  if(R.edit){const N=room.N;c.globalAlpha=.35;for(let i=0;i<=N;i++){let a=P2(i,0),b=P2(i,N);L(c,a[0],a[1],b[0],b[1],'#fff',1);a=P2(0,i);b=P2(N,i);L(c,a[0],a[1],b[0],b[1],'#fff',1);}c.globalAlpha=1;}
  const list=[],add=(d,f)=>list.push([d,f]);
  for(const i of room.items){ const a=cat(i.t); if(a.cat==='wall')continue; const[x,y]=P2(i.x+.5,i.y+.5);
    if(a.cat==='rug'){add(-1+(i===R.sel?.5:0)+(i.x+i.y)*.001,()=>{selMark(c,i);blit(c,i.t,k=>drawItem(k,i.t),x,y,i.f);});continue;}
    if(a.cat==='pet'){ const p=R.pets[i.i];if(!p)continue;const egg=!R.visit&&!hatched(i),[px,py]=P2(p.x,p.y);
      add(p.x+p.y,()=>{selMark(c,i);const hop=p.moving?Math.abs(Math.sin(p.w))*5:0;c.save();c.translate(px,py-(i.t==='phoenix'?hop*2:hop));if(egg){c.rotate(Math.sin(t*9)*Math.max(0,Math.sin(t*1.7))*.12);}c.scale(p.flip?-1:1,1+Math.sin(t*3+i.i)*.02);ART_PET[egg?'egg':i.t](c);c.restore();
        if(!R.visit){c.save();c.translate(px,py);if(egg)bar(c,-56,1-(i.hatch-now)/dur(a.o.egg),'#7fdc4a');else if(grown(i))balloon(c,-92+Math.sin(t*3)*3,'ing:amulet');c.restore();}}); continue; }
    add(i.x+i.y+1,()=>{ selMark(c,i);
      if(a.cat==='cauldron'){ const b=i.b,on=!!b,done=caulDone(i),bad=done&&spoiled(i),col=on?(bad?'#6a6a4a':b.s==='stir'?shadeHex(POT[b.p][9],-.25):POT[b.p][9]):0;
        const wob=on&&b.s==='brew'&&!done?Math.sin(t*8)*.012:0; blit(c,i.t+(col||''),k=>drawItem(k,i.t,{liq:col}),x,y,i.f,1-wob,1+wob);
        c.save();c.translate(x,y); if(on&&b.s==='brew'&&!done){E(c,0,-1,24,8,'rgba(255,140,30,'+(.35+.15*Math.sin(t*12))+')');for(let k=0;k<3;k++){const u=(t*.8+k/3)%1;E(c,Math.sin(k*9+t)*14,-44-u*6,3+3*u,2+2*u,shade(col,.4),OUT,1);c.globalAlpha=.4*(1-u);E(c,Math.sin(k*5)*10+Math.sin(t+k)*5,-56-u*34,6+8*u,5+7*u,'#fff');c.globalAlpha=1;}bar(c,-74,(now-b.a)/(b.e-b.a),POT[b.p][9]);}
        if(b&&b.s==='stir'){at(c,Math.cos(b.n*2+t*2)*10,-46,1,.35,()=>{RR(c,-3,-40,6,46,3,'#c08a4a',OUT,2);});}
        if(!R.visit&&!R.edit){const y0=-78+Math.sin(t*4)*2; if(!b)sign(c,'Brew',y0,'#e8c078');else if(b.s==='stir')sign(c,'Stir! '+(3-b.n),y0,'#8fe05a');else if(bad)sign(c,'Spoiled',y0,'#c8c0a0');else if(done)sign(c,'Bottle!',y0,'#ffd84a');} c.restore(); return; }
      if(a.cat==='plant'){ const g=R.visit||grown(i),s=1+Math.sin(t*2+i.i)*.012;blit(c,i.t+(g?1:0),k=>drawItem(k,i.t,{ready:g}),x,y,i.f,1,s);
        if(g&&!R.visit&&!R.edit&&(t+i.i)%2.4<.5){const u=((t+i.i)%2.4)/.5;c.save();c.translate(x+14,y-60);star(c,0,0,9*Math.sin(u*Math.PI),'#fffbd0',0,0,4,.25);c.restore();} return; }
      blit(c,i.t,k=>drawItem(k,i.t),x,y,i.f);
      if(i.q){c.save();c.translate(x,y-29);bottle(c,i.q.p);if(!R.visit&&!R.edit){E(c,17,-4,10,8,'#3b2114');c.font='900 11px Coustard, serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(i.q.n,17,0);c.textAlign='left';} if(R.ask&&R.ask.want===i.q.p)arrow(c,-58);c.restore();}
    }); }
  if(!R.edit){
    for(const o of R.cust){const[x,y]=P2(o.x,o.y);add(o.x+o.y+.02,()=>{c.save();c.translate(x,y);figure(c,LOOKS[o.L],{...o,a:o.x<0?clamp(1+o.x*2.4,0,1)*o.a:o.a,happy:o.fx||o.st==='drink',drink:o.st==='drink'?o.pot:0});
      if(o.st==='ask')balloon(c,-136+Math.sin(t*4)*2,R.ask===o?'pot:'+o.want:'ui:bang',34);else if(o.say){c.font='900 20px Coustard, serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle=OUT;c.strokeText('...',0,-116);c.fillStyle='#fff';c.fillText('...',0,-116);c.textAlign='left';}c.restore();});}
    if(!R.visit){const k=R.keeper,[x,y]=P2(k.x,k.y);add(k.x+k.y,()=>{c.save();c.translate(x,y);figure(c,KEEPERS[S.look],{...k,a:1,happy:1});c.restore();});}
    else if(R.visit.look!==undefined){const[x,y]=P2(2.5,DOORY+1.5);add(DOORY+4,()=>{c.save();c.translate(x,y);figure(c,R.visit.ai?LOOKS[R.visit.look]:KEEPERS[R.visit.look],{a:1,happy:1,up:t%5<1.4,seed:3});c.restore();});}
    for(const d of R.drops){const u=Math.min(1,d.t/.45),[x,y]=P2(d.x0+(d.x-d.x0)*u,d.y0+(d.y-d.y0)*u),h=Math.sin(u*Math.PI)*46+(u===1&&d.k!=='trash'?Math.abs(Math.sin(t*3+d.x))*5:0);
      add(d.x+d.y+.3,()=>{E(c,x,y,11,5,'rgba(30,12,8,.3)');const im=icon(d.k==='ing'?'ing:'+d.id:'ui:'+d.k),k=(d.k==='trash'?30:28)/Math.max(im.width,im.height);c.drawImage(im,x-im.width*k/2,y-12-h-im.height*k/2,im.width*k,im.height*k);});}
  }
  list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  if(R.sel&&layer(R.sel.t)==='wall'){const s=R.sel;c.save();wallMat(c,s.w||0,s.x);c.fillStyle=canPlace(s,s.x,0,s.w||0)?'rgba(120,240,90,.5)':'rgba(255,70,60,.5)';c.fillRect(-20,-36,40,72);ART_WALL[s.t](c);c.restore();}
  for(const p of R.parts){const[x,y]=P2(p.x,p.y);c.save();c.translate(x+p.ox,y-p.h);drawPart(c,p);c.restore();}
  for(const f of R.floats){const[x,y]=P2(f.x,f.y),k=f.t/1.5;c.save();c.translate(x,y-f.h-k*40);c.globalAlpha=Math.min(1,(1-k)*2.5);c.font='900 15px Coustard, serif';c.textAlign='center';c.lineWidth=4;c.lineJoin='round';c.strokeStyle=OUT;c.strokeText(f.s,0,0);c.fillStyle=f.c;c.fillText(f.s,0,0);
    if(f.ic){const im=icon(f.ic),s=20/Math.max(im.width,im.height);c.drawImage(im,-im.width*s/2,-34,im.width*s,im.height*s);}c.restore();}
  if(S.set.wx&&!R.edit){c.save();c.setTransform(dpr,0,0,dpr,0,0);drawWeather(c,W,H,sky,t,1);c.restore();}
  const g=tutTarget();if(g&&!R.edit&&!R.visit){c.save();c.translate(g[0],g[1]);arrow(c,0);c.restore();}
}
function arrow(c,y){ const b=Math.sin(R.t*6)*6;D(c,`M0,${0}`,0,0);c.save();c.translate(0,y+b);D(c,'M-8,-34L8,-34L8,-16L19,-16L0,4L-19,-16L-8,-16Z','#6fd83a',OUT,2.6);D(c,'M-5,-31L-2,-31L-2,-14L-11,-14Z','rgba(255,255,255,.5)');c.restore(); }
function selMark(c,i){ if(i!==R.sel)return;const[x,y]=P2(i.x+.5,i.y+.5),ok=canPlace(i,i.x,i.y);PG(c,[[x,y-20],[x+40,y],[x,y+20],[x-40,y]],ok?'rgba(120,240,90,.65)':'rgba(255,70,60,.65)','#fff',2); }

/* ---------- tutorial ---------- */
const TUT=[
 ["Hello, sweetie! I'm your Fairy Godmother, and this old potion shop is yours now. Those roses are ready. Tap them!",()=>R.drops.some(d=>d.k==='ing')||S.ing.thorn>=3],
 ['Lovely. Now tap the rose thorns to pick them up.',()=>S.ing.thorn>=3||S.items.some(i=>i.b)],
 ['Tap the cauldron, then choose Love Potion and press Brew.',()=>S.items.some(i=>i.b)||S.stats.brews>0],
 ['In it goes! Give it a good stir. Tap the cauldron three times.',()=>S.items.some(i=>i.b&&i.b.s==='brew')||S.stats.brews>0],
 ["Now it bubbles away for half a minute. In a hurry? Tap the cauldron and spend a gem.",()=>S.items.some(caulDone)||S.stats.brews>0],
 ["It's ready! Tap the cauldron to bottle it. The bottles go straight on a table.",()=>S.stats.brews>0],
 ['Now watch the door. Customers drink, and something always happens! Their coins go straight into your bank.',()=>S.stats.took>=3],
];
function tutStep(){ if(S.tut<TUT.length&&TUT[S.tut][1]()){S.tut++;tutShow();if(S.tut===TUT.length)save();} }
function tutTarget(){ if(!S||S.tut>=TUT.length)return null; const I=f=>S.items.find(f),at=(i,h)=>{if(!i)return null;const p=P2(i.x+.5,i.y+.5);return[p[0],p[1]-h];};
  switch(S.tut){case 0:return at(I(i=>i.t==='p_thorn'),76);case 1:case 6:{const d=R.drops.find(d=>d.k!=='trash');if(!d)return null;const p=P2(d.x,d.y);return[p[0],p[1]-34];}case 4:return null;default:return at(I(i=>cat(i.t).cat==='cauldron'),92);} }

/* ---------- picking and pointer input ---------- */
function hit(wx,wy,pad){
  let best=null,bd=-1e9; const test=(o,x,y,hw,top,bot,d)=>{if(wx>x-hw-pad&&wx<x+hw+pad&&wy>y-top-pad&&wy<y+bot+pad&&d>bd){best=o;bd=d;}};
  if(!R.edit){ for(const d of R.drops){const[x,y]=P2(d.x,d.y);const e=pad*2.2;test({k:'drop',o:d},x,y,14+e,28+e,6+e,1e4-Math.hypot(wx-x,wy-y+12));}   // generous, and always wins over furniture
    if(best)return best;
    for(const o of R.cust)if(o.st==='ask'){const[x,y]=P2(o.x,o.y);test({k:'cust',o},x,y,20,158,4,5e3);} if(best)return best; }
  for(const i of V().items){ const a=cat(i.t); if(a.cat==='wall'){if(R.edit){const x=(i.x+.5)*40*(i.w?1:-1),y=(i.x+.5)*20-74;test({k:'item',o:i},x,y,19,34,34,-50);}continue;}
    if(a.cat==='rug'){if(R.edit){const[x,y]=P2(i.x+.5,i.y+.5);if(Math.abs(wx-x)/40+Math.abs(wy-y)/20<1)test({k:'item',o:i},x,y,40,20,20,-20);}continue;}
    if(a.cat==='pet'){const p=R.pets[i.i];if(p){const[x,y]=P2(p.x,p.y);test({k:'item',o:i},x,y,24,!R.edit&&grown(i)&&hatched(i)?112:56,4,p.x+p.y+(grown(i)?30:0));}continue;}
    if(!R.edit&&a.cat==='decor')continue; const[x,y]=P2(i.x+.5,i.y+.5),h={cauldron:R.edit?52:88,table:i.q?78:36,plant:70}[a.cat]||60;test({k:'item',o:i},x,y,a.cat==='cauldron'?32:28,h,12,i.x+i.y+1); }
  return best; }
function tapItem(i){ const a=cat(i.t);
  if(a.cat==='cauldron'){ if(!i.b)openBrew(i);else if(i.b.s==='stir')stir(i);else if(caulDone(i))bottleUp(i);else openManage(i); }
  else if(a.cat==='table'){ if(R.ask&&i.q&&i.q.p===R.ask.want){const c=R.ask;c.vip=1;R.ask=null;goBuy(c,i);sfx('quest');}else openTable(i); }
  else if(a.cat==='plant'){ if(grown(i))harvest(i);else float(i,'Ready in '+time(i.at-Date.now()),'#fff'); }
  else if(a.cat==='pet'){ if(!hatched(i))float(i,'Hatches in '+time(i.hatch-Date.now()),'#fff');else if(grown(i))harvest(i);else{const p=R.pets[i.i];R.floats.push({x:p.x,y:p.y,h:60,s:'Amulet in '+time(i.at-Date.now()),c:'#fff',t:0});burst(p.x,p.y,'heart',3,40);sfx('pet');} } }
function dragTo(sx,sy){ const s=R.sel;if(!s)return;const[wx,wy]=toWorld(sx,sy),N=S.N;
  if(layer(s.t)==='wall'){s.w=wx>0?1:0;s.x=clamp(Math.floor(Math.abs(wx)/40),0,N-1);} else{const y0=wy+6;s.x=clamp(Math.floor((wx/40+y0/20)/2),0,N-1);s.y=clamp(Math.floor((y0/20-wx/40)/2),0,N-1);if(R.pets[s.i]){R.pets[s.i].x=s.x+.5;R.pets[s.i].y=s.y+.5;}} editBar(); }
function select(i){ if(R.sel&&R.sel!==i&&!dropSel())return false; R.sel=i;R.from=i?{x:i.x,y:i.y,w:i.w,f:i.f}:null;relayout();editBar();return true; }
const selOK=()=>R.sel&&canPlace(R.sel,R.sel.x,R.sel.y,R.sel.w||0);
function dropSel(){ if(!R.sel)return true; if(R.sel.isNew){toast('Press Place or Cancel first.');return false;} if(!selOK())Object.assign(R.sel,R.from); R.sel=null;relayout();return true; }
const ptr=new Map(); let down=null,pinch=0;
function bindInput(){
  const sweep=e=>{ if(R.edit||R.visit)return; const[wx,wy]=toWorld(e.clientX,e.clientY); for(const d of[...R.drops])if(d.t>.4){const[x,y]=P2(d.x,d.y);if(Math.hypot(wx-x,wy-y+12)<24){take(d);R.swept=performance.now();}} };
  cv.addEventListener('pointerdown',e=>{ if(!R.playing)return; try{cv.setPointerCapture(e.pointerId);}catch(_){} ptr.set(e.pointerId,[e.clientX,e.clientY]);
    if(ptr.size===2){const a=[...ptr.values()];pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);down=null;return;}
    down={x:e.clientX,y:e.clientY,cx:R.cam.x,cy:R.cam.y,mv:0,touch:e.pointerType!=='mouse'}; const[wx,wy]=toWorld(e.clientX,e.clientY),pad=down.touch?6/R.cam.z:0;
    if(R.edit&&R.sel){const h=hit(wx,wy,pad);if(h&&h.o===R.sel||layer(R.sel.t)==='wall'&&Math.abs(wx-(R.sel.x+.5)*40*(R.sel.w?1:-1))<28&&Math.abs(wy-(R.sel.x+.5)*20+74)<44)down.drag=1;}
    else if(R.edit){const h=hit(wx,wy,pad);if(h){down.pick=h.o;}} });
  cv.addEventListener('pointermove',e=>{ if(!R.playing)return; const p=ptr.get(e.pointerId); if(!p){if(e.pointerType==='mouse')sweep(e);return;} p[0]=e.clientX;p[1]=e.clientY;
    if(ptr.size===2){const a=[...ptr.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch)zoomAt((a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,d/pinch);pinch=d;return;}
    if(!down)return; const dx=e.clientX-down.x,dy=e.clientY-down.y; if(Math.hypot(dx,dy)>(down.touch?10:5))down.mv=1; if(!down.mv)return;
    if(down.pick&&!down.drag){if(select(down.pick))down.drag=1;down.pick=null;}
    if(down.drag)dragTo(e.clientX,e.clientY); else{R.cam.x=down.cx-dx/R.cam.z;R.cam.y=down.cy-dy/R.cam.z;clampCam();sweep(e);} });
  const up=e=>{ ptr.delete(e.pointerId); if(ptr.size)return void(down=null); pinch=0; const d=down;down=null; if(!d||d.mv||!R.playing||e.type==='pointercancel')return;
    const[wx,wy]=toWorld(e.clientX,e.clientY),h=hit(wx,wy,d.touch?8/R.cam.z:2);
    if(R.edit){ if(R.sel&&(!h||h.o===R.sel||R.sel.isNew))dragTo(e.clientX,e.clientY); else if(h)select(h.o); return; }
    if(performance.now()-(R.swept||-1e9)<400&&!(h&&h.k==='drop'))return;   // the pointer just picked something up; do not also press what is behind it
    if(R.visit){if(h&&h.k==='item'&&h.o.q)toast(POT[h.o.q.p][0]+': '+POT[h.o.q.p][10]);return;}
    if(!h){const x=Math.floor((wx/40+wy/20)/2),y=Math.floor((wy/20-wx/40)/2);R.ask=null;if(x>=0&&y>=0&&x<S.N&&y<S.N)R.keeper.path=route(R.keeper.x,R.keeper.y,x,y);return;}
    if(h.k==='drop'){take(h.o);R.swept=performance.now();}else if(h.k==='cust'){R.ask=R.ask===h.o?null:h.o;if(R.ask){sfx('tap');toast('They want '+POT[h.o.want][0]+'. Tap it on its table for triple coins!');}}else tapItem(h.o); };
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();if(R.playing)zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0015));},{passive:false});
  for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault());   // stops iOS zooming the page itself
  addEventListener('resize',resize); const leave=()=>{if(S&&R.playing)for(const d of[...R.drops])if(d.k!=='trash')take(d);save();}; // nothing left on the floor is lost
  addEventListener('pagehide',leave); document.addEventListener('visibilitychange',()=>{if(document.hidden){leave();if(AC)AC.suspend();}else if(AC)AC.resume();});
  addEventListener('keydown',e=>{if(e.key==='Escape')acts.close();});
}
function zoomAt(sx,sy,k){ const a=toWorld(sx,sy);R.cam.z*=k;clampCam();const b=toWorld(sx,sy);R.cam.x+=a[0]-b[0];R.cam.y+=a[1]-b[1];clampCam(); }

/* ---------- sound: everything is synthesised ---------- */
let AC=null,out=null,musicT=0,lastS={};
function audioOn(){ try{ if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=.5;out.connect(AC.destination);setInterval(music,200);} if(AC.state!=='running')AC.resume(); }catch(e){} }
function tone(f,t,d,v,type='sine',f2){ const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02); }
function sfx(k,soft){ if(!AC||!S||!S.set.sfx||AC.state!=='running')return; const t=AC.currentTime; if(lastS[k]&&t-lastS[k]<.05)return;lastS[k]=t; const n=(a,g,d,v,ty)=>a.forEach((f,i)=>tone(f,t+i*g,d,v,ty));
  ({coin:()=>n([988,1319],.06,.16,.16,'triangle'),xp:()=>n([784,1047,1568],.05,.16,.12,'triangle'),pluck:()=>tone(420,t,.12,.22,'triangle',760),plop:()=>n([300,220,160],.09,.16,.25),stir:()=>tone(180,t,.25,.25,'sine',340),cork:()=>{tone(240,t,.07,.4,'sine',900);n([660,880],.09,.2,.12,'triangle');},poof:()=>tone(700,t,.3,.07,'sine',1500),
    tap:()=>tone(600,t,.06,.12,'triangle'),no:()=>n([220,180],.1,.16,.18,'triangle'),sad:()=>n([330,277,220],.14,.25,.16,'triangle'),sweep:()=>tone(900,t,.16,.12,'triangle',300),pet:()=>n([880,1175,988],.06,.12,.12),quest:()=>n([523,659,784],.09,.25,.15,'triangle'),level:()=>n([523,659,784,1047,784,1047],.11,.35,.17,'triangle'),buy:()=>n([660,523,1047],.06,.15,.13,'triangle')}[k]||(()=>{}))(); }
const TUNE=[[69,0,76],[72,0,0],[71,69,68],[69,0,0],[74,0,77],[76,0,72],[71,0,68],[64,0,0],[69,0,76],[79,0,77],[76,74,72],[74,0,0],[72,74,76],[71,0,74],[69,0,68],[69,0,0]],BASS=[45,45,40,45,38,45,40,40,45,43,48,38,41,43,40,45];
let mBar=0,mAt=0;
function music(){ if(!AC||AC.state!=='running'||!S||!S.set.music||!R.playing){mAt=0;return;} if(mAt<AC.currentTime)mAt=AC.currentTime+.1; while(mAt<AC.currentTime+.6){const b=mBar++%TUNE.length,q=.36,F=m=>440*2**((m-69)/12);
  tone(F(BASS[b]),mAt,.5,.10,'triangle');for(const k of[1,2]){tone(F(BASS[b]+12),mAt+q*k,.18,.035,'triangle');tone(F(BASS[b]+19),mAt+q*k,.18,.03,'triangle');} TUNE[b].forEach((m,i)=>{if(m)tone(F(m),mAt+q*i,.7,.06,'sine');});mAt+=q*3;} }
