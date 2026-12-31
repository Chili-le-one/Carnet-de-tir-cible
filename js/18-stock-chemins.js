
/* ===== Stock de cases de chemin ===== */
const quota=()=>24+4*s.step+20*((s.z||1)-1);
function pave(k,pose){const[x,y]=xy(k);return[[0,0],[-1,0],[0,-1],[-1,-1]].some(([i,j])=>[[0,0],[1,0],[0,1],[1,1]].every(([u,v])=>{const q=(x+i+u)+','+(y+j+v);return q===k||pose.has(q)&&s.map[q]}))}
function compteur(){const b=[...$('nav').querySelectorAll('button')].find(b=>b.textContent.startsWith('Chemin'));if(!b||room)return;
 let c=b.querySelector('small');if(!c){c=document.createElement('small');c.style.display='block';b.appendChild(c)}
 c.textContent=`${Object.values(s.map).filter(c=>c.t==='belt'&&!c.fix).length}/${quota()}`}
const nav9=nav;nav=function(){nav9();compteur()};const hud9=hud;hud=function(){hud9();compteur()};nav();

/* relais : une remise en bois, avec le nombre d’unités en attente */
const bati2=building;building=function(c,x,y){if(room||c.t!=='relais')return bati2(c,x,y);const u=S/10;
 box(x-u*4,y+u*2.5,u*9,u*2,'#0004');box(x-u*4,y-u,u*8,u*4.5,'#8a5a2e');box(x-u*5,y-u*3.5,u*10,u*2.8,'#5b3a20');
 for(const i of[-2.8,.4]){box(x+u*i,y+u*.6,u*2.4,u*2.9,'#c08a4c');box(x+u*i,y+u*1.8,u*2.4,u*.4,'#5b3a20')}
 const n=(c.lots||[]).reduce((t,l)=>t+l.qty,0);if(n){g.fillStyle='#fff';g.font=`700 ${S*.4}px monospace`;g.textAlign='center';g.fillText(n,x,y-u*4)}};
/* porteurs de taverne : une équipe à part, en violet */
const navT=nav;nav=function(){navT();if(!menu||room||!s.tav)return;s.nt??=0;if(s.nt>=3)return;
 const b=document.createElement('button');b.textContent=`Porteur taverne ${s.nt+1}/3 · 200`;
 b.onclick=()=>{if(s.coins<200)return say('Il faut 200 pièces.');if(!reserveOk(200))return;s.coins-=200;s.nt++;menu=false;hud();save();nav();say('Nouveau porteur en violet : il ne livre que la taverne.')};$('nav').appendChild(b)};

/* appui court sur un bâtiment : Priorité, Pause, Entrer */
const fiche=document.createElement('div');fiche.id='fiche';fiche.hidden=true;document.body.appendChild(fiche);
fiche.style.cssText='position:fixed;z-index:20;flex-direction:column;gap:4px';
function ouvrirFiche(k){const c=s.map[k],[x,y]=xy(k);fiche.innerHTML='';fiche.hidden=false;fiche.style.display='flex';
 const bouton=(txt,fn)=>{const b=document.createElement('button');b.textContent=txt;b.style.cssText='padding:8px 12px;font:inherit;font-size:14px;width:auto;background:#ffd23f;color:#2a170c;border:3px solid #2a1c0e';b.onclick=fn;fiche.appendChild(b)};
 bouton(s.prio===k?'Retirer priorité':'Priorité',()=>{s.prio=s.prio===k?null:k;save();fermerFiche();say(s.prio?'Les porteurs servent ce bâtiment en premier.':'Priorité retirée.')});
 bouton(c.pause?'Reprendre':'Pause',()=>{c.pause=!c.pause;save();fermerFiche();say(c.pause?'Bâtiment en pause.':'Le bâtiment reprend.')});
 if(WS[c.t])bouton('Entrer',()=>{fermerFiche();enter(c)});
 const R=cv.getBoundingClientRect(),g0=R.left+ox+(x+1)*S+6;
 fiche.style.left=(g0+fiche.offsetWidth>innerWidth-4?R.left+ox+x*S-fiche.offsetWidth-6:g0)+'px';
 fiche.style.top=Math.max(4,Math.min(innerHeight-fiche.offsetHeight-4,R.top+oy+y*S))+'px'}
function fermerFiche(){fiche.hidden=true;fiche.style.display='none'}
document.addEventListener('pointerdown',e=>{if(!fiche.contains(e.target))fermerFiche()},true);
cv.addEventListener('pointerdown',fermerFiche);$('nav').addEventListener('pointerdown',fermerFiche);
const tapF=tap;tap=function(x,y){tapF(x,y);const k=x+','+y;if(!room&&tool!=='del'&&sel===k&&s.map[k]&&s.map[k].t!=='belt')ouvrirFiche(k)};
const drawF=draw;draw=function(){drawF();if(room||cw<20||ch<20)return;if(s.prio&&!s.map[s.prio])s.prio=null;
 g.textAlign='center';g.textBaseline='middle';g.font=`700 ${S*.8}px monospace`;
 for(const[k,c]of Object.entries(s.map)){const[x,y]=xy(k),X=ox+(x+.5)*S,Y=oy+y*S;
  if(k===s.prio&&(c.t==='relais'||c.t==='stable')){g.strokeStyle='#ffd23f';g.lineWidth=Math.max(2,S*.14);g.strokeRect(ox+x*S,Y,S,S)}
  if(c.pause){box(X-S*.3,Y+S*.2,S*.6,S*.6,'#2a170c');box(X-S*.17,Y+S*.3,S*.12,S*.4,'#fff');box(X+S*.05,Y+S*.3,S*.12,S*.4,'#fff')}}};
$('in').style.display='none'; /* « Entrer » est maintenant dans la fiche du bâtiment */

var prioritaire=false;const badge0=badge;badge=function(cx,cy,item,n,full){if(prioritaire){const u=Math.max(1.4,S/15),w=u*17,h=u*9,
 X=Math.max(ox+w/2+u,Math.min(cx,ox+W()*S-w/2-u)),Y=Math.min(cy,oy+H()*S-h/2-u),e=Math.max(2.5,u*1.8);box(X-w/2-u-e,Y-h/2-u-e,w+2*(u+e),h+2*(u+e),'#ffd23f')}return badge0(cx,cy,item,n,full)};

/* ===== Panneaux avec croix : construction, entrepôt, partie ===== */
T.farm.n='Ferme';
const volet=document.createElement('div');volet.hidden=true;document.body.appendChild(volet);
volet.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:62%;overflow:auto;z-index:30;padding:10px;background:#5e3a1c;border-top:4px solid #2a170c;color:#fff3d6';
let surFermeture=null;
function fermerPanneau(){volet.hidden=true;surFermeture=null}
function panneau(titre,onClose){volet.innerHTML='';volet.hidden=false;surFermeture=onClose||null;
 const tete=document.createElement('div');tete.style.cssText='display:flex;justify-content:space-between;align-items:center;margin-bottom:8px';
 tete.innerHTML=`<b>${titre}</b>`;volet.appendChild(tete);const x=bouton(tete,'✕',()=>{const f=surFermeture;fermerPanneau();f&&f()});x.setAttribute('aria-label','Fermer')}
function bouton(parent,html,fn){const b=document.createElement('button');b.innerHTML=html;b.onclick=fn;
 b.style.cssText='padding:8px 10px;font:inherit;font-size:13px;width:auto;background:#c08a4c;color:#2a170c;border:3px solid #2a170c;font-weight:700';parent.appendChild(b);return b}
function rubrique(titre){const h=document.createElement('div');h.textContent=titre;h.style.cssText='margin:8px 0 4px';
 const d=document.createElement('div');d.style.cssText='display:flex;flex-wrap:wrap;gap:6px';volet.append(h,d);return d}
/* menu construction rangé par rubriques */
const navP=nav;nav=function(){if(surFermeture)fermerPanneau();navP();if(!menu||room)return;
 const tous=[...$('nav').children],croix=tous.find(b=>b.textContent.trim()===T.close.n);
 panneau('Construction',()=>croix.onclick());
 const est=(b,liste)=>liste.some(n=>b.textContent.startsWith(n));
 const fermes=[T.farm.n+' ·',T.hop.n+' ·'],semis=Object.values(CULT).map(c=>c[1]+' ·');
 const groupes=[['Fermes',b=>est(b,fermes)],['Semis et prés',b=>est(b,semis)],['Ateliers et bâtiments',b=>b!==croix&&!est(b,['Sauvegarde','Nouvelle partie'])]];
 const pris=new Set();for(const[titre,oui]of groupes){const liste=tous.filter(b=>!pris.has(b)&&oui(b));if(!liste.length)continue;const d=rubrique(titre);
  for(const b of liste){pris.add(b);b.style.flex='0 0 30%';d.appendChild(b)}}
 $('nav').innerHTML=''};
/* sauvegarde et nouvelle partie : un menu à part */
let raz=0;const roue=document.createElement('button');roue.textContent='☰';roue.setAttribute('aria-label','Partie');document.body.appendChild(roue);
roue.style.cssText='position:fixed;z-index:15;left:6px;width:40px;height:36px;background:#c08a4c;border:3px solid #2a170c;font-weight:700';
roue.onclick=()=>{panneau('Partie');const d=rubrique('');
 bouton(d,'Sauvegarde',()=>{fermerPanneau();zoneTxt.value=JSON.stringify(s);sv.hidden=false});
 bouton(d,'Nouvelle partie',()=>{if(Date.now()-raz>4000){raz=Date.now();return say('Tout sera effacé. Retouche pour confirmer.')}
  localStorage.setItem=()=>{};Storage.prototype.setItem=()=>{};try{localStorage.removeItem('malterie1')}catch(e){}location.reload()})};
/* entrepôt : après l'arrivée de la taverne, on y stocke ; on vend ou on fait livrer */
s.depot??={};s.envoi??={};const RACHAT={malt:1,biere:4,ambree:8};
function ouvrirDepot(){panneau('Entrepôt');
 if(!s.tav){const d=rubrique('Pendant le tutoriel, tout ce qui arrive sert la commande.');return}
 for(const[i,prix]of Object.entries(RACHAT)){const n=s.depot[i]||0,d=rubrique(`${NAME[i]} : ${n}`);
  bouton(d,`Vendre (+${n*prix})`,()=>{const q=s.depot[i]||0;s.coins+=q*prix;s.depot[i]=0;hud();save();ouvrirDepot()});
  bouton(d,s.envoi[i]?'Envoi à la taverne : oui':'Envoi à la taverne : non',()=>{s.envoi[i]=!s.envoi[i];save();ouvrirDepot()})}}
const tapD=tap;tap=function(x,y){if(!room&&tool!=='del'&&isHub(x,y))return ouvrirDepot();return tapD(x,y)};
cv.addEventListener('pointerdown',()=>{if(!menu)fermerPanneau()});
const drawP=draw;draw=function(){drawP();roue.hidden=!!room||!volet.hidden;roue.style.display=roue.hidden?'none':'';roue.style.top=cv.getBoundingClientRect().top+6+'px'};
nav();

/* ===== Croix sur les autres menus ===== */
const arbre0=arbre;arbre=function(){arbre0();const boite=pan.firstChild,x=bouton(boite,'✕',()=>pan.hidden=true);x.style.cssText+='position:absolute;top:6px;right:6px';x.setAttribute('aria-label','Fermer');boite.style.position='relative'};
/* ===== Pourquoi un bâtiment est bloqué ===== */
const INGR={orge:'orge',eau:'eau',malt:'malt',houblon:'houblon',levure:'levure',ambre:'malt ambré'};
function raison(k,c){if(c.pause)return 'En pause';PARCOURS.clear();const acces=access(k);if(c.t==='relais')return acces.size?'':'Aucun chemin à côté';
 if(!acces.size)return 'Aucun chemin à côté';const depuis=[...access('depot')];if(!depuis.some(d=>route(d,acces)))return 'Chemin non relié à l’entrepôt';
 if(c.t==='stable'){if(!c.chevaux?.length)return 'Pré trop petit : 4 cases qui touchent l’écurie';return c.besoin&&(!c.r.orge||!c.r.eau)?'Il manque de l’orge ou de l’eau':''}
 const ws=WS[c.t];if(ws){if(c.stock>=maxStock(c))return 'Stock plein';const m=ws.in.filter(i=>!c.buf[i]);return m.length?'Il manque : '+m.map(i=>INGR[i]||i).join(', '):''}
 return (c.n||0)>=6?'Stock plein : pas encore ramassé':''}
const fiche0=ouvrirFiche;ouvrirFiche=function(k){fiche0(k);const t=raison(k,s.map[k]);if(!t)return;const d=document.createElement('div');d.textContent=t;
 d.style.cssText='max-width:170px;padding:6px 8px;font-size:12px;background:#f6e4b6;color:#2a170c;border:3px solid #c8432c';fiche.prepend(d);
 fiche.style.left=Math.max(4,Math.min(innerWidth-fiche.offsetWidth-4,parseFloat(fiche.style.left)))+'px'};
/* ===== Menu ☰ : sauvegarde en fichier, statistiques, mise à jour ===== */
function recharger(texte){let d;try{d=JSON.parse(texte)}catch(e){}
 if(!d||typeof d.map!=='object'||typeof d.coins!=='number')return say('Ce fichier n’est pas une sauvegarde.');
 try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){return say('Ce navigateur refuse l’enregistrement.')}Storage.prototype.setItem=()=>{};location.reload()}
function menuSauvegarde(){panneau('Sauvegarde');const d=rubrique('');
 bouton(d,'Télécharger le fichier',()=>{save();const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));l.download='brasserie-sauvegarde.json';l.click();say('Fichier dans tes téléchargements.')});
 bouton(d,'Charger un fichier',()=>{const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>f.files[0]?.text().then(recharger);f.click()});
 bouton(d,'Copier / coller le texte',()=>{fermerPanneau();zoneTxt.value=JSON.stringify(s);sv.hidden=false})}
function menuStats(){panneau('Statistiques');compter('p','malt',0);const{p,c,hier}=s.stats,items=new Set([p,c,hier.p,hier.c].flatMap(Object.keys));
 const d=rubrique('Par jour de jeu : produit / consommé');d.style.display='block';
 for(const i of items){const l=document.createElement('div');l.textContent=`${INGR[i]||NAME[i]||i} : aujourd’hui ${p[i]||0} / ${c[i]||0}, hier ${hier.p[i]||0} / ${hier.c[i]||0}`;l.style.padding='3px 0';d.appendChild(l)}}
let nouvelle='';
function chercherMaj(){return fetch('js/version.js',{cache:'no-store'}).then(r=>r.text()).then(t=>{const v=t.match(/VERSION='([^']+)'/)?.[1];if(!v)throw 0;nouvelle=v!==VERSION?v:'';roue.textContent=nouvelle?'☰•':'☰'})}
async function installer(){save();try{for(const n of await caches.keys())if(n.startsWith('brasserie-'))await caches.delete(n);await (await navigator.serviceWorker?.getRegistration())?.update()}catch(e){}location.reload()}
roue.onclick=()=>{panneau('Partie');const d=rubrique(`Version ${VERSION}`);
 bouton(d,'Sauvegarde',menuSauvegarde);bouton(d,'Statistiques',menuStats);
 bouton(d,nouvelle?`Installer la ${nouvelle}`:'Mettre à jour',()=>{if(nouvelle)return installer();say('Recherche…');chercherMaj().then(()=>{if(nouvelle){roue.onclick();say(`Version ${nouvelle} disponible.`)}else say('Le jeu est à jour.')}).catch(()=>say('Pas de connexion : réessaie plus tard.'))});
 bouton(d,'Nouvelle partie',()=>{if(Date.now()-raz>4000){raz=Date.now();return say('Tout sera effacé. Retouche pour confirmer.')}
  localStorage.setItem=()=>{};Storage.prototype.setItem=()=>{};try{localStorage.removeItem(KEY)}catch(e){}location.reload()})};
chercherMaj().catch(()=>{});setInterval(()=>chercherMaj().catch(()=>{}),600000);

/* ===== Stockage : coffres (argent), silos (grain), caves (bière) ===== */
s.stock??={coffre:0,silo:0,cave:0};
const STOCKS={coffre:['Coffre',300,5000,5000],silo:['Silo à grain',150,80,60],cave:['Cave à bière',200,60,40]},MAXI=5;
const capacite=t=>STOCKS[t][2]+STOCKS[t][3]*s.stock[t];
function place(item){const grain=item==='malt'||item==='ambre',d=s.depot||{};
 return capacite(grain?'silo':'cave')-(grain?(d.malt||0)+(d.ambre||0):['biere','ambree',...NEUVES].reduce((t,i)=>t+(d[i]||0),0))}
RACHAT.ambre=2;
/* l’argent au-delà des coffres ne rentre plus (ce qu’on a déjà est gardé) */
let avant=s.coins;function borner(){const max=capacite('coffre');if(s.coins>avant&&s.coins>max){s.coins=Math.max(avant,max)}avant=s.coins}
const stepC=step;step=function(G,h,dt){stepC(G,h,dt);if(!h)borner()};
ouvrirDepot=function(){panneau('Entrepôt');borner();
 if(!s.tav){rubrique('Pendant le tutoriel, tout ce qui arrive sert la commande.');return}
 for(const[i,prix]of Object.entries(RACHAT)){const n=s.depot[i]||0,d=rubrique(`${NAME[i]} : ${n}`);
  bouton(d,`Vendre (+${n*prix})`,()=>{const q=s.depot[i]||0;s.coins+=q*prix;s.depot[i]=0;borner();hud();save();ouvrirDepot()});
  if(i!=='ambre')bouton(d,s.envoi[i]?'Envoi à la taverne : oui':'Envoi à la taverne : non',()=>{s.envoi[i]=!s.envoi[i];save();ouvrirDepot()})}
 const d=rubrique(`Argent ${s.coins}/${capacite('coffre')} · grain ${capacite('silo')-place('malt')}/${capacite('silo')} · bière ${capacite('cave')-place('biere')}/${capacite('cave')}`);
 for(const[t,[nom,prix]]of Object.entries(STOCKS))if(s.stock[t]<MAXI)bouton(d,`${nom} ${s.stock[t]+1}/${MAXI} · ${prix}`,()=>{if(s.coins<prix)return say(`Il faut ${prix} pièces.`);s.coins-=prix;s.stock[t]++;avant=s.coins;hud();save();ouvrirDepot()})};
/* ===== Chemin rangé dans le menu construction ===== */
const navC=nav;nav=function(){navC();if(room)return;
 if(menu){const d=rubrique('Chemins');bouton(d,`Tracer un chemin · ${Object.values(s.map).filter(c=>c.t==='belt'&&!c.fix).length}/${quota()}`,()=>{fermerPanneau();menu=false;tool='belt';sel=null;nav();say(T.belt.help)})}
 else if(tool==='belt'){const b=document.createElement('button');b.textContent='Fin du tracé';b.onclick=()=>{tool='none';nav()};$('nav').appendChild(b)}};
/* ===== Statistiques en tableau ===== */
menuStats=function(){panneau('Statistiques');compter('p','malt',0);const{p,c}=s.stats,items=[...new Set([p,c].flatMap(Object.keys))].filter(i=>p[i]||c[i]);
 const t=document.createElement('table');t.style.cssText='width:100%;border-collapse:collapse';
 const ligne=cases=>{const tr=t.insertRow();cases.forEach((v,i)=>{const td=tr.insertCell();td.textContent=v;td.style.cssText='padding:5px 4px;border-bottom:1px solid #c08a4c;text-align:'+(i?'right':'left')})};
 ligne(['Aujourd’hui','Produit','Utilisé']);for(const i of items)ligne([INGR[i]||({biere:'bière blonde',ambree:'bière ambrée'})[i]||i,p[i]||0,c[i]||0]);
 volet.appendChild(t);if(!items.length)rubrique('Rien de produit pour l’instant.')};
/* dans un atelier, le titre laisse la place au bouton de sortie */
const hudT=hud;hud=function(){hudT();$('title').style.display=room?'none':''};
nav();

/* ===== Étages : 3 au maximum ===== */
const PRIX_ETAGE=[400,900];
for(const c of Object.values(s.map))if(c.g){for(const f of[c,...(c.autres||[]).filter(Boolean)])for(const k of Object.keys(f.g))if(+k.split(',')[0]>=6)delete f.g[k];c.e??=0;c.autres??=[]}
function allerEtage(i){const c=room;c.autres??=[];c.e??=0;if(i===c.e)return;c.autres[c.e]={g:c.g,workers:c.workers};const f=c.autres[i];c.g=f.g;c.workers=f.workers;c.autres[i]=null;c.e=i;sel=null;ensureWorkers(c);nav();save()}
const navE=nav;nav=function(){navE();if(!room)return;const c=room;c.autres??=[];c.e??=0;const n=c.autres.length||1;
 const ajout=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;$('nav').appendChild(b)};
 if(n>1)ajout(`Étage ${c.e+1}/${n} ⇅`,()=>allerEtage((c.e+1)%n));
 if(n<3)ajout(`+ Étage · ${PRIX_ETAGE[n-1]}`,()=>{const prix=PRIX_ETAGE[n-1];if(s.coins<prix)return say(`Il faut ${prix} pièces.`);if(!reserveOk(prix))return;s.coins-=prix;
  if(c.autres.length<1)c.autres=[null];c.autres.push({g:{},workers:[]});allerEtage(c.autres.length-1);hud();say('Nouvel étage : installe tes machines.')})};
nav();

/* ===== Machines payantes : chaque exemplaire d'un même atelier coûte 50 % de plus ===== */
const PRIX_MACHINE={mill:20,soak:30,germ:40,kiln:50,mash:40,boil:50,ferm:60,roast:60};
const prixMachine=t=>{let n=0;for(const g of[room.g,...(room.autres||[]).filter(Boolean).map(f=>f.g)])for(const c of Object.values(g))if(c.t===t)n++;return Math.round(PRIX_MACHINE[t]*1.5**n)};
const tapM=tap;tap=function(x,y){if(!room)return tapM(x,y);const h=room,k=x+','+y,avant=h.g[k];
 if(tool==='del'){tapM(x,y);if(avant&&!h.g[k]&&avant.paye){s.coins+=avant.paye;hud();save()}return}
 if(!PRIX_MACHINE[tool]||avant)return tapM(x,y);const t=tool,prix=prixMachine(t);if(s.coins<prix)return say(`Il faut ${prix} pièces.`);if(!reserveOk(prix,t))return;
 tapM(x,y);if(h.g[k]&&h.g[k].t===t){h.g[k].paye=prix;s.coins-=prix;hud();save();nav()}};
const navM=nav;nav=function(){navM();if(!room)return;for(const b of $('nav').children)for(const t in PRIX_MACHINE)if(T[t]&&b.textContent.trim()===T[t].n)b.append(` · ${prixMachine(t)}`)};
/* salle réduite : ce qui dépasse est retiré et remboursé, les ouvriers sont replacés */
if(s.salle!==6){s.salle=6;for(const c of Object.values(s.map))if(c.g){for(const f of[c,...(c.autres||[]).filter(Boolean)]){for(const k of Object.keys(f.g)){const[x,y]=k.split(',').map(Number);
    if(x>=6||y>=6||x===5&&y===3||x===0&&WS[c.t].rows.includes(y)){s.coins+=f.g[k].paye||0;delete f.g[k]}}f.workers=[]}}save()}
hud();nav();
/* partie bloquée par une commande déjà dépassée : on la valide */
const stepV=step;step=function(G,h,dt){stepV(G,h,dt);if(!h&&s.done>=order()[1]){terminer();hud();save()}};
