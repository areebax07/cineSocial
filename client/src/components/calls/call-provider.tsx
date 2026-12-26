'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Room, RoomEvent, Track, type Participant } from 'livekit-client';
import { api } from '@/lib/api';
import { emitAck, getSocket } from '@/lib/socket';
import { errorMessage, type Paged, type SlimUser } from '@/lib/social';
import { useAuth } from '@/context/auth-context';
import { IncomingCall } from './incoming-call';

export type CallType = 'voice' | 'video' | 'screen';
export interface Call {
  id: string;
  conversationId: string;
  type: CallType;
  participants: { userId: string; user: SlimUser }[];
}
export interface Tile {
  key: string;
  name: string;
  local: boolean;
  screen: boolean;
  muted: boolean;
  speaking: boolean;
  video?: Track;
  audio: Track[];
}
interface Joined {
  call: Call;
  livekit: { url: string; token: string };
}
interface CallState {
  callId: string | null;
  type: CallType;
  connecting: boolean;
  tiles: Tile[];
  mic: boolean;
  camera: boolean;
  sharing: boolean;
  audioBlocked: boolean;
  error: string;
  startCall: (conversationId: string, type: CallType) => Promise<void>;
  joinCall: (callId: string) => Promise<void>;
  hangUp: () => void;
  toggle: (device: 'mic' | 'camera' | 'sharing') => Promise<void>;
  enableAudio: () => void;
}

const CallContext = createContext<CallState | null>(null);
export const useCall = () => {
  const value = useContext(CallContext);
  if (!value) throw new Error('useCall must be used inside CallProvider');
  return value;
};

function snapshot(room: Room, names: Map<string, string>): Tile[] {
  const people: Participant[] = [room.localParticipant, ...room.remoteParticipants.values()];
  return people.flatMap((p) => {
    const local = p === room.localParticipant;
    const name = local ? 'You' : (names.get(p.identity) ?? 'Guest');
    const base = { name, local, speaking: p.isSpeaking };
    const camera = p.getTrackPublication(Track.Source.Camera);
    const screen = p.getTrackPublication(Track.Source.ScreenShare);
    const tiles: Tile[] = [
      {
        ...base,
        key: p.identity,
        screen: false,
        muted: !p.isMicrophoneEnabled,
        video: camera && !camera.isMuted ? camera.track : undefined,
        audio: local
          ? []
          : [...p.audioTrackPublications.values()].flatMap((pub) => (pub.track ? [pub.track] : [])),
      },
    ];
    if (screen?.track) {
      tiles.push({ ...base, key: `${p.identity}-screen`, screen: true, muted: false, video: screen.track, audio: [] });
    }
    return tiles;
  });
}

export function CallProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user } = useAuth();
  const roomRef = useRef<Room | null>(null);
  const callRef = useRef<string | null>(null);
  const busyRef = useRef(false);
  const names = useRef(new Map<string, string>());
  const [callId, setCallId] = useState<string | null>(null);
  const [type, setType] = useState<CallType>('video');
  const [connecting, setConnecting] = useState(false);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [devices, setDevices] = useState({ mic: false, camera: false, sharing: false });
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [error, setError] = useState('');
  const [incoming, setIncoming] = useState<{ call: Call; from: string } | null>(null);

  const sync = useCallback(() => {
    const room = roomRef.current;
    if (!room) return;
    setTiles(snapshot(room, names.current));
    const me = room.localParticipant;
    setDevices({ mic: me.isMicrophoneEnabled, camera: me.isCameraEnabled, sharing: me.isScreenShareEnabled });
    setAudioBlocked(!room.canPlaybackAudio);
  }, []);

  const reset = useCallback(() => {
    const room = roomRef.current;
    roomRef.current = null;
    callRef.current = null;
    void room?.disconnect();
    setCallId(null);
    setTiles([]);
    setConnecting(false);
  }, []);

  const loadNames = useCallback(async (call: Call) => {
    call.participants.forEach((p) => names.current.set(p.userId, p.user.displayName));
    // The call only lists people who joined; the conversation lists everyone.
    for (let page = 1; ; page++) {
      const { data } = await api.get<Paged<{ id: string; participants: { userId: string; user: SlimUser }[] }>>(
        '/chat/conversations',
        { params: { page, limit: 50 } },
      );
      const found = data.items.find((c) => c.id === call.conversationId);
      found?.participants.forEach((p) => names.current.set(p.userId, p.user.displayName));
      if (found || page >= data.totalPages) return;
    }
  }, []);

  const connect = useCallback(
    async ({ call, livekit }: Joined) => {
      callRef.current = call.id;
      setCallId(call.id);
      setType(call.type);
      router.push(`/call/${call.id}`);
      const room = new Room({ adaptiveStream: true, dynacast: true });
      roomRef.current = room;
      [
        RoomEvent.ParticipantConnected, RoomEvent.ParticipantDisconnected, RoomEvent.TrackSubscribed,
        RoomEvent.TrackUnsubscribed, RoomEvent.TrackMuted, RoomEvent.TrackUnmuted,
        RoomEvent.LocalTrackPublished, RoomEvent.LocalTrackUnpublished,
        RoomEvent.ActiveSpeakersChanged, RoomEvent.AudioPlaybackStatusChanged,
      ].forEach((event) => room.on(event, sync));
      await loadNames(call).catch(() => undefined);
      await room.connect(livekit.url, livekit.token);
      if (roomRef.current !== room) return void room.disconnect();

      const deviceErrors: string[] = [];
      try {
        await room.localParticipant.setMicrophoneEnabled(true);
      } catch {
        deviceErrors.push('microphone');
      }
      if (call.type === 'video') {
        try {
          await room.localParticipant.setCameraEnabled(true);
        } catch {
          deviceErrors.push('camera');
        }
      }
      if (call.type === 'screen') {
        try {
          await room.localParticipant.setScreenShareEnabled(true);
        } catch {
          deviceErrors.push('screen share');
        }
      }
      if (deviceErrors.length > 0) {
        setError(
          `Could not access: ${deviceErrors.join(', ')}. Check browser permissions and use the call controls.`,
        );
      }
      sync();
    },
    [router, sync, loadNames],
  );

  const enter = useCallback(
    async (event: 'call:start' | 'call:accept', payload: object) => {
      if (busyRef.current || callRef.current) {
        setError('Finish your current call first.');
        return;
      }
      busyRef.current = true;
      setConnecting(true);
      setError('');
      let joined: Joined | null = null;
      try {
        joined = await emitAck<Joined>(event, payload);
        await connect(joined);
      } catch (err) {
        if (joined) {
          emitAck('call:end', { callId: joined.call.id }).catch(() => undefined);
          reset();
        }
        setError(errorMessage(err));
      } finally {
        busyRef.current = false;
        setConnecting(false);
      }
    },
    [connect, reset],
  );

  const startCall = useCallback(
    (conversationId: string, kind: CallType) => enter('call:start', { conversationId, type: kind }),
    [enter],
  );
  const joinCall = useCallback((id: string) => enter('call:accept', { callId: id }), [enter]);

  const hangUp = useCallback(() => {
    const id = callRef.current;
    if (id) emitAck('call:end', { callId: id }).catch(() => undefined);
    reset();
  }, [reset]);

  const toggle = useCallback(
    async (device: 'mic' | 'camera' | 'sharing') => {
      const me = roomRef.current?.localParticipant;
      if (!me) return;
      setError('');
      try {
        if (device === 'mic') {
          const enabled = !me.isMicrophoneEnabled;
          await me.setMicrophoneEnabled(enabled);
          await emitAck('call:mute', { callId: callRef.current, muted: !enabled });
        } else if (device === 'camera') await me.setCameraEnabled(!me.isCameraEnabled);
        else await me.setScreenShareEnabled(!me.isScreenShareEnabled);
      } catch (err) {
        setError(errorMessage(err));
      }
      sync();
    },
    [sync],
  );

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    const socket = getSocket();
    const onIncoming = (data: { call: Call; from: string }) => setIncoming(data);
    const over = ({ callId: id }: { callId: string }) => {
      setIncoming((c) => (c?.call.id === id ? null : c));
      if (callRef.current === id) reset();
    };
    const onMissed = (data: { callId: string }) => {
      if (callRef.current === data.callId) setError('No answer.');
      over(data);
    };
    const onDisconnect = (reason: string) => {
      if (reason === 'io server disconnect') reset();
    };

    socket.on('call:incoming', onIncoming);
    socket.on('call:ended', over);
    socket.on('call:missed', onMissed);
    socket.on('disconnect', onDisconnect);

    return () => {
      socket.off('call:incoming', onIncoming);
      socket.off('call:ended', over);
      socket.off('call:missed', onMissed);
      socket.off('disconnect', onDisconnect);
    };
  }, [userId, reset]);

  // The server doesn't tell callees when a caller hangs up mid-ring, so stop
  // ringing after the server's own 30 second window.
  useEffect(() => {
    if (!incoming) return;
    const timer = setTimeout(() => setIncoming(null), 30_000);
    return () => clearTimeout(timer);
  }, [incoming]);

  const decline = () => {
    if (incoming) emitAck('call:decline', { callId: incoming.call.id }).catch((e) => setError(errorMessage(e)));
    setIncoming(null);
  };

  return (
    <CallContext.Provider
      value={{
        callId, type, connecting, tiles, ...devices, audioBlocked, error, startCall, joinCall, hangUp, toggle,
        enableAudio: () => void roomRef.current?.startAudio().then(sync),
      }}
    >
      {children}
      <IncomingCall
        incoming={incoming}
        busy={!!callId || connecting}
        onDecline={decline}
        onAccept={() => {
          if (incoming) void joinCall(incoming.call.id);
          setIncoming(null);
        }}
      />
    </CallContext.Provider>
  );
}