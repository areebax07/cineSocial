'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MotionConfig, motion } from 'framer-motion';
import { useAuth } from '@/context/auth-context';
import { AmbientBackdrop } from '@/components/layout/ambient-backdrop';
import { CinemaDock } from '@/components/layout/cinema-dock';
import { TopCommandBar } from '@/components/layout/top-command-bar';
import { CallProvider } from '@/components/calls/call-provider';

export default function MainAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/welcome');
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          className="h-10 w-10 rounded-full border-2 border-[#E5A93B]/20 border-t-[#E5A93B]"
        />
      </div>
    );
  }

  if (!user) return null;

  return (
    <MotionConfig reducedMotion="user">
    <CallProvider>
    <div className="relative min-h-screen bg-[#09090B] text-[#F4F4F6]">
      <AmbientBackdrop />
      <CinemaDock />
      <div className="relative z-10 flex min-h-screen flex-col">
        <TopCommandBar />
        <motion.main
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 pb-24 pt-4 lg:pb-12 lg:pl-24 lg:pr-8"
        >
          {children}
        </motion.main>
      </div>
    </div>
    </CallProvider>
    </MotionConfig>
  );
}