/* Private site adapter: a route marker retargets from its displayed rectangle.
 * Does not replace the public Patterns API or change installed packages. */
(()=>{
 const mounted=new WeakSet();
 const finiteRect=r=>r&&['x','y','width','height'].every(k=>Number.isFinite(r[k]))&&r.width>0&&r.height>0;
 function localRect(list,r){const a=list.getBoundingClientRect();return {x:r.left-a.left-list.clientLeft+list.scrollLeft,y:r.top-a.top-list.clientTop+list.scrollTop,width:r.width,height:r.height}}
 function mount(list,{duration=220,targetSelector='a[aria-current=page]',initialTarget=null,seed=null}={}){
  if(mounted.has(list))throw new Error('Route marker already mounted');mounted.add(list);
  const doc=list.ownerDocument,w=doc.defaultView,media=w.matchMedia('(prefers-reduced-motion: reduce)'),forced=w.matchMedia('(forced-colors: active)'),life=new w.AbortController();
  const mark=doc.createElement('span');mark.className='iseo-pattern-marker';mark.hidden=true;mark.setAttribute('aria-hidden','true');Object.assign(mark.style,{position:'absolute',pointerEvents:'none',transformOrigin:'0 0'});list.prepend(mark);
  let animation=null,frame=0,disposed=false,last='',target=null,first=true;
  const active=()=>animation&&['running','pending'].includes(animation.playState);
  const stop=()=>{animation?.cancel();animation=null};
  const visible=el=>el?.getClientRects().length>0;
  const allowed=()=>duration>0&&!media.matches&&!forced.matches&&typeof mark.animate==='function';
  function refresh(animate=true){
   if(disposed)return;
   const next=list.querySelector(targetSelector);
   if(!visible(list)||!visible(next)){stop();mark.hidden=true;last='';target=null;return}
   const geometry=localRect(list,next.getBoundingClientRect());if(!finiteRect(geometry))return;
   const key=[geometry.x,geometry.y,geometry.width,geometry.height].map(v=>Math.round(v*100)/100).join(',');
   if(!mark.hidden&&key===last&&next===target)return; // observers never cancel an unchanged animation
   const previous=!mark.hidden?localRect(list,mark.getBoundingClientRect()):first&&finiteRect(seed)?seed:first&&visible(initialTarget)?localRect(list,initialTarget.getBoundingClientRect()):null;
   const shouldAnimate=animate&&allowed()&&finiteRect(previous)&&(first||next!==target||active());
   stop();mark.hidden=false;Object.assign(mark.style,{left:geometry.x+'px',top:geometry.y+'px',width:geometry.width+'px',height:geometry.height+'px'});mark.dataset.variant='pill';
   if(shouldAnimate){const dx=previous.x-geometry.x,dy=previous.y-geometry.y,sx=previous.width/geometry.width,sy=previous.height/geometry.height;
    if(Math.abs(dx)+Math.abs(dy)+Math.abs(sx-1)+Math.abs(sy-1)>.1){try{animation=mark.animate([{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`},{transform:'none'}],{duration,easing:'cubic-bezier(.2,.7,.2,1)'})}catch{animation=null}}
   }
   first=false;initialTarget=null;seed=null;target=next;last=key;
  }
  const schedule=()=>{if(!frame&&!disposed)frame=w.requestAnimationFrame(()=>{frame=0;refresh(true)})};
  const ro=typeof w.ResizeObserver==='function'?new w.ResizeObserver(schedule):null;
  function observe(){ro?.disconnect();ro?.observe(list);list.querySelectorAll('a,button,[role=tab]').forEach(x=>ro?.observe(x))}observe();
  const mo=new w.MutationObserver(records=>{if(records.some(r=>r.type==='childList'))observe();schedule()});mo.observe(list,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current','aria-selected']});
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:life.signal});
  on(w,'resize',schedule);on(w,'pageshow',e=>{if(e.persisted){stop();refresh(false)}else schedule()});const change=()=>{if(!allowed())stop();schedule()};on(media,'change',change);on(forced,'change',change);doc.fonts?.ready.then(schedule);
  refresh(true);
  return {refresh:schedule,snapshot(){return !mark.hidden&&visible(mark)?localRect(list,mark.getBoundingClientRect()):null},dispose(){if(disposed)return;disposed=true;life.abort();ro?.disconnect();mo.disconnect();if(frame)w.cancelAnimationFrame(frame);stop();mark.remove();mounted.delete(list)}};
 }
 window.IseoRouteMotion=Object.freeze({mount});
})();
