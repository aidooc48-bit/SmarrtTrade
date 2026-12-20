
const ALLOWED_SYMBOLS = new Set([
  "XAU/USD",
  "EUR/USD",
  "GBP/USD",
  "BTC/USD",
  "AAPL",
  "NVDA",
  "MSFT"
]);

const ALLOWED_INTERVALS = new Set(["1h", "4h", "1day"]);

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    },
    body: JSON.stringify(body)
  };
}

function ema(values, period) {
  if (values.length < period) return null;

  const multiplier = 2 / (period + 1);
  let result = values.slice(0, period).reduce((a, b) => a + b, 0) / period;

  for (let i = period; i < values.length; i++) {
    result = (values[i] - result) * multiplier + result;
  }

  return result;
}

function rsi(values, period = 14) {
  if (values.length <= period) return null;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = values[i] - values[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < values.length; i++) {
    const change = values[i] - values[i - 1];
    avgGain = (avgGain * (period - 1) + Math.max(change, 0)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(-change, 0)) / period;
  }

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

function macdHistogram(values) {
  if (values.length < 35) return null;

  const fast = [];
  const slow = [];

  for (let i = 0; i < values.length; i++) {
    fast.push(ema(values.slice(0, i + 1), 12));
    slow.push(ema(values.slice(0, i + 1), 26));
  }

  const macdLine = fast
    .map((value, i) =>
      value !== null && slow[i] !== null ? value - slow[i] : null
    )
    .filter(value => value !== null);

  const signal = ema(macdLine, 9);

  if (signal === null) return null;

  return macdLine[macdLine.length - 1] - signal;
}

export default async (event) => {
  try {
    const params = event.queryStringParameters || {};
    const symbol = (params.symbol || "XAU/USD").toUpperCase();
    const interval = params.interval || "1h";

    if (!ALLOWED_SYMBOLS.has(symbol)) {
      return jsonResponse(400, { error: "Unsupported market symbol." });
    }

    if (!ALLOWED_INTERVALS.has(interval)) {
      return jsonResponse(400, { error: "Unsupported time interval." });
    }

    const apiKey = process.env.TWELVE_DATA_API_KEY;

    if (!apiKey) {
      return jsonResponse(500, {
        error: "Missing TWELVE_DATA_API_KEY in Netlify environment variables."
      });
    }

    const url = new URL("https://api.twelvedata.com/time_series");
    url.searchParams.set("symbol", symbol);
    url.searchParams.set("interval", interval);
    url.searchParams.set("outputsize", "100");
    url.searchParams.set("apikey", apiKey);

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.status === "error" || !data.values) {
      return jsonResponse(502, {
        error: data.message || "Market data provider did not return price data."
      });
    }

    const candles = data.values
      .map(item => ({
        datetime: item.datetime,
        open: Number(item.open),
        high: Number(item.high),
        low: Number(item.low),
        close: Number(item.close),
        volume: item.volume ? Number(item.volume) : null
      }))
      .reverse();

    const closes = candles.map(candle => candle.close);

    if (closes.length < 50) {
      return jsonResponse(502, {
        error: "Not enough market history to calculate the indicators."
      });
    }

    const ema20 = ema(closes, 20);
    const ema50 = ema(closes, 50);
    const rsi14 = rsi(closes, 14);
    const macd = macdHistogram(closes);
    const lastClose = closes[closes.length - 1];

    let score = 50;

    if (lastClose > ema20) score += 15;
    else score -= 15;

    if (ema20 > ema50) score += 15;
    else score -= 15;

    if (rsi14 !== null && rsi14 > 50 && rsi14 < 70) score += 10;
    else if (rsi14 !== null && rsi14 < 50 && rsi14 > 30) score -= 10;

    if (macd !== null && macd > 0) score += 10;
    else if (macd !== null && macd < 0) score -= 10;

    score = Math.max(0, Math.min(100, score));

    let signal = "WAIT";
    if (score >= 72) signal = "BUY";
    if (score <= 28) signal = "SELL";

    return jsonResponse(200, {
      success: true,
      symbol,
      interval,
      lastClose,
      candles,
      analysis: {
        ema20,
        ema50,
        rsi14,
        macdHistogram: macd,
        score,
        signal,
        note: "Technical indicator score, not a probability of winning."
      },
      provider: "Twelve Data"
    });

  } catch (error) {
    return jsonResponse(500, {
      error: "SmartTrade market function failed.",
      details: error.message
    });
  }
};

