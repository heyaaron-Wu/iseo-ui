
import { appendValues, chinese, element, nativeTable } from './data-dom.mjs';

export function createGrid(config) {
  const { columns: definitions, rows: inputs, pageSize = 25 } = config ?? {};
  if (!Array.isArray(definitions) || definitions.length < 1 || definitions.length > 12 ||
      !Array.isArray(inputs) || inputs.length > 10000) throw new TypeError('Invalid grid');
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) throw new RangeError('Invalid page size');
  const byId = new Map();
  const columns = Object.freeze(Array.from(definitions, column => {
    if (typeof column?.id !== 'string' || !column.id.trim() || typeof column.label !== 'string' ||
        !column.label.trim() || !['text', 'number'].includes(column.kind)) throw new TypeError('Invalid column');
    if (byId.has(column.id)) throw new TypeError('Duplicate column');
    const value = Object.freeze({ id: column.id, label: column.label, kind: column.kind });
    byId.set(value.id, value);
    return value;
  }));
  const ids = new Set();
  const rows = Array.from(inputs, row => {
    if (typeof row?.id !== 'string' || !row.id.trim()) throw new TypeError('Invalid row');
    if (ids.has(row.id)) throw new TypeError('Duplicate row');
    ids.add(row.id);
    const entries = columns.map(({ id, kind }) => {
      const cell = row.cells?.[id];
      if (kind === 'text' ? typeof cell !== 'string' : !Number.isFinite(cell)) throw new TypeError('Invalid cell');
      return [id, cell];
    });
    return Object.freeze({ id: row.id, cells: Object.freeze(Object.fromEntries(entries)) });
  });
  const normalized = rows.map(row => columns.map(column => String(row.cells[column.id]).toLowerCase()));
  let query = '', sort = null, direction = 'asc', page = 0, disposed = false;
  const subscribers = new Set();
  const assertActive = () => { if (disposed) throw new Error('Grid disposed'); };
  function snapshot() {
    const search = query.trim().toLowerCase();
    const visible = search ? rows.filter((row, index) => normalized[index].some(value => value.includes(search))) : [...rows];
    if (sort) {
      const col = byId.get(sort);
      const sign = direction === 'asc' ? 1 : -1;
      visible.sort((left, right) => {
        const a = left.cells[sort], b = right.cells[sort];
        return sign * (col.kind === 'number' ? a - b : a.localeCompare(b));
      });
    }
    const pages = Math.max(1, Math.ceil(visible.length / pageSize));
    return Object.freeze({ query, sort, direction, page, pages, total: visible.length,
      rows: Object.freeze(visible.slice(page * pageSize, (page + 1) * pageSize)) });
  }
  function notify() {
    const view = snapshot();
    for (const fn of subscribers) fn(view);
  }
  return {
    columns,
    snapshot,
    setQuery(value) {
      assertActive();
      if (typeof value !== 'string' || value.length > 200) throw new TypeError('Invalid query');
      query = value; page = 0; notify();
    },
    sortBy(id) {
      assertActive();
      if (!byId.has(id)) throw new RangeError('Unknown column');
      direction = sort === id && direction === 'asc' ? 'desc' : 'asc';
      sort = id; page = 0; notify();
    },
    setPage(value) {
      assertActive();
      if (!Number.isInteger(value) || value < 0 || value >= snapshot().pages) throw new RangeError('Invalid page');
      page = value; notify();
    },
    subscribe(fn) {
      assertActive();
      if (typeof fn !== 'function') throw new TypeError('Invalid subscriber');
      subscribers.add(fn);
      return () => { subscribers.delete(fn); };
    },
    dispose() { disposed = true; subscribers.clear(); },
  };
}

const ownedMounts = new WeakSet();
export function mountGrid(output, state, { caption, locale = 'en-US' } = {}) {
  const doc = output?.ownerDocument;
  if (!doc || !state?.subscribe || ownedMounts.has(output)) throw new TypeError('Invalid grid mount');
  const localized = chinese(locale);
  caption ??= localized ? '数据表' : 'Data table';
  const host = element(doc, 'div', undefined, { class: 'iseo-grid' });
  const search = element(doc, 'input', undefined, { type: 'search', maxlength: 200 });
  const label = element(doc, 'label', localized ? '筛选数据 ' : 'Filter rows ');
  label.append(search);
  const view = element(doc, 'div', undefined, { class: 'iseo-grid-scroll', tabindex: 0, role: 'region', 'aria-label': caption });
  const table = nativeTable(doc, caption, []);
  const sortHeaders = new Map();
  for (const column of state.columns) {
    const col = element(doc, 'th', undefined, { scope: 'col' });
    col.append(element(doc, 'button', column.label, { type: 'button', 'data-column': column.id }));
    table.tHead.rows[0].append(col);
    sortHeaders.set(column.id, col);
  }
  const body = table.createTBody();
  view.append(table);
  const footer = element(doc, 'div', undefined, { class: 'iseo-grid-footer' });
  const previous = element(doc, 'button', localized ? '上一页' : 'Previous', { type: 'button' });
  const next = element(doc, 'button', localized ? '下一页' : 'Next', { type: 'button' });
  const summary = element(doc, 'span', undefined, { role: 'status' });
  footer.append(previous, summary, next);
  host.append(label, view, footer);
  const numbers = new Intl.NumberFormat(locale, { maximumFractionDigits: 20 });
  function draw(snapshot) {
    const { page, pages, total, sort, direction, rows, query } = snapshot;
    if (search.value !== query) search.value = query;
    for (const [id, column] of sortHeaders) {
      if (id === sort) column.setAttribute('aria-sort', direction === 'asc' ? 'ascending' : 'descending');
      else column.removeAttribute('aria-sort');
    }
    if (rows.length) {
      appendValues(doc, body, rows.map(row => state.columns.map(column => {
        const value = row.cells[column.id];
        return column.kind === 'number' ? numbers.format(value) : value;
      })));
    } else {
      const empty = element(doc, 'tr');
      empty.append(element(doc, 'td', localized ? '没有匹配的数据' : 'No matching rows', { colspan: state.columns.length }));
      body.replaceChildren(empty);
    }
    previous.disabled = page === 0;
    next.disabled = page + 1 >= pages;
    summary.textContent = localized ? '共 ' + total + ' 条 · 第 ' + (page + 1) + '/' + pages + ' 页'
      : total + ' rows · Page ' + (page + 1) + ' of ' + pages;
  }
  function onClick(event) {
    if (event.target === previous) state.setPage(state.snapshot().page - 1);
    else if (event.target === next) state.setPage(state.snapshot().page + 1);
    else if (event.target.dataset?.column) state.sortBy(event.target.dataset.column);
  }
  const onInput = () => state.setQuery(search.value);
  draw(state.snapshot());
  output.replaceChildren(host);
  search.addEventListener('input', onInput);
  host.addEventListener('click', onClick);
  ownedMounts.add(output);
  const stop = state.subscribe(draw);
  return {
    dispose() {
      if (!ownedMounts.has(output)) return;
      stop();
      search.removeEventListener('input', onInput);
      host.removeEventListener('click', onClick);
      host.remove();
      ownedMounts.delete(output);
    },
  };
}
