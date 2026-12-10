/* Consumer scope: retain the real per-control Patterns API without a document-wide rescan on unrelated class/text changes. */
import {mountRangeProgress,mountTooltipPlacement} from './library/patterns/motion.mjs';
const root=document.documentElement,query='[data-iseo-boundaries] input[type=range]',handles=new Map();let frame=0;
function reconcile(){frame=0;for(const [el,h] of handles)if(!el.isConnected||!el.matches(query)){h.dispose();handles.delete(el)}
 for(const el of root.querySelectorAll(query))if(!handles.has(el)&&!el.hasAttribute('data-iseo-range-progress'))handles.set(el,mountRangeProgress(el,{trackProgrammatic:true}));}
function relevant(records){return records.some(r=>r.type==='attributes'?(r.attributeName==='data-iseo-boundaries'||r.target.tagName==='INPUT'):[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('input')||n.querySelector?.('input'))))}
const observer=new MutationObserver(records=>{if(relevant(records)&&!frame)frame=requestAnimationFrame(reconcile)});reconcile();observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['type','data-iseo-boundaries']});
const tips=[...document.querySelectorAll('.iseo-tooltip[role=tooltip][data-iseo-tooltip-motion]')].map(mountTooltipPlacement);
window.addEventListener('pagehide',e=>{if(!e.persisted){observer.disconnect();if(frame)cancelAnimationFrame(frame);for(const h of handles.values())h.dispose();for(const h of tips)h.dispose()}});
window.addEventListener('pageshow',e=>{if(e.persisted){if(frame)cancelAnimationFrame(frame);reconcile();for(const h of handles.values())h.refresh();for(const h of tips)h.refresh()}});
