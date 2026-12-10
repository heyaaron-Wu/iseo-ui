import {mountSensory} from './sensory.mjs';
const handles=[...document.querySelectorAll('[data-sensory-lab]')].map(mountSensory);
window.addEventListener('pagehide',e=>{if(!e.persisted)handles.forEach(h=>h.dispose());});
