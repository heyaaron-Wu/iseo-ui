import { mountResponsiveDrawer } from './responsive-drawer.mjs';

const mountedPanes = new WeakSet();

export function mountAdaptivePane(panel, trigger, dialog, slot, { handle, breakpoint = 899, onDesktopFocus } = {}) {
  const doc = panel?.ownerDocument;
  const view = doc?.defaultView;
  if (!view || !panel.parentNode || mountedPanes.has(panel) || !dialog?.contains(slot) ||
      [trigger, dialog, slot].some(element => element?.ownerDocument !== doc) || panel.contains(dialog) ||
      panel.contains(trigger) || (onDesktopFocus !== undefined && typeof onDesktopFocus !== 'function')) {
    throw new TypeError('Invalid adaptive pane');
  }
  const position = { parent: panel.parentNode, next: panel.nextSibling, hidden: trigger.hidden };
  const media = view.matchMedia('(max-width: ' + breakpoint + 'px)');
  let disposed = false;
  let controller;

  function restore() {
    if (panel.parentNode === position.parent) return;
    const reference = position.next?.parentNode === position.parent ? position.next : null;
    position.parent.insertBefore(panel, reference);
  }

  function update() {
    trigger.hidden = !media.matches;
    if (media.matches) {
      if (panel.parentNode !== slot) slot.append(panel);
    } else {
      restore();
    }
  }

  controller = mountResponsiveDrawer(trigger, dialog, { handle, breakpoint, onDesktopClose: onDesktopFocus });
  mountedPanes.add(panel);
  update();
  media.addEventListener('change', update);

  return {
    get open() { return !disposed && controller.open; },
    show() { return !disposed && controller.show(); },
    close() { return !disposed && controller.close(); },
    dispose() {
      if (disposed) return;
      disposed = true;
      media.removeEventListener('change', update);
      controller.dispose();
      restore();
      trigger.hidden = position.hidden;
      mountedPanes.delete(panel);
    },
  };
}
