/* Website preview policy: follow the shell until a local override is chosen. */
(()=>{const root=document.documentElement,scopes=[...document.querySelectorAll('[data-site40-follow]')];if(!scopes.length)return;
const zh=root.lang==='zh-CN',life=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{signal:life.signal});
const valid=v=>['light','dark','system'].includes(v),theme=()=>root.dataset.theme==='dark'?'dark':'light';
const entries=scopes.map(scope=>{const control=scope.id==='scope'?document.getElementById('theme'):scope.querySelector('button#theme');return {scope,control,mode:'website'}});
function render(entry){const {scope,control,mode}=entry;const resolved=mode==='website'?theme():mode;scope.dataset.iseoTheme=resolved;
 if(control?.tagName==='SELECT')control.value=mode;
 if(control?.tagName==='BUTTON'){const dark=resolved==='dark';control.setAttribute('aria-pressed',String(dark));control.textContent=dark?(zh?'浅色':'Light'):(zh?'深色':'Dark');}}
for(const entry of entries){const {control,scope}=entry;
 if(control?.tagName==='SELECT'){on(control,'change',()=>{entry.mode=valid(control.value)?control.value:'website';render(entry)})}
 if(control?.tagName==='BUTTON'){on(control,'click',()=>{entry.mode=scope.dataset.iseoTheme==='dark'?'light':'dark';render(entry)})}
 render(entry)}
const sync=()=>entries.forEach(entry=>{if(entry.mode==='website')render(entry)});const observer=new MutationObserver(sync);observer.observe(root,{attributes:true,attributeFilter:['data-theme']});
on(window,'pageshow',e=>{if(e.persisted)sync()});on(window,'pagehide',e=>{if(!e.persisted){observer.disconnect();life.abort()}});
})();
