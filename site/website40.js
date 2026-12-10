(()=>{
const {mountListExpansion}=(()=>{/* Generated RC1 private adapter; exact package provenance in integration.json. */
const defs={"src/list-expansion.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mountListExpansion = mountListExpansion;
// Private alternative. Contract and legacy implementation inspected; not clean room.
const owners = new WeakMap();
const put = (el, key, value) => value === null ? el.removeAttribute(key) : el.setAttribute(key, value);
function mountListExpansion(button, list, options = {}) {
    const { expand = 'Show all', collapse = 'Show less', auto = false } = options;
    const doc = button?.ownerDocument, view = doc?.defaultView;
    if (!view || button.tagName !== 'BUTTON' || list?.ownerDocument !== doc || !list.id || button.contains(list) || owners.has(button) || typeof expand !== 'string' || typeof collapse !== 'string')
        throw new TypeError('Invalid list expansion');
    const attributes = [[button, 'aria-expanded'], [button, 'aria-controls'], [list, 'data-expanded']].map(([el, key]) => ({ el, key, value: el.getAttribute(key) }));
    const initial = { text: button.textContent, hidden: button.hidden };
    const state = { open: attributes[0].value === 'true', alive: true, scheduled: null };
    const abort = new view.AbortController();
    let resizeObserver, mutationObserver;
    function apply(next) {
        if (!state.alive)
            return false;
        state.open = Boolean(next);
        const flag = String(state.open);
        button.setAttribute('aria-expanded', flag);
        list.setAttribute('data-expanded', flag);
        button.textContent = state.open ? collapse : expand;
        return state.open;
    }
    function refresh() {
        if (!auto || !state.alive)
            return;
        const prior = list.getAttribute('data-expanded');
        let overflow;
        list.setAttribute('data-expanded', 'false');
        try {
            overflow = view.getComputedStyle(list).maxHeight !== 'none' && list.scrollHeight > list.clientHeight + 1;
        }
        finally {
            put(list, 'data-expanded', prior ?? String(state.open));
        }
        if (!overflow && state.open)
            apply(false);
        if (button.hidden === overflow) {
            if (!overflow && doc.activeElement === button)
                list.focus({ preventScroll: true });
            button.hidden = !overflow;
        }
    }
    function schedule() {
        if (!state.alive || state.scheduled !== null)
            return;
        state.scheduled = view.requestAnimationFrame(() => { state.scheduled = null; refresh(); });
    }
    function dispose() {
        if (!state.alive)
            return;
        state.alive = false;
        abort.abort();
        resizeObserver?.disconnect();
        mutationObserver?.disconnect();
        if (state.scheduled !== null)
            view.cancelAnimationFrame(state.scheduled);
        button.hidden = initial.hidden;
        for (const { el, key, value } of attributes)
            put(el, key, value);
        button.textContent = initial.text;
        owners.delete(button);
    }
    owners.set(button, state);
    try {
        if (auto) {
            if (view.ResizeObserver) {
                resizeObserver = new view.ResizeObserver(schedule);
                resizeObserver.observe(list);
                for (const child of list.children)
                    resizeObserver.observe(child);
            }
            mutationObserver = new view.MutationObserver(schedule);
            mutationObserver.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
            view.addEventListener('resize', schedule, { signal: abort.signal });
        }
        button.setAttribute('aria-controls', list.id);
        button.addEventListener('click', () => { apply(!state.open); refresh(); }, { signal: abort.signal });
        apply(state.open);
        refresh();
    }
    catch (err) {
        dispose();
        throw err;
    }
    return { get open() { return state.open; }, set: apply, refresh, dispose };
}

}}, maps={"src/list-expansion.mjs":{}}, externals={}, cache=Object.create(null);
function load(id){if(Object.hasOwn(cache,id))return cache[id].exports;const module={exports:{}};cache[id]=module;defs[id](module,module.exports,spec=>Object.hasOwn(externals,spec)?externals[spec]:load(maps[id][spec]));return module.exports;}
const api=load("src/list-expansion.mjs");const keys=["mountListExpansion"];if(!keys.every(k=>Object.hasOwn(api,k)))throw Error('RC1 API mismatch');return Object.fromEntries(keys.map(k=>[k,api[k]]));
})();
for(const b of document.querySelectorAll('[data-site40-expand]')){const list=document.getElementById(b.getAttribute('aria-controls'));if(list)mountListExpansion(b,list,{expand:b.dataset.expand,collapse:b.dataset.collapse,auto:true})}
})();
