import { create } from 'zustand';
import type { DepthData } from '../types/market';

interface OrderBookStoreState {
  orderBooks: Record<string, DepthData>;
  updateOrderBook: (symbol: string, data: DepthData) => void;
  getOrderBook: (symbol: string) => DepthData | undefined;
  clearOrderBook: (symbol: string) => void;
}

export const useOrderBookStore = create<OrderBookStoreState>((set, get) => ({
  orderBooks: {},

  updateOrderBook: (symbol: string, data: DepthData) => {
    set((state) => ({
      orderBooks: {
        ...state.orderBooks,
        [symbol]: data,
      },
    }));
  },

  getOrderBook: (symbol: string) => get().orderBooks[symbol],

  clearOrderBook: (symbol: string) => {
    set((state) => {
      const { [symbol]: _, ...rest } = state.orderBooks;
      return { orderBooks: rest };
    });
  },
}));
