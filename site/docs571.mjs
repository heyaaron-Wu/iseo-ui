import {mountSelectionIndicator} from './library/patterns/navigation.mjs';
// Native document navigation: seed the new rail from the visible previous row.
const key='iseo-docs571-previous',path=location.pathname;
// Only a fresh explicit click may animate the new document. Back/reload/referrer are not motion seeds.
const saved=window.IseoRouteSeed?.take('rail')||null,scrollState=window.IseoRouteSeed?.scroll()||saved;
function pathname(a){try{return new URL(a.getAttribute('href'),location.href).pathname}catch{return ''}}
const handles=[];
for(const nav of document.querySelectorAll('.docs46-nav,.docs46-toc')){
 const chapter=nav.classList.contains('docs46-toc'),desktop=!!nav.closest('.docs46-desktop'),selector=chapter?'a[aria-current=location]':'a[aria-current=page]';
 const rail=nav.closest('.docs46-rail'),sameViewport=!!(desktop&&saved?.lang===document.documentElement.lang&&Math.abs(saved.width-innerWidth)<=2);
 if(desktop&&rail&&scrollState?.lang===document.documentElement.lang&&Math.abs(scrollState.width-innerWidth)<=2&&Number.isFinite(scrollState.scroll))rail.scrollTop=scrollState.scroll;
 const mount=window.IseoRouteMotion?.mount||mountSelectionIndicator;
 const handle=mount(nav,{duration:220,targetSelector:selector,seed:sameViewport?saved.rect:null});handles.push(handle);nav.setAttribute('data-docs571-indicator','');if(desktop)window.IseoRouteSeed?.finish('rail');
 if(!chapter)nav.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;const to=pathname(a);if(to&&to!==path){try{sessionStorage.setItem(key,JSON.stringify({from:path,to,time:Date.now(),lang:document.documentElement.lang,width:innerWidth,scroll:rail?.scrollTop||0,rect:desktop?handle.snapshot?.():null}))}catch{}}});
}
window.IseoRouteSeed?.finish('rail');
addEventListener('pagehide',e=>{if(!e.persisted)for(const handle of handles)handle.dispose()});
