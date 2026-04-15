import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// In Android Emulator, localhost is 10.0.2.2.
// For physical devices on the same Wi-Fi, change to your local IP (e.g., 192.168.1.10)
// For web, use localhost or the Laragon test domain
export const BASE_URL = 'http://192.168.8.124:8000';
export const API_URL = `${BASE_URL}/api`; 

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Add a request interceptor to attach the token
client.interceptors.request.use(
  async (config) => {
    // If we're already handling a lockout, abort new requests to save resources
    if (isClearingSession) {
      return Promise.reject(new Error("Session clearing in progress"));
    }

    const token = await AsyncStorage.getItem('userToken');
    
    // SANITATION: Ensure we don't send "null" or "undefined" as strings
    if (token && token !== 'null' && token !== 'undefined') {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Support global logout callback to avoid circular dependencies
let logoutCallback: (() => void) | null = null;
let isClearingSession = false; // Guard to prevent "logout storms"

export const onUnauthorized = (cb: () => void) => {
  logoutCallback = cb;
};

// Add a response interceptor to handle authentication errors (like 401)
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      // If already clearing, just reject and ignore
      if (isClearingSession) return Promise.reject(error);
      
      isClearingSession = true;
      console.warn('Unauthorized request detected! Locking session and clearing...');
      
      try {
        // Clear Disk IMMEDIATELY
        await AsyncStorage.multiRemove(['userToken', 'userData']);
        
        // Notify Store (Clear Memory)
        if (logoutCallback) {
          logoutCallback();
        }
      } catch (e) {
        console.error("Session cleanup error:", e);
      } finally {
        // Keep locked for 5 seconds to let UI settle/redirect
        setTimeout(() => { isClearingSession = false; }, 5000);
      }
    }
    return Promise.reject(error);
  }
);

export default client;
