export type ConnectionStatus = 
  | 'disconnected' 
  | 'connecting' 
  | 'connected' 
  | 'reconnecting' 
  | 'error';

export interface TickerData {
  symbol: string;
  price: string;
  priceChange: string;
  priceChangePercent: string;
  high: string;
  low: string;
  volume: string;
  lastUpdate: number;
}

export interface MarketState {
  tickers: Record<string, TickerData>;
  lastUpdate: number;
}

export interface DepthData {
  bids: [string, string][];
  asks: [string, string][];
  lastUpdateId: number;
}

export interface TradeData {
  id: number;
  price: string;
  quantity: string;
  time: number;
  isBuyerMaker: boolean;
}

export interface WSTickerMessage {
  e: '24hrTicker';
  s: string;
  c: string;
  p: string;
  P: string;
  h: string;
  l: string;
  v: string;
  q: string;
}

export interface WSDepthMessage {
  e: string;
  s: string;
  lastUpdateId: number;
  bids: [string, string][];
  asks: [string, string][];
}

export interface WSTradeMessage {
  e: 'trade';
  s: string;
  t: number;
  p: string;
  q: string;
  T: number;
  m: boolean;
}
