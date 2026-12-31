/* ===== L'île : mer, côte, quadrillage et choix de la parcelle ===== */
s.own??=[...Array(s.z||1).keys()];
/* marge de mer autour de la carte */
/* six terrains : la carte est plus haute que l'écran, on démarre en haut et on se déplace à deux doigts */
const zoomer1=zoomer;zoomer=function(){S=Math.min(S*1.5,(cw-8)/W())*20/23;zoomer1()};
pany=1e4;PRIX.push(10000,15000);
/* côte : une forme irrégulière propre à chaque partie (1 = rivage) */
const G3=[1,2,3].map(i=>(s.graine%(97*i))/13);
function rivage(X,Y){const u=(X-10)/10,v=(Y-21)/21,t=Math.atan2(v,u);
 return Math.pow(Math.abs(u)**2.3+Math.abs(v)**2.3,1/2.3)/(.98+.09*Math.sin(3*t+G3[0])+.06*Math.sin(5*t+G3[1])+.035*Math.sin(11*t+G3[2]))}
/* les cases déjà utilisées restent toujours sur la terre ferme */
const garde=(x,y)=>!!s.map[x+','+y]||field(x,y)||hops(x,y)||isHub(x,y)||x>=16&&x<=19&&y>=8&&y<=11; /* la taverne reste au sec */
/* montagnes : un massif par terrain à acheter, placé d'après la graine */
const MASSIFS=[1,2,3,4,5].map(z=>{const h=n=>((s.graine%(n+z*31))%100)/100;
 return[(z%2)*10+2+h(211)*6,Math.floor(z/2)*14+(z===1?3+h(307)*3:4+h(307)*7),1.4+h(401)*.9,1.3+h(503)*.8]});
function montagne(x,y){const k=x+','+y;if(x<0||y<0||x>=20||y>=42||garde(x,y)||river(x,y)||SANS?.has(k))return false;
 if(ROCS?.has(k))return true;
 return(x>9||y>13)&&!(x>9&&y>=8&&y<=12)&&rivage(x+.5,y+.5)<.96&&MASSIFS.some(([cx,cy,rx,ry])=>((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<1)}
/* chaque terrain garde entre 90 et 115 cases constructibles : on ajoute de la côte, des rochers ou de la mer */
const PLUS=new Set(),MOINS=new Set(),ROCS=new Set(),SANS=new Set();
const sol=(x,y)=>{const k=x+','+y;return!MOINS.has(k)&&(PLUS.has(k)||rivage(x+.5,y+.5)<.96)};
function terre(x,y){return garde(x,y)||sol(x,y)&&!montagne(x,y)}
/* un massif : sol caillouteux aux bords irréguliers, puis des pics qui se chevauchent, du fond vers l'avant */
let CASES=[],casesA=-9;
function peindreMontagnes(n){const u=Math.max(1,Math.round(S/12)),nuitC=`rgba(14,20,62,${.45*n})`,cases=CASES;
 if(time-casesA>.5){casesA=time;cases.length=0;for(let y=0;y<42;y++)for(let x=0;x<20;x++)if(montagne(x,y))cases.push([x,y])}
 const rond=(cx,cy,rx,ry,c)=>{for(let p=-ry;p<ry;p+=u){const w=rx*Math.sqrt(Math.max(0,1-((p+u/2)/ry)**2));box(cx-w,cy+p,2*w,u+.5,c)}};
 for(const[x,y]of cases)rond(ox+(x+.5)*S,oy+(y+.6)*S,S*.56,S*.5,s.ile==='volcan'?'#261d1f':s.ile==='neiges'?'#c4d3dc':'#6f7a45');
 for(const[x,y]of cases)rond(ox+(x+.5)*S,oy+(y+.65)*S,S*.6,S*.42,s.ile==='volcan'?'#3d3032':s.ile==='neiges'?'#e6eef2':'#7d735c');
 for(const[x,y]of cases){const grand=rn(x,y,11)>.45,h=S*(grand?.82+.13*rn(x,y,12):.55+.15*rn(x,y,12)),l=S*(grand?.5:.38),
   cx=ox+(x+.5+(rn(x,y,13)-.5)*.1)*S,bas=oy+(y+(grand?.95:.8+.2*rn(x,y,14)))*S;
  for(let p=0;p<h;p+=u){const k=(p+u)/h,cran=(rn(x*7+Math.round(p/u),y,15)-.5)*u*2,w=l*k+cran,Y=bas-h+p,neige=grand&&k<.3+.1*rn(Math.round(p/u),x,16);
   box(cx-w,Y,w,u+.5,neige?'#f4f6f5':'#a39c8c');box(cx,Y,w,u+.5,neige?'#c3cfd8':'#645e56');
   box(cx-w-u/2,Y,u,u+.5,'#4a453f');box(cx+w-u/2,Y,u,u+.5,'#4a453f');
   if(n)box(cx-w-u/2,Y,2*w+u,u+.5,nuitC)}
  for(let i=0;i<3;i++)box(cx+(rn(x,y,20+i)-.5)*S,bas-u*(1+i%2),u*2,u*1.5,i%2?'#a39c8c':s.ile==='volcan'?'#2b2224':s.ile==='neiges'?'#f4f6f5':'#57704a')}}
/* une seule rivière, du nord au sud-est */
const cours=v=>v<14?RIV[0](v):7.5+7*lisse((v-15)/11)+Math.sin((v-14)/2)*.9*lisse((v-14)/3);
river=function(x,y){return x>=0&&y>=0&&x<20&&y<42&&x===Math.floor(cours(y+.5))};
pont=function(x,y){return river(x,y)&&!river(x-1,y)&&!river(x+1,y)?'h':null};
for(let z=0;z<6;z++){const C=[];for(let y=0;y<14;y++)for(let x=0;x<10;x++){const X=x+(z%2)*10,Y=y+Math.floor(z/2)*14;if(!river(X,Y))C.push([X,Y,X+','+Y,rivage(X+.5,Y+.5)])}
 const utile=()=>C.filter(([x,y])=>sol(x,y)&&!montagne(x,y));C.sort((p,q)=>p[3]-q[3]);
 for(const[x,y,k]of C){if(utile().length>=(s.ile?65:90))break;if(montagne(x,y))SANS.add(k);if(!sol(x,y))PLUS.add(k)}
 let trop=utile().length-(s.ile?85:115);if(trop<=0)continue;
 if(z){const M=MASSIFS[z-1],d=([x,y])=>Math.hypot(x-M[0],y-M[1]);
  for(const[x,y,k]of utile().filter(([x,y])=>!(x>9&&y>=8&&y<=12)).sort((p,q)=>d(p)-d(q))){if(!trop)break;if(!garde(x,y)){ROCS.add(k);trop--}}}
 else for(const[x,y,k]of utile().reverse()){if(!trop)break;if(!garde(x,y)){MOINS.add(k);trop--}}}
stream=function(){const st=1/g.getTransform().a;
 for(const[hw,col]of[[.73,'#ebcf94'],[.56,'#3f9fd4'],[.35,'#3790c8']])for(let p=0;p<42*S;p+=st)box(ox+(cours(p/S)-hw)*S,oy+p,2*hw*S,st+.5,col);
 for(let j=0;j<54;j++){const t=(j*.8+time*.16)%42;box(ox+(cours(t)+(rn(j,1,2)-.5)*.5-.2)*S,oy+t*S,S*.35,S*.055,j%3?'#a9e0f2':'#6fc0e6')}};
NOMS.splice(0,3,'plaine de l’est','rive du centre','méandre','lande du sud','estuaire');
/* reprise d'une ancienne partie : route de la taverne et constructions à leur place */
if(s.tav&&!s.ile){let av=null;for(const k of ROUTE){const c=s.map[k]?.t==='belt'?s.map[k]:(s.map[k]=make('belt',0));c.fix=1;
 if(av){const[x,y]=xy(av),[X,Y]=xy(k),d=X>x?0:Y>y?1:2;link(s.map[av],d);link(c,(d+2)%4)}av=k}}
for(const[k,c]of Object.entries(s.map)){const[x,y]=xy(k);
 if(c.t==='farm'&&!field(x,y)||c.t==='hop'&&!hops(x,y)||c.t!=='belt'&&river(x,y)||c.t==='pump'&&!bank(x,y)){s.coins+=COST[c.t]||0;delete s.map[k]}}
coudre();save();
const cote=document.createElement('canvas');let cleCote='';
function peindreCote(){cote.width=cv.width;cote.height=cv.height;const c=cote.getContext('2d');c.setTransform(g.getTransform());const p=Math.max(3,S/3);
 for(let y=oy%p-p;y<ch;y+=p)for(let x=ox%p-p;x<cw;x+=p){const X=(x+p/2-ox)/S,Y=(y+p/2-oy)/S,dans=X>0&&X<20&&Y>0&&Y<42,r=rivage(X,Y);
  const cx=Math.floor(X),cy=Math.floor(Y);if(dans&&(sol(cx,cy)||garde(cx,cy)))continue;
  const mer=dans&&MOINS.has(cx+','+cy)?Math.max(r,.98):r;const i=Math.round(X*3),j=Math.round(Y*3);
  c.fillStyle=!dans&&r<.96?'#76ad43':mer<1.02?'#ebcf94':mer<1.07?'#8fd0ea':rn(i>>1,j,5)>.94?'#58b4de':'#2f86b8';c.fillRect(x,y,p+.6,p+.6)}
 const nn=Math.round(nuit()*10)/10;if(nn){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(14,20,62,${.45*nn})`;c.fillRect(0,0,cote.width,cote.height);c.restore()}}
const draw9=draw;draw=function(){draw9();if(room||cw<20||ch<20)return;
 const cle=[cw,ch,S,ox,oy,cv.width,Object.keys(s.map).length,Math.round(nuit()*10)].join();if(cle!==cleCote){cleCote=cle;peindreCote()}
 g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(cote,0,0);g.restore();
 for(let t=0;t<42;t++)if(terre(10,t)&&!river(9,t))box(ox+10*S-1,oy+t*S+S*.2,2,S*.6,'#fff6dcaa');
 for(const l of[14,28])for(let t=0;t<20;t++)if(terre(t,l)&&!river(t,l))box(ox+t*S+S*.2,oy+l*S-1,S*.6,2,'#fff6dcaa');
 const n=nuit();peindreMontagnes(n)};
/* achat : toucher une parcelle voisine, puis la retoucher */
let visee=-1,quand=0;const nomZone=z=>NOMS[z-1];
const tapI=tap;tap=function(x,y){if(!room&&x>=0&&y>=0&&x<20&&y<42){const z=zoneDe(x,y);
  if(s.own.includes(z)&&montagne(x,y))return say('Montagne : on ne peut rien construire ici.');
  if(!s.own.includes(z)){const prix=PRIX[s.own.length-1];
   if(!s.own.some(o=>Math.abs(o%2-z%2)+Math.abs((o>>1)-(z>>1))===1))return say(`Parcelle « ${nomZone(z)} » : achète d’abord une parcelle voisine.`);
   if(visee!==z||Date.now()-quand>4000){visee=z;quand=Date.now();return say(`Parcelle « ${nomZone(z)} » : ${prix} pièces. Retouche-la pour l’acheter.`)}
   if(s.coins<prix)return say(`Il faut ${prix} pièces pour cette parcelle.`);
   if(!reserveOk(prix))return;s.coins-=prix;s.own.push(z);s.z=s.own.length;visee=-1;bgCle='';hud();save();return say(`Parcelle « ${nomZone(z)} » achetée.`)}}
 return tapI(x,y)};
document.head.insertAdjacentHTML('beforeend','<style>#zones{display:none!important}canvas{background:#2f86b8}</style>');
bgCle='';hud();

/* ===== Pont cassé : au sud du terrain de départ, c’est le seul passage ===== */
let CASSE=null;const chercherPont=()=>{for(const y of[10,9,11,8,12])for(let x=1;!CASSE&&x<9;x++)if(river(x,y)&&!river(x-1,y)&&!river(x+1,y)){CASSE=[x,y];break}return CASSE};
const pontLibre=pont;pont=function(x,y){const o=pontLibre(x,y),z=zoneDe(x,y);chercherPont();
 if(z===0&&!s.ile)return s.pont&&CASSE&&x===CASSE[0]&&y===CASSE[1]?'h':null;
 if(!o)return null;return Object.keys(s.map).some(k=>{const[a,b]=xy(k);return k!==x+','+y&&zoneDe(a,b)===z&&river(a,b)})?null:o};
let viseP=0;const tapP=tap;tap=function(x,y){if(!room&&!s.ile&&!s.pont&&chercherPont()&&x===CASSE[0]&&y===CASSE[1]&&s.own.includes(zoneDe(x,y))){
  if(Date.now()-viseP>4000){viseP=Date.now();return say('Pont cassé : 150 pièces pour le réparer. Retouche-le.')}
  if(s.coins<150)return say('Il faut 150 pièces.');s.coins-=150;s.pont=1;bgCle='';hud();save();return}return tapP(x,y)};
const drawB=draw;draw=function(){drawB();if(room||cw<20||ch<20||s.ile||!chercherPont()||s.map[CASSE+''])return;const[x,y]=CASSE,X=ox+x*S,Y=oy+y*S,u=S/10;
 for(const d of s.pont?[0,2,4,6,8]:[0,1.6,7,8.4])box(X+d*u,Y+u*2.5,u*(s.pont?1.8:1.3),u*5,'#8a5a2e');
 box(X,Y+u*2,S,u*.8,s.pont?'#5b3a20':'#0000');if(!s.pont){box(X+u*3.6,Y+u*6,u*2,u,'#5b3a20');g.font=`700 ${S*.6}px monospace`;g.textAlign='center';g.fillStyle='#ffd23f';g.fillText('!',X+S/2,Y+u*3)}};

/* ===== Îles : chaque île garde sa carte ; pièces et technologies sont communes ===== */
const ILES={'':['Île de départ','none'],neiges:['Île des neiges','saturate(.3) brightness(1.3)'],volcan:['Île volcanique','sepia(.6) saturate(.8) brightness(.7)']};
const PROPRE=['map','plant','own','z','graine','cr','tav','pont','depot','envoi','nt','prio','done','quitte'];
const coteIci=(x,y)=>terre(x,y)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!terre(x+a,y+b)&&!river(x+a,y+b));
function voyager(id){s.ile??='';if(id===s.ile)return;s.iles??={};s.quitte=Date.now();
 const ici={};for(const k of PROPRE)ici[k]=s[k];s.iles[s.ile]=ici;
 const la=s.iles[id]||{map:{},plant:{},own:[0],z:1,graine:1+Math.floor(Math.random()*2e9),cr:[],tav:1,pont:0,depot:{},envoi:{},nt:0,prio:null,done:0,quitte:0};
 for(const k of PROPRE)s[k]=la[k];delete s.iles[id];s.ile=id;save();location.reload()}
function menuIles(){panneau('Port');const d=rubrique('Où veux-tu aller ?');
 for(const[id,[nom]]of Object.entries(ILES)){if(id===(s.ile||''))continue;const ouvert=!id||a(id);
  bouton(d,ouvert?nom:`${nom} : à débloquer dans Technos`,()=>ouvert?voyager(id):say('Débloque cette île dans Technos.'))}}
const tapI2=tap;tap=function(x,y){const k=x+','+y;
 if(!room&&tool!=='del'&&s.map[k]?.t==='port'){menu=false;return menuIles()}
 if(!room&&tool==='port'&&!s.map[k]&&!coteIci(x,y))return say('Un port se pose au bord de la mer.');return tapI2(x,y)};
cv.style.filter=ILES[s.ile||''][1];
/* à l'arrivée : un port offert pour repartir, et la production faite en ton absence (10 minutes au plus) */
setTimeout(()=>{if(s.ile){for(const[k,c]of Object.entries(s.map))if(c.fix)delete s.map[k]; /* pas de route de taverne ici */
 if(!Object.values(s.map).some(c=>c.t==='port')){for(let y=1;y<14;y++){const x=[...Array(10).keys()].find(x=>coteIci(x,y)&&!s.map[x+','+y]);if(x!==undefined){s.map[x+','+y]=make('port',0);break}}}
  say(`Bienvenue : ${ILES[s.ile][0]}.`)}
 if(s.quitte){const t=Math.min(600,(Date.now()-s.quitte)/1000);/* par tranches de 8 ms, pour que l'écran reste utilisable */
  s.quitte=0;window.rattrape=true;say('Retour : calcul de la production en cours…');let reste=Math.floor(t*2);const rattrapage=()=>{const fin=performance.now()+8;while(reste>0&&performance.now()<fin){step(s.map,null,.5);reste--}
   if(reste>0)setTimeout(rattrapage,16);else{window.rattrape=false;hud();save()}};rattrapage()}},800);
