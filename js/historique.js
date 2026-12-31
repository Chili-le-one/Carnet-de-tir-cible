/* Carnet de Tir Cible — onglet Historique : liste des séances et calendrier d'assiduité.
   Script classique : partage ses variables avec les autres fichiers de js/ (voir l'ordre dans index.html). */
'use strict';

/* ---------- Historique ---------- */
function metaLine(s) {
  const n = s.notes || {};
  const bits = [[s.bow, s.bowType].filter(Boolean).join(' · '), s.noSight ? 'sans viseur' : '', n.weather, n.real ? `réel ${n.real}` : '', n.feel ? `forme ${n.feel}/5` : '']
    .filter(Boolean).map(esc).join(' · ');
  const text = n.text ? `<div style="font-size:13px;margin-top:4px;font-style:italic">${esc(n.text.length > 90 ? n.text.slice(0, 90) + '…' : n.text)}</div>` : '';
  return (bits ? `<div class="muted" style="font-size:13px;margin-top:4px">${bits}</div>` : '') + text;
}
function renderHistory() {
  renderCalendar();
  const contestDays = new Set(store.get(KEYS.contests, []).map(c => c.date));
  const list = $('#history-list');
  if (!app.sessions.length) {
    list.innerHTML = `<div class="card empty"><h2>Historique vide</h2><p>Les séances terminées apparaissent ici.</p></div>`;
    return;
  }
  const bestByFormat = {};
  const fmtKey = s => [s.config.distance, s.config.targetType, s.config.arrowsPerEnd * s.config.totalEnds].join('|');
  app.sessions.forEach(s => {
    const k = fmtKey(s), st = sessionStats(s);
    if (!(k in bestByFormat) || st.total > bestByFormat[k]) bestByFormat[k] = st.total;
  });
  const counts = {};
  app.sessions.forEach(s => { const k = fmtKey(s); counts[k] = (counts[k] || 0) + 1; });

  list.innerHTML = app.sessions.map(s => {
    const st = sessionStats(s), k = fmtKey(s);
    const isBest = counts[k] > 1 && st.total === bestByFormat[k] && st.complete;
    const cname = s.contest && s.contest.name ? `<div class="row" style="margin-bottom:6px"><span class="chip">${esc(s.contest.name)}</span></div>` : '';
    return `<div class="card hitem flat" data-id="${esc(s.id)}" data-action="hist-sheet" role="button" aria-label="Actions de la séance">
      <div class="h-sum">
        <div class="h-main">
          <div class="h-line"><span class="h-score">${st.total} <small>${st.complete ? `/ ${st.max}` : `pts · ${st.count}/${st.planned} flèches`}</small></span><span class="muted h-date">${fmtDate(s.date, true)}</span><span class="h-more" aria-hidden="true">⋯</span></div>
          <div class="row h-chips"><span class="chip">${esc(s.config.distance)}</span><span class="chip">${esc(targetLabel(s.config.targetType))}</span>${isBest ? '<span class="chip gold">Meilleure</span>' : ''}${contestDays.has(dayKey(new Date(s.date))) ? '<span class="chip gold">★ Concours</span>' : ''}</div>
        </div>
      </div>
      <div class="h-body">
        ${cname}${partnerOf(s) ? `<div class="row" style="margin-bottom:6px"><span class="chip">20 volées groupées : ${st.total + sessionStats(partnerOf(s)).total} pts</span></div>` : ''}<div class="muted" style="font-size:13px">Moy. ${st.count ? st.avg.toFixed(1) : '–'} · 10 et X : ${st.tens}</div>${metaLine(s)}
      </div>
    </div>`;
  }).join('');
}
/* Fenêtre du bas : les actions d'une séance (toucher la carte). */
function sheetOpen(title, items) {
  $('#act-title').textContent = title;
  $('#act-list').innerHTML = items.map(it =>
    `<button class="btn act-btn${it.danger ? ' danger' : ''}" data-action="${it.action}" data-id="${esc(it.id)}">${it.icon ? icon(it.icon) : ''}<span>${esc(it.label)}</span></button>`).join('');
  $('#act-list').onclick = () => $('#dlg-act').close();   // la fenêtre se ferme, puis l'action du bouton s'exécute
  $('#dlg-act').showModal();
}
const partnerOf = s => app.sessions.find(x => x.id === s.group && x.group === s.id);
const canGroup = s => !s.manual && s.config.totalEnds === 10 && sessionStats(s).complete && !partnerOf(s);
const groupKey = s => [dayKey(new Date(s.date)), s.config.distance, s.config.targetType, s.config.arrowsPerEnd, s.bow, !!s.noSight].join('|');
const hhmm = s => new Date(s.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
function setGroup(value) {
  const [a, b] = value.split('|').map(id => app.sessions.find(x => x.id === id));
  if (!a) return;
  if (b) { a.group = b.id; b.group = a.id; }
  else { const p = partnerOf(a); if (p) delete p.group; delete a.group; }
  saveSessions();
  renderHistory();
  toast(b ? 'Séries groupées : 20 volées.' : 'Séries dégroupées.');
}
function histSheet(id) {
  const s = app.sessions.find(x => x.id === id);
  if (!s) return;
  const st = sessionStats(s);
  sheetOpen(`${fmtDate(s.date, true)} · ${st.total} pts`, [
    s.manual ? { label: 'Modifier', action: 'contest-edit', id } : { label: 'Consulter', action: 'open-session', id },
    ...(partnerOf(s) ? [{ label: 'Dégrouper les 2 séries', action: 'set-group', id }]
      : canGroup(s) ? app.sessions.filter(x => x.id !== id && canGroup(x) && groupKey(x) === groupKey(s))
        .map(x => ({ label: `Grouper avec la série de ${hhmm(x)} (${sessionStats(x).total} pts)`, action: 'set-group', id: `${id}|${x.id}` })) : []),
    { label: 'Supprimer la séance', action: 'delete-session', id, danger: true, icon: 'trash' }
  ]);
}
function openSession(id) {
  const found = app.sessions.find(s => s.id === id);
  if (!found) return;
  const copy = JSON.parse(JSON.stringify(found));
  copy.finished = true;
  setSession(copy);
  switchTab('shoot');
}
async function deleteSession(id) {
  const s = app.sessions.find(x => x.id === id);
  if (!s) return;
  if (!(await askConfirm(`Supprimer définitivement la séance du ${fmtDate(s.date, true)} ?`, 'Supprimer'))) return;
  copySave('avant suppression');
  app.sessions = app.sessions.filter(x => x.id !== id);
  saveSessions();
  if (app.session && app.session.id === id && app.session.finished) setSession(null);
  renderHistory();
  toast('Séance supprimée.');
}

/* ---------- Calendrier d'assiduité et jours de concours ---------- */
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function calMove(delta) {
  const d = new Date(app.cal.y, app.cal.m + delta, 1);
  app.cal.y = d.getFullYear(); app.cal.m = d.getMonth();
  renderCalendar();
}
const CONTEST_TYPES = ['Salle', 'TAE', 'Nature', '3D', 'Campagne', 'Beursault'];
const contestText = (v, n) => String(v || '').trim().slice(0, n || 60);
/* Un concours par jour : on l'ajoute, ou on met à jour celui qui existe. */
function contestAdd(day) {
  const list = store.get(KEYS.contests, []);
  let c = list.find(x => x.date === day);
  const isNew = !c;
  if (isNew) list.push(c = { id: 'c' + Date.now(), date: day });
  c.name = contestText($('#cal-name').value);
  c.type = contestText($('#cal-type').value, 20);
  c.place = contestText($('#cal-place').value);
  store.set(KEYS.contests, list);
  toast(isNew ? 'Concours ajouté.' : 'Concours modifié.');
  renderHistory();
}
/* Import ou restauration : ajoute les jours manquants et complète les champs vides, sans rien écraser. */
function mergeContests(list) {
  const cur = store.get(KEYS.contests, []);
  let n = 0;
  list.forEach((c, i) => {
    if (!c || !/^\d{4}-\d{2}-\d{2}$/.test(c.date)) return;
    const inc = { name: contestText(c.name), type: contestText(c.type, 20), place: contestText(c.place) };
    const old = cur.find(x => x.date === c.date);
    if (!old) { cur.push(Object.assign({ id: String(c.id || 'c' + Date.now() + i), date: c.date }, inc)); n++; return; }
    let changed = false;
    Object.keys(inc).forEach(k => { if (!old[k] && inc[k]) { old[k] = inc[k]; changed = true; } });
    if (changed) n++;
  });
  if (n) store.set(KEYS.contests, cur);
  return n;
}
/* Volumes : flèches tirées un jour donné, sans score (ne comptent ni dans les moyennes ni dans les records). */
const volumes = () => {
  const old = store.get('tir-volumes', null);   // clé de la v30 : on la reprend une fois
  if (old) { store.set(KEYS.volumes, store.get(KEYS.volumes, []).concat(old)); store.del('tir-volumes'); }
  return store.get(KEYS.volumes, []);
};
function mergeVolumes(list) {
  const cur = volumes(), ids = new Set(cur.map(v => v.id));
  const ok = list.filter(v => v && v.id && !ids.has(v.id) && /^\d{4}-\d{2}-\d{2}$/.test(v.date) && v.arrows > 0 && v.arrows <= 5000)
    .map(v => ({ id: String(v.id), date: v.date, arrows: Math.round(v.arrows), note: String(v.note || '').slice(0, 60) }));
  if (ok.length) store.set(KEYS.volumes, cur.concat(ok));
  return ok.length;
}
function volAdd(day) {
  const input = $('#vol-n'), note = $('#vol-note'), n = Math.round(+(input && input.value));
  if (!(n > 0 && n <= 5000)) { toast('Indiquez un nombre de flèches (1 à 5000).'); return; }
  const list = volumes();
  list.push({ id: 'v' + Date.now(), date: day, arrows: n, note: note ? note.value.trim().slice(0, 60) : '' });
  store.set(KEYS.volumes, list);
  toast(`${n} flèches ajoutées.`);
  renderHistory();
}
function volDel(id) {
  store.set(KEYS.volumes, volumes().filter(v => v.id !== id));
  toast('Volume retiré.');
  renderHistory();
}
function contestDel(day) {
  store.set(KEYS.contests, store.get(KEYS.contests, []).filter(c => c.date !== day));
  toast('Concours retiré.');
  renderHistory();
}
function contestForm(day, c) {
  const v = c || {};
  const opts = ['', ...CONTEST_TYPES].map(t => `<option value="${t}"${t === (v.type || '') ? ' selected' : ''}>${t || 'Non précisé'}</option>`).join('');
  return `<div class="fields" style="margin-top:12px"><h3>${c ? '★ Concours de ce jour' : 'Concours ce jour-là'}</h3>
    <label>Type de concours<select id="cal-type">${opts}</select></label>
    <label>Nom (facultatif)<input id="cal-name" maxlength="60" autocomplete="off" value="${esc(v.name || '')}"></label>
    <label>Endroit (facultatif)<input id="cal-place" maxlength="60" autocomplete="off" value="${esc(v.place || '')}"></label>
    <button class="btn" data-action="cal-contest-add" data-d="${day}">${c ? 'Enregistrer les changements' : '★ Ajouter ce concours'}</button>
    ${c ? `<button class="btn sm danger" data-action="cal-contest-del" data-d="${day}">Retirer ce concours</button>` : ''}</div>`;
}
function renderCalendar() {
  const card = $('#cal-card'), now = new Date(), todayKey = dayKey(now), loc = window.__LOCALE || 'fr-FR';
  if (!app.cal) app.cal = { y: now.getFullYear(), m: now.getMonth(), sel: todayKey };
  const { y, m } = app.cal;
  const arrows = {}, byDay = {};
  app.sessions.forEach(s => {
    const k = dayKey(new Date(s.date));
    arrows[k] = (arrows[k] || 0) + sessionStats(s).count;
    (byDay[k] = byDay[k] || []).push(s);
  });
  const vols = {};
  volumes().forEach(v => { arrows[v.date] = (arrows[v.date] || 0) + v.arrows; (vols[v.date] = vols[v.date] || []).push(v); });
  const contests = store.get(KEYS.contests, []), cmap = {};
  contests.forEach(c => { cmap[c.date] = c; });

  const first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const wd = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(loc, { weekday: 'narrow' }));
  let cells = '<span></span>'.repeat(lead), monthDays = 0, monthArrows = 0;
  for (let d = 1; d <= days; d++) {
    const k = dayKey(new Date(y, m, d)), n = arrows[k] || 0, c = cmap[k];
    if (n) { monthDays++; monthArrows += n; }
    const label = new Date(y, m, d).toLocaleDateString(loc, { day: 'numeric', month: 'long' }) + (n ? ` — ${n} flèches` : '') + (c ? ' — ★' : '');
    cells += `<button class="cal-d d${n === 0 ? 0 : n < 30 ? 1 : n < 60 ? 2 : 3}${k === todayKey ? ' today' : ''}${k === app.cal.sel ? ' sel' : ''}" data-action="cal-day" data-d="${k}" aria-label="${label}">${d}${c ? '<i>★</i>' : ''}</button>`;
  }

  const up = contests.filter(c => c.date >= todayKey).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const upHtml = up.length ? `<div class="cal-up"><h3>Prochains concours</h3>${up.map(c => {
    const n = Math.round((new Date(c.date + 'T00:00:00') - new Date(todayKey + 'T00:00:00')) / 864e5);
    const when = n === 0 ? "aujourd'hui" : n === 1 ? 'demain' : `dans ${n} jours`;
    return `<div class="rec"><div><b>★ ${esc(c.name || 'Concours')}</b> <span class="muted">· ${new Date(c.date + 'T12:00:00').toLocaleDateString(loc, { day: 'numeric', month: 'short' })}${[c.type, c.place].filter(Boolean).map(x => ' · ' + esc(x)).join('')}</span></div><span class="chip">${when}</span></div>`;
  }).join('')}</div>` : '';

  const sel = app.cal.sel, ds = byDay[sel] || [], contest = cmap[sel];
  const selLabel = new Date(sel + 'T12:00:00').toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
  const volHtml = (vols[sel] || []).map(v => `<div class="rec"><div><b>${v.arrows} flèches</b> <span class="muted">· volume${v.note ? ' · ' + esc(v.note) : ''}</span></div><button class="btn sm danger" data-action="vol-del" data-id="${esc(v.id)}">Retirer</button></div>`).join('') +
    `<div class="fields" style="margin-top:8px"><label>Flèches tirées ce jour (sans score)<input id="vol-n" type="number" inputmode="numeric" min="1" max="5000" placeholder="ex. 120"></label><label>Note (facultatif)<input id="vol-note" maxlength="60" autocomplete="off"></label><button class="btn" data-action="vol-add" data-d="${sel}">+ Ajouter ce volume</button></div>`;
  const selHtml = `<div class="cal-sel"><h3 style="text-transform:capitalize;margin-bottom:6px">${selLabel}</h3>` +
    (ds.length ? ds.map(s => { const st = sessionStats(s); return `<div class="rec"><div><b>${st.total} pts</b> <span class="muted">· ${esc(s.config.distance)} · ${st.count} flèches</span></div><button class="btn sm" data-action="open-session" data-id="${esc(s.id)}">Consulter</button></div>`; }).join('')
      : (vols[sel] ? '' : '<p class="muted" style="margin:6px 0">Aucune séance ce jour.</p>')) + volHtml +
    contestForm(sel, contest) +
    '</div>';

  card.innerHTML = `<div class="cal-head">
      <button class="btn sm icon-only" data-action="cal-prev" aria-label="Mois précédent">‹</button>
      <h3 class="cal-title">${first.toLocaleDateString(loc, { month: 'long', year: 'numeric' })}</h3>
      <button class="btn sm icon-only" data-action="cal-next" aria-label="Mois suivant">›</button>
    </div>
    <div class="cal-grid">${wd.map(w => `<span class="cal-wd">${w}</span>`).join('')}${cells}</div>
    <p class="muted" style="margin:8px 0 0;font-size:13px">${monthDays} jours de tir ce mois · ${monthArrows} flèches · ★ jour de concours</p>
    ${upHtml}${selHtml}`;
}

/* Bascule Liste / Calendrier */
let histViewCur = 'list';
function histView(v) {
  if (v) histViewCur = v;
  $$('#hist-seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === histViewCur)));
  $('#cal-details').hidden = histViewCur !== 'cal';
  $('#history-list').hidden = histViewCur !== 'list';
}
