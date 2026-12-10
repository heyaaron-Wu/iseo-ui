/* Private RC1 website consumer utilities; no package or Core changes. */
(function(g){
  function frameTask(run,win=g){let id=null,dirty=false;function execute(){id=null;if(!dirty)return;dirty=false;run()}
    return {schedule(){dirty=true;if(id===null)id=win.requestAnimationFrame(execute)},flush(){if(id!==null){win.cancelAnimationFrame(id);id=null}execute()},cancel(){if(id!==null)win.cancelAnimationFrame(id);id=null;dirty=false}}}
  // Restore only the demo-owned DOM, never the shell, theme scope or document.
  function demoCycle(main,selectors,zh,mount){
    const nodes=selectors.map(selector=>main.querySelector(selector));
    if(nodes.some(node=>!node))throw Error('Missing demo root');
    const originals=nodes.map(node=>node.cloneNode(true));
    let current=nodes,generation=0,state='new';
    const publish=()=>{main.dataset.iseoDemoState=state;main.dataset.iseoDemoGeneration=String(generation)};
    const start=()=>{mount();generation++;state='mounted';publish()};
    const restart=()=>{
      if(state!=='disposed')return false;
      state='mounting';publish();
      const replacements=originals.map(node=>node.cloneNode(true));
      try{
        current.forEach((node,i)=>node.replaceWith(replacements[i]));current=replacements;
        start();main.querySelector('#dispose').focus({preventScroll:true});return true;
      }catch(error){
        state='error';publish();for(const el of main.querySelectorAll('button,input,select,textarea'))el.disabled=true;
        const status=main.querySelector('#life,#lifecycle');if(status){status.setAttribute('role','alert');status.textContent=zh?'演示恢复失败，请刷新页面。':'Demo restart failed. Refresh the page.'}throw error;
      }
    };
    const retire=(button,status)=>{
      if(state!=='mounted')return false;
      state='disposed';publish();
      for(const el of main.querySelectorAll('button,input,select,textarea'))if(el!==button)el.disabled=true;
      for(const el of main.querySelectorAll('[role=menuitem],[role=tab],#target'))if(el!==button)el.tabIndex=-1;
      status.setAttribute('role','status');status.textContent=zh?'演示已卸载，可重新启动。':'Demos disposed. Restart to try again.';
      button.disabled=false;button.textContent=zh?'重新启动演示':'Restart demos';
      button.addEventListener('click',restart,{once:true});button.focus({preventScroll:true});return true;
    };
    return Object.freeze({start,retire});
  }
  // Lifecycle-aware wrapper over the existing frameTask, reused by advanced studios.
  function createFrameJob(run,{request=cb=>g.requestAnimationFrame(cb),cancel=id=>g.cancelAnimationFrame(id)}={}){
    let pending=false,closed=false;
    const task=frameTask(()=>{if(!pending||closed)return;pending=false;run()},{requestAnimationFrame:request,cancelAnimationFrame:cancel});
    function schedule(){if(closed)return false;pending=true;task.schedule();return true}
    function flush(){if(!pending||closed)return false;task.flush();return true}
    function clear(){task.cancel();pending=false}
    return Object.freeze({schedule,flush,clear,dispose(){clear();closed=true}})
  }
  g.iseoRC1Refine=Object.freeze({frameTask,demoCycle,createFrameJob});
})(globalThis);
