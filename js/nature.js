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
  const blank = () => ({ type: 'GG', est: '', real: '', a: [null, null] });
  let form = blank(), editing = null, show = !!data.cur, hist = false;
  const pts = t => PTS[0][t.a[0]] + PTS[1][t.a[1]];
  const total = s => s.targets.reduce((n, t) => n + pts(t), 0);
  const day = s => new Date(s.at).toLocaleDateString('fr-FR');
  const sum = s => `${s.targets.length} cible(s) · ${total(s)} pts` + (s.targets.length ? ` · ${(total(s) / s.targets.length).toFixed(1)} / cible` : '');
  const btn = (act, label, v = '', cls = '') => `<button class="btn ${cls}" data-nat="${act}" data-v="${v}">${label}</button>`;
  const rows = (s, edit) => s.targets.map((t, i) =>
    `<div class="nat-row"><span>${i + 1}. ${t.type} · ${esc(t.est || '–')}/${esc(t.real || '–')} m · ${t.a.join(' / ')} · <b>${pts(t)}</b></span>` +
    (edit ? btn('edit', '✎', i, 'sm') + btn('del', '✕', i, 'sm') : '') + '</div>').join('');

  const shoot = $('#tab-shoot'), root = document.createElement('div');
  root.id = 'nat-root'; shoot.appendChild(root);
  $$('#tab-shoot [data-action="new"]').forEach(b => {
    b.innerHTML = '<span data-i="plus"></span>Démarrer une séance blasons';
    b.insertAdjacentHTML('afterend', btn('open', 'Démarrer une séance nature', '', 'big nat-open'));
  });

  function render() {
    shoot.classList.toggle('nat-on', show);
    $$('.nat-open').forEach(b => b.textContent = data.cur ? 'Reprendre la séance nature' : 'Démarrer une séance nature');
    if (!show) { root.innerHTML = ''; return; }
    const s = data.cur;
    if (!s) {
      root.innerHTML = `<div class="card"><h3>Séance nature</h3><label>Piquet de départ <select id="nat-peg">${Object.keys(PEGS).map(p => `<option>${p}</option>`).join('')}</select></label>
        <div class="grid2">${btn('close', 'Retour')}${btn('start', 'Démarrer', '', 'primary')}</div></div>`;
      return;
    }
    const arrow = n => `<p class="muted">Flèche ${n + 1} · piquet ${PEGS[s.peg][n]}</p><div class="nat-grid three">${Object.keys(PTS[n]).map(r =>
      btn('a' + n, `${r} ${PTS[n][r]}`, r, form.a[n] === r ? 'primary' : '')).join('')}</div>`;
    const lim = TYPES[form.type];
    root.innerHTML = `<div class="card"><b>${sum(s)}</b></div>
      <div class="card"><h3>Cible ${(editing ?? s.targets.length) + 1}</h3>
      <div class="nat-grid">${Object.keys(TYPES).map(k => btn('type', k, k, form.type === k ? 'primary' : '')).join('')}</div>
      <p class="muted">${lim[0]} à ${lim[1]} m</p>
      <div class="grid2"><label>Estimée (m)<input id="nat-est" type="number" inputmode="decimal" step="0.5" value="${esc(form.est)}"></label>
      <label>Réelle (m)<input id="nat-real" type="number" inputmode="decimal" step="0.5" value="${esc(form.real)}"></label></div>
      ${arrow(0)}${arrow(1)}
      ${btn('save', editing === null ? 'Valider la cible' : 'Enregistrer la correction', '', 'primary big')}</div>
      <div class="card">${rows(s, true) || '<p class="muted">Aucune cible notée.</p>'}
      <div class="grid2">${btn('close', 'Quitter l’écran')}${btn('finish', 'Terminer')}</div></div>`;
  }

  const tab = $('#tab-history'), box = document.createElement('div');
  tab.insertAdjacentHTML('afterbegin', `<div class="seg" id="nat-seg">${['Salle', 'Nature'].map((l, i) => `<button data-nat="hist" data-v="${i}" aria-pressed="${!i}">${l}</button>`).join('')}</div>`);
  box.id = 'nat-hist'; tab.appendChild(box);
  function renderHist() {
    tab.classList.toggle('nat-on', hist);
    $$('#nat-seg button').forEach(b => b.setAttribute('aria-pressed', String(!!+b.dataset.v === hist)));
    box.innerHTML = !hist ? '' : data.list.map((s, i) =>
      `<div class="card"><b>${day(s)} · départ ${s.peg}</b><p>${sum(s)}</p>${rows(s)}<div class="grid2">${btn('csv', 'CSV', i, 'sm')}${btn('drop', 'Supprimer', i, 'sm danger')}</div></div>`
    ).join('') || '<div class="card empty"><p>Aucune séance nature terminée.</p></div>';
  }

  root.addEventListener('input', e => {
    if (e.target.id === 'nat-est') form.est = e.target.value;
    if (e.target.id === 'nat-real') form.real = e.target.value;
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
      const lines = [['Cible', 'Type', 'Estimée', 'Réelle', 'Flèche 1', 'Flèche 2', 'Points'], ...x.targets.map((t, i) => [i + 1, t.type, t.est.replace('.', ','), t.real.replace('.', ','), ...t.a, pts(t)])];
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.join(';')).join('\n')], { type: 'text/csv' }));
      link.download = `nature-${x.at.slice(0, 10)}.csv`; link.click();
      return;
    }
    if (act === 'open') show = true;
    if (act === 'close') show = false;
    if (act === 'start') { data.cur = { at: new Date().toISOString(), peg: $('#nat-peg').value, targets: [] }; form = blank(); editing = null; save(); }
    if (act === 'type') form.type = v;
    if (act === 'a0' || act === 'a1') form.a[+act[1]] = v;
    if (act === 'save') {
      const d = parseFloat(form.est), lim = TYPES[form.type];
      if (form.est !== '' && (d < lim[0] || d > lim[1])) return toast(`Distance estimée hors limites (${lim[0]} à ${lim[1]} m).`);
      if (!form.a[0] || !form.a[1]) return toast('Choisissez le résultat des 2 flèches.');
      if (editing === null) s.targets.push(form); else s.targets[editing] = form;
      form = blank(); editing = null; save();
    }
    if (act === 'edit') { editing = +v; form = JSON.parse(JSON.stringify(s.targets[editing])); }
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
