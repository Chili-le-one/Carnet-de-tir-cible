import {
  getSyncConfig,
  setSyncConfig,
  clearSyncConfig,
  isSyncEnabled,
  pullRemoteState,
  pushRemoteState
} from './sync.js';

export function mountPrivateSyncPanel(container, { getLocalState, applyRemoteState }) {
  if (!container) return;
  const cfg = getSyncConfig();

  container.innerHTML = `
    <section class="private-sync-panel">
      <h3>Synchronisation privée (optionnelle)</h3>
      <p>Sans clé enregistrée, l'application reste 100 % locale sur cet appareil.</p>
      <label>
        URL Apps Script
        <input type="url" id="sync-url-input" value="${cfg.url.replace(/"/g, '&quot;')}" />
      </label>
      <label>
        Clé secrète
        <input type="password" id="sync-token-input" value="${cfg.token.replace(/"/g, '&quot;')}" autocomplete="off" />
      </label>
      <div class="sync-actions">
        <button type="button" id="sync-save-btn">Enregistrer</button>
        <button type="button" id="sync-pull-btn">Récupérer (Sheets → App)</button>
        <button type="button" id="sync-push-btn">Envoyer (App → Sheets)</button>
        <button type="button" id="sync-clear-btn">Désactiver / Effacer</button>
      </div>
      <p id="sync-status-msg" aria-live="polite"></p>
    </section>
  `;

  const urlInput = container.querySelector('#sync-url-input');
  const tokenInput = container.querySelector('#sync-token-input');
  const statusEl = container.querySelector('#sync-status-msg');

  const setStatus = (msg, isError = false) => {
    statusEl.textContent = msg;
    statusEl.style.color = isError ? '#b91c1c' : '#15803d';
  };

  container.querySelector('#sync-save-btn').addEventListener('click', () => {
    setSyncConfig(urlInput.value, tokenInput.value);
    setStatus(isSyncEnabled() ? 'Configuration enregistrée sur cet appareil.' : 'Clé manquante : mode local conservé.');
  });

  container.querySelector('#sync-clear-btn').addEventListener('click', () => {
    clearSyncConfig();
    tokenInput.value = '';
    setStatus('Synchronisation désactivée (mode 100 % local).');
  });

  container.querySelector('#sync-pull-btn').addEventListener('click', async () => {
    setSyncConfig(urlInput.value, tokenInput.value);
    try {
      const res = await pullRemoteState();
      if (res.skipped) {
        setStatus('Renseigne la clé secrète pour synchroniser.', true);
        return;
      }
      if (res.data && typeof applyRemoteState === 'function') {
        applyRemoteState(res.data, res.updatedAt);
      }
      setStatus(`Récupéré (${res.updatedAt || 'aucune donnée'}).`);
    } catch (err) {
      setStatus(`Erreur : ${err.message}`, true);
    }
  });

  container.querySelector('#sync-push-btn').addEventListener('click', async () => {
    setSyncConfig(urlInput.value, tokenInput.value);
    try {
      const state = typeof getLocalState === 'function' ? getLocalState() : {};
      const res = await pushRemoteState(state);
      if (res.skipped) {
        setStatus('Renseigne la clé secrète pour synchroniser.', true);
        return;
      }
      setStatus(`Envoyé (${res.updatedAt || 'ok'}).`);
    } catch (err) {
      setStatus(`Erreur : ${err.message}`, true);
    }
  });
}
