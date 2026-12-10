import {mountDialog} from './core/candidate/overlays.mjs';
import {mountResponsiveDrawer} from './library/patterns/responsive-drawer.mjs';
const drawer=document.querySelector('#docs48-drawer'),trigger=document.querySelector('.docs48-open'),fallback=document.querySelector('.docs46-mobile'),nav=fallback?.querySelector('nav'),root=document.documentElement;
if(drawer&&trigger&&nav&&typeof drawer.showModal==='function'){
 const handle=mountDialog(drawer,{motion:true});
 mountResponsiveDrawer(trigger,drawer,{handle,breakpoint:899,onOpenChange:open=>root.toggleAttribute('data-docs48-open',open),onDesktopClose:()=>document.querySelector('.docs46-desktop a[aria-current=page]')?.focus({preventScroll:true})});
 drawer.querySelector('.docs48-scroll').append(nav);fallback.hidden=true;trigger.hidden=false;
}
