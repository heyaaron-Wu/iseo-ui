const owners = new WeakSet();
export function mountResponsiveDisclosure(root, button, panels, options = {}) {
  const doc = root?.ownerDocument, win = doc?.defaultView;
  const { breakpoint = 1023, closeOnNavigate = panels?.slice(0, 1), onMeasure, onDesktopFocus } = options;
  if (!win || !button || !root.contains(button) || !Array.isArray(panels) || !panels.length || new Set(panels).size !== panels.length || panels.some(panel => !panel?.id || !root.contains(panel) || panel.contains(button)) || owners.has(root) || !Number.isFinite(breakpoint) || breakpoint < 240 || breakpoint > 2400 || !Array.isArray(closeOnNavigate) || closeOnNavigate.some(panel => !panels.includes(panel))) throw new TypeError('Invalid or mounted responsive disclosure');
  const originalRoot = [['data-open', root.getAttribute('data-open')], ['data-ready', root.getAttribute('data-ready')]], originalButton = [['aria-expanded', button.getAttribute('aria-expanded')], ['aria-controls', button.getAttribute('aria-controls')]];
  const controller = new AbortController(); let open = false, disposed = false;
  const media = win.matchMedia(`(max-width: ${breakpoint}px)`);
  const measure = () => { if (!disposed) onMeasure?.(Math.ceil(root.getBoundingClientRect().height)); };
  const set = (value, restoreFocus = false) => { if (disposed) return false; open = Boolean(value) && media.matches; root.toggleAttribute('data-open', open); button.setAttribute('aria-expanded', String(open)); if (restoreFocus && media.matches && button.isConnected) button.focus({ preventScroll: true }); measure(); return open; };
  const resize = () => { const wasFocused = doc.activeElement === button; if (!media.matches) { set(false); if (wasFocused) onDesktopFocus?.(); } else if (panels.some(panel => panel.contains(doc.activeElement) && !doc.activeElement.getClientRects().length)) button.focus({ preventScroll: true }); measure(); };
  button.setAttribute('aria-controls', panels.map(panel => panel.id).join(' '));
  button.addEventListener('click', () => { const next = set(!open); if (next && button.isConnected) button.focus({ preventScroll: true }); }, { signal: controller.signal });
  doc.addEventListener('keydown', event => { if (!event.defaultPrevented && !event.isComposing && event.key === 'Escape' && open && (root.contains(doc.activeElement) || (!doc.activeElement || doc.activeElement === doc.body || doc.activeElement === doc.documentElement))) { event.preventDefault(); set(false, true); } }, { signal: controller.signal });
  for (const panel of closeOnNavigate) panel.addEventListener('click', event => { if (!event.defaultPrevented && event.target.closest?.('a[href]') && media.matches) set(false, panel.contains(doc.activeElement)); }, { signal: controller.signal });
  doc.addEventListener('click', event => { if (open && !root.contains(event.target)) set(false, root.contains(doc.activeElement)); }, { signal: controller.signal });
  media.addEventListener?.('change', resize);
  const observer = typeof win.ResizeObserver === 'function' ? new win.ResizeObserver(measure) : null;
  owners.add(root); root.setAttribute('data-ready', ''); set(false); observer?.observe(root);
  return {
    get open() { return open; },
    set,
    measure,
    dispose() {
      if (disposed) return;
      set(false, open && root.contains(doc.activeElement));
      disposed = true;
      observer?.disconnect();
      controller.abort();
      media.removeEventListener?.('change', resize);
      for (const [element, attributes] of [[root, originalRoot], [button, originalButton]]) {
        for (const [name, value] of attributes) {
          if (value === null) element.removeAttribute(name);
          else element.setAttribute(name, value);
        }
      }
      owners.delete(root);
    },
  };
}
