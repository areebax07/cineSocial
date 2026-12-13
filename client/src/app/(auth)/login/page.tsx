'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { CinemaAuthShell } from '@/components/auth/cinema-auth-shell';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { setTokenAndLoadUser } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/auth/login', { email, password });
      const loadedUser = await setTokenAndLoadUser(data.accessToken);
      if (loadedUser && (!loadedUser.favouriteGenres || loadedUser.favouriteGenres.length === 0)) {
        router.push('/onboarding');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || 'Invalid email or password. Try again.';
      setError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CinemaAuthShell
      title="Welcome back"
      subtitle="Step back into your personal screening room."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300"
          >
            {error}
          </motion.div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="areeba@cinesocial.app"
              className="w-full rounded-2xl border border-white/[0.08] bg-[#18181C] py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-[#E5A93B]/60 focus:ring-2 focus:ring-[#E5A93B]/15"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-white/[0.08] bg-[#18181C] py-3 pl-10 pr-11 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-[#E5A93B]/60 focus:ring-2 focus:ring-[#E5A93B]/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={submitting}
          className="group mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E5A93B] py-3.5 text-sm font-semibold text-[#09090B] shadow-lg shadow-[#E5A93B]/25 transition-all hover:bg-[#f0b74c] hover:shadow-[#E5A93B]/40 disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <span>Enter Screening Room</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
            </>
          )}
        </motion.button>
      </form>

      <p className="mt-6 text-center text-xs text-zinc-400">
        New to CineSocial?{' '}
        <Link
          href="/register"
          className="font-semibold text-[#E5A93B] hover:underline"
        >
          Create a member pass
        </Link>
      </p>
    </CinemaAuthShell>
  );
}