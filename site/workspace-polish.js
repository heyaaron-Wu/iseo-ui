/* Private website consumer: local demo state, not a new Core API. */
(()=>{
 const d=document,zh=d.documentElement.lang==='zh-CN',tr=(en,cn)=>zh?cn:en,q=id=>d.getElementById(id);
 const text=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value};
 const on=(el,event,fn)=>el?.addEventListener(event,fn);
 if(q('rc1-gallery-refresh')){
  const sw=q('rc1-gallery-refresh');const sync=()=>text(q('rc1-gallery-state'),sw.getAttribute('aria-checked')==='true'?tr('Automatic refresh: on (demo only)','自动刷新：已开启（仅演示）'):tr('Automatic refresh: off (demo only)','自动刷新：已关闭（仅演示）'));
  const obs=new MutationObserver(sync);obs.observe(sw,{attributes:true,attributeFilter:['aria-checked']});sync();on(window,'pagehide',e=>{if(!e.persisted)obs.disconnect()});return;
 }
 if(!q('rc1-reset-demo')||!window.dialogApi)return;
 const name=q('workspaceDemo'),region=q('rc1-region'),sync=q('sync'),notify=q('rc1-notify'),dlg=q('dlg'),draft=q('workspace');
 const initial={name:name.defaultValue,region:region.options[0].value,sync:sync.defaultChecked,notify:notify.defaultChecked};
 const state=q('rc1-control-state'),overlay=q('rc1-overlay-feedback'),period=q('period'),nav=q('studio40-section-4');let loading=false,detail=false,pendingName=null;
 const local=tr(' (demo only)','（仅演示）');
 const controlState=()=>tr('Workspace: ','工作区：')+(name.value.trim()||tr('Unnamed','未命名'))+' · '+region.options[region.selectedIndex]?.text+' · '+(sync.checked?tr('Refresh on','刷新开启'):tr('Refresh off','刷新关闭'));
 function controlFeedback(action=''){text(state,(action?action+' · ':'')+controlState()+local)}
 function clearError(){draft.removeAttribute('aria-invalid');text(q('rc1-name-error'),'')}
 function openEditor(trigger){if(dlg.open)return;pendingName=null;draft.value=name.value;clearError();window.dialogApi.open(trigger)}
 for(const b of d.querySelectorAll('[data-rc1-control]'))on(b,'click',()=>controlFeedback(tr('Action: ','已触发：')+b.textContent.trim()));
 for(const el of [name,region,sync])on(el,'change',()=>controlFeedback());
 // Use the mounted handle; commit only on actual close with the save result.
 q('dialogBtn').onclick=()=>openEditor(q('dialogBtn'));
 on(draft,'input',clearError);on(draft,'keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();dlg.querySelector('[data-rc1-dialog=save]').click()}});
 for(const b of dlg.querySelectorAll('[data-rc1-dialog]'))on(b,'click',()=>{
  if(b.dataset.rc1Dialog==='save'){
   const value=draft.value.trim();if(!value){draft.setAttribute('aria-invalid','true');text(q('rc1-name-error'),tr('Enter a workspace name.','请输入工作区名称。'));draft.focus();return}
   if(window.dialogApi.close('rc1-save'))pendingName=value;
  }else if(window.dialogApi.close('rc1-cancel'))pendingName=null;
 });
 on(dlg,'close',()=>{if(dlg.open)return;if(dlg.returnValue==='rc1-save'&&pendingName!==null){name.value=pendingName;controlFeedback();text(overlay,tr('Workspace renamed: ','工作区已重命名：')+name.value+local)}else text(overlay,tr('Edit cancelled.','已取消编辑。')+local);pendingName=null;clearError()});
 on(notify,'change',()=>text(overlay,(notify.checked?tr('Notifications on','通知已开启'):tr('Notifications off','通知已关闭'))+local));
 for(const b of d.querySelectorAll('[data-rc1-menu]'))on(b,'click',()=>{
  // Menu close restores its own trigger before the modal opens; settle its exit.
  if(b.dataset.rc1Menu==='rename'){window.menuApi.close({restore:true});window.menuApi.settleMotion();openEditor(q('menuBtn'))}
  else text(overlay,tr('Export action selected; no file written.','已选择导出操作，不会写入文件。')+local);
 });
 const selectedPeriod=()=>{const checked=period.querySelector('input:checked');text(q('rc1-period-feedback'),tr('Selected: ','当前选择：')+(checked?.closest('label')?.textContent.trim()||''))};
 on(period,'change',selectedPeriod);
 const navGroups=[...nav.querySelectorAll('nav')];function navSelect(a){const group=a.closest('nav');for(const item of group.querySelectorAll('a'))if(item===a)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');text(q('general'),tr('Selected: ','当前选中：')+a.textContent.trim()+local)}
 for(const a of nav.querySelectorAll('nav a'))on(a,'click',e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();navSelect(a)});
 function setLoading(value){loading=!!value;q('rc1-empty').hidden=loading;q('rc1-loading').hidden=!loading;q('rc1-skeleton').hidden=!loading;text(q('rc1-toggle-loading'),loading?tr('Finish loading','结束加载'):tr('Simulate loading','模拟加载'));text(q('rc1-loading-state'),loading?tr('Loading state','加载状态'):tr('Empty state','空状态'))}
 on(q('rc1-toggle-loading'),'click',()=>setLoading(!loading));
 function setDetail(value){detail=!!value;q('rc1-material-description').hidden=!detail;q('rc1-material-details').setAttribute('aria-expanded',String(detail));text(q('rc1-material-details'),detail?tr('Hide details','收起详情'):tr('Details','详情'))}
 on(q('rc1-material-details'),'click',()=>setDetail(!detail));
 on(q('rc1-reset-demo'),'click',()=>{pendingName=null;name.value=initial.name;region.value=initial.region;sync.checked=initial.sync;notify.checked=initial.notify;draft.value=initial.name;clearError();q('segments').reset();selectedPeriod();window.studio.indicatorApi.refresh();for(const group of navGroups){const first=group.querySelector('a');if(first)navSelect(first)}text(q('general'),tr('General · Workspace preferences','通用 · 工作区偏好'));if(q('studioTab2').getAttribute('aria-selected')==='true')q('studioTab1').click();if(q('navAction').dataset.rc1Detail==='true')q('navAction').click();
  q('popoverMotion').checked=q('popoverMotion').defaultChecked;q('popoverMotion').dispatchEvent(new Event('change',{bubbles:true}));q('frosted').checked=q('frosted').defaultChecked;q('frosted').dispatchEvent(new Event('change',{bubbles:true}));window.toastApi.clear();setLoading(false);setDetail(false);controlFeedback(tr('Demo states reset','演示状态已重置'));text(overlay,tr('Open an overlay to try its actions.','打开浮层，体验其中的操作。'));q('rc1-reset-demo').focus({preventScroll:true})});
 setLoading(false);setDetail(false);
})();
