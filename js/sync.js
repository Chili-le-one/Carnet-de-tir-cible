const SYNC_CFG_KEY = 'carnet_private_sync_v1';
const DEFAULT_SYNC_URL = 'https://script.google.com/macros/s/AKfycbyedc0XhW4Fi2KE-fEFC3HR2aP4vzOFfMswctrPLKWg7NKorrt3bFtlk_Qap1Bt4yfuGA/exec';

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
