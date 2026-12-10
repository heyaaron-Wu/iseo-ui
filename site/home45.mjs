// Home example composition: inherits the Core's real tabs, indicator, and preset tokens.
import {mountTabs} from './core/candidate/tabs.mjs';
import {mountTabIndicator} from './core/candidate/interaction.mjs';
// The slider always shows its input. The meter only follows it while live.
export function syncHomePreview({sw,range,value,progress,switchState},zh){
 const live=sw.checked;
 const amount=Number(range.value);
 value.textContent=range.value+'%';
 if(live){progress.setAttribute('aria-valuenow',String(amount));progress.style.setProperty('--home45-intensity',String(amount/100))}
 progress.dataset.live=String(live);
 const message=live?(zh?'预览：已开启':'Preview: on'):(zh?'预览：已暂停':'Preview: paused');
 if(switchState.textContent!==message)switchState.textContent=message;
}
const scope=typeof document==='undefined'?null:document.querySelector('.home45-demo');
if(scope){
 const root=document.documentElement, el=scope.querySelector('[data-iseo-tabs]');
 const sync=()=>scope.dataset.iseoTheme=root.dataset.theme==='dark'?'dark':'light';sync();
 const observer=new MutationObserver(sync);observer.observe(root,{attributes:true,attributeFilter:['data-theme']});
 const tabs=mountTabs(el),indicator=mountTabIndicator(el),controller=new AbortController();
 const preset=scope.querySelector('#home45-preset'),toggle=scope.querySelector('#home45-toggle'),reset=scope.querySelector('#home45-reset'),feedback=scope.querySelector('#home45-feedback'),range=scope.querySelector('#home45-range'),value=scope.querySelector('#home45-value'),sw=scope.querySelector('#home45-switch');
 const on=(target,event,fn)=>target.addEventListener(event,fn,{signal:controller.signal});
 const zh=root.lang==='zh-CN',metrics=scope.querySelector('#home45-metrics'),switchState=scope.querySelector('#home45-switch-state');
 const apply=()=>{scope.dataset.iseoPreset=preset.value;const css=getComputedStyle(scope);const vals=['--iseo-radius','--iseo-space','--iseo-height'].map(key=>css.getPropertyValue(key).trim());metrics.textContent=zh?`圆角 ${vals[0]} · 间距 ${vals[1]} · 基础高度 ${vals[2]}`:`Radius ${vals[0]} · Gap ${vals[1]} · Base height ${vals[2]}`;indicator.refresh()};
 const progress=scope.querySelector('#home45-progress');
 const syncPreview=()=>syncHomePreview({sw,range,value,progress,switchState},zh);
 const enabled=state=>{toggle.setAttribute('aria-pressed',String(state));feedback.textContent=state?feedback.dataset.on:feedback.dataset.off};
 on(preset,'change',apply);on(toggle,'click',()=>enabled(toggle.getAttribute('aria-pressed')!=='true'));
 on(range,'input',syncPreview);
 on(sw,'change',syncPreview);
 on(reset,'click',()=>{preset.value='precision';apply();enabled(false);sw.checked=true;range.value='50';range.dispatchEvent(new Event('input',{bubbles:true}))});
 apply();range.dispatchEvent(new Event('input',{bubbles:true}));root.dataset.home45Ready='true';
 window.addEventListener('pagehide',e=>{if(!e.persisted){controller.abort();observer.disconnect();indicator.dispose();tabs.dispose()}},{once:false});
}
