export function Icon({ name }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m16 16 5 5" /></>,
    heart: <path d="M20.8 8.8c0 5.5-8.8 11-8.8 11S3.2 14.3 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z" />,
    cart: <><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 7H6" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" /><path d="M10 21h4" /></>,
    hammer: <><path d="m14 6 4 4" /><path d="m12 8 4-4 5 5-4 4" /><path d="m3 21 11-11" /><path d="m7 17 2 2" /></>,
    user: <><circle cx="12" cy="7.5" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
    chevron: <path d="m6 9 6 6 6-6" />,
  };
  return <svg className={`icon icon-${name}`} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function CategoryIcon({ name }) {
  const drawings = {
    fan: <><circle cx="12" cy="12" r="2" /><path d="M12 10c-1-3-1-6 1-7 2-1 4 1 3 3l-2 5M14 12c3-1 6-1 7 1 1 2-1 4-3 3l-5-2M12 14c1 3 1 6-1 7-2 1-4-1-3-3l2-5M10 12c-3 1-6 1-7-1-1-2 1-4 3-3l5 2" /></>,
    cpu: <><rect x="5" y="5" width="14" height="14" rx="2" /><rect x="9" y="9" width="6" height="6" rx="1" />{[7, 11, 15, 19].map((n) => <g key={n}><path d={`M${n} 2v3M${n} 19v3M2 ${n}h3M19 ${n}h3`} /></g>)}</>,
    'external-drive': <><path d="M12 3v9" /><path d="m9 9 3 3 3-3" /><rect x="3" y="13" width="18" height="8" rx="2" /><circle cx="7" cy="17" r=".7" /><path d="M11 17h6" /></>,
    gamepad: <><path d="M7 8h10a4 4 0 0 1 3.8 3l1 4.5a2.5 2.5 0 0 1-4.1 2.4L15 16H9l-2.7 1.9a2.5 2.5 0 0 1-4.1-2.4l1-4.5A4 4 0 0 1 7 8Z" /><path d="M7 11v4M5 13h4M16.5 12.5h.1M18.5 14.5h.1" /></>,
    headphones: <><path d="M4 13v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="12" width="4" height="8" rx="2" /><rect x="17" y="12" width="4" height="8" rx="2" /></>,
    keyboard: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8" /></>,
    laptop: <><rect x="5" y="4" width="14" height="12" rx="1.5" /><path d="M2 19h20l-2-3H4l-2 3Z" /></>,
    mouse: <><rect x="7" y="3" width="10" height="18" rx="5" /><path d="M12 4v5" /></>,
    monitor: <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M12 18v3M8 21h8M12 1v3" /></>,
    gpu: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="9" cy="12" r="2.5" /><circle cx="16" cy="12" r="1.5" /><path d="M3 9H1v6h2M7 18v2M17 18v2" /></>,
    drive: <><rect x="3" y="6" width="18" height="12" rx="3" /><path d="M7 15h.1M10 15h7" /></>,
    mic: <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" /></>,
    motherboard: <><rect x="4" y="3" width="16" height="18" rx="2" /><rect x="7" y="6" width="5" height="5" rx="1" /><circle cx="15.5" cy="8.5" r="1.5" /><circle cx="9" cy="16" r="2" /><path d="M13 14h4v4h-4" /></>,
    network: <><rect x="9" y="3" width="6" height="5" rx="1" /><rect x="2" y="16" width="6" height="5" rx="1" /><rect x="16" y="16" width="6" height="5" rx="1" /><path d="M12 8v4M5 16v-4h14v4" /></>,
    switch: <><path d="M4 6h16a2 2 0 0 1 2 2v8l-4 4H6l-4-4V8a2 2 0 0 1 2-2Z" /><path d="M7 11h.1M11 11h.1M15 11h.1M19 11h.1" /></>,
    case: <><path d="m12 2 9 5v10l-9 5-9-5V7l9-5Z" /><path d="m3.5 7.5 8.5 5 8.5-5M12 13v9" /></>,
    speaker: <><rect x="4" y="3" width="16" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><circle cx="12" cy="17" r="1" /></>,
    computer: <><rect x="3" y="4" width="18" height="10" rx="2" /><rect x="5" y="17" width="14" height="4" rx="1" /><path d="M12 14v3" /></>,
    bolt: <path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" />,
    ram: <><rect x="3" y="7" width="18" height="10" rx="2" /><path d="M7 7v4M11 7v4M15 7v4M19 7v4M7 17v3M11 17v3M15 17v3M19 17v3" /></>,
    server: <><rect x="3" y="3" width="18" height="7" rx="2" /><rect x="3" y="14" width="18" height="7" rx="2" /><circle cx="7" cy="6.5" r=".7" /><circle cx="7" cy="17.5" r=".7" /><path d="M11 7h6M11 18h6" /></>,
    drop: <><path d="M12 3c-2 4-7 8-7 12a7 7 0 0 0 14 0c0-4-5-8-7-12Z" /></>,
    battery: <><rect x="4" y="7" width="16" height="12" rx="2" /><path d="M8 4v3M16 4v3M13 9l-3 5h3l-2 3" /></>,
    webcam: <><circle cx="12" cy="10" r="7" /><circle cx="12" cy="10" r="2" /><path d="M12 17v4M8 21h8" /></>,
  };
  return <svg className="category-svg" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{drawings[name]}</svg>;
}
