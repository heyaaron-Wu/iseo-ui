// Website-only example feedback. Core components and public APIs unchanged.
export function mountDemo(scope, zh, {signal}={}) {
 const kind=scope.dataset.rc1Demo, out=scope.querySelector('[data-demo-output]');
 if(!out)return false;
 const t=(cn,en)=>zh?cn:en, write=text=>{if(out.textContent!==text)out.textContent=text};
 const on=(el,type,fn)=>el?.addEventListener(type,fn,{signal});
 if(kind==='button'){
   let count=0;on(scope,'click',e=>{const b=e.target.closest?.('button[data-demo-action]');if(!b||b.disabled||!scope.contains(b))return;count++;write(t(`已触发：${b.dataset.demoAction}（第 ${count} 次，仅演示）`,`Action: ${b.dataset.demoAction} (${count}, demo only)`))});
 }else if(kind==='forms'){
   const range=scope.querySelector('input[type=range]'),sw=scope.querySelector('[role=switch]'),check=scope.querySelector('[name=updates]'),select=scope.querySelector('select');
   const render=()=>{const access=scope.querySelector('[name=access]:checked'),type=select.selectedOptions?.[0]?.textContent.trim()??select.value;write(t(`强度 ${range.value}% · 启用 ${sw.checked?'是':'否'} · 更新 ${check.checked?'开':'关'} · ${type} · ${access?.parentElement.textContent.trim()??''}`,`Intensity ${range.value}% · Enabled ${sw.checked?'yes':'no'} · Updates ${check.checked?'on':'off'} · ${type} · ${access?.parentElement.textContent.trim()??''}`))};
   on(scope,'change',render);on(range,'input',render);render();
 }else if(kind==='segmented'){
   const render=()=>{const selected=scope.querySelector('input:checked');if(selected)write(t(`当前周期：${selected.parentElement.textContent.trim()}`,`Selected period: ${selected.parentElement.textContent.trim()}`))};on(scope,'change',render);render();
 }else if(kind==='layout'){
   const sw=scope.querySelector('[role=switch]');const render=()=>write(t(sw.checked?'接收更新：已开启':'接收更新：已关闭',sw.checked?'Receive updates: on':'Receive updates: off'));on(sw,'change',render);render();
 }else if(kind==='feedback'){
   const progress=scope.querySelector('progress'),range=scope.querySelector('input[type=range]'),button=scope.querySelector('[data-demo-loading]'),loading=scope.querySelector('.iseo-loading'),skeleton=scope.querySelector('.iseo-skeleton'),empty=scope.querySelector('.iseo-empty');let busy=true;
   const render=()=>{progress.value=Number(range.value);progress.textContent=range.value+'%';loading.hidden=!busy;skeleton.hidden=!busy;empty.hidden=busy;button.setAttribute('aria-pressed',String(busy));button.textContent=t(busy?'结束加载':'模拟加载',busy?'Finish loading':'Simulate loading');write(t(`进度 ${range.value}% · ${busy?'加载中':'空状态'}（仅本地示例）`,`Progress ${range.value}% · ${busy?'Loading':'Empty state'} (local demo only)`))};
   on(range,'input',render);on(button,'click',()=>{busy=!busy;render()});render();
 }else return false;
 scope.dataset.rc1DemoReady='true';return true;
}
if(typeof document!=='undefined'){
 const life=new AbortController();for(const scope of document.querySelectorAll('[data-rc1-demo]'))mountDemo(scope,document.documentElement.lang==='zh-CN',{signal:life.signal});window.addEventListener('pagehide',e=>{if(!e.persisted)life.abort()});
}
