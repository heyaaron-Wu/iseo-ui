import { appendValues, chinese, element, nativeTable } from './data-dom.mjs';

const chartOwners = new WeakSet();
const svgNamespace = 'http://www.w3.org/2000/svg';
const bounds = { left: 58, width: 278, upper: 12, lower: 154 };
const svgNode = (doc, tag, attributes, text) => {
  const node = doc.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
};

export function createSeries(data) {
  if (!data || typeof data.label !== 'string' || !data.label.trim() ||
      (data.unit !== undefined && typeof data.unit !== 'string') ||
      !Array.isArray(data.points) || data.points.length < 1 || data.points.length > 100) {
    throw new RangeError('Invalid series');
  }
  let min = 0;
  let max = 0;
  const points = Array.from(data.points, point => {
    if (typeof point?.label !== 'string' || !point.label.trim() || !Number.isFinite(point.value) ||
        Math.abs(point.value) > 1e12) throw new RangeError('Invalid point');
    min = Math.min(min, point.value);
    max = Math.max(max, point.value);
    return Object.freeze({ label: point.label, value: point.value });
  });
  return Object.freeze({ label: data.label, unit: data.unit ?? '', points: Object.freeze(points), min, max: min === 0 && max === 0 ? 1 : max });
}

function graphics(doc, model, kind, format) {
  const graphic = svgNode(doc, 'svg', { viewBox: '0 0 360 180', 'aria-hidden': true, focusable: false });
  const { min, max, points } = model;
  const step = bounds.width / points.length;
  const x = index => bounds.left + (index + 0.5) * bounds.width / points.length;
  const y = value => bounds.lower - (value - min) * (bounds.lower - bounds.upper) / (max - min);
  const label = (text, px, py, anchor) => svgNode(doc, 'text',
    { x: px, y: py, 'text-anchor': anchor, class: 'iseo-series-label' }, text);
  const ticks = min < 0 && max > 0 ? [min, 0, max] : [min, max];
  for (const tick of ticks) {
    const py = y(tick);
    graphic.append(svgNode(doc, 'line',
      { x1: bounds.left, x2: bounds.left + bounds.width, y1: py, y2: py, class: 'iseo-series-axis' }),
    label(format.format(tick), 53, py + 3, 'end'));
  }

  if (kind === 'line') {
    const positions = points.map((point, index) => [x(index), y(point.value)]);
    graphic.append(svgNode(doc, 'polyline', {
      points: positions.map(pair => pair.join(',')).join(' '), class: 'iseo-series-line',
    }));
    for (const [cx, cy] of positions) graphic.append(svgNode(doc, 'circle', { cx, cy, r: 3, class: 'iseo-series-point' }));
  } else {
    const width = Math.min(32, step * 0.68);
    const baseline = y(0);
    points.forEach((point, index) => {
      const end = y(point.value);
      graphic.append(svgNode(doc, 'rect', {
        x: x(index) - width / 2, y: Math.min(baseline, end), width, height: Math.abs(baseline - end),
        rx: 1, class: 'iseo-series-bar',
      }));
    });
  }

  const last = points.length - 1;
  const indexes = [...new Set([0, Math.floor(last / 2), last])];
  for (const index of indexes) {
    const name = points[index].label;
    graphic.append(label(name.length > 7 ? name.slice(0, 6) + '…' : name, x(index), 171, 'middle'));
  }
  return graphic;
}

function kindValue(value) {
  if (!['bar', 'line'].includes(value)) throw new TypeError('Invalid chart kind');
  return value;
}

export function mountSeriesChart(output, data, { kind: initialKind = 'line', locale = 'en-US' } = {}) {
  const doc = output?.ownerDocument;
  if (!doc || chartOwners.has(output)) throw new TypeError('Invalid chart host');
  let model = createSeries(data);
  let kind = kindValue(initialKind);
  const zh = chinese(locale);
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 });
  const figure = element(doc, 'figure', undefined, { class: 'iseo-series' });
  const caption = element(doc, 'figcaption');
  const details = element(doc, 'details');
  details.append(element(doc, 'summary', zh ? '查看数据表' : 'View data table'));
  let chart;
  let dataTable;
  let disposed = false;
  figure.append(caption, details);

  function draw() {
    const { label, min, max, points, unit } = model;
    const start = points[0].label;
    const end = points.at(-1).label;
    const unitText = unit ? (zh ? '（' + unit + '）' : ' (' + unit + ')') : '';
    caption.textContent = zh
      ? label + unitText + '：纵轴范围 ' + format.format(min) + ' 至 ' + format.format(max) + '；' + start + '至' + end + '，各类别等距排列。'
      : label + unitText + ' — scale ' + format.format(min) + ' to ' + format.format(max) + '; ' + start + ' to ' + end + '. Equal category spacing.';
    const next = graphics(doc, model, kind, format);
    if (chart) chart.replaceWith(next);
    else figure.insertBefore(next, details);
    chart = next;
    const table = nativeTable(doc, label, [zh ? '类别' : 'Category', (zh ? '数值' : 'Value') + unitText]);
    appendValues(doc, table.createTBody(), points.map(point => [point.label, format.format(point.value)]), true);
    if (dataTable) dataTable.replaceWith(table);
    else details.append(table);
    dataTable = table;
  }

  const active = () => { if (disposed) throw new Error('Series disposed'); };
  draw();
  output.replaceChildren(figure);
  chartOwners.add(output);
  return {
    get kind() { return kind; },
    setKind(next) { active(); kind = kindValue(next); draw(); },
    update(next) { active(); model = createSeries(next); draw(); },
    dispose() { if (!disposed) { disposed = true; figure.remove(); chartOwners.delete(output); } },
  };
}
