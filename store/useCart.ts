import { create } from 'zustand';

export interface CartItem {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  image_url?: string | null;
  currency_symbol?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getCurrencySymbol: () => string;
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  addItem: (newItem) => {
    const currentItems = get().items;
    const existingItem = currentItems.find(item => item.product_id === newItem.product_id);
    
    if (existingItem) {
      set({
        items: currentItems.map(item => 
          item.product_id === newItem.product_id 
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        )
      });
    } else {
      set({ items: [...currentItems, newItem] });
    }
  },
  removeItem: (productId) => {
    set({ items: get().items.filter(item => item.product_id !== productId) });
  },
  updateQuantity: (productId, quantity) => {
    set({
      items: get().items.map(item => 
        item.product_id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
      )
    });
  },
  clearCart: () => set({ items: [] }),
  getTotalPrice: () => {
    return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
  },
  getCurrencySymbol: () => {
    return get().items[0]?.currency_symbol || 'ر.ي';
  }
}));
