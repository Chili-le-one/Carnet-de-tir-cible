/* ===== 0.34.0 : réserve de départ, remboursement du tutoriel, avance de secours ===== */
const tuto=()=>!s.ile&&!s.tav&&s.step<3;

/* ce qu'il reste à payer pour produire la commande en cours (0 si tout est là) ; achat = élément qu'on est en train de payer */
function manque(achat){if(s.ile)return 0;
 const item=order()[0],biere=item==='biere'||item==='ambree',amb=item==='ambree';
 const poses=Object.values(s.map),dedans={};
 for(const c of poses)if(c.g)for(const f of[c,...(c.autres||[]).filter(Boolean)])for(const m of Object.values(f.g||{}))dedans[m.t]=1;
 const liste=[];
 const champ=(id,lettre)=>{if(!Object.values(s.plant||{}).includes(lettre))liste.push([id,SEMIS])};
 const bati=t=>{if(!poses.some(c=>c.t===t))liste.push([t,COST[t]||0])};
 const machine=t=>{if(!dedans[t])liste.push([t,PRIX_MACHINE[t]||0])};
 champ('sorge','o');['farm','pump','house'].forEach(bati);['soak','germ','kiln'].forEach(machine);
 if(biere){champ('shoublon','h');['hop','yeast'].forEach(bati);['mash','boil'].forEach(machine)}
 if(item==='biere'){bati('brew');['mill','ferm'].forEach(machine)}
 if(amb){['torr','brewA'].forEach(bati);['roast','millA','fermA'].forEach(machine)}
 if(!liste.length)return 0;
 const i=liste.findIndex(([id])=>id===achat);if(i>=0)liste.splice(i,1);
 return liste.reduce((t,[,p])=>t+p,0)+(liste.length?30:0)} /* 30 : une dizaine de cases de chemin */

/* demande confirmation avant un achat qui entame la réserve ; la réponse vaut 20 s pour ne pas redemander */
let reponse=null,quandR=0;
function reserveOk(prix,achat){if(s.coins<prix)return true; /* le message « il faut … » s'en charge */
 const r=manque(achat);if(s.coins-prix>=r)return true;
 if(Date.now()-quandR<20000)return reponse;
 reponse=confirm(`Attention : après cet achat (${prix}), il te restera ${s.coins-prix} pièces. Il en faut environ ${r} pour produire la commande en cours. Acheter quand même ?`);
 quandR=Date.now();return reponse}

/* tutoriel : un bâtiment retiré rend aussi ses machines, niveaux et étages */
function supplement(c){let t=0;
 if(c.g){for(const f of[c,...(c.autres||[]).filter(Boolean)])for(const m of Object.values(f.g||{}))t+=m.paye||0;
  for(let i=0;i<(c.autres?.length||1)-1;i++)t+=PRIX_ETAGE[i]||0;
  for(let n=1;n<(c.level||1);n++)t+=[200,450,800,1400][n-1]}
 for(let n=0;n<(c.lvl||0);n++)t+=NIV[c.t]?.[n]||0;
 return t}
const rembourse=fn=>(...a)=>{if(room||!tuto())return fn(...a);
 const avantR=Object.values(s.map).filter(c=>c.t!=='belt');fn(...a);
 const la=new Set(Object.values(s.map));let rendu=0;for(const c of avantR)if(!la.has(c))rendu+=supplement(c);
 if(rendu){s.coins+=rendu;hud();save();say(`Tutoriel : tout est remboursé (+${rendu} pièces en plus).`)}};
tap=rembourse(tap);drag=rembourse(drag);

/* avance de l'entrepôt : seulement si on ne peut plus payer la chaîne et qu'il n'y a rien à vendre */
s.dette??=0;s.retenue??=0;
const rienAVendre=()=>!Object.values(s.depot||{}).some(n=>n>0);
function secours(){if(s.ile||s.dette)return;const r=manque();if(!r||s.coins>=r||!rienAVendre())return;
 const n=r-s.coins;s.dette=n;s.retenue=0;s.coins+=n;hud();save();
 say(`L’entrepôt t’avance ${n} pièces. Il en retiendra un quart sur tes prochaines livraisons.`)}
const stepS=step;let pause=0;
step=function(G,h,dt){const c=s.coins;stepS(G,h,dt);if(h)return;
 const gain=s.coins-c;if(gain>0&&s.dette){s.retenue+=gain*.25;const n=Math.min(s.dette,s.coins,Math.floor(s.retenue));
  if(n){s.coins-=n;s.dette-=n;s.retenue-=n;if(!s.dette)say('Avance remboursée.');if(!room)hud()}}
 pause+=dt;if(pause>3){pause=0;if(!room&&sup.hidden&&volet.hidden)secours()}};
const hudS=hud;hud=function(){hudS();if(s.dette&&!room&&!s.ile)$('stat').insertAdjacentHTML('beforeend',` <small>(avance : ${s.dette})</small>`)};
hud();
