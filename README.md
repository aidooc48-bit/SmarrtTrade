# SmartTrade v2 — integrated live-data and paper-trading upgrade

## What changed
- Overview, Markets and AI Signals use the same Twelve Data Netlify Function when refreshed.
- Added a multi-instrument refresh for XAU/USD, EUR/USD, GBP/USD, BTC/USD, AAPL, NVDA and MSFT.
- Removed sample GSE prices from the live market table. MTN Ghana and GCB Bank are explicitly marked unavailable until an authorised GSE feed is integrated.
- Fixed the Overview analysis field mapping (trend, RSI and candle timestamp).
- Added browser-persisted paper positions and trade history using localStorage.
- Added editable paper-trading limits and a stop-distance-based sizing estimate.
- Added daily loss and maximum concurrent position checks for the paper simulator.

## Deploy
Upload/replace `index.html`, `netlify.toml`, and `netlify/functions/market.mjs` in the GitHub repository connected to the existing Netlify site. Keep `TWELVE_DATA_API_KEY` in Netlify environment variables only. Commit to `main` and wait for a Published deployment.

## Important limitations
- This is a paper-trading prototype, not a broker-connected trading system.
- The indicator score is a rule score, not a calibrated probability or a demonstrated 70% win rate.
- The paper simulator uses simplified units and does not model contract multipliers, leverage, margin, financing, spreads, commissions, slippage or partial fills. Do not use its position sizing as a live order size.
- Daily loss stop is a local paper-simulation safeguard, not an exchange/broker-enforced control.
- Paper positions and history are stored in the current browser only; clearing browser storage or switching devices loses that local record.
- Twelve Data symbol availability, delay, API quotas and commercial display rights depend on the user's subscription and licence.
- Ghana Stock Exchange prices are intentionally not fabricated. Add a verified, licensed GSE feed before showing live GSE prices.
- No real-money execution or automatic broker orders are enabled. Broker integration requires a suitable regulated provider, API permission, secure server-side credential storage, explicit user consent, extensive backtesting and forward paper trading.
