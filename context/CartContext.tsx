'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { CartItem, MenuItem } from '@/lib/types';

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: 'ADD_ITEM';    item: MenuItem }
  | { type: 'REMOVE_ITEM'; id: string }
  | { type: 'UPDATE_QTY';  id: string; qty: number }
  | { type: 'CLEAR' };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find(i => i.menuItem.id === action.item.id);
      if (existing) {
        const newQty = existing.quantity + 1;
        if (newQty > action.item.stock) return state;
        return {
          items: state.items.map(i =>
            i.menuItem.id === action.item.id ? { ...i, quantity: newQty } : i
          ),
        };
      }
      if (action.item.stock === 0) return state;
      return { items: [...state.items, { menuItem: action.item, quantity: 1 }] };
    }
    case 'REMOVE_ITEM':
      return { items: state.items.filter(i => i.menuItem.id !== action.id) };
    case 'UPDATE_QTY': {
      if (action.qty <= 0)
        return { items: state.items.filter(i => i.menuItem.id !== action.id) };
      return {
        items: state.items.map(i =>
          i.menuItem.id === action.id ? { ...i, quantity: action.qty } : i
        ),
      };
    }
    case 'CLEAR':
      return { items: [] };
    default:
      return state;
  }
}

interface CartContextValue extends CartState {
  addItem:    (item: MenuItem) => void;
  removeItem: (id: string) => void;
  updateQty:  (id: string, qty: number) => void;
  clearCart:  () => void;
  total:      number;
  itemCount:  number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] }, () => {
    if (typeof window === 'undefined') return { items: [] };
    try {
      const saved = localStorage.getItem('cart');
      return saved ? JSON.parse(saved) : { items: [] };
    } catch {
      return { items: [] };
    }
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state));
  }, [state]);

  const total     = state.items.reduce((s, i) => s + i.menuItem.price * i.quantity, 0);
  const itemCount = state.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      ...state,
      addItem:    (item) => dispatch({ type: 'ADD_ITEM', item }),
      removeItem: (id)   => dispatch({ type: 'REMOVE_ITEM', id }),
      updateQty:  (id, qty) => dispatch({ type: 'UPDATE_QTY', id, qty }),
      clearCart:  ()     => dispatch({ type: 'CLEAR' }),
      total,
      itemCount,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
