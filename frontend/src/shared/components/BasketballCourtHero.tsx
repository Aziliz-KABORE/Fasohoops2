'use client';

export function BasketballCourtHero() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden motion-safe:animate-hero-enter motion-reduce:animate-none"
    >
      {/* Subtle blended court watermark — no detached frame, respects light/dark CSS variables */}
      <svg
        viewBox="0 0 600 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute right-0 bottom-0 h-full w-auto max-w-none text-[var(--hero-accent)] opacity-[0.11] dark:opacity-[0.14]"
      >
        {/* Half-court center arc */}
        <circle cx="580" cy="210" r="68" stroke="currentColor" strokeWidth="2" />
        {/* 3-point arc */}
        <path
          d="M 40 70 H 145 C 260 70 320 135 320 210 C 320 285 260 350 145 350 H 40"
          stroke="currentColor"
          strokeWidth="2"
        />
        {/* Key / Paint */}
        <rect
          x="40"
          y="140"
          width="175"
          height="140"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        {/* Free throw circle */}
        <circle
          cx="215"
          cy="210"
          r="56"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeDasharray="6 6"
        />
        {/* Hoop & Backboard */}
        <line x1="68" y1="184" x2="68" y2="236" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="84" cy="210" r="10" stroke="currentColor" strokeWidth="2.5" />
      </svg>
    </div>
  );
}
