const mounted = new WeakMap();

export function normalizeSearch(value) {
  return String(value ?? '').normalize('NFKC').toLowerCase().trim();
}

function defaultText(item) {
  return item.textContent;
}

function defaultCount(count) {
  return `${count} results`;
}

function invalidList() {
  return new TypeError('Invalid filter list');
}

function checkTargets(input, items, status, emptyState) {
  const doc = input?.ownerDocument;
  if (!doc?.defaultView || input.tagName !== 'INPUT' || mounted.has(input)) throw invalidList();
  if (status?.ownerDocument !== doc || (emptyState && emptyState.ownerDocument !== doc)) throw invalidList();
  if (!Array.isArray(items)) throw invalidList();
  const seen = new Set();
  for (const item of items) {
    if (item?.ownerDocument !== doc || seen.has(item)) throw invalidList();
    seen.add(item);
  }
}

export function mountFilterList(input, {
  items, status, emptyState, text = defaultText, formatCount = defaultCount,
} = {}) {
  checkTargets(input, items, status, emptyState);
  if (typeof text !== 'function' || typeof formatCount !== 'function') throw invalidList();

  const entries = [...items].map(element => ({
    element,
    initiallyHidden: element.hidden,
    label: normalizeSearch(text(element)),
  }));
  const initialStatus = status.textContent;
  const emptyWasHidden = emptyState?.hidden;
  let count = 0;
  let disposed = false;

  function refresh() {
    if (disposed) return count;
    const query = normalizeSearch(input.value);
    const terms = query ? query.split(/\s+/u) : [];
    let visible = 0;
    for (const { element, label } of entries) {
      const matches = terms.every(term => label.includes(term));
      element.hidden = !matches;
      visible += Number(matches);
    }
    count = visible;
    status.textContent = formatCount(visible);
    if (emptyState) emptyState.hidden = visible !== 0;
    return visible;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    input.removeEventListener('input', refresh);
    mounted.delete(input);
    for (const { element, initiallyHidden } of entries) element.hidden = initiallyHidden;
    status.textContent = initialStatus;
    if (emptyState) emptyState.hidden = emptyWasHidden;
  }

  const controller = { get count() { return count; }, refresh, dispose };
  mounted.set(input, controller);
  try {
    refresh();
    input.addEventListener('input', refresh);
  } catch (error) {
    try {
      dispose();
    } finally {
      throw error;
    }
  }
  return controller;
}
