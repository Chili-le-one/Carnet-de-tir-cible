/* Carnet de Tir Cible — repères d'interface : bouton « i » (explications), sous-onglets des Stats, bascule de l'Historique, pages des Réglages. .
   Script classique : partage ses variables avec les autres fichiers de js/ (voir l'ordre dans index.html).
   Tout se fait tout seul : une explication marquée class="hint" est masquée et un « i » apparaît à côté du titre
   de sa carte ; les cartes des Stats se replient (sauf celles marquées data-fold="open"). */
'use strict';

const UI_SCOPE = '#tab-stats .card, #tab-history .card, #tab-data .card';

function uiDecorate() {
  $$(UI_SCOPE).forEach(card => {
    const h = card.querySelector('h2, h3');
    if (!h || h.closest('.card') !== card) return;

    // Bouton « i » : seulement si la carte contient des explications
    if (card.querySelector('.hint') && !h.querySelector('.info-btn')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'info-btn';
      b.setAttribute('aria-label', 'Explication');
      b.setAttribute('aria-expanded', String(card.classList.contains('hints-on')));
      h.appendChild(b);
    }
  });
}

// Phase de capture : le « i » ne doit ni déplier une section (summary) ni déclencher une autre action.
document.addEventListener('click', e => {
  const info = e.target.closest('.info-btn');
  if (info) {
    e.preventDefault();
    e.stopPropagation();
    const card = info.closest('.card');
    card.classList.toggle('hints-on');
    const on = card.classList.contains('hints-on');
    card.querySelectorAll('.info-btn').forEach(b => b.setAttribute('aria-expanded', String(on)));
    return;
  }
}, true);

// Les cartes sont réécrites à chaque affichage : on réapplique les repères juste après (avant l'affichage à l'écran).
const uiObserver = new MutationObserver(uiDecorate);
['#tab-stats', '#tab-history', '#tab-data'].forEach(sel => {
  const el = $(sel);
  if (el) uiObserver.observe(el, { childList: true, subtree: true });
});
uiDecorate();

/* Stats : une section à la fois (sous-onglets) */
let statsSubCur = 'resume';
function statsSub(s) {
  if (s) statsSubCur = s;
  $$('#stats-subs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === statsSubCur)));
  $$('#tab-stats [data-grp]').forEach(el => el.classList.toggle('sub-off', !el.dataset.grp.split(' ').includes(statsSubCur)));
}

/* Réglages : un menu, puis une page par sujet */
function setOpen(id) {
  $$('#tab-data .set-sec').forEach(el => el.classList.toggle('open', el.dataset.set === id));
  $('#tab-data').classList.toggle('in-page', !!id);
  window.scrollTo({ top: 0 });
}
statsSub();
