# SmartTrade — Live Market Data Starter

## Included
- Clickable dashboard with live-data request controls.
- Netlify serverless function that keeps the Twelve Data API key server-side.
- Technical-rule analysis: EMA20, EMA50, RSI(14), MACD histogram.
- Explicit error states; the UI does not relabel sample prices as live.

## Deploy to Netlify
1. Unzip this package.
2. In Netlify, create a new site by deploying the folder (or connect its Git repository).
3. In Site configuration → Environment variables, add:
   - Key: `TWELVE_DATA_API_KEY`
   - Value: your private Twelve Data API key
   Ensure the variable is available to Functions.
4. Redeploy the site.
5. Open the dashboard and use “Fetch live data”.

Get an API key from https://twelvedata.com/ . Its Basic plan currently advertises 8 API credits/minute and 800/day, but coverage and entitlements vary by symbol and plan. Review current pricing and terms before relying on it.
Official docs: https://twelvedata.com/docs/
Netlify environment variable docs: https://docs.netlify.com/build/functions/environment-variables/

## Important limitations
- This is a market-data and technical-rule research starter, not a validated predictive model.
- The score is a heuristic rule score, NOT a 70% win probability.
- No order placement, broker credentials, deposits, withdrawals or live-money execution are implemented.
- Ghana Stock Exchange symbols are intentionally not included in the live API whitelist until their exact coverage, identifiers, data entitlement and licensing are verified.
- Twelve Data says its free Basic plan is for personal/internal use and is not licensed for public/commercial display. If SmartTrade will be offered to other users or publicly display data, obtain the appropriate business licence and exchange permissions first.
- Backtesting with transaction costs, out-of-sample validation and paper trading are required before any real-money trading.
