import { useState, useEffect, useCallback } from 'react';
import { useMarketStore } from '../../stores/marketStore';
import { formatSymbol } from '../../utils/selectors';
import './Portfolio.css';

interface Holding {
  symbol: string;
  quantity: number;
  avgPrice: number;
}

const STORAGE_KEY = 'trading_dashboard_portfolio';

export function Portfolio() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [newSymbol, setNewSymbol] = useState('BTCUSDT');
  const [newQuantity, setNewQuantity] = useState('');
  const [newAvgPrice, setNewAvgPrice] = useState('');
  const [showForm, setShowForm] = useState(false);

  const tickers = useMarketStore((state) => state.tickers);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setHoldings(JSON.parse(stored));
      } catch {
        console.error('Failed to parse portfolio from localStorage');
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(holdings));
  }, [holdings]);

  const addHolding = useCallback(() => {
    if (!newSymbol || !newQuantity || !newAvgPrice) return;
    
    const quantity = parseFloat(newQuantity);
    const avgPrice = parseFloat(newAvgPrice);
    
    if (isNaN(quantity) || isNaN(avgPrice)) return;

    setHoldings(prev => {
      const existing = prev.find(h => h.symbol === newSymbol);
      if (existing) {
        return prev.map(h => 
          h.symbol === newSymbol
            ? { 
                ...h, 
                quantity: h.quantity + quantity,
                avgPrice: (h.avgPrice * h.quantity + avgPrice * quantity) / (h.quantity + quantity)
              }
            : h
        );
      }
      return [...prev, { symbol: newSymbol, quantity, avgPrice }];
    });

    setNewQuantity('');
    setNewAvgPrice('');
    setShowForm(false);
  }, [newSymbol, newQuantity, newAvgPrice]);

  const removeHolding = useCallback((symbol: string) => {
    setHoldings(prev => prev.filter(h => h.symbol !== symbol));
  }, []);

  const calculateValue = (holding: Holding) => {
    const ticker = tickers[holding.symbol];
    if (!ticker) return 0;
    return parseFloat(ticker.price) * holding.quantity;
  };

  const calculatePnL = (holding: Holding) => {
    const ticker = tickers[holding.symbol];
    if (!ticker) return 0;
    const currentValue = parseFloat(ticker.price) * holding.quantity;
    const costBasis = holding.avgPrice * holding.quantity;
    return currentValue - costBasis;
  };

  const calculatePnLPercent = (holding: Holding) => {
    const ticker = tickers[holding.symbol];
    if (!ticker) return 0;
    const currentValue = parseFloat(ticker.price) * holding.quantity;
    const costBasis = holding.avgPrice * holding.quantity;
    if (costBasis === 0) return 0;
    return ((currentValue - costBasis) / costBasis) * 100;
  };

  const totalValue = holdings.reduce((sum, h) => sum + calculateValue(h), 0);
  const totalPnL = holdings.reduce((sum, h) => sum + calculatePnL(h), 0);

  return (
    <div className="portfolio">
      <div className="portfolio-header">
        <h3>Portfolio</h3>
        <button className="add-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {showForm && (
        <div className="add-form">
          <select value={newSymbol} onChange={(e) => setNewSymbol(e.target.value)}>
            <option value="BTCUSDT">BTC/USDT</option>
            <option value="ETHUSDT">ETH/USDT</option>
            <option value="SOLUSDT">SOL/USDT</option>
            <option value="BNBUSDT">BNB/USDT</option>
            <option value="XRPUSDT">XRP/USDT</option>
          </select>
          <input
            type="number"
            placeholder="Quantity"
            value={newQuantity}
            onChange={(e) => setNewQuantity(e.target.value)}
          />
          <input
            type="number"
            placeholder="Avg Price"
            value={newAvgPrice}
            onChange={(e) => setNewAvgPrice(e.target.value)}
          />
          <button onClick={addHolding}>Add</button>
        </div>
      )}

      <div className="portfolio-summary">
        <div className="summary-item">
          <span className="label">Total Value</span>
          <span className="value">${totalValue.toFixed(2)}</span>
        </div>
        <div className="summary-item">
          <span className="label">Total P&L</span>
          <span className={`value ${totalPnL >= 0 ? 'positive' : 'negative'}`}>
            {totalPnL >= 0 ? '+' : ''}{totalPnL.toFixed(2)} ({((totalPnL / (totalValue - totalPnL)) * 100).toFixed(2)}%)
          </span>
        </div>
      </div>

      <div className="holdings-list">
        {holdings.length === 0 ? (
          <div className="empty">No holdings yet. Add some to track your portfolio!</div>
        ) : (
          holdings.map(holding => {
            const value = calculateValue(holding);
            const pnl = calculatePnL(holding);
            const pnlPercent = calculatePnLPercent(holding);
            
            return (
              <div key={holding.symbol} className="holding-row">
                <div className="holding-info">
                  <span className="symbol">{formatSymbol(holding.symbol)}</span>
                  <span className="qty">{holding.quantity.toFixed(6)}</span>
                </div>
                <div className="holding-value">
                  <span className="value">${value.toFixed(2)}</span>
                  <span className={`pnl ${pnl >= 0 ? 'positive' : 'negative'}`}>
                    {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)} ({pnlPercent.toFixed(2)}%)
                  </span>
                </div>
                <button className="remove-btn" onClick={() => removeHolding(holding.symbol)}>×</button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
