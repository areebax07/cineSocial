'use client';

import { motion } from 'framer-motion';

export function CinemaReelBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Soft golden projector glow behind the card */}
      <div className="absolute right-10 top-10 h-[420px] w-[420px] rounded-full bg-[#E5A93B]/[0.08] blur-3xl" />

      {/* Flowing Golden 35mm Celluloid Film Strip Ribbons */}
      <motion.svg
        viewBox="0 0 900 700"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{ y: [-7, 7, -7] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 h-full w-full opacity-45 will-change-transform"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="filmStripGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E5A93B" stopOpacity="0.06" />
            <stop offset="35%" stopColor="#E5A93B" stopOpacity="0.55" />
            <stop offset="65%" stopColor="#F5C767" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#E11D48" stopOpacity="0.18" />
          </linearGradient>
        </defs>

        {/* Upper Sweeping 35mm Film Ribbon */}
        <g transform="rotate(-14 450 350)">
          <path
            d="M-120 155 C 180 95, 620 225, 1040 140"
            stroke="url(#filmStripGold)"
            strokeWidth="46"
            strokeOpacity="0.14"
          />
          <path
            d="M-120 132 C 180 72, 620 202, 1040 117"
            stroke="url(#filmStripGold)"
            strokeWidth="2"
          />
          <path
            d="M-120 178 C 180 118, 620 248, 1040 163"
            stroke="url(#filmStripGold)"
            strokeWidth="2"
          />
          <path
            d="M-120 138 C 180 78, 620 208, 1040 123"
            stroke="#F5C767"
            strokeOpacity="0.7"
            strokeWidth="4"
            strokeDasharray="6 10"
          />
          <path
            d="M-120 172 C 180 112, 620 242, 1040 157"
            stroke="#F5C767"
            strokeOpacity="0.7"
            strokeWidth="4"
            strokeDasharray="6 10"
          />
          <path
            d="M-120 155 C 180 95, 620 225, 1040 140"
            stroke="#E5A93B"
            strokeOpacity="0.35"
            strokeWidth="26"
            strokeDasharray="2 54"
          />
        </g>

        {/* Lower Sweeping 35mm Film Ribbon */}
        <g transform="rotate(-11 450 520)">
          <path
            d="M-100 545 C 240 620, 620 470, 1040 565"
            stroke="url(#filmStripGold)"
            strokeWidth="46"
            strokeOpacity="0.12"
          />
          <path
            d="M-100 522 C 240 597, 620 447, 1040 542"
            stroke="url(#filmStripGold)"
            strokeWidth="2"
          />
          <path
            d="M-100 568 C 240 643, 620 493, 1040 588"
            stroke="url(#filmStripGold)"
            strokeWidth="2"
          />
          <path
            d="M-100 528 C 240 603, 620 453, 1040 548"
            stroke="#F5C767"
            strokeOpacity="0.65"
            strokeWidth="4"
            strokeDasharray="6 10"
          />
          <path
            d="M-100 562 C 240 637, 620 487, 1040 582"
            stroke="#F5C767"
            strokeOpacity="0.65"
            strokeWidth="4"
            strokeDasharray="6 10"
          />
          <path
            d="M-100 545 C 240 620, 620 470, 1040 565"
            stroke="#E5A93B"
            strokeOpacity="0.3"
            strokeWidth="26"
            strokeDasharray="2 54"
          />
        </g>
      </motion.svg>
    </div>
  );
}

/**
 * Complete Golden Twin-Reel Cinema Camera mounted cleanly on the top-right
 * corner of the VIP Screening Pass card (z-20). Each reel is its own SVG
 * rotated around its exact center so it spins in place with zero clipping.
 */
export function CornerCinemaCamera() {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
      animate={{ opacity: 1, scale: 1, rotate: -6 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute -right-7 -top-12 z-20 h-28 w-32 select-none drop-shadow-[0_12px_28px_rgba(0,0,0,0.85)]"
    >
      {/* Left Larger Film Reel (Spins smoothly in place on its center) */}
      <motion.svg
        viewBox="0 0 64 64"
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        className="absolute left-4 top-0 h-12 w-12 will-change-transform"
      >
        <circle cx="32" cy="32" r="28" fill="#141418" stroke="#E5A93B" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="22" stroke="#E5A93B" strokeOpacity="0.35" strokeWidth="1" fill="none" />
        <circle cx="32" cy="32" r="6" fill="#09090B" stroke="#F5C767" strokeWidth="2" />
        <circle cx="32" cy="16" r="4.2" fill="#09090B" stroke="#E5A93B" strokeWidth="1.5" />
        <circle cx="32" cy="48" r="4.2" fill="#09090B" stroke="#E5A93B" strokeWidth="1.5" />
        <circle cx="16" cy="32" r="4.2" fill="#09090B" stroke="#E5A93B" strokeWidth="1.5" />
        <circle cx="48" cy="32" r="4.2" fill="#09090B" stroke="#E5A93B" strokeWidth="1.5" />
      </motion.svg>

      {/* Right Smaller Film Reel (Counter-spins smoothly in place on its center) */}
      <motion.svg
        viewBox="0 0 52 52"
        animate={{ rotate: -360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        className="absolute left-[62px] top-2 h-10 w-10 will-change-transform"
      >
        <circle cx="26" cy="26" r="22" fill="#141418" stroke="#E5A93B" strokeWidth="2.5" />
        <circle cx="26" cy="26" r="17" stroke="#E5A93B" strokeOpacity="0.35" strokeWidth="1" fill="none" />
        <circle cx="26" cy="26" r="5" fill="#09090B" stroke="#F5C767" strokeWidth="2" />
        <circle cx="26" cy="13" r="3.4" fill="#09090B" stroke="#E5A93B" strokeWidth="1.4" />
        <circle cx="26" cy="39" r="3.4" fill="#09090B" stroke="#E5A93B" strokeWidth="1.4" />
        <circle cx="13" cy="26" r="3.4" fill="#09090B" stroke="#E5A93B" strokeWidth="1.4" />
        <circle cx="39" cy="26" r="3.4" fill="#09090B" stroke="#E5A93B" strokeWidth="1.4" />
      </motion.svg>

      {/* Camera Body, Lens Hood & Crimson Recording Dot */}
      <svg
        viewBox="0 0 130 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute bottom-0 left-0 h-16 w-32"
      >
        {/* Lens Hood pointing left toward the card title */}
        <path
          d="M34 18L10 10V52L34 44V18Z"
          fill="#141418"
          stroke="#E5A93B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Main Camera Body */}
        <rect
          x="34"
          y="10"
          width="72"
          height="42"
          rx="10"
          fill="#141418"
          stroke="#E5A93B"
          strokeWidth="2.2"
        />
        {/* Inner Film Magazine Plate */}
        <rect
          x="43"
          y="18"
          width="54"
          height="26"
          rx="6"
          stroke="#E5A93B"
          strokeOpacity="0.32"
          strokeWidth="1.2"
        />
        {/* Crimson Live Recording Indicator */}
        <circle cx="96" cy="19" r="2.8" fill="#E11D48" />
        {/* Tripod Base */}
        <path
          d="M62 52L52 68M78 52L88 68M70 52V70"
          stroke="#E5A93B"
          strokeOpacity="0.65"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  );
}