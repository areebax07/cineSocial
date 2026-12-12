'use client';

import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect } from 'react';

export function AmbientBackdrop() {
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const springX = useSpring(mouseX, { damping: 35, stiffness: 120 });
  const springY = useSpring(mouseY, { damping: 35, stiffness: 120 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX - 250);
      mouseY.set(e.clientY - 250);
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [mouseX, mouseY]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Slowly drifting warm projector gold orb */}
      <motion.div
        animate={{
          x: [0, 60, -30, 0],
          y: [0, -40, 30, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 left-1/4 h-[460px] w-[460px] rounded-full bg-[#E5A93B]/[0.07] blur-[120px] will-change-transform"
      />

      {/* Slowly drifting velvet crimson ambient orb */}
      <motion.div
        animate={{
          x: [0, -50, 40, 0],
          y: [0, 50, -30, 0],
          scale: [1, 0.94, 1.06, 1],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-0 right-1/5 h-[420px] w-[420px] rounded-full bg-[#E11D48]/[0.05] blur-[130px] will-change-transform"
      />

      {/* Interactive cursor spotlight */}
      <motion.div
        style={{ x: springX, y: springY }}
        className="hidden md:block h-[500px] w-[500px] rounded-full bg-[#E5A93B]/[0.045] blur-[100px] will-change-transform"
      />

      {/* Subtle cinema grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.6) 0.5px, transparent 0.5px)',
          backgroundSize: '18px 18px',
        }}
      />
    </div>
  );
}