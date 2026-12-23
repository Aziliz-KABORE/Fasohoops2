'use client';

export function BasketballCourtHero() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-90"
    >
      {/* Ambient arena glow */}
      <div className="animate-pulse-glow absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-orange/25 blur-3xl" />
      <div className="animate-pulse-glow stagger-2 absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-brand-gold/15 blur-3xl" />

      {/* Half-court hardwood tactical SVG lines */}
      <svg
        viewBox="0 0 600 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute right-0 bottom-0 h-full w-auto max-w-none opacity-25 sm:opacity-35"
      >
        {/* Outer court boundary */}
        <rect
          x="40"
          y="20"
          width="540"
          height="380"
          rx="12"
          stroke="#F2A93B"
          strokeWidth="2"
          strokeDasharray="420"
          className="animate-court-draw"
        />
        {/* Half-court center circle */}
        <circle
          cx="580"
          cy="210"
          r="64"
          stroke="#E8590C"
          strokeWidth="2"
          strokeDasharray="420"
          className="animate-court-draw"
        />
        {/* 3-point arc */}
        <path
          d="M 40 70 H 145 C 260 70 320 135 320 210 C 320 285 260 350 145 350 H 40"
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="2"
          strokeDasharray="420"
          className="animate-court-draw"
        />
        {/* Key / Paint */}
        <rect
          x="40"
          y="140"
          width="175"
          height="140"
          fill="#E8590C"
          fillOpacity="0.14"
          stroke="#F2A93B"
          strokeWidth="2"
        />
        {/* Free throw circle */}
        <circle
          cx="215"
          cy="210"
          r="56"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
        {/* Hoop & Backboard */}
        <line x1="68" y1="184" x2="68" y2="236" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="84" cy="210" r="10" stroke="#E8590C" strokeWidth="3" />
        {/* Shot arc trajectory */}
        <path
          d="M 320 120 Q 195 55 88 205"
          stroke="#F2A93B"
          strokeWidth="2"
          strokeDasharray="5 5"
          strokeOpacity="0.85"
        />
      </svg>

      {/* Floating basketball emblem */}
      <div className="animate-float-ball absolute top-10 right-10 hidden h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-white/5 backdrop-blur-sm lg:flex">
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none">
          <circle cx="32" cy="32" r="26" fill="#E8590C" />
          <path
            d="M6 32H58M32 6V58M13 14C22 22 22 42 13 50M51 14C42 22 42 42 51 50"
            stroke="#16192B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
