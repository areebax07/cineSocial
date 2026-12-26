'use client';

import { Suspense, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mic, MicOff, MonitorUp, PhoneOff, Video, VideoOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCall, type Tile } from '@/components/calls/call-provider';
import { Button, Spinner, panelClass } from '@/components/shared/ui';

export default function CallPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <CallView />
    </Suspense>
  );
}

function CallView() {
  const { callId } = useParams<{ callId: string }>();
  const call = useCall();

  if (call.callId !== callId) {
    return (
      <div className={cn(panelClass, 'mx-auto max-w-md space-y-4 p-8 text-center')}>
        <p className="font-serif-editorial text-2xl text-white">You’re not in this call</p>
        <p role="alert" className="text-xs text-zinc-400">{call.error || 'Join if it’s still running.'}</p>
        <div className="flex justify-center gap-2">
          <Button busy={call.connecting} onClick={() => call.joinCall(callId)}>Join call</Button>
          <Link href="/messages" className="self-center text-xs text-[#E5A93B] underline">Back to messages</Link>
        </div>
      </div>
    );
  }

  const alone = call.tiles.filter((t) => !t.screen).length < 2;
  const controls = [
    { label: call.mic ? 'Mute microphone' : 'Unmute microphone', on: call.mic, icon: call.mic ? Mic : MicOff, run: () => call.toggle('mic') },
    { label: call.camera ? 'Turn camera off' : 'Turn camera on', on: call.camera, icon: call.camera ? Video : VideoOff, run: () => call.toggle('camera') },
    { label: call.sharing ? 'Stop sharing' : 'Share screen', on: call.sharing, icon: MonitorUp, run: () => call.toggle('sharing') },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 lg:px-0">
      <h1 className="font-serif-editorial text-3xl text-white">
        {call.connecting ? 'Connecting…' : alone ? 'Waiting for others…' : `${call.type === 'voice' ? 'Voice' : 'Video'} call`}
      </h1>
      {call.error && <p role="alert" className="text-xs text-rose-400">{call.error}</p>}
      {call.audioBlocked && <Button onClick={call.enableAudio}>Turn on sound</Button>}
      <div className={cn('grid gap-3', call.tiles.length > 1 && 'sm:grid-cols-2', call.tiles.length > 4 && 'lg:grid-cols-3')}>
        {call.tiles.map((t) => <ParticipantTile key={t.key} tile={t} />)}
      </div>
      <div className="flex justify-center gap-3">
        {controls.map(({ label, on, icon: Icon, run }) => (
          <Button key={label} variant={on ? 'gold' : 'ghost'} onClick={run} aria-label={label} title={label} className="h-12 w-12 rounded-full p-0">
            <Icon className="h-5 w-5" />
          </Button>
        ))}
        <Button variant="danger" onClick={call.hangUp} aria-label="Leave call" title="Leave call" className="h-12 w-12 rounded-full bg-rose-600 p-0 text-white hover:bg-rose-500">
          <PhoneOff className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

function ParticipantTile({ tile }: { tile: Tile }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { video } = tile;
  const audio = tile.audio[0];

  useEffect(() => {
    const element = videoRef.current;
    if (!video || !element) return;
    video.attach(element);
    return () => void video.detach(element);
  }, [video]);
  useEffect(() => {
    const element = audioRef.current;
    if (!audio || !element) return;
    audio.attach(element);
    return () => void audio.detach(element);
  }, [audio]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        'relative flex aspect-video items-center justify-center overflow-hidden rounded-3xl border bg-[#141418]',
        tile.speaking ? 'border-[#E5A93B] shadow-[0_0_24px_rgba(229,169,59,0.35)]' : 'border-white/10',
      )}
    >
      {video ? (
        <video ref={videoRef} muted playsInline className={cn('h-full w-full', tile.screen ? 'object-contain' : 'object-cover', tile.local && !tile.screen && '-scale-x-100')} />
      ) : (
        <span className="font-serif-editorial text-5xl text-[#E5A93B]">{tile.name.slice(0, 1).toUpperCase()}</span>
      )}
      <audio ref={audioRef} />
      <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-lg bg-[#09090B]/80 px-2 py-1 text-xs text-white">
        {tile.muted && <MicOff className="h-3 w-3 text-rose-400" aria-label="Muted" />}
        {tile.name}{tile.screen && '’s screen'}
      </span>
    </motion.div>
  );
}
