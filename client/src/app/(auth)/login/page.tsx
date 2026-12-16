'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { CinemaAuthShell } from '@/components/auth/cinema-auth-shell';

function GoogleMark() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.26 2.69 1.28 6.61l3.66 2.84C5.81 6.86 8.65 5 12 5z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.17-2 3.71-4.94 3.71-8.7z"
      />
      <path
        fill="#FBBC05"
        d="M4.94 14.55c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09L1.28 7.53C.47 9.14 0 10.97 0 12.91s.47 3.77 1.28 5.38l3.66-2.84z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.88c-1.08.72-2.45 1.16-4.22 1.16-3.35 0-6.19-1.86-7.06-4.45l-3.66 2.84C3.26 21.31 7.31 24 12 24z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { setTokenAndLoadUser } = useAuth();
  const router = useRouter();

  const handleGoogleLogin = () => {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
    window.location.href = `${apiBase}/auth/google`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/auth/login', { email, password });
      const loadedUser = await setTokenAndLoadUser(data.accessToken);
      if (
        loadedUser &&
        (!loadedUser.favouriteGenres || loadedUser.favouriteGenres.length === 0)
      ) {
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

        <div className="flex items-center gap-3 pt-1">
          <div className="h-px flex-1 bg-white/[0.08]" />
          <span className="font-mono-meta text-[10px] uppercase tracking-widest text-zinc-500">
            or
          </span>
          <div className="h-px flex-1 bg-white/[0.08]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-[#18181C] py-3 text-sm font-medium text-white transition-all hover:border-white/25 hover:bg-[#202026]"
        >
          <GoogleMark />
          <span>Continue with Google</span>
        </button>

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