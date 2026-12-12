
export function average(values) {

  if (!values.length) return NaN;

  return values.reduce(
    (sum, value) => sum + value,
    0
  ) / values.length;

}

// EMA

export function ema(values, period = 9) {

  if (values.length < period) return NaN;

  const multiplier = 2 / (period + 1);

  let result = average(
    values.slice(0, period)
  );

  for (let i = period; i < values.length; i++) {

    result =
      values[i] * multiplier +
      result * (1 - multiplier);

  }

  return result;

}

// RSI

export function rsi(values, period = 14) {

  if (values.length < period + 1) {
    return NaN;
  }

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {

    const change = values[i] - values[i - 1];

    gains += Math.max(change, 0);
    losses += Math.max(-change, 0);

  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < values.length; i++) {

    const change = values[i] - values[i - 1];

    avgGain =
      (avgGain * (period - 1) + Math.max(change, 0)) /
      period;

    avgLoss =
      (avgLoss * (period - 1) + Math.max(-change, 0)) /
      period;

  }

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;

  return 100 - 100 / (1 + rs);

}

// MACD

export function macd(values) {

  const fast = ema(values, 12);
  const slow = ema(values, 26);

  if (!Number.isFinite(fast) || !Number.isFinite(slow)) {

    return {
      macd: NaN,
      signal: NaN,
      histogram: NaN
    };

  }

  const macdValue = fast - slow;

  return {
    macd: macdValue,
    signal: NaN,
    histogram: NaN
  };

}

// ATR

export function atr(candles, period = 14) {

  if (candles.length < period + 1) {
    return NaN;
  }

  const trueRanges = [];

  for (let i = 1; i < candles.length; i++) {

    const current = candles[i];
    const previous = candles[i - 1];

    const tr = Math.max(

      current.high - current.low,

      Math.abs(
        current.high - previous.close
      ),

      Math.abs(
        current.low - previous.close
      )

    );

    trueRanges.push(tr);

  }

  return average(
    trueRanges.slice(-period)
  );

}

// INDICATOR SUMMARY

export function calculateIndicators(candles) {

  const closes = candles.map(
    candle => candle.close
  );

  return {

    ema9: ema(closes, 9),

    ema21: ema(closes, 21),

    ema50: ema(closes, 50),

    rsi14: rsi(closes, 14),

    macd: macd(closes),

    atr14: atr(candles, 14)

  };

}
