/* Sanni — line icons for action buttons and powers (48x48, stroke = currentColor) */
(function () {
  const P = {
    back: '<path d="M30 10L16 24l14 14"/><path d="M16 24h24"/>',
    fs: '<path d="M8 18V8h10M30 8h10v10M40 30v10H30M18 40H8V30"/>',
    use: '<circle cx="24" cy="24" r="6" fill="currentColor"/><circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="20" opacity=".5"/>',
    bell: '<path d="M14 33V22a10 10 0 0 1 20 0v11l3 4H11z"/><path d="M20 40a4 4 0 0 0 8 0"/><path d="M24 8v4"/>',
    drum: '<ellipse cx="24" cy="20" rx="13" ry="5"/><path d="M11 20v12c0 3 6 5 13 5s13-2 13-5V20"/><path d="M11 26l26 6M37 26l-26 6" opacity=".6"/><path d="M6 6l12 12M42 6L30 18"/>',
    stop: '<rect x="15" y="15" width="18" height="18" rx="3" fill="currentColor"/>',
    report: '<path d="M8 12h32v20H22l-8 7v-7H8z"/><path d="M24 17v7"/><circle cx="24" cy="28.5" r="1.6" fill="currentColor"/>',
    curse: '<path d="M14 8c-4 9-4 22 2 32"/><path d="M24 6c-3 10-3 24 1 36"/><path d="M34 8c-2 10-1 22 4 32"/>',
    disguise: '<path d="M8 14c6-3 12-3 16 0 4-3 10-3 16 0 0 12-6 20-16 22C14 34 8 26 8 14z"/><path d="M14 22c2-2 5-2 7 0M27 22c2-2 5-2 7 0"/><path d="M19 30c3 2 7 2 10 0"/>',
    lamp: '<path d="M10 30h28l-4 6H14z"/><path d="M24 30v-6"/><path d="M24 24c-4-4-1-9 0-12 1 3 4 8 0 12z"/><path d="M8 8l32 32" stroke="#ff6a5a"/>',
    path: '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="5"/><path d="M24 4v10M24 34v10M4 24h10M34 24h10M10 10l7 7M31 31l7 7M38 10l-7 7M17 31l-7 7"/>',
    eye: '<path d="M4 24s8-12 20-12 20 12 20 12-8 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="2" fill="currentColor"/>',
    leaf: '<path d="M10 38C10 20 22 10 40 8c0 18-10 30-28 30z"/><path d="M10 38l18-18"/>',
    // powers
    hasten: '<path d="M14 6h20M14 42h20"/><path d="M16 6c0 10 16 12 16 18S16 32 16 42M32 6c0 10-16 12-16 18s16 8 16 18"/><path d="M20 38h8" stroke-width="4"/>',
    trap: '<path d="M8 36c4-6 8-2 12-6s2-10 8-10 6 8 10 10 4 6 2 8H8z"/><circle cx="14" cy="16" r="2.5" fill="currentColor"/><circle cx="34" cy="12" r="2" fill="currentColor"/><circle cx="24" cy="8" r="1.6" fill="currentColor"/>',
    freeze: '<circle cx="24" cy="26" r="14"/><path d="M24 26c0-4 4-4 4 0s-8 6-8 0 8-10 12-4"/><path d="M10 10l4 4M38 10l-4 4M24 4v5"/>',
    blind: '<path d="M4 24s8-12 20-12 20 12 20 12-8 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="6"/><path d="M8 40L40 8" stroke-width="4"/>',
    slow: '<path d="M14 6h20M14 42h20"/><path d="M16 6c0 10 16 12 16 18S16 32 16 42M32 6c0 10-16 12-16 18s16 8 16 18"/><path d="M38 30v10M34 36l4 4 4-4"/>',
    mute: '<path d="M8 10h32v22H22l-8 7v-7H8z"/><path d="M17 15l14 12M31 15L17 27" stroke-width="4"/>',
    confuse: '<circle cx="12" cy="16" r="4"/><circle cx="24" cy="14" r="4"/><circle cx="36" cy="16" r="4"/><path d="M5 36c0-6 3-10 7-10s7 4 7 10M17 34c0-6 3-10 7-10s7 4 7 10M29 36c0-6 3-10 7-10s7 4 7 10"/>',
    wind: '<path d="M6 12h30M10 20h26M14 28h18M18 36h10M22 43h4"/><path d="M36 12c4 0 6 3 4 6"/>',
    rage: '<path d="M26 4L12 27h11l-3 17 16-24H25z" fill="currentColor" stroke="none"/>',
    fog: '<path d="M12 22a8 8 0 0 1 15-4 7 7 0 0 1 11 6H12z"/><path d="M6 30h30M12 36h30M8 42h22"/>',
    fire: '<path d="M24 4c3 8 12 12 12 24a12 12 0 0 1-24 0c0-6 4-9 5-14 2 4 3 6 6 7-1-7 0-12 1-17z"/><path d="M24 40a5 5 0 0 1-5-6c1-3 3-4 4-7 3 3 6 6 6 9a5 5 0 0 1-5 4z" fill="currentColor"/>',
    snake: '<path d="M24 10c-7 0-12 5-12 11 0 4 3 7 6 8l-2 13h16l-2-13c3-1 6-4 6-8 0-6-5-11-12-11z"/><circle cx="20" cy="20" r="1.8" fill="currentColor"/><circle cx="28" cy="20" r="1.8" fill="currentColor"/><path d="M24 30v6M22 38l2-2 2 2"/>',
    dark: '<path d="M32 6a18 18 0 1 0 10 28A15 15 0 0 1 32 6z" fill="currentColor" opacity=".9"/>',
    invis: '<path d="M12 42V20a12 12 0 0 1 24 0v22l-4-3-4 3-4-3-4 3-4-3z" stroke-dasharray="4 4"/><circle cx="20" cy="20" r="2" fill="currentColor"/><circle cx="28" cy="20" r="2" fill="currentColor"/>',
    possess: '<path d="M10 18a14 14 0 0 1 26-4l3-5v12H27l4-4a10 10 0 0 0-17 3"/><path d="M38 30a14 14 0 0 1-26 4l-3 5V27h12l-4 4a10 10 0 0 0 17-3"/>',
    madness: '<path d="M24 24m-2 0a2 2 0 1 1 4 0 6 6 0 1 1-12 0 10 10 0 1 1 20 0 14 14 0 1 1-28 0 18 18 0 1 1 36 0"/>',
    pull: '<path d="M42 24a18 18 0 1 1-6-13"/><path d="M34 24a10 10 0 1 1-4-8"/><circle cx="24" cy="24" r="3" fill="currentColor"/><path d="M36 4v8h-8"/>',
    blast: '<path d="M24 4l4 10 10-6-4 11 11 2-10 6 7 9-11-2-1 11-6-9-6 9-1-11-11 2 7-9-10-6 11-2-4-11 10 6z"/><circle cx="24" cy="24" r="5" fill="currentColor"/>'
  };
  const svg = (k, size) => `<svg viewBox="0 0 48 48" width="${size || 30}" height="${size || 30}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || P.use}</svg>`;
  window.Icons = { svg, has: k => !!P[k] };
})();
