/* Private website consumer bundle. Existing Patterns sources wrapped for classic-script MIME resilience. */
(()=>{
const mountResponsiveDisclosure=(()=>{
// Consumer controls layout through data-ready/data-open; no route or CSS assumptions.
const mounted = new WeakSet(), owners = new WeakMap();
function track(doc,root,open){let set=owners.get(doc);if(open){if(!set)owners.set(doc,set=new Set());set.delete(root);set.add(root);}else{set?.delete(root);if(!set?.size)owners.delete(doc);}}
function mountResponsiveDisclosure(root, button, panels, options = {}) {
 const doc = root?.ownerDocument, win = doc?.defaultView;
 const { breakpoint = 1023, closeOnNavigate = panels?.slice(0,1), onMeasure, onDesktopFocus } = options;
 if (!win || !button || !root.contains(button) || !Array.isArray(panels) || !panels.length || new Set(panels).size !== panels.length || panels.some(p=>!p?.id || !root.contains(p) || p.contains(button)) || mounted.has(root) || !Number.isFinite(breakpoint) || breakpoint<240 || breakpoint>2400 || !Array.isArray(closeOnNavigate) || closeOnNavigate.some(p=>!panels.includes(p))) throw new TypeError('Invalid or mounted responsive disclosure');
 const original = ['data-open','data-ready'].map(k=>[k,root.getAttribute(k)]), originalButton = ['aria-expanded','aria-controls'].map(k=>[k,button.getAttribute(k)]);
 const life = new win.AbortController(), media = win.matchMedia(`(max-width: ${breakpoint}px)`), on=(el,type,fn)=>el.addEventListener(type,fn,{signal:life.signal});
 let open=false,disposed=false;
 function measure(){if(!disposed)onMeasure?.(Math.ceil(root.getBoundingClientRect().height));}
 function set(value,restore=false){if(disposed)return false;open=!!value&&media.matches;track(doc,root,open);root.toggleAttribute('data-open',open);button.setAttribute('aria-expanded',String(open));if(restore&&media.matches&&button.isConnected)button.focus({preventScroll:true});measure();return open;}
 function resize(){const focus=doc.activeElement===button;if(!media.matches){set(false);if(focus)onDesktopFocus?.();}else if(panels.some(p=>p.contains(doc.activeElement))&&!doc.activeElement.getClientRects().length)button.focus({preventScroll:true});measure();}
 button.setAttribute('aria-controls',panels.map(p=>p.id).join(' '));
 on(button,'click',()=>{const next=set(!open);if(next&&button.isConnected)button.focus({preventScroll:true});});
 on(doc,'keydown',e=>{if(e.defaultPrevented||e.isComposing||e.key!=='Escape'||!open)return;const focused=doc.activeElement;const focusless=(!focused||focused===doc.body||focused===doc.documentElement)&&[...(owners.get(doc)||[])].at(-1)===root&&!doc.querySelector('dialog[open]');if(root.contains(focused)||focusless){e.preventDefault();set(false,true);}});
 for(const panel of closeOnNavigate)on(panel,'click',e=>{if(!e.defaultPrevented&&e.target.closest?.('a[href]')&&media.matches)set(false,panel.contains(doc.activeElement));});
 // Close after click dispatch: collapsing an in-flow disclosure on pointerdown can move the intended target before pointerup.
 on(doc,'click',e=>{if(open&&!root.contains(e.target))set(false,root.contains(doc.activeElement));});
 if(media.addEventListener)media.addEventListener('change',resize);else media.addListener(resize);
 const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(measure):null;
 if(observer)observer.observe(root);else on(win,'resize',measure);
 mounted.add(root);root.setAttribute('data-ready','');set(false);
 return {get open(){return open},set,measure,dispose(){if(disposed)return;set(false,open&&root.contains(doc.activeElement));disposed=true;life.abort();observer?.disconnect();if(media.removeEventListener)media.removeEventListener('change',resize);else media.removeListener(resize);for(const [k,v] of original)v===null?root.removeAttribute(k):root.setAttribute(k,v);for(const [k,v] of originalButton)v===null?button.removeAttribute(k):button.setAttribute(k,v);mounted.delete(root);}};
}

return mountResponsiveDisclosure;
})();
const createHeaderState=(()=>{
// Directional scroll state independent of layout. Clamp overscroll and ignore small reversals.
function createHeaderState({hideDistance=24,showDistance=12}={}) {
 let last=0,anchor=0,direction=0,hidden=false;
 return {update(y,{height=72,locked=false}={}){y=Math.max(0,y);const delta=y-last;last=y;if(locked||y<=height){hidden=false;anchor=y;direction=0;return hidden}if(!delta)return hidden;const next=Math.sign(delta);if(next!==direction){anchor=y-delta;direction=next}if(next>0&&y-anchor>=hideDistance)hidden=true;if(next<0&&anchor-y>=showDistance)hidden=false;return hidden},reset(y=0){last=anchor=Math.max(0,y);direction=0;hidden=false;return hidden}};
}
function mountAdaptiveHeader(root,{locked=()=>false,onMeasure=()=>{}}={}) {
 const doc=root.ownerDocument,w=doc.defaultView,life=new w.AbortController(),state=createHeaderState();let raf=0,height=0;
 const y=()=>Math.max(0,Math.min(w.scrollY,Math.max(0,doc.documentElement.scrollHeight-w.innerHeight)));
 const set=hidden=>root.toggleAttribute('data-header-hidden',hidden);
 const reveal=()=>set(state.reset(y()));
 const measure=()=>{height=Math.ceil(root.offsetHeight);onMeasure(height);};
 const update=()=>{raf=0;set(state.update(y(),{height:Math.max(72,height),locked:locked()||!!root.querySelector(':focus-visible')||w.innerHeight<=420}));};
 const schedule=()=>{if(!raf)raf=w.requestAnimationFrame(update)};
 const on=(e,t,f)=>e.addEventListener(t,f,{signal:life.signal,passive:true});
 on(w,'scroll',schedule);on(root,'focusin',reveal);on(w,'resize',()=>{measure();reveal()});on(w,'pageshow',reveal);on(w,'hashchange',reveal);
 const observer=new w.ResizeObserver(measure);observer.observe(root);measure();reveal();
 return {reveal,dispose(){life.abort();observer.disconnect();if(raf)w.cancelAnimationFrame(raf);root.removeAttribute('data-header-hidden')}};
}

return createHeaderState;
})();
const mountSelectionIndicator=(()=>{
// Experimental Iseo navigation primitives. Host owns routes and content.
const disclosures=new WeakSet(),indicators=new WeakSet();
function mountDisclosure(button,panel){
 if(!button||!panel||button.ownerDocument!==panel.ownerDocument||!panel.id||button.getAttribute('aria-controls')!==panel.id||disclosures.has(button))throw new TypeError('Invalid or mounted disclosure');
 const doc=button.ownerDocument,life=new doc.defaultView.AbortController();let active=false,disposed=false,openLife=null;
 disclosures.add(button);
 function set(open,restore=false){if(disposed)return false;open=!!open;if(active===open)return active;active=open;button.setAttribute('aria-expanded',String(open));panel.hidden=!open;openLife?.abort();openLife=null;
 if(open){openLife=new doc.defaultView.AbortController();const signal=openLife.signal;
 doc.addEventListener('pointerdown',e=>{if(!button.contains(e.target)&&!panel.contains(e.target))set(false,panel.contains(doc.activeElement))},{signal});
 doc.addEventListener('keydown',e=>{if(!e.defaultPrevented&&!e.isComposing&&e.key==='Escape'&&(button.contains(doc.activeElement)||panel.contains(doc.activeElement))){e.preventDefault();set(false,true)}},{signal});}
 if(restore&&button.isConnected)button.focus({preventScroll:true});return active;}
 button.setAttribute('aria-expanded','false');panel.hidden=true;
 button.addEventListener('click',()=>set(!active),{signal:life.signal});
 panel.addEventListener('click',e=>{if(!e.defaultPrevented&&e.target.closest?.('a[href]'))set(false,true)},{signal:life.signal});
 return {get open(){return active},set,dispose(){if(disposed)return;set(false,panel.contains(doc.activeElement));disposed=true;life.abort();disclosures.delete(button)}};
}
function createNavigationState(ids,initial){
 if(!Array.isArray(ids)||!ids.length||ids.some(x=>typeof x!=='string'||!x)||new Set(ids).size!==ids.length||!ids.includes(initial))throw new TypeError('Invalid route IDs');
 const allowed=new Set(ids),listeners=new Set();let current=initial,disposed=false,notifying=false;
 return {get current(){return current},select(id){if(disposed||notifying||!allowed.has(id))return false;if(id===current)return true;current=id;notifying=true;try{for(const cb of [...listeners])if(listeners.has(cb))cb(id)}finally{notifying=false}return true},subscribe(cb){if(disposed||typeof cb!=='function')throw new TypeError('Invalid subscription');listeners.add(cb);return ()=>listeners.delete(cb)},dispose(){disposed=true;listeners.clear()}};
}
// The host positions list relative and styles the generated aria-hidden marker.
function mountSelectionIndicator(list,{duration=220,variant='pill',targetSelector='[role=tab][aria-selected=true]',initialTarget=null}={}){
 if(!list?.ownerDocument||indicators.has(list)||!Number.isFinite(duration)||duration<0||duration>800||!['pill','underline','segment'].includes(variant))throw new TypeError('Invalid indicator');
 const doc=list.ownerDocument,w=doc.defaultView,life=new w.AbortController(),media=w.matchMedia('(prefers-reduced-motion: reduce)');
 const mark=doc.createElement('span');mark.className='iseo-pattern-marker';mark.hidden=true;mark.setAttribute('aria-hidden','true');Object.assign(mark.style,{position:'absolute',pointerEvents:'none',transformOrigin:'0 0'});list.prepend(mark);indicators.add(list);
 let animation=null,disposed=false,frame=0,lastGeometry='';
 function refresh(animate=false){if(disposed)return;const t=list.querySelector(targetSelector);if(!t||!list.getClientRects().length||!t.getClientRects().length){animation?.cancel();animation=null;mark.hidden=true;lastGeometry='';return;}const prev=mark.hidden?(initialTarget&&list.contains(initialTarget)&&initialTarget.getClientRects().length?initialTarget.getBoundingClientRect():null):mark.getBoundingClientRect();initialTarget=null;
 mark.hidden=false;const a=list.getBoundingClientRect(),b=t.getBoundingClientRect(),h=variant==='underline'?3:b.height,y=b.top-a.top-list.clientTop+list.scrollTop+b.height-h,x=b.left-a.left-list.clientLeft+list.scrollLeft;
 const geometry=[x,y,b.width,h,variant].join(',');if(geometry===lastGeometry)return;lastGeometry=geometry;animation?.cancel();animation=null;Object.assign(mark.style,{left:x+'px',top:y+'px',width:b.width+'px',height:h+'px'});mark.dataset.variant=variant;
 if(animate&&prev&&duration&&!media.matches&&b.width&&h&&typeof mark.animate==='function'){const next=mark.getBoundingClientRect();try{animation=mark.animate([{transform:`translate(${prev.left-next.left}px,${prev.top-next.top}px) scale(${prev.width/next.width},${prev.height/next.height})`},{transform:'none'}],{duration,easing:'cubic-bezier(.2,.7,.2,1)'})}catch{animation=null}}
 }
 function schedule(){if(!frame)frame=w.requestAnimationFrame(()=>{frame=0;refresh(!!initialTarget)})}
 const ro=typeof w.ResizeObserver==='function'?new w.ResizeObserver(schedule):null;function observe(){ro?.disconnect();ro?.observe(list);list.querySelectorAll('a,button,[role=tab]').forEach(t=>ro?.observe(t))}observe();
 const mutation=new w.MutationObserver(records=>{if(records.some(r=>r.type==='childList'))observe();refresh(true)});mutation.observe(list,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-selected','aria-current']});w.addEventListener('resize',schedule,{signal:life.signal});const motionChange=()=>{animation?.cancel();schedule()};media.addEventListener?.('change',motionChange);refresh(!!initialTarget);
 return {refresh(){refresh()},configure(options){if(disposed)return;const d=options.duration??duration,v=options.variant??variant;if(!Number.isFinite(d)||d<0||d>800||!['pill','underline','segment'].includes(v))throw new RangeError('Invalid indicator configuration');duration=d;variant=v;refresh()},dispose(){if(disposed)return;disposed=true;life.abort();mutation.disconnect();ro?.disconnect();media.removeEventListener?.('change',motionChange);if(frame)w.cancelAnimationFrame(frame);animation?.cancel();mark.remove();indicators.delete(list)}};
}
// Bind native destination buttons to an existing route state; host owns actual routing.
const adaptiveRoots=new WeakSet();
function mountAdaptiveNavigation({root,desktop,mobile,toggle,state,breakpoint=640}){
 const doc=root?.ownerDocument,w=doc?.defaultView;if(!w||adaptiveRoots.has(root)||!root.contains(desktop)||!root.contains(mobile)||desktop===mobile||!desktop.contains(toggle)||!Number.isFinite(breakpoint)||breakpoint<240||breakpoint>1600||!state||typeof state.subscribe!=='function'||typeof state.select!=='function')throw new TypeError('Invalid adaptive navigation');
 const life=new w.AbortController(),media=w.matchMedia(`(max-width: ${breakpoint}px)`),on=(el,t,f)=>el.addEventListener(t,f,{signal:life.signal});let compact=false,disposed=false;
 const buttons=container=>[...container.querySelectorAll('button[data-route]')];function sync(id){for(const b of [...buttons(desktop),...buttons(mobile)])if(b.dataset.route===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 function layout(){const small=media.matches,leaving=small?desktop:mobile,entering=small?mobile:desktop,focus=leaving.contains(doc.activeElement);desktop.hidden=small;mobile.hidden=!small;root.dataset.navigationLayout=small?'mobile':'desktop';if(focus)(buttons(entering).find(b=>b.dataset.route===state.current)||buttons(entering)[0])?.focus({preventScroll:true})}
 function setCompact(value){if(disposed)return false;compact=!!value;root.dataset.navigationCompact=String(compact);toggle.setAttribute('aria-expanded',String(!compact));return true}
 on(toggle,'click',()=>setCompact(!compact));for(const area of [desktop,mobile])on(area,'click',e=>{const b=e.target.closest('button[data-route]');if(b&&area.contains(b)&&!b.disabled)state.select(b.dataset.route)});on(media,'change',layout);const unsubscribe=state.subscribe(sync);adaptiveRoots.add(root);sync(state.current);setCompact(false);layout();return {get compact(){return compact},setCompact,dispose(){if(disposed)return;disposed=true;life.abort();unsubscribe();adaptiveRoots.delete(root)}};
}

return mountSelectionIndicator;
})();
/* Consumer-only site navigation; reuses the existing Patterns disclosure and header state. */
(()=>{
 // Private website scroll-intent policy; time in elapsed milliseconds, distance in CSS pixels.
 function createSiteHeaderRhythm({hideDistance=48,showDistance=12,topBuffer=120,dwell=120,idleGap=280}={}){
  let last=0,peak=0,base=0,started=null,lastMove=null,hidden=false;
  function reset(y=0){last=peak=base=Math.max(0,y);started=lastMove=null;hidden=false;return hidden}
  function update(y,{height=60,locked=false,now=performance.now(),distance=hideDistance}={}){
   y=Math.max(0,y);const floor=Math.max(topBuffer,height+32),delta=y-last;
   if(locked||y<=floor)return reset(y);
   if(!delta)return hidden; // resize/observer events cannot hide a stationary header
   const gap=lastMove===null||now-lastMove>idleGap||now<lastMove;
   const previous=last;last=y;lastMove=now;
   if(hidden){peak=Math.max(peak,y);if(peak-y>=showDistance){hidden=false;base=peak=y;started=null;}return hidden}
   if(gap){base=Math.max(floor,previous);peak=previous;started=null}
   peak=Math.max(peak,y);
   if(peak-y>=8){base=peak=y;started=null;return false}
   if(delta>0){if(started===null){started=now;base=Math.max(floor,Math.min(base,previous));}if(y-base>=distance&&now-started>=dwell){hidden=true;peak=y;started=null;}}
   return hidden;
  }
  return {update,reset};
 }
 const doc=document,root=doc.documentElement,w=window,shell=doc.querySelector('body>.site47-shell');
 if(!shell)return;
 const button=shell.querySelector('.site47-menu'),nav=shell.querySelector('.site-nav'),prefs=shell.querySelector('.site-preferences');
 if(!button||!nav||!prefs)return;
 const mast=button.parentElement,media=w.matchMedia('(max-width:1023px)'),zh=root.lang==='zh-CN';

 // Website-only external link: follow the existing nav into its mobile disclosure.
 const githubURL='https://github.com/heyaaron-Wu/iseo-ui';
 const githubLink=(className)=>{
   const link=doc.createElement('a');link.href=githubURL;link.className=className;
   link.target='_blank';link.rel='noopener noreferrer';
   link.setAttribute('aria-label',zh?'GitHub 公开仓库（新标签页）':'GitHub public repository (new tab)');
   link.textContent='GitHub';
   const arrow=doc.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent=' ↗';link.append(arrow);
   return link;
 };
 if(!nav.querySelector('a[href="'+githubURL+'"]'))nav.append(githubLink('site-github-link'));
 for(const footer of doc.querySelectorAll('footer[data-site575-footer]')){
   // Retain actual release links and any license/technical notes.
   for(const node of footer.childNodes)if(node.nodeType===3){
     node.data=node.data.replace(/Website preview\. Component packages remain private\.|Private preview/g,'Website · Partial Alpha release')
       .replace(/官网预览版，组件包仍为私有。|私有预览版/g,'官网 · 部分模块 Alpha 发行');
   }
   if(!footer.querySelector('a[href="'+githubURL+'"]')){
     footer.append(doc.createTextNode(' · '),githubLink('site-github-footer'));
   }
 }
 const navSlot=doc.createComment('nav'),prefsSlot=doc.createComment('preferences');nav.before(navSlot);prefs.before(prefsSlot);
 const panel=doc.createElement('div');panel.className='rc1-mobile-menu';panel.id='rc1-mobile-menu';mast.append(panel);
 const life=new w.AbortController(),on=(el,t,fn,opts={})=>el.addEventListener(t,fn,{...opts,signal:life.signal});
 let height=60,maxScroll=0,openScroll=0,indicator=null,hidden=false;
 const routeKey='iseo-rc1-top-marker';let routeSeed=w.IseoRouteSeed?.take('top')?.rect||null;
 const position=()=>Math.max(0,Math.min(w.scrollY,maxScroll));
 const state=createSiteHeaderRhythm();let anchorLockUntil=0;
 const clock=()=>w.performance.now();
 const webkit=/AppleWebKit\//.test(w.navigator.userAgent)&&!/Chrome\/|Chromium\/|Edg\/|OPR\//.test(w.navigator.userAgent);
 shell.toggleAttribute('data-rc1-sticky-inset',webkit);
 function setHidden(next){if(hidden===next)return;hidden=next;shell.toggleAttribute('data-header-hidden',next)}
 function reveal(){setHidden(state.reset(position()))}
 function measure(){const next=Math.ceil(shell.offsetHeight);if(next>0&&height!==next){height=next;root.style.setProperty('--site47-bar-height',height+'px')}maxScroll=Math.max(0,root.scrollHeight-w.innerHeight)}
 function desktopFocus(){(nav.querySelector('[aria-current=page],[aria-current=location]')||nav.querySelector('a'))?.focus({preventScroll:true})}
 const disclosure=mountResponsiveDisclosure(shell,button,[nav,prefs],{breakpoint:1023,closeOnNavigate:[nav,prefs],onDesktopFocus:desktopFocus});
 button.setAttribute('aria-label',zh?'打开或关闭网站导航':'Open or close site navigation');
 button.setAttribute('aria-controls',panel.id);
 function updateLabel(){panel.inert=!disclosure.open;const path=button.querySelector('svg path');if(path)path.setAttribute('d',disclosure.open?'M6 6l12 12M18 6L6 18':'M4 6h16M4 12h16M4 18h16');button.setAttribute('aria-label',disclosure.open?(zh?'关闭导航':'Close navigation'):(zh?'打开导航':'Open navigation'));if(disclosure.open){openScroll=position();reveal()}}
 function layout(){const mobile=media.matches;
   if(mobile){indicator?.dispose();indicator=null;nav.removeAttribute('data-site573-indicator');if(nav.contains(doc.activeElement)||prefs.contains(doc.activeElement))button.focus({preventScroll:true});panel.append(nav,prefs);panel.hidden=false;}
   else{const focused=doc.activeElement,restore=nav.contains(focused)||prefs.contains(focused);navSlot.after(nav);prefsSlot.after(prefs);panel.hidden=true;if(restore&&focused.isConnected)focused.focus({preventScroll:true});if(!indicator){indicator=(w.IseoRouteMotion?.mount||mountSelectionIndicator)(nav,{targetSelector:'a[aria-current=page],a[aria-current=location]',duration:180,seed:routeSeed});routeSeed=null;nav.dataset.site573Indicator='';w.IseoRouteSeed?.finish('top');}}
   if(mobile){routeSeed=null;w.IseoRouteSeed?.finish('top')}shell.toggleAttribute('data-rc1-mobile',mobile);measure();reveal();updateLabel();
 }
 function update(){const y=position(),now=clock();
   // Closing an open menu consumes the scroll intent; do not hide the bar on that same frame.
   if(media.matches&&disclosure.open&&Math.abs(y-openScroll)>=40){disclosure.set(false,panel.contains(doc.activeElement));updateLabel();reveal();return}
   const lock=disclosure.open||!!doc.querySelector('dialog[open]')||!!shell.querySelector(':focus-visible, input:focus, textarea:focus, select:focus, [aria-expanded=true]')||w.innerHeight<=420||now<anchorLockUntil;
   setHidden(state.update(y,{height:Math.max(60,height),locked:lock,now,distance:media.matches?48:64}));
 }
 // Scroll events already arrive at browser scroll cadence. Read intent on each event, write only on state change.
 shell.setAttribute('data-rc1-navigation','');layout();root.style.setProperty('--site47-bar-height',height+'px');
 const expandedObserver=new w.MutationObserver(updateLabel);expandedObserver.observe(button,{attributes:true,attributeFilter:['aria-expanded']});
 const modalObserver=new w.MutationObserver(records=>{if(records.some(r=>r.target.tagName==='DIALOG'&&r.target.open)){if(disclosure.open)disclosure.set(false,false);reveal();updateLabel()}});modalObserver.observe(doc.body,{subtree:true,attributes:true,attributeFilter:['open']});
 const resize=typeof w.ResizeObserver==='function'?new w.ResizeObserver(measure):null;resize?.observe(shell);resize?.observe(doc.body);
 on(nav,'click',e=>{const a=e.target.closest('a[href]');if(!indicator?.snapshot||!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;try{const to=new URL(a.href,location.href);if(to.origin===location.origin&&to.pathname!==location.pathname)sessionStorage.setItem(routeKey,JSON.stringify({to:to.pathname,width:w.innerWidth,lang:root.lang,time:Date.now(),rect:indicator.snapshot()}))}catch{}});
 // Same-document section navigation should not dismiss the header while native smooth scrolling is underway.
 function anchorLock(){anchorLockUntil=clock()+750;reveal()}
 on(doc,'click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;try{const to=new URL(a.href,w.location.href);if(to.origin===w.location.origin&&to.pathname===w.location.pathname&&to.search===w.location.search&&to.hash)anchorLock()}catch{}},{capture:true});
 on(w,'wheel',()=>{anchorLockUntil=0},{passive:true});on(w,'touchstart',()=>{anchorLockUntil=0},{passive:true});
 // Observe document scroll too; WebKit has shown changed scrollY without delivered window scroll events.
 let observedY=position(),watchdog=0;
 const observePosition=()=>{const y=position();if(y!==observedY){observedY=y;update()}};
 function stopWatchdog(){if(watchdog){w.clearInterval(watchdog);watchdog=0}}
 function startWatchdog(){stopWatchdog();observedY=position();if(webkit&&!doc.hidden)watchdog=w.setInterval(observePosition,32)}
 on(w,'scroll',observePosition,{passive:true});on(doc,'scroll',observePosition,{passive:true});
 on(doc,'visibilitychange',()=>{if(doc.hidden)stopWatchdog();else{reveal();startWatchdog()}});
 on(w,'pageshow',startWatchdog);on(w,'pagehide',stopWatchdog);startWatchdog();
 on(w,'resize',()=>{measure();reveal()},{passive:true});on(media,'change',layout);on(shell,'focusin',reveal);on(w,'pageshow',e=>{measure();if(e.persisted)reveal()});on(w,'hashchange',()=>{disclosure.set(false,panel.contains(doc.activeElement));anchorLock()});
 on(w,'pagehide',e=>{if(!e.persisted){life.abort();expandedObserver.disconnect();modalObserver.disconnect();resize?.disconnect();indicator?.dispose();disclosure.dispose()}});
 root.dataset.rc1Navigation='ready';
})();

})();
