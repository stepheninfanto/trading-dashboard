import { useMarketData } from '../../hooks/useMarketData';
import { PriceCard } from './PriceCard';
import './PriceTicker.css';

export function PriceTicker() {
  const { tickers, connectionStatus, symbols } = useMarketData();

  return (
    <div className="price-ticker">
      <div className="ticker-header">
        <h2>Market Prices</h2>
        <span className={`status ${connectionStatus}`}>
          {connectionStatus}
        </span>
      </div>
      <div className="ticker-grid">
        {symbols.map((symbol) => {
          const ticker = tickers[symbol];
          if (!ticker) {
            return (
              <div key={symbol} className="price-card loading">
                <div className="symbol">{symbol.replace('USDT', '/USDT')}</div>
                <div className="loading-placeholder">Loading...</div>
              </div>
            );
          }
          return <PriceCard key={symbol} ticker={ticker} />;
        })}
      </div>
    </div>
  );
}
