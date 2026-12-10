const disclosures = new WeakSet(), adaptive = new WeakSet();
const indicators = new WeakSet();
export function createNavigationState(ids, initial) {
  if (!Array.isArray(ids) || !ids.length || ids.some(id => typeof id !== 'string' || !id) || new Set(ids).size !== ids.length || !ids.includes(initial)) throw new TypeError('Invalid route IDs');
  const allowed = new Set(ids), listeners = new Set(); let current = initial, disposed = false, notifying = false;
  return { get current() { return current; }, select(id) { if (disposed || notifying || !allowed.has(id)) return false; if (id === current) return true; current = id; notifying = true; try { for (const listener of [...listeners]) if (listeners.has(listener)) listener(id); } finally { notifying = false; } return true; }, subscribe(listener) { if (disposed || typeof listener !== 'function') throw new TypeError('Invalid subscription'); listeners.add(listener); return () => listeners.delete(listener); }, dispose() { disposed = true; listeners.clear(); } };
}
export function mountDisclosure(button, panel) {
  const document = button?.ownerDocument;
  if (!document || !panel || panel.ownerDocument !== document || !panel.id || button.getAttribute('aria-controls') !== panel.id || disclosures.has(button)) throw new TypeError('Invalid or mounted disclosure');
  const controller = new document.defaultView.AbortController(); let open = false, disposed = false;
  const set = (value, restore = false) => { if (disposed) return false; open = Boolean(value); button.setAttribute('aria-expanded', String(open)); panel.hidden = !open; if (restore && button.isConnected) button.focus({ preventScroll: true }); return open; };
  button.setAttribute('aria-expanded', 'false'); panel.hidden = true;
  button.addEventListener('click', () => set(!open), { signal: controller.signal });
  document.addEventListener('keydown', event => { if (!event.defaultPrevented && event.key === 'Escape' && open && (panel.contains(document.activeElement) || document.activeElement === button)) { event.preventDefault(); set(false, true); } }, { signal: controller.signal });
  document.addEventListener('pointerdown', event => { if (open && !button.contains(event.target) && !panel.contains(event.target)) set(false, panel.contains(document.activeElement)); }, { signal: controller.signal });
  panel.addEventListener('click', event => { if (event.target.closest?.('a[href]')) set(false, true); }, { signal: controller.signal });
  disclosures.add(button);
  return { get open() { return open; }, set, dispose() { if (disposed) return; set(false, panel.contains(document.activeElement)); disposed = true; controller.abort(); disclosures.delete(button); } };
}
export function mountAdaptiveNavigation({ root, desktop, mobile, toggle, state, breakpoint = 640 }) {
  const document = root?.ownerDocument, win = document?.defaultView;
  if (!win || !root.contains(desktop) || !root.contains(mobile) || desktop === mobile || !desktop.contains(toggle) || adaptive.has(root) || !state?.subscribe || !state?.select) throw new TypeError('Invalid adaptive navigation');
  const media = win.matchMedia(`(max-width:${breakpoint}px)`), controller = new win.AbortController(); let compact = false, disposed = false;
  const buttons = area => [...area.querySelectorAll('button[data-route]')];
  const sync = id => { for (const button of [...buttons(desktop), ...buttons(mobile)]) button.toggleAttribute('aria-current', button.dataset.route === id); };
  const layout = () => { const small = media.matches, old = small ? desktop : mobile, next = small ? mobile : desktop, hadFocus = old.contains(document.activeElement); desktop.hidden = small; mobile.hidden = !small; root.dataset.navigationLayout = small ? 'mobile' : 'desktop'; if (hadFocus) (buttons(next).find(button => button.dataset.route === state.current) || buttons(next)[0])?.focus({ preventScroll: true }); };
  const setCompact = value => { if (disposed) return false; compact = Boolean(value); root.dataset.navigationCompact = String(compact); toggle.setAttribute('aria-expanded', String(!compact)); return true; };
  toggle.addEventListener('click', () => setCompact(!compact), { signal: controller.signal });
  for (const area of [desktop, mobile]) area.addEventListener('click', event => { const button = event.target.closest?.('button[data-route]'); if (button && area.contains(button) && !button.disabled) state.select(button.dataset.route); }, { signal: controller.signal });
  media.addEventListener?.('change', layout); const unsubscribe = state.subscribe(sync); adaptive.add(root); sync(state.current); setCompact(false); layout();
  return { get compact() { return compact; }, setCompact, dispose() { if (disposed) return; disposed = true; controller.abort(); media.removeEventListener?.('change', layout); unsubscribe(); adaptive.delete(root); } };
}
export function mountSelectionIndicator(list, options = {}) {
  const document = list?.ownerDocument, win = document?.defaultView;
  const { duration = 220, variant = 'pill', targetSelector = '[role="tab"][aria-selected="true"]', initialTarget = null } = options;
  if (!document || !win || indicators.has(list) || !Number.isFinite(duration) || duration < 0 || duration > 800 || !['pill','underline','segment'].includes(variant)) throw new TypeError('Invalid indicator');
  const marker = document.createElement('span'); marker.className = 'iseo-pattern-marker'; marker.hidden = true; marker.setAttribute('aria-hidden','true'); marker.style.position = 'absolute'; marker.style.pointerEvents = 'none'; list.prepend(marker); indicators.add(list);
  let disposed = false, currentVariant = variant, currentDuration = duration;
  const refresh = () => { if (disposed) return; const target = list.querySelector(targetSelector); if (!target || !target.getClientRects().length || !list.getClientRects().length) { marker.hidden = true; return; } const a = list.getBoundingClientRect(), b = target.getBoundingClientRect(); const height = currentVariant === 'underline' ? 3 : b.height; marker.hidden = false; marker.dataset.variant = currentVariant; Object.assign(marker.style, { left: `${b.left - a.left + list.scrollLeft}px`, top: `${b.top - a.top + list.scrollTop + b.height - height}px`, width: `${b.width}px`, height: `${height}px` }); };
  refresh();
  const observer = new win.MutationObserver(refresh); observer.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-selected','aria-current'] });
  win.addEventListener('resize', refresh);
  return { refresh, configure(next = {}) { if (disposed) return; if (next.duration !== undefined && (!Number.isFinite(next.duration) || next.duration < 0 || next.duration > 800)) throw new RangeError('Invalid indicator duration'); if (next.variant !== undefined && !['pill','underline','segment'].includes(next.variant)) throw new RangeError('Invalid indicator variant'); currentDuration = next.duration ?? currentDuration; currentVariant = next.variant ?? currentVariant; refresh(); }, dispose() { if (disposed) return; disposed = true; observer.disconnect(); win.removeEventListener('resize', refresh); marker.remove(); indicators.delete(list); } };
}
