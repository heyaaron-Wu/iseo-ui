// Website consumer routing, not a dependency of the reusable filter-list component.
export function queryFromURL(href){try{return new URL(href).searchParams.get('q')||''}catch{return ''}}
export function urlWithQuery(href,value){const url=new URL(href);if(value.trim())url.searchParams.set('q',value);else url.searchParams.delete('q');return url.href}
export function mountSearchState(input,refresh,{window:w=input.ownerDocument.defaultView}={}){
 const doc=input.ownerDocument,list=doc.querySelector('#site40-list-0'),expand=doc.querySelector('[aria-controls="site40-list-0"][data-search-expand]')||doc.querySelector('[aria-controls="site40-list-0"][data-site40-expand]');
 const life=new AbortController(),on=(e,t,f)=>e?.addEventListener(t,f,{signal:life.signal});let restoring=false,revision=0;
 function state(){const old=w.history.state;return old&&typeof old==='object'?old:{}}
 function persist(){try{w.history.replaceState({...state(),iseoSearch:{query:input.value,scroll:list?.scrollTop||0,expanded:expand?.getAttribute('aria-expanded')==='true'}},'',urlWithQuery(w.location.href,input.value))}catch{/* restricted or opaque origin: filtering still works */}}
 function language(){for(const a of doc.querySelectorAll('.language-pill a:not([aria-current])')){try{const href=a.getAttribute('href'),url=new URL(href,w.location.href);if(url.origin!==new URL(w.location.href).origin)continue;const updated=new URL(urlWithQuery(url.href,input.value));a.setAttribute('href',href.split(/[?#]/)[0]+updated.search+updated.hash)}catch{}}}
 function restore(){const ticket=++revision;restoring=true;input.value=queryFromURL(w.location.href);refresh();language();const s=state().iseoSearch;if(s?.query===input.value){if(expand&&s.expanded!==(expand.getAttribute('aria-expanded')==='true'))expand.click();w.requestAnimationFrame(()=>{if(list&&ticket===revision)list.scrollTop=s.scroll||0})}restoring=false}
 // On initial mount, use the query in the URL, not a stale autofilled input.
 if(/^https?:|^file:/.test(w.location.href))restore();
 on(input,'input',()=>{if(!restoring){revision++;if(list)list.scrollTop=0;persist();language()}});
 on(expand,'click',()=>{if(!restoring)persist()});
 on(w,'popstate',restore);on(w,'pageshow',()=>{if(/^https?:|^file:/.test(w.location.href))restore()});on(w,'pagehide',persist);on(w,'hashchange',language);
 on(doc,'click',e=>{if(e.target.closest('#search-list a,.language-pill a')){persist();language()}});
 // Browser owns page scroll restoration. Restore only the nested result list.
 return {restore,dispose(){revision++;life.abort()}};
}

// Consumer-only preview of the unfiltered search index. All query matches remain visible.
export function mountSearchBrowse(input,filter,{list,button,status,zh=false}){
 const limit=12;
 let expanded=false;
 const refresh=()=>{
  const browsing=!input.value.trim(),total=filter.count,preview=browsing&&!expanded&&total>limit;
  if(preview)list.dataset.browsePreview='true';else delete list.dataset.browsePreview;
  button.hidden=!browsing||total<=limit;
  button.setAttribute('aria-expanded',String(expanded));
  button.textContent=expanded?button.dataset.collapse:(zh?`查看全部 ${total} 项`:`Show all ${total} results`);
  if(browsing)status.textContent=preview?(zh?`共 ${total} 项 · 显示前 ${limit} 项`:`${total} entries · showing the first ${limit}`):(zh?`共 ${total} 项`:`${total} entries`);
  return {preview,expanded,total};
 };
 button.addEventListener('click',()=>{expanded=!expanded;refresh();});
 input.addEventListener('input',refresh);refresh();
 return {refresh};
}
