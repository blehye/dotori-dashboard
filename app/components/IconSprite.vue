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
<symbol id="i-bank" viewBox="0 0 24 24"><path d="M4 9.500 12 5l8 4.500M5 20h14M7 10v7M12 10v7M17 10v7"/></symbol>
<symbol id="i-etc" viewBox="0 0 24 24"><path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3.5"/></symbol>
<symbol id="i-coin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="m8 9.5 2 5.5 2-5.5 2 5.5 2-5.5M7.5 12h9"/></symbol>
<symbol id="i-lap" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 19h18"/></symbol>
<symbol id="i-pen" viewBox="0 0 24 24"><path d="m5 19 1-4.5L15.5 5l3.5 3.5L9.5 18z"/></symbol>
<symbol id="i-time" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>
<symbol id="i-acorn" viewBox="0 0 260 220">
<ellipse cx="130" cy="206" rx="62" ry="8" style="fill:var(--shade,#00000022)"/>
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
<symbol id="i-gear" viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></symbol>
<symbol id="i-link" viewBox="0 0 24 24"><path d="M9 5H6a1.5 1.5 0 0 0-1.5 1.5v11A1.5 1.5 0 0 0 6 19h11a1.5 1.5 0 0 0 1.5-1.5V15M13 5h6v6M19 5l-8 8"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><path d="M6.500 4.500h11A2.500 2.500 0 0 1 20 7v7a2.500 2.500 0 0 1-2.500 2.500H12L7.500 20v-3.500h-1A2.500 2.500 0 0 1 4 14V7a2.500 2.500 0 0 1 2.500-2.500zM8.500 9h7M8.500 12.500h4"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/></symbol>
<symbol id="i-gift" viewBox="0 0 24 24"><path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7M3.500 8h17v4h-17zM12 8v12.500M12 8c-1.500-4.500-6.500-5-6.500-2.200C5.500 7.500 8 8 12 8zM12 8c1.500-4.500 6.500-5 6.500-2.200C18.500 7.500 16 8 12 8z"/></symbol>
<symbol id="i-box" viewBox="0 0 24 24"><path d="M4.500 8.500h15V19a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 19zM3.500 4h17v4.500h-17zM9.500 12.500h5"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4.500 6.500h15M4.500 12h15M4.500 17.500h15"/></symbol>
<symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
<symbol id="i-up" viewBox="0 0 24 24"><path d="m6 14.500 6-6 6 6"/></symbol>
<symbol id="i-dn" viewBox="0 0 24 24"><path d="m6 9.500 6 6 6-6"/></symbol>
<symbol id="i-pump" viewBox="0 0 24 24"><path d="M7 10h10v9a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 7 19zM12 10V5M9.500 5h7v2"/></symbol>
<symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3.500s6 6.500 6 10.500a6 6 0 0 1-12 0c0-4 6-10.500 6-10.500z"/></symbol>
    <symbol id="i-lip" viewBox="0 0 24 24"><path d="M8 12.500h8v8H8zM9.500 12.500V7l5-3.500v9"/></symbol>
<symbol id="i-base" viewBox="0 0 24 24"><path d="M4 13h16v3.500a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM5.500 13a6.500 6.500 0 0 1 13 0"/></symbol>
<symbol id="i-brush" viewBox="0 0 24 24"><path d="M9.500 13h5v7.500h-5zM9.500 13c-3-3-2-7.500 2.500-9.500 4.500 2 5.500 6.500 2.500 9.500"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M3.500 12c4.500-7 12.500-7 17 0-4.500 7-12.500 7-17 0z"/><circle cx="12" cy="12" r="2.500"/></symbol>
<symbol id="i-dots" viewBox="0 0 24 24"><path d="M12 5.5h.01M12 12h.01M12 18.5h.01" stroke-width="3.5"/></symbol>
<symbol id="i-share" viewBox="0 0 24 24"><path d="M12 15V3.500M8 7l4-3.500L16 7M8 10.500H5.500v10h13v-10H16"/></symbol>
<symbol id="i-addbox" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/></symbol>
<symbol id="i-install" viewBox="0 0 24 24"><path d="M12 4.500H5A1.500 1.500 0 0 0 3.500 6v9A1.500 1.500 0 0 0 5 16.500h14a1.500 1.500 0 0 0 1.500-1.500v-2M8 20h8M16.500 3.500V11M13.500 8l3 3 3-3"/></symbol>
<symbol id="i-web" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c4.500 4.700 4.500 12.300 0 17M12 3.500c-4.500 4.700-4.500 12.300 0 17"/></symbol>
<symbol id="i-moped" viewBox="0 0 24 24"><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="18.500" cy="17.500" r="2.500"/><path d="M9 17.500h4.500c.3-2.500 1.300-4 3-5L14.500 5H12M16.500 12.500l1.300 2.500M3.500 14.500c.5-2.500 2-3.700 4.500-3.700h4l1.500 3.700M5.500 8h5.500"/></symbol>
<symbol id="i-cut" viewBox="0 0 24 24"><circle cx="6.500" cy="7" r="2.500"/><circle cx="6.500" cy="17" r="2.500"/><path d="M8.700 8.300 20 17M8.700 15.700 20 7"/></symbol>
<symbol id="i-ticket" viewBox="0 0 24 24"><path d="M4 6.500h16v3.700a1.800 1.800 0 0 0 0 3.600v3.700H4v-3.700a1.800 1.800 0 0 0 0-3.600zM14 6.500v2M14 11v2M14 15.500v2"/></symbol>
<symbol id="i-bed" viewBox="0 0 24 24"><path d="M3.500 19.500V5.500M3.500 16.500h17v3M20.500 16.500V13a3 3 0 0 0-3-3h-7v6.500"/><circle cx="7" cy="12.500" r="1.600"/></symbol>
<symbol id="i-ok" viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500"/></symbol>
</defs></svg>
</template>
