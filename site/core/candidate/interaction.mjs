const active = new WeakMap();
function milliseconds(value) {
  const text = String(value || '').trim();
  if (text.endsWith('ms')) return Number.parseFloat(text);
  if (text.endsWith('s')) return Number.parseFloat(text) * 1000;
  return Number.parseFloat(text) || 0;
}
export function animateNavigation(view, direction = 'forward') {
  if (!view?.closest?.('[data-iseo]') || !['forward', 'back'].includes(direction)) throw Error('Invalid navigation view');
  active.get(view)?.cancel();
  const reduced = view.ownerDocument?.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const style = view.ownerDocument.defaultView.getComputedStyle(view);
  const duration = reduced ? 0 : milliseconds(style.getPropertyValue('--iseo-navigation') || style.getPropertyValue('--iseo-base'));
  const easing = style.getPropertyValue('--iseo-easing').trim() || 'linear';
  const rtl = view.closest('[dir="rtl"]') || view.ownerDocument.documentElement.dir === 'rtl';
  const forwardSign = rtl ? -1 : 1;
  const sign = direction === 'forward' ? forwardSign : -forwardSign;
  let animation;
  let resolve;
  const finished = new Promise(done => { resolve = done; });
  const handle = {
    finished,
    cancel() {
      animation?.cancel();
      if (active.get(view) === handle) active.delete(view);
      resolve();
    },
  };
  active.set(view, handle);
  if (!duration || typeof view.animate !== 'function') {
    resolve();
    active.delete(view);
    return handle;
  }
  try {
    animation = view.animate(
      [{ transform: 'translateX(' + (16 * sign) + 'px)', opacity: 0.45 }, { transform: 'none', opacity: 1 }],
      { duration, easing },
    );
    animation.finished.then(() => { if (active.get(view) === handle) active.delete(view); animation = null; resolve(); }, () => resolve());
  } catch {
    resolve();
    active.delete(view);
  }
  return handle;
}

const indicators = new WeakSet();
function motionTiming(el) {
  const w = el.ownerDocument.defaultView;
  const style = w.getComputedStyle(el);
  if (w.matchMedia?.('(prefers-reduced-motion: reduce)').matches || milliseconds(style.getPropertyValue('--iseo-base')) === 0) return { duration: 0, easing: 'linear' };
  const raw = style.getPropertyValue('--iseo-indicator').trim();
  return { duration: Math.min(800, Math.max(0, milliseconds(raw))), easing: style.getPropertyValue('--iseo-easing').trim() || 'ease' };
}
export function mountIndicator(root) {
  if (!root?.matches?.('.iseo-segmented') || !root.closest('[data-iseo]') || indicators.has(root)) throw Error('Expected an unmounted Iseo segmented control');
  const doc = root.ownerDocument, w = doc.defaultView, life = new AbortController();
  const labels = [...root.querySelectorAll(':scope > .iseo-segment')];
  const inputs = labels.map(label => label.querySelector('input[type=radio]'));
  if (!inputs.length || inputs.some(input => !input?.name || input.name !== inputs[0].name || input.form !== inputs[0].form)) throw Error('Expected same-name native radios');
  const indicator = doc.createElement('span');
  indicator.className = 'iseo-indicator'; indicator.setAttribute('aria-hidden', 'true'); root.prepend(indicator);
  root.dataset.iseoIndicator = ''; indicators.add(root);
  let disposed = false, raf = 0, animation = null;
  const refreshInternal = (animate = false) => {
    if (disposed) return false;
    const target = labels[inputs.findIndex(input => input.checked)];
    if (!target || !root.getClientRects().length) { animation?.cancel(); indicator.hidden = true; return false; }
    const previous = indicator.hidden ? null : indicator.getBoundingClientRect();
    animation?.cancel(); indicator.hidden = false;
    const a = root.getBoundingClientRect(), b = target.getBoundingClientRect();
    Object.assign(indicator.style, { left: `${b.left - a.left - root.clientLeft}px`, top: `${b.top - a.top - root.clientTop}px`, width: `${b.width}px`, height: `${b.height}px` });
    const timing = motionTiming(root);
    if (animate && previous && timing.duration && typeof indicator.animate === 'function') {
      try { const dx = previous.left - b.left, dy = previous.top - b.top; animation = indicator.animate([{ transform: `translate(${dx}px,${dy}px) scale(${previous.width / b.width || 1},${previous.height / b.height || 1})` }, { transform: 'none' }], timing); } catch { animation = null; }
    }
    return true;
  };
  const schedule = () => { if (!raf) raf = w.requestAnimationFrame(() => { raf = 0; refreshInternal(false); }); };
  const media = w.matchMedia?.('(prefers-reduced-motion: reduce)');
  const reduced = () => { if (media?.matches) animation?.cancel(); };
  media?.addEventListener?.('change', reduced);
  root.addEventListener('change', () => refreshInternal(true), { signal: life.signal });
  inputs[0].form?.addEventListener('reset', schedule, { signal: life.signal });
  w.addEventListener('resize', schedule, { signal: life.signal });
  const resize = typeof w.ResizeObserver === 'function' ? new w.ResizeObserver(schedule) : null;
  resize?.observe(root); labels.forEach(label => resize?.observe(label)); refreshInternal();
  return { refresh() { return refreshInternal(false); }, dispose() { if (disposed) return; disposed = true; life.abort(); media?.removeEventListener?.('change', reduced); resize?.disconnect(); if (raf) w.cancelAnimationFrame(raf); animation?.cancel(); indicator.remove(); delete root.dataset.iseoIndicator; indicators.delete(root); } };
}

const tabIndicators = new WeakSet();
export function mountTabIndicator(root) {
  if (!root?.matches?.('[data-iseo-tabs]') || !root.closest('[data-iseo]') || tabIndicators.has(root)) throw Error('Expected an unmounted tabs indicator root');
  const list = root.querySelector('[role=tablist]');
  if (!list || list.closest('[data-iseo-tabs]') !== root || !list.classList.contains('iseo-tablist')) throw Error('Expected iseo-tablist');
  const tabs = [...list.querySelectorAll('button[role=tab]')].filter(tab => tab.closest('[role=tablist]') === list);
  if (!tabs.length || tabs.some(tab => !tab.classList.contains('iseo-tab'))) throw Error('Expected static iseo-tab buttons');
  const doc = root.ownerDocument, w = doc.defaultView, life = new AbortController(), line = doc.createElement('span');
  line.className = 'iseo-tab-indicator'; line.setAttribute('aria-hidden', 'true'); line.hidden = true; list.append(line); tabIndicators.add(root);
  let disposed = false, raf = 0, animation = null, lastGeometry = '';
  const refreshInternal = (animate = false, force = false) => {
    if (disposed) return false;
    const target = tabs.find(tab => tab.getAttribute('aria-selected') === 'true');
    if (!target || !target.getClientRects().length) { animation?.cancel(); line.hidden = true; lastGeometry = ''; delete list.dataset.iseoTabIndicator; return false; }
    const a = list.getBoundingClientRect(), b = target.getBoundingClientRect(), x = b.left - a.left - list.clientLeft + list.scrollLeft, y = b.bottom - a.top - list.clientTop + list.scrollTop - 2, geometry = [x, y, b.width].join(',');
    if (!force && geometry === lastGeometry) return true;
    lastGeometry = geometry; const previous = line.hidden ? null : line.getBoundingClientRect(); animation?.cancel(); line.hidden = false; list.dataset.iseoTabIndicator = '';
    Object.assign(line.style, { left: `${x}px`, top: `${y}px`, width: `${b.width}px` });
    const timing = motionTiming(root);
    if (animate && previous && b.width && timing.duration && typeof line.animate === 'function') { try { const next = line.getBoundingClientRect(); animation = line.animate([{ transform: `translate(${previous.left - next.left}px,${previous.top - next.top}px) scaleX(${previous.width / next.width})` }, { transform: 'none' }], timing); } catch { animation = null; } }
    return true;
  };
  const schedule = () => { if (!raf) raf = w.requestAnimationFrame(() => { raf = 0; refreshInternal(false); }); };
  const observer = new w.MutationObserver(() => refreshInternal(true)); tabs.forEach(tab => observer.observe(tab, { attributes: true, attributeFilter: ['aria-selected'] }));
  const resize = typeof w.ResizeObserver === 'function' ? new w.ResizeObserver(schedule) : null; resize?.observe(list); tabs.forEach(tab => resize?.observe(tab)); w.addEventListener('resize', schedule, { signal: life.signal });
  const media = w.matchMedia?.('(prefers-reduced-motion: reduce)'); const reduced = () => { if (media?.matches) animation?.cancel(); }; media?.addEventListener?.('change', reduced); refreshInternal();
  return { refresh() { return refreshInternal(false, true); }, dispose() { if (disposed) return; disposed = true; life.abort(); observer.disconnect(); resize?.disconnect(); media?.removeEventListener?.('change', reduced); if (raf) w.cancelAnimationFrame(raf); animation?.cancel(); line.remove(); delete list.dataset.iseoTabIndicator; tabIndicators.delete(root); } };
}
