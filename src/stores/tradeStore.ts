import { create } from 'zustand';
import type { TradeData } from '../types/market';

const MAX_TRADES = 100;

interface TradeStoreState {
  trades: Record<string, TradeData[]>;
  addTrade: (symbol: string, trade: TradeData) => void;
  clearTrades: (symbol: string) => void;
  getTrades: (symbol: string) => TradeData[];
}

export const useTradeStore = create<TradeStoreState>((set, get) => ({
  trades: {},

  addTrade: (symbol: string, trade: TradeData) => {
    set((state) => {
      const existingTrades = state.trades[symbol] || [];
      const newTrades = [trade, ...existingTrades].slice(0, MAX_TRADES);
      
      return {
        trades: {
          ...state.trades,
          [symbol]: newTrades,
        },
      };
    });
  },

  clearTrades: (symbol: string) => {
    set((state) => {
      const { [symbol]: _, ...rest } = state.trades;
      return { trades: rest };
    });
  },

  getTrades: (symbol: string) => get().trades[symbol] || [],
}));
