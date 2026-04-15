import { API_URL } from '../api/client';

// Use the React Native compatible version of pusher-js
// The standard 'pusher-js' tries to use browser DOM APIs (XMLHttpRequest, etc.)
// which crash in React Native. The /react-native subpath uses RN-compatible transports.
// In pusher-js v8+, the constructor is exported as a named export: { Pusher }
const { Pusher } = require('pusher-js/react-native');

class SocketService {
  private pusher: any;
  private static instance: SocketService;
  private isInitialized = false;
  private subscribedChannels: Set<string> = new Set();

  private constructor() {}

  public static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }

  public initSocket(token?: string | null) {
    if (this.isInitialized && this.pusher) return;

    const HOST_IP = '192.168.8.124';
    const REVERB_KEY = 'b2whduvxghtqzl6emdkg';

    try {
      this.pusher = new Pusher(REVERB_KEY, {
        wsHost: HOST_IP,
        wsPort: 8080,
        wssPort: 8080,
        forceTLS: false,
        encrypted: false,
        cluster: 'mt1',
        enabledTransports: ['ws'],
        disableStats: true,
        authEndpoint: `${API_URL}/broadcasting/auth`,
        auth: token ? {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        } : undefined,
      });

      this.pusher.connection.bind('connected', () => {
        console.log('✅ Pusher JS connected successfully to Reverb!');
        this.isInitialized = true;
      });

      this.pusher.connection.bind('error', (err: any) => {
        console.warn('⚠️ Pusher JS connection error:', JSON.stringify(err));
      });

      this.pusher.connection.bind('disconnected', () => {
        console.log('🔌 Pusher disconnected.');
        this.isInitialized = false;
      });

    } catch (e) {
      console.error('❌ Socket initialization failed:', e);
      // Reset state so next attempt can try again
      this.pusher = null;
      this.isInitialized = false;
    }
  }

  public subscribeToChannel(channelName: string, eventName: string, callback: (event: any) => void) {
    if (!this.pusher) {
      console.warn(`⚠️ Cannot subscribe to ${channelName}: Pusher not initialized`);
      return;
    }

    // Avoid duplicate subscriptions
    const key = `${channelName}::${eventName}`;
    if (this.subscribedChannels.has(key)) return;

    try {
      const channel = this.pusher.subscribe(channelName);
      
      channel.bind('pusher:subscription_succeeded', () => {
        console.log(`✅ Subscribed to ${channelName}`);
      });

      channel.bind(eventName, (data: any) => {
        console.log('📩 Event received via Pusher JS:', eventName, data);
        callback(data);
      });

      channel.bind('pusher:subscription_error', (status: any) => {
        console.error(`❌ Subscription error for ${channelName}:`, status);
      });

      this.subscribedChannels.add(key);
    } catch (e) {
      console.error(`❌ Subscribing to ${channelName} failed:`, e);
    }
  }

  public disconnectSocket() {
    if (this.pusher) {
      try {
        this.pusher.disconnect();
      } catch (e) {
        console.warn('Disconnect error:', e);
      }
      this.isInitialized = false;
      this.pusher = null;
      this.subscribedChannels.clear();
    }
  }
}

export default SocketService.getInstance();
