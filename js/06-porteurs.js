
/* ===== Porteurs autonomes sur la carte : à pied, puis brouettes, puis charrettes ===== */
const LV=[{n:'2 porteurs à pied',nb:2,cap:2,v:1.6,m:0},{n:'3 porteurs à pied',nb:3,cap:2,v:1.7,m:0,prix:150},
{n:'3 brouettes',nb:3,cap:4,v:1.8,m:1,prix:400},{n:'4 brouettes',nb:4,cap:6,v:1.9,m:1,prix:900},
{n:'4 charrettes',nb:4,cap:8,v:2.2,m:2,prix:500},{n:'5 charrettes',nb:5,cap:12,v:2.5,m:2,prix:800}];
s.tl??=0;s.cr??=[];
for(const c of Object.values(s.map))delete c.item;
let armed=0;
function upgrade(){if(room){const n=room.level||1,prix=[200,450,800,1400][n-1];if(!prix)return say('Atelier au niveau maximum : 6 ouvriers.');
 if(Date.now()-armed>4000){armed=Date.now();return say(`Niveau ${n+1} : un ouvrier de plus pour ${prix} pièces. Retouche pour confirmer.`)}
 if(s.coins<prix)return say(`Il faut ${prix} pièces (tu en as ${s.coins}).`);
 if(!reserveOk(prix))return;armed=0;s.coins-=prix;room.level=n+1;ensureWorkers(room);hud();save();return say(`Atelier niveau ${room.level} : ${room.workers.length} ouvriers.`)}
 const a=LV[s.tl],b=LV[s.tl+1];if(!b)return say(`Transport au maximum : ${a.n}, charge ${a.cap}.`);
 if(Date.now()-armed>4000){armed=Date.now();return say(`Actuel : ${a.n} (charge ${a.cap}). Retouche pour avoir ${b.n} (charge ${b.cap}) : ${b.prix} pièces.`)}
 if(s.coins<b.prix)return say(`Il faut ${b.prix} pièces.`);
 if(!reserveOk(b.prix))return;armed=0;s.coins-=b.prix;s.tl++;hud();save();say(`Nouveau transport : ${b.n}, charge ${b.cap}.`)}
const xy=k=>k.split(',').map(Number),path=k=>s.map[k]?.t==='belt';
function access(k){const cells=k==='depot'?['3,6','4,6','3,7','4,7']:k==='taverne'?['18,10']:[k],out=new Set();
 for(const c of cells){const[x,y]=xy(c);for(const[dx,dy]of D){const n=(x+dx)+','+(y+dy);if(path(n))out.add(n)}}return out}
const PARCOURS=new Map();
function parcours(from){let p=PARCOURS.get(from);if(p)return p;const prev={[from]:0},q=[from];
 for(const k of q){const[x,y]=xy(k);for(const[i,[dx,dy]]of D.entries()){const n=(x+dx)+','+(y+dy);if(n in prev||!path(n)||!(s.map[k]?.l&1<<i))continue;prev[n]=k;q.push(n)}}
 PARCOURS.set(from,p={prev,q});return p}
function route(from,goals){if(goals.has(from))return[];const{prev,q}=parcours(from),but=q.find(k=>k!==from&&goals.has(k));if(!but)return null;
 const r=[];for(let a=but;a!==from;a=prev[a])r.unshift(a);return r}
/* plus un bâtiment attend, plus il passe devant ; le prioritaire passe avant tout */
const attente=k=>{const c=s.map[k];if(!c)return 0;const d=time-(c.vu??-99);return d<0?0:Math.min(40,d)};
const here=w=>Math.floor(w.x)+','+Math.floor(w.y);
const have=c=>!c?0:WS[c.t]?c.stock:c.n||0;
function plan(w){PARCOURS.clear();const L=transport(w),others=s.cr.filter(o=>o!==w&&o.job),src=[],dst=[];
 if(w.carry)src.push({k:null,item:w.carry.item});
 else for(const[k,c]of Object.entries(s.map)){const free=have(c)-others.filter(o=>!o.carry&&o.job.src===k).length*L.cap;
  if(c.t!=='belt'&&free>0)src.push({k,item:WS[c.t]?WS[c.t].out:T[c.t].out})}
 for(const[k,c]of Object.entries(s.map))if(WS[c.t]&&!c.pause)for(const item of WS[c.t].in){
  const fill=c.buf[item]+others.filter(o=>o.job.dst===k&&o.job.item===item).length*L.cap;if(fill<12)dst.push({k,item,fill})}
 const relais=Object.entries(s.map).filter(([,c])=>c.t==='relais');
 for(const[k,c]of relais)(c.lots??=[]).forEach(l=>{if(l.de!==s.cr.indexOf(w)&&!others.some(o=>o.job.lot===l))src.push({k:w.carry?null:k,item:l.item,lot:l})});
 if(w.carry)src.splice(1);
 const enStock=relais.flatMap(([,c])=>c.lots),[voulu,nb]=order(),reste=s.tav&&access('taverne').size?nb-s.done-enStock.filter(l=>l.dst==='taverne'&&!others.some(o=>o.job.lot===l)).reduce((t,l)=>t+l.qty,0)-others.filter(o=>o.job.dst==='taverne').reduce((t,o)=>t+(o.carry?o.carry.qty:L.cap),0):0;
 if(reste>0)dst.push({k:'taverne',item:voulu,fill:0});
 for(const[k,c]of Object.entries(s.map))if(c.t==='stable'&&c.besoin>0&&!c.pause){ecurie(c);for(const item of['orge','eau']){
  const fill=c.r[item]+others.filter(o=>o.job.dst===k&&o.job.item===item).length*L.cap;if(fill<c.besoin)dst.push({k,item,fill})}}
 for(const item of['malt','biere','ambree','ambre',...NEUVES])if(!(!s.nt&&reste>0&&item===voulu)&&(item!=='ambre'||s.tav)&&(!s.tav||place(item)>others.filter(o=>o.job.dst==='depot').length*L.cap))dst.push({k:'depot',item,fill:order()[0]===item?0:3});
 /* les porteurs de taverne ne servent qu’elle ; les autres la leur laissent */
 const cibles=w.tav?dst.filter(b=>b.k==='taverne'):s.nt?dst.filter(b=>b.k!=='taverne'):dst;
 for(const[i,n]of Object.entries(s.depot||{})){const libre=n-others.filter(o=>!o.carry&&o.job.src==='depot'&&o.job.item===i).length*L.cap;
  if(!w.carry&&(w.tav||!s.nt&&s.envoi?.[i])&&libre>0)src.push({k:'depot',item:i})}
 if(w.tav&&!w.carry){for(let n=src.length;n--;)if(src[n].k!=='depot')src.splice(n,1)}
 let best=null;
 for(const a of src){const p1=a.k?route(here(w),access(a.k)):[];if(!p1)continue;const at=p1.at(-1)||here(w);
  for(const b of a.lot?[{k:a.lot.dst,item:a.lot.item,fill:0}].filter(b=>w.tav?b.k==='taverne':!s.nt||b.k!=='taverne'):cibles){if(b.item!==a.item||b.k===a.k)continue;const p2=route(at,access(b.k));if(!p2)continue;
   const score=p1.length+p2.length+b.fill*4+rang(b)*1000-attente(a.k)-attente(b.k)-(s.prio&&(a.k===s.prio||b.k===s.prio)?5000:0);if(!best||score<best.score)best={score,src:a.k,dst:b.k,item:a.item,p1,p2,at,lot:a.lot}}}
 /* chargement sans destination : bière et malt retournent à l’entrepôt, le reste est abandonné */
 if(!best){if(w.carry){const{item,qty}=w.carry;if(['malt','ambre','biere','ambree',...NEUVES].includes(item)){s.depot??={};s.depot[item]=(s.depot[item]||0)+qty}w.carry=null}return}w.job={src:best.src,dst:best.dst,item:best.item,lot:best.lot};
 /* long trajet : on dépose à un relais situé en chemin, un autre porteur finira */
 if(!best.lot&&best.p2.length>6&&!w.tav){let court=best.p2.length+4;for(const[k,c]of relais){if(c.lots.reduce((t,l)=>t+l.qty,0)>=24)continue;
   const q1=route(best.at,access(k));if(!q1||q1.length>=best.p2.length)continue;const q2=route(q1.at(-1)||best.at,access(best.dst));
   if(q2&&q2.length<best.p2.length&&q1.length+q2.length<=court){court=q1.length+q2.length;w.job.via=k;if(w.carry)best.p2=q1}}}
 w.path=w.carry?best.p2:best.p1}
/* priorité : 0 livrer la commande, 1 alimenter les ateliers qui la préparent, 2 le reste */
function rang(b){const[voulu]=order();if(b.item===voulu&&b.k===(s.tav?'taverne':'depot'))return 0;
 const utiles=new Set([voulu]);for(let i=0;i<3;i++)for(const r of Object.values(WS))if(utiles.has(r.out))r.in.forEach(x=>utiles.add(x));
 const c=s.map[b.k];return c&&WS[c.t]&&utiles.has(WS[c.t].out)?1:2}
function arrive(w){const j=w.job,L=transport(w),goal=w.carry?j.via||j.dst:j.src;
 if(!access(goal).has(here(w))){w.job=null;return}
 if(s.map[goal])s.map[goal].vu=time;
 if(!w.carry){const c=s.map[j.src];let qty;
  if(j.lot){const i=c?.lots?.indexOf(j.lot)??-1;if(i<0){w.job=null;return}qty=Math.min(L.cap,j.lot.qty);j.lot.qty-=qty;if(j.lot.qty<=0)c.lots.splice(i,1);j.lot=null}
  else if(j.src==='depot'){qty=Math.min(L.cap,s.depot?.[j.item]||0);if(!qty){w.job=null;return}s.depot[j.item]-=qty}
  else{qty=Math.min(L.cap,have(c));if(!qty){w.job=null;return}if(WS[c.t])c.stock-=qty;else c.n-=qty}
  w.carry={item:j.item,qty};if(j.via&&!s.map[j.via])j.via=null;
  const p=route(here(w),access(j.via||j.dst));if(p)w.path=p;else w.job=null}
 else{const c=s.map[j.via||j.dst];let n=0;
  if(j.via){if(c?.t==='relais'){(c.lots??=[]).push({item:j.item,qty:w.carry.qty,dst:j.dst,de:s.cr.indexOf(w)});n=w.carry.qty}}
  else if(j.dst==='taverne')for(;n<w.carry.qty;n++){const bon=order()[0]===j.item;s.coins+=bon?Math.round({malt:3,biere:16,ambree:35}[j.item]*(a('marchand')?1.25:1)):{malt:1,biere:4,ambree:8}[j.item];if(bon)livrer(j.item)}
  else if(j.dst==='depot')for(;n<w.carry.qty;n++)push(s.map,null,3,6,NaN,j.item);
  else if(c&&c.t==='stable'){ecurie(c);n=Math.min(w.carry.qty,8-c.r[j.item]);c.r[j.item]+=n}
  else if(c&&WS[c.t]){n=Math.min(w.carry.qty,12-c.buf[j.item]);c.buf[j.item]+=n;compter('c',j.item,n)}
  w.carry.qty-=n;if(w.carry.qty<=0)w.carry=null;w.job=null;hud()}}
function porters(dt){const L=LV[s.tl],start=[...access('depot')];if(!start.length)return;
 atteler(start);
 s.nt??=0;
 while(s.cr.filter(w=>w.tav).length<s.nt){const[x,y]=xy(start[0]);s.cr.push({x:x+.5,y:y+.5,path:[],job:null,carry:null,d:0,anim:0,tav:1})}
 if(s.tav){s.tavDebut??=s.step;const d=Math.min(3,Math.floor((s.step-s.tavDebut)/3));}
 while(s.cr.filter(w=>!w.cheval&&!w.tav).length<L.nb){const[x,y]=xy(start[s.cr.length%start.length]);s.cr.push({x:x+.5,y:y+.5,path:[],job:null,carry:null,d:0,anim:0})}
 for(const w of s.cr){
  if(!path(here(w))){const[x,y]=xy(start[0]);w.x=x+.5;w.y=y+.5;w.path=[];w.job=null}
  if(!w.job){if((w.repos-=dt)>0)continue;plan(w);if(!w.job){w.repos=.4;continue}}
  let left=dt*transport(w).v*(1-(a('lanternes')?.15:.35)*nuit());
  while(left>0&&w.path.length){if(!path(w.path[0])){w.path=[];w.job=null;break}
   const[x,y]=xy(w.path[0]),dx=x+.5-w.x,dy=y+.5-w.y,l=Math.hypot(dx,dy),m=Math.min(l,left);
   if(l>.001){w.x+=dx/l*m;w.y+=dy/l*m;w.d=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3);w.anim+=m*12}
   left-=m;if(m>=l-.001)w.path.shift()}
  if(w.job&&!w.path.length)arrive(w)}}
const step0=step;
step=function(G,h,dt){if(h)return step0(G,h,dt);
 for(const[k,c]of Object.entries(G)){
  if(c.pause)continue;
  if(WS[c.t]){step0(c.g,c,dt);for(const f of c.autres||[]){if(!f)continue;const g0=c.g,w0=c.workers;c.g=f.g;c.workers=f.workers;step0(c.g,c,dt);f.workers=c.workers;c.g=g0;c.workers=w0}}
  else if(c.t!=='belt'&&(c.n||0)<reserve(k,c)&&!doublon(k)){c.p+=dt*(1+.3*(c.lvl||0))*(a('irrigation')?1.25:1)*(c.t==='farm'||c.t==='hop'?bonusChamp(k)*(a('charrue')?1.3:1):1);if(c.p>=T[c.t].t){c.p=0;c.n=(c.n||0)+1;compter('p',T[c.t].out)}}}
 porters(dt)};
const bouge=w=>{const m=Math.hypot(w.x-(w.px??w.x),w.y-(w.py??w.y))>.0005;w.px=w.x;w.py=w.y;return m};
function drawPorters(){const L=LV[s.tl];
 s.cr.forEach((w,i)=>{if(!inView(w.x))return;const o=((i%3)-1)*S*.07;if(w.tav){PAL.t='#6a2f7a';PAL.T='#a45ab5'}else{PAL.t='#3f6f9e';PAL.T='#5d93c4'}
  if(!(w.dort>0))cart(w.carry?.item,ox+w.x*S+o,oy+w.y*S+o,w.d,w.cheval||L.m===2?null:L.m,bouge(w)?Math.floor(w.anim/1.6)%2:0)})}
const link=(c,i)=>c.l=(c.l||0)|1<<i;
for(const[k,c]of Object.entries(s.map))if(c.t==='belt'&&c.l==null){const[x,y]=xy(k),o=s.map[(x+D[c.d][0])+','+(y+D[c.d][1])];if(o?.t==='belt'){link(c,c.d);link(o,(c.d+2)%4)}}
const PAL={o:'#2a170c',h:'#d9a441',H:'#f2c96a',s:'#f0c092',e:'#2a170c',t:'#3f6f9e',T:'#5d93c4',b:'#7a4a28',p:'#5b4636',w:'#8a5a2e',W:'#c08a4c',g:'#8d8d88'};
const MAN=['............','....oooo....','...obbbbo...','..obbbbbbo..','...obssso...','...osseseo..','....ossso...','...oTTtto...','..oTTttttoo.','..osTtttoso.','..oobbbbboo.','...ottttto..'];
const LEGS=[['...oppoppo..','...opo.opo..','..oppo.oppo.','..ooo...ooo.'],['....opppo...','....oppo....','....oppo....','....oooo....']];
const BARROW=['oo..........','.wwooooooooo','..oWWWWWWWWo','..owwwwwwwo.','...owwwwwo..','....ogggoo..','...ogoooo...','...ogoWogo..','....ogggo...'];
function sprite(rows,x,y){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.'){og.fillStyle=PAL[r[i]];og.fillRect(x+i,y+j,1,1)}})}
function walker(k,X,Y,d,m,f){og.save();og.translate(X,Y);if(d===2)og.scale(-1,1);
 og.fillStyle='#0004';og.fillRect(-7,7,m?22:14,3);
 sprite(MAN.concat(LEGS[f||0]),-6,-8);if(m)sprite(BARROW,4,0);og.restore();
 if(k){const gm=g;g=og;og.setTransform(1,0,0,1,0,0);art(ICON[k],X+(m?(d===2?-10:10):0),Y+(m?-2:-13),10);g=gm}}
function roads(list){const B=list.filter(a=>a[2].t==='belt').map(([x,y])=>{const i=Math.floor((x-ox)/S),j=Math.floor((y-oy)/S);
  const c=grid()[i+','+j];return[x,y,D.map((v,n)=>[n,grid()[(i+v[0])+','+(j+v[1])],isHub(i+v[0],j+v[1])]).filter(([n,o,hub])=>hub||(o&&(o.t!=='belt'||c.l&1<<n))).map(q=>q[0])]});
 for(const[w,col]of[[.62,'#a9825a'],[.5,'#d8bd92']])for(const[x,y,ds]of B){for(const n of ds)line(col,S*w,x,y,x+D[n][0]*S/2,y+D[n][1]*S/2);disc(x,y,S*w/2,col)}
 for(const[x,y]of B){disc(x+S*.16,y+S*.04,S*.03,'#f2e2bc');disc(x-S*.18,y+S*.15,S*.025,'#8a6a42')}}
nav();say('Trace des chemins entre les bâtiments et l’entrepôt : les porteurs font le reste.');
