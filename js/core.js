/* Carnet de Tir Cible — noyau : constantes, utilitaires, règles de score, état, séances.
   Script classique : partage ses variables avec les autres fichiers de js/ (voir l'ordre dans index.html). */
'use strict';


/* =====================================================================
   Carnet de Tir Cible — application autonome (aucune dépendance externe)
   Les clés de stockage sont celles de l'ancienne version : vos séances
   existantes restent disponibles.
   ===================================================================== */

/* Traduction : t() vient du module de langue (chargé avant ce script). */
const t = window.t || (s => s);

const KEYS = {
  sessions: 'archery_app_sessions_v3',
  unfinished: 'archery_app_unfinished_v3',
  cfg: 'carnet_tir_derniere_config',
  mode: 'carnet_tir_mode',
  profile: 'carnet_tir_profil',
  prefs: 'carnet_tir_prefs',
  goals: 'carnet_tir_objectifs',
  backup: 'carnet_tir_sauvegarde',
  sight: 'carnet_tir_viseur',
  gear: 'carnet_tir_materiel',
  order: 'carnet_tir_ordre',
  contests: 'carnet_tir_concours',
  templates: 'carnet_tir_modeles',
  sheets: 'carnet_tir_fiches',
  volumes: 'carnet_tir_volumes',
  medals: 'carnet_tir_medailles_vues',   // identifiants des médailles déjà annoncées (les médailles elles-mêmes se recalculent)
  rejected: 'carnet_tir_rejetees'   // séances illisibles ou invalides, mises à l'abri au lieu d'être effacées
};

const PRESETS = [
  { label: 'Salle 2×30 flèches',   distance: '18m', target: '40',  ape: 3, ends: 20 },
  { label: 'Entraînement 30 flèches', distance: '18m', target: '40', ape: 3, ends: 10 },
  { label: 'Trispot 18 m',          distance: '18m', target: 'Trispot', ape: 3, ends: 20 },
  { label: 'Extérieur 72 flèches',  distance: '70m', target: '122', ape: 6, ends: 12 }
];

/* ---------- Utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

const store = {
  get(k, fb) { try { const v = localStorage.getItem(k); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; } },
  set(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { toast('Enregistrement impossible : le stockage du navigateur est plein ou bloqué.', 'error'); return false; }
  },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

/* Confirmation intégrée à la page : le confirm() natif est bloqué dans certaines
   visionneuses et applications, ce qui rendait des boutons « muets ». */
function askConfirm(msg, ok = 'Confirmer') {
  return new Promise(resolve => {
    const dlg = $('#dlg-confirm'), yes = $('#confirm-yes'), no = $('#confirm-no');
    let answer = false;
    $('#confirm-msg').textContent = msg;
    yes.textContent = ok;
    yes.onclick = () => { answer = true; dlg.close(); };
    no.onclick = () => dlg.close();
    dlg.onclose = () => { dlg.onclose = null; resolve(answer); };
    dlg.showModal();
  });
}

let toastTimer;
function toast(msg, kind) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'show' + (kind === 'error' ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ''; }, 2800);
}

/* ---------- Icônes (SVG intégrés, fonctionne hors ligne) ---------- */
const ICONS = {
  'tab-saisie': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
  'tab-stats': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  'tab-histo': '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  'tab-reglages': '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  download: '<path d="M12 3v12m0 0-4-4m4 4 4-4M4 20h16"/>',
  upload: '<path d="M12 15V3m0 0L8 7m4-4 4 4M4 20h16"/>',
  flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
  play: '<path d="M7 4v16l13-8z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
function hydrateIcons(root = document) {
  $$('[data-i]', root).forEach(el => { el.innerHTML = icon(el.dataset.i); el.removeAttribute('data-i'); });
}

/* ---------- Règles de score & géométrie de la cible ---------- */
const rank = v => v === 'X' ? 11 : v === 'M' ? 0 : parseInt(v, 10);
const scoreOf = v => v === 'X' ? 10 : v === 'M' ? 0 : parseInt(v, 10);
const sumScore = arrows => arrows.reduce((s, a) => s + a.scoreVal, 0);
const targetLabel = t => t === 'Trispot' ? 'Trispot 40 cm' : `Blason ${t} cm`;

function zoneClass(v) {
  const n = scoreOf(v);
  return n >= 9 ? 'z-gold' : n >= 7 ? 'z-red' : n >= 5 ? 'z-blue' : n >= 3 ? 'z-black' : n >= 1 ? 'z-white' : 'z-miss';
}

/* Un anneau = 10 unités SVG ; le 10 intérieur (X) = 5 unités.
   Le trispot ne comporte que les zones 10 à 5. */
function face(cfg) {
  const tri = cfg.targetType === 'Trispot';
  const diam = tri ? 40 : (parseInt(cfg.targetType, 10) || 40);
  /* Règle de la flèche sur la ligne : si le diamètre des flèches est connu (fiche de réglage),
     la zone se lit au bord de la flèche le plus proche du centre : une flèche qui touche la ligne
     vaut la zone supérieure. arrowU = rayon de la flèche en unités SVG (1 unité = diam/200 cm). */
  const mm = +cfg.arrowMm || 0;
  return { tri, minRing: tri ? 5 : 1, extent: tri ? 60 : 100, diam, arrowU: mm > 0 ? 10 * mm / diam : 0 };
}
const cmPerUnit = cfg => face(cfg).diam / 200;

function zoneAt(x, y, f) {
  const r = Math.max(0, Math.hypot(x, y) - (f.arrowU || 0));
  if (r <= 5) return 'X';
  if (r > f.extent) return 'M';
  const ring = 11 - Math.ceil(r / 10);
  return ring < f.minRing ? 'M' : String(ring);
}

const RING_FILL = { 1: '#f6f6f6', 2: '#f6f6f6', 3: '#1c1c1c', 4: '#1c1c1c', 5: '#00A4E4', 6: '#00A4E4', 7: '#EE334E', 8: '#EE334E', 9: '#FFD100', 10: '#FFD100' };
const RING_LINE = { 1: '#8b95a3', 2: '#8b95a3', 3: '#8a8a8a', 4: '#8a8a8a', 5: '#0073a3', 6: '#0073a3', 7: '#a8203a', 8: '#a8203a', 9: '#a88a00', 10: '#a88a00' };

function drawFace(svg, f) {
  const pad = f.extent + 4;
  svg.setAttribute('viewBox', `${-pad} ${-pad} ${pad * 2} ${pad * 2}`);
  let h = '';
  for (let k = f.minRing; k <= 10; k++) {
    h += `<circle r="${(11 - k) * 10}" fill="${RING_FILL[k]}" stroke="${RING_LINE[k]}" stroke-width=".5"/>`;
  }
  h += `<circle r="5" fill="none" stroke="${RING_LINE[10]}" stroke-width=".4"/>`;
  h += `<path d="M-3 0H3M0 -3V3" stroke="rgba(0,0,0,.45)" stroke-width=".5"/>`;
  h += `<g data-layer="impacts"></g><g data-layer="extra"></g>`;
  svg.innerHTML = h;
  svg.dataset.face = f.tri ? 'tri' : 'std';
}

function dot(x, y, o = {}) {
  const { r = 3.2, n = null, fill = '#fff', stroke = '#111', op = 1 } = o;
  const txt = n !== null
    ? `<text x="${x}" y="${(+y + 1.6).toFixed(1)}" text-anchor="middle" font-size="4.6" font-weight="700" fill="#111">${n}</text>` : '';
  return `<g opacity="${op}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>${txt}</g>`;
}

/* Ligne « Archer — Arc · Type » (bilan, image, feuille imprimée). */
const setupLine = s => s.setup ? [`Fiche : ${s.setup.bow}`, s.setup.label || fmtDate(s.setup.date + 'T12:00:00', false), s.setup.arrowMm > 0 ? `flèches Ø ${String(s.setup.arrowMm).replace('.', ',')} mm` : ''].filter(Boolean).join(' · ') : '';
const whoLine = s => [s.archer, [s.bow, s.bowType].filter(Boolean).join(' · ')].filter(Boolean).join(' — ');

/* ---------- Volées d'essai ----------
   Elles sont rangées à part (s.trial) : s.ends ne contient que les volées comptées, donc le score,
   les stats, les records, les cartes et l'export n'en tiennent jamais compte.
   currentEndIndex est un rang global : 0 à T-1 = essais, ensuite les volées comptées. */
const trialN = s => (s.config && +s.config.trialEnds) || 0;
const allEnds = s => trialN(s) + s.config.totalEnds;
const isTrialIdx = (s, i) => i < trialN(s);
const getEnd = (s, i) => { const T = trialN(s); return i < T ? (s.trial || [])[i] : s.ends[i - T]; };
const ensureEnd = (s, i) => {
  const T = trialN(s);
  if (i < T) { s.trial = s.trial || []; return s.trial[i] || (s.trial[i] = []); }
  return s.ends[i - T] || (s.ends[i - T] = []);
};
const setEnd = (s, i, arr) => { const T = trialN(s); if (i < T) { s.trial = s.trial || []; s.trial[i] = arr; } else s.ends[i - T] = arr; };
const endLabel = (s, i) => isTrialIdx(s, i) ? `Essai ${i + 1}` : `Volée ${i - trialN(s) + 1}`;
const arrowCount = s => endsOf(s).flat().length + (s.trial || []).reduce((n, e) => n + (e || []).length, 0);

/* ---------- Statistiques d'une séance ---------- */
const endsOf = s => (s.ends || []).filter(Boolean);
function sessionStats(s) {
  if (s.manual) {   // concours saisi par son score final seul (js/concours.js) : pas de détail des flèches
    const planned = s.config.arrowsPerEnd * s.config.totalEnds, total = +s.manual.total || 0;
    return { arrows: [], count: planned, total, tens: +s.manual.tens || 0, xs: +s.manual.xs || 0, planned, max: planned * 10,
             avg: planned ? total / planned : 0, complete: true, manual: true };
  }
  const arrows = endsOf(s).flat();
  const total = sumScore(arrows);
  const tens = arrows.filter(a => a.valStr === '10' || a.valStr === 'X').length;
  const xs = arrows.filter(a => a.valStr === 'X').length;
  const planned = s.config.arrowsPerEnd * s.config.totalEnds;
  return { arrows, count: arrows.length, total, tens, xs, planned, max: planned * 10,
           avg: arrows.length ? total / arrows.length : 0, complete: arrows.length >= planned };
}

/* Deux séries de 10 volées groupées (s.group = id de l'autre) : séance virtuelle de 20 volées, jamais enregistrée. */
function groupsOf(list) {
  return list.flatMap(a => {
    const b = a.group && list.find(x => x.id === a.group && x.group === a.id);
    if (!b || new Date(a.date) > new Date(b.date)) return [];
    return [{ ...a, id: a.id + '+' + b.id, date: b.date, group: null, config: { ...a.config, totalEnds: 20 },
      ends: [a, b].flatMap(s => Array.from({ length: 10 }, (_, i) => s.ends[i] || [])) }];
  });
}
function isValidSession(s) {
  return !!(s && s.config && Array.isArray(s.ends) && s.id
    && Number.isFinite(+s.config.arrowsPerEnd) && +s.config.arrowsPerEnd > 0
    && Number.isFinite(+s.config.totalEnds) && +s.config.totalEnds > 0
    && s.config.distance !== undefined && s.config.targetType !== undefined
    && (s.trial === undefined || s.trial === null || Array.isArray(s.trial))
    && s.ends.every(e => e === null || e === undefined || (Array.isArray(e) && e.every(a => a && typeof a.valStr === 'string' && Number.isFinite(+a.scoreVal)))));
}
/* Le blason de 120 cm devient 122 cm (taille réelle). Les anciennes séances, sauvegardes, copies et modèles
   sont convertis au chargement ; les scores déjà enregistrés ne changent pas. */
const fixTarget = v => String(v) === '120' ? '122' : String(v);
(function migrateTargets() {
  try {
    const tpls = store.get(KEYS.templates, null);
    if (Array.isArray(tpls) && tpls.some(x => x && String(x.target) === '120'))
      store.set(KEYS.templates, tpls.map(x => x && String(x.target) === '120' ? Object.assign({}, x, { target: '122' }) : x));
    const cfg = store.get(KEYS.cfg, null);
    if (cfg && String(cfg.target) === '120') store.set(KEYS.cfg, Object.assign({}, cfg, { target: '122' }));
  } catch (e) {}
})();

function normalizeSession(s) {
  const c = s.config;
  c.arrowsPerEnd = parseInt(c.arrowsPerEnd, 10);
  c.totalEnds = parseInt(c.totalEnds, 10);
  c.distance = String(c.distance);
  c.targetType = fixTarget(c.targetType);
  s.currentEndIndex = Number.isFinite(+s.currentEndIndex) ? +s.currentEndIndex : 0;
  c.trialEnds = Math.max(0, parseInt(c.trialEnds, 10) || 0);
  if (!c.trialEnds) delete c.trialEnds;
  s.ends = s.ends.map(e => e || []);
  s.trial = (Array.isArray(s.trial) ? s.trial : []).map(e => (Array.isArray(e) ? e : []).filter(a => a && typeof a.valStr === 'string' && Number.isFinite(+a.scoreVal)));
  const fix = a => {
    a.scoreVal = +a.scoreVal;
    a.x = Number.isFinite(+a.x) && a.x !== null && a.x !== '' ? +a.x : null;
    a.y = Number.isFinite(+a.y) && a.y !== null && a.y !== '' ? +a.y : null;
    if (a.n !== undefined) { const n = parseInt(a.n, 10); if (n > 0) a.n = n; else delete a.n; }
  };
  s.ends.forEach(e => e.forEach(fix));
  s.trial.forEach(e => e.forEach(fix));
  if (!c.trialEnds) delete s.trial;
  return s;
}

/* ---------- État ---------- */
const app = {
  sessions: [],
  session: null,
  mode: 'keys',
  tab: 'shoot',
  pending: null,
  statsData: [],
  mapView: 'density',
  mapRange: 'all',
  endsSession: '',
  endsSel: new Set(),
  edit: null,
  summarySession: null,
  reorder: null
};

/* Quarantaine : une séance rejetée par isValidSession (ou un stockage illisible) n'est plus perdue
   au prochain enregistrement : elle est copiée dans KEYS.rejected (50 entrées au plus, sans doublon). */
function quarantine(items, why) {
  if (!items.length) return 0;
  const old = store.get(KEYS.rejected, []);
  const list = Array.isArray(old) ? old : [];
  const seen = new Set(list.map(r => JSON.stringify(r.data)));
  const fresh = items.filter(x => !seen.has(JSON.stringify(x)));
  if (fresh.length) store.set(KEYS.rejected, list.concat(fresh.map(data => ({ at: new Date().toISOString(), why, data }))).slice(-50));
  return fresh.length;
}
function loadSessions() {
  let raw = [];
  try {
    const txt = localStorage.getItem(KEYS.sessions);
    if (txt !== null) {
      try { raw = JSON.parse(txt); }
      catch (e) { quarantine([txt], 'stockage illisible'); toast('Les séances enregistrées sont illisibles : une copie a été mise à l\u2019abri (Réglages > Sauvegarde).', 'error'); raw = []; }
    }
  } catch (e) { raw = []; }
  const list = Array.isArray(raw) ? raw : [];
  const bad = list.filter(s => !isValidSession(s));
  if (bad.length && quarantine(bad, 'séance invalide')) toast(`${bad.length} séance(s) ignorée(s) : copie mise à l\u2019abri (Réglages > Sauvegarde).`, 'error');
  return list.filter(isValidSession).map(normalizeSession);
}
const saveSessions = () => { const ok = store.set(KEYS.sessions, app.sessions); renderBackupBanner(); return ok; };
const loadUnfinished = () => {
  const u = store.get(KEYS.unfinished, null);
  if (u && !isValidSession(u)) quarantine([u], 'séance en cours invalide');
  return isValidSession(u) ? normalizeSession(u) : null;
};
function persist() {
  if (app.session && !app.session.finished) store.set(KEYS.unfinished, app.session);
}
function archive(s) {
  const copy = JSON.parse(JSON.stringify(s));
  const i = app.sessions.findIndex(x => x.id === copy.id);
  if (i >= 0) app.sessions[i] = copy; else app.sessions.unshift(copy);
  saveSessions();
}

function createSession(cfg) {
  const pr = store.get(KEYS.profile, {});
  /* Fiche de réglage liée à la séance : on en garde une copie (la fiche peut changer ensuite). */
  const ref = findVariant(cfg.sheet !== undefined ? cfg.sheet : defaultSheetKey());
  const setup = ref ? (({ id, ...rest }) => ({ sheet: ref.sheet.id, variant: id, bow: ref.sheet.bow, ...rest }))(ref.variant) : null;
  return {
    id: 'session_' + Date.now(),
    date: new Date().toISOString(),
    archer: pr.name || '', bow: (setup && setup.bow) || pr.bow || '', bowType: pr.type || '',
    config: {
      distance: cfg.distance, targetType: cfg.target, arrowsPerEnd: cfg.ape, totalEnds: cfg.ends,
      ...(cfg.trial > 0 ? { trialEnds: cfg.trial } : {}),               // volées d'essai : avant les volées comptées
      ...(setup && setup.arrowMm > 0 ? { arrowMm: setup.arrowMm } : {}),  // règle de la flèche sur la ligne (mode Cible)
      ...(cfg.nums ? { trackNums: true } : {})                           // suivi du numéro de flèche
    },
    ...(setup ? { setup } : {}),
    ...(cfg.trial > 0 ? { trial: [] } : {}),
    ...(cfg.sight === 'no' ? { noSight: true } : {}),   // séance sans viseur : pas d'aide au réglage
    ...(cfg.goal ? { goal: cfg.goal } : {}),             // objectif propre à la séance (modèle)
    ...(cfg.quick ? { quick: true } : {}),               // saisie rapide : écran réduit, notes à la fin
    currentEndIndex: 0,
    ends: []
  };
}
function setSession(s) {
  app.session = s;
  app.pending = null;
  renderShoot();
}

/* ---------- Statistiques ---------- */
const fmtDate = (iso, long) => new Date(iso).toLocaleDateString(window.__LOCALE || 'fr-FR',
  long ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: 'short' });
