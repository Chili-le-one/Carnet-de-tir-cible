
const D=[[1,0],[0,1],[-1,0],[0,-1]],KEY='malterie1',$=id=>document.getElementById(id);
const ICON={houblon:'🍀',levure:'🫧',concasse:'🥣',mout:'🍯',houblonne:'🫖',biere:'🍺',ambre:'🔶',ambree:'🍻',orge:'🌾',eau:'💧',trempe:'🫘',vert:'🌱',malt:'🟤'};
const T={
farm:{n:'Champ',i:'🚜',c:'#b9891c',t:1.8,in:[],out:'orge',help:'Se pose sur les parcelles jaunes. Produit de l’orge.'},
pump:{n:'Moulin',i:'⛲',c:'#2f78b5',t:1.5,in:[],out:'eau',help:'Se pose sur la berge, à côté de la rivière.'},
belt:{n:'Chemin',i:'➡️',help:'Glisse depuis un bâtiment jusqu’à sa destination.'},
house:{n:'Malterie',i:'🏠',c:'#9c4f2c',help:'Pose-la, puis touche-la pour entrer.'},
soak:{n:'Trempe',i:'🛁',c:'#2f78b5',t:1.5,in:['orge','eau'],out:'trempe',help:'Orge + eau → orge trempée.'},
germ:{n:'Germoir',i:'🌿',c:'#4d8a3c',t:2.5,in:['trempe'],out:'vert',help:'Orge trempée → malt vert.'},
kiln:{n:'Touraille',i:'🔥',c:'#b4432c',t:2,in:['vert'],out:'malt',help:'Malt vert → malt.'},
hop:{n:'Houblon',i:'🍀',c:'#3f7d32',t:2,in:[],out:'houblon',help:'Se pose sur les parcelles vert foncé.'},
yeast:{n:'Levure',i:'🧫',c:'#8a6fb0',t:2.5,in:[],out:'levure',help:'Culture de levure, à poser où tu veux.'},
brew:{n:'Brasserie',i:'🏭',c:'#7a3e12',help:'Blonde : amène malt, eau, houblon et levure, puis touche-la pour entrer.'},
mill:{n:'Concasseur',i:'⚙️',c:'#7b7468',t:1.2,in:['malt'],out:'concasse',help:'Malt → malt concassé.'},
mash:{n:'Empâtage',i:'🥘',c:'#b9791c',t:2,in:['concasse','eau'],out:'mout',help:'Malt concassé + eau → moût.'},
boil:{n:'Chaudière',i:'♨️',c:'#b4432c',t:2.5,in:['mout','houblon'],out:'houblonne',help:'Moût + houblon → moût houblonné.'},
ferm:{n:'Fermenteur',i:'🛢️',c:'#5a6b7a',t:3,in:['houblonne','levure'],out:'biere',help:'Moût houblonné + levure → bière blonde.'},
torr:{n:'Torréfaction',i:'🔥',c:'#5a3a2a',help:'Atelier : transforme le malt en malt ambré.'},
brewA:{n:'Ambrée',i:'🍻',c:'#c2551f',help:'Brasserie ambrée : malt ambré, eau, houblon et levure.'},
roast:{n:'Torréfacteur',i:'🔥',c:'#8a4a2a',t:2.5,in:['malt'],out:'ambre',help:'Malt → malt ambré.'},
millA:{n:'Concasseur',i:'⚙️',c:'#7b7468',t:1.2,in:['ambre'],out:'concasse',help:'Malt ambré → concassé.'},
fermA:{n:'Fermenteur',i:'🛢️',c:'#8a4a2a',t:4,in:['houblonne','levure'],out:'ambree',help:'Moût houblonné + levure → bière ambrée.'},
stable:{n:'Écurie',i:'🏠',c:'#9a7a46',t:Infinity,help:'Clôture un pré qui la touche : 4 cases par cheval. Chaque poulain prend un repas (orge et eau) par jour pendant 3 jours.'},
relais:{n:'Relais',i:'relais',c:'#8a6a42',t:Infinity,help:'Les porteurs y déposent leur charge sur les longs trajets, un autre la reprend. À poser au bord d’un chemin.'},
port:{n:'Port',i:'port',c:'#2f6f8f',t:Infinity,help:'À poser sur la côte. Touche-le pour changer d’île.'},
rot:{n:'Tourner',i:'🔄',help:'Touche un bâtiment ou un chemin pour changer sa sortie.'},
move:{n:'Déplacer',i:'✋',help:'Touche un élément, puis sa nouvelle place.'},
build:{n:'Bâtiments',i:'🏠'},close:{n:'Fermer',i:'🧹'},
up:{n:'Transport',i:'➡️'},del:{n:'Retirer',i:'🧹',help:'Touche ou glisse pour retirer.'}};
const OUT=['farm','hop','pump','yeast','belt','house','brew','torr','brewA','stable','relais','port','rot','move','del'],EXIT=[5,3];
const WS={house:{in:['orge','eau'],rows:[1,4],out:'malt',tools:['belt','soak','germ','kiln','rot','move','del']},brew:{in:['malt','eau','houblon','levure'],rows:[0,1,4,5],out:'biere',tools:['belt','mill','mash','boil','ferm','rot','move','del']},torr:{in:['malt'],rows:[2],out:'ambre',tools:['roast','del']},brewA:{in:['ambre','eau','houblon','levure'],rows:[0,1,4,5],out:'ambree',tools:['millA','mash','boil','fermA','del']}};
const NEUVES=['lager','pils','ipa','stout'];
const maxStock=h=>10*(h.autres?.length||1);
const ports=h=>WS[h.t].in.map((r,i)=>[r,0,WS[h.t].rows[i]]);
let sel=null;
let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}s=s||{map:{},malt:0};s.beer=s.beer||0;
s.coins??=300;s.step??=0;s.done??=0;
const COST={farm:10,pump:10,hop:15,yeast:15,house:50,brew:100,torr:200,brewA:450,stable:500,relais:120,port:1000},NAME={ambre:'sacs de malt ambré',ambree:'tonneaux de bière ambrée',malt:'sacs de malt',biere:'tonneaux de bière blonde'};
function commandeTav(i){const base=[['malt',10],['biere',6],['malt',16],['biere',10]];return base[i]||(s.amb&&i%3==2?['ambree',i+2]:i%2?['biere',8+i*2]:['malt',10+i*4])}
function compter(t,item,n=1){const j=Math.floor((s.heure||0)/240);if(s.stats?.jour!==j)s.stats={jour:j,p:{},c:{},hier:s.stats?.jour===j-1?{p:s.stats.p,c:s.stats.c}:{p:{},c:{}}};s.stats[t][item]=(s.stats[t][item]||0)+n}
function livrer(item){if(item!==order()[0])return;s.done++;terminer()}
/* une commande atteinte ou dépassée est validée */
function terminer(){if(s.done<order()[1])return;const bonus=30+s.step*10;s.coins+=bonus;s.step++;s.done=0;const[a,b]=order();say(`Commande livrée, ${bonus} pièces de prime ! Nouvelle commande : ${b} ${NAME[a]}.`)}
/* une commande commencée garde son produit et sa quantité */
function order(){const cle=s.step+'|'+!!s.tav;if(s.cmd?.cle!==cle)s.cmd={cle,v:nouvelleCommande()};return s.cmd.v}
const nouvelleCommande=()=>s.tav?commandeTav(s.step-3):[['malt',10],['malt',20],['biere',5],['biere',15]][s.step]||[s.step%2?'biere':'malt',20+(s.step-3)*5];
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
let room=null,tool='none',time=0;
const W=()=>room?larg(room):20,H=()=>room?6:42,grid=()=>room?room.g:s.map;
/* un paysage par terrain : 0 départ, 1 plaine à l'est, 2 houblonnière au sud, 3 étang */
const zoneDe=(x,y)=>Math.floor(x/10)+2*Math.floor(y/14),owned=(x,y)=>x<20&&y<42&&(s.own||[0]).includes(zoneDe(x,y))&&terre(x,y);
const lisse=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const RIV=[v=>7.5-lisse((v-4)/2)+lisse((v-8)/2),v=>2.5+2*lisse((v-6)/2)],RIVH=u=>5.5+lisse((u-4)/2);
function river(x,y){if(x<0||y<0||x>=20||y>=28)return false;const z=zoneDe(x,y),X=x%10,Y=y%14;
 if(z<2)return X===Math.floor(RIV[z](Y+.5));
 if(z===2){const r=Math.floor(RIVH(X+.5));return Y===r||X===7&&Y<r}
 return X===4&&Y<4||((X-4.5)/2.8)**2+((Y-6.5)/3.3)**2<1}
const CHAMPS=[[[0,0,3,4],[0,10,3,4]],[[5,0,5,6],null],[[0,0,4,3],[0,9,7,5]],[[0,11,3,3],[7,0,3,4]]];
/* un champ est toujours semé par le joueur */
const dans=(i,x,y)=>s.plant?.[x+','+y]===(i?'h':'o');
const field=(x,y)=>dans(0,x,y),hops=(x,y)=>dans(1,x,y),inView=()=>true;let view=0;
/* sens du pont possible sur une case d'eau : 'h' traverse une rivière verticale, 'v' une horizontale */
function pont(x,y){if(!river(x,y))return null;const z=zoneDe(x,y),X=x%10,Y=y%14,droit=f=>a=>Math.abs(f(a+.02)-f(a+.98))<.01;
 if(z<2)return droit(RIV[z])(Y)?'h':null;
 if(z===2){const r=Math.floor(RIVH(X+.5));return Y===r?(X!==7&&droit(RIVH)(X)?'v':null):'h'}return X===4&&Y<3?'h':null}
const bank=(x,y)=>!river(x,y)&&(river(x-1,y)||river(x+1,y)||river(x,y-1)||river(x,y+1));
const isHub=(x,y)=>x>=3&&x<5&&y>=6&&y<8;
const isPort=(x,y)=>(x==larg(room)-1&&y==EXIT[1])||(x==0&&WS[room.t].rows.includes(y));
const fits=(t,x,y)=>t=='farm'?field(x,y):t=='hop'?hops(x,y):t=='pump'?bank(x,y):true;
const free=(x,y)=>x>=0&&y>=0&&(room?x<W()&&y<H()&&!isPort(x,y):owned(x,y)&&(!river(x,y)||tool==='belt'&&!!pont(x,y))&&!isHub(x,y)&&!(s.tav&&x===18&&y===10)&&!(tool==='belt'&&!room&&(s.plant?.[x+','+y]||field(x,y)||hops(x,y))));
const make=(t,d)=>{const c={t,d,p:0,q:[],item:null,out:null};if(WS[t]){c.g={};c.buf=Object.fromEntries(WS[t].in.map(i=>[i,0]));c.stock=0;c.level=1;c.workers=[]}return c};
const say=t=>$('help').textContent=t;
function hud(){$('title').textContent=room?T[room.t].n:'La Brasserie';$('back').hidden=!room;
 $('stat').innerHTML=room?`${pic('coin')} ${s.coins} &nbsp; Niv.${room.level||1} &nbsp;${pic(ICON[WS[room.t].out])}${room.stock}/${maxStock(room)}`:`${pic('coin')} ${s.coins} &nbsp; ${pic(ICON[order()[0]]||ICON.biere)} ${s.done}/${order()[1]}`}
let menu=false,ask=null;
function nav(){const list=(room?WS[room.t].tools:OUT).filter(k=>!['belt','del','rot','move'].includes(k));$('nav').innerHTML='';
 const quick=room?['build','up']:['build','up'];
 for(const k of menu?[...list,'close']:quick){const b=document.createElement('button'),cur=k=='build'&&list.includes(tool);b.innerHTML=`<b>${pic(T[cur?tool:k].i)}</b>${T[k].n}${menu&&COST[k]?' · '+COST[k]:''}`;if(k==tool||cur)b.className='on';
  b.onclick=()=>{ask=null;if(k=='up')return upgrade();sel=null;if(k=='build')menu=true;else{menu=false;if(k=='close'){if(!room)tool='none'}else if(k==tool&&!room){tool='none';say('Glisse pour te déplacer sur la carte.')}else{tool=k;say(T[k].help)}}nav()};$('nav').appendChild(b)}
 $('in').hidden=!(sel&&WS[grid()[sel]?.t])}
$('in').onclick=()=>{if(sel)enter(grid()[sel])};
function enter(h){room=h;sel=null;menu=false;tool=h?'soak':'none';
 if(h){
  h.level=Math.max(1,Math.min(5,h.level||1));
  if(!Array.isArray(h.workers))h.workers=[];
  // Migration des anciens ateliers : les anciens chemins deviennent des sols libres.
  for(const k of Object.keys(h.g||{}))if(h.g[k].t==='belt')delete h.g[k];
  ensureWorkers(h);
 }
 hud();nav();say(!h?'Malterie : orge + eau. Brasserie : malt, eau, houblon, levure.':h.t=='house'?'Les ouvriers transportent automatiquement l’orge, l’eau et le malt entre les machines.':'Les ouvriers approvisionnent automatiquement les machines et évacuent les tonneaux.')}
$('back').onclick=()=>enter(null);
function push(G,h,x,y,d,item){
 if(h){EXIT[0]=larg(h)-1;if(x==EXIT[0]&&y==EXIT[1]){if(item!=WS[h.t].out||h.stock>=maxStock(h))return false;h.stock++;compter('p',item);return true}}
 else if(isHub(x,y)){if(item!='malt'&&item!='biere'&&item!='ambree'&&!NEUVES.includes(item)&&!(item=='ambre'&&s.tav))return false;s[item=='malt'||item=='ambre'?'malt':'beer']++;if(s.tav){s.depot??={};s.depot[item]=(s.depot[item]||0)+1;if(item=='ambree')s.amb=1;return true}s.coins+=(s.tav?{malt:1,biere:4,ambree:8}:{malt:2,biere:15,ambree:30})[item];if(item=='ambree')s.amb=1;if(!s.tav)livrer(item);if(!room)hud();return true}
 const c=G[x+','+y];if(!c||c.d==(d+2)%4)return false;
 if(c.t=='belt'){if(c.item)return false;c.item=item;c.p=0;return true}
 if(WS[c.t]){if(c.buf[item]===undefined)return false;if(c.buf[item]<8)c.buf[item]++;if(room==c)hud();return true}
 if(!T[c.t].in.includes(item)||c.q.filter(i=>i==item).length>=3)return false;c.q.push(item);return true}
function walkable(h,x,y){
 EXIT[0]=larg(h)-1;
 if(x<0||y<0||x>=larg(h)||y>=6)return false;
 if((x===0&&WS[h.t].rows.includes(y))||(x===EXIT[0]&&y===EXIT[1]))return false;
 return !h.g[x+','+y];
}
function neighbors(h,x,y){
 return D.map(([dx,dy])=>[x+dx,y+dy]).filter(([nx,ny])=>walkable(h,nx,ny));
}
function pathfind(h,start,goal){
 const key=(x,y)=>x+','+y,sk=key(start[0],start[1]),gk=key(goal[0],goal[1]);
 if(sk===gk)return [];
 const queue=[[start[0],start[1]]],prev={[sk]:null};
 for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i];
  for(const [nx,ny] of neighbors(h,x,y)){
   const nk=key(nx,ny);if(nk in prev)continue;prev[nk]=key(x,y);
   if(nk===gk){const out=[[nx,ny]];let at=nk;while(prev[at]!==null){at=prev[at];if(at===sk)break;const [ax,ay]=at.split(',').map(Number);out.unshift([ax,ay])}return out}
   queue.push([nx,ny]);
  }
 }
 return null;
}
function approaches(h,x,y){
 return D.map(([dx,dy])=>[x+dx,y+dy]).filter(([ax,ay])=>walkable(h,ax,ay));
}
function ensureWorkers(h){
 const counts=[2,3,4,5,6],count=counts[(h.level||1)-1]||2;
 h.workers=h.workers.slice(0,count);
 while(h.workers.length<count){
  let spot=null;
  for(let y=1;y<9&&!spot;y++)for(let x=1;x<7&&!spot;x++){
   if(walkable(h,x,y)&&!h.workers.some(w=>Math.floor(w.x)===x&&Math.floor(w.y)===y))spot=[x+.5,y+.5];
  }
  if(!spot)break;
  h.workers.push({x:spot[0],y:spot[1],path:[],carry:null,task:null,phase:'idle',anim:Math.random()*6});
 }
}
function sourceAvailable(h,src){
 if(src.type==='buffer')return h.buf[src.item]||0;
 const c=h.g[src.key];return c&&c.out===src.item?(c.outQty||1):0;
}
function destCapacity(h,dst,item){
 if(dst.type==='stock')return Math.max(0,maxStock(h)-h.stock);
 const c=h.g[dst.key];return c?Math.max(0,3-c.q.filter(v=>v===item).length):0;
}
function buildTransportChoices(h,w){
 const sources=[];
 for(const [item,x,y] of ports(h))if((h.buf[item]||0)>0){
  sources.push({type:'buffer',key:'buffer:'+item,item,x,y});
 }
 for(const [key,c] of Object.entries(h.g))if(c.out){
  const [x,y]=key.split(',').map(Number);
  sources.push({type:'machine',key,item:c.out,x,y});
 }
 const destinations=[];
 for(const [key,c] of Object.entries(h.g)){
  if(!T[c.t]?.in)continue;
  const [x,y]=key.split(',').map(Number);
  for(const item of T[c.t].in)destinations.push({type:'machine',key,item,x,y});
 }
 if(h.stock<maxStock(h))destinations.push({type:'stock',key:'stock',item:WS[h.t].out,x:EXIT[0],y:EXIT[1]});
 const reservedSources=new Set(),reservedDests=new Set();
 for(const other of h.workers)if(other.task){
  if(other.task.source.type!=='buffer')reservedSources.add(other.task.source.key);
  reservedDests.add(other.task.dest.key+other.task.source.item);
 }
 const choices=[];
 const sx=Math.floor(w.x),sy=Math.floor(w.y);
 for(const src of sources){
  if(reservedSources.has(src.key))continue;
  const srcApproaches=approaches(h,src.x,src.y);
  for(const dst of destinations){
   if(dst.item!==src.item||reservedDests.has(dst.key+dst.item)||destCapacity(h,dst,src.item)<=0)continue;
   const dstApproaches=approaches(h,dst.x,dst.y);
   let best=null;
   for(const a of srcApproaches){
    const p1=pathfind(h,[sx,sy],a);if(p1===null)continue;
    for(const b of dstApproaches){
     const p2=pathfind(h,a,b);if(p2===null)continue;
     const score=p1.length+p2.length;
     if(!best||score<best.score)best={score,sourceApproach:a,destApproach:b,path:p1};
    }
   }
   if(best)choices.push({score:best.score,source:src,dest:dst,sourceApproach:best.sourceApproach,destApproach:best.destApproach,path:best.path});
  }
 }
 choices.sort((a,b)=>a.score-b.score);
 return choices;
}
function assignWorkerTask(h,w){
 const choice=buildTransportChoices(h,w)[0];if(!choice)return;
 w.task={source:choice.source,dest:choice.dest,sourceApproach:choice.sourceApproach,destApproach:choice.destApproach};
 w.path=choice.path;w.phase='toSource';
}
function moveWorker(w,dt){
 let budget=dt*1.35*(a('mains')?1.3:1);
 while(budget>0&&w.path.length){
  const [tx,ty]=w.path[0],cx=tx+.5,cy=ty+.5,dx=cx-w.x,dy=cy-w.y,dist=Math.hypot(dx,dy);
  if(dist<.001){w.x=cx;w.y=cy;w.path.shift();continue}
  const travel=Math.min(dist,budget);w.x+=dx/dist*travel;w.y+=dy/dist*travel;budget-=travel;
  if(travel>=dist-.001){w.x=cx;w.y=cy;w.path.shift()}else break;
 }
}
function getSourceCount(h,src){return sourceAvailable(h,src)}
function takeFromSource(h,src,limit){
 const qty=Math.min(3,limit,getSourceCount(h,src));
 if(qty<=0)return 0;
 if(src.type==='buffer')h.buf[src.item]-=qty;
 else{const c=h.g[src.key];c.outQty=(c.outQty||1)-qty;if(c.outQty<=0){c.out=null;c.outQty=0;}}
 return qty;
}
function deliverToDestination(h,dst,item,qty){
 if(dst.type==='stock'){const n=Math.min(qty,maxStock(h)-h.stock);h.stock+=n;compter('p',WS[h.t].out,n);return n}
 const c=h.g[dst.key];if(!c)return 0;
 const n=Math.min(qty,3-c.q.filter(v=>v===item).length);
 for(let i=0;i<n;i++)c.q.push(item);
 return n;
}
function simulateWorkers(h,dt){EXIT[0]=larg(arguments[0])-1;
 ensureWorkers(h);
 let changed=false;
 for(const w of h.workers){
  w.anim=(w.anim||0)+dt*4.5;
  if(w.phase==='idle')assignWorkerTask(h,w);
  if(!w.task)continue;
  moveWorker(w,dt);
  if(w.path.length)continue;
  if(w.phase==='toSource'){
   const available=getSourceCount(h,w.task.source);
   const capacity=destCapacity(h,w.task.dest,w.task.source.item);
   const qty=takeFromSource(h,w.task.source,capacity);
   if(qty<=0){w.task=null;w.phase='idle';continue}
   w.carry={item:w.task.source.item,qty};changed=true;
   const [sx,sy]=w.task.sourceApproach;
   const [dx,dy]=w.task.destApproach;
   w.path=pathfind(h,[sx,sy],[dx,dy])||[];
   w.phase='toDest';
  }else if(w.phase==='toDest'){
   if(w.carry){const n=deliverToDestination(h,w.task.dest,w.carry.item,w.carry.qty);if(n<w.carry.qty){
    // Le surplus reste porté et sera livré lors d'une nouvelle tentative.
    w.carry.qty-=n;
   }else w.carry=null;}
   if(w.carry&&w.carry.qty>0){
    w.path=pathfind(h,[Math.floor(w.x),Math.floor(w.y)],w.task.destApproach)||[];
    if(!w.path.length){w.task=null;w.phase='idle';w.carry=null}
   }else{w.task=null;w.phase='idle';changed=true}
  }
 }
 if(changed)hud();
}
function stepMachines(G,dt){
 for(const k in G){
  const c=G[k];if(c.t==='belt'||(c.out&&(c.outQty||1)>=3))continue;
  const r=T[c.t];if(!r?.in)continue;
  if(r.in.every(i=>c.q.includes(i))){
   c.p+=dt;
   if(c.p>=r.t){
    c.p=0;r.in.forEach(i=>c.q.splice(c.q.indexOf(i),1));
    if(c.out===r.out)c.outQty=(c.outQty||1)+1;
    else{c.out=r.out;c.outQty=1}
   }
  }
 }
}
function step(G,h,dt){
 if(h){simulateWorkers(h,dt);stepMachines(G,dt);return}
 for(const k in G){
  const c=G[k],[x,y]=k.split(',').map(Number),nx=x+D[c.d][0],ny=y+D[c.d][1];
  if(WS[c.t]){
   step(c.g,c,dt);
   if(c.stock&&push(G,h,nx,ny,c.d,WS[c.t].out))c.stock--;
   continue;
  }
  if(c.t==='belt'){
   if(c.item){c.p=Math.min(1,c.p+dt*.7);if(c.p>=1&&push(G,h,nx,ny,c.d,c.item))c.item=null}
   continue;
  }
  if(c.out){if(push(G,h,nx,ny,c.d,c.out))c.out=null;continue}
  const r=T[c.t];if(r?.in?.every(i=>c.q.includes(i))){c.p+=dt;if(c.p>=r.t){c.p=0;r.in.forEach(i=>c.q.splice(c.q.indexOf(i),1));c.out=r.out}}
 }
}

const cv=$('c');let g=cv.getContext('2d'),cw=0,ch=0,S=30,ox=0,oy=0;
new ResizeObserver(()=>{cw=cv.clientWidth;ch=cv.clientHeight;const r=Math.min(devicePixelRatio||1,1.5);cv.width=cw*r;cv.height=ch*r;g.setTransform(r,0,0,r,0,0)}).observe(cv);
function rect(x,y,w,col,r=0){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,w,r);g.fill()}
const W_='#8a5a2e',M_='#8b959c',G_='#5c9a38',Y_='#e8b732',B_='#3f8fd0',K_='#4a3520',C_='#f6ead0',R_='#b4432c';
const sack=c=>[['p',c,-3,-2,3,-2,4,4,-4,4],['r',c,-2,-4,4,2,1],['r',K_,-2,-2.3,4,.7]];
const barrel=c=>[['r',W_,-3,-4,6,8,2],['r',K_,-3.2,-2.5,6.4,.8],['r',K_,-3.2,1.7,6.4,.8],['c',c,0,0,1.6]];
const pot=c=>[['r',M_,-4,-1,8,5,2],['r',c,-3.5,-2,7,2,1],['r',K_,-4.6,-1.3,9.2,.8]];
const house=(w,r)=>[['r',w,-3.5,-1,7,5],['p',r,-4.5,-.5,0,-4.5,4.5,-.5],['r',K_,-1,1,2,3]];
const ART={'🔶':sack('#d4561c'),'🍻':barrel('#d4561c'),
coin:[['c','#a97514',0,0,4.2],['c','#f2c33c',0,0,3.3],['r','#a97514',-.5,-2,1,4]],
'🌾':[['r',Y_,-.4,-2,.8,6],['c',Y_,0,-3,1.2],['c',Y_,-1.4,-1.5,1.1],['c',Y_,1.4,-1.5,1.1],['c',Y_,-1.4,.5,1.1],['c',Y_,1.4,.5,1.1]],
'💧':[['p',B_,0,-4,2.8,1,-2.8,1],['c',B_,0,1.2,2.9]],
'🫘':[['c','#c99a4a',-2,1,2],['c','#dcb264',2,1,2],['c','#e8c47c',0,-1.5,2]],
'🌱':[['c','#c99a4a',0,2,2],['r',G_,-.3,-3,.6,5],['c',G_,-1.5,-2.5,1.4],['c',G_,1.5,-3,1.4]],
'🟤':sack('#b0763a'),'🥣':sack('#d9b577'),'🍯':barrel(Y_),'🫖':barrel(G_),
'🍀':[['c',G_,0,-1.5,2],['c','#7dbb48',-1.4,.8,2],['c','#7dbb48',1.4,.8,2],['c',G_,0,2.6,1.7]],
'🫧':[['c','#e7dcc0',-1.5,1.5,2.3],['c','#d8c9a4',1.8,.5,1.8],['c','#e7dcc0',0,-2,1.5]],
'🍺':[['r',K_,1.5,-1.5,3,4,1],['r','#d98e16',-3,-2,5.5,6,1],['c','#fffaf0',-2,-2.3,1.5],['c','#fffaf0',0,-2.8,1.7],['c','#fffaf0',1.8,-2.2,1.3]],
'🚜':[['r','#b98a35',-4,1,8,3,1],['r',Y_,-3,-3,1,4],['r',Y_,-.5,-4,1,5],['r',Y_,2,-3,1,4]],
'⛲':[['r',M_,-2,-1,4,5,1],['r',K_,-.5,-4,1,3],['r',K_,0,-4,4,1],['c',B_,3.5,-1.5,1]],
'➡️':[['p','#b08a58',-5,3,-1,-3,1,-3,5,3]],
'🏠':house('#eddcb4',R_),'🏭':house('#c98a5a','#7a3e12'),'🏚️':house('#c9a06a',K_),
'🛁':pot(B_),'🥘':pot(Y_),'♨️':[...pot('#d98e16'),['p',R_,-2,5,0,3,2,5]],
'🌿':[['r',W_,-4,1,8,3],['c',G_,-2,0,1.3],['c',G_,0,-1,1.5],['c',G_,2,0,1.3]],
'🔥':[['p','#d9531e',0,-4.5,3.5,2,0,4,-3.5,2],['p',Y_,0,-1,1.8,2.5,-1.8,2.5]],
'⚙️':[['r',M_,-1,-4.5,2,9],['r',M_,-4.5,-1,9,2],['c',M_,0,0,3.2],['c',K_,0,0,1.2]],
'🛢️':barrel('#e8d9b0'),'🧫':[['r','#cfe4ea',-1,-4,2,3],['p','#cfe4ea',-1,-1,1,-1,4,4,-4,4],['p','#c9a9dd',-2.4,1.5,2.4,1.5,4,4,-4,4]],
'🧹':[['p',R_,-4,-3,-3,-4,4,3,3,4],['p',R_,3,-4,4,-3,-3,4,-4,3]],
'✋':[['p',K_,0,-5,2,-2,-2,-2],['p',K_,0,5,2,2,-2,2],['p',K_,-5,0,-2,-2,-2,2],['p',K_,5,0,2,-2,2,2],['r',K_,-.6,-3,1.2,6],['r',K_,-3,-.6,6,1.2]],
'🔄':[['c',K_,0,0,3.8],['c',C_,0,0,2.3],['r',C_,0,-5,5,4.5],['p',K_,1,-5,5,-1.5,1,-.5]]};
ART.relais=barrel('#8a5a2e');ART.port=barrel('#2f6f8f');
function art(k,x,y,z){const u=z/10;for(const[o,c,...a]of ART[k]){const q=a.map((v,i)=>o=='p'?(i%2?y:x)+v*u:v*u);if(o=='p')poly(c,...q);else if(o=='c')disc(x+q[0],y+q[1],q[2],c);else box(x+q[0],y+q[1],q[2],q[3],c,q[4]||0)}}
const pics={};
function pic(k){if(!pics[k]){const n=document.createElement('canvas');n.width=n.height=64;const old=g;g=n.getContext('2d');art(k,32,32,62);g=old;pics[k]=n.toDataURL()}return `<img src="${pics[k]}" width="24" height="24" alt="" style="vertical-align:middle">`}
function line(col,w,x1,y1,x2,y2){g.strokeStyle=col;g.lineWidth=Math.max(w,1/g.getTransform().a);g.lineCap='butt';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}

function icon(t,x,y,z){if(ART[t])return art(t,x,y,z*1.15);g.font=`${z}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(t,x,y)}
const mid=(x,y)=>[ox+(x+.5)*S,oy+(y+.5)*S];
function poly(col,...p){g.fillStyle=col;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()}
function box(x,y,w,h,col,r=0){const k=g.getTransform().a,x1=Math.round(x*k),y1=Math.round(y*k),x2=Math.max(x1+1,Math.round((x+w)*k)),y2=Math.max(y1+1,Math.round((y+h)*k));g.fillStyle=col;g.fillRect(x1/k,y1/k,(x2-x1)/k,(y2-y1)/k)}
function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}

function oval(x,y,rx,ry,a,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);g.fill()}

function hall(X,Y,w,h,wall,side,roof,dark,u){const p=(c,...a)=>poly(c,...a.map(v=>v*u));p(side,X+w,Y,X+w+1.5,Y-1,X+w+1.5,Y+h-1,X+w,Y+h);p(wall,X,Y,X+w/2,Y-2.6,X+w,Y,X+w,Y+h,X,Y+h);p(dark,X+w/2,Y-2.8,X+w/2+1.5,Y-3.8,X+w+2,Y-.8,X+w+.5,Y+.2);p(roof,X-.5,Y+.2,X+w/2,Y-2.8,X+w/2,Y-2,X,Y+.6);p(roof,X+w/2,Y-2.8,X+w+.5,Y+.2,X+w,Y+.6,X+w/2,Y-2);
 const t='#4a2f18',L=(a,b,c,d)=>line(t,u*.35,a*u,b*u,c*u,d*u);for(const a of[X+.15,X+w-.15])L(a,Y+.3,a,Y+h);for(const b of[Y+.5,Y+h-.15])L(X,b,X+w,b);L(X,Y+h,X+1.5,Y+.5);L(X+w,Y+h,X+w-1.5,Y+.5);
 for(let i=1;i<4;i++)L(X+w/2+i*.45,Y-3.1-i*.0+i*.65,X+w/2+1.5+i*.45,Y-4.1+i*.75)}
function smoke(x,y,u){for(let i=0;i<3;i++){const a=(time*.4+i/3)%1;disc(x+a*u*2,y-a*u*4,u*(.5+a),`rgba(245,245,240,${.75-a*.75})`)}}

function building(c,x,y){if(!room){outdoor(c.t,x,y);return}const u=S/10,col=T[c.t].c;g.save();g.translate(x,y);box(-u*4,u*2.5,u*9,u*2.5,'#0004',u*2);
 if(c.t=='house'||c.t=='brew'){box(-u*4,-u,u*8,u*5.5,c.t=='brew'?'#c98a5a':'#eddcb4');box(u*1.8,-u*5,u*1.6,u*3,'#6d4a3a');for(let i=0;i<3;i++){const a=(time*.5+i/3)%1;disc(u*2.6+a*u*2,-u*5-a*u*4,u*(.6+a),`rgba(245,245,240,${.8-a*.8})`)}
  poly(col,-u*5,-u*.5,0,-u*5,u*5,-u*.5);box(-u*1.2,u*1.5,u*2.4,u*3,'#5a3a1c',u);box(-u*3.4,u*.6,u*1.6,u*1.6,'#ffd86b');box(u*1.8,u*.6,u*1.6,u*1.6,'#ffd86b')}
 else if(!room){box(-u*3.5,-u*1.5,u*7,u*6,'#e4cfa0');box(-u*3.5,u*3.6,u*7,u*.9,'#8a6a42');poly(col,-u*4.8,-u,0,-u*5,u*4.8,-u);icon(T[c.t].i,0,u*1.6,u*4)}
 else{box(-u*4.5,-u*4.5,u*9,u*9,col,u*2.5);box(-u*3.6,-u*4,u*7.2,u*2,'#fff3',u);disc(0,u*.3,u*3.2,'#fff3d6');icon(T[c.t].i,0,u*.5,u*4.6)}
 g.restore()}

const cell=e=>{const r=cv.getBoundingClientRect();return[Math.floor((e.clientX-r.left-ox)/S),Math.floor((e.clientY-r.top-oy)/S)]};
function tap(x,y){const G=grid(),k=x+','+y,c=G[k];
 if(tool=='del'){if(!c)return;if(WS[c.t]&&ask!==k){ask=k;say('Touche encore pour démolir l’atelier et tout son intérieur.');return}s.coins+=COST[c.t]||0;delete G[k];hud();return}
 if(c&&c.t!='belt'){sel=k;menu=false;nav();say(WS[c.t]?'« Entrer » pour l’ouvrir.':T[c.t].help);return}
 if(sel){sel=null;nav();say('');return}
 if(!free(x,y))return;
 if(c){if(tool=='belt')c.d=(c.d+1)%4;return}
 if(tool!='belt'&&!fits(tool,x,y))return say(T[tool].help);
 if(!room&&COST[tool]){if(s.coins<COST[tool])return say(`Il faut ${COST[tool]} pièces.`);if(!reserveOk(COST[tool],tool))return;s.coins-=COST[tool]}
 if(tool==='none')return;G[k]=make(tool,0);if(tool==='belt'&&!room)D.forEach(([dx,dy],i)=>{const o=G[(x+dx)+','+(y+dy)];if(o?.t==='belt'){link(G[k],i);link(o,(i+2)%4)}});hud()}
function drag(a,b){let[x,y]=a;const G=grid();while(x!=b[0]||y!=b[1]){const d=x<b[0]?0:x>b[0]?2:y<b[1]?1:3,nx=x+D[d][0],ny=y+D[d][1];
 if(tool=='del'){for(const k of[x+','+y,nx+','+ny])if(G[k]&&!WS[G[k].t]){s.coins+=COST[G[k].t]||0;delete G[k];hud()}}
 else{const k=x+','+y,n=nx+','+ny;if(!G[k]&&free(x,y))G[k]=make('belt',d);if(!G[n]&&free(nx,ny))G[n]=make('belt',d);if(!room&&G[k]?.t==='belt'&&G[n]?.t==='belt'){link(G[k],d);link(G[n],(d+2)%4)}}
 x=nx;y=ny}}
let id=null,first,last,moved,timer,hold=null,pt,start;
const point=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
/* appui long : un bouton Supprimer apparaît à droite ; toucher ailleurs le fait disparaître */
const sup=document.createElement('button');sup.textContent='Supprimer';sup.hidden=true;document.body.appendChild(sup);
sup.style.cssText='position:fixed;z-index:20;padding:10px 12px;font:inherit;font-size:14px;background:#c0392b;color:#fff;border:3px solid #2a1c0e;width:auto';
let cible=null,ignore=false,peint=false,depuis=0;const choix=new Set();
const effacable=(x,y)=>{const k=x+','+y,c=grid()[k];return c?c.t=='belt'&&!c.fix:!room&&!!s.plant?.[k]};
function choisir(x,y){if(!effacable(x,y))return;choix.add(x+','+y);ouvrirSup(x,y);sup.textContent='Supprimer ('+choix.size+')';ouvrirSup(x,y)}
function fermerSup(){const ouvert=!sup.hidden;sup.hidden=true;sup.textContent='Supprimer';choix.clear();cible=null;ask=null;return ouvert}
function ouvrirSup(x,y){const r=cv.getBoundingClientRect();cible=[x,y];sup.hidden=false;
 const gauche=r.left+ox+(x+1)*S+6,l=sup.offsetWidth;
 sup.style.left=(gauche+l>innerWidth-4?r.left+ox+x*S-l-6:gauche)+'px';sup.style.top=(r.top+oy+(y+.5)*S-sup.offsetHeight/2)+'px'}
sup.onclick=()=>{if(choix.size){const avant=tool;tool='del';for(const k of choix)tap(...xy(k));tool=avant;save();say('Sélection supprimée.');return fermerSup()}
 if(!cible)return;const[x,y]=cible,k=x+','+y,avant=tool;tool='del';tap(x,y);tool=avant;save();
 if(!grid()[k]&&!(!room&&s.plant?.[k]))fermerSup()};
$('nav').addEventListener('pointerdown',fermerSup);
cv.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;cv.setPointerCapture(id);first=last=cell(e);start=pt=point(e);moved=false;peint=false;depuis=Date.now();
 if(choix.size&&effacable(...first)){peint=true;ignore=true;choisir(...first);return}
 ignore=fermerSup();
 const k=first+'',c=grid()[k],trace=tool=='belt'||tool=='sorge'||tool=='shoublon'||tool=='spre';
 const bat=c&&c.t!='belt',autre=!trace&&(c&&!c.fix||!c&&!room&&s.plant?.[k]);
 if(bat||autre)timer=setTimeout(()=>{sel=null;menu=false;nav();navigator.vibrate&&navigator.vibrate(30);if(bat){hold=k;ouvrirSup(...first);say('Glisse pour le déplacer, ou touche Supprimer.')}else{peint=ignore=true;choisir(...first);say('Glisse sur d’autres chemins ou champs pour les ajouter.')}},350)};
cv.onpointermove=e=>{if(e.pointerId!==id)return;const avant=pt;pt=point(e);
 const loin=Math.hypot(pt[0]-start[0],pt[1]-start[1])>10;
 if(hold){if(loin){sup.hidden=true;moved=true}return}
 if(peint){const c=cell(e);let[x,y]=last;while(x!==c[0]||y!==c[1]){if(x!==c[0])x+=Math.sign(c[0]-x);else y+=Math.sign(c[1]-y);choisir(x,y)}last=c;return}
 if(loin&&!moved){moved=true;clearTimeout(timer)}
 if(!moved)return;
 if(tool=='belt'||tool=='sorge'||tool=='shoublon'||tool=='spre'){const c=cell(e);if(c+''!=last+''){drag(last,c);last=c}}
 else if(!room){panx+=pt[0]-avant[0];pany+=pt[1]-avant[1]}};
cv.onpointerup=e=>{if(e.pointerId!==id)return;id=null;clearTimeout(timer);
 if(hold){const G=grid(),[x,y]=cell(e),k=x+','+y,c=G[hold];if(k!=hold&&moved){if(free(x,y)&&(!G[k]||G[k].t=='belt')&&fits(c.t,x,y)){G[k]=c;delete G[hold];fermerSup();say('Bâtiment déplacé.')}else say('Impossible de le poser ici.')}hold=null}
 else if(!moved&&!ignore){const p=point(e),pose=!room&&COST[tool]&&tool!='belt';
  if(!pose)tap(...first);
  else if(Math.hypot(p[0]-start[0],p[1]-start[1])<=10&&Date.now()-depuis<300){const k=first+'',libre=!s.map[k]||s.map[k].t=='belt';tap(...first);if(libre&&s.map[k]?.t===tool){tool='none';nav()}}}
 save()};
cv.onpointercancel=()=>{clearTimeout(timer);hold=null;id=null};
cv.oncontextmenu=e=>e.preventDefault();
function ghost(){for(const k of choix){const[x,y]=xy(k);g.fillStyle='#e0302066';g.fillRect(ox+x*S,oy+y*S,S,S)}if(!hold)return;const c=grid()[hold],x=Math.floor((pt[0]-ox)/S),y=Math.floor((pt[1]-oy)/S),k=x+','+y,ok=k==hold||(free(x,y)&&(!grid()[k]||grid()[k].t=='belt')&&fits(c.t,x,y));
 g.fillStyle=ok?'#fff6':'#e0302066';g.fillRect(ox+x*S,oy+y*S,S,S);g.globalAlpha=.55;building(c,pt[0],pt[1]-S*.6);g.globalAlpha=1}
enter(null);
{const[a,b]=order();say(`La taverne demande ${b-s.done} ${NAME[a]}. Livre-les à l’entrepôt.`)}
let t0=performance.now();
requestAnimationFrame(function loop(t){const dt=Math.min(.1,(t-t0)/1000);t0=t;time+=dt;requestAnimationFrame(loop);if(!window.pret)return;step(s.map,null,dt);draw();ghost()});
setInterval(save,5000);
