const controllers = new WeakSet();

export function mountConditionalForm(form, { rules = [], onSubmit } = {}) {
  const doc = form?.ownerDocument;
  const view = doc?.defaultView;
  if (!view || form.tagName !== 'FORM' || controllers.has(form) ||
      typeof onSubmit !== 'function' || !Array.isArray(rules)) throw new TypeError('Invalid conditional form');
  const groups = new Set();
  const bindings = rules.map(rule => {
    const controller = typeof rule?.controller === 'string' ? form.elements.namedItem(rule.controller) : null;
    const { group, equals } = rule ?? {};
    if (!controller || !['INPUT', 'SELECT'].includes(controller.tagName) || controller.form !== form ||
        (controller.tagName === 'INPUT' && ['radio', 'checkbox'].includes(controller.type)) ||
        group?.tagName !== 'FIELDSET' || !form.contains(group) || group.form !== form || typeof equals !== 'string' ||
        groups.has(group) || group.querySelector('legend input, legend select, legend textarea, legend button')) {
      throw new TypeError('Invalid conditional rule');
    }
    groups.add(group);
    return { controller, group, equals, hidden: group.hidden, disabled: group.disabled };
  });
  for (const { controller, group } of bindings) {
    if ([...groups].some(other => other.contains(controller) || (other !== group && other.contains(group)))) {
      throw new TypeError('Invalid nested rule');
    }
  }
  let disposed = false;
  let reset = null;
  function refresh() {
    if (disposed) return;
    for (const { controller, group, equals, disabled } of bindings) {
      const active = controller.value === equals;
      group.hidden = !active;
      group.disabled = disabled || !active;
    }
  }
  function onReset() {
    if (reset !== null) view.clearTimeout(reset);
    reset = view.setTimeout(() => { reset = null; refresh(); }, 0);
  }
  function receive(event) {
    event.preventDefault();
    if (form.checkValidity()) onSubmit(new view.FormData(form), event.submitter ?? null);
  }
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  form.addEventListener('reset', onReset);
  form.addEventListener('submit', receive);
  controllers.add(form);
  refresh();
  return {
    refresh,
    dispose() {
      if (disposed) return;
      disposed = true;
      if (reset !== null) view.clearTimeout(reset);
      for (const [event, listener] of [['input', refresh], ['change', refresh], ['reset', onReset], ['submit', receive]]) {
        form.removeEventListener(event, listener);
      }
      controllers.delete(form);
      for (const { group, hidden, disabled } of bindings) {
        group.hidden = hidden;
        group.disabled = disabled;
      }
    },
  };
}
