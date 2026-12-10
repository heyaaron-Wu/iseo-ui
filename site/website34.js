import {mountSearchState,mountSearchBrowse} from './search57.mjs';
import {mountFilterList} from './library/patterns/filter-list.mjs';
import {copyTextBySelection} from './library/patterns/code-copy.mjs';
(()=>{"use strict";const zh=document.documentElement.lang==="zh-CN",msg=(a,b)=>zh?a:b;
const labels={requested:msg('复制请求已完成','Copy requested'),copied:msg('已复制','Copied'),pending:msg('正在复制…','Copying…'),manual:msg('无法自动复制，请直接选择代码后复制。','Could not copy automatically. Select the code and copy it.'),temporaryLabel:msg('临时代码复制区','Temporary code copy field')};
for(const btn of document.querySelectorAll('[data-copy34]')){
 const pre=document.getElementById(btn.dataset.copy34),status=btn.parentElement.querySelector('[role=status]'),code=pre?.querySelector('code');if(!code||!status)continue;
 let busy=false;const report=(state,message)=>{btn.dataset.copyState=state;status.textContent=message;};
 // Keep native text selection and keyboard scrolling; no secondary button or duplicate textarea.
 pre.tabIndex=0;if(!pre.hasAttribute('aria-label'))pre.setAttribute('aria-label',msg('代码示例','Code example'));
 btn.addEventListener('click',async()=>{
  if(busy||btn.disabled)return;busy=true;delete btn.dataset.copyMethod;const text=code.textContent;
  const requested=method=>{btn.dataset.copyMethod=method;report('requested',method==='async'?labels.copied:labels.requested);};
  try{
   if(copyTextBySelection(document,text,labels.temporaryLabel)){requested('selection');return;}
   btn.setAttribute('aria-busy','true');report('pending',labels.pending);
   if(!text||!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
   await navigator.clipboard.writeText(text);requested('async');
  }catch{report('manual',labels.manual);}
  finally{busy=false;btn.removeAttribute('aria-busy');}
 });
}
const q=document.getElementById('site-query');if(q){const filter=mountFilterList(q,{items:[...document.querySelectorAll('[data-search34]')],status:document.getElementById('search-count'),emptyState:document.getElementById('search-empty51'),text:e=>e.dataset.search34,formatCount:n=>msg(`找到 ${n} 项结果`,`${n} ${n===1?'result':'results'}`)});const empty=document.getElementById('search-empty51'),results=document.getElementById('search-list'),media=matchMedia('(prefers-reduced-motion: reduce)');let wasEmpty=filter.count===0,animation;
 const browseButton=document.querySelector('[data-search-expand]'),browse=browseButton?mountSearchBrowse(q,filter,{list:results,button:browseButton,status:document.getElementById('search-count'),zh}):null;
 mountSearchState(q,()=>{filter.refresh();browse?.refresh();wasEmpty=filter.count===0;animation?.cancel()});
 q.addEventListener('input',()=>{const isEmpty=filter.count===0;if(isEmpty===wasEmpty)return;wasEmpty=isEmpty;animation?.cancel();const target=isEmpty?empty:results;if(target&&!media.matches&&typeof target.animate==='function')animation=target.animate([{opacity:.65},{opacity:1}],{duration:140,easing:'ease-out'});});media.addEventListener?.('change',()=>{if(media.matches)animation?.cancel()});}})();
