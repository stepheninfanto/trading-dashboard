import { useEffect, useCallback, useState } from "react";
import { useWebSocket } from "./useWebSocket";
import { useMarketStore } from "../stores/marketStore";
import { useOrderBookStore } from "../stores/orderBookStore";
import { useTradeStore } from "../stores/tradeStore";
import type {
  WSTickerMessage,
  WSTradeMessage,
  TradeData,
} from "../types/market";

const SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT"];

export function useMarketData() {
  const updateTicker = useMarketStore((state) => state.updateTicker);
  const updateOrderBook = useOrderBookStore((state) => state.updateOrderBook);
  const addTrade = useTradeStore((state) => state.addTrade);

  const [selectedSymbol, setSelectedSymbol] = useState("BTCUSDT");

  const handleMessage = useCallback(
    (data: unknown) => {
      const message = data as { e?: string; s?: string; lastUpdateId?: number; bids?: [string, string][]; asks?: [string, string][] };

      if (message.e === '24hrTicker') {
        updateTicker(message as WSTickerMessage);
      } else if (message.e === 'trade') {
        const tradeMsg = message as WSTradeMessage;
        const trade: TradeData = {
          id: tradeMsg.t,
          price: tradeMsg.p,
          quantity: tradeMsg.q,
          time: tradeMsg.T,
          isBuyerMaker: tradeMsg.m,
        };
        addTrade(tradeMsg.s, trade);
      } else if (message.lastUpdateId && message.bids && message.asks) {
        const symbol = message.s || selectedSymbol;
        updateOrderBook(symbol, {
          bids: message.bids,
          asks: message.asks,
          lastUpdateId: message.lastUpdateId,
        });
      }
    },
    [updateTicker, updateOrderBook, addTrade, selectedSymbol],
  );

  const { subscribe, unsubscribe, status, isConnected } = useWebSocket({
    onMessage: handleMessage,
  });

  useEffect(() => {
    if (isConnected) {
      const tickerStreams = SYMBOLS.map((s) => `${s.toLowerCase()}@ticker`);
      subscribe(tickerStreams);
    }
  }, [isConnected, subscribe]);

  useEffect(() => {
    if (isConnected) {
      const depthStream = `${selectedSymbol.toLowerCase()}@depth20`;

      subscribe([depthStream]);

      const tradeStream = `${selectedSymbol.toLowerCase()}@trade`;
      subscribe([tradeStream]);
    }

    return () => {
      if (isConnected) {
        const depthStream = `${selectedSymbol.toLowerCase()}@depth20`;
        const tradeStream = `${selectedSymbol.toLowerCase()}@trade`;
        unsubscribe([depthStream, tradeStream]);
      }
    };
  }, [isConnected, selectedSymbol, subscribe, unsubscribe]);

  const tickers = useMarketStore((state) => state.tickers);
  const orderBooks = useOrderBookStore((state) => state.orderBooks);
  const trades = useTradeStore((state) => state.trades);

  return {
    tickers,
    orderBooks,
    trades,
    symbols: SYMBOLS,
    selectedSymbol,
    setSelectedSymbol,
    connectionStatus: status,
  };
}
