'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/auth-context';

function CallbackInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setTokenAndLoadUser } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    const next = searchParams.get('next') || '/';

    if (!token) {
      router.replace('/login');
      return;
    }

    setTokenAndLoadUser(token)
      .then(() => {
        router.replace(next);
      })
      .catch(() => {
        router.replace('/login');
      });
  }, [searchParams, router, setTokenAndLoadUser]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#09090B] text-zinc-300">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.3, repeat: Infinity, ease: 'linear' }}
        className="h-10 w-10 rounded-full border-2 border-[#E5A93B]/20 border-t-[#E5A93B]"
      />
      <p className="font-mono-meta text-xs uppercase tracking-widest text-zinc-400">
        Issuing Screening Room Pass...
      </p>
    </div>
  );
}

export default function GoogleAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090B]" />
      }
    >
      <CallbackInner />
    </Suspense>
  );
}