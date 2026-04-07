import { memo } from 'react';
import type { TradeData } from '../../types/market';
import './TradeHistory.css';

interface TradeHistoryProps {
  symbol: string;
  trades: TradeData[];
}

function formatPrice(price: string): string {
  const num = parseFloat(price);
  if (num >= 1000) return num.toFixed(2);
  if (num >= 1) return num.toFixed(4);
  return num.toFixed(6);
}

function formatQty(qty: string): string {
  const num = parseFloat(qty);
  if (num >= 1000) return (num / 1000).toFixed(2) + 'K';
  if (num >= 1) return num.toFixed(4);
  return num.toFixed(6);
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });
}

export const TradeHistory = memo(function TradeHistory({ symbol, trades }: TradeHistoryProps) {
  const formatSymbol = (s: string) => s.replace('USDT', '/USDT');

  if (!trades || trades.length === 0) {
    return (
      <div className="trade-history">
        <div className="trade-header">
          <h3>{formatSymbol(symbol)} Trades</h3>
        </div>
        <div className="trade-loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="trade-history">
      <div className="trade-header">
        <h3>{formatSymbol(symbol)} Trades</h3>
      </div>
      <div className="trade-column-header">
        <span>Time</span>
        <span>Price</span>
        <span>Qty</span>
      </div>
      <div className="trades-list">
        {trades.map((trade, index) => {
          const isBuy = !trade.isBuyerMaker;
          return (
            <div key={`${trade.id}-${index}`} className={`trade-row ${isBuy ? 'buy' : 'sell'}`}>
              <span className="time">{formatTime(trade.time)}</span>
              <span className="price">{formatPrice(trade.price)}</span>
              <span className="qty">{formatQty(trade.quantity)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
});
