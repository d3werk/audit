const paths = {
  'layout': '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  'grid': '<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M9 9v12m6-12v12M3 15h18"/>',
  'calendar': '<rect x="3" y="5" width="18" height="16"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/>',
  'clipboard': '<path d="M9 5H5v16h14V5h-4M9 3h6v4H9zm0 9h6m-6 4h5"/>',
  'flag': '<path d="M5 21V4m0 1c5-5 9 5 14 0v10c-5 5-9-5-14 0"/>',
  'check': '<path d="M20 12v8H4V4h13m-9 7 4 4 8-8"/>',
  'file': '<path d="M6 3h8l4 4v14H6zm8 0v5h4M9 13h6m-6 4h6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'arrow-left': '<path d="m12 19-7-7 7-7M5 12h14"/>',
  'arrow-right': '<path d="m12 5 7 7-7 7M5 12h14"/>',
  'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>',
  'plus': '<path d="M12 5v14M5 12h14"/>',
  'download': '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  'search': '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  'edit': '<path d="m14 6 4 4M4 20l4.5-1 11-11-3.5-3.5-11 11z"/>',
  'x': '<path d="m6 6 12 12M18 6 6 18"/>',
  'filter': '<path d="M4 6h16M7 12h10m-7 6h4"/>',
  'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  'shield': '<path d="m12 3 8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  'alert': '<path d="m12 3 10 17H2zm0 6v4m0 3h.01"/>',
  'building': '<path d="M4 21h16M6 21V3h12v18M9 7h1m4 0h1m-6 4h1m4 0h1m-6 4h1m4 0h1"/>',
  'menu': '<path d="M4 6h16M4 12h16M4 18h16"/>',
  'help': '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1.5 1-2 1.5-2 3m0 3h.01"/>',
  'chart': '<path d="M4 4v16h16M8 16v-4m4 4V8m4 8v-6m4 6V5"/>',
  'layers': '<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>'
};

export function icon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? ''}</svg>`;
}
