const liveTargets = new WeakSet();
const fieldNames = {
  text: ['text'],
  metric: ['source', 'label', 'suffix'],
  range: ['id', 'label', 'min', 'max', 'step', 'value'],
  select: ['id', 'label', 'options', 'value'],
  toggle: ['id', 'label', 'value'],
  action: ['id', 'label'],
};
let sequence = 0;

function record(value, keys) {
  if (!value || typeof value !== 'object' || ![null, Object.prototype].includes(Object.getPrototypeOf(value))) {
    throw new TypeError('Expected plain object');
  }
  const result = Object.create(null);
  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!keys.includes(key) || !descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) {
      throw new TypeError('Unknown or unsafe field: ' + String(key));
    }
    result[key] = descriptor.value;
  }
  return result;
}

function dense(value, limit) {
  if (!Array.isArray(value) || value.length < 1 || value.length > limit) throw new TypeError('Invalid array length');
  if (Object.getPrototypeOf(value) !== Array.prototype || Reflect.ownKeys(value).length !== value.length + 1) {
    throw new TypeError('Invalid array');
  }
  return Array.from({ length: value.length }, (_, index) => {
    const descriptor = Object.getOwnPropertyDescriptor(value, index);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) throw new TypeError('Invalid array');
    return descriptor.value;
  });
}

function text(value, limit = 240, empty = false) {
  if (typeof value !== 'string' || value.length > limit || (!empty && !value.trim())) throw new TypeError('Invalid text');
  return value;
}

function identifier(value) {
  if (typeof value !== 'string' || !/^[a-z][a-z0-9_-]{0,39}$/u.test(value) ||
      ['prototype', 'constructor'].includes(value)) throw new TypeError('Invalid ID');
  return value;
}

function verifyValue(control, value) {
  if (control.type === 'range') {
    if (!Number.isInteger(value) || value < control.min || value > control.max ||
        (value - control.min) % control.step !== 0) throw new TypeError('Value outside range');
  } else if (control.type === 'select') {
    if (!control.options.some(item => item.value === value)) throw new TypeError('Unknown option');
  } else if (typeof value !== 'boolean') throw new TypeError('Invalid control value');
  return value;
}

function blockModel(block, ids) {
  const descriptor = block && Object.getOwnPropertyDescriptor(block, 'type');
  const type = descriptor && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
  if (!Object.hasOwn(fieldNames, type)) throw new TypeError('Unknown block type');
  const input = record(block, ['type', ...fieldNames[type]]);
  if (type === 'text') return { type, text: text(input.text, 1600) };
  const label = text(input.label);
  if (type === 'metric') return { type, label, source: identifier(input.source), suffix: text(input.suffix ?? '', 32, true) };
  const id = identifier(input.id);
  if (ids.has(id)) throw new TypeError('Duplicate ID');
  ids.set(id, type);
  if (type === 'action') return { type, id, label };
  let control = { type, id, label };
  if (type === 'range') {
    const { min, max, step } = input;
    if (![min, max, step].every(item => Number.isInteger(item) && Math.abs(item) <= 1000000) ||
        min >= max || step <= 0 || (max - min) % step !== 0) throw new TypeError('Invalid range');
    control = { ...control, min, max, step };
  }
  if (type === 'select') {
    const values = new Set();
    const options = dense(input.options, 30).map(raw => {
      const item = record(raw, ['value', 'label']);
      const value = text(item.value, 80);
      if (values.has(value)) throw new TypeError('Duplicate option');
      values.add(value);
      return Object.freeze({ value, label: text(item.label) });
    });
    control.options = Object.freeze(options);
  }
  control.value = verifyValue(control, input.value);
  return control;
}

export function validateLayout(input) {
  const top = record(input, ['schema', 'title', 'sections']);
  if (top.schema !== 1) throw new TypeError('Unsupported schema');
  const title = text(top.title);
  const ids = new Map();
  let total = 0;
  const sections = dense(top.sections, 12).map(item => {
    const section = record(item, ['title', 'blocks']);
    const heading = text(section.title);
    const blocks = dense(section.blocks, 30).map(block => Object.freeze(blockModel(block, ids)));
    total += blocks.length;
    if (total > 100) throw new TypeError('Too many blocks');
    return Object.freeze({ title: heading, blocks: Object.freeze(blocks) });
  });
  for (const { blocks } of sections) {
    for (const block of blocks) {
      if (block.type === 'metric' && (!ids.has(block.source) || ids.get(block.source) === 'action')) {
        throw new TypeError('Unknown metric source');
      }
    }
  }
  return Object.freeze({ schema: 1, title, sections: Object.freeze(sections) });
}

function element(doc, tag, content, attrs = {}) {
  const node = doc.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
  if (content !== undefined) node.textContent = content;
  return node;
}

function controlId(doc) {
  let value;
  do value = 'iseo-composition-control-' + (++sequence);
  while (doc.getElementById(value));
  return value;
}

export function mountLayout(output, input, { onChange, onAction } = {}) {
  const doc = output?.ownerDocument;
  if (!doc?.defaultView || output.nodeType !== 1 || liveTargets.has(output) ||
      [onChange, onAction].some(cb => cb !== undefined && typeof cb !== 'function')) throw new TypeError('Invalid mount');
  const data = validateLayout(input);
  const life = new doc.defaultView.AbortController();
  const layers = new Map();
  const values = new Map();
  const projections = new Map();
  const box = element(doc, 'div', undefined, { class: 'iseo-composition' });
  box.append(element(doc, 'h2', data.title));
  let disposed = false;
  let notifying = false;

  function snapshot() { return Object.freeze(Object.fromEntries(values)); }
  function call(fn, ...args) {
    if (!fn) return;
    notifying = true;
    try { fn(...args, snapshot()); } finally { notifying = false; }
  }

  function sync(key) {
    const { control, block } = layers.get(key);
    const value = values.get(key);
    if (block.type === 'toggle') control.checked = value;
    else control.value = String(value);
    for (const { node, suffix } of projections.get(key) ?? []) {
      const display = typeof value === 'boolean' ? (value ? 'On' : 'Off') : String(value);
      node.textContent = suffix ? display + ' ' + suffix : display;
    }
  }

  function createField(block) {
    const id = controlId(doc);
    const container = element(doc, 'div', undefined, { class: 'iseo-composition-field' });
    const label = element(doc, 'label', block.label, { for: id });
    let control;
    if (block.type === 'range') {
      const { min, max, step } = block;
      control = element(doc, 'input', undefined, { id, type: 'range', class: 'iseo-range', min, max, step, 'data-control': block.id });
    } else if (block.type === 'select') {
      control = element(doc, 'select', undefined, { id, class: 'iseo-select', 'data-control': block.id });
      for (const item of block.options) control.append(element(doc, 'option', item.label, { value: item.value }));
    } else {
      control = element(doc, 'input', undefined, { id, type: 'checkbox', class: 'iseo-check', 'data-control': block.id });
    }
    container.append(label, control);
    values.set(block.id, block.value);
    layers.set(block.id, { control, block });
    control.addEventListener(block.type === 'range' ? 'input' : 'change', () => {
      const value = block.type === 'toggle' ? control.checked : block.type === 'range' ? control.valueAsNumber : control.value;
      values.set(block.id, verifyValue(block, value));
      sync(block.id);
      call(onChange, block.id, value);
    }, { signal: life.signal });
    return container;
  }

  function createBlock(block) {
    if (block.type === 'text') return element(doc, 'p', block.text);
    if (block.type === 'metric') {
      const parent = element(doc, 'div', undefined, { class: 'iseo-composition-metric' });
      const node = element(doc, 'strong');
      if (!projections.has(block.source)) projections.set(block.source, []);
      projections.get(block.source).push({ node, suffix: block.suffix });
      parent.append(element(doc, 'span', block.label), node);
      return parent;
    }
    if (block.type === 'action') {
      const button = element(doc, 'button', block.label, { type: 'button', class: 'iseo-button' });
      button.disabled = !onAction;
      button.addEventListener('click', () => call(onAction, block.id), { signal: life.signal });
      return button;
    }
    return createField(block);
  }

  for (const section of data.sections) {
    const parent = element(doc, 'section');
    parent.append(element(doc, 'h3', section.title));
    for (const block of section.blocks) parent.append(createBlock(block));
    box.append(parent);
  }
  for (const key of values.keys()) sync(key);
  output.append(box);
  liveTargets.add(output);
  return Object.freeze({
    snapshot,
    setValue(key, value) {
      if (disposed || notifying) throw new TypeError('Layout unavailable');
      const entry = layers.get(key);
      if (!entry) throw new TypeError('Unknown control');
      values.set(key, verifyValue(entry.block, value));
      sync(key);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      life.abort();
      box.remove();
      liveTargets.delete(output);
    },
  });
}
