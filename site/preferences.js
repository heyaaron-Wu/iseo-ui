(()=>{
const { mountPreferences } = (() => {
/* Independently authored site preference controller.
 * The host owns the palette and markup; this module only projects the documented
 * preference protocol and keeps its listeners scoped to the supplied document.
 */
const mounted = new WeakSet();
const modes = new Set(['light', 'dark', 'system']);
const effects = new Set(['fade', 'color', 'instant']);

function mountPreferences(document, options = {}) {
  const win = document?.defaultView;
  const root = document?.documentElement;
  const prefix = options.prefix ?? 'iseo.site';
  if (!win || !root || mounted.has(document) || typeof prefix !== 'string' || !prefix) throw new TypeError('Invalid preferences mount');
  mounted.add(document);
  const controller = new win.AbortController();
  const media = win.matchMedia('(prefers-color-scheme: dark)');
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  const forced = win.matchMedia('(forced-colors: active)');
  const key = name => `${prefix}.${name}.v1`;
  const read = (name, fallback) => { try { return win.localStorage.getItem(key(name)) ?? fallback; } catch { return fallback; } };
  const write = (name, value) => { try { win.localStorage.setItem(key(name), String(value)); } catch {} };
  const bounded = (value, fallback) => /^\d{1,4}$/.test(String(value ?? '')) && Number(value) <= 1000 ? Number(value) : fallback;
  const systemTheme = () => media.matches ? 'dark' : 'light';
  let disposed = false;
  let transition = null;
  let transitionTimer = 0;
  const applyDurations = (indicator, theme) => {
    const i = bounded(indicator, 180), t = bounded(theme, 240);
    root.dataset.siteDuration = String(i);
    root.dataset.siteThemeDuration = String(t);
    root.style.setProperty('--site-preference-duration', `${i}ms`);
    root.style.setProperty('--site-theme-duration', `${t}ms`);
    const a = document.getElementById('site-duration');
    const b = document.getElementById('site-theme-duration');
    if (a) a.value = String(i);
    if (b) b.value = String(t);
    document.getElementById('site-duration-value')?.replaceChildren(`${i} ms`);
    document.getElementById('site-theme-duration-value')?.replaceChildren(`${t} ms`);
  };
  const cancel = () => {
    transitionTimer && win.clearTimeout(transitionTimer);
    transitionTimer = 0;
    try { transition?.skipTransition?.(); } catch {}
    transition = null;
    delete root.dataset.siteThemeChanging;
  };
  const themeFor = mode => mode === 'system' ? systemTheme() : mode;
  const setModeInternal = (value, persist, animate) => {
    const mode = modes.has(value) ? value : 'system';
    const next = themeFor(mode);
    const old = root.dataset.theme;
    root.dataset.siteAppearance = mode;
    document.querySelectorAll('input[name="site-appearance"]').forEach(input => { input.checked = input.value === mode; });
    if (persist) write('appearance', mode);
    cancel();
    const shouldAnimate = animate && old && old !== next && !reduced.matches && !forced.matches && !document.hidden && root.dataset.siteThemeEffect !== 'instant' && Number(root.dataset.siteThemeDuration) > 0;
    const commit = () => { root.dataset.theme = next; };
    if (!shouldAnimate) { commit(); return; }
    if (root.dataset.siteThemeEffect === 'fade' && typeof document.startViewTransition === 'function') {
      try { transition = document.startViewTransition(commit); transition.finished.finally(() => { transition = null; }); return; } catch {}
    }
    root.dataset.siteThemeChanging = '';
    commit();
    transitionTimer = win.setTimeout(() => { delete root.dataset.siteThemeChanging; transitionTimer = 0; }, Number(root.dataset.siteThemeDuration) + 80);
  };
  const restore = () => {
    if (disposed) return;
    applyDurations(read('duration', 180), read('theme-duration', 240));
    const effect = effects.has(read('theme-effect', 'color')) ? read('theme-effect', 'color') : 'color';
    root.dataset.siteThemeEffect = effect;
    const select = document.getElementById('site-theme-effect');
    if (select) select.value = effect;
    setModeInternal(read('appearance', 'system'), false, false);
  };
  const on = (target, event, handler) => target?.addEventListener(event, handler, { signal: controller.signal });
  on(document, 'change', event => {
    const target = event.target;
    if (target?.matches?.('input[name="site-appearance"]') && target.checked) setModeInternal(target.value, true, true);
    else if (target?.id === 'site-theme-effect') { const value = effects.has(target.value) ? target.value : 'color'; root.dataset.siteThemeEffect = value; write('theme-effect', value); if (value === 'instant') setModeInternal(root.dataset.siteAppearance, false, false); }
    else if (target?.id === 'site-duration') { applyDurations(target.value, root.dataset.siteThemeDuration); write('duration', bounded(target.value, 180)); }
    else if (target?.id === 'site-theme-duration') { applyDurations(root.dataset.siteDuration, target.value); write('theme-duration', bounded(target.value, 240)); }
  });
  on(document, 'input', event => { const target = event.target; if (target?.id === 'site-duration') applyDurations(target.value, root.dataset.siteThemeDuration); if (target?.id === 'site-theme-duration') applyDurations(root.dataset.siteDuration, target.value); });
  on(document.getElementById('site-reset'), 'click', () => { applyDurations(180, 240); write('duration', 180); write('theme-duration', 240); root.dataset.siteThemeEffect = 'color'; write('theme-effect', 'color'); setModeInternal('system', true, true); });
  const mediaChange = () => { if (root.dataset.siteAppearance === 'system') setModeInternal('system', false, true); };
  media.addEventListener?.('change', mediaChange); reduced.addEventListener?.('change', mediaChange); forced.addEventListener?.('change', mediaChange);
  on(win, 'storage', restore); on(win, 'pageshow', event => { if (event.persisted) restore(); }); on(document, 'visibilitychange', () => { if (document.hidden) cancel(); });
  restore();
  return {
    setMode(mode) { if (!disposed) setModeInternal(mode, true, true); },
    restore,
    dispose() { if (disposed) return; disposed = true; cancel(); controller.abort(); media.removeEventListener?.('change', mediaChange); reduced.removeEventListener?.('change', mediaChange); forced.removeEventListener?.('change', mediaChange); mounted.delete(document); }
  };
}

return { mountPreferences };
})();
mountPreferences(document,{prefix:document.documentElement.dataset.iseoPreferencePrefix||'iseo.site'});
// Only preserve anchors known to exist in both localized pages.
for(const link of document.querySelectorAll('.language-pill a:not([aria-current])')){const base=link.getAttribute('href');const anchors=new Set((link.dataset.sharedAnchors||'').split(' ').filter(Boolean));function sync(){let fragment='';try{const id=decodeURIComponent(location.hash.slice(1));if(anchors.has(id))fragment='#'+encodeURIComponent(id)}catch{}const target=new URL(base,location.href);if(document.getElementById('site-query')){const query=new URL(location.href).searchParams.get('q')||'';if(query)target.searchParams.set('q',query);else target.searchParams.delete('q')}link.setAttribute('href',base.split(/[?#]/)[0]+target.search+fragment)}sync();window.addEventListener('hashchange',sync)}
})();
