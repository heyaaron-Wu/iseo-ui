/* Active chapter follows the reader; native anchors/history/scroll remain browser-owned.
   Explicit destinations stay selected when multiple headings share the bottom scroll limit. */
(()=>{
 const links=[...document.querySelectorAll('.docs46-toc a[href^="#"]')],sections=links.map(a=>({a,e:document.getElementById(a.getAttribute('href').slice(1))})).filter(x=>x.e);
 if(!sections.length)return;
 let frame=0,chosen=null,userScroll=false,dirty=true,offset=0,positions=[],bottom=0;
 const byHash=hash=>sections.find(x=>x.a.getAttribute('href')===hash)||null;
 function select(current){for(const x of sections){if(x===current){if(x.a.getAttribute('aria-current')!=='location')x.a.setAttribute('aria-current','location')}else if(x.a.hasAttribute('aria-current'))x.a.removeAttribute('aria-current')}}
 // Geometry is read only after layout invalidation, not on every scroll frame.
 function measure(){const y=scrollY;offset=(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)+32;positions=sections.map(x=>x.e.getBoundingClientRect().top+y);bottom=document.documentElement.scrollHeight;dirty=false}
 function mark(){frame=0;if(userScroll){chosen=null;userScroll=false}if(chosen){select(chosen);return}if(dirty)measure();const y=scrollY;let current=sections[0];for(let i=0;i<sections.length;i++){if(positions[i]<=y+offset)current=sections[i];else break}if(y>0&&y+innerHeight>=bottom-2)current=sections.at(-1);select(current)}
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(mark)};
 const invalidate=()=>{dirty=true;schedule()};
 function destination(){chosen=byHash(location.hash);userScroll=false;schedule()}
 // Retain native anchor navigation and modifier-key behaviors; only sync visual selection.
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;const x=byHash(a.getAttribute('href'));if(x){chosen=x;userScroll=false;select(x)}else if(a.getAttribute('href')==='#main'){chosen=null;userScroll=false;schedule()}});
 // A deliberate reader scroll releases the explicit destination, but unrelated controls do not.
 const manual=e=>{if(e.type==='keydown'&&(!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key)||e.target.closest?.('input,textarea,select,button,[contenteditable=true]')))return;if(e.type==='pointerdown'&&e.target!==document.documentElement)return;
 // An isolated inner scroller must not release the reader's chosen chapter.
 if(e.type!=='pointerdown'&&e.target instanceof Element){const region=e.target.closest('.docs46-rail,.docs46-toc,.docs46-code pre,.site40-list,.iseo-responsive-drawer-scroll,dialog[open],.iseo-popover:not([hidden])');if(region){const style=getComputedStyle(region);if(region.closest('dialog[open],.iseo-popover:not([hidden])'))return;if(/auto|scroll/.test(style.overflowY)&&region.scrollHeight>region.clientHeight+1){if(style.overscrollBehaviorY==='contain'||style.overscrollBehaviorY==='none')return;if(e.type==='wheel'&&((e.deltaY<0&&region.scrollTop>0)||(e.deltaY>0&&region.scrollTop+region.clientHeight<region.scrollHeight-1)))return;}}}userScroll=true};
 for(const t of ['wheel','touchmove','pointerdown','keydown'])addEventListener(t,manual,{passive:true});
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',invalidate,{passive:true});
 // Observe actual section sizes and header; disclosure changes and font/image loads may shift headings.
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(invalidate):null;
 if(ro){ro.observe(document.body);for(const x of sections)ro.observe(x.e);const content=document.querySelector('.docs46-content'),header=document.querySelector('.site47-shell');if(content)ro.observe(content);if(header)ro.observe(header)}
 document.addEventListener('toggle',invalidate,true);document.addEventListener('load',invalidate,true);document.fonts?.ready.then(invalidate);
 addEventListener('hashchange',destination);addEventListener('pageshow',e=>{dirty=true;if(!e.persisted)destination();else schedule()});addEventListener('pagehide',e=>{if(!e.persisted){ro?.disconnect();if(frame)cancelAnimationFrame(frame)}});destination();
})();
