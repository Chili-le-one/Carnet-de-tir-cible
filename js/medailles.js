/* Carnet de Tir Cible — médailles (v37).
   Les médailles ne sont jamais enregistrées : elles se calculent à partir des séances et des volumes
   (donc rétroactives). Seule la liste des médailles déjà annoncées est gardée (KEYS.medals), pour ne
   féliciter qu'une fois. Script classique : partage ses variables avec les autres fichiers de js/. */
'use strict';

const MEDAL_RANKS = [
  { n: 'Bronze', c: '#b87333' }, { n: 'Argent', c: '#8c99a8' }, { n: 'Or', c: '#e0a100' },
  { n: 'Platine', c: '#2aa7b5' }, { n: 'Diamant', c: '#8a5cf5' }
];

/* Chaque famille : une mesure (metric, calculée dans medalMetrics) et des paliers [objectif, nom].
   Le niveau (bronze → diamant) découle de la place du palier dans la famille. {g} = l'objectif. */
const MEDAL_FAMS = [
  { id: 'arrows', icon: '🏹', title: 'Flèches tirées', metric: 'arrows', unit: 'flèches', desc: 'Tirer {g} flèches au total (séances et volumes)',
    tiers: [[50, 'Échauffement'], [100, 'Première centaine'], [250, 'Ça prend forme'], [500, 'Demi-millier'], [1000, 'Millier'], [2500, 'Régulier'], [5000, 'Archer assidu'], [10000, 'Dix mille'], [25000, 'Légende du pas de tir']] },
  { id: 'sessions', icon: '📅', title: 'Séances', metric: 'sessions', unit: 'séances', desc: 'Terminer {g} séances',
    tiers: [[1, 'Première séance'], [3, 'Ça commence'], [5, 'Bien lancé'], [10, 'Dix séances'], [25, 'Habitué'], [50, 'Cinquantième'], [100, 'Centième'], [200, 'Pilier du pas de tir']] },
  { id: 'days', icon: '🗓️', title: 'Jours de tir', metric: 'days', unit: 'jours', desc: 'Tirer sur {g} jours différents',
    tiers: [[3, 'Trois jours'], [7, 'Une semaine de tir'], [15, 'Quinzaine'], [30, 'Un mois de tir'], [60, 'Soixante jours'], [100, 'Cent jours'], [200, 'Deux cents jours']] },
  { id: 'weekStreak', icon: '🔥', title: 'Semaines d\u2019affilée', metric: 'weekStreak', unit: 'sem.', desc: 'Tirer pendant {g} semaines de suite',
    tiers: [[2, 'Deux de suite'], [3, 'Trois semaines'], [4, 'Un mois sans faillir'], [6, 'Six semaines'], [8, 'Deux mois'], [12, 'Un trimestre'], [26, 'Un semestre'], [52, 'Une année entière']] },
  { id: 'months', icon: '🌙', title: 'Mois de tir', metric: 'months', unit: 'mois', desc: 'Tirer pendant {g} mois différents',
    tiers: [[2, 'Deux mois'], [3, 'Un trimestre de tir'], [6, 'Un semestre de tir'], [12, 'Un an de tir'], [24, 'Deux ans de tir']] },
  { id: 'bestDay', icon: '⚡', title: 'Journée chargée', metric: 'bestDay', unit: 'flèches', desc: 'Tirer {g} flèches en une journée',
    tiers: [[30, 'Petite séance'], [60, 'Une heure de tir'], [72, 'Soixante-douze'], [100, 'Centurion'], [144, 'Double manche'], [200, 'Marathon']] },
  { id: 'bestWeek', icon: '📈', title: 'Semaine chargée', metric: 'bestWeek', unit: 'flèches', desc: 'Tirer {g} flèches en une semaine',
    tiers: [[50, 'Semaine tranquille'], [100, 'Semaine active'], [150, 'Belle semaine'], [200, 'Semaine chargée'], [300, 'Semaine intense'], [400, 'Semaine de champion']] },
  { id: 'big', icon: '🏋️', title: 'Grosses séances', metric: 'big', unit: 'séances', desc: 'Tirer 72 flèches ou plus en une séance, {g} fois',
    tiers: [[1, 'Grosse séance'], [5, 'Cinq grosses séances'], [10, 'Dix grosses séances'], [25, 'Vingt-cinq grosses séances']] },
  { id: 'tens', icon: '🎯', title: 'Dix et X', metric: 'tens', unit: 'dix', desc: 'Placer {g} flèches dans le 10 ou le X',
    tiers: [[1, 'Premier 10'], [5, 'Cinq dans le mille'], [10, 'Une dizaine'], [25, 'Vingt-cinq'], [50, 'Cinquantaine'], [100, 'Centaine de 10'], [250, 'Tireur de 10'], [500, 'Chasseur de 10'], [1000, 'Mille 10']] },
  { id: 'xs', icon: '✖️', title: 'Le X', metric: 'xs', unit: 'X', desc: 'Placer {g} flèches dans le X',
    tiers: [[1, 'Premier X'], [3, 'Trois X'], [10, 'Dix X'], [25, 'Chasseur de X'], [50, 'Cinquante X'], [100, 'Cent X'], [250, 'Maître du X']] },
  { id: 'run5', icon: '🔵', title: 'Série dans le bleu', metric: 'run5', unit: 'flèches', desc: 'Enchaîner {g} flèches sans sortir du bleu (5 ou plus)',
    tiers: [[6, 'Six dans le bleu'], [12, 'Une douzaine'], [18, 'Dix-huit d\u2019affilée'], [30, 'Trente d\u2019affilée'], [48, 'Quarante-huit d\u2019affilée'], [72, 'Soixante-douze d\u2019affilée']] },
  { id: 'run7', icon: '🔴', title: 'Série dans le rouge', metric: 'run7', unit: 'flèches', desc: 'Enchaîner {g} flèches dans le rouge ou mieux (7 ou plus)',
    tiers: [[3, 'Trio rouge'], [5, 'Cinq rouges'], [10, 'Dix rouges'], [15, 'Quinze rouges'], [20, 'Vingt rouges'], [30, 'Trente rouges'], [50, 'Cinquante rouges']] },
  { id: 'run9', icon: '🟡', title: 'Série dans le jaune', metric: 'run9', unit: 'flèches', desc: 'Enchaîner {g} flèches dans le jaune (9 ou 10)',
    tiers: [[2, 'Doublé jaune'], [3, 'Triplé jaune'], [4, 'Quatre jaunes'], [6, 'Six jaunes'], [9, 'Neuf jaunes'], [12, 'Douze jaunes']] },
  { id: 'noMiss', icon: '🛡️', title: 'Sans raté', metric: 'noMiss', unit: 'flèches', desc: 'Enchaîner {g} flèches sans en manquer une seule',
    tiers: [[6, 'Six sans manquer'], [12, 'Douze sans manquer'], [24, 'Vingt-quatre sans manquer'], [36, 'Trente-six sans manquer'], [72, 'Soixante-douze sans manquer'], [144, 'Cent quarante-quatre sans manquer']] },
  { id: 'endPct', icon: '✨', title: 'Belle volée', metric: 'endPct', unit: '%', desc: 'Réussir une volée (3 flèches ou plus) à {g} % du maximum',
    tiers: [[40, 'Volée à 40 %'], [50, 'Volée à 50 %'], [60, 'Volée à 60 %'], [70, 'Volée à 70 %'], [80, 'Volée à 80 %'], [90, 'Volée à 90 %'], [100, 'Volée parfaite']] },
  { id: 'avgSession', icon: '📊', title: 'Moyenne de séance', metric: 'avgSession', unit: '', dec: true, desc: 'Faire une séance de 30 flèches ou plus à {g} de moyenne par flèche',
    tiers: [[3, 'Dans la cible'], [4, 'Bien parti'], [5, 'Cinq de moyenne'], [6, 'Six de moyenne'], [7, 'Sept de moyenne'], [8, 'Huit de moyenne'], [9, 'Neuf de moyenne']] },
  { id: 'records', icon: '🏆', title: 'Records battus', metric: 'records', unit: 'records', desc: 'Battre {g} fois votre meilleure moyenne sur un même format (30 flèches ou plus)',
    tiers: [[1, 'Premier record'], [3, 'Triple record'], [5, 'Cinq records'], [10, 'Dix records'], [20, 'Vingt records']] },
  { id: 'clean', icon: '✅', title: 'Séances sans raté', metric: 'clean', unit: 'séances', desc: 'Faire {g} séances de 18 flèches ou plus sans manquer la cible',
    tiers: [[1, 'Séance propre'], [3, 'Trois séances propres'], [5, 'Cinq séances propres'], [10, 'Dix séances propres'], [25, 'Vingt-cinq séances propres']] },
  { id: 'dists', icon: '📏', title: 'Distances', metric: 'dists', unit: 'distances', desc: 'Tirer à {g} distances différentes',
    tiers: [[2, 'Deux distances'], [3, 'Trois distances'], [4, 'Quatre distances'], [5, 'Toutes les distances']] },
  { id: 'targets', icon: '⭕', title: 'Blasons', metric: 'targets', unit: 'blasons', desc: 'Tirer sur {g} types de blason différents',
    tiers: [[2, 'Deux blasons'], [3, 'Trois blasons'], [4, 'Quatre blasons']] },
  { id: 'contests', icon: '🏅', title: 'Concours', metric: 'contests', unit: 'concours', desc: 'Participer à {g} concours',
    tiers: [[1, 'Premier concours'], [3, 'Compétiteur'], [5, 'Habitué des concours'], [10, 'Vétéran'], [25, 'Pilier des concours']] }
];
const MEDAL_SINGLES = [
  { metric: 'early', name: 'Lève-tôt', desc: 'Faire une séance avant 8 h' },
  { metric: 'late', name: 'Noctambule', desc: 'Faire une séance après 20 h' },
  { metric: 'weekend', name: 'Week-end complet', desc: 'Tirer le samedi et le dimanche d\u2019un même week-end' },
  { metric: 'trispot', name: 'Trispot', desc: 'Faire une séance sur trispot' },
  { metric: 'comeback', name: 'Retour en forme', desc: 'Reprendre le tir après 30 jours sans séance' }
];

/* ---------- Calcul des mesures ---------- */
function medalMetrics() {
  const WEEK = 7 * 864e5;
  const monday = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); };
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const m = { arrows: 0, sessions: 0, tens: 0, xs: 0, run5: 0, run7: 0, run9: 0, noMiss: 0, endPct: 0, avgSession: 0, records: 0,
              clean: 0, big: 0, weekStreak: 0, early: 0, late: 0, weekend: 0, trispot: 0, comeback: 0 };
  const days = {}, weeks = new Set(), months = new Set(), dists = new Set(), targets = new Set(), best = {}, weekend = {};
  let prev = null;
  [...app.sessions].filter(s => s && s.config).sort((a, b) => new Date(a.date) - new Date(b.date)).forEach(s => {
    const st = sessionStats(s), d = new Date(s.date), cnt = st.manual ? st.planned : st.count;
    if (!cnt) return;
    m.sessions++; m.arrows += cnt; m.tens += st.tens; m.xs += st.xs;
    days[dayKey(d)] = (days[dayKey(d)] || 0) + cnt;
    weeks.add(monday(d)); months.add(d.getFullYear() * 12 + d.getMonth());
    dists.add(String(s.config.distance)); targets.add(String(s.config.targetType));
    if (s.config.targetType === 'Trispot') m.trispot = 1;
    if (d.getHours() < 8) m.early = 1;
    if (d.getHours() >= 20) m.late = 1;
    const wd = d.getDay();
    if (wd === 6 || wd === 0) { const k = monday(d); (weekend[k] = weekend[k] || new Set()).add(wd); if (weekend[k].size === 2) m.weekend = 1; }
    if (prev !== null && d - prev >= 30 * 864e5) m.comeback = 1;
    prev = d;
    if (cnt >= 72) m.big++;
    if (st.manual) return;                         // concours au score final seul : pas de détail des flèches
    const arr = st.arrows;
    if (arr.length >= 18 && arr.every(a => a.valStr !== 'M')) m.clean++;
    const run = ok => { let c = 0, b = 0; arr.forEach(a => { if (ok(a)) { c++; if (c > b) b = c; } else c = 0; }); return b; };
    m.run5 = Math.max(m.run5, run(a => a.scoreVal >= 5));
    m.run7 = Math.max(m.run7, run(a => a.scoreVal >= 7));
    m.run9 = Math.max(m.run9, run(a => a.scoreVal >= 9));
    m.noMiss = Math.max(m.noMiss, run(a => a.valStr !== 'M'));
    endsOf(s).forEach(e => { if (e.length >= 3) m.endPct = Math.max(m.endPct, sumScore(e) / (10 * e.length) * 100); });
    if (arr.length >= 30) {
      m.avgSession = Math.max(m.avgSession, st.avg);
      const key = s.config.distance + '|' + s.config.targetType;
      if (best[key] !== undefined && st.avg > best[key]) m.records++;
      best[key] = Math.max(best[key] === undefined ? 0 : best[key], st.avg);
    }
  });
  volumes().forEach(v => {
    const n = +v.arrows || 0;
    if (!n || !v.date) return;
    const d = new Date(v.date + 'T12:00:00');
    m.arrows += n; days[v.date] = (days[v.date] || 0) + n;
    weeks.add(monday(d)); months.add(d.getFullYear() * 12 + d.getMonth());
  });
  const perWeek = {};
  Object.keys(days).forEach(k => { const w = monday(new Date(k + 'T12:00:00')); perWeek[w] = (perWeek[w] || 0) + days[k]; });
  m.days = Object.keys(days).length;
  m.bestDay = Math.max(0, ...Object.values(days));
  m.bestWeek = Math.max(0, ...Object.values(perWeek));
  m.months = months.size; m.dists = dists.size; m.targets = targets.size;
  const ws = [...weeks].sort((a, b) => a - b);
  let c = 0;
  ws.forEach((w, i) => { c = i && Math.round((w - ws[i - 1]) / WEEK) === 1 ? c + 1 : 1; if (c > m.weekStreak) m.weekStreak = c; });
  m.weekStreak = m.weekStreak || 0;
  m.contests = store.get(KEYS.contests, []).filter(c => c.date <= dayKey(new Date())).length;
  return m;
}

function medalList(m) {
  const list = [];
  MEDAL_FAMS.forEach(f => f.tiers.forEach(([goal, name], i) => list.push({
    id: f.id + '-' + goal, fam: f.id, name: t(name), goal, val: m[f.metric] || 0, rank: Math.min(4, Math.floor(i * 5 / f.tiers.length)),
    desc: t(f.desc).replace('{g}', goal), dec: !!f.dec, unit: t(f.unit), icon: f.icon
  })));
  MEDAL_SINGLES.forEach(s => list.push({ id: 'defi-' + s.metric, fam: 'defis', name: t(s.name), goal: 1, val: m[s.metric] ? 1 : 0, rank: 2, desc: t(s.desc), dec: false, unit: '', icon: '⭐' }));
  return list;
}
const medalDone = x => x.val >= x.goal;

/* ---------- Félicitations (une seule fois par médaille) ---------- */
function medalCheck(list) {
  list = list || medalList(medalMetrics());
  const done = list.filter(medalDone);
  const seen = store.get(KEYS.medals, null);
  if (!Array.isArray(seen)) {            // premier passage : les médailles déjà méritées ne déclenchent pas une rafale
    store.set(KEYS.medals, done.map(x => x.id));
    if (done.length) toast(`🏅 ${done.length} médaille${done.length > 1 ? 's' : ''} déjà gagnée${done.length > 1 ? 's' : ''} grâce à vos séances !`);
    return;
  }
  const fresh = done.filter(x => !seen.includes(x.id));
  if (!fresh.length) return;
  store.set(KEYS.medals, seen.concat(fresh.map(x => x.id)));
  app.medalFresh = new Set([...(app.medalFresh || []), ...fresh.map(x => x.id)]);
  const top = [...fresh].sort((a, b) => b.rank - a.rank)[0];
  toast(fresh.length === 1 ? `🏅 Nouvelle médaille : ${top.name} (${t(MEDAL_RANKS[top.rank].n)})`
    : `🏅 ${fresh.length} nouvelles médailles, dont ${top.name} (${t(MEDAL_RANKS[top.rank].n)})`);
}

/* ---------- Affichage (onglet Stats) ---------- */
const medalNum = (x, v) => (x.dec ? (Math.round(v * 10) / 10).toLocaleString(window.__LOCALE || 'fr-FR') : Math.floor(v).toLocaleString(window.__LOCALE || 'fr-FR'));
function medalRow(x) {
  const ok = medalDone(x), fresh = ok && app.medalFresh && app.medalFresh.has(x.id), r = MEDAL_RANKS[x.rank];
  const pct = Math.max(0, Math.min(100, Math.round(x.val / x.goal * 100)));
  const prog = ok ? '' : `<div class="progress"><span style="width:${pct}%"></span></div><small>${medalNum(x, x.val)} / ${medalNum(x, x.goal)}${x.unit ? ' ' + x.unit : ''}</small>`;
  return `<div class="medal${ok ? '' : ' lock'}${fresh ? ' new' : ''}" style="--mc:${r.c}"><div class="medal-ic" aria-hidden="true">${x.icon}</div>
    <div><span class="rk">${r.n}${fresh ? ' · nouveau' : ''}</span><b>${x.name}</b><small>${x.desc}</small>${prog}</div></div>`;
}
function renderMedals() {
  const card = $('#medals-card');
  if (!card) return;
  const list = medalList(medalMetrics());
  medalCheck(list);
  const done = list.filter(medalDone);
  const next = MEDAL_FAMS.map(f => list.filter(x => x.fam === f.id && !medalDone(x))[0]).filter(Boolean)
    .sort((a, b) => b.val / b.goal - a.val / a.goal).slice(0, 3);
  const fams = [...MEDAL_FAMS.map(f => ({ id: f.id, title: f.title, icon: f.icon })), { id: 'defis', title: 'Défis', icon: '⭐' }];
  card.innerHTML = `<h3>Médailles <span class="muted" style="font-weight:600">${done.length} / ${list.length}</span></h3>
    <p class="muted hint" style="margin:2px 0 8px;font-size:13px">Elles se gagnent toutes seules avec vos séances et vos volumes. Cinq niveaux : bronze, argent, or, platine, diamant.</p>
    <div class="progress" style="margin:6px 0 4px"><span style="width:${Math.round(done.length / list.length * 100)}%"></span></div>
    ${next.length ? `<p style="margin:14px 0 2px;font-weight:650">Les prochaines</p>${next.map(medalRow).join('')}` : ''}
    <div style="margin-top:10px">${fams.map(f => {
      const items = list.filter(x => x.fam === f.id);
      return `<div class="medal-fam"><div class="mf-head"><span>${f.icon} ${t(f.title)}</span><span class="muted">${items.filter(medalDone).length} / ${items.length}</span></div>${items.map(medalRow).join('')}</div>`;
    }).join('')}</div>`;
}
