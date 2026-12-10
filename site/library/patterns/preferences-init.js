/* Independent first-paint preference projection. It only reads storage and writes root presentation state. */
(() => {
  const root = document.documentElement;
  const prefix = root.dataset.iseoPreferencePrefix || 'iseo.site';
  const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
  const boundedMilliseconds = (value, fallback) => { const text = String(value); return /^\d{1,4}$/.test(text) && Number(text) <= 1000 ? Number(text) : fallback; };
  const appearance = read(`${prefix}.appearance.v1`, 'system');
  const mode = ['light', 'dark', 'system'].includes(appearance) ? appearance : 'system';
  const duration = boundedMilliseconds(read(`${prefix}.duration.v1`, 180), 180);
  const themeDuration = boundedMilliseconds(read(`${prefix}.theme-duration.v1`, 240), 240);
  const storedEffect = read(`${prefix}.theme-effect.v1`, 'color');
  const effect = ['fade', 'color', 'instant'].includes(storedEffect) ? storedEffect : 'color';
  root.dataset.siteAppearance = mode;
  root.dataset.theme = mode === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
  root.dataset.siteDuration = String(duration);
  root.dataset.siteThemeDuration = String(themeDuration);
  root.dataset.siteThemeEffect = effect;
  root.style.setProperty('--site-preference-duration', `${duration}ms`);
  root.style.setProperty('--site-theme-duration', `${themeDuration}ms`);
})();
