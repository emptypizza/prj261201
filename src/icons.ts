const paths: Record<string, string> = {
  radio:
    '<circle cx="12" cy="11" r="2"/><path d="M9 21l3-8 3 8M6.7 6.2a7 7 0 0 0 0 9.7m10.6-9.7a7 7 0 0 1 0 9.7M3.7 3.3a11 11 0 0 0 0 15.6M20.3 3.3a11 11 0 0 1 0 15.6"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor" stroke-width="1"/>',
  book: '<path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-2 14h15M8 8h7M8 11h5"/>',
  sound:
    '<path d="M11 5L6.5 9H3v6h3.5l4.5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 5L6.5 9H3v6h3.5l4.5 4zM16 9l5 6m0-6-5 6"/>',
  settings:
    '<path d="M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2"/><circle cx="13" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  screen:
    '<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M8 21h8m-4-4v4"/>',
  battery:
    '<rect x="2" y="7" width="18" height="10" rx="1"/><path d="M23 10v4M5 10h3v4H5zm5 0h3v4h-3z" fill="currentColor" stroke-width="1"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  target:
    '<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-7 8-7s8 3 8 7"/>',
  bag: '<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M8 7V4h8v3M4 12h16M10 12v2h4v-2"/>',
  heart: '<path d="M12 20L4.2 12C0 7 7 1 12 7c5-6 12 0 7.8 5z"/>',
  bolt: '<path d="M14 2 5 14h6l-1 8 9-13h-6z"/>',
  people:
    '<circle cx="9" cy="8" r="3"/><path d="M2 20c0-4 3-7 7-7s7 3 7 7m0-15a3 3 0 0 1 0 6m2 3c3 1 4 3 4 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  controls:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 9h1m3 0h1m3 0h1m3 0h1M6 13h1m3 2h5m1-2h1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  save: '<path d="M4 3h13l3 3v15H4zM8 3v7h7V3M8 21v-7h8v7"/>',
  log: '<path d="m3 6 4 4-4 4m7 1h9"/>',
  flag: '<path d="M5 21V4l6-1 4 2 5-1v10l-5 1-5-2-5 1"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
  arrow: '<path d="m8 4 8 8-8 8"/>',
  hand: '<path d="M7 13V8a2 2 0 0 1 4 0v4-8a2 2 0 0 1 4 0v8-4a2 2 0 0 1 4 0v6c0 5-2 7-6 7h-1c-3 0-5-2-7-5l-2-3a2 2 0 0 1 3-2z"/>',
  steps: '<path d="M3 18h6v-5h6V8h6"/>',
  reset: '<path d="M4 9a8 8 0 1 1 0 7M4 3v6h6"/>',
  store:
    '<path d="M3 10l2-6h14l2 6M4 10v10h16V10M8 20v-6h4v6M3 10q2 4 5 0 2 4 5 0 2 4 5 0 2 3 3 0"/>',
  door: '<path d="M5 21V4l11-2v19zm11-17h3v17M11 12h1"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  drop: '<path d="M12 2s-7 8-7 13a7 7 0 1 0 14 0c0-5-7-13-7-13z"/>',
  signal: '<path d="M4 19v-3m5 3v-7m5 7V8m5 11V4" stroke-width="3"/>',
};
export function icon(name: string, size = 18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name] ?? ""}</svg>`;
}
