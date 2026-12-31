/* ===== 0.30.0 : entrepôt à trois salles et vente par quantité ===== */
STOCKS.silo[0]='Silo à malt';STOCKS.cave[0]='Fût';
const SALLES30={silo:['Silos à malt',ICON.malt,[600,1500],'sacs de malt'],cave:['Cave à fûts',ICON.ambree,[800,2000],'tonneaux'],coffre:['Grenier à trésors','coin',[1500,4000],'pièces']};
/* s.salles[t] : taille de la salle et cases occupées ; les éléments déjà achetés sont placés d'office */
s.salles??={};
for(const t in SALLES30)s.salles[t]??={taille:0,cases:[...Array((s.stock[t]||0)+1).keys()]};
Object.assign(SALLES30.silo,{0:'Grenier à grain'});SALLES30.cave[0]='Cave';SALLES30.coffre[0]='Salle des trésors';
STOCKS.silo[0]='Silo';STOCKS.cave[0]='Tonneau';STOCKS.coffre[0]='Coffre';
const contenu30=t=>t==='coffre'?s.coins:capacite(t)-place(t==='silo'?'malt':'biere');

/* salle plein écran, présentée comme un atelier : barre du haut, sol dessiné, boutons en bas */
const salle30=document.createElement('div');salle30.id='salle';salle30.style.cssText='position:fixed;inset:0;z-index:30;display:none;flex-direction:column;background:#2a1c0e';
salle30.innerHTML='<header><span></span><button>← Carte</button></header><div style="flex:1;display:flex;align-items:center;justify-content:center;min-height:0"><canvas width="96" style="image-rendering:pixelated;background:none;touch-action:manipulation"></canvas></div><div style="padding:8px 12px;text-align:center;background:#e9d3a0;color:#3b2a14;border-top:4px solid #2a170c;min-height:52px"></div><nav></nav>';
document.body.appendChild(salle30);
const[tete30,,aide30,bas30]=salle30.children,toile=salle30.querySelector('canvas'),c30=toile.getContext('2d');
let type30=null,pris30=null,achat30=false,conf30=['',0];
const confirme30=k=>{const ok=conf30[0]===k&&Date.now()-conf30[1]<4000;conf30=[k,Date.now()];return ok};
const R=(x,y,w,h,c)=>{c30.fillStyle=c;c30.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const O30='#2a170c';

/* le mur (16 px) puis le sol de chaque salle */
function decor(t,H){
 if(t==='silo'){R(0,0,96,H,'#b98550');for(let y=16;y<H;y+=8){R(0,y,96,1,'#8a5a2e');for(let x=(y%16?9:31);x<96;x+=44)R(x,y,1,8,'#8a5a2e')}
  R(0,0,96,16,'#6a4220');for(let x=0;x<96;x+=32){R(x+2,0,4,16,'#4a2c14');R(x+6,2,10,3,'#4a2c14')}R(0,13,96,3,O30)}
 else if(t==='cave'){R(0,0,96,H,'#5d5a58');for(let y=16;y<H;y+=12)for(let x=(y%24?-8:0);x<96;x+=16){R(x+1,y+1,14,10,'#6e6a66');R(x+2,y+2,12,2,'#817c76')}
  R(0,0,96,16,'#3e3b3a');for(let x=0;x<96;x+=12){R(x,7,11,1,'#2a2827');R(x+6,0,1,7,'#2a2827')}R(0,14,96,2,O30);
  for(const x of[16,78]){R(x,6,2,7,'#5b3a20');R(x-1,3,4,4,'#f2a12a');R(x,2,2,3,'#ffe27a')}}
 else{R(0,0,96,H,'#8d8478');for(let y=16;y<H;y+=16)for(let x=0;x<96;x+=16)R(x+1,y+1,14,14,((x+y)/16)%2?'#a49a8c':'#978d80');
  R(28,16,40,H-16,'#8a2430');R(30,16,2,H-16,'#e0b23c');R(64,16,2,H-16,'#e0b23c');
  R(0,0,96,16,'#4a3550');for(const x of[12,76]){R(x,3,8,11,'#8a2430');R(x+2,6,4,4,'#ffd23f')}R(0,14,96,2,O30)}}

/* un objet dans une case de 32 px ; f = remplissage de 0 à 1 */
function objet(t,x,y,f){
 R(x+4,y+27,24,3,'#0004');
 if(t==='silo'){R(x+8,y+7,16,21,O30);R(x+9,y+8,14,19,'#c9c4b5');R(x+10,y+8,3,19,'#e6e2d6');for(const h of[13,20])R(x+9,y+h,14,1,'#8b959c');
  for(let i=0;i<5;i++)R(x+8+i*2,y+6-i,16-i*4,2,i%2?'#8a3a28':'#a9492f');
  R(x+15,y+10,6,16,O30);const h=14*f;R(x+16,y+25-h,4,h,'#d9a13c');
  if(f>0){R(x+2,y+21,8,9,O30);R(x+3,y+23,6,6,'#b0763a');R(x+5,y+21,2,3,'#d9b577')}}
 else if(t==='cave'){R(x+5,y+25,22,4,'#4a2c14');const plein=f>0;
  R(x+9,y+4,14,23,O30);R(x+7,y+7,18,17,O30);R(x+10,y+5,12,21,plein?'#a8682e':'#857868');R(x+8,y+8,16,15,plein?'#a8682e':'#857868');
  for(const v of[12,16,20])R(x+v,y+6,1,19,'#0003');for(const h of[9,20])R(x+8,y+h,16,2,'#8b959c');
  if(plein){R(x+13,y+13,6,6,O30);R(x+14,y+18-4*f,4,4*f,'#f2b13c');R(x+15,y+23,2,4,'#e0b23c')}}
 else{const ouvert=f>0;
  if(ouvert){R(x+6,y+5,20,9,O30);R(x+7,y+6,18,7,'#8a5a2e');const h=2+6*f;R(x+7,y+17-h,18,h,'#f2c33c');for(let i=0;i<6;i++)R(x+8+i*3,y+17-h-(i%2),2,2,i%3?'#ffe27a':'#a97514')}
  R(x+5,y+15,22,14,O30);R(x+6,y+16,20,12,'#8a4a22');for(const v of[8,22])R(x+v,y+16,2,12,'#e0b23c');R(x+6,y+19,20,1,O30);R(x+14,y+18,4,5,'#ffd23f');R(x+15,y+20,2,2,O30);
  if(!ouvert){R(x+5,y+10,22,6,O30);R(x+6,y+11,20,4,'#a35a2a');for(const v of[8,22])R(x+v,y+11,2,4,'#e0b23c')}
  if(f>.5){R(x+1,y+27,6,3,'#f2c33c');R(x+25,y+26,6,4,'#f2c33c');R(x+27,y+24,2,2,'#ff5a6a')}}}

const caseXY=i=>[(i%3)*32,16+Math.floor(i/3)*32];
function peindre(){if(!type30)return;const t=type30,r=s.salles[t],nb=6+3*r.taille,H=16+Math.ceil(nb/3)*32;
 if(toile.height!==H)toile.height=H;
 const z=Math.min((innerWidth-16)/96,toile.parentElement.clientHeight/H);toile.style.width=96*z+'px';toile.style.height=H*z+'px';
 decor(t,H);const ordre=[...r.cases].sort((p,q)=>p-q),stock=Math.min(1,contenu30(t)/capacite(t))*ordre.length;
 for(let i=0;i<nb;i++){const[x,y]=caseXY(i),k=ordre.indexOf(i);
  if(k>=0)objet(t,x,y,Math.max(0,Math.min(1,stock-k)));else if(achat30||pris30!==null){R(x+13,y+16,6,2,'#ffd23f');R(x+15,y+14,2,6,'#ffd23f')}
  if(pris30===i)for(const[a,b,w,h]of[[1,1,30,1],[1,30,30,1],[1,1,1,30],[30,1,1,30]])R(x+a,y+b,w,h,'#ffd23f')}
 tete30.querySelector('span').innerHTML=`${pic('coin')} ${s.coins} &nbsp; ${contenu30(t)}/${capacite(t)}`}
function barre(){const t=type30,r=s.salles[t];bas30.innerHTML='';
 const b=(html,fn,on)=>{const e=document.createElement('button');e.innerHTML=html;e.onclick=fn;if(on)e.className='on';e.style.padding='10px 4px';bas30.appendChild(e)};
 b(`${STOCKS[t][0]} · ${STOCKS[t][1]}`,()=>{achat30=!achat30;pris30=null;aide30.textContent=achat30?'Touche une case libre pour poser.':'';barre();peindre()},achat30);
 if(r.taille<2){const p=SALLES30[t][2][r.taille];b(`Agrandir · ${p}`,()=>{if(s.coins<p)return aide30.textContent=`Il faut ${p} pièces.`;if(!confirme30('agr'+t))return aide30.textContent=`Agrandir pour ${p} pièces ? Retouche.`;if(!reserveOk(p))return;s.coins-=p;avant=s.coins;r.taille++;hud();save();barre();peindre()})}}
function ouvrirSalle(t){type30=t;pris30=null;achat30=false;fermerPanneau();salle30.style.display='flex';
 aide30.textContent=`${SALLES30[t][0]} : chaque objet augmente la place. Touche-en un pour le déplacer.`;barre();peindre()}
toile.onclick=e=>{const t=type30,r=s.salles[t],B=toile.getBoundingClientRect(),X=(e.clientX-B.left)*96/B.width,Y=(e.clientY-B.top)*toile.height/B.height;if(Y<16)return;
 const i=Math.floor(Y/32-.5)*3+Math.floor(X/32);if(i<0||i>=6+3*r.taille)return;
 if(r.cases.includes(i))pris30=pris30===i?null:i;
 else if(pris30!==null){r.cases[r.cases.indexOf(pris30)]=i;pris30=null;save()}
 else if(achat30){const p=STOCKS[t][1];if(s.coins<p)return aide30.textContent=`Il faut ${p} pièces.`;if(!reserveOk(p))return;s.coins-=p;avant=s.coins;r.cases.push(i);s.stock[t]=r.cases.length-1;achat30=false;aide30.textContent=`${STOCKS[t][0]} posé.`;hud();save();barre()}
 peindre()};
salle30.querySelector('header button').onclick=()=>{salle30.style.display='none';type30=null};
setInterval(peindre,1000);
ouvrirDepot=function(){panneau('Entrepôt');borner();
 const portes=rubrique('Salles');for(const t in SALLES30)bouton(portes,`${SALLES30[t][0]} ${contenu30(t)}/${capacite(t)}`,()=>ouvrirSalle(t));
 if(!s.tav){rubrique('Pendant le tutoriel, tout ce qui arrive sert la commande.');return}
 const liste=Object.entries(RACHAT).filter(([i])=>s.depot[i]>0||s.envoi[i]);
 if(!liste.length)rubrique('Rien à vendre pour le moment.');
 for(const[i,prix]of liste){const n=s.depot[i]||0,d=rubrique(`${NAME[i]} : ${n}`);
  const choix=document.createElement('input');choix.type='range';choix.min=0;choix.max=n;choix.value=n;choix.style.cssText='width:100%';d.appendChild(choix);
  const moins=bouton(d,'−',()=>{choix.value=+choix.value-1;maj()}),vendre=bouton(d,'',()=>{const q=Math.min(+choix.value,s.depot[i]||0);if(!q)return;s.depot[i]-=q;s.coins+=q*prix;borner();hud();save();ouvrirDepot()});
  bouton(d,'+',()=>{choix.value=+choix.value+1;maj()});
  const maj=()=>vendre.textContent=`Vendre ${choix.value} (+${choix.value*prix})`;choix.oninput=maj;maj();
  if(i!=='ambre')bouton(d,s.envoi[i]?'Envoi à la taverne : oui':'Envoi à la taverne : non',()=>{s.envoi[i]=!s.envoi[i];save();ouvrirDepot()})}};
save();
