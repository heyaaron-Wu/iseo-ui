const tabListOwners = new WeakSet();
export function mountTabs(root) {
  if (!root?.matches?.('[data-iseo-tabs]') || tabListOwners.has(root)) throw new Error('Expected an unmounted Iseo tabs root');
  const list = root.querySelector('[role="tablist"]');
  const tabs = list ? [...list.querySelectorAll('[role="tab"]')].filter(tab => tab.closest('[role="tablist"]') === list) : [];
  if (!list || !tabs.length) throw new Error('Expected a tablist');
  const panels = new Map();
  for (const tab of tabs) {
    const id = tab.getAttribute('aria-controls');
    const panel = id ? root.ownerDocument.getElementById(id) : null;
    if (!id || !panel || panel.getAttribute('role') !== 'tabpanel' || panel.getAttribute('aria-labelledby') !== tab.id) throw new Error('Invalid tab relationship');
    panels.set(tab, panel);
  }
  let disposed = false;
  const selected = () => tabs.find(tab => tab.getAttribute('aria-selected') === 'true' && !tab.disabled) || tabs[0];
  function setTabStop(target) {
    for (const tab of tabs) tab.tabIndex = tab === target ? 0 : -1;
  }
  function select(id) {
    if (disposed) return false;
    const target = tabs.find(tab => tab.id === id);
    if (!target || target.disabled) return false;
    for (const tab of tabs) {
      const active = tab === target;
      tab.setAttribute('aria-selected', String(active));
      panels.get(tab).hidden = !active;
    }
    setTabStop(target);
    return true;
  }
  function onClick(event) {
    const tab = event.target.closest?.('[role="tab"]');
    if (tab && tabs.includes(tab) && select(tab.id)) tab.focus();
  }
  function onKey(event) {
    const tab = event.target.closest?.('[role="tab"]');
    if (!tab || !tabs.includes(tab)) return;
    const vertical = list.getAttribute('aria-orientation') === 'vertical';
    const rtl = root.dir === 'rtl' || root.closest('[dir="rtl"]');
    const enabled = tabs.filter(item => !item.disabled);
    const index = enabled.indexOf(tab);
    if (index < 0) return;
    let next = index;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = enabled.length - 1;
    else if ((vertical && event.key === 'ArrowDown') || (!vertical && ((event.key === 'ArrowRight' && !rtl) || (event.key === 'ArrowLeft' && rtl)))) next = (index + 1) % enabled.length;
    else if ((vertical && event.key === 'ArrowUp') || (!vertical && ((event.key === 'ArrowLeft' && !rtl) || (event.key === 'ArrowRight' && rtl)))) next = (index - 1 + enabled.length) % enabled.length;
    else return;
    event.preventDefault();
    setTabStop(enabled[next]);
    enabled[next].focus();
  }
  function onFocusOut(event) {
    if (!list.contains(event.relatedTarget)) setTabStop(selected());
  }
  tabs.forEach(tab => tab.addEventListener('click', onClick));
  list.addEventListener('keydown', onKey);
  list.addEventListener('focusout', onFocusOut);
  tabListOwners.add(root);
  select(selected().id);
  return {
    select,
    dispose() {
      if (disposed) return;
      disposed = true;
      tabs.forEach(tab => tab.removeEventListener('click', onClick));
      list.removeEventListener('keydown', onKey);
      list.removeEventListener('focusout', onFocusOut);
      tabListOwners.delete(root);
    },
  };
}
