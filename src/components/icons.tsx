/* Small, consistent icon set. One stroke weight, currentColor, so icons
   inherit the affordance color of whatever state they sit inside. */
type P = { size?: number; className?: string };
const base = (size = 14) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const IconSparkle = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
    <path d="M19 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
  </svg>
);
export const IconCheck = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M20 6L9 17l-5-5" />
  </svg>
);
export const IconCheckSeal = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 2l2.4 1.8 3 .1 1 2.8 2.4 1.7-.9 2.9.9 2.9-2.4 1.7-1 2.8-3 .1L12 22l-2.4-1.8-3-.1-1-2.8L3.2 15.6l.9-2.9-.9-2.9L5.6 8l1-2.8 3-.1z" />
    <path d="M8.5 12l2.3 2.3L15.5 10" strokeWidth={2.2} />
  </svg>
);
export const IconPencil = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
  </svg>
);
export const IconLock = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V7a4 4 0 018 0v4" />
  </svg>
);
export const IconSigma = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M17 5H7l6 7-6 7h10" />
  </svg>
);
export const IconStamp = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M9 3h6l-1 6a3 3 0 106 0h0" opacity="0" />
    <path d="M12 3a3 3 0 013 3c0 1.5-1 2.5-1 4h-4c0-1.5-1-2.5-1-4a3 3 0 013-3z" />
    <path d="M6 15h12v2a2 2 0 01-2 2H8a2 2 0 01-2-2z" />
    <path d="M4 21h16" />
  </svg>
);
export const IconWarn = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 3l9.5 16.5H2.5z" />
    <path d="M12 9v5M12 17.5v.01" />
  </svg>
);
export const IconInfo = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8v.01" />
  </svg>
);
export const IconArrowRight = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const IconExternal = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M14 4h6v6M20 4l-9 9M18 13v5a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h5" />
  </svg>
);
export const IconClose = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const IconDoc = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
    <path d="M14 3v5h5" />
  </svg>
);
export const IconClock = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
export const IconFilter = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M3 5h18l-7 8v6l-4-2v-4z" />
  </svg>
);
export const IconSearch = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
);
