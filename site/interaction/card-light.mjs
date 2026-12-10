// Independent private candidate; opt-in, decorative pointer feedback only.
export function mountPointerSpotlight(root,{selector='[data-pointer-spotlight]',window:w=root.defaultView??root.ownerDocument.defaultView}={}){
 const life=new w.AbortController();const options={signal:life.signal,passive:true};
 const media=w.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
 const forced=w.matchMedia('(forced-colors: active)'),enabled=()=>media.matches&&!forced.matches;
 let card=null,latest=null,frame=null,disposed=false;
 const visible=c=>{if(!c?.isConnected||!root.contains(c))return false;for(let e=c;e;e=e.parentElement)if(e.hidden)return false;return true};
 const observer=typeof w.MutationObserver==='function'?new w.MutationObserver(()=>{if(card&&!visible(card))clear()}):null;
 const clear=()=>{if(frame!==null)w.cancelAnimationFrame(frame);frame=null;latest=null;observer?.disconnect();if(card){card.removeAttribute('data-spotlight-active');card=null}};
 function update(){frame=null;if(disposed||!enabled()||!visible(card)||!latest){clear();return}const r=card.getBoundingClientRect();const x=latest.x-r.left,y=latest.y-r.top;if(r.width<=0||r.height<=0||x<0||y<0||x>r.width||y>r.height){clear();return}card.style.setProperty('--spot-x',`${x.toFixed(2)}px`);card.style.setProperty('--spot-y',`${y.toFixed(2)}px`);card.setAttribute('data-spotlight-active','');}
 function move(e){if(disposed||!enabled()||e.pointerType!=='mouse'){clear();return}const next=e.target?.closest?.(selector);if(!visible(next)){clear();return}if(next!==card){clear();card=next;observer?.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']})}latest={x:e.clientX,y:e.clientY};if(frame===null)frame=w.requestAnimationFrame(update)}
 function out(e){if(card&&card.contains(e.target)&&(!e.relatedTarget||!card.contains(e.relatedTarget)))clear()}
 root.addEventListener('pointerover',move,options);root.addEventListener('pointermove',move,options);root.addEventListener('pointerout',out,options);root.addEventListener('pointercancel',clear,options);root.addEventListener('visibilitychange',clear,options);root.addEventListener('scroll',clear,{...options,capture:true});w.addEventListener('resize',clear,options);w.addEventListener('blur',clear,options);w.addEventListener('pagehide',clear,options);media.addEventListener('change',clear,{signal:life.signal});forced.addEventListener('change',clear,{signal:life.signal});
 return {dispose(){if(disposed)return;disposed=true;clear();life.abort()}};
}
