/* 极简线条图标 — SVG */

function icon(viewBox, children) {
  return function Icon({ size = 24, color = 'currentColor', stroke = 1.5 }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    );
  };
}

export const IconHome = icon('0 0 24 24',
  <>
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </>
);

export const IconShirt = icon('0 0 24 24',
  <>
    <path d="M6 2h12l-2 6h-2.5L12 4.5 10.5 8H8z" />
    <path d="M8 8v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V8" />
  </>
);

export const IconLayers = icon('0 0 24 24',
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <rect x="7" y="7" width="18" height="18" rx="2" />
  </>
);

export const IconCalendar = icon('0 0 24 24',
  <>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="3" y1="10" x2="21" y2="10" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="16" y1="2" x2="16" y2="6" />
  </>
);

export const IconSettings = icon('0 0 24 24',
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
  </>
);

export const IconPlus = icon('0 0 24 24',
  <>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </>
);

export const IconCamera = icon('0 0 24 24',
  <>
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </>
);

export const IconArrowRight = icon('0 0 24 24',
  <polyline points="9 18 15 12 9 6" />
);

export const IconSun = icon('0 0 24 24',
  <>
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </>
);
