/* Carnet de Tir Cible — écran d'accueil (aucune séance en cours) : prénom, flèches de la semaine, prochaine médaille. */
'use strict';

function renderHome() {
  const head = $('#home-profile');
  head.onclick = () => { $('[data-action="tab"][data-tab="data"]').click(); setOpen('profil'); };
  head.onkeydown = e => { if (e.key === 'Enter') head.click(); };
  const name = (store.get(KEYS.profile, {}).name || '').trim().split(' ')[0];
  $('#home-hello').textContent = name ? `Bonjour ${name}` : 'Bonjour';

  renderContest();
  renderYear();

  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    const key = dayKey(d);
    const shot = app.sessions.filter(s => dayKey(new Date(s.date)) === key)
      .reduce((n, s) => n + sessionStats(s).count, 0);
    return volumes().filter(v => v.date === key).reduce((n, v) => n + (+v.arrows || 0), shot);
  });
  const top = Math.max(1, ...days);
  $('#home-week').innerHTML = `<b>Cette semaine : ${days.reduce((a, b) => a + b, 0)} flèches</b><div class="home-bars">${days.map((n, i) =>
    `<div><i class="${n ? 'on' : ''}" style="height:${n ? Math.max(8, Math.round(n / top * 48)) : 4}px"></i><span>${'LMMJVSD'[i]}</span></div>`).join('')}</div>`;

  const next = medalList(medalMetrics()).filter(x => x.fam !== 'defis' && !medalDone(x))
    .sort((a, b) => b.val / b.goal - a.val / a.goal)[0];
  $('#home-medal').hidden = !next;
  if (next) $('#home-medal').innerHTML = `<b>Prochaine médaille : ${esc(next.name)}</b><span>${esc(next.desc)}</span>
    <div class="home-gauge"><i style="width:${Math.min(100, next.val / next.goal * 100)}%"></i></div><span>${medalNum(next, next.val)} sur ${medalNum(next, next.goal)}</span>`;
}

/* Compte à rebours du prochain concours inscrit au calendrier. */
function renderContest() {
  const today = dayKey(new Date());
  const c = store.get(KEYS.contests, []).filter(x => x.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const box = $('#home-contest');
  box.hidden = !c;
  if (!c) return;
  const days = Math.round((new Date(c.date + 'T12:00') - new Date(today + 'T12:00')) / 864e5);
  const date = new Date(c.date + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  box.innerHTML = `<b>${days === 0 ? 'Concours aujourd’hui !' : days === 1 ? 'Concours demain' : `Concours dans ${days} jours`}</b><span>${esc([c.type, c.name, c.place].filter(Boolean).map(x => x + ' · ').join(''))}${date}</span>`;
}

/* Bilan de l'année : proposé du 15 décembre au 31 janvier. Séances sur cible et volumes sans score. */
function yearData(year) {
  const inYear = d => String(d).startsWith(year + '-');
  const list = app.sessions.map(s => ({ s, key: dayKey(new Date(s.date)), st: sessionStats(s) }))
    .filter(x => inYear(x.key)).sort((a, b) => new Date(a.s.date) - new Date(b.s.date));
  const vols = volumes().filter(v => inYear(v.date));
  const months = Array(12).fill(0), days = new Set();
  [...list.map(x => [x.key, x.st.count]), ...vols.map(v => [v.date, +v.arrows || 0])]
    .forEach(([d, n]) => { if (n) { months[+d.slice(5, 7) - 1] += n; days.add(d); } });
  const total = months.reduce((a, b) => a + b, 0);
  if (!total) return null;
  const formats = {};
  list.filter(x => x.st.complete).forEach(x => {
    const c = x.s.config, k = `${c.distance} · ${targetLabel(String(c.targetType))} · ${c.totalEnds} × ${c.arrowsPerEnd}`;
    (formats[k] = formats[k] || []).push(x.st);
  });
  const top = Object.entries(formats).sort((a, b) => b[1].length - a[1].length).slice(0, 3);
  const best = months.indexOf(Math.max(...months));
  const rows = [
    ['Flèches tirées', total], ['Jours de tir', days.size], ['Séances sur cible', list.length],
    ['Concours', store.get(KEYS.contests, []).filter(c => inYear(c.date) && c.date <= dayKey(new Date())).length],
    ['Meilleur mois', `${new Date(year, best, 1).toLocaleDateString('fr-FR', { month: 'long' })} (${months[best]})`],
    ...top.map(([k, a]) => [`Record ${k}`, `${Math.max(...a.map(s => s.total))}/${a[0].max}`])
  ];
  // progression : 5 premières contre 5 dernières séances du format le plus tiré
  if (top.length && top[0][1].length >= 10) {
    const m = a => a.reduce((n, s) => n + s.avg, 0) / a.length, d = m(top[0][1].slice(-5)) - m(top[0][1].slice(0, 5));
    rows.push(['Progression par flèche', (d >= 0 ? '+' : '') + d.toFixed(2).replace('.', ',')]);
  }
  return { rows, months };
}

function renderYear() {
  const now = new Date(), m = now.getMonth();
  const year = m === 11 ? now.getFullYear() : now.getFullYear() - 1;
  const data = (m === 11 && now.getDate() >= 15) || m === 0 ? yearData(year) : null;
  const box = $('#home-year');
  box.hidden = !data;
  if (!data) return;
  box.innerHTML = `<b>Ton bilan ${year} est prêt</b><span>Toucher pour l’ouvrir</span>`;
  box.onclick = () => openYear(year, data);
}

function openYear(year, data) {
  const dlg = document.createElement('dialog');
  const top = Math.max(...data.months);
  dlg.className = 'actsheet';
  dlg.innerHTML = `<div class="year"><h2>Bilan ${year}</h2>${data.rows.map(([k, v]) => `<p><span>${esc(k)}</span><b>${esc(String(v))}</b></p>`).join('')}
    <div class="home-bars">${data.months.map((n, i) => `<div><i class="${n ? 'on' : ''}" style="height:${n ? Math.max(6, n / top * 48) : 4}px"></i><span>${'JFMAMJJASOND'[i]}</span></div>`).join('')}</div>
    <button class="btn" data-y="share">Partager l’image</button><button class="btn" data-y="close">Fermer</button></div>`;
  dlg.onclick = e => {
    const a = e.target.dataset.y;
    if (a === 'share') shareYear(year, data);
    if (a === 'close' || e.target === dlg) dlg.close();
  };
  dlg.onclose = () => dlg.remove();
  document.body.appendChild(dlg);
  dlg.showModal();
}

function shareYear(year, data) {
  const cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 280 + data.rows.length * 100;
  const g = cv.getContext('2d');
  g.fillStyle = '#141d30'; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#f5c518'; g.font = 'bold 72px sans-serif'; g.fillText(`Mon année ${year} à l’arc`, 60, 130);
  data.rows.forEach(([k, v], i) => {
    g.fillStyle = '#b9c2d6'; g.font = '32px sans-serif'; g.fillText(k, 60, 230 + i * 100);
    g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.fillText(String(v), 60, 278 + i * 100);
  });
  cv.toBlob(async blob => {
    const file = new File([blob], `bilan-${year}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); } catch (e) { /* partage annulé */ }
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}
