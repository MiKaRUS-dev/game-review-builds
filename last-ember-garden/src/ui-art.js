// Original ornamental vectors share the materials and proportions of the pause medallion.
// Decorative only: accessible names, input targets and game state remain on their controls.
let serial=0;
const motifs={
 call:'<path d="M17 25c4 10 11 16 22 17l5-8c-9-1-15-7-17-15Z" fill="GOLD"/><path d="m16 24 10-6 4 5-10 7Zm22 10 6-3 4 4-7 11-5-4Z" fill="GOLD"/><path d="M37 18c5 2 8 5 9 10M42 13c6 2 11 7 12 14" stroke="#a9dec4" stroke-width="2"/><path d="m25 32-6 13 10-4" stroke="#d6bb7f" stroke-width="2"/>',
 dash:'<path d="m30 15 11 5-5 15 11 6-3 7H22l-2-7 8-10Z" fill="GOLD"/><path d="m29 24 9 3m-11 5 9 3M23 42h18" stroke="#695840" stroke-width="2"/><path d="M11 23h12M8 31h12M10 39h8" stroke="#a9dec4" stroke-width="2"/><path d="M41 20c5-6 9-4 10-6-1 7-5 12-12 12" fill="#89a88a" stroke="#d4cb91"/>',
 night:'<path d="M27 16c0-7 10-7 10 0v5H27Z" stroke="GOLD" stroke-width="3"/><path d="m23 23 18 0 4 24H19Z" fill="#383333" stroke="GOLD" stroke-width="2"/><path d="m32 26-7 10 7 10 7-10Z" fill="#f5ca76"/><path d="M18 21h28M18 49h28" stroke="GOLD" stroke-width="3"/><path d="M32 30v12" stroke="#fff0bc" stroke-width="2"/>',
 shop:'<path d="m25 15 6 4 8-4-3 12c16 15 13 23-4 24-18-1-20-10-7-24Z" fill="GOLD"/><path d="M23 27h17M27 23h10" stroke="#68563c" stroke-width="3"/><path d="m32 32-5 7 5 7 5-7Z" fill="#617f69" stroke="#f5e0a7"/>',
 book:'<path d="M13 19c8-4 14-2 19 3 6-5 13-7 19-3v27c-7-3-14-2-19 3-5-5-12-6-19-3Z" fill="#c4b58d" stroke="GOLD" stroke-width="2"/><path d="M32 22v27M18 25l8 2m-8 5 8 2m-8 5 8 2m12-14 8-2m-8 9 8-2m-8 9 8-2" stroke="#5b604e" stroke-width="2"/>',
 enemies:'<path d="M22 36c-7 11-2 17 10 13 12 4 18-2 10-13-7-10-14-10-20 0Z" fill="GOLD"/><ellipse cx="16" cy="29" rx="5" ry="7" transform="rotate(-25 16 29)" fill="GOLD"/><ellipse cx="27" cy="20" rx="5" ry="7" fill="GOLD"/><ellipse cx="39" cy="21" rx="5" ry="7" fill="GOLD"/><ellipse cx="49" cy="31" rx="4" ry="6" transform="rotate(25 49 31)" fill="GOLD"/>',
 heart:'<path d="M32 49C9 35 15 15 27 20l5 6 5-6c12-5 18 15-5 29Z" fill="#92b89a" stroke="GOLD" stroke-width="2"/><path d="M32 46V30m0 10-9-7m9 2 8-7" stroke="#f3d7a1" stroke-width="1.5"/>',
 gem:'<path d="m32 12 14 17-14 24-14-24Z" fill="#87c5af" stroke="GOLD" stroke-width="2"/><path d="m32 12-5 17 5 24 6-24ZM18 29h28" stroke="#d5edc1" stroke-width="1.4"/><path d="M13 43c4 6 9 8 14 8m24-8c-4 6-9 8-14 8" stroke="GOLD" stroke-width="1.5"/>',
 tree:'<path d="M28 49c4-11 5-22 3-33m1 21-13-9m13 0 13-10M30 45l-12 7m14-8 13 8" stroke="GOLD" stroke-width="3"/><path d="M29 23C15 23 10 16 13 9c10 0 16 4 16 14Zm5 9c-1-14 7-23 18-22 1 10-5 19-18 22ZM24 35C11 36 8 30 8 24c8-1 14 2 16 11Zm11 6c2-10 9-14 17-10-1 9-9 12-17 10Z" fill="#7b9e7d" stroke="#d1bd80" stroke-width="1.2"/>'
};
export function uiIcon(kind,extra=''){
 const id='ui-'+serial++,motif=(motifs[({gear:'dash',discoveries:'gem'})[kind]||kind]||motifs.tree).replaceAll('GOLD',`url(#${id}-gold)`);
 return `<svg class="ui-icon ${extra}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" fill="none"><defs><linearGradient id="${id}-gold" x1="16" y1="8" x2="46" y2="57" gradientUnits="userSpaceOnUse"><stop stop-color="#f6dfaa"/><stop offset=".45" stop-color="#c4a168"/><stop offset="1" stop-color="#7e603e"/></linearGradient><radialGradient id="${id}-stone"><stop stop-color="#464842"/><stop offset="1" stop-color="#20262a"/></radialGradient></defs><path d="m32 3 13 6 11 12 4 11-5 15-11 10-12 4-13-5L8 45 4 32l5-13L20 8Z" fill="#171b20" stroke="url(#${id}-gold)" stroke-width="1.6"/><circle cx="32" cy="32" r="25" fill="url(#${id}-stone)" stroke="#907853"/><path d="M13 20c-6 12-2 24 9 30m29-30c6 12 2 24-9 30" stroke="#8fa181" stroke-width="1.3"/><path d="m9 34 5 4-1 5-5-4Zm46 0-5 4 1 5 5-4Z" fill="#90a784"/>${motif}</svg>`;
}
export function decorateInterface(root){
 for(const button of root.querySelectorAll('[data-tab]')){if(button.querySelector('.ui-icon'))continue;button.insertAdjacentHTML('afterbegin',uiIcon(button.dataset.tab));}
 const heading=root.querySelector('.garden-heading');if(heading&&!heading.querySelector('.garden-seal'))heading.insertAdjacentHTML('afterbegin',uiIcon('tree','garden-seal'));
 for(const wallet of root.querySelectorAll('.wallet'))if(!wallet.querySelector('.ui-icon'))wallet.insertAdjacentHTML('afterbegin',uiIcon('gem','wallet-gem'));
}
export function installInterface(){
 for(const id of ['call','dash'])document.querySelector('#'+id).insertAdjacentHTML('afterbegin',uiIcon(id,'ability-medallion'));
 document.querySelector('.health').insertAdjacentHTML('afterbegin',uiIcon('heart','health-emblem'));
}
