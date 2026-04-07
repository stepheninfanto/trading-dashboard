import { useEffect, useRef, useState, useCallback } from 'react';
import { createChart } from 'lightweight-charts';
import type { CandlestickData, Time, IChartApi, ISeriesApi } from 'lightweight-charts';
import './Chart.css';

interface ChartProps {
  symbol: string;
}

export function Chart({ symbol }: ChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const formatSymbol = (s: string) => s.replace('USDT', '/USDT');

  const fetchHistoricalData = useCallback(async (sym: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(
        `https://api.binance.com/api/v3/klines?symbol=${sym}&interval=1m&limit=500`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch historical data');
      }
      
      const data = await response.json();
      
      const candleData: CandlestickData[] = data.map((k: (string | number)[]) => ({
        time: (k[0] as number) / 1000 as Time,
        open: parseFloat(k[1] as string),
        high: parseFloat(k[2] as string),
        low: parseFloat(k[3] as string),
        close: parseFloat(k[4] as string),
      }));
      
      if (candlestickSeriesRef.current) {
        candlestickSeriesRef.current.setData(candleData);
      }
      
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 350,
      layout: {
        background: { color: '#1e1e2e' },
        textColor: '#a0a0b0',
      },
      grid: {
        vertLines: { color: '#2e2e3e' },
        horzLines: { color: '#2e2e3e' },
      },
      crosshair: {
        mode: 1,
      },
      timeScale: {
        borderColor: '#2e2e3e',
        timeVisible: true,
      },
      rightPriceScale: {
        borderColor: '#2e2e3e',
      },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#00c853',
      downColor: '#ff1744',
      borderUpColor: '#00c853',
      borderDownColor: '#ff1744',
      wickUpColor: '#00c853',
      wickDownColor: '#ff1744',
    });

    chartRef.current = chart;
    candlestickSeriesRef.current = candlestickSeries as unknown as ISeriesApi<'Candlestick'>;

    const handleResize = () => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: containerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    fetchHistoricalData(symbol);
  }, [symbol, fetchHistoricalData]);

  useEffect(() => {
    let ws: WebSocket | null = null;
    
    const connectWS = () => {
      const streamName = `${symbol.toLowerCase()}@kline_1m`;
      ws = new WebSocket('wss://stream.binance.com:9443/ws');
      
      ws.onopen = () => {
        ws?.send(JSON.stringify({
          method: 'SUBSCRIBE',
          params: [streamName],
          id: Date.now(),
        }));
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.e === 'kline' && data.k) {
            const kline = data.k;
            const candle: CandlestickData = {
              time: (kline.t / 1000) as Time,
              open: parseFloat(kline.o),
              high: parseFloat(kline.h),
              low: parseFloat(kline.l),
              close: parseFloat(kline.c),
            };
            
            if (candlestickSeriesRef.current) {
              candlestickSeriesRef.current.update(candle);
            }
          }
        } catch (e) {
          console.error('Failed to parse kline data:', e);
        }
      };
      
      ws.onerror = () => {
        ws?.close();
      };
    };
    
    connectWS();
    
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [symbol]);

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3>{formatSymbol(symbol)} Chart (1m)</h3>
      </div>
      <div ref={containerRef} className="chart" />
      {loading && <div className="chart-loading">Loading chart...</div>}
      {error && <div className="chart-error">{error}</div>}
    </div>
  );
}
