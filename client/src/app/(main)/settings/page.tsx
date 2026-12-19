'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  Check,
  Globe,
  ImagePlus,
  Loader2,
  Lock,
  Save,
  Shield,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';

const GENRE_OPTIONS = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Thriller',
  'Western',
];

const MOOD_OPTIONS = [
  'Mind-Bending',
  'Cozy',
  'Dark & Gritty',
  'Nostalgic',
  'Feel-Good',
  'Slow Burn',
  'Adrenaline',
  'Emotional',
  'Witty',
  'Visual Feast',
  'Edge of Seat',
  'Late Night',
];

type SettingsSection = 'edit-profile' | 'taste' | 'privacy' | 'security';
type Visibility = 'public' | 'friends' | 'private';

function getInitials(name?: string | null) {
  if (!name) return 'CS';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function compressImageToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;

        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function SettingsPage() {
  const { user, refreshUser } = useAuth() as {
    user: any;
    refreshUser?: () => Promise<void>;
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [section, setSection] = useState<SettingsSection>('edit-profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Profile fields
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [favouriteGenres, setFavouriteGenres] = useState<string[]>([]);
  const [moodTags, setMoodTags] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<Visibility>('public');

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 2800);
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadProfile = async () => {
      setLoading(true);
      try {
        let profile = user;
        try {
          const res = await api.get('/users/me');
          profile = res.data?.user || res.data;
        } catch {
          try {
            const fallback = await api.get('/auth/me');
            profile = fallback.data?.user || fallback.data;
          } catch {}
        }

        if (!mounted || !profile) return;
        setDisplayName(profile.displayName || '');
        setEmail(profile.email || '');
        setBio(profile.bio || '');
        setAvatarUrl(profile.avatarUrl || '');
        setFavouriteGenres(
          Array.isArray(profile.favouriteGenres) ? profile.favouriteGenres : [],
        );
        setMoodTags(Array.isArray(profile.moodTags) ? profile.moodTags : []);
        const vis = String(profile.profileVisibility || 'public').toLowerCase();
        setVisibility(
          vis === 'private' ? 'private' : vis === 'friends' ? 'friends' : 'public',
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      mounted = false;
    };
  }, [user]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 256);
      setAvatarUrl(compressed);
      showToast('success', 'Photo ready — click Save Changes to apply.');
    } catch {
      showToast('error', 'Could not load that image. Try another photo.');
    } finally {
      e.target.value = '';
    }
  };

  const toggleItem = (
    list: string[],
    setList: (next: string[]) => void,
    value: string,
  ) => {
    setList(
      list.includes(value) ? list.filter((i) => i !== value) : [...list, value],
    );
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (section === 'edit-profile') {
        await api.patch('/users/me', {
          displayName: displayName.trim(),
          bio: bio.trim(),
          avatarUrl: avatarUrl.trim() || null,
        });
      } else if (section === 'taste') {
        await api.patch('/users/me/taste-quiz', {
          favouriteGenres,
          moodTags,
        });
      } else if (section === 'privacy') {
        await api.patch('/users/me/privacy', {
          profileVisibility: visibility,
        });
      }

      if (refreshUser) await refreshUser();
      showToast('success', 'Changes saved!');
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || 'Could not save changes. Please try again.';
      showToast('error', Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('error', 'New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('error', 'New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await api.patch('/users/me/password', {
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('success', 'Password updated successfully.');
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        'Could not update password. Check your current password.';
      showToast('error', Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setSavingPassword(false);
    }
  };

  const navItems: {
    id: SettingsSection;
    label: string;
    icon: any;
  }[] = [
    { id: 'edit-profile', label: 'Edit Profile', icon: User },
    { id: 'taste', label: 'Taste & Interests', icon: Sparkles },
    { id: 'privacy', label: 'Profile Privacy', icon: Shield },
    { id: 'security', label: 'Password & Security', icon: Lock },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#E5A93B]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-6 sm:pt-10">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-col gap-8 md:flex-row md:gap-12">
        {/* LEFT SETTINGS MENU */}
        <aside className="md:w-64 md:shrink-0">
          <div className="mb-5 flex items-center justify-between md:block">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Settings
            </h1>
            <Link
              href="/profile"
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-[#E5A93B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Profile</span>
            </Link>
          </div>

          <nav className="flex gap-1.5 overflow-x-auto pb-2 md:flex-col md:gap-1 md:overflow-visible md:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-white/[0.1] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active ? 'text-[#E5A93B]' : ''}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* RIGHT CONTENT PANEL */}
        <main className="min-w-0 flex-1 md:border-l md:border-white/[0.08] md:pl-12">
          <AnimatePresence mode="wait">
            {/* 1. EDIT PROFILE */}
            {section === 'edit-profile' && (
              <motion.form
                key="edit-profile"
                onSubmit={handleSave}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="max-w-xl space-y-6"
              >
                <h2 className="text-xl font-semibold text-white">
                  Edit Profile
                </h2>

                <div className="flex flex-col gap-4 rounded-2xl bg-white/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#E5A93B]/60 bg-[#18181C]">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={displayName || 'Profile'}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-serif-editorial text-lg text-[#E5A93B]">
                          {getInitials(displayName)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">
                        {displayName || 'CineSocial Member'}
                      </div>
                      {email && (
                        <div className="truncate text-xs text-zinc-400">
                          {email}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#E5A93B] px-3.5 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#f0b74c]"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Change photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      title="Take photo with camera"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.08] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.15]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span className="sm:hidden">Camera</span>
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('')}
                        title="Remove photo"
                        className="inline-flex items-center justify-center rounded-xl bg-rose-500/15 p-2 text-rose-300 transition-colors hover:bg-rose-500/25"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-white">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your display name"
                    className="w-full rounded-xl border border-white/[0.1] bg-transparent px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-white">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    maxLength={240}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Write a short bio..."
                    className="w-full rounded-xl border border-white/[0.1] bg-transparent p-4 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]"
                  />
                  <div className="mt-1 text-right text-xs text-zinc-500">
                    {bio.length} / 240
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-white">
                    Photo URL (optional)
                  </label>
                  <input
                    type="url"
                    value={avatarUrl.startsWith('data:') ? '' : avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-white/[0.1] bg-transparent px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#E5A93B] px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#f0b74c] disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    <span>Save Changes</span>
                  </button>
                </div>
              </motion.form>
            )}

            {/* 2. TASTE & INTERESTS */}
            {section === 'taste' && (
              <motion.form
                key="taste"
                onSubmit={handleSave}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="max-w-xl space-y-8"
              >
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Taste & Interests
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Only the genres and moods you select here will appear on
                    your profile.
                  </p>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-white">
                    Favourite Genres ({favouriteGenres.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {GENRE_OPTIONS.map((genre) => {
                      const selected = favouriteGenres.includes(genre);
                      return (
                        <button
                          key={genre}
                          type="button"
                          onClick={() =>
                            toggleItem(
                              favouriteGenres,
                              setFavouriteGenres,
                              genre,
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                            selected
                              ? 'border-[#E5A93B] bg-[#E5A93B]/20 text-[#E5A93B]'
                              : 'border-white/[0.12] bg-transparent text-zinc-300 hover:border-white/30'
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                          <span>{genre}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-white">
                    Mood Tags ({moodTags.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {MOOD_OPTIONS.map((mood) => {
                      const selected = moodTags.includes(mood);
                      return (
                        <button
                          key={mood}
                          type="button"
                          onClick={() => toggleItem(moodTags, setMoodTags, mood)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                            selected
                              ? 'border-[#E11D48]/70 bg-[#E11D48]/20 text-rose-200'
                              : 'border-white/[0.12] bg-transparent text-zinc-300 hover:border-white/30'
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                          <span>{mood}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#E5A93B] px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#f0b74c] disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    <span>Save Interests</span>
                  </button>
                </div>
              </motion.form>
            )}

            {/* 3. PRIVACY */}
            {section === 'privacy' && (
              <motion.div
                key="privacy"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="max-w-xl space-y-6"
              >
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Profile Privacy
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Choose who can see your profile, reviews, and activity.
                  </p>
                </div>

                <div className="space-y-3">
                  {(
                    [
                      {
                        id: 'public',
                        label: 'Public',
                        desc: 'Anyone on CineSocial can view your profile and reviews.',
                        icon: Globe,
                      },
                      {
                        id: 'friends',
                        label: 'Friends Only',
                        desc: 'Only people who follow you can see your activity.',
                        icon: Users,
                      },
                      {
                        id: 'private',
                        label: 'Private',
                        desc: 'Keep your profile and activity hidden from feeds.',
                        icon: Lock,
                      },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = visibility === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setVisibility(opt.id)}
                        className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors ${
                          active
                            ? 'border-[#E5A93B] bg-[#E5A93B]/10'
                            : 'border-white/[0.1] bg-transparent hover:border-white/25'
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 shrink-0 ${
                            active ? 'text-[#E5A93B]' : 'text-zinc-400'
                          }`}
                        />
                        <div className="flex-1">
                          <div className="text-sm font-semibold text-white">
                            {opt.label}
                          </div>
                          <div className="text-xs text-zinc-400">{opt.desc}</div>
                        </div>
                        {active && (
                          <Check className="h-4 w-4 shrink-0 text-[#E5A93B]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#E5A93B] px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#f0b74c] disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    <span>Save Privacy</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* 4. PASSWORD & SECURITY */}
            {section === 'security' && (
              <motion.form
                key="security"
                onSubmit={handleChangePassword}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="max-w-xl space-y-5"
              >
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Password & Security
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Update your password to keep your account secure.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-white">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-white/[0.1] bg-transparent px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-white">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-xl border border-white/[0.1] bg-transparent px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-white">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-white/[0.1] bg-transparent px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#E5A93B] px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#f0b74c] disabled:opacity-50"
                  >
                    {savingPassword ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    <span>Update Password</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-6 right-6 z-50 rounded-2xl border px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-xl ${
              toast.type === 'success'
                ? 'border-emerald-400/40 bg-[#111114]/95 text-emerald-300'
                : 'border-rose-400/40 bg-[#111114]/95 text-rose-300'
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}