import Pusher from 'pusher-js';

/**
 * Singleton Pusher client. Only initializes if env vars are present.
 * Configured with authEndpoint for private/presence channel support.
 */
let pusherClient: Pusher | null = null;
let currentRole: string | null = null;

export function getPusherClient(role?: string): Pusher | null {
  if (typeof window === 'undefined') return null;

  const key = process.env.NEXT_PUBLIC_PUSHER_APP_KEY;
  const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

  if (!key || !cluster) {
    return null; // Fall back to BroadcastChannel
  }

  // If role changed, we need a new client setup for the auth params
  if (role && role !== currentRole) {
    if (pusherClient) {
      pusherClient.disconnect();
    }
    pusherClient = new Pusher(key, {
      cluster,
      authEndpoint: '/api/pusher/auth',
      auth: {
        params: { role },
      },
    });
    currentRole = role;
  }

  if (!pusherClient) {
    pusherClient = new Pusher(key, {
      cluster,
      authEndpoint: '/api/pusher/auth',
      auth: {
        params: role ? { role } : {},
      },
    });
    currentRole = role || null;
  }

  return pusherClient;
}
