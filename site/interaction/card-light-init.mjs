import {mountPointerSpotlight} from './card-light.mjs';
// Only semantic navigation cards, not form controls or component previews.
for(const a of document.querySelectorAll('main .directory a[href],main .docs574-card-link[href]'))a.setAttribute('data-pointer-spotlight','');
mountPointerSpotlight(document);
