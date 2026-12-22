<template>
<svg v-once width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-home" viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-4V15h-5v5.5h-4A1.5 1.5 0 0 1 4 19z"/></symbol>
<symbol id="i-book" viewBox="0 0 24 24"><path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15.5H7A2.5 2.5 0 0 1 4.5 18V5A1.5 1.5 0 0 1 6 3.5zM4.5 18A2.5 2.5 0 0 1 7 15.5h11.5M9 8h5"/></symbol>
<symbol id="i-build" viewBox="0 0 24 24"><path d="M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 15 5v15.5M15 10h3a1.5 1.5 0 0 1 1.5 1.5v9M3 20.5h18M8.5 8h3M8.5 12h3M8.5 16h3"/></symbol>
<symbol id="i-grid" viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><path d="M16.75 13.5V20M13.5 16.75H20"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
<symbol id="i-prev" viewBox="0 0 24 24"><path d="m14.5 6-6 6 6 6"/></symbol>
<symbol id="i-next" viewBox="0 0 24 24"><path d="m9.5 6 6 6-6 6"/></symbol>
<symbol id="i-food" viewBox="0 0 24 24"><path d="M4 11h16a8 8 0 0 1-5 7.4V20H9v-1.6A8 8 0 0 1 4 11zM9 7.5c0-1.5 1.5-1.5 1.5-3M13.5 7.5c0-1.5 1.5-1.5 1.5-3"/></symbol>
<symbol id="i-cafe" viewBox="0 0 24 24"><path d="M5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M9 6V4M13 6V4"/></symbol>
<symbol id="i-bus" viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="13" rx="3"/><path d="M5 11h14M8 17v2.5M16 17v2.5M8.5 14h.01M15.5 14h.01"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="4"/><path d="m10.5 9.5 4 2.5-4 2.5z"/></symbol>
<symbol id="i-tel" viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="3"/><path d="M11 17.5h2"/></symbol>
<symbol id="i-bag" viewBox="0 0 24 24"><path d="M5.5 8.5h13l1 11.5h-15zM9 11V7a3 3 0 0 1 6 0v4"/></symbol>
<symbol id="i-life" viewBox="0 0 24 24"><path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/></symbol>
<symbol id="i-etc" viewBox="0 0 24 24"><path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3.5"/></symbol>
<symbol id="i-coin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="m8 9.5 2 5.5 2-5.5 2 5.5 2-5.5M7.5 12h9"/></symbol>
<symbol id="i-lap" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 19h18"/></symbol>
<symbol id="i-pen" viewBox="0 0 24 24"><path d="m5 19 1-4.5L15.5 5l3.5 3.5L9.5 18z"/></symbol>
<symbol id="i-time" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>
<symbol id="i-acorn" viewBox="0 0 260 220">
<ellipse cx="130" cy="206" rx="62" ry="8" fill="#6fb0ea"/>
<path d="M62 92q-4 62 42 98 14 11 26 18 12-7 26-18 46-36 42-98z" fill="#e0a05c"/>
<path d="M198 92q4 62-42 98-14 11-26 18-5-3-10-7 54-34 52-109z" fill="#c98445"/>
<path d="M82 112q2 34 22 58" fill="none" stroke="#f4c78d" stroke-width="9" stroke-linecap="round"/>
<path d="M126 38q-2-20 12-30" fill="none" stroke="#7a4d2b" stroke-width="13" stroke-linecap="round"/>
<path d="M46 92q-4-58 84-60 88 2 84 60 0 14-16 14H62q-16 0-16-14z" fill="#9a6238"/>
<path d="M150 34q66 8 64 58 0 14-16 14h-34q26-32-14-72z" fill="#7f4e2b"/>
<path d="M72 62q12 12 26 0t26 0 26 0 26 0M58 84q12 12 27 0t27 0 27 0 27 0 27 0" fill="none" stroke="#c08a5a" stroke-width="5" stroke-linecap="round"/>
<circle cx="106" cy="138" r="6.5" fill="#1f2b47"/><circle cx="154" cy="138" r="6.5" fill="#1f2b47"/><circle cx="108" cy="136" r="2" fill="#fff"/><circle cx="156" cy="136" r="2" fill="#fff"/>
<path d="M121 146q9 9 18 0" fill="none" stroke="#1f2b47" stroke-width="4.5" stroke-linecap="round"/>
<ellipse cx="92" cy="152" rx="9" ry="6" fill="#ff9d8a"/><ellipse cx="168" cy="152" rx="9" ry="6" fill="#ff9d8a"/>
</symbol>
<symbol id="i-pig" viewBox="0 0 260 220">
<ellipse cx="132" cy="204" rx="104" ry="10" fill="#6fb0ea"/>
<path d="M78 160v36q0 6 6 6h16q6 0 6-6v-22zM162 168v28q0 6 6 6h16q6 0 6-6v-40z" fill="#ef8fa3"/>
<path d="M222 104q22-4 18-20t-17-7" fill="none" stroke="#ef8fa3" stroke-width="7" stroke-linecap="round"/>
<path d="M36 118q8-58 96-60 92 0 94 66 0 58-92 60-60 0-82-26l-20-6q-8-3-8-12v-12q0-9 12-10z" fill="#ffb3c1"/>
<path d="M60 160q30 14 72 13 78-2 94-52 2 63-92 63-56 0-74-24z" fill="#f79db0"/>
<path d="M74 78q-14-20-4-36 24 2 34 24z" fill="#f79db0"/><path d="M96 70q22-12 52-10" stroke="#ffd6de" stroke-width="7" fill="none" stroke-linecap="round"/>
<rect x="130" y="66" width="46" height="8" rx="4" fill="#a8455b"/>
<circle cx="72" cy="112" r="6" fill="#1f2b47"/><circle cx="74" cy="110" r="2" fill="#fff"/><ellipse cx="86" cy="132" rx="11" ry="7" fill="#ff8da0"/>
<path d="M30 132v8M40 133v8" stroke="#c9637a" stroke-width="5" stroke-linecap="round"/><path d="M52 146q8 7 16 2" stroke="#a8455b" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="153" cy="34" r="25" fill="#e8b32f"/><circle cx="150" cy="32" r="25" fill="#ffd95c"/><circle cx="150" cy="32" r="18" fill="none" stroke="#e8b32f" stroke-width="3"/>
<path d="m141 25 4.5 14 4.5-13 4.5 13 4.5-14M139 32h22" fill="none" stroke="#a87708" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</symbol>
<symbol id="i-gear" viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></symbol>
<symbol id="i-link" viewBox="0 0 24 24"><path d="M9 5H6a1.5 1.5 0 0 0-1.5 1.5v11A1.5 1.5 0 0 0 6 19h11a1.5 1.5 0 0 0 1.5-1.5V15M13 5h6v6M19 5l-8 8"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/></symbol>
</defs></svg>
</template>
