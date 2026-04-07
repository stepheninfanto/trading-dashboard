import { memo, useMemo } from "react";
import type { DepthData } from "../../types/market";
import "./OrderBook.css";

interface OrderBookProps {
  symbol: string;
  depth: DepthData | undefined;
}

function formatPrice(price: string): string {
  const num = parseFloat(price);
  if (num >= 1000) return num.toFixed(2);
  if (num >= 1) return num.toFixed(4);
  return num.toFixed(6);
}

function formatQty(qty: string): string {
  const num = parseFloat(qty);
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  if (num >= 1) return num.toFixed(4);
  return num.toFixed(6);
}

function calculateCumulative(items: [string, string][]): number[] {
  const totals: number[] = [];
  let sum = 0;
  for (const [, q] of items) {
    sum += parseFloat(q);
    totals.push(sum);
  }
  return totals;
}

export const OrderBook = memo(function OrderBook({
  symbol,
  depth,
}: OrderBookProps) {
  const { bids, asks } = depth || { bids: [], asks: [] };

  const sortedBids = useMemo(
    () => [...bids].sort((a, b) => parseFloat(b[0]) - parseFloat(a[0])),
    [bids],
  );
  const sortedAsks = useMemo(
    () => [...asks].sort((a, b) => parseFloat(a[0]) - parseFloat(b[0])),
    [asks],
  );

  const maxBidTotal = useMemo(
    () => sortedBids.reduce((sum, [, q]) => sum + parseFloat(q), 0),
    [sortedBids],
  );
  const maxAskTotal = useMemo(
    () => sortedAsks.reduce((sum, [, q]) => sum + parseFloat(q), 0),
    [sortedAsks],
  );

  const bidCumulatives = useMemo(
    () => calculateCumulative(sortedBids),
    [sortedBids],
  );
  const askCumulatives = useMemo(
    () => calculateCumulative(sortedAsks),
    [sortedAsks],
  );

  const formatSymbol = (s: string) => s.replace("USDT", "/USDT");

  if (!depth) {
    return (
      <div className="orderbook">
        <div className="orderbook-header">
          <h3>{formatSymbol(symbol)} Order Book</h3>
        </div>
        <div className="orderbook-loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="orderbook">
      <div className="orderbook-header">
        <h3>{formatSymbol(symbol)} Order Book</h3>
      </div>
      <div className="orderbook-content">
        <div className="orderbook-column">
          <div className="column-header">
            <span>Price</span>
            <span>Qty</span>
            <span>Total</span>
          </div>
          <div className="asks-list">
            {sortedAsks.map(([price, qty], i) => {
              const percent = (askCumulatives[i] / maxAskTotal) * 100;
              return (
                <div key={i} className="orderbook-row ask">
                  <div className="depth-bar" style={{ left: `${percent}%` }} />
                  <span className="price">{formatPrice(price)}</span>
                  <span className="qty">{formatQty(qty)}</span>
                  <span className="total">
                    {formatQty(askCumulatives[i].toString())}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="orderbook-column">
          <div className="column-header">
            <span>Price</span>
            <span>Qty</span>
            <span>Total</span>
          </div>
          <div className="bids-list">
            {sortedBids.map(([price, qty], i) => {
              const percent = (bidCumulatives[i] / maxBidTotal) * 100;
              return (
                <div key={i} className="orderbook-row bid">
                  <div className="depth-bar" style={{ right: `${percent}%` }} />
                  <span className="price">{formatPrice(price)}</span>
                  <span className="qty">{formatQty(qty)}</span>
                  <span className="total">
                    {formatQty(bidCumulatives[i].toString())}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});
