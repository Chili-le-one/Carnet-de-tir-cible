/* Tir nature (entraînement) : saisie et historique, rangés à part des séances en salle. */
(() => {
  const KEY = 'carnet_tir_nature';
  const TYPES = { GG: [30, 40], MG: [20, 35], PG: [15, 25], PA: [5, 15] };
  const PEGS = { Rouge: ['Rouge', 'Bleu'], Bleu: ['Bleu', 'Blanc'], Blanc: ['Blanc', 'Blanc'], Rose: ['Rose', 'Rose'] };
  const PTS = [{ 'Tué': 20, 'Blessé': 15, 'Manqué': 0 }, { 'Tué': 15, 'Blessé': 10, 'Manqué': 0 }];
  let data = { cur: null, list: [] }, readOk = true;
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && Array.isArray(d.list)) data = d; else if (d) readOk = false;
  } catch (e) { readOk = false; }
  const save = () => {
    if (!readOk) return toast('Données nature illisibles : rien n’est enregistré.');
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { toast('Enregistrement impossible.'); }
  };
  const blank = () => ({ type: 'GG', est: ['', ''], real: ['', ''], a: [null, null] });
  const two = x => Array.isArray(x) ? x : [x || '', ''];
  const GAP = 7;
  // Piquet rouge : fourchette ; bleu et blanc : maximum (rose : traité comme blanc).
  const MAX = { Bleu: { GG: 35, MG: 30, PG: 20, PA: 15 }, Blanc: { GG: 30, MG: 25, PG: 15, PA: 15 } };
  const limits = (type, peg) => peg === 'Rouge' ? TYPES[type] : [5, (MAX[peg] || MAX.Blanc)[type]];
  let rules = false;
  const rulesCard = () => btn('rules', rules ? 'Masquer le règlement' : 'Règlement : distances') + (!rules ? '' :
    `<div class="card"><table style="width:100%;text-align:center"><tr><th></th><th>Rouge</th><th>Bleu</th><th>Blanc</th></tr>${Object.keys(TYPES).map(k =>
    `<tr><th>${k}</th><td>${TYPES[k][0]}–${TYPES[k][1]} m</td><td>${MAX.Bleu[k]} max</td><td>${MAX.Blanc[k]} max</td></tr>`).join('')}</table>
    <p class="muted">Minimum 5 m. ${GAP} m au plus entre les 2 flèches. GG grand gibier, MG moyen gibier, PG petit gibier, PA petit animal.</p></div>`);
  let form = blank(), editing = null, show = !!data.cur, hist = false;
  const pts = t => PTS[0][t.a[0]] + PTS[1][t.a[1]];
  const total = s => s.targets.reduce((n, t) => n + pts(t), 0);
  const day = s => new Date(s.at).toLocaleDateString('fr-FR');
  const sum = s => `${s.targets.length} cible(s) · ${total(s)} pts` + (s.targets.length ? ` · ${(total(s) / s.targets.length).toFixed(1)} / cible` : '');
  const btn = (act, label, v = '', cls = '') => `<button class="btn ${cls}" data-nat="${act}" data-v="${v}">${label}</button>`;
  const rows = (s, edit) => s.targets.map((t, i) =>
    `<div class="nat-row"><span>${i + 1}. ${t.type} · est. ${two(t.est).map(x => esc(x || '–')).join(' et ')} m · réel ${two(t.real).map(x => esc(x || '–')).join(' et ')} m · ${t.a.join(' / ')} · <b>${pts(t)}</b></span>` +
    (edit ? btn('edit', '✎', i, 'sm') + btn('del', '✕', i, 'sm') : '') + '</div>').join('');

  const shoot = $('#tab-shoot'), root = document.createElement('div');
  root.id = 'nat-root'; shoot.appendChild(root);
  $$('#tab-shoot [data-action="new"]:not(.home-card)').forEach(b => {
    b.innerHTML = '<span data-i="plus"></span>Démarrer une séance cible';
    b.insertAdjacentHTML('afterend', btn('open', 'Démarrer une séance parcours', '', 'big nat-open'));
  });

  function render() {
    shoot.classList.toggle('nat-on', show);
    $$('.nat-open:not(.home-card)').forEach(b => b.textContent = data.cur ? 'Reprendre la séance parcours' : 'Démarrer une séance parcours');
    $$('.nat-label').forEach(b => b.textContent = data.cur ? 'Reprendre →' : 'Démarrer →');
    if (!show) { root.innerHTML = ''; return; }
    const s = data.cur;
    if (!s) {
      root.innerHTML = `<div class="card"><h3>Séance nature</h3><label>Piquet de départ <select id="nat-peg">${Object.keys(PEGS).map(p => `<option>${p}</option>`).join('')}</select></label>
        <div class="grid2">${btn('close', 'Retour')}${btn('start', 'Démarrer', '', 'primary')}</div></div>${rulesCard()}`;
      return;
    }
    const field = (k, n, label) => `<label>${label}<input data-f="${k}" data-n="${n}" type="number" inputmode="decimal" step="0.5" value="${esc(form[k][n])}"></label>`;
    const arrow = n => `<p class="muted">Flèche ${n + 1} · piquet ${PEGS[s.peg][n]} · ${limits(form.type, PEGS[s.peg][n]).join(' à ')} m</p>
      <div class="grid2">${field('est', n, 'Estimée (m)')}${field('real', n, 'Réelle (m)')}</div><div class="nat-grid three">${Object.keys(PTS[n]).map(r =>
      btn('a' + n, `${r} ${PTS[n][r]}`, r, form.a[n] === r ? 'primary' : '')).join('')}</div>`;
    root.innerHTML = `<div class="card"><b>${sum(s)}</b></div>
      <div class="card"><h3>Cible ${(editing ?? s.targets.length) + 1}</h3>
      <div class="nat-grid">${Object.keys(TYPES).map(k => btn('type', k, k, form.type === k ? 'primary' : '')).join('')}</div>
      ${arrow(0)}${arrow(1)}
      ${btn('save', editing === null ? 'Valider la cible' : 'Enregistrer la correction', '', 'primary big')}</div>
      <div class="card">${rows(s, true) || '<p class="muted">Aucune cible notée.</p>'}
      <div class="grid2">${btn('close', 'Quitter l’écran')}${btn('finish', 'Terminer')}</div></div>${rulesCard()}`;
  }

  const tab = $('#tab-history'), box = document.createElement('div');
  tab.insertAdjacentHTML('afterbegin', `<div class="seg" id="nat-seg">${['Cible', 'Parcours'].map((l, i) => `<button data-nat="hist" data-v="${i}" aria-pressed="${!i}">${l}</button>`).join('')}</div>`);
  box.id = 'nat-hist'; tab.appendChild(box);
  // Points obtenus par flèche, en % du maximum, par piquet et par distance (réelle, sinon estimée).
  function natStats() {
    const byPeg = {}, byDist = {};
    data.list.forEach(s => s.targets.forEach(t => [0, 1].forEach(n => {
      const d = parseFloat(String(two(t.real)[n] || two(t.est)[n]).replace(',', '.'));
      const band = !d ? null : d <= 10 ? '5–10 m' : d <= 20 ? '11–20 m' : d <= 30 ? '21–30 m' : 'plus de 30 m';
      [[byPeg, (PEGS[s.peg] || [])[n]], [byDist, band]].forEach(([o, k]) => {
        if (!k) return;
        const r = o[k] || (o[k] = { n: 0, p: 0, max: 0, miss: 0 });
        r.n++; r.p += PTS[n][t.a[n]] || 0; r.max += PTS[n]['Tué']; r.miss += t.a[n] === 'Manqué';
      });
    })));
    const table = (title, o, keys) => `<table style="width:100%;text-align:center;margin-bottom:10px"><tr><th>${title}</th><th>Flèches</th><th>Réussite</th><th>Manqués</th></tr>${keys.filter(k => o[k]).map(k =>
      `<tr><th>${k}</th><td>${o[k].n}</td><td>${Math.round(o[k].p / o[k].max * 100)} %</td><td>${o[k].miss}</td></tr>`).join('')}</table>`;
    return `<div class="card">${table('Piquet', byPeg, ['Rouge', 'Bleu', 'Blanc', 'Rose'])}${table('Distance', byDist, ['5–10 m', '11–20 m', '21–30 m', 'plus de 30 m'])}<p class="muted">Réussite : points obtenus sur le maximum possible.</p></div>`;
  }
  function renderHist() {
    tab.classList.toggle('nat-on', hist);
    $$('#nat-seg button').forEach(b => b.setAttribute('aria-pressed', String(!!+b.dataset.v === hist)));
    box.innerHTML = !hist ? '' : (data.list.length ? natStats() : '') + data.list.map((s, i) =>
      `<div class="card"><b>${day(s)} · départ ${s.peg}</b><p>${sum(s)}</p>${rows(s)}<div class="grid2">${btn('csv', 'CSV', i, 'sm')}${btn('drop', 'Supprimer', i, 'sm danger')}</div></div>`
    ).join('') || '<div class="card empty"><p>Aucune séance nature terminée.</p></div>';
  }

  root.addEventListener('input', e => {
    const { f, n } = e.target.dataset;
    if (f) form[f][+n] = e.target.value;
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-nat]');
    if (!b) return;
    const act = b.dataset.nat, v = b.dataset.v, s = data.cur;
    if (act === 'hist') { hist = v === '1'; return renderHist(); }
    if (act === 'drop') {
      if (await askConfirm('Supprimer cette séance nature ?', 'Supprimer')) { data.list.splice(+v, 1); save(); renderHist(); }
      return;
    }
    if (act === 'csv') {
      const x = data.list[+v];
      const lines = [['Cible', 'Type', 'Estimée 1', 'Estimée 2', 'Réelle 1', 'Réelle 2', 'Flèche 1', 'Flèche 2', 'Points'], ...x.targets.map((t, i) => [i + 1, t.type, ...[...two(t.est), ...two(t.real)].map(x => x.replace('.', ',')), ...t.a, pts(t)])];
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.join(';')).join('\n')], { type: 'text/csv' }));
      link.download = `nature-${x.at.slice(0, 10)}.csv`; link.click();
      return;
    }
    if (act === 'rules') rules = !rules;
    if (act === 'open') show = true;
    if (act === 'close') show = false;
    if (act === 'start') { data.cur = { at: new Date().toISOString(), peg: $('#nat-peg').value, targets: [] }; form = blank(); editing = null; save(); }
    if (act === 'type') form.type = v;
    if (act === 'a0' || act === 'a1') form.a[+act[1]] = v;
    if (act === 'save') {
      const d = form.est.map(parseFloat);
      for (let i = 0; i < 2; i++) {
        const [lo, hi] = limits(form.type, PEGS[s.peg][i]);
        if (d[i] < lo || d[i] > hi) return toast(`Flèche ${i + 1} : distance estimée de ${lo} à ${hi} m.`);
      }
      if (Math.abs(d[0] - d[1]) > GAP) return toast(`${GAP} m au maximum entre les 2 distances estimées.`);
      if (!form.a[0] || !form.a[1]) return toast('Choisissez le résultat des 2 flèches.');
      if (editing === null) s.targets.push(form); else s.targets[editing] = form;
      form = blank(); editing = null; save();
    }
    if (act === 'edit') { editing = +v; form = JSON.parse(JSON.stringify(s.targets[editing])); form.est = two(form.est); form.real = two(form.real); }
    if (act === 'del') {
      if (!await askConfirm('Supprimer cette cible ?', 'Supprimer')) return;
      s.targets.splice(+v, 1); form = blank(); editing = null; save();
    }
    if (act === 'finish') {
      if (!await askConfirm('Terminer la séance nature ?', 'Terminer')) return;
      if (s.targets.length) data.list.unshift(s);
      data.cur = null; show = false; form = blank(); editing = null; save(); renderHist();
    }
    render();
  });
  render();
})();
