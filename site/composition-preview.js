/* Website-only bridge. The reusable schema renderer remains generic. */
(function(global){
'use strict';
const themes=['light','dark','system'];
function bindings(model){
 const blocks=model.sections.flatMap(s=>s.blocks),theme=blocks.find(b=>b.id==='appearance'&&b.type==='select'&&b.options.length===3&&themes.every(v=>b.options.some(o=>o.value===v))),duration=blocks.find(b=>b.id==='duration'&&b.type==='range'&&b.min>=80&&b.max<=800);
 return {theme:!!theme,duration:!!duration,metrics:blocks.filter(b=>b.type==='metric'),review:blocks.some(b=>b.type==='action'&&b.id==='review')};
}
function mount({q,layout,coreTheme,example,frameJob,zh}){
 let handle,modelBindings={theme:false,duration:false,metrics:[]},host;
 const tr=(cn,en)=>zh?cn:en,themeText=v=>({light:tr('浅色','Light'),dark:tr('深色','Dark'),system:tr('跟随系统','System')})[v]||v;
 function show(s){q('state').textContent=JSON.stringify(s,null,2);if(!host)return;const metrics=host.querySelectorAll('.iseo-composition-metric strong');modelBindings.metrics.forEach((b,i)=>{if(zh&&typeof s[b.source]==='boolean'&&metrics[i])metrics[i].textContent=(s[b.source]?'已开启':'已关闭')+(b.suffix?' '+b.suffix:'')});}
 function appearance(){const s=handle?.snapshot()||{},config={schema:2,theme:q('scope-theme').value,preset:q('preset').value,accent:q('accent').value,geometry:{radius:Number(q('radius').value)}};if(modelBindings.duration)config.motion={press:s.duration};coreTheme.applyTheme(q('scope'),config);q('radius-value').textContent=config.geometry.radius+'px';q('theme-config').textContent=JSON.stringify(config,null,2);}
 const job=frameJob(appearance);
 const commit=()=>{job.schedule();job.flush()};
 function changed(key,value,s){show(s);if(key==='appearance'&&modelBindings.theme){q('scope-theme').value=value;commit()}else if(key==='duration'&&modelBindings.duration)job.schedule();}
 function action(id,s){show(s);const parts=[];if(id==='review'&&modelBindings.review){if(modelBindings.theme)parts.push(themeText(s.appearance));if(modelBindings.duration)parts.push(s.duration+' ms');if(typeof s.notifications==='boolean')parts.push(tr('通知：','Notifications: ')+(s.notifications?tr('已开启','On'):tr('已关闭','Off')));}q('action').textContent=parts.length?tr('当前设置：','Current preferences: ')+parts.join(' · '):tr('本地操作：','Local action: ')+id;}
 function apply(retainTheme=false){try{const raw=q('schema').value;if(raw.length>32000)throw new RangeError(tr('配置超过 32,000 字符','Schema exceeds 32,000 characters'));const model=layout.validateLayout(JSON.parse(raw)),nextBindings=bindings(model),nextHost=q('preview').ownerDocument.createElement('div');const next=layout.mountLayout(nextHost,model,{onChange:changed,onAction:action});
  if(nextBindings.theme&&retainTheme)next.setValue('appearance',q('scope-theme').value);
  if(handle)handle.dispose();q('preview').replaceChildren(nextHost);host=nextHost;handle=next;modelBindings=nextBindings;
  const s=handle.snapshot();if(modelBindings.theme)q('scope-theme').value=s.appearance;show(s);commit();q('action').textContent='';q('result').textContent=tr('布局已应用。','Layout applied.');q('schema').removeAttribute('aria-invalid');return true;
 }catch(e){q('result').textContent=tr('配置未应用：','Layout rejected: ')+e.message;q('schema').setAttribute('aria-invalid','true');return false}}
 function syncFromOuter(){if(modelBindings.theme&&handle){handle.setValue('appearance',q('scope-theme').value);show(handle.snapshot())}commit()}
 q('apply').onclick=()=>apply();q('reset').onclick=()=>{const sample=JSON.parse(JSON.stringify(example));const appearanceBlock=sample.sections.flatMap(s=>s.blocks).find(b=>b.id==='appearance');if(appearanceBlock)appearanceBlock.value=q('scope-theme').value;q('schema').value=JSON.stringify(sample,null,2);if(apply(true))q('result').textContent=tr('已恢复布局和示例数据，外观参数保留。','Layout and sample data restored; appearance retained.')};
 q('scope-theme').addEventListener('change',syncFromOuter);
 for(const id of ['preset','accent','radius']){q(id).addEventListener('input',job.schedule);q(id).addEventListener('change',commit)}
 q('reset').click();
 return {get handle(){return handle},apply};
}
 global.iseoCompositionPreview={mount,bindings};
})(globalThis);
