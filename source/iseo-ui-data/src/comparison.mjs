
import { appendValues, element, nativeTable } from './data-dom.mjs';

function text(value, name, { empty = false } = {}) {
  if (typeof value !== 'string' || (!empty && !value.trim())) throw new TypeError('Invalid ' + name);
  return value;
}

export function createComparison(options) {
  const { metrics: inputMetrics, rows: inputRows, initial } = options ?? {};
  if (!Array.isArray(inputMetrics) || inputMetrics.length < 1 || inputMetrics.length > 24 ||
      !Array.isArray(inputRows) || inputRows.length < 1 || inputRows.length > 100) throw new RangeError('Invalid comparison dimensions');
  const byId = new Map();
  const metrics = Object.freeze(Array.from(inputMetrics, metric => {
    const id = text(metric?.id, 'metric');
    if (byId.has(id)) throw new TypeError('Duplicate metric');
    const label = text(metric.label, 'label');
    const unit = text(metric.unit, 'unit', { empty: true });
    if (!Number.isInteger(metric.digits) || metric.digits < 0 || metric.digits > 6) throw new RangeError('Invalid precision');
    const item = Object.freeze({ id, label, unit, digits: metric.digits });
    byId.set(id, item);
    return item;
  }));
  const seen = new Set();
  const rows = Array.from(inputRows, row => {
    const id = text(row?.id, 'row');
    if (seen.has(id)) throw new TypeError('Duplicate row');
    seen.add(id);
    const values = Object.create(null);
    for (const { id: metric } of metrics) {
      const value = row.values?.[metric];
      if (!Number.isFinite(value) || value < 0 || value > 1e12) throw new RangeError('Expected finite non-negative value');
      values[metric] = value;
    }
    return { id, label: text(row.label, 'label'), values };
  });
  let current = initial ?? metrics[0].id;
  if (!byId.has(current)) throw new RangeError('Unknown metric');
  const subscribers = new Set();
  let disposed = false;
  function snapshot() {
    const maximum = Math.max(...rows.map(row => row.values[current]));
    const visible = rows.map(row => {
      const value = row.values[current];
      return Object.freeze({ id: row.id, label: row.label, value, ratio: maximum ? value / maximum : 0 });
    });
    return Object.freeze({ metric: byId.get(current), maximum, rows: Object.freeze(visible) });
  }
  function active() { if (disposed) throw new Error('Comparison unavailable'); }
  return {
    metrics,
    get current() { return current; },
    snapshot,
    select(id) {
      active();
      if (!byId.has(id)) throw new RangeError('Unknown metric');
      if (id === current) return;
      current = id;
      const value = snapshot();
      for (const fn of subscribers) fn(value);
    },
    subscribe(fn) {
      active();
      if (typeof fn !== 'function') throw new TypeError('Invalid subscriber');
      subscribers.add(fn);
      return () => { subscribers.delete(fn); };
    },
    dispose() { disposed = true; subscribers.clear(); },
  };
}

const ownedSelects = new WeakSet();
export function mountComparison(select, output, state, { locale = 'en-US' } = {}) {
  const doc = select?.ownerDocument;
  if (!doc || select.tagName !== 'SELECT' || output?.ownerDocument !== doc ||
      !state?.subscribe || ownedSelects.has(select)) throw new TypeError('Invalid comparison mount');

  function draw({ metric, rows }) {
    const format = new Intl.NumberFormat(locale, {
      minimumFractionDigits: metric.digits,
      maximumFractionDigits: metric.digits,
    });
    const chart = element(doc, 'div', undefined, { class: 'iseo-data-chart', 'aria-hidden': true });
    const values = [];
    for (const row of rows) {
      const formatted = format.format(row.value);
      const item = element(doc, 'div', undefined, { class: 'iseo-data-row' });
      const track = element(doc, 'div', undefined, { class: 'iseo-data-track' });
      const bar = element(doc, 'div', undefined, { class: 'iseo-data-bar' });
      bar.style.width = row.ratio * 100 + '%';
      track.append(bar);
      const label = metric.unit ? formatted + ' ' + metric.unit : formatted;
      item.append(element(doc, 'span', row.label), track, element(doc, 'span', label, { class: 'iseo-data-number' }));
      chart.append(item);
      values.push([row.label, formatted]);
    }
    const title = metric.unit ? metric.label + ' (' + metric.unit + ')' : metric.label;
    const table = nativeTable(doc, metric.label, ['Item', title]);
    appendValues(doc, table.createTBody(), values, true);
    select.value = metric.id;
    output.replaceChildren(chart, table);
  }

  const choices = state.metrics.map(metric => element(doc, 'option', metric.label, { value: metric.id }));
  select.replaceChildren(...choices);
  draw(state.snapshot());
  const undo = state.subscribe(draw);
  const onChange = () => state.select(select.value);
  select.addEventListener('change', onChange);
  ownedSelects.add(select);
  return {
    dispose() {
      if (!ownedSelects.has(select)) return;
      select.removeEventListener('change', onChange);
      undo();
      ownedSelects.delete(select);
    },
  };
}
