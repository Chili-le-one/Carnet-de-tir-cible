/* Carnet de Tir Cible — trois graphiques en tête des Stats (v40).
   Script classique : partage ses variables avec les autres fichiers de js/. */
'use strict';

const GR_C10 = '#c0503a', GR_C20 = '#3b82c4';

// series : [{ v: [valeurs], c: couleur }]
function grSvg(series, left, right, label) {
  const all = series.flatMap(s => s.v);
  if (!all.length) return `<p class="muted" style="font-size:13px;margin:4px 0">${t('Pas encore de séance de ce format.')}</p>`;
  let lo = Math.min(...all), hi = Math.max(...all);
  if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
  const y = v => 76 - (v - lo) / (hi - lo) * 68;
  const num = v => (Math.round(v * 10) / 10).toLocaleString(window.__LOCALE || 'fr-FR');
  let g = [hi, (hi + lo) / 2, lo].map(v => `<path d="M34 ${y(v)}H352" stroke="var(--line)"/><text x="0" y="${y(v) + 4}" font-size="11" fill="var(--muted)">${num(v)}</text>`).join('');
  series.forEach(s => {
    if (!s.v.length) return;
    const n = s.span || s.v.length;
    const p = s.v.map((v, i) => [n > 1 ? 40 + i * 306 / (n - 1) : 193, y(v)]);
    g += `<polyline fill="none" stroke="${s.c}" stroke-width="2.5" points="${p.map(q => q.join(',')).join(' ')}"/>` +
      p.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.5" fill="${s.c}"/>`).join('');
  });
  return `<svg class="chart" viewBox="0 0 358 94" role="img" aria-label="${t(label)}">${g}<text x="34" y="92" font-size="11" fill="var(--muted)">${left}</text><text x="352" y="92" text-anchor="end" font-size="11" fill="var(--muted)">${right}</text></svg>`;
}

const grLegend = items => `<div style="display:flex;gap:16px;flex-wrap:wrap;font-size:13px">${items.map(([c, s]) =>
  `<span><i style="display:inline-block;width:14px;height:4px;background:${c};vertical-align:middle;margin-right:6px"></i>${s}</span>`).join('')}</div>`;

function renderGraphs(data) {
  const box = $('#graphs-card');
  const asc = data.filter(s => !s.manual).sort((a, b) => new Date(a.date) - new Date(b.date));
  const fmt = [10, 20].map((n, i) => ({ n, c: i ? GR_C20 : GR_C10,
    list: asc.filter(s => s.config.totalEnds === n && sessionStats(s).complete) }));
  const loc = window.__LOCALE || 'fr-FR';
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;

  // 1. score moyen : en % du maximum pour comparer 10 et 20 volées ; la légende donne les points
  const score = fmt.map(f => {
    const st = f.list.map(sessionStats);
    const same = st.length && st.every(x => x.max === st[0].max);
    const txt = !st.length ? '–' : same ? `<b>${Math.round(avg(st.map(x => x.total)))}</b>/${st[0].max}` : `<b>${Math.round(avg(st.map(x => x.total / x.max * 100)))}</b> %`;
    return { c: f.c, v: st.slice(-8).map(x => x.total / x.max * 100), txt: `${f.n} ${t('volées')} : ${txt}` };
  });

  // 2. moyenne par numéro de volée (seulement les volées du nombre de flèches le plus courant)
  const count = {};
  fmt.forEach(f => f.list.forEach(s => { count[s.config.arrowsPerEnd] = (count[s.config.arrowsPerEnd] || 0) + 1; }));
  const ape = +Object.keys(count).sort((a, b) => count[b] - count[a])[0] || 3;
  const ends = fmt.map(f => {
    const list = f.list.filter(s => s.config.arrowsPerEnd === ape);
    const v = list.length ? Array.from({ length: f.n }, (_, i) => avg(list.map(s => sumScore(endsOf(s)[i] || [])))) : [];
    return { c: f.c, v, span: 20 };
  });

  // 3. moyenne par flèche, toutes les séances filtrées
  const per = data.slice().sort((a, b) => new Date(a.date) - new Date(b.date)).map(s => sessionStats(s).avg).slice(-20);

  const h = s => `<h3 style="margin:10px 0 4px">${t(s)}</h3>`;
  box.innerHTML =
    h('Score moyen (% du maximum)') + grLegend(score.map(s => [s.c, s.txt])) + grSvg(score, t('8 dernières séances'), '', 'Score moyen') +
    h('Moyenne par volée') + grLegend(fmt.map(f => [f.c, `${f.n} ${t('volées')}`])) + grSvg(ends, `${t('volée')} 1`, `${t('volée')} 20`, 'Moyenne par volée') +
    h('Moyenne par flèche') + `<div style="font-size:13px">${per.length ? `<b style="font-size:20px">${per[per.length - 1].toLocaleString(loc, { maximumFractionDigits: 1 })}</b> ${t('dernière séance')}` : ''}</div>` +
    grSvg([{ c: 'var(--ink)', v: per }], '', '', 'Moyenne par flèche');
}
