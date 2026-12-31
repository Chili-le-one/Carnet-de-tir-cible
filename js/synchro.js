/* Carnet de Tir Cible — synchronisation privée avec un script Google personnel (voir synchro/Code.gs).
   Aucune adresse ni clé dans le code : elles sont saisies sur chaque appareil et restent dans son stockage.
   Fusion à trois : on compare l'appareil, le Drive et l'état de la dernière synchro. */
'use strict';

const SY_CFG = 'carnet_tir_synchro', SY_BASE = 'carnet_tir_synchro_base';
let syBusy = false, syTaps = 0, syTapTime = 0;

const syCfg = () => store.get(SY_CFG, {});
const syCopy = x => JSON.parse(JSON.stringify(x));
function syStable(v) {
  if (Array.isArray(v)) return '[' + v.map(syStable).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + syStable(v[k])).join(',') + '}';
  return JSON.stringify(v);
}
function syHash(v) {
  const t = syStable(syCopy(v));
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36) + '.' + t.length;
}

/* Tous les éléments synchronisés, sous une clé unique : s: séance, v: volume, c: jour de concours. */
function syItems(sessions, vols, contests) {
  const out = new Map();
  (sessions || []).forEach(s => { if (isValidSession(s)) out.set('s:' + s.id, normalizeSession(syCopy(s))); });
  (vols || []).forEach(v => { if (v && v.id && /^\d{4}-\d{2}-\d{2}$/.test(v.date) && v.arrows > 0) out.set('v:' + v.id, v); });
  (contests || []).forEach(c => { if (c && /^\d{4}-\d{2}-\d{2}$/.test(c.date)) out.set('c:' + c.date, c); });
  return out;
}

/* base = empreintes de la dernière synchro. En cas de double modification, l'appareil gagne ;
   une modification l'emporte sur une suppression. `skip` : séance rouverte, à laisser telle quelle. */
function syMerge(base, local, remote, skip) {
  const res = { local: new Map(), remote: new Map(), base: {}, gone: 0, goneRemote: 0 };
  new Set([...local.keys(), ...remote.keys(), ...Object.keys(base)]).forEach(k => {
    const l = local.get(k), r = remote.get(k), b = base[k];
    if (k === skip) { if (r) res.remote.set(k, r); if (b) res.base[k] = b; return; }
    const hl = l && syHash(l), hr = r && syHash(r);
    let out;
    if (hl === hr) out = l;
    else if (b === undefined) out = l || r;
    else if (hl === b) out = r;
    else if (hr === b) out = l;
    else out = l || r;
    if (out) { res.local.set(k, out); res.remote.set(k, out); res.base[k] = syHash(out); }
    if (l && !out) res.gone++;
    if (r && !out) res.goneRemote++;
  });
  return res;
}
const syList = (map, p) => [...map].filter(([k]) => k.startsWith(p)).map(([, v]) => v);
const syByDate = a => a.sort((x, y) => new Date(y.date) - new Date(x.date));

async function syCall(body) {
  const { url, key } = syCfg();
  let res, json;
  try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ key }, body)), cache: 'no-store' }); }
  catch (e) { throw new Error('Pas de réponse : vérifiez la connexion et l’adresse.'); }
  try { json = await res.json(); }
  catch (e) { throw new Error('Réponse illisible : vérifiez l’adresse et l’accès « Tout le monde » du déploiement.'); }
  if (!json.ok) throw new Error(json.error || 'Refusé par le script.');
  return json;
}

async function syRun() {
  const got = await syCall({ action: 'pull' });
  const data = got.data || {}, saved = store.get(SY_BASE, {});
  const local = syItems(app.sessions, volumes(), store.get(KEYS.contests, []));
  const remote = syItems(data.sessions, data.volumes, data.contests);
  // Appareil vidé, ou autre fichier Drive : on réunit les deux sans rien supprimer.
  const base = saved.id === got.id && (app.sessions.length || volumes().length) ? saved.h || {} : {};
  const unfinished = loadUnfinished();
  const m = syMerge(base, local, remote, unfinished ? 's:' + unfinished.id : '');
  if (m.gone || m.goneRemote > 3) {
    const msg = `Cette synchronisation va supprimer ${m.gone} élément(s) sur cet appareil et ${m.goneRemote} dans le Drive. Continuer ?`;
    if (!(await askConfirm(msg, 'Synchroniser'))) return 'Synchronisation annulée.';
  }
  if (data.sheets && mergeSheets(data.sheets)) { renderSheets(); renderSheetSelect(); }
  await syCall({ action: 'push', rev: got.rev, data: {
    sessions: syByDate(syList(m.remote, 's:')), volumes: syList(m.remote, 'v:'), contests: syList(m.remote, 'c:'), sheets: getSheets() } });
  const changed = [...new Set([...local.keys(), ...m.local.keys()])]
    .filter(k => k !== (unfinished ? 's:' + unfinished.id : '') && (!local.has(k) || !m.local.has(k) || syHash(local.get(k)) !== syHash(m.local.get(k)))).length;
  if (changed) {
    await copySave('avant synchronisation');
    app.sessions = syByDate(syList(m.local, 's:'));
    saveSessions();
    store.set(KEYS.volumes, syList(m.local, 'v:'));
    store.set(KEYS.contests, syList(m.local, 'c:'));
    if (app.session && app.session.finished) setSession(null);
    renderHistory();
  }
  store.set(SY_BASE, { id: got.id, h: m.base });
  store.set(SY_CFG, Object.assign(syCfg(), { last: new Date().toISOString() }));
  return changed ? `Synchronisé : ${changed} élément(s) mis à jour sur cet appareil.` : 'Synchronisé : cet appareil était à jour.';
}

(function syInit() {
  try { localStorage.removeItem('carnet_private_sync_v1'); } catch (e) {}   // ancienne version
  const row = $('#sync-row'), url = $('#sync-url'), key = $('#sync-key'), status = $('#sync-status'), go = $('#sync-go');
  const say = (m, err) => { status.textContent = m; status.style.color = err ? 'var(--danger)' : ''; };
  const show = () => {
    const c = syCfg();
    row.hidden = !c.on;
    url.value = c.url || 'https://script.google.com/macros/s/AKfycbwClpYVI0uCQZkXQuw6bXXOsevOZXtdgNHAx0YwBw5Spnjd5kTRzvG8y-m-QfELxlzs/exec'; key.value = c.key || '';
    if (c.last) say('Dernière synchronisation : ' + fmtDate(c.last, true) + '.');
  };
  show();
  // Menu caché : toucher cinq fois le numéro de version (Réglages > Application).
  $('#app-version').parentElement.addEventListener('click', () => {
    const now = Date.now();
    syTaps = now - syTapTime < 1500 ? syTaps + 1 : 1;
    syTapTime = now;
    if (syTaps === 5) { store.set(SY_CFG, Object.assign(syCfg(), { on: true })); show(); toast('Synchronisation affichée dans les Réglages.'); }
  });
  go.addEventListener('click', async () => {
    if (syBusy) return;
    const u = url.value.trim(), k = key.value.trim();
    if (!u.startsWith('https://script.google.com/') || k.length < 16) return say('Indiquez l’adresse du script et la clé (16 caractères au moins).', true);
    store.set(SY_CFG, Object.assign(syCfg(), { on: true, url: u, key: k }));
    syBusy = go.disabled = true;
    say('Synchronisation…');
    try { say(await syRun()); } catch (e) { say(e.message, true); }
    syBusy = go.disabled = false;
  });
  $('#sync-off').addEventListener('click', () => {
    store.del(SY_CFG); store.del(SY_BASE); show(); say('');
    setOpen('');
    toast('Synchronisation désactivée sur cet appareil.');
  });
})();
