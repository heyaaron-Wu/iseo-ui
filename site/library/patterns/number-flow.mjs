const mounted = new WeakSet();
const validDuration = ms => Number.isFinite(ms) && ms >= 0 && ms <= 800;

export function mountNumberFlow(root, {initial = 0, locale, format = {}, duration = 220} = {}) {
  const doc = root?.ownerDocument;
  const view = doc?.defaultView;
  if (!view || mounted.has(root) || !Number.isFinite(initial) || !validDuration(duration)) {
    throw new TypeError('Invalid number flow');
  }
  const formatter = new Intl.NumberFormat(locale, format);
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const accessible = doc.createElement('span');
  const visual = doc.createElement('span');
  const animations = new Set();
  let value = initial;
  let disposed = false;
  let glyphs = [];
  accessible.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  visual.className = 'iseo-number-visual';
  visual.setAttribute('aria-hidden', 'true');
  root.replaceChildren(accessible, visual);
  function clear() {
    for (const active of animations) active.cancel();
    animations.clear();
  }
  function show(direction) {
    clear();
    const formatted = formatter.format(value);
    accessible.textContent = formatted;
    const next = Array.from(formatted);
    const row = doc.createDocumentFragment();
    for (const [index, character] of next.entries()) {
      const slot = doc.createElement('span');
      slot.className = 'iseo-number-slot';
      slot.textContent = character;
      row.append(slot);
      const previous = glyphs[index + glyphs.length - next.length];
      if (direction && duration && !reduced.matches && previous !== character && typeof slot.animate === 'function') {
        const animation = slot.animate(
          [{transform: `translateY(${direction * 65}%)`, opacity: 0.35}, {transform: 'none', opacity: 1}],
          {duration, easing: 'cubic-bezier(.2,.7,.2,1)'},
        );
        animations.add(animation);
        animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
      }
    }
    visual.replaceChildren(row);
    glyphs = next;
  }
  show(0);
  const onReduction = () => { if (reduced.matches) clear(); };
  reduced.addEventListener('change', onReduction);
  mounted.add(root);
  return {get value() { return value; }, set(next) {
    if (disposed || !Number.isFinite(next)) return false;
    if (next === value) return true;
    const direction = Math.sign(next - value);
    value = next;
    show(direction);
    return true;
  }, setDuration(next) {
    if (!validDuration(next)) throw new RangeError('Invalid duration');
    duration = next;
    if (!duration) clear();
  }, dispose() {
    if (disposed) return;
    disposed = true;
    reduced.removeEventListener('change', onReduction);
    clear();
    mounted.delete(root);
  }};
}
