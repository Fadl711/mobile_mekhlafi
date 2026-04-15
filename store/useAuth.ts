import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client, { onUnauthorized } from '../api/client';

interface AuthState {
  token: string | null;
  user: any | null;
  isLoading: boolean;
  login: (token: string, user: any) => Promise<void>;
  logout: () => Promise<void>;
  clearLocalData: () => Promise<void>;
  restoreToken: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  token: null,
  user: null,
  isLoading: true,
  login: async (token, user) => {
    await AsyncStorage.setItem('userToken', token);
    await AsyncStorage.setItem('userData', JSON.stringify(user));
    set({ token, user });
  },
  logout: async () => {
    // 1. Immediate UI Feedback
    set({ token: null, user: null });

    try {
      // 2. Best-effort server logout
      await client.post('/logout'); 
    } catch (error) {}
    
    // 3. Persistent Cleanup
    await AsyncStorage.multiRemove(['userToken', 'userData']);
  },
  clearLocalData: async () => {
    // 1. Immediate UI Feedback (kills infinite loops)
    set({ token: null, user: null });

    // 2. Persistent Cleanup
    await AsyncStorage.multiRemove(['userToken', 'userData']);
  },
  restoreToken: async () => {
    const token = await AsyncStorage.getItem('userToken');
    const userData = await AsyncStorage.getItem('userData');
    if (token && userData) {
      set({ token, user: JSON.parse(userData), isLoading: false });
    } else {
      set({ isLoading: false });
    }
  },
}));

// Register global 401 handler to clear memory state
onUnauthorized(() => {
    useAuth.getState().clearLocalData();
});
