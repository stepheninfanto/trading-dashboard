import { useMarketData } from './hooks/useMarketData';
import { PriceTicker } from './components/PriceTicker/PriceTicker';
import { OrderBook } from './components/OrderBook/OrderBook';
import { TradeHistory } from './components/TradeHistory/TradeHistory';
import { Chart } from './components/Chart/Chart';
import { Portfolio } from './components/Portfolio/Portfolio';
import './App.css';

function App() {
  const { 
    orderBooks, 
    trades, 
    symbols, 
    selectedSymbol, 
    setSelectedSymbol,
    connectionStatus 
  } = useMarketData();

  const formatSymbol = (s: string) => s.replace('USDT', '/USDT');

  return (
    <div className="app">
      <header className="app-header">
        <h1>Trading Dashboard</h1>
        <span className={`status ${connectionStatus}`}>
          {connectionStatus}
        </span>
      </header>
      <main>
        <section className="price-section">
          <PriceTicker />
        </section>
        
        <section className="symbol-selector">
          <label>Select Symbol:</label>
          <select 
            value={selectedSymbol} 
            onChange={(e) => setSelectedSymbol(e.target.value)}
          >
            {symbols.map(s => (
              <option key={s} value={s}>{formatSymbol(s)}</option>
            ))}
          </select>
        </section>
        
        <section className="chart-section">
          <Chart symbol={selectedSymbol} />
        </section>
        
        <section className="market-data">
          <div className="panel">
            <OrderBook 
              symbol={selectedSymbol} 
              depth={orderBooks[selectedSymbol]} 
            />
          </div>
          <div className="panel">
            <TradeHistory 
              symbol={selectedSymbol} 
              trades={trades[selectedSymbol] || []} 
            />
          </div>
        </section>

        <section className="portfolio-section">
          <Portfolio />
        </section>
      </main>
    </div>
  );
}

export default App;
