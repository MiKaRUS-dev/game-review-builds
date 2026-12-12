// One optical size and stroke weight for every workshop control.
const paths={
 restart:'<path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/>',
 star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>',
 moon:'<path d="M19 15A8 8 0 0 1 9 4a8.5 8.5 0 1 0 10 11Z"/>',
 polish:'<path d="M4 15h16M6 18h12M12 3v7m-4-3 8 0M5 4l2 2m10 4 2 2"/>',
 play:'<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
 next:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 paint:'<path d="M5 3h14v8H5zM12 11v4H8v6"/><path d="M8 6h8"/>',
 bypass:'<path d="M5 4v5q0 4 4 4h10m-5-5 5 5-5 5"/>',
 box:'<path d="m3 7 9-4 9 4v11l-9 4-9-4Zm0 0 9 4 9-4M12 11v11M8 5l9 4"/>',
 tray:'<path d="M5 7h14l3 12H2Zm-2 7h5l2 3h4l2-3h5"/>',
 map:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h1m3 0h4M8 12h1m3 0h4M8 16h1m3 0h4"/>',
 gear:'<path d="m10 3-.5 2.5-2 1L5 6 3 10l2 1.5v2L3 15l2 4 2.5-.5 2 1L10 22h4l.5-2.5 2-1L19 19l2-4-2-1.5v-2L21 10l-2-4-2.5.5-2-1L14 3Z"/><circle cx="12" cy="12.5" r="3"/>',
 settings:'<path d="M4 6h6m4 0h6M4 12h11m4 0h1M4 18h2m4 0h10"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 sort:'<path d="M5 4v16m-3-4 3 4 3-4M12 5h4m-4 7h7m-7 7h10"/>',
 train:'<path d="M3 5h8v10H3zM11 9h8l2 6H3M6 8h2M16 9V5h3"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="18" r="3"/>',
 top:'<path d="M10 3h4v5l7 6-9 7-9-7 7-6ZM3 14h18M10 8h4"/>',
 rocket:'<path d="M12 2c-4 3-5 7-4 14h8c1-7 0-11-4-14ZM8 11l-4 7h4m8-7 4 7h-4M10 19v3m4-3v3"/><circle cx="12" cy="10" r="2"/>',
 shelf:'<path d="M3 20h18M5 17V8h14v9M8 8V4h8v4"/>',
 check:'<path d="m5 12 4 4L19 6"/>'
};
export const uiIcon=name=>`<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.box}</svg>`;
export const control=(name,label)=>uiIcon(name)+`<span>${label}</span>`;
