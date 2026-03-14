'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { CartItem } from '../lib/types';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  count: number;
  refresh: () => void;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = createContext<CartContextType>({
  items: [],
  count: 0,
  refresh: () => {},
  addItem: async () => {},
  removeItem: async () => {},
  clear: async () => {},
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  const refresh = useCallback(async () => {
    if (!session) { setItems([]); return; }
    try {
      const data = await apiFetch<CartItem[]>('/cart');
      setItems(data);
    } catch {
      setItems([]);
    }
  }, [session]);

  useEffect(() => { refresh(); }, [refresh]);

  const addItem = useCallback(async (productId: number, quantity = 1) => {
    await apiFetch('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) });
    refresh();
  }, [refresh]);

  const removeItem = useCallback(async (productId: number) => {
    await apiFetch(`/cart/${productId}`, { method: 'DELETE' });
    refresh();
  }, [refresh]);

  const clear = useCallback(async () => {
    await apiFetch('/cart', { method: 'DELETE' });
    refresh();
  }, [refresh]);

  return (
    <CartContext.Provider value={{ items, count: items.reduce((s, i) => s + i.quantity, 0), refresh, addItem, removeItem, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
