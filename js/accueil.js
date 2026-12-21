/* Carnet de Tir Cible — écran d'accueil (aucune séance en cours) : prénom, flèches de la semaine, prochaine médaille. */
'use strict';

function renderHome() {
  const name = (store.get(KEYS.profile, {}).name || '').trim().split(' ')[0];
  $('#home-hello').textContent = name ? `Bonjour ${name}` : 'Bonjour';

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
    <div class="home-gauge"><i style="width:${Math.min(100, next.val / next.goal * 100)}%"></i></div><span>${next.dec ? next.val.toFixed(1) : next.val} sur ${next.goal}</span>`;
}
