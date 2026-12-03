// Line icons referenced from pages and partials. Written once, expanded by build.mjs.
//   {{icon:name}} -> 20px icon on a 20 unit grid
//   {{i:name}}    -> 16px icon on a 16 unit grid
export const icons={
 globe:'<circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3c2.5 2.5 2.5 11.5 0 14M10 3c-2.5 2.5-2.5 11.5 0 14"/>',
 shield:'<path d="M10 2.5l6 2.5v4.5c0 3.8-2.6 6.4-6 7.5-3.4-1.1-6-3.7-6-7.5V5z"/>',
 'shield-check':'<path d="M10 2.5l6 2.5v4.5c0 3.8-2.6 6.4-6 7.5-3.4-1.1-6-3.7-6-7.5V5z"/><path d="M7.5 10l2 2 3.5-3.5"/>',
 card:'<rect x="2.5" y="5" width="15" height="10" rx="2"/><path d="M2.5 8.5h15M6 12h3"/>',
 trend:'<path d="M3 15l4.5-5.5 3.5 3.5L17 6"/><path d="M13 6h4v4"/>',
 lock:'<rect x="4" y="9" width="12" height="8" rx="2"/><path d="M7 9V6.5a3 3 0 016 0V9"/>',
 search:'<circle cx="9" cy="9" r="5.5"/><path d="M13 13l4 4"/>',
 grid:'<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/>',
 mail:'<rect x="2.5" y="4.5" width="15" height="11" rx="2"/><path d="M3 5.5l7 5 7-5"/>',
 users:'<circle cx="7" cy="7" r="3"/><circle cx="14" cy="9" r="2.5"/><path d="M2.5 16a4.5 4.5 0 019 0M11 16a3.5 3.5 0 016.5 0"/>',
 key:'<circle cx="7" cy="10" r="3.5"/><path d="M10.5 10H17M14.5 10v3"/>',
 network:'<circle cx="10" cy="4.5" r="2"/><circle cx="4.5" cy="15" r="2"/><circle cx="15.5" cy="15" r="2"/><path d="M9 6.3l-3.6 7M11 6.3l3.6 7M6.5 15h7"/>',
 bolt:'<path d="M11 2.5L4.5 11H10l-1 6.5L15.5 9H10z"/>',
 link:'<path d="M8.5 11.5l3-3M7 9.5L5.5 11a3 3 0 004.2 4.2L11 14M13 10.5l1.5-1.5a3 3 0 00-4.2-4.2L9 6"/>',
 'eye-off':'<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.2"/><path d="M3.5 3.5l13 13"/>',
 bug:'<rect x="6" y="6" width="8" height="10" rx="4"/><path d="M7.5 6a2.5 2.5 0 015 0M6 10H3M14 10h3M6.5 13.5L4 15M13.5 13.5L16 15M6.5 7.5L4.5 6M13.5 7.5L15.5 6M10 9v7"/>',
 hook:'<path d="M10 2.5v9a3.5 3.5 0 11-3.5-3.5"/><path d="M4.5 5.5l2 2.5 2-2.5"/>',
 'user-lock':'<circle cx="8" cy="6.5" r="3"/><path d="M2.5 16a5.5 5.5 0 018-4.9"/><rect x="11.5" y="11" width="6" height="5" rx="1.2"/><path d="M13 11V9.8a1.5 1.5 0 013 0V11"/>',
 radar:'<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3.5"/><path d="M10 10l5-5"/>',
 target:'<circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="2"/><path d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3"/>',
 box:'<path d="M10 2.5l7 3.5v8L10 17.5 3 14V6z"/><path d="M3 6l7 3.5L17 6M10 9.5v8"/>',
 bell:'<path d="M10 3a5 5 0 015 5v3l1.5 3h-13L5 11V8a5 5 0 015-5z"/><path d="M8 16.5a2 2 0 004 0"/>',
 doc:'<path d="M5 2.5h7l3 3v12H5z"/><path d="M8 10h5M8 13h5"/>',
 code:'<path d="M7 6L3 10l4 4M13 6l4 4-4 4M11 4.5l-2 11"/>'
};
export const small={
 arrow:'<path d="M3 8h10M9 4l4 4-4 4"/>',
 check:'<path d="M3 8.5l3 3 7-7"/>',
 plus:'<path d="M8 3v10M3 8h10"/>',
 chev:'<path d="M4 6l4 4 4-4"/>',
 close:'<path d="M4 4l8 8M12 4l-8 8"/>',
 play:'<path d="M5 3.5v9l7-4.5z"/>',
 pause:'<path d="M5.5 3.5v9M10.5 3.5v9"/>'
};

// Solid badge icons (64 unit grid): a raised teal shape with an ink glyph. Original artwork for the threat tiles.
const S={
 shield:'M32 4L55 12V31C55 45 45 54 32 60C19 54 9 45 9 31V12Z',
 circle:'M32 6a26 26 0 1 0 0 52a26 26 0 1 0 0-52z',
 squircle:'M20 6h24a14 14 0 0 1 14 14v24a14 14 0 0 1-14 14H20A14 14 0 0 1 6 44V20A14 14 0 0 1 20 6z',
 hex:'M32 4L56 18V46L32 60L8 46V18Z',
 diamond:'M32 4L60 32L32 60L4 32Z'
};
const ink='#04221c',mint='#8affd2',face='#00d4aa';
export const badges={
 // Padlock on a shield: ransomware locks files. Original drawing.
 ransomware:{s:S.shield,g:`<path d="M26 27v-4a6 6 0 0 1 12 0v4" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round"/><rect x="21" y="26.5" width="22" height="18.5" rx="4.2" fill="${ink}"/><circle cx="32" cy="34" r="3.1" fill="${face}"/><path d="M30.6 35h2.8l.9 6.2h-4.6z" fill="${face}"/>`},
 // Envelope with an alert badge: a message that is not what it claims to be.
 phishing:{s:S.squircle,g:`<rect x="12.5" y="21" width="34" height="24" rx="4.5" fill="${ink}"/><path d="M16 25.5L29.5 36 43 25.5" fill="none" stroke="${face}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="46.5" cy="21.5" r="9" fill="${mint}" stroke="${face}" stroke-width="3"/><path d="M46.5 16.6v5.4" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/><circle cx="46.5" cy="26.2" r="1.9" fill="${ink}"/>`},
 // Radar rings with a crosshair and a sweep: what is visible from outside.
 exposure:{s:S.circle,g:`<circle cx="32" cy="32" r="19" fill="none" stroke="${ink}" stroke-width="3.6"/><circle cx="32" cy="32" r="10.5" fill="none" stroke="${ink}" stroke-width="3.6"/><path d="M32 9v7M32 48v7M9 32h7M48 32h7" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/><circle cx="32" cy="32" r="3.6" fill="${ink}"/><path d="M32 32L45 19" stroke="${mint}" stroke-width="3.4" stroke-linecap="round"/>`},
 // Key: credentials that have left the building.
 breach:{s:S.diamond,g:`<circle cx="24" cy="32" r="9.5" fill="${ink}"/><circle cx="24" cy="32" r="3.6" fill="${face}"/><rect x="31" y="29.2" width="17" height="5.6" rx="2.8" fill="${ink}"/><rect x="38" y="33" width="4.4" height="8" rx="1.6" fill="${ink}"/><rect x="43.6" y="33" width="4.4" height="6" rx="1.6" fill="${ink}"/>`},
 // Eye with a slash: watching places that are hidden.
 darkweb:{s:S.circle,g:`<path d="M10 32c5.5-9.5 13.5-14.5 22-14.5S48.5 22.5 54 32c-5.5 9.5-13.5 14.5-22 14.5S15.5 41.5 10 32z" fill="${ink}"/><circle cx="32" cy="32" r="8.4" fill="${face}"/><circle cx="32" cy="32" r="4.2" fill="${ink}"/><circle cx="34.2" cy="29.8" r="1.4" fill="${mint}"/><path d="M15 49L49 15" stroke="${mint}" stroke-width="4" stroke-linecap="round"/>`},
 // Bug on a shield: a weakness in something that should protect.
 vuln:{s:S.shield,g:`<path d="M24 31l-7.5-4M23.6 37h-8M24.6 43l-5.6 3.6M40 31l7.5-4M40.4 37h8M39.4 43l5.6 3.6M28.6 19l-3-4.2M35.4 19l3-4.2" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><ellipse cx="32" cy="35" rx="8.4" ry="11" fill="${ink}"/><circle cx="32" cy="23" r="4.6" fill="${ink}"/><path d="M32 27.5v16" stroke="${face}" stroke-width="2.4" stroke-linecap="round"/>`},
 // Hooded figure with an empty face: an actor known only by what it leaves behind.
 actor:{s:S.squircle,g:`<path d="M32 12.5c-10 0-16.5 7.7-16.5 17.5v17c0 2.2 1.8 4 4 4h25c2.2 0 4-1.8 4-4V30c0-9.8-6.5-17.5-16.5-17.5z" fill="${ink}"/><ellipse cx="32" cy="31.5" rx="8.6" ry="9.6" fill="${face}"/><circle cx="28.4" cy="30.5" r="1.9" fill="${ink}"/><circle cx="35.6" cy="30.5" r="1.9" fill="${ink}"/><path d="M27.5 36.5h9" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`},
 // Three suppliers linked together, one link broken.
 supply:{s:S.hex,g:`<path d="M28 25.5h8M21.5 32l6.5 7M42.5 32L36 39" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/><path d="M38.2 34.4l1.6 1.6" stroke="${face}" stroke-width="5.4" stroke-linecap="round"/><rect x="15" y="19" width="13" height="13" rx="3.4" fill="${ink}"/><rect x="36" y="19" width="13" height="13" rx="3.4" fill="${ink}"/><rect x="25.5" y="39" width="13" height="13" rx="3.4" fill="${ink}"/>`},
 // Magnifier over a small graph: following links between public identifiers.
 osint:{s:S.circle,g:`<circle cx="28" cy="28" r="13" fill="none" stroke="${ink}" stroke-width="4.6"/><path d="M37.5 37.5L46.5 46.5" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><path d="M23.5 25L33 24 28 33.5z" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="23.5" cy="25" r="2.4" fill="${ink}"/><circle cx="33" cy="24" r="2.4" fill="${ink}"/><circle cx="28" cy="33.5" r="2.4" fill="${ink}"/>`},
 // Solid cube with a scan line: a file examined in isolation.
 sandbox:{s:S.squircle,g:`<path d="M32 12.5L48.5 21.5 32 30.5 15.5 21.5z" fill="${ink}"/><path d="M15.5 25L30 33v17L15.5 42z" fill="${ink}"/><path d="M48.5 25L34 33v17L48.5 42z" fill="${ink}"/><path d="M11 37h42" stroke="${mint}" stroke-width="3" stroke-linecap="round"/>`},
 // Four tiles, one of them a live signal: many sources in one workspace.
 workspace:{s:S.squircle,g:`<rect x="14" y="14" width="16.5" height="16.5" rx="4.5" fill="${ink}"/><rect x="33.5" y="14" width="16.5" height="16.5" rx="4.5" fill="${ink}"/><rect x="14" y="33.5" width="16.5" height="16.5" rx="4.5" fill="${ink}"/><circle cx="41.75" cy="41.75" r="8.4" fill="${ink}"/><circle cx="41.75" cy="41.75" r="3.2" fill="${mint}"/>`},
 // Keyhole on a shield: data that stays closed unless a role needs it.
 privacy:{s:S.shield,g:`<circle cx="32" cy="28.5" r="7.6" fill="${ink}"/><path d="M28.6 33.5h6.8l2.6 12.5H26z" fill="${ink}"/><circle cx="32" cy="28.5" r="2.6" fill="${face}"/>`},
 // Plug with a cable: findings that leave through the tools a team already runs.
 connect:{s:S.circle,g:`<rect x="26" y="15" width="4.4" height="11" rx="2.2" fill="${ink}"/><rect x="33.6" y="15" width="4.4" height="11" rx="2.2" fill="${ink}"/><rect x="21.5" y="25" width="21" height="16" rx="5" fill="${ink}"/><path d="M32 41v3c0 3.6 2.6 5.6 6 5.6h5" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round"/><circle cx="32" cy="33" r="2.6" fill="${mint}"/>`}
};