/**
 * BroadcastChannel-based sync for cross-tab communication.
 * This is the fallback when Pusher credentials are not configured.
 * Works natively in all modern browsers for same-origin tabs.
 */

type MessageHandler = (event: string, data: unknown) => void;

class BroadcastSync {
  private channel: BroadcastChannel | null = null;
  private handlers: Map<string, Set<MessageHandler>> = new Map();
  private channelName: string;

  constructor(channelName: string) {
    this.channelName = channelName;
  }

  connect() {
    if (typeof window === 'undefined') return;
    this.channel = new BroadcastChannel(this.channelName);
    this.channel.onmessage = (ev: MessageEvent) => {
      const { event, data } = ev.data as { event: string; data: unknown };
      const handlers = this.handlers.get(event);
      if (handlers) {
        handlers.forEach((h) => h(event, data));
      }
    };
  }

  on(event: string, handler: MessageHandler) {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);
  }

  off(event: string, handler: MessageHandler) {
    this.handlers.get(event)?.delete(handler);
  }

  trigger(event: string, data: unknown) {
    // Send to OTHER tabs
    this.channel?.postMessage({ event, data });
  }

  disconnect() {
    this.channel?.close();
    this.channel = null;
    this.handlers.clear();
  }
}

let syncInstance: BroadcastSync | null = null;

export function getBroadcastSync(channelName: string): BroadcastSync {
  if (!syncInstance) {
    syncInstance = new BroadcastSync(channelName);
    syncInstance.connect();
  }
  return syncInstance;
}

export type { BroadcastSync };
