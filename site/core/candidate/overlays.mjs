const groups = new WeakMap();
const dialogs = new WeakSet();
const triggers = new WeakSet();
const tooltips = new WeakSet();

function focus(node) {
  if (node?.isConnected) node.focus?.({ preventScroll: true });
}

function requireScope(node) {
  return node?.closest?.('[data-iseo]');
}

function add(document, entry) {
  let group = groups.get(document);
  if (!group) {
    const entries = [];
    const onKey = event => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      const modals = [...document.querySelectorAll('dialog[open]')].filter(node => node.matches(':modal'));
      const topModal = modals.at(-1);
      const top = entries.findLast(layer => !topModal || topModal === layer.element || topModal.contains(layer.origin));
      if (!top || (topModal && topModal !== top.element && !topModal.contains(top.origin))) return;
      if (top.modal && !event.repeat) return;
      event.preventDefault();
      if (!event.repeat) top.dismiss();
    };
    document.addEventListener('keydown', onKey, true);
    group = { entries, onKey };
    groups.set(document, group);
  }
  group.entries.push(entry);
  return () => {
    const index = group.entries.indexOf(entry);
    if (index >= 0) group.entries.splice(index, 1);
    if (!group.entries.length && groups.get(document) === group) {
      document.removeEventListener('keydown', group.onKey, true);
      groups.delete(document);
    }
  };
}

function animationRun(element, enabled, appearance, signal) {
  const view = element.ownerDocument.defaultView;
  const media = view.matchMedia('(prefers-reduced-motion: reduce)');
  const shownFrame = { opacity: 1, transform: 'none' };
  let active;

  function settle() {
    if (!active) return;
    const { effect, finish } = active;
    active = undefined;
    effect.cancel();
    finish?.();
  }

  function clear() {
    const effect = active?.effect;
    active = undefined;
    effect?.cancel();
  }

  function transition(show, finish) {
    const hiddenFrame = { opacity: 0, transform: typeof appearance === 'function' ? appearance() : appearance };
    const style = view.getComputedStyle(element);
    const current = active || !show ? { opacity: style.opacity, transform: style.transform } : hiddenFrame;
    clear();
    const css = style.getPropertyValue('--iseo-overlay').trim();
    const duration = /^\d+(?:\.\d+)?ms$/u.test(css) ? Math.min(800, Number.parseFloat(css)) : 0;
    const base = style.getPropertyValue('--iseo-base').trim();
    if (!enabled || media.matches || Number.parseFloat(base) === 0 || !duration || typeof element.animate !== 'function') {
      finish?.();
      return false;
    }
    try {
      const effect = element.animate([current, show ? shownFrame : hiddenFrame],
        { duration, easing: style.getPropertyValue('--iseo-easing').trim() || 'ease', fill: 'both' });
      active = { effect, finish };
      effect.finished.then(() => { if (active?.effect === effect) settle(); }, () => {});
      return true;
    } catch {
      finish?.();
      return false;
    }
  }

  media.addEventListener('change', () => { if (media.matches) settle(); }, { signal });
  return { transition, settle, clear };
}

export function mountDialog(dialog, { motion = false } = {}) {
  const document = dialog?.ownerDocument;
  if (!requireScope(dialog) || dialog.tagName !== 'DIALOG' || !dialog.classList.contains('iseo-dialog') ||
      dialog.open || typeof dialog.showModal !== 'function' || dialogs.has(dialog)) throw Error('Invalid Iseo dialog');
  const base = new document.defaultView.AbortController();
  const motionHandle = animationRun(dialog, motion, () => {
    if (!dialog.classList.contains('iseo-sheet')) return 'translateY(6px) scale(.98)';
    return document.defaultView.matchMedia('(max-width: 600px)').matches ? 'translateY(24px)' : 'translateX(24px)';
  }, base.signal);
  let disposed = false;
  let returnFocus;
  let exit = false;
  let release;
  const entry = { element: dialog, origin: dialog, modal: true };

  function finish(value) {
    exit = false;
    release?.();
    release = undefined;
    if (dialog.open) dialog.close(value);
    focus(returnFocus);
    returnFocus = undefined;
  }

  function close(value) {
    if (disposed || !dialog.open || exit) return false;
    exit = true;
    motionHandle.transition(false, () => finish(value));
    return true;
  }

  function open(trigger) {
    if (disposed || (dialog.open && !exit)) return false;
    if (dialog.open && exit) {
      exit = false;
      motionHandle.transition(true);
      return true;
    }
    returnFocus = trigger ?? document.activeElement;
    dialog.returnValue = '';
    try { dialog.showModal(); } catch { return false; }
    release = add(document, entry);
    motionHandle.transition(true);
    return true;
  }

  dialog.addEventListener('cancel', event => {
    if (event.defaultPrevented) return;
    if (motion && dialog.open) {
      event.preventDefault();
      close();
    }
  }, { signal: base.signal });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    motionHandle.clear();
    finish();
  }, { signal: base.signal });
  dialog.addEventListener('click', event => {
    const button = event.target.closest?.('[data-iseo-close]');
    if (button && button.closest('dialog') === dialog) close();
  }, { signal: base.signal });
  dialogs.add(dialog);
  return {
    open, close,
    settleMotion: motionHandle.settle,
    dispose() {
      if (disposed) return;
      disposed = true;
      motionHandle.clear();
      finish();
      base.abort();
      dialogs.delete(dialog);
    },
  };
}

export function mountPopover(trigger, panel, { menu = false, forceFallback = false, motion = false } = {}) {
  const document = trigger?.ownerDocument;
  const view = document?.defaultView;
  if (!view || !requireScope(trigger) || requireScope(panel) !== requireScope(trigger) ||
      trigger.tagName !== 'BUTTON' || !panel?.id || triggers.has(trigger) || panel.inert) {
    throw Error('Invalid Iseo popover');
  }
  const life = new view.AbortController();
  const original = { popover: panel.getAttribute('popover'), pointer: panel.style.pointerEvents };
  const native = !forceFallback && typeof panel.showPopover === 'function';
  if (native) panel.setAttribute('popover', 'manual');
  else panel.removeAttribute('popover');
  panel.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  const motionHandle = animationRun(panel, motion && 'inert' in panel, 'translateY(-4px)', life.signal);
  let active = false;
  let exiting = false;
  let disposed = false;
  let release;
  let openLife;
  let priorFocus;

  function available() {
    return [...panel.querySelectorAll('button[role="menuitem"]')].filter(item =>
      !item.disabled && item.getAttribute('aria-disabled') !== 'true' && item.getClientRects().length);
  }

  function place() {
    const anchor = trigger.getBoundingClientRect();
    const shape = panel.getBoundingClientRect();
    panel.style.left = Math.max(8, Math.min(anchor.left, view.innerWidth - shape.width - 8)) + 'px';
    const above = anchor.bottom + shape.height + 8 > view.innerHeight && anchor.top - shape.height >= 8;
    panel.style.top = Math.max(8, above ? anchor.top - shape.height - 6 : anchor.bottom + 6) + 'px';
  }

  function finish() {
    exiting = false;
    if (native && panel.matches(':popover-open')) panel.hidePopover();
    panel.hidden = true;
    panel.inert = false;
    panel.style.pointerEvents = original.pointer;
  }

  function close({ restore = false } = {}) {
    if (disposed || !active) return false;
    active = false;
    exiting = true;
    trigger.setAttribute('aria-expanded', 'false');
    release?.();
    openLife?.abort();
    if (restore || (motion && panel.contains(document.activeElement))) focus(trigger);
    if (motion) {
      panel.style.pointerEvents = 'none';
      panel.inert = true;
    }
    motionHandle.transition(false, finish);
    return true;
  }

  function open(last = false) {
    if (disposed || active) return false;
    const reversal = exiting;
    active = true;
    exiting = false;
    priorFocus = document.activeElement;
    panel.hidden = false;
    panel.inert = false;
    panel.style.pointerEvents = original.pointer;
    if (native && !panel.matches(':popover-open')) panel.showPopover();
    trigger.setAttribute('aria-expanded', 'true');
    place();
    release = add(document, { element: panel, origin: trigger, dismiss: () => close({ restore: true }) });
    openLife = new view.AbortController();
    const { signal } = openLife;
    function outside(event) {
      if (trigger.contains(event.target) || panel.contains(event.target)) return;
      if (event.type === 'focusin' && event.target === priorFocus) return;
      const nestedTrigger = [...document.querySelectorAll('[aria-expanded=true][aria-controls]')].some(node =>
        panel.contains(node) && document.getElementById(node.getAttribute('aria-controls'))?.contains(event.target));
      if (!nestedTrigger) close();
    }
    document.addEventListener('pointerdown', outside, { capture: true, signal });
    document.addEventListener('focusin', outside, { signal });
    view.addEventListener('resize', place, { signal });
    view.addEventListener('scroll', place, { capture: true, signal });
    if (menu) {
      const items = available();
      focus(last ? items.at(-1) : items[0]);
    }
    if (reversal || motion) motionHandle.transition(true);
    return true;
  }

  trigger.addEventListener('click', () => active ? close() : open(), { signal: life.signal });
  trigger.addEventListener('keydown', event => {
    if (menu && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      open(event.key === 'ArrowUp');
    }
  }, { signal: life.signal });
  panel.addEventListener('keydown', event => {
    if (!active || !menu || event.defaultPrevented) return;
    if (event.key === 'Tab') { close({ restore: true }); return; }
    const items = available();
    const index = items.indexOf(document.activeElement);
    if (!items.length) return;
    const indexes = { Home: 0, End: items.length - 1,
      ArrowUp: (index - 1 + items.length) % items.length, ArrowDown: (index + 1) % items.length };
    if (!Object.hasOwn(indexes, event.key)) return;
    event.preventDefault();
    focus(items[indexes[event.key]]);
  }, { signal: life.signal });
  panel.addEventListener('click', event => {
    if (menu && event.target.closest?.('button[role="menuitem"]:not(:disabled)')) close({ restore: true });
  }, { signal: life.signal });
  panel.addEventListener('toggle', () => {
    if (native && active && !panel.matches(':popover-open')) close();
  }, { signal: life.signal });
  triggers.add(trigger);
  return {
    open, close,
    settleMotion: motionHandle.settle,
    dispose() {
      if (disposed) return;
      if (active) close({ restore: panel.contains(document.activeElement) });
      disposed = true;
      motionHandle.clear();
      finish();
      life.abort();
      if (original.popover !== null && native) panel.setAttribute('popover', original.popover);
      triggers.delete(trigger);
    },
  };
}

export function mountTooltip(trigger, tip) {
  const document = trigger?.ownerDocument;
  if (!requireScope(trigger) || requireScope(trigger) !== requireScope(tip) ||
      !tip?.id || tip.getAttribute('role') !== 'tooltip' || tooltips.has(trigger)) throw Error('Invalid Iseo tooltip');
  const view = document.defaultView;
  const controller = new view.AbortController();
  const { signal } = controller;
  const refs = () => (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/u).filter(Boolean);
  const existing = refs().includes(tip.id);
  if (!existing) trigger.setAttribute('aria-describedby', [...refs(), tip.id].join(' '));
  let timer;
  let disposed = false;
  function show() {
    view.clearTimeout(timer);
    tip.hidden = false;
  }
  function hide() {
    view.clearTimeout(timer);
    tip.hidden = true;
  }
  function bridge() { timer = view.setTimeout(hide, 80); }
  trigger.addEventListener('pointerenter', show, { signal });
  trigger.addEventListener('pointerleave', bridge, { signal });
  tip.addEventListener('pointerenter', show, { signal });
  tip.addEventListener('pointerleave', bridge, { signal });
  trigger.addEventListener('focus', show, { signal });
  trigger.addEventListener('blur', hide, { signal });
  trigger.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); }, { signal });
  tooltips.add(trigger);
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      hide();
      controller.abort();
      if (!existing) {
        const remaining = refs().filter(id => id !== tip.id);
        if (remaining.length) trigger.setAttribute('aria-describedby', remaining.join(' '));
        else trigger.removeAttribute('aria-describedby');
      }
      tooltips.delete(trigger);
    },
  };
}
