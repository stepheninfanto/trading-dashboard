import { memo, useMemo } from 'react';
import type { TickerData } from '../../types/market';
import { formatPrice, formatPercent, formatVolume, formatSymbol as formatSymbolUtil } from '../../utils/selectors';

interface PriceCardProps {
  ticker: TickerData;
}

export const PriceCard = memo(function PriceCard({ ticker }: PriceCardProps) {
  const isPositive = useMemo(() => parseFloat(ticker.priceChangePercent) >= 0, [ticker.priceChangePercent]);
  const percentColor = useMemo(() => isPositive ? '#00c853' : '#ff1744', [isPositive]);
  const formattedPrice = useMemo(() => formatPrice(ticker.price), [ticker.price]);
  const formattedPercent = useMemo(() => formatPercent(ticker.priceChangePercent), [ticker.priceChangePercent]);
  const formattedHigh = useMemo(() => formatPrice(ticker.high), [ticker.high]);
  const formattedLow = useMemo(() => formatPrice(ticker.low), [ticker.low]);
  const formattedVolume = useMemo(() => formatVolume(ticker.volume), [ticker.volume]);
  const formattedSymbol = useMemo(() => formatSymbolUtil(ticker.symbol), [ticker.symbol]);

  return (
    <div className="price-card">
      <div className="symbol">{formattedSymbol}</div>
      <div className="price">{formattedPrice}</div>
      <div className="change" style={{ color: percentColor }}>
        {formattedPercent}
      </div>
      <div className="details">
        <div className="detail-row">
          <span>H: {formattedHigh}</span>
        </div>
        <div className="detail-row">
          <span>L: {formattedLow}</span>
        </div>
        <div className="detail-row">
          <span>Vol: {formattedVolume}</span>
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.ticker.symbol === nextProps.ticker.symbol &&
    prevProps.ticker.price === nextProps.ticker.price &&
    prevProps.ticker.priceChangePercent === nextProps.ticker.priceChangePercent
  );
});
