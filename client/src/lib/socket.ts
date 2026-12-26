import { io, type Socket } from 'socket.io-client';
import { api } from '@/lib/api';

let socket: Socket | null = null;
let ready = false;

export function getSocket() {
  if (!socket) {
    const url =
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      (api.defaults.baseURL ?? '').replace(/\/api\/?$/, '');
    socket = io(url, {
      auth: (cb) => cb({ token: localStorage.getItem('cinesocial_token') }),
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
    socket.on('ready', () => {
      ready = true;
    });
    socket.on('disconnect', () => {
      ready = false;
    });
  } else if (!socket.connected && !socket.active) {
    socket.connect();
  }
  return socket;
}

export function closeSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
  }
  socket = null;
  ready = false;
}

export async function emitAck<T>(event: string, payload: unknown): Promise<T> {
  const s = getSocket();
  if (!ready) {
    await new Promise<void>((resolve, reject) => {
      const done = () => {
        clearTimeout(timer);
        s.off('connect_error', onErr);
        resolve();
      };
      const onErr = (err: Error) => {
        clearTimeout(timer);
        s.off('ready', done);
        reject(new Error(err.message || 'Socket connection failed.'));
      };
      const timer = setTimeout(() => {
        s.off('ready', done);
        s.off('connect_error', onErr);
        reject(new Error('Not connected to the server. Try again.'));
      }, 10000);
      s.once('ready', done);
      s.once('connect_error', onErr);
    });
  }
  const res = (await s.timeout(20000).emitWithAck(event, payload)) as T & {
    ok: boolean;
    error?: string;
  };
  if (!res?.ok) throw new Error(res?.error || 'Request failed.');
  return res;
}