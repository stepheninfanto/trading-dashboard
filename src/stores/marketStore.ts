import { create } from 'zustand';
import type { TickerData, WSTickerMessage } from '../types/market';

interface MarketStoreState {
  tickers: Record<string, TickerData>;
  lastUpdate: number;
  
  updateTicker: (data: WSTickerMessage) => void;
  setTickers: (tickers: Record<string, TickerData>) => void;
  getTicker: (symbol: string) => TickerData | undefined;
  getTickerPrice: (symbol: string) => string | undefined;
}

export const useMarketStore = create<MarketStoreState>((set, get) => ({
  tickers: {},
  lastUpdate: 0,

  updateTicker: (data: WSTickerMessage) => {
    const symbol = data.s;
    const ticker: TickerData = {
      symbol,
      price: data.c,
      priceChange: data.p,
      priceChangePercent: data.P,
      high: data.h,
      low: data.l,
      volume: data.v,
      lastUpdate: Date.now(),
    };
    
    set((state) => ({
      tickers: {
        ...state.tickers,
        [symbol]: ticker,
      },
      lastUpdate: Date.now(),
    }));
  },

  setTickers: (tickers) => set({ tickers }),
  
  getTicker: (symbol) => get().tickers[symbol],
  
  getTickerPrice: (symbol) => get().tickers[symbol]?.price,
}));
