'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Phone, PhoneOff, Video } from 'lucide-react';
import { Avatar, Button } from '@/components/shared/ui';
import type { Call } from './call-provider';

export function IncomingCall({
  incoming,
  busy,
  onAccept,
  onDecline,
}: {
  incoming: { call: Call; from: string } | null;
  busy: boolean;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const caller = incoming?.call.participants.find((p) => p.userId === incoming.from)?.user;
  const Icon = incoming?.call.type === 'voice' ? Phone : Video;
  return (
    <AnimatePresence>
      {incoming && (
        <motion.div
          role="alertdialog"
          aria-label="Incoming call"
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          className="fixed inset-x-4 top-4 z-[60] mx-auto flex max-w-sm items-center gap-3 rounded-3xl border border-[#E5A93B]/50 bg-[#111114] p-4 shadow-[0_0_40px_rgba(229,169,59,0.3)]"
        >
          <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1, repeat: Infinity }}>
            <Avatar user={caller ?? { id: incoming.from, displayName: '?' }} size={44} />
          </motion.span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{caller?.displayName ?? 'Someone'}</p>
            <p className="flex items-center gap-1 text-xs text-zinc-400">
              <Icon className="h-3 w-3" />
              {busy ? 'Calling while you’re busy' : `Incoming ${incoming.call.type} call`}
            </p>
          </div>
          <Button variant="danger" onClick={onDecline} aria-label="Decline call">
            <PhoneOff className="h-4 w-4" />
          </Button>
          {!busy && (
            <Button onClick={onAccept} aria-label="Accept call">
              <Phone className="h-4 w-4" />
            </Button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
