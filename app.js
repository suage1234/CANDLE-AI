
import {
  PATTERN_CATALOG,
  IMPLEMENTED_PATTERNS,
  detectPatterns
} from "./patterns.js";

import {
  calculateIndicators
} from "./indicators.js";

const $ = id => document.getElementById(id);

let candles = [];

let hasVolume = false;

// FORMAT NUMBER

function formatNumber(value) {

  return Number.isFinite(value)
    ? value.toFixed(5)
    : "Unavailable";

}

// CSV PARSER

function parseCSV(text) {

  const lines = text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);

  if (lines.length < 3) {

    throw new Error(
      "CSV must contain a header and at least two candle rows."
    );

  }

  const headers = lines[0]
    .split(",")
    .map(x => x.trim().toLowerCase());

  const required = [
    "timestamp",
    "open",
    "high",
    "low",
    "close"
  ];

  const indexes = {};

  for (const key of [...required, "volume"]) {

    indexes[key] = headers.indexOf(key);

  }

  for (const key of required) {

    if (indexes[key] === -1) {

      throw new Error(
        "Missing CSV column: " + key
      );

    }

  }

  const parsed = [];

  for (let i = 1; i < lines.length; i++) {

    if (!lines[i].trim()) continue;

    const row = lines[i].split(",");

    const candle = {

      time: row[indexes.timestamp]?.trim(),

      open: Number(row[indexes.open]),

      high: Number(row[indexes.high]),

      low: Number(row[indexes.low]),

      close: Number(row[indexes.close]),

      volume:
        indexes.volume >= 0
          ? Number(row[indexes.volume])
          : NaN

    };

    const values = [
      candle.open,
      candle.high,
      candle.low,
      candle.close
    ];

    if (
      !candle.time ||
      !values.every(Number.isFinite)
    ) {

      throw new Error(
        "Invalid OHLC data on row " + (i + 1)
      );

    }

    if (
      candle.high < candle.low ||
      candle.high < Math.max(candle.open, candle.close) ||
      candle.low > Math.min(candle.open, candle.close)
    ) {

      throw new Error(
        "Invalid High/Low relationship on row " + (i + 1)
      );

    }

    parsed.push(candle);

  }

  // CHECK TIMESTAMPS

  for (let i = 1; i < parsed.length; i++) {

    const previous = Date.parse(
      parsed[i - 1].time
    );

    const current = Date.parse(
      parsed[i].time
    );

    if (
      !Number.isFinite(previous) ||
      !Number.isFinite(current) ||
      current <= previous
    ) {

      throw new Error(
        "Timestamps must be valid, unique and chronological."
      );

    }

  }

  return parsed;

}

// TREND CONTEXT

function getTrend(data) {

  if (data.length < 8) {

    return "Insufficient candle history";

  }

  const recent = data.slice(-8);

  const first = recent[0];
  const last = recent[recent.length - 1];

  const rising =
    last.high > first.high &&
    last.low > first.low;

  const falling =
    last.high < first.high &&
    last.low < first.low;

  if (rising) return "Recent structure rising";

  if (falling) return "Recent structure falling";

  return "Mixed / unclear structure";

}

// RENDER QUALITY

function renderQuality() {

  const volumeAvailable =
    candles.length > 0 &&
    candles.every(
      c => Number.isFinite(c.volume)
    );

  const trend = getTrend(candles);

  $("quality").innerHTML = `

    <div class="metric">
      <b>${candles.length}</b>
      <span>Candles Loaded</span>
    </div>

    <div class="metric">
      <b>${volumeAvailable ? "Available" : "Unavailable"}</b>
      <span>Volume Data</span>
    </div>

    <div class="metric">
      <b>${$("tf").value}</b>
      <span>Dataset Label</span>
    </div>

    <div class="metric">
      <b>${trend}</b>
      <span>Recent Structure</span>
    </div>

  `;

}

// RENDER INDICATORS

function renderIndicators() {

  const result = calculateIndicators(candles);

  const items = [

    ["EMA 9", result.ema9],

    ["EMA 21", result.ema21],

    ["RSI 14", result.rsi14],

    ["ATR 14", result.atr14],

    ["MACD", result.macd.macd]

  ];

  $("metrics").innerHTML = items.map(
    ([name, value]) => `

      <div class="metric">

        <b>${formatNumber(value)}</b>

        <span>${name}</span>

      </div>

    `
  ).join("");

}

// RENDER PATTERNS

function renderPatterns() {

  const found = detectPatterns(candles);

  if (!found.length) {

    $("patterns").textContent =
      "No implemented pattern matched the latest candle sequence.";

    return;

  }

  $("patterns").innerHTML = found.map(
    pattern => `

      <div class="pattern-card">

        <strong>${pattern.name}</strong>

        <p>${pattern.description}</p>

        <p>
          Status: ${pattern.status}
        </p>

        <p>
          Educational candidate — not a forecast.
        </p>

      </div>

    `
  ).join("");

}

// MARKET CONTEXT

function renderMarketContext() {

  const trend = getTrend(candles);

  const indicators = calculateIndicators(candles);

  let notes = [];

  if (
    Number.isFinite(indicators.ema9) &&
    Number.isFinite(indicators.ema21)
  ) {

    if (indicators.ema9 > indicators.ema21) {

      notes.push(
        "EMA 9 is above EMA 21."
      );

    } else if (
      indicators.ema9 < indicators.ema21
    ) {

      notes.push(
        "EMA 9 is below EMA 21."
      );

    } else {

      notes.push(
        "EMA 9 and EMA 21 are close."
      );

    }

  } else {

    notes.push(
      "More candles are required for EMA comparison."
    );

  }

  if (Number.isFinite(indicators.rsi14)) {

    if (indicators.rsi14 >= 70) {

      notes.push(
        "RSI is in a higher range."
      );

    } else if (indicators.rsi14 <= 30) {

      notes.push(
        "RSI is in a lower range."
      );

    } else {

      notes.push(
        "RSI is between 30 and 70."
      );

    }

  }

  $("marketContext").innerHTML = `

    <strong>${trend}</strong>

    <ul>
      ${notes.map(note => `<li>${note}</li>`).join("")}
    </ul>

    <p>
      These are descriptive measurements, not trade instructions.
    </p>

  `;

}

// RENDER CATALOG

function renderCatalog() {

  $("catalog").innerHTML = PATTERN_CATALOG.map(
    name => {

      const implemented =
        IMPLEMENTED_PATTERNS.includes(name);

      return `

        <span class="tag ${implemented ? "" : "context"}">

          ${name}

          ${implemented
            ? " · detector"
            : " · context only"}

        </span>

      `;

    }
  ).join("");

}

// COMPLETE ANALYSIS

function analyze() {

  if (!candles.length) return;

  $("orb").classList.add("scanning");

  $("orbMain").textContent = "...";

  $("orbSub").textContent = "CALCULATING";

  $("status").textContent =
    "Analyzing imported OHLC data...";

  try {

    renderQuality();

    renderIndicators();

    renderPatterns();

    renderMarketContext();

    $("orbMain").textContent = "DONE";

    $("orbSub").textContent = "ANALYSIS COMPLETE";

    $("status").textContent =
      "Analysis completed from imported candle data. Educational use only.";

  } catch (error) {

    $("orbMain").textContent = "ERROR";

    $("orbSub").textContent = "ANALYSIS FAILED";

    $("status").textContent = error.message;

  } finally {

    $("orb").classList.remove("scanning");

  }

}

// CSV IMPORT

$("csvFile").addEventListener(
  "change",
  async event => {

    const file = event.target.files[0];

    if (!file) return;

    try {

      const text = await file.text();

      const parsed = parseCSV(text);

      candles = parsed;

      hasVolume = parsed.every(
        c => Number.isFinite(c.volume)
      );

      $("analyze").disabled = false;

      $("orbMain").textContent = "DATA";

      $("orbSub").textContent = "VALIDATED";

      $("status").textContent =
        `${parsed.length} candles validated from ${file.name}.`;

    } catch (error) {

      candles = [];

      $("analyze").disabled = true;

      $("orbMain").textContent = "ERROR";

      $("orbSub").textContent = "INVALID DATA";

      $("status").textContent =
        "DATA REJECTED: " + error.message;

    }

  }
);

// ANALYZE BUTTON

$("analyze").addEventListener(
  "click",
  analyze
);

// RESET BUTTON

$("reset").addEventListener(
  "click",
  () => {

    candles = [];

    hasVolume = false;

    $("csvFile").value = "";

    $("analyze").disabled = true;

    $("orb").classList.remove("scanning");

    $("orbMain").textContent = "READY";

    $("orbSub").textContent = "EDUCATIONAL MODE";

    $("status").textContent =
      "No dataset loaded.";

    $("quality").innerHTML = `
      <div class="metric">
        <b>—</b>
        <span>Candles Loaded</span>
      </div>
      <div class="metric">
        <b>—</b>
        <span>Volume Status</span>
      </div>
    `;

    $("metrics").innerHTML = `
      <div class="metric"><b>—</b><span>EMA 9</span></div>
      <div class="metric"><b>—</b><span>EMA 21</span></div>
      <div class="metric"><b>—</b><span>RSI 14</span></div>
      <div class="metric"><b>—</b><span>ATR 14</span></div>
      <div class="metric"><b>—</b><span>MACD</span></div>
    `;

    $("patterns").textContent =
      "Import candle data to begin pattern analysis.";

    $("marketContext").textContent =
      "Waiting for valid candle data.";

  }
);

// INITIALIZE

renderCatalog();
