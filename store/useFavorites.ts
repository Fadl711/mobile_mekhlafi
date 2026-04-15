import { create } from "zustand";
import client from "../api/client";

interface FavoriteProduct {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  category_name: string;
}

interface FavoritesStore {
  items: FavoriteProduct[];
  loading: boolean;
  fetchFavorites: () => Promise<void>;
  toggleFavorite: (product: any) => Promise<boolean>;
  isFavorited: (productId: number) => boolean;
}

// Internal registry for debounce timers and initial states per product
const debounceTimers: Record<number, NodeJS.Timeout> = {};
const initialStates: Record<number, boolean> = {};

export const useFavorites = create<FavoritesStore>((set, get) => ({
  items: [],
  loading: false,

  fetchFavorites: async () => {
    // 1. Silent return if guest (prevents 401 storm)
    const token = await client.interceptors.request.handlers[0]?.fulfilled({ headers: {} }).then((h: any) => h.headers?.Authorization);
    if (!token) {
        set({ items: [], loading: false });
        return;
    }

    set({ loading: true });
    try {
      const response = await client.get("/favorites");
      set({ items: Array.isArray(response.data) ? response.data : [] });
    } catch (error: any) {
      // Don't log if it's a handled 401 (already logged in client.ts)
      if (error.response?.status !== 401) {
        console.error("Failed to fetch favorites", error);
      }
    } finally {
      set({ loading: false });
    }
  },

  toggleFavorite: async (product) => {
    const productId = product.id;
    const currentState = get().items.some(item => item.id === productId);
    
    // 1. Optimistic Update (Immediate UI response)
    if (currentState) {
      set({ items: get().items.filter(item => item.id !== productId) });
    } else {
      const newItem: FavoriteProduct = {
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        category_name: product.category?.name || product.category_name || '',
      };
      set({ items: [newItem, ...get().items] });
    }

    // 2. Debounce Logic (Professional Rate Limiting)
    
    // If we're not already tracking this product's burst, record its START state
    if (initialStates[productId] === undefined) {
      initialStates[productId] = currentState;
    }

    // Clear any existing timer for this product
    if (debounceTimers[productId]) {
      clearTimeout(debounceTimers[productId]);
    }

    // Set a new timer to sync with server after 1s of silence
    debounceTimers[productId] = setTimeout(async () => {
      const finalState = get().items.some(item => item.id === productId);
      const startState = initialStates[productId];

      // Reset tracking
      delete initialStates[productId];
      delete debounceTimers[productId];

      // Only call API if the state has actually CHANGED from when the user started clicking
      if (finalState !== startState) {
        try {
          await client.post("/favorites/toggle", { product_id: productId });
          // No need to update UI here, we're already in sync optimistically
        } catch (error) {
          console.error("Failed to sync favorite status with server", error);
          // Rollback if server fails? (Optional: fetchFavorites to be safe)
          // get().fetchFavorites(); 
        }
      }
    }, 1000);

    return !currentState; // Return the new optimistic state
  },

  isFavorited: (productId) => {
    return (get().items || []).some((item) => item.id === productId);
  },
}));
