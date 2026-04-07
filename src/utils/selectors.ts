import type { TickerData, DepthData, TradeData } from '../types/market';

export const formatPrice = (price: string): string => {
  const num = parseFloat(price);
  if (isNaN(num)) return '0.00';
  if (num >= 1000) return num.toFixed(2);
  if (num >= 1) return num.toFixed(4);
  return num.toFixed(6);
};

export const formatPercent = (value: string): string => {
  const num = parseFloat(value);
  if (isNaN(num)) return '0.00%';
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

export const formatVolume = (volume: string): string => {
  const num = parseFloat(volume);
  if (isNaN(num)) return '0';
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return num.toFixed(2);
};

export const formatQty = (qty: string): string => {
  const num = parseFloat(qty);
  if (isNaN(num)) return '0';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  if (num >= 1) return num.toFixed(4);
  return num.toFixed(6);
};

export const formatSymbol = (symbol: string): string => {
  return symbol.replace('USDT', '/USDT');
};

export const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });
};

export const selectTicker = (state: { tickers: Record<string, TickerData> }, symbol: string): TickerData | undefined => {
  return state.tickers[symbol];
};

export const selectOrderBook = (state: { orderBooks: Record<string, DepthData> }, symbol: string): DepthData | undefined => {
  return state.orderBooks[symbol];
};

export const selectTrades = (state: { trades: Record<string, TradeData[]> }, symbol: string): TradeData[] => {
  return state.trades[symbol] || [];
};
