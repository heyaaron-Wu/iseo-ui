// Documentation composition uses the current Core candidate.
import {mountTabs} from '../core/candidate/tabs.mjs';
import {mountTabIndicator} from '../core/candidate/interaction.mjs';
import {mountDialog,mountPopover} from '../core/candidate/overlays.mjs';
const scope=document.querySelector('[data-doc-example]');
if(scope){
 const root=document.documentElement;const sync=()=>scope.dataset.iseoTheme=root.dataset.theme==='dark'?'dark':'light';sync();
 const obs=new MutationObserver(sync);obs.observe(root,{attributes:true,attributeFilter:['data-theme']});
 const cleanup=[];const events=new AbortController();const on=(el,fn)=>el.addEventListener('click',fn,{signal:events.signal});
 if(scope.dataset.docExample==='tabs'){
  const el=scope.querySelector('[data-iseo-tabs]');const tabs=mountTabs(el);const indicator=mountTabIndicator(el);cleanup.push(()=>indicator.dispose(),()=>tabs.dispose());
 }else{
  const handles={};for(const name of ['dialog','sheet','popover']){
   const trigger=document.getElementById('doc-open-'+name),panel=document.getElementById('doc-'+name);
   const handle=name==='popover'?mountPopover(trigger,panel,{motion:true}):mountDialog(panel,{motion:true});handles[name]=handle;cleanup.push(()=>handle.dispose());if(name!=='popover')on(trigger,()=>handle.open(trigger));on(panel.querySelector('[data-doc-close]'),()=>name==='popover'?handle.close({restore:true}):handle.close());
  }
 }
 root.dataset.docExampleReady='true';window.addEventListener('pagehide',e=>{if(e.persisted)return;events.abort();obs.disconnect();for(const dispose of cleanup)dispose()});
}
