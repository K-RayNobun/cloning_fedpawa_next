// Jeu d'icônes SVG inline — monochromes, héritent de currentColor.

const base: React.SVGProps<SVGSVGElement> = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function Icon({ name, size = 24, className = "" }) {
  const paths = ICONS[name] || ICONS.info;
  // F13 (audit défaillance 13) : un nom inconnu rendait un SVG vide sans
  // aucune erreur — avertissement console en développement.
  if (process.env.NODE_ENV !== "production" && !ICONS[name]) {
    console.warn(`[icons] nom d'icône inconnu : "${name}" (fallback info rendu)`);
  }
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} {...base}>
      {paths}
    </svg>
  );
}

const ICONS = {
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  rocket: (
    <>
      <path d="M12 15c-2 0-3-1-3-3 0-3.5 1.5-7 6-9.5C17.5 5 19 8.5 19 12c0 2-1 3-3 3h-4z" transform="rotate(45 12 12) translate(1 -1)" />
      <path d="M5 15c-1 2-1 4-1 5 1 0 3 0 5-1M9 15l-3 6M15 15l3 6" />
      <circle cx="13.5" cy="10.5" r="1.6" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V5l7-2v18M11 21h9V9l-9-3" />
      <path d="M14 12h2M14 15h2M14 18h2M6.5 8h2M6.5 12h2M6.5 16h2" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 16v-5M12 16V8M16 16v-8" />
    </>
  ),
  home: (
    <>
      <path d="M3 11l9-7 9 7" />
      <path d="M5 10v10h14V10" />
      <path d="M10 20v-6h4v6" />
    </>
  ),
  coins: (
    <>
      <circle cx="9" cy="9" r="6" />
      <path d="M15.5 8a6 6 0 1 1-7.4 7.4" />
      <path d="M9 6.5v5M7 8.2c0-.9.9-1.2 2-1.2s2 .3 2 1.2-1 1.2-2 1.4-2 .5-2 1.3 1 1.3 2 1.3 2-.4 2-1.3" transform="translate(0 -0.5)" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  pen: (
    <>
      <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z" />
      <path d="M13.5 6.5l3 3" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.4-6.5-10A6.5 6.5 0 0 1 19 11c0 4.6-7 10-7 10z" transform="translate(0 -1)" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  check: <path d="M4 12.5l5 5L20 6.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  arrow: <path d="M4 12h14M13 6l6 6-6 6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5L21 21" />
    </>
  ),
  mail: (
    <>
      <path d="M3 6h18v12H3z" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  phone: <path d="M5 4h4l1.5 4.5-2.2 1.7a12 12 0 0 0 5.5 5.5l1.7-2.2L20 15v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
    </>
  ),
  quote: <path d="M10 8c-3 1-5 3.5-5 7v1h5v-6H7.5C8 9 9 8.5 10.5 8.2L10 8zm9 0c-3 1-5 3.5-5 7v1h5v-6h-2.5c.5-1 1.5-1.5 3-1.8L19 8z" fill="currentColor" stroke="none" />,
  whatsapp: (
    <>
      <path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3z" />
      <path d="M8.8 8.6c.2-.4.4-.4.7-.4h.6c.2 0 .4 0 .6.5s.7 1.6.7 1.7-.1.4-.3.7l-.4.5c-.1.2-.2.4 0 .7a10 10 0 0 0 2 2.4c.8.6 1.3.8 1.6.9s.4 0 .6-.2l.8-.9c.2-.3.4-.2.7-.1l1.6.8c.2.1.4.2.4.4a2 2 0 0 1-1.4 1.9c-.6.2-1.3.3-3.5-.7a9.5 9.5 0 0 1-4-3.7c-.4-.7-.9-1.6-.9-2.6s.5-1.6.9-2z" fill="currentColor" stroke="none" />
    </>
  ),
  file: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4M9 12h6M9 16h6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  steps: <path d="M4 6h6M4 12h10M4 18h14" />,
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z" fill="currentColor" stroke="none" />,
  plane: <path d="M10.5 20l1.5-6.5 6.5-2a2 2 0 1 0-1.9-3.4L9.6 10 4 8.4v2l4.5 1.6L8 17l-2 .8-.6 2.2 3.4-.8.7.8z" />,
  close: (
    <>
      <path d="M6 6l12 12M18 6L6 18" />
    </>
  ),
  calc: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 7h8M8 12h2M8 16h2M14 12h2M14 16h2" />
    </>
  ),
  bell: (
    <>
      <path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6" />
      <path d="M10.3 19a2 2 0 0 0 3.4 0" />
    </>
  ),
  userCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="10" r="3" />
      <path d="M6.8 19a5.5 5.5 0 0 1 10.4 0" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </>
  ),
  moon: <path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.8 6.8 0 0 0 9.7 9.7z" />,
};
