import { create } from 'zustand';

interface ToastOptions {
  message: string;
  type?: 'success' | 'error' | 'info';
  duration?: number;
}

interface UIStore {
  toast: ToastOptions | null;
  showToast: (options: ToastOptions) => void;
  hideToast: () => void;
}

export const useUI = create<UIStore>((set) => ({
  toast: null,
  showToast: (options) => {
    set({ toast: { ...options, type: options.type || 'success', duration: options.duration || 3000 } });
  },
  hideToast: () => set({ toast: null }),
}));
