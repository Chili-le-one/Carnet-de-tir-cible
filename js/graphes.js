/* Carnet de Tir Cible — graphiques en tête des Stats (v40).
   Script classique : partage ses variables avec les autres fichiers de js/. */
'use strict';

const GR_C10 = '#c0503a', GR_C20 = '#3b82c4';

/* Droite de tendance (moindres carrés). */
function straight(v) {
  const n = v.length, mx = (n - 1) / 2, my = v.reduce((a, b) => a + b, 0) / n;
  const k = v.reduce((a, y, i) => a + (i - mx) * (y - my), 0) / (v.reduce((a, _, i) => a + (i - mx) ** 2, 0) || 1);
  return v.map((_, i) => my + k * (i - mx));
}

// series : [{ v: [valeurs], c: couleur }]
function grSvg(series, left, right, label) {
  const all = series.flatMap(s => s.v);
  if (!all.length) return `<p class="muted" style="font-size:13px;margin:4px 0">${t('Pas encore de séance de ce format.')}</p>`;
  let lo = Math.min(...all), hi = Math.max(...all);
  if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
  const y = v => 12 + (hi - v) / (hi - lo) * 100;
  const num = v => (Math.round(v * 10) / 10).toLocaleString(window.__LOCALE || 'fr-FR');
  let g = [hi, (hi + lo) / 2, lo].map(v => `<line class="gl" x1="34" x2="310" y1="${y(v)}" y2="${y(v)}"/><text class="axt" x="29" y="${y(v) + 3}" text-anchor="end">${num(v)}</text>`).join('');
  series.forEach(s => {
    if (!s.v.length) return;
    const n = s.span || s.v.length;
    const p = s.v.map((v, i) => [n > 1 ? 34 + i * 276 / (n - 1) : 172, y(v)]);
    const pts = p.map(q => q.join(',')).join(' ');
    if (p.length > 1) g += `<polygon points="${p[0][0]},112 ${pts} ${p[p.length - 1][0]},112" style="fill:${s.c};opacity:.12"/><polyline class="ch-line" style="stroke:${s.c}" points="${pts}"/>`;
    g += p.map(q => `<circle class="ch-dot" style="stroke:${s.c}" cx="${q[0]}" cy="${q[1]}" r="3"/>`).join('');
    if (s.trend && s.v.length > 2) g += `<polyline class="ch-line ch-trend" style="stroke:${s.c}" points="${s.trend.map((v, i) => `${p[i][0]},${y(v)}`).join(' ')}"/>`;
  });
  return `<svg class="chart" viewBox="0 0 320 132" role="img" aria-label="${t(label)}">${g}<text class="axt" x="34" y="128">${left}</text><text class="axt" x="310" y="128" text-anchor="end">${right}</text></svg>`;
}

const grLegend = items => `<div style="display:flex;gap:16px;flex-wrap:wrap;font-size:13px">${items.map(([c, s]) =>
  `<span><i style="display:inline-block;width:14px;height:4px;background:${c};vertical-align:middle;margin-right:6px"></i>${s}</span>`).join('')}</div>`;

function renderGraphs(data) {
  const box = $('#graphs-card');
  const asc = data.concat(groupsOf(data)).filter(s => !s.manual).sort((a, b) => new Date(a.date) - new Date(b.date));
  const fmt = [10, 20].map((n, i) => ({ n, c: i ? GR_C20 : GR_C10,
    list: asc.filter(s => s.config.totalEnds === n && sessionStats(s).complete) }));
  const loc = window.__LOCALE || 'fr-FR';
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;

  // 1. score moyen : en % du maximum pour comparer 10 et 20 volées ; la légende donne les points
  const score = fmt.map(f => {
    const st = f.list.map(sessionStats);
    const same = st.length && st.every(x => x.max === st[0].max);
    const txt = !st.length ? '–' : same ? `<b>${Math.round(avg(st.map(x => x.total)))}</b>/${st[0].max}` : `<b>${Math.round(avg(st.map(x => x.total / x.max * 100)))}</b> %`;
    const pct = st.map(x => x.total / x.max * 100);
    return { c: f.c, v: pct.slice(-8), trend: rolling(pct).slice(-8), txt: `${f.n} ${t('volées')} : ${txt}` };
  });

  // 2. moyenne par numéro de volée (seulement les volées du nombre de flèches le plus courant)
  const count = {};
  fmt.forEach(f => f.list.forEach(s => { count[s.config.arrowsPerEnd] = (count[s.config.arrowsPerEnd] || 0) + 1; }));
  const ape = +Object.keys(count).sort((a, b) => count[b] - count[a])[0] || 3;
  const ends = fmt.map(f => {
    const list = f.list.filter(s => s.config.arrowsPerEnd === ape);
    const v = list.length ? Array.from({ length: f.n }, (_, i) => avg(list.map(s => sumScore(endsOf(s)[i] || [])))) : [];
    return { c: f.c, v, span: 20, trend: straight(v) };
  });

  const h = s => `<h3 style="margin:10px 0 4px">${t(s)}</h3>`;
  box.innerHTML =
    h('Score moyen (% du maximum)') + grLegend(score.map(s => [s.c, s.txt])) + grSvg(score, t('8 dernières séances'), '', 'Score moyen') +
    h('Moyenne par volée') + grLegend(fmt.map(f => [f.c, `${f.n} ${t('volées')}`])) + grSvg(ends, `${t('volée')} 1`, `${t('volée')} 20`, 'Moyenne par volée');
}
