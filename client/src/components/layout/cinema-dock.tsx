'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Clapperboard,
  Compass,
  Bookmark,
  Activity,
  Users,
  MessageCircle,
  MapPin,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { cn, getAvatarUrl } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Clapperboard },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { href: '/feed', label: 'Feed', icon: Activity },
  { href: '/communities', label: 'Clubs', icon: Users },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/screenings', label: 'Cinemas', icon: MapPin },
];

export function CinemaDock() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <>
      {/* Desktop Floating Glass Rail */}
      <aside className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 lg:flex flex-col items-center gap-3 rounded-3xl border border-white/[0.08] bg-[#111114]/80 p-2.5 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        {/* Brand Emblem */}
        <Link
          href="/"
          className="group relative mb-1 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E5A93B] to-[#B87D1E] text-[#09090B] shadow-lg shadow-[#E5A93B]/20 transition-transform duration-300 hover:scale-105"
          title="CineSocial"
        >
          <Clapperboard className="h-5 w-5 stroke-[2.2]" />
        </Link>

        <div className="h-px w-6 bg-white/10" />

        {/* Navigation Links with Spring Pill */}
        <nav className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-colors',
                  isActive
                    ? 'text-[#09090B]'
                    : 'text-zinc-400 hover:text-white',
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-dock-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-2xl bg-[#E5A93B] shadow-[0_0_20px_rgba(229,169,59,0.45)]"
                  />
                )}
                <Icon className="relative z-10 h-5 w-5 stroke-[2]" />

                {/* Floating Label Tooltip on Hover */}
                <span className="pointer-events-none absolute left-14 whitespace-nowrap rounded-lg border border-white/10 bg-[#18181C]/95 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-xl transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="h-px w-6 bg-white/10" />

        {/* User Profile Avatar */}
        {user && (
          <Link
            href={`/profile/${user.id}`}
            title={user.displayName}
            className={cn(
              'relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 transition-transform hover:scale-105',
              pathname.startsWith('/profile')
                ? 'border-[#E5A93B]'
                : 'border-white/15',
            )}
          >
            {user.avatarUrl ? (
              <img
                src={getAvatarUrl(user.avatarUrl) || ''}
                alt={user.displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs font-semibold text-[#E5A93B]">
                {user.displayName?.slice(0, 2).toUpperCase()}
              </span>
            )}
          </Link>
        )}

        {/* Logout */}
        <button
          onClick={logout}
          title="Sign Out"
          className="flex h-10 w-10 items-center justify-center rounded-2xl text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </aside>

      {/* Mobile Bottom Glass Dock */}
      <nav className="fixed bottom-3 left-3 right-3 z-40 flex lg:hidden items-center justify-around rounded-2xl border border-white/10 bg-[#111114]/90 px-2 py-2 backdrop-blur-xl shadow-2xl">
        {NAV_ITEMS.slice(0, 6).map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-medium transition-colors',
                isActive ? 'text-[#E5A93B]' : 'text-zinc-400',
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}