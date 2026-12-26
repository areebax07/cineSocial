'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clapperboard, Film, Loader2, Popcorn, Star, Ticket, X } from 'lucide-react';
import { cn, getAvatarUrl } from '@/lib/utils';
import { errorMessage, type SlimUser } from '@/lib/social';

export const inputClass =
  'w-full rounded-2xl border border-white/[0.08] bg-[#18181C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-[#E5A93B]/60';
export const panelClass =
  'rounded-3xl border border-white/[0.12] bg-[#111114]/85 backdrop-blur-xl';

const BUTTONS = {
  gold: 'bg-[#E5A93B] text-[#09090B] font-semibold hover:bg-[#f0b74c] hover:shadow-[0_0_20px_rgba(229,169,59,0.35)]',
  ghost: 'border border-white/15 text-zinc-200 hover:border-[#E5A93B]/60 hover:text-[#E5A93B]',
  danger: 'border border-rose-500/30 text-rose-400 hover:bg-rose-500/10',
};

export function Button({
  variant = 'gold',
  busy,
  className,
  children,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof BUTTONS;
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || busy}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs transition-all active:scale-95 disabled:pointer-events-none disabled:opacity-50',
        BUTTONS[variant],
        className,
      )}
    >
      {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}

/** Two-step button that replaces window.confirm for destructive actions. */
export function ConfirmButton({
  onConfirm,
  label,
  busy,
}: {
  onConfirm: () => void;
  label: string;
  busy?: boolean;
}) {
  const [armed, setArmed] = useState(false);
  return (
    <Button
      variant="danger"
      busy={busy}
      className="px-2.5 py-1"
      onBlur={() => setArmed(false)}
      onClick={() => {
        if (armed) onConfirm();
        setArmed(!armed);
      }}
    >
      {armed ? `Confirm ${label.toLowerCase()}` : label}
    </Button>
  );
}

export function Avatar({ user, size = 36 }: { user: SlimUser; size?: number }) {
  const src = getAvatarUrl(user.avatarUrl);
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-[#18181C] text-xs font-semibold text-[#E5A93B]"
      style={{ width: size, height: size }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        user.displayName.slice(0, 2).toUpperCase()
      )}
    </span>
  );
}

export function Stars({
  value,
  onChange,
  size = 16,
}: {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role={onChange ? 'radiogroup' : 'img'}
      aria-label={onChange ? 'Your rating' : `${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const star = (
          <Star
            style={{ width: size, height: size }}
            className={cn(
              'transition-all',
              n <= shown
                ? 'fill-[#E5A93B] text-[#E5A93B] drop-shadow-[0_0_6px_rgba(229,169,59,0.6)]'
                : 'text-zinc-600',
            )}
          />
        );
        if (!onChange) return <span key={n}>{star}</span>;
        return (
          <motion.button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} stars`}
            whileHover={{ scale: 1.25, rotate: 12 }}
            whileTap={{ scale: 0.8 }}
            animate={{ scale: value === n ? [1, 1.4, 1] : 1 }}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange(n)}
            className="p-1"
          >
            {star}
          </motion.button>
        );
      })}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  drawer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  drawer?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className={cn(
            'fixed inset-0 z-50 flex bg-black/80 backdrop-blur-md',
            drawer ? 'justify-end' : 'items-center justify-center p-4',
          )}
        >
          <motion.div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={drawer ? { x: '100%' } : { scale: 0.94, y: 12 }}
            animate={drawer ? { x: 0 } : { scale: 1, y: 0 }}
            exit={drawer ? { x: '100%' } : { scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'w-full overflow-y-auto border border-white/15 bg-[#111114] p-6 shadow-2xl outline-none',
              drawer ? 'h-full max-w-sm' : 'max-h-[85vh] max-w-lg rounded-3xl',
            )}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-serif-editorial text-2xl text-white">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-full bg-white/10 p-1.5 text-zinc-300 hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={cn('flex justify-center py-10', className)}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
      >
        <Film className="h-7 w-7 text-[#E5A93B]" />
      </motion.div>
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/15 bg-[#111114]/70 p-10 text-center">
      <p className="font-serif-editorial text-2xl text-white">{title}</p>
      {hint && <p className="mt-1 text-xs text-zinc-400">{hint}</p>}
    </div>
  );
}

export function ErrorText({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  if (!error) return null;
  return (
    <p role="alert" className="py-2 text-xs text-rose-400">
      {errorMessage(error)}{' '}
      {onRetry && (
        <button type="button" onClick={onRetry} className="underline">
          Try again
        </button>
      )}
    </p>
  );
}

export function LoadMore({
  query,
}: {
  query: { hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: () => unknown };
}) {
  if (!query.hasNextPage) return null;
  return (
    <Button
      variant="ghost"
      className="w-full"
      busy={query.isFetchingNextPage}
      onClick={() => query.fetchNextPage()}
    >
      Load more
    </Button>
  );
}

/** Page title with slowly drifting cinema objects behind it. */
export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="relative mb-6 flex flex-wrap items-end justify-between gap-3">
      <div aria-hidden className="pointer-events-none absolute -top-2 right-1/4 hidden gap-16 sm:flex">
        {[Clapperboard, Popcorn, Ticket].map((Icon, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -10, 0], rotate: [-8, 8, -8] }}
            transition={{ duration: 6 + i, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Icon className="h-7 w-7 text-[#E5A93B]/25" />
          </motion.div>
        ))}
      </div>
      <div>
        <h1 className="font-serif-editorial text-4xl text-white">{title}</h1>
        <p className="text-sm text-zinc-400">{subtitle}</p>
      </div>
      {action}
    </header>
  );
}

/** Textarea + submit used for comments, replies and edits. Keeps the draft if saving fails. */
export function Composer({
  onSubmit,
  placeholder,
  label,
  max,
  initial = '',
  onCancel,
}: {
  onSubmit: (text: string) => Promise<unknown>;
  placeholder: string;
  label: string;
  max: number;
  initial?: string;
  onCancel?: () => void;
}) {
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onSubmit(text.trim());
      setText('');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <textarea
        rows={2}
        value={text}
        maxLength={max}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={inputClass}
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" busy={busy} disabled={!text.trim()}>
          {label}
        </Button>
      </div>
      <ErrorText error={error} />
    </form>
  );
}
