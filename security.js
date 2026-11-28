// Keep credentials in this page's memory and backups scoped to this application.
(() => {
  const secrets = new Map();
  const isCredential = key => /:(?:claudeKey|geminiKey|openaiKey|shareRoom|gasUrl)$/.test(String(key));
  const owns = key => /^(?:bigdata:|ws[a-z0-9]+:)/.test(key) || ['ws:list','ws:current','navTabOrder','navTabVer','byeol:introSeen'].includes(key);
  const allows = key => owns(key) && !isCredential(key);
  function purge() {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (owns(key) && isCredential(key)) localStorage.removeItem(key);
    }
  }
  try { purge(); } catch {}
  window.WorkSecurity = Object.freeze({
    isCredential, allows,
    read(key, fallback) { return secrets.has(key) ? secrets.get(key) : fallback; },
    write(key, value) { secrets.set(key, value); try { localStorage.removeItem(key); } catch {} },
    snapshot() {
      const out = Object.create(null);
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (allows(key)) out[key] = localStorage.getItem(key);
      }
      return out;
    },
    replace(snapshot) {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (allows(key)) keys.push(key);
      }
      keys.forEach(key => localStorage.removeItem(key));
      for (const [key, value] of Object.entries(snapshot)) {
        if (allows(key)) localStorage.setItem(key, value);
      }
      purge();
    },
  });
  window.addEventListener('pagehide', () => secrets.clear());
})();
