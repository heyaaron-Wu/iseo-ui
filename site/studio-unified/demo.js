const q=id=>document.getElementById(id),scope=q('scope');
const life=new AbortController(),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:life.signal});
const tabHandle=tabs.mountTabs(q('tabs')),indicator=navigation.mountSelectionIndicator(q('tablist'));
const disclosure=navigation.mountDisclosure(q('disclosure'),q('options'));
let amount=1284.5;const flow=motion.mountNumberFlow(q('number'),{initial:amount,locale:'en-US',format:{style:'currency',currency:'USD'}});
const chart=series.mountSeriesChart(q('series'),{label:'Monthly net change',unit:'units',points:[{label:'Jan',value:4},{label:'Feb',value:-2},{label:'Mar',value:5},{label:'Apr',value:8},{label:'May',value:3},{label:'Jun',value:6}]});
const model={schema:1,title:'Workspace preferences',sections:[{title:'Local settings',blocks:[{type:'toggle',id:'notify',label:'Notifications',value:true},{type:'range',id:'limit',label:'Daily limit',min:0,max:100,step:5,value:50},{type:'metric',label:'Limit',source:'limit'},{type:'action',id:'review',label:'Review settings'}]}]};
const composer=layout.mountLayout(q('composition'),model,{onAction:id=>q('action-status').textContent='Local action: '+id});
bridge.applyUnifiedTheme(q('nested'),{schema:2,theme:'light',preset:'compact',accent:'#356ce0'});q('nested-icon').append(icons.createIcon(document,'check',{size:18}));
let manualRadius=false,disposed=false;
function syncMotion(){const m=bridge.readUnifiedMotion(scope);indicator.configure({duration:m.indicator});flow.setDuration(m.base);q('motion-info').textContent=`Effective: ${m.base}ms / indicator ${m.indicator}ms${m.reduced?' · reduced motion':''}`;return m}
function apply(){const config={schema:2,theme:q('appearance').value,preset:q('preset').value,accent:q('accent').value,geometry:manualRadius?{radius:Number(q('radius').value)}:{},motion:{base:Number(q('duration').value)}};bridge.applyUnifiedTheme(scope,config);q('radius').value=parseFloat(getComputedStyle(scope).getPropertyValue('--iseo-radius'));q('radius-label').textContent=q('radius').value+'px';q('duration-label').textContent=q('duration').value+'ms';q('theme-json').textContent=JSON.stringify(config,null,2);syncMotion();return config}
on(q('radius'),'input',()=>{manualRadius=true;apply()});on(q('preset'),'change',()=>{manualRadius=false;apply()});for(const id of ['appearance','accent','duration'])on(q(id),'input',apply);
on(q('reset'),'click',()=>{q('appearance').value='light';q('preset').value='precision';q('accent').value='#3459d4';q('duration').value='150';manualRadius=false;apply()});
on(q('kind'),'change',()=>chart.setKind(q('kind').value));on(q('increment'),'click',()=>{amount=Math.round((amount+12.35)*100)/100;flow.set(amount)});on(matchMedia('(prefers-reduced-motion: reduce)'),'change',syncMotion);apply();
window.unifiedStudio={apply,syncMotion,tabHandle,indicator,flow,chart,composer,disclosure,dispose(){if(disposed)return;disposed=true;life.abort();for(const h of [composer,chart,flow,disclosure,indicator,tabHandle])h.dispose()}};
