const mounted = new WeakSet();

function restore(element, name, value) {
  if (value === null) element.removeAttribute(name);
  else element.setAttribute(name, value);
}

export function mountListExpansion(button, list, { expand = 'Show all', collapse = 'Show less', auto = false } = {}) {
  const doc = button?.ownerDocument;
  if (!doc?.defaultView || button.tagName !== 'BUTTON' || list?.ownerDocument !== doc || !list.id || mounted.has(button)) {
    throw new TypeError('Invalid list expansion');
  }
  const initial = {
    open: button.getAttribute('aria-expanded'),
    controls: button.getAttribute('aria-controls'),
    hidden: button.hidden,
    label: button.textContent,
    expanded: list.getAttribute('data-expanded'),
  };
  let open = false;
  let disposed = false;
  let able = true;

  function paint() {
    list.dataset.expanded = String(open);
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? collapse : expand;
    if (auto) button.hidden = !able;
  }

  function refresh() {
    if (disposed || !auto) return;
    list.dataset.expanded = 'false';
    able = list.scrollHeight > list.clientHeight;
    if (!able) open = false;
    paint();
  }

  function set(value) {
    if (disposed) return open;
    open = Boolean(value) && able;
    paint();
    return open;
  }

  const click = () => set(!open);
  const observer = auto && typeof doc.defaultView.ResizeObserver === 'function'
    ? new doc.defaultView.ResizeObserver(refresh) : null;
  mounted.add(button);
  button.setAttribute('aria-controls', list.id);
  paint();
  refresh();
  observer?.observe(list);
  button.addEventListener('click', click);
  return {
    get open() { return open; },
    set,
    refresh,
    dispose() {
      if (disposed) return;
      disposed = true;
      observer?.disconnect();
      button.removeEventListener('click', click);
      mounted.delete(button);
      button.textContent = initial.label;
      button.hidden = initial.hidden;
      restore(button, 'aria-expanded', initial.open);
      restore(button, 'aria-controls', initial.controls);
      restore(list, 'data-expanded', initial.expanded);
    },
  };
}
