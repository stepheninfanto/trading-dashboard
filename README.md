# Trading Dashboard

Real-time cryptocurrency trading dashboard built with React, TypeScript, and WebSocket for learning high-performance frontend engineering.

## Features

- **Real-time Price Updates** - Live price feeds from Binance WebSocket API
- **Auto-reconnection** - Exponential backoff retry logic
- **Multiple Symbol Tracking** - BTC, ETH, SOL, BNB, XRP
- **Performance Optimized** - Memoized components, optimized re-renders

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite |
| State Management | Zustand |
| WebSocket | Native WebSocket API (Binance) |
| Styling | CSS Modules |

## Learning Goals

This project is designed to teach:

1. **WebSocket Connection Management at Scale**
   - Auto-reconnection with exponential backoff
   - Subscription management
   - Connection state machine

2. **Frontend Performance**
   - Virtualization (react-window)
   - Web Workers
   - Render batching with requestAnimationFrame
   - Delta updates
   - Memoization strategies

## Project Phases

| Phase | Focus | Status |
|-------|-------|--------|
| 1 | WebSocket Foundation | ✅ Complete |
| 2 | Core Data Displays | ✅ Complete |
| 3 | Performance Deep Dive | ✅ Complete |
| 4 | Charts & Portfolio | ✅ Complete |
| 5 | Polish & Production | ⏳ Pending |

## Known Issues

- **Order Book not loading**: Binance depth stream subscription may not be returning data as expected. Need to investigate correct stream format.
- **Duplicate trade IDs**: Binance sometimes sends trades with duplicate IDs - handled with fallback key using index.
- **react-window v2 API changes**: The newer version has different API from v1. Using native scroll for now.

## Phase 3 - Performance Deep Dive - Completed

### What was implemented:
- **Custom memoization** - PriceCard uses custom equality function to prevent unnecessary re-renders
- **Selector utilities** - Centralized formatting functions to avoid recreating on each render
- **useMemo patterns** - Strategic memoization for computed values
- **Object reference stability** - Ensuring stable references for Zustand selectors

### Performance Techniques Learned:
- React.memo with custom comparators
- useMemo for expensive computations
- Stable selector functions
- Object reference stability

## Phase 4 - Charts & Portfolio - Completed

### What was implemented:
- **Candlestick Chart** - Using lightweight-charts v4
- **Live Updates** - WebSocket subscription for kline data
- **Historical Data** - Fetching from Binance REST API
- **Portfolio Tracker** - Add/remove holdings
- **localStorage Persistence** - Holdings saved across sessions
- **P&L Calculation** - Real-time profit/loss per holding

### Features Learned:
- Working with TradingView's lightweight-charts library
- REST API + WebSocket combination
- LocalStorage for data persistence
- Dynamic calculations with live data

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Project Structure

```
src/
├── components/          # UI components
│   └── PriceTicker/    # Live price cards
├── hooks/              # Custom hooks
│   ├── useWebSocket.ts # WebSocket management
│   └── useMarketData.ts
├── stores/             # Zustand stores
│   ├── connectionStore.ts
│   └── marketStore.ts
└── types/              # TypeScript types
```

## Data Source

- **Binance WebSocket API**: `wss://stream.binance.com:9443/ws`
- Streams: `<symbol>@ticker` for real-time 24hr ticker data
