const bindings = new WeakSet();

function coordinate(value) {
  return Math.max(0, Number(value));
}

export function createHeaderState({ hideDistance = 24, showDistance = 12 } = {}) {
  let anchor = 0;
  let previous = 0;
  let direction = 0;
  let hidden = false;

  function reset(y = 0) {
    anchor = previous = coordinate(y);
    direction = 0;
    hidden = false;
    return hidden;
  }

  function update(y, { height = 72, locked = false } = {}) {
    const position = coordinate(y);
    if (locked || position <= height) return reset(position);
    if (!Number.isFinite(position)) {
      previous = position;
      return hidden;
    }
    if (Number.isNaN(previous)) {
      previous = anchor = position;
      direction = 0;
      return hidden;
    }
    const movement = Math.sign(position - previous);
    if (movement !== 0) {
      if (movement !== direction) anchor = previous;
      direction = movement;
    }
    previous = position;
    if (direction > 0 && position - anchor >= hideDistance) hidden = true;
    if (direction < 0 && anchor - position >= showDistance) hidden = false;
    return hidden;
  }

  return { update, reset };
}

export function mountAdaptiveHeader(root, { locked, onMeasure } = {}) {
  const doc = root?.ownerDocument;
  const view = doc?.defaultView;
  if (!view || !root?.getBoundingClientRect || bindings.has(root) || !view.ResizeObserver ||
      (locked !== undefined && typeof locked !== 'function') ||
      (onMeasure !== undefined && typeof onMeasure !== 'function')) {
    throw new TypeError('Invalid adaptive header');
  }
  const state = createHeaderState();
  let height = 0;
  let frame = null;
  let disposed = false;
  const paint = hidden => root.toggleAttribute('data-header-hidden', hidden);
  function reveal() { if (!disposed) paint(state.reset(view.scrollY)); }

  function measure() {
    if (disposed) return;
    height = root.getBoundingClientRect().height;
    onMeasure?.(height);
  }

  function onScroll() {
    if (frame !== null) return;
    frame = view.requestAnimationFrame(() => {
      frame = null;
      const active = root.contains(doc.activeElement);
      paint(state.update(view.scrollY, { height, locked: active || Boolean(locked?.()) }));
    });
  }

  const resetEvents = ['resize', 'hashchange', 'pageshow'];
  const observer = new view.ResizeObserver(measure);
  bindings.add(root);
  measure();
  reveal();
  observer.observe(root);
  view.addEventListener('scroll', onScroll, { passive: true });
  root.addEventListener('focusin', reveal);
  for (const event of resetEvents) view.addEventListener(event, reveal);

  return {
    reveal,
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame !== null) view.cancelAnimationFrame(frame);
      observer.disconnect();
      view.removeEventListener('scroll', onScroll);
      root.removeEventListener('focusin', reveal);
      for (const event of resetEvents) view.removeEventListener(event, reveal);
      paint(false);
      bindings.delete(root);
    },
  };
}
