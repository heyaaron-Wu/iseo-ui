// Load and mount the optional tools only when the native disclosure is opened.
export function deferStudioTools(root,load=()=>import('./studio-tools.mjs')){
 const wrapper=root.querySelector(':scope > [data-iseo-tabs]'),fallback=root.querySelector(':scope > [data-st-fallback]');
 const zh=root.ownerDocument.documentElement.lang==='zh-CN';
 let pending=null,handle=null,disposed=false,failed=false;
 function open(){
  if(disposed||failed||!root.open||handle||pending)return pending;
  pending=Promise.resolve().then(load).then(mod=>{
   if(disposed||!root.open)return;
   handle=mod.mountStudioTools(root);
   wrapper.hidden=false;
  }).catch(()=>{
   if(disposed)return;
   failed=true;wrapper.hidden=true;fallback.hidden=false;
   fallback.textContent=zh?'工具加载失败。请刷新页面，或使用上方工作台。':'Tools could not load. Reload the page or use the workspace above.';
  }).finally(()=>{pending=null;});
  return pending;
 }
 root.addEventListener('toggle',open);
 open();
 return {open,dispose(){if(disposed)return;disposed=true;root.removeEventListener('toggle',open);handle?.dispose();}};
}
if(typeof document!=='undefined'){
 const handles=[...document.querySelectorAll('[data-studio-tools]')].map(root=>deferStudioTools(root));
 window.addEventListener('pagehide',e=>{if(!e.persisted)handles.forEach(h=>h.dispose());});
}
