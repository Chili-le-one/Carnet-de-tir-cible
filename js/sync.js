const SYNC_CFG_KEY = 'carnet_private_sync_v1';
const DEFAULT_SYNC_URL = 'https://script.google.com/macros/s/AKfycbzfdbIu1tOuWO_KL4HG_X_ArUcb_Z5721tU67dICkT4MpfaCVFAGGqXBBzC-6Z4rdEj0g/exec';

export function getSyncConfig() {
  try {
    const raw = localStorage.getItem(SYNC_CFG_KEY);
    const cfg = raw ? JSON.parse(raw) : {};
    return {
      url: (cfg.url || DEFAULT_SYNC_URL).trim(),
      token: (cfg.token || '').trim()
    };
  } catch {
    return { url: DEFAULT_SYNC_URL, token: '' };
  }
}

export function setSyncConfig(url, token) {
  localStorage.setItem(
    SYNC_CFG_KEY,
    JSON.stringify({
      url: (url || DEFAULT_SYNC_URL).trim(),
      token: (token || '').trim()
    })
  );
}

export function clearSyncConfig() {
  localStorage.removeItem(SYNC_CFG_KEY);
}

export function isSyncEnabled() {
  const { url, token } = getSyncConfig();
  return Boolean(url && token);
}

export async function pullRemoteState() {
  const { url, token } = getSyncConfig();
  if (!url || !token) return { ok: false, skipped: true };

  const endpoint = `${url}${url.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
  const res = await fetch(endpoint, { method: 'GET', cache: 'no-store' });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || `HTTP ${res.status}`);
  }
  return json;
}

export async function pushRemoteState(data, id = 'carnet-state') {
  const { url, token } = getSyncConfig();
  if (!url || !token) return { ok: false, skipped: true };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ token, id, data })
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || `HTTP ${res.status}`);
  }
  return json;
}

export function autoAttachSyncUI(mountSelector, hooks = {}) {
  const mount = typeof mountSelector === 'string'
    ? document.querySelector(mountSelector)
    : mountSelector;
  if (!mount) return;

  const { url, token } = getSyncConfig();

  mount.innerHTML = `
    <div class="fields">
      <p class="muted" style="margin:0;font-size:13px">
        Optionnel : synchronisez un instantané local vers votre Google Apps Script privé. Sans jeton, tout reste sur cet appareil.
      </p>
      <label>URL Apps Script
        <input id="sync-url" type="url" autocomplete="off" value="${escapeAttr(url)}">
      </label>
      <label>Jeton privé (token)
        <input id="sync-token" type="password" autocomplete="off" placeholder="Votre jeton secret" value="${escapeAttr(token)}">
      </label>
      <div class="grid2">
        <button class="btn primary" type="button" id="sync-push">Envoyer</button>
        <button class="btn" type="button" id="sync-pull">Récupérer</button>
      </div>
      <div class="row between">
        <button class="btn sm danger" type="button" id="sync-clear">Effacer la config</button>
        <span id="sync-status" class="muted" role="status" style="font-size:13px"></span>
      </div>
    </div>
  `;

  const urlInput = mount.querySelector('#sync-url');
  const tokenInput = mount.querySelector('#sync-token');
  const statusEl = mount.querySelector('#sync-status');

  const setStatus = (msg, isErr = false) => {
    statusEl.textContent = msg;
    statusEl.style.color = isErr ? 'var(--danger, #c62828)' : '';
  };

  const saveCfg = () => {
    setSyncConfig(urlInput.value, tokenInput.value);
  };

  urlInput.addEventListener('change', saveCfg);
  tokenInput.addEventListener('change', saveCfg);

  mount.querySelector('#sync-push').addEventListener('click', async () => {
    saveCfg();
    if (!isSyncEnabled()) {
      setStatus('Renseignez un jeton.', true);
      return;
    }
    try {
      setStatus('Envoi…');
      const payload = typeof hooks.getLocalState === 'function' ? hooks.getLocalState() : {};
      await pushRemoteState(payload);
      setStatus('Synchronisé.');
    } catch (err) {
      setStatus(err && err.message ? err.message : 'Erreur d’envoi.', true);
    }
  });

  mount.querySelector('#sync-pull').addEventListener('click', async () => {
    saveCfg();
    if (!isSyncEnabled()) {
      setStatus('Renseignez un jeton.', true);
      return;
    }
    try {
      setStatus('Récupération…');
      const res = await pullRemoteState();
      const remoteData = res && (res.data ?? res.state ?? null);
      if (remoteData && typeof hooks.applyRemoteState === 'function') {
        hooks.applyRemoteState(remoteData);
        setStatus('Données restaurées.');
      } else {
        setStatus('Aucune donnée distante.');
      }
    } catch (err) {
      setStatus(err && err.message ? err.message : 'Erreur de lecture.', true);
    }
  });

  mount.querySelector('#sync-clear').addEventListener('click', () => {
    clearSyncConfig();
    urlInput.value = DEFAULT_SYNC_URL;
    tokenInput.value = '';
    setStatus('Config effacée.');
  });
}

function escapeAttr(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}
