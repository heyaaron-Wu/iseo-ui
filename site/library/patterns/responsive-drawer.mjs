/* Responsive drawer adapter. It delegates dialog motion and modality to the host Core handle. */
const mounted = new WeakSet();
const owners = new WeakMap();
function setLock(document, token, locked) {
  let set = owners.get(document);
  if (locked) { if (!set) owners.set(document, set = new Set()); set.add(token); }
  else set?.delete(token);
  if (set?.size) document.documentElement.setAttribute('data-iseo-drawer-open', '');
  else { document.documentElement.removeAttribute('data-iseo-drawer-open'); owners.delete(document); }
}
export function mountResponsiveDrawer(trigger, dialog, options = {}) {
  const document = trigger?.ownerDocument, win = document?.defaultView;
  const { handle, breakpoint = 899, onOpenChange = () => {}, onDesktopClose = () => {} } = options;
  if (!win || trigger.tagName !== 'BUTTON' || dialog?.tagName !== 'DIALOG' || dialog.ownerDocument !== document || !dialog.id || trigger.getAttribute('aria-controls') !== dialog.id || dialog.open || mounted.has(dialog) || !Number.isFinite(breakpoint) || breakpoint < 240 || breakpoint > 1600 || !handle || !['open','close','settleMotion','dispose'].every(name => typeof handle[name] === 'function')) throw new TypeError('Invalid responsive drawer');
  const media = win.matchMedia(`(max-width: ${breakpoint}px)`), controller = new win.AbortController(), token = {};
  let open = false, disposed = false, outside = false;
  const on = (target, type, fn) => target.addEventListener(type, fn, { signal: controller.signal });
  const sync = value => { if (open === value) return; open = value; trigger.setAttribute('aria-expanded', String(value)); setLock(document, token, value); onOpenChange(value); };
  // Core owns the asynchronous close transition. State is reconciled by the
  // dialog's native `close` event, so a synchronous close request does not
  // falsely release the document lock before motion has settled.
  const closeHandle = () => handle.close();
  const show = () => { if (disposed || !media.matches || open) return false; if ([...document.querySelectorAll('dialog[open]')].some(item => item !== dialog)) return false; if (!handle.open(trigger)) return false; sync(true); return true; };
  const close = () => disposed ? false : closeHandle();
  on(trigger, 'click', show);
  on(dialog, 'pointerdown', event => { const box = dialog.getBoundingClientRect(); outside = event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom); });
  on(dialog, 'pointercancel', () => { outside = false; });
  on(dialog, 'click', event => { if (outside && event.target === dialog) close(); outside = false; });
  on(dialog, 'close', () => { if (!dialog.open) { sync(false); if (!media.matches) onDesktopClose(); } });
  const resize = () => { if (!media.matches && dialog.open) { close(); handle.settleMotion(); } };
  media.addEventListener?.('change', resize); if (!media.addEventListener) media.addListener(resize);
  trigger.setAttribute('aria-expanded', 'false'); mounted.add(dialog);
  return { get open() { return open; }, show, close, dispose() { if (disposed) return; disposed = true; controller.abort(); media.removeEventListener?.('change', resize); if (!media.removeEventListener) media.removeListener(resize); try { handle.dispose(); } finally { mounted.delete(dialog); sync(false); } } };
}
