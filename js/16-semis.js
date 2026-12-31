
/* ===== Champs à semer soi-même sur les terrains achetés ===== */
s.plant??={};const SEMIS=5,CULT={sorge:['o','Semer orge'],shoublon:['h','Planter houblon'],spre:['p','Clôturer un pré']};
function semer(x,y){const k=x+','+y,c=CULT[tool][0];if(!owned(x,y)||isHub(x,y)||river(x,y)||s.map[k]||s.plant[k]===c||(s.tav&&k==='18,10'))return false;
 if(s.coins<SEMIS){say(`Il faut ${SEMIS} pièces par case.`);return false}if(!reserveOk(SEMIS,tool))return false;s.coins-=SEMIS;s.plant[k]=c;bgCle='';hud();save();return true}
function arracher(x,y){const k=x+','+y;if(!s.plant[k]||s.map[k])return false;delete s.plant[k];s.coins+=SEMIS;bgCle='';hud();save();return true}
const tap3=tap;tap=function(x,y){const c=s.map[x+','+y];if(!room){
  if(CULT[tool]&&(!c||c.t==='belt')){if(!semer(x,y)&&!s.plant[x+','+y])say('On sème sur l’herbe libre de tes terrains.');return}
  if(tool==='del'&&arracher(x,y))return}
 return tap3(x,y)};
const drag3=drag;drag=function(u,v){if(!room&&CULT[tool]){let[x,y]=u;semer(x,y);while(x!==v[0]||y!==v[1]){if(x!==v[0])x+=Math.sign(v[0]-x);else y+=Math.sign(v[1]-y);semer(x,y)}return}
 if(!room&&tool==='del'){arracher(...u);arracher(...v)}return drag3(u,v)};
const nav5=nav;nav=function(){nav5();if(!menu||room)return;
 for(const[id,[,nom]]of Object.entries(CULT)){if(id==='shoublon'&&!a('brassage')||id==='spre'&&!a('ecurie'))continue;const b=document.createElement('button');b.textContent=`${nom} · ${SEMIS}`;
  b.onclick=()=>{tool=id;sel=null;menu=false;nav();say(`${nom} : touche ou glisse sur l’herbe de tes terrains, puis pose-y ton bâtiment.`)};$('nav').appendChild(b)}};
/* anciens champs imposés : ceux qui portent un bâtiment sont conservés */
if(s.lay<5||!s.lay){for(const[k,c]of Object.entries(s.map))if(c.t==='farm'||c.t==='hop')s.plant[k]=c.t==='farm'?'o':'h';s.lay=5;save()}
/* champs regroupés : +25 % dans un bloc de 2×2, +50 % dans un bloc de 3×3 */
function bonusChamp(k){const c=s.plant[k];if(!c)return 1;const[x,y]=xy(k);
 const bloc=n=>{for(let a=x-n+1;a<=x;a++)for(let b=y-n+1;b<=y;b++){let ok=true;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(s.plant[(a+i)+','+(b+j)]!==c)ok=false;if(ok)return true}return false};
 return bloc(3)?1.5:bloc(2)?1.25:1}
/* bâtiments agricoles restés sans champ : remboursés */
if(!(s.lay>=4)){for(const[k,c]of Object.entries(s.map)){const[x,y]=xy(k);if(zoneDe(x,y)&&(c.t==='farm'&&!field(x,y)||c.t==='hop'&&!hops(x,y))){s.coins+=COST[c.t]||0;delete s.map[k]}}s.lay=4;save()}
bgCle='';hud();
