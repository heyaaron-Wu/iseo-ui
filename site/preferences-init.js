/* Apply stored preferences before paint; never animate initial load. */
(()=>{const root=document.documentElement,prefix=root.dataset.iseoPreferencePrefix||'iseo.site';let mode='system',duration=180,themeDuration=240,effect='color';const read=(key,fallback)=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}},ms=(raw,fallback)=>/^\d{1,4}$/.test(String(raw))&&Number(raw)<=1000?Number(raw):fallback;const saved=read(prefix+'.appearance.v1','system');if(['light','dark','system'].includes(saved))mode=saved;duration=ms(read(prefix+'.duration.v1',180),180);themeDuration=ms(read(prefix+'.theme-duration.v1',240),240);const e=read(prefix+'.theme-effect.v1','color');if(['fade','color','instant'].includes(e))effect=e;root.dataset.siteAppearance=mode;root.dataset.theme=mode==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):mode;root.dataset.siteDuration=String(duration);root.dataset.siteThemeDuration=String(themeDuration);root.dataset.siteThemeEffect=effect;root.style.setProperty('--site-preference-duration',duration+'ms');root.style.setProperty('--site-theme-duration',themeDuration+'ms')})();

/* Private preview diagnostics: no silent failure when required script resources cannot execute. */
(()=>{const failed=new Set(),root=document.documentElement;let ready=false;
 function report(){if(!ready||!failed.size)return;let box=document.getElementById('rc1-load-warning');if(!box){box=document.createElement('p');box.id='rc1-load-warning';box.setAttribute('role','status');box.style.cssText='margin:8px auto;padding:10px 14px;max-width:1100px;font:14px/1.5 system-ui;color:inherit;border:1px solid currentColor;border-radius:8px';(document.querySelector('main')||document.body).prepend(box)}box.textContent=root.lang==='zh-CN'?'部分交互脚本加载失败。请使用新版 Start-Preview.cmd 启动并强制刷新，再查看浏览器控制台。':'Some interactive scripts failed to load. Start with the updated preview launcher, hard-refresh, and check the browser console.';}
 window.addEventListener('error',e=>{const target=e.target;if(target?.tagName==='SCRIPT'&&target.src){failed.add(target.src);report()}},true);
 document.addEventListener('DOMContentLoaded',()=>{ready=true;if(root.dataset.rc1Navigation!=='ready')failed.add('navigation');if(document.querySelector('.home45-demo')&&root.dataset.home45Ready!=='true')failed.add('home-demo');report()},{once:true});
})();

/* Route seed: bound explicit cross-document transport separately from the 250 ms destination boot window; never replay after a visible fallback. */
(()=>{
 const root=document.documentElement,slots=new Map(),limit=8000,bootLimit=250;let railScroll=null;
 const keys={rail:'iseo-docs571-previous',top:'iseo-rc1-top-marker'};
 const allowed=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&!matchMedia('(forced-colors: active)').matches;
 const rect=r=>r&&['x','y','width','height'].every(k=>Number.isFinite(r[k])&&Math.abs(r[k])<20000)&&r.width>0&&r.height>0;
 function finish(kind){const slot=slots.get(kind);if(slot)clearTimeout(slot.timer);slots.delete(kind);root.removeAttribute('data-route-seed-'+kind);for(const k of ['x','y','width','height','scroll'])root.style.removeProperty('--route-'+kind+'-'+k)}
 const fresh=slot=>slot&&allowed()&&Date.now()<slot.deadline&&performance.now()<slot.bootDeadline&&Math.abs(innerWidth-slot.entry.width)<=2;
 for(const [kind,key] of Object.entries(keys)){
  let entry=null;try{entry=JSON.parse(sessionStorage.getItem(key)||'null');sessionStorage.removeItem(key)}catch{}
  const now=Date.now(),navType=performance.getEntriesByType('navigation')[0]?.type;
  if(!entry||entry.to!==location.pathname||entry.lang!==root.lang||!Number.isFinite(entry.width)||Math.abs(innerWidth-entry.width)>2||!Number.isFinite(entry.time)||now<entry.time||now-entry.time>=30000||innerWidth<(kind==='rail'?900:1024)||navType==='back_forward'||navType==='reload')continue;
  if(kind==='rail'&&Number.isFinite(entry.scroll))railScroll={...entry,rect:null};
  if(now-entry.time>=limit||!rect(entry.rect)||!allowed())continue;
  const slot={entry,deadline:entry.time+limit,bootDeadline:performance.now()+bootLimit,taken:false,timer:0};slots.set(kind,slot);
  for(const k of ['x','y','width','height'])root.style.setProperty('--route-'+kind+'-'+k,entry.rect[k]+'px');
  root.style.setProperty('--route-'+kind+'-scroll',(kind==='rail'&&Number.isFinite(entry.scroll)?Math.max(0,entry.scroll):0)+'px');
  root.setAttribute('data-route-seed-'+kind,'');slot.timer=setTimeout(()=>finish(kind),Math.min(limit-(now-entry.time),bootLimit));
 }
 window.IseoRouteSeed=Object.freeze({take(kind){const slot=slots.get(kind);if(!fresh(slot)||slot.taken){finish(kind);return null}slot.taken=true;return slot.entry},scroll(){const entry=railScroll;railScroll=null;return entry&&Math.abs(innerWidth-entry.width)<=2?entry:null},finish});
 for(const query of ['(prefers-reduced-motion: reduce)','(forced-colors: active)'])matchMedia(query).addEventListener?.('change',()=>{if(!allowed())for(const kind of [...slots.keys()])finish(kind)});
 addEventListener('pagehide',()=>{railScroll=null;for(const kind of [...slots.keys()])finish(kind)});
})();

/* Reserve the adaptive settings layout before deferred modules move the original pane.
   Only capable browsers opt in; a failed module restores the normal HTML fallback. */
(()=>{if(typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;const root=document.documentElement;if(!root.hasAttribute('data-adaptive53-capable'))return;root.setAttribute('data-adaptive53-boot','');document.addEventListener('DOMContentLoaded',()=>root.removeAttribute('data-adaptive53-boot'),{once:true});})();

/* Mobile first paint: match the compact shell before deferred navigation mounts.
   The expanded, usable no-script/failure fallback is never permanently suppressed. */
(()=>{const root=document.documentElement;root.setAttribute('data-site-nav-boot','');document.addEventListener('DOMContentLoaded',()=>root.removeAttribute('data-site-nav-boot'),{once:true});})();
