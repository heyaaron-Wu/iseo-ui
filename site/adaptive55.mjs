import {mountDialog} from './core/candidate/overlays.mjs';
import {mountAdaptivePane} from './library/patterns/adaptive-pane.mjs';
const panel=document.querySelector('[data-adaptive53-panel]'),trigger=document.querySelector('[data-adaptive53-trigger]'),dialog=document.querySelector('#adaptive53-drawer'),slot=dialog?.querySelector('.iseo-adaptive-slot');
if(panel&&trigger&&dialog&&slot&&typeof dialog.showModal==='function'){
 const handle=mountDialog(dialog,{motion:true});
 const instance=mountAdaptivePane(panel,trigger,dialog,slot,{handle,breakpoint:1023,onDesktopFocus:()=>panel.querySelector('select,input,button,a[href]')?.focus({preventScroll:true})});
 document.documentElement.setAttribute('data-adaptive53-ready','');
 const secondary=document.querySelector('.site53-secondary'),media=matchMedia('(max-width:1023px)');
 const nested=panel.matches('details')?panel:panel.querySelector(':scope > details');let desktopOpen=nested?.open;const organize=()=>{if(secondary)secondary.open=!media.matches;if(nested){if(media.matches){desktopOpen=nested.open;nested.open=true;}else nested.open=!!desktopOpen;}};organize();media.addEventListener('change',organize);
 window.addEventListener('pagehide',e=>{if(!e.persisted)media.removeEventListener('change',organize)});
 window.addEventListener('pagehide',e=>{if(!e.persisted)instance.dispose()});
}
