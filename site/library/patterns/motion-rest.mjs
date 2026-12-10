const owners = new WeakSet();
const groupOwners = new WeakSet();
const property = '--iseo-range-progress';
const attribute = 'data-iseo-range-progress';

// Observe only inherited native operations. Frameworks may own any instance property.
function trackNative(input, refresh) {
  const installed = new Map();
  for (const name of ['value', 'valueAsNumber', 'stepUp', 'stepDown']) {
    if (Object.hasOwn(input, name)) continue;
    const native = Object.getOwnPropertyDescriptor(input.ownerDocument.defaultView.HTMLInputElement.prototype, name);
    if (!native) continue;
    const descriptor = {configurable: true, enumerable: native.enumerable};
    if (typeof native.set === 'function') {
      descriptor.get = native.get;
      descriptor.set = function (value) {
        native.set.call(this, value);
        if (this === input) refresh();
      };
    } else if (typeof native.value === 'function') {
      descriptor.writable = true;
      descriptor.value = function (...args) {
        const result = native.value.apply(this, args);
        if (this === input) refresh();
        return result;
      };
    } else continue;
    Object.defineProperty(input, name, descriptor);
    installed.set(name, descriptor);
  }
  return () => {
    for (const [name, descriptor] of installed) {
      const current = Object.getOwnPropertyDescriptor(input, name);
      if (current && current.configurable && current.enumerable === descriptor.enumerable &&
          (descriptor.set ? current.set === descriptor.set && current.get === descriptor.get
            : current.value === descriptor.value && current.writable === descriptor.writable)) {
        delete input[name];
      }
    }
  };
}

export function mountRangeProgress(input, {trackProgrammatic = false} = {}) {
  const win = input?.ownerDocument?.defaultView;
  if (!win || !(input instanceof win.HTMLInputElement) || input.type !== 'range' || owners.has(input)) {
    throw new TypeError('Expected an unmounted native range input');
  }
  const life = new win.AbortController();
  const prior = {value: input.style.getPropertyValue(property), priority: input.style.getPropertyPriority(property),
                 marker: input.getAttribute(attribute)};
  let disposed = false;
  function refresh() {
    if (disposed) return;
    const min = input.min.trim() ? Number(input.min) : 0;
    const max = input.max.trim() ? Number(input.max) : 100;
    const low = Number.isFinite(min) ? min : 0;
    const high = Number.isFinite(max) ? max : 100;
    const ratio = high > low ? (input.valueAsNumber - low) / (high - low) : 0;
    const percent = Math.min(100, Math.max(0, Number.isFinite(ratio) ? ratio * 100 : 0));
    input.style.setProperty(property, percent + '%');
  }
  const untrack = trackProgrammatic ? trackNative(input, refresh) : () => {};
  input.addEventListener('input', refresh, {signal: life.signal});
  input.addEventListener('change', refresh, {signal: life.signal});
  input.ownerDocument.addEventListener('reset', (event) => {
    if (input.form === event.target) win.queueMicrotask(refresh);
  }, {capture: true, signal: life.signal});
  const observer = new win.MutationObserver(refresh);
  observer.observe(input, {attributes: true, attributeFilter: ['min', 'max', 'step', 'value']});
  input.setAttribute(attribute, '');
  owners.add(input);
  refresh();
  return {refresh, dispose() {
    if (disposed) return;
    disposed = true;
    life.abort();
    observer.disconnect();
    untrack();
    if (prior.value) input.style.setProperty(property, prior.value, prior.priority);
    else input.style.removeProperty(property);
    if (prior.marker === null) input.removeAttribute(attribute);
    else input.setAttribute(attribute, prior.marker);
    owners.delete(input);
  }};
}

export function mountRangeProgressGroup(root, {selector = 'input[type="range"]', trackProgrammatic = false} = {}) {
  const win = root?.ownerDocument?.defaultView;
  if (!win || groupOwners.has(root)) throw new TypeError('Expected an unmounted range group');
  const mounted = new Map();
  let disposed = false;
  function refresh() {
    if (disposed) return;
    const members = new Set([...root.querySelectorAll(selector)].filter(node =>
      node instanceof win.HTMLInputElement && node.type === 'range'));
    for (const [control, handle] of mounted) {
      if (!members.has(control)) {
        handle.dispose();
        mounted.delete(control);
      }
    }
    for (const control of members) {
      if (mounted.has(control)) mounted.get(control).refresh();
      else if (!owners.has(control)) mounted.set(control, mountRangeProgress(control, {trackProgrammatic}));
    }
  }
  const observer = new win.MutationObserver(refresh);
  refresh();
  observer.observe(root, {subtree: true, childList: true, attributes: true, attributeFilter: ['type']});
  groupOwners.add(root);
  return {refresh, dispose() {
    if (disposed) return;
    disposed = true;
    observer.disconnect();
    for (const handle of mounted.values()) handle.dispose();
    mounted.clear();
    groupOwners.delete(root);
  }};
}

const morphs = new WeakSet();
const coordinates = ['x1', 'y1', 'x2', 'y2'];

export function mountLineMorph(svg, {from, to, duration = 220} = {}) {
  const win = svg?.ownerDocument?.defaultView;
  const lines = svg?.querySelectorAll('line');
  const valid = points => Array.isArray(points) && points.length === lines?.length &&
    points.every(line => Array.isArray(line) && line.length === 4 && line.every(Number.isFinite));
  const validDuration = value => Number.isFinite(value) && value >= 0 && value <= 800;
  if (!win || !lines.length || morphs.has(svg) || !valid(from) || !valid(to) || !validDuration(duration)) {
    throw new TypeError('Invalid line morph');
  }
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  let disposed = false;
  let target = from;
  let current = from;
  let frame = null;
  const paint = values => {
    current = values;
    lines.forEach((line, index) => coordinates.forEach((key, axis) => line.setAttribute(key, values[index][axis])));
  };
  const cancel = () => {
    if (frame !== null) win.cancelAnimationFrame(frame);
    frame = null;
  };
  const onReduction = () => {
    if (reduced.matches) {
      cancel();
      paint(target);
    }
  };
  reduced.addEventListener('change', onReduction);
  paint(from);
  morphs.add(svg);
  return {set(value) {
    if (disposed) return false;
    const destination = value ? to : from;
    if (target === destination) return true;
    target = destination;
    cancel();
    if (reduced.matches || !duration) {
      paint(target);
      return true;
    }
    const start = win.performance.now();
    const source = current;
    const activeDuration = duration;
    const step = time => {
      const timeRatio = Math.min(1, Math.max(0, (time - start) / activeDuration));
      const progress = 1 - (1 - timeRatio) ** 3;
      paint(timeRatio === 1 ? destination : source.map((line, index) =>
        line.map((value, axis) => value + (destination[index][axis] - value) * progress)));
      frame = timeRatio < 1 ? win.requestAnimationFrame(step) : null;
    };
    frame = win.requestAnimationFrame(step);
    return true;
  }, setDuration(value) {
    if (!validDuration(value)) throw new RangeError('Invalid duration');
    duration = value;
    if (!disposed && value === 0 && frame !== null) {
      cancel();
      paint(target);
    }
  }, dispose() {
    if (disposed) return;
    disposed = true;
    cancel();
    reduced.removeEventListener('change', onReduction);
    morphs.delete(svg);
  }};
}

const tips = new WeakSet();
const clips = new Set(['auto', 'clip', 'hidden', 'scroll', 'overlay']);

export function mountTooltipPlacement(tip) {
  const view = tip?.ownerDocument?.defaultView;
  if (!view || !(tip instanceof view.HTMLElement) || tips.has(tip)) throw new TypeError('Invalid tooltip');
  const viewport = view.visualViewport;
  const life = new view.AbortController();
  const properties = ['top', 'right', 'bottom', 'left'];
  const previous = properties.map(name => [tip.style.getPropertyValue(name), tip.style.getPropertyPriority(name)]);
  const observed = new Set();
  let disposed = false;
  let frame = null;
  function restore() {
    properties.forEach((name, index) => {
      const [value, priority] = previous[index];
      if (value) tip.style.setProperty(name, value, priority);
      else tip.style.removeProperty(name);
    });
  }
  function schedule() {
    if (!disposed && frame === null) frame = view.requestAnimationFrame(() => {
      frame = null;
      refresh();
    });
  }
  const observer = new view.ResizeObserver(schedule);
  function synchronization(ancestors) {
    const next = new Set([tip, ...ancestors]);
    for (const element of observed) if (!next.has(element)) {
      observer.unobserve(element);
      observed.delete(element);
    }
    for (const element of next) if (!observed.has(element)) {
      observer.observe(element);
      observed.add(element);
    }
  }
  function refresh() {
    if (disposed) return;
    restore();
    const containing = tip.offsetParent;
    const ancestors = [];
    for (let node = containing; node; node = node.parentElement) ancestors.push(node);
    synchronization(ancestors);
    const box = tip.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const left = viewport?.offsetLeft ?? 0, top = viewport?.offsetTop ?? 0;
    const bounds = {
      left, top, right: left + (viewport?.width ?? view.innerWidth),
      bottom: top + (viewport?.height ?? view.innerHeight),
    };
    for (const element of ancestors) {
      const style = view.getComputedStyle(element);
      if (!clips.has(style.overflowX) && !clips.has(style.overflowY)) continue;
      const rect = element.getBoundingClientRect();
      const scaleX = rect.width / element.offsetWidth || 1;
      const scaleY = rect.height / element.offsetHeight || 1;
      if (clips.has(style.overflowX)) {
        bounds.left = Math.max(bounds.left, rect.left + element.clientLeft * scaleX);
        bounds.right = Math.min(bounds.right, rect.left + (element.clientLeft + element.clientWidth) * scaleX);
      }
      if (clips.has(style.overflowY)) {
        bounds.top = Math.max(bounds.top, rect.top + element.clientTop * scaleY);
        bounds.bottom = Math.min(bounds.bottom, rect.top + (element.clientTop + element.clientHeight) * scaleY);
      }
    }
    const position = (start, width, min, max, startAligned = false) => {
      const inset = Math.min(8, Math.max(0, (max - min - width) / 2));
      if (startAligned && (start < min + inset || start + width > max - inset)) return min + inset;
      return Math.max(min + inset, Math.min(start, max - inset - width));
    };
    const scaled = containing?.getBoundingClientRect();
    const scaleX = scaled?.width / containing?.offsetWidth || 1;
    const scaleY = scaled?.height / containing?.offsetHeight || 1;
    const dx = (position(box.left, box.width, bounds.left, bounds.right,
      bounds.left > left || bounds.right < left + (viewport?.width ?? view.innerWidth)) - box.left) / scaleX;
    const dy = (position(box.top, box.height, bounds.top, bounds.bottom) - box.top) / scaleY;
    if (dx || dy) {
      const leftOffset = tip.offsetLeft + dx, topOffset = tip.offsetTop + dy;
      tip.style.inset = `${Number(topOffset.toFixed(3))}px auto auto ${Number(leftOffset.toFixed(3))}px`;
    }
  }
  const options = {passive: true, signal: life.signal};
  view.addEventListener('resize', schedule, options);
  view.addEventListener('scroll', schedule, {...options, capture: true});
  viewport?.addEventListener('resize', schedule, options);
  viewport?.addEventListener('scroll', schedule, options);
  tips.add(tip);
  refresh();
  return {refresh, dispose() {
    if (disposed) return;
    disposed = true;
    life.abort();
    if (frame !== null) view.cancelAnimationFrame(frame);
    observer.disconnect();
    restore();
    tips.delete(tip);
  }};
}
