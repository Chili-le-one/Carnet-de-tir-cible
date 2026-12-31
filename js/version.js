/* Numéro de version : à changer à chaque mise à jour, avec CHANGELOG.md */
const VERSION='0.33.0';
const navV=nav;nav=function(){navV();if(!menu||room)return;const e=document.createElement('div');e.textContent='Version '+VERSION;e.style.cssText='flex-basis:100%;text-align:center;color:#ffe27a;font:11px monospace';$('nav').appendChild(e)};
