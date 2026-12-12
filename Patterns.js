
export const PATTERN_CATALOG = [

  "Doji Star",
  "Long-Legged Doji",
  "Gravestone Doji",
  "Dragonfly Doji",

  "Hammer",
  "Hanging Man",
  "Shooting Star",
  "Inverted Hammer",

  "Bullish Marubozu",
  "Bearish Marubozu",
  "Spinning Top",
  "High Wave Candle",

  "Bullish Engulfing",
  "Bearish Engulfing",
  "Bullish Harami",
  "Bearish Harami",

  "Piercing Line",
  "Dark Cloud Cover",

  "Tweezer Bottom",
  "Tweezer Top",

  "Morning Star",
  "Evening Star",

  "Three White Soldiers",
  "Three Black Crows",

  "Three Inside Up",
  "Three Inside Down",
  "Three Outside Up",
  "Three Outside Down",

  "Three Line Strike — Bullish",
  "Three Line Strike — Bearish",

  "Advance Block",
  "Deliberation / Stalled Pattern",

  "Bullish Squeeze Alert",
  "Bullish Unique Three River Bottom",
  "Bullish Downside Gap Two Rabbits",
  "Bullish Three Stars in the South",
  "Bullish Descent Block",
  "Bullish Deliberation Block",

  "Rising Three Methods",
  "Falling Three Methods",

  "Low Price Gapping Play",
  "High Price Gapping Play",

  "Separating Line — Bullish",
  "Separating Line — Bearish",

  "Side-by-Side White Lines",

  "Scoop Pattern",
  "J-Hook Pattern",
  "Inverted J-Hook Pattern",

  "Cradle Pattern",
  "Dumpling Top Pattern",
  "Fry Pan Bottom Pattern",

  "Bullish Ladder Bottom",
  "Bullish After Bottom Gap Up"

];

export const IMPLEMENTED_PATTERNS = [

  "Doji Star",
  "Long-Legged Doji",
  "Gravestone Doji",
  "Dragonfly Doji",

  "Hammer",
  "Hanging Man",
  "Shooting Star",
  "Inverted Hammer",

  "Bullish Marubozu",
  "Bearish Marubozu",
  "Spinning Top",

  "Bullish Engulfing",
  "Bearish Engulfing",

  "Bullish Harami",
  "Bearish Harami",

  "Piercing Line",
  "Dark Cloud Cover",

  "Tweezer Bottom",
  "Tweezer Top",

  "Morning Star",
  "Evening Star",

  "Three White Soldiers",
  "Three Black Crows"

];

const body = c =>
  Math.abs(c.close - c.open);

const range = c =>
  c.high - c.low;

const upper = c =>
  c.high - Math.max(c.open, c.close);

const lower = c =>
  Math.min(c.open, c.close) - c.low;

const bull = c =>
  c.close > c.open;

const bear = c =>
  c.close < c.open;

const average = values =>
  values.length
    ? values.reduce((a, b) => a + b, 0) / values.length
    : 0;

export function detectPatterns(candles) {

  const results = [];

  if (!Array.isArray(candles) || candles.length < 2) {
    return results;
  }

  const c = candles.at(-1);
  const p = candles.at(-2);
  const q = candles.at(-3);

  const r = range(c);

  if (r <= 0) return results;

  const b = body(c);

  const u = upper(c);
  const l = lower(c);

  const ratio = b / r;

  function add(name, description, context = "Neutral") {

    results.push({
      name,
      description,
      context,
      status: "Structural candidate"
    });

  }

  // DOJI FAMILY

  if (ratio <= 0.10) {

    add(
      "Doji Star",
      "Open and Close are very close relative to candle range."
    );

    if (u / r > 0.30 && l / r > 0.30) {

      add(
        "Long-Legged Doji",
        "Small real body with long upper and lower shadows."
      );

    }

    if (u / r > 0.65 && l / r < 0.10) {

      add(
        "Gravestone Doji",
        "Small body near the low with a long upper shadow."
      );

    }

    if (l / r > 0.65 && u / r < 0.10) {

      add(
        "Dragonfly Doji",
        "Small body near the high with a long lower shadow."
      );

    }

  }

  // HAMMER FAMILY

  if (
    l >= 2 * Math.max(b, r * 0.01) &&
    u <= Math.max(b * 0.3, r * 0.02) &&
    ratio < 0.35
  ) {

    add(
      "Hammer candidate",
      "Hammer-like shape. A preceding downtrend is required."
    );

    add(
      "Hanging Man candidate",
      "Same shape can be a Hanging Man after an uptrend."
    );

  }

  // SHOOTING STAR FAMILY

  if (
    u >= 2 * Math.max(b, r * 0.01) &&
    l <= Math.max(b * 0.3, r * 0.02) &&
    ratio < 0.35
  ) {

    add(
      "Shooting Star candidate",
      "Long upper shadow. An established uptrend is required."
    );

    add(
      "Inverted Hammer candidate",
      "Similar shape can be an Inverted Hammer after a downtrend."
    );

  }

  // MARUBOZU

  if (
    ratio > 0.80 &&
    u / r < 0.08 &&
    l / r < 0.08
  ) {

    add(
      bull(c) ? "Bullish Marubozu" : "Bearish Marubozu",
      "Large real body with very small shadows."
    );

  }

  // SPINNING TOP

  if (
    ratio < 0.30 &&
    u / r < 0.35 &&
    l / r < 0.35
  ) {

    add(
      "Spinning Top",
      "Small real body with comparatively short shadows."
    );

  }

  // BULLISH ENGULFING

  if (
    bear(p) &&
    bull(c) &&
    c.open <= p.close &&
    c.close >= p.open &&
    body(c) >= body(p)
  ) {

    add(
      "Bullish Engulfing",
      "Current bullish real body engulfs the previous bearish real body."
    );

  }

  // BEARISH ENGULFING

  if (
    bull(p) &&
    bear(c) &&
    c.open >= p.close &&
    c.close <= p.open &&
    body(c) >= body(p)
  ) {

    add(
      "Bearish Engulfing",
      "Current bearish real body engulfs the previous bullish real body."
    );

  }

  // HARAMI

  if (
    bear(p) &&
    bull(c) &&
    c.open >= p.close &&
    c.close <= p.open
  ) {

    add(
      "Bullish Harami",
      "Current real body is inside the previous bearish body."
    );

  }

  if (
    bull(p) &&
    bear(c) &&
    c.open <= p.close &&
    c.close >= p.open
  ) {

    add(
      "Bearish Harami",
      "Current real body is inside the previous bullish body."
    );

  }

  // PIERCING LINE

  if (
    bear(p) &&
    bull(c) &&
    c.open < p.low &&
    c.close > (p.open + p.close) / 2 &&
    c.close < p.open
  ) {

    add(
      "Piercing Line candidate",
      "Bullish candle closes above the previous bearish-body midpoint."
    );

  }

  // DARK CLOUD COVER

  if (
    bull(p) &&
    bear(c) &&
    c.open > p.high &&
    c.close < (p.open + p.close) / 2
  ) {

    add(
      "Dark Cloud Cover candidate",
      "Bearish candle closes below the previous bullish-body midpoint."
    );

  }

  // TWEEZER PATTERNS

  if (
    Math.abs(c.low - p.low) <=
    Math.max(r * 0.05, 0.00000001)
  ) {

    add(
      "Tweezer Bottom candidate",
      "Two nearby lows. Downtrend context is not confirmed."
    );

  }

  if (
    Math.abs(c.high - p.high) <=
    Math.max(r * 0.05, 0.00000001)
  ) {

    add(
      "Tweezer Top candidate",
      "Two nearby highs. Uptrend context is not confirmed."
    );

  }

  // MORNING STAR

  if (q && candles.length >= 3) {

    const previousAverage = average(
      candles.slice(-8, -1).map(body)
    );

    if (
      bear(q) &&
      body(q) > previousAverage * 1.2 &&
      body(p) < body(q) * 0.5 &&
      bull(c) &&
      body(c) > body(p) &&
      c.close > (q.open + q.close) / 2
    ) {

      add(
        "Morning Star candidate",
        "Three-candle reversal-like structure. Trend and gap context are required."
      );

    }

  }

  // EVENING STAR

  if (q && candles.length >= 3) {

    const previousAverage = average(
      candles.slice(-8, -1).map(body)
    );

    if (
      bull(q) &&
      body(q) > previousAverage * 1.2 &&
      body(p) < body(q) * 0.5 &&
      bear(c) &&
      body(c) > body(p) &&
      c.close < (q.open + q.close) / 2
    ) {

      add(
        "Evening Star candidate",
        "Three-candle reversal-like structure. Trend and gap context are required."
      );

    }

  }

  // THREE WHITE SOLDIERS

  const last3 = candles.slice(-3);

  if (
    last3.length === 3 &&
    last3.every(bull) &&
    last3[1].close > last3[0].close &&
    last3[2].close > last3[1].close
  ) {

    add(
      "Three White Soldiers candidate",
      "Three consecutive bullish candles with rising closes."
    );

  }

  // THREE BLACK CROWS

  if (
    last3.length === 3 &&
    last3.every(bear) &&
    last3[1].close < last3[0].close &&
    last3[2].close < last3[1].close
  ) {

    add(
      "Three Black Crows candidate",
      "Three consecutive bearish candles with falling closes."
    );

  }

  return results;

}
