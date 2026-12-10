export const codeCopyLabels = Object.freeze({
  select: 'Select code',
  manualLabel: 'Code for manual copying',
  close: 'Close',
  again: 'Select code again when needed',
  selected: 'Code selected; press Ctrl/Cmd+C or use the system Copy menu',
  manual: 'Select text in the code block and use the system Copy menu',
  requested: 'Copy request completed; verify by pasting. If empty, select code and copy manually.',
  pending: 'Requesting copy…',
  temporaryLabel: 'Temporary code copy field',
});

const mounted = new WeakSet();

function focus(element) {
  if (element?.isConnected) element.focus({ preventScroll: true });
}

export function copyTextBySelection(doc, text, label = codeCopyLabels.temporaryLabel) {
  if (!doc?.body || typeof text !== 'string' || typeof doc.execCommand !== 'function') return false;
  const previous = doc.activeElement;
  const selection = doc.getSelection();
  const ranges = Array.from({ length: selection?.rangeCount ?? 0 }, (_, index) => selection.getRangeAt(index).cloneRange());
  const field = doc.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.setAttribute('aria-label', label);
  Object.assign(field.style, { position: 'fixed', top: '0', left: '0', width: '1px', height: '1px', opacity: '0' });
  doc.body.append(field);
  try {
    focus(field);
    field.select();
    field.setSelectionRange(0, field.value.length);
    return Boolean(doc.execCommand('copy'));
  } catch {
    return false;
  } finally {
    field.remove();
    focus(previous);
    if (selection && ranges.length) {
      selection.removeAllRanges();
      for (const range of ranges) selection.addRange(range);
    }
  }
}

export function mountCodeCopy(button, pre, status, { id = pre?.id, labels } = {}) {
  const doc = button?.ownerDocument;
  const code = pre?.querySelector?.('code');
  if (!doc?.defaultView || button.tagName !== 'BUTTON' || !code || mounted.has(button) ||
      pre.ownerDocument !== doc || status?.ownerDocument !== doc || typeof id !== 'string' || !id) {
    throw new TypeError('Invalid code copy');
  }
  const phrases = { ...codeCopyLabels, ...labels };
  const original = { text: status.textContent, method: button.getAttribute('data-copy-method'), state: button.getAttribute('data-copy-state') };
  const life = new doc.defaultView.AbortController();
  const selectButton = doc.createElement('button');
  selectButton.type = 'button';
  selectButton.className = 'plain';
  selectButton.dataset.select37 = id;
  selectButton.textContent = phrases.select;
  let panel;
  let manualField;
  let disposed = false;
  let requestId = 0;

  function removePanel() {
    panel?.remove();
    panel = manualField = undefined;
  }

  function select() {
    if (disposed) return;
    requestId += 1;
    if (!panel) {
      panel = doc.createElement('div');
      panel.className = 'copy37-panel';
      manualField = doc.createElement('textarea');
      for (const [key, value] of Object.entries({
        readonly: '', rows: '6', wrap: 'off', spellcheck: 'false', dir: 'ltr',
        'aria-label': phrases.manualLabel, 'data-manual37': id,
      })) manualField.setAttribute(key, value);
      const close = doc.createElement('button');
      close.type = 'button';
      close.className = 'plain';
      close.textContent = phrases.close;
      const dismiss = () => {
        panel.hidden = true;
        button.dataset.copyState = 'manual';
        focus(selectButton);
        status.textContent = phrases.again;
      };
      close.addEventListener('click', dismiss);
      panel.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        event.preventDefault();
        dismiss();
      });
      panel.append(manualField, close);
      pre.after(panel);
    }
    panel.hidden = false;
    manualField.value = code.textContent;
    focus(manualField);
    manualField.select();
    manualField.setSelectionRange(0, manualField.value.length);
    const selected = manualField.selectionStart === 0 && manualField.selectionEnd === manualField.value.length;
    delete button.dataset.copyMethod;
    button.dataset.copyState = selected ? 'selected' : 'manual';
    status.textContent = selected ? phrases.selected : phrases.manual;
  }

  function success(method) {
    button.dataset.copyMethod = method;
    button.dataset.copyState = 'requested';
    status.textContent = phrases.requested;
  }

  async function copy() {
    const request = ++requestId;
    const text = code.textContent;
    delete button.dataset.copyMethod;
    delete button.dataset.copyState;
    if (copyTextBySelection(doc, text, phrases.temporaryLabel)) {
      success('selection');
      return;
    }
    button.dataset.copyState = 'pending';
    status.textContent = phrases.pending;
    try {
      const clipboard = doc.defaultView.navigator.clipboard;
      if (!clipboard?.writeText) throw new Error('Clipboard unavailable');
      await clipboard.writeText(text);
      if (!disposed && requestId === request) success('async');
    } catch {
      if (!disposed && requestId === request) select();
    }
  }

  mounted.add(button);
  button.after(selectButton);
  button.addEventListener('click', copy, { signal: life.signal });
  selectButton.addEventListener('click', select, { signal: life.signal });
  function restore(name, value) {
    if (value === null) button.removeAttribute(name);
    else button.setAttribute(name, value);
  }
  return {
    select,
    dispose() {
      if (disposed) return;
      disposed = true;
      life.abort();
      if (panel?.contains(doc.activeElement)) focus(button);
      removePanel();
      selectButton.remove();
      restore('data-copy-method', original.method);
      restore('data-copy-state', original.state);
      status.textContent = original.text;
      mounted.delete(button);
    },
  };
}
