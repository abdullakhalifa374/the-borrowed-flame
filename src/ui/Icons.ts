// Unified 1.5px stroke, geometric-brass handcrafted SVG icon kit
export const ICONS = {
  lantern: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 5a3 3 0 0 1 6 0"/>
    <path d="M7 8h10l-1-3H8L7 8Z"/>
    <rect x="7" y="8" width="10" height="11" rx="2"/>
    <path d="M5.5 19h13"/>
    <path d="M12 11.2c1.5 1.8 1.5 3.6 0 4.8-1.5-1.2-1.5-3 0-4.8Z" fill="currentColor" stroke="none"/>
  </svg>`,

  eye: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/>
    <circle cx="12" cy="12" r="2.8"/>
  </svg>`,

  flame: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 3.5c3.5 4.2 5.5 7 5.5 10.2a5.5 5.5 0 1 1-11 0c0-3.2 2-6 5.5-10.2Z"/>
    <path d="M12 11.5c1.3 1.5 2 2.7 2 4a2 2 0 1 1-4 0c0-1.3.7-2.5 2-4Z" fill="currentColor" stroke="none"/>
  </svg>`,

  constellation: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="5" cy="17" r="1.6" fill="currentColor"/>
    <circle cx="11" cy="8" r="1.8" fill="currentColor"/>
    <circle cx="19" cy="6" r="1.5" fill="currentColor"/>
    <circle cx="17" cy="16" r="1.5" fill="currentColor"/>
    <path d="M6.2 15.6 9.9 9.5M12.7 7.6l4.8-1.2M12 9.6l4.1 5.1"/>
  </svg>`,

  compass: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="8.5"/>
    <polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6" fill="currentColor" stroke="none"/>
  </svg>`,

  menu: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
    <path d="M4.5 7.5h15M4.5 12h15M4.5 16.5h15"/>
  </svg>`,

  tea: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4Z"/>
    <path d="M16 11h1.8a2.2 2.2 0 0 1 0 4.4H16"/>
    <path d="M8.5 6.5c0-1 .8-1.5.8-2.5M12.5 6.5c0-1 .8-1.5.8-2.5"/>
  </svg>`,

  shard: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
    <polygon points="12,3 17.5,12 12,21 6.5,12"/>
    <path d="M12 3v18M6.5 12h11" opacity="0.45"/>
  </svg>`,

  bell: (rung: boolean) => `<svg viewBox="0 0 20 20" width="15" height="15" fill="${rung ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 3.2c-2.6 0-4.5 2-4.5 4.8v2.7L4 13.2h12l-1.5-2.5V8c0-2.8-1.9-4.8-4.5-4.8Z"/>
    <path d="M8.5 15.6a1.7 1.7 0 0 0 3 0" fill="none"/>
  </svg>`,

  diamond: `<svg viewBox="0 0 12 12" width="9" height="9" fill="currentColor"><polygon points="6,1 11,6 6,11 1,6"/></svg>`,

  chevronDown: `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 6 4 4 4-4"/></svg>`,

  soundOn: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="11 5 6 9 3 9 3 15 6 15 11 19 11 5"/>
    <path d="M15.5 8.5a5 5 0 0 1 0 7"/>
    <path d="M18.5 5.5a9 9 0 0 1 0 13"/>
  </svg>`,

  soundOff: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="11 5 6 9 3 9 3 15 6 15 11 19 11 5"/>
    <path d="m16 9 5 6M21 9l-5 6"/>
  </svg>`,

  music: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 18V5l11-2v13"/>
    <circle cx="6.5" cy="18" r="2.5"/>
    <circle cx="17.5" cy="16" r="2.5"/>
  </svg>`,

  book: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z"/>
    <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 21.5V5.5Z"/>
  </svg>`,

  sun: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
  </svg>`,

  moon: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z"/>
  </svg>`,

  pause: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
    <path d="M8.5 5.5v13M15.5 5.5v13"/>
  </svg>`,

  download: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16"/>
  </svg>`,

  upload: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 15V4m0 0-4 4m4-4 4 4M4 19h16"/>
  </svg>`,

  play: `<svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor"><polygon points="4,2.5 13.5,8 4,13.5"/></svg>`,

  help: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <path d="M9.5 9.2a2.6 2.6 0 0 1 5 1c0 1.8-2.5 2-2.5 3.6"/>
    <circle cx="12" cy="17.2" r="0.8" fill="currentColor" stroke="none"/>
  </svg>`,
};
