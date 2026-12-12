
/* ==========================================
   CANDLE AI — MARKET ANALYSIS ENGINE
   Educational OHLC Analysis
========================================== */

"use strict";

const CandleAnalysis = {

    // --------------------------------------
    // BASIC CANDLE INFORMATION
    // --------------------------------------

    getCandleInfo(candle) {
        const body = Math.abs(candle.close - candle.open);
        const range = candle.high - candle.low;

        const upperWick =
            candle.high - Math.max(candle.open, candle.close);

        const lowerWick =
            Math.min(candle.open, candle.close) - candle.low;

        return {
            body,
            range,
            upperWick,
            lowerWick,
            bullish: candle.close > candle.open,
            bearish: candle.close < candle.open,
            doji: range > 0 && body / range <= 0.10
        };
    },

    // --------------------------------------
    // MARKET STRUCTURE
    // --------------------------------------

    getMarketStructure(candles) {
        if (!Array.isArray(candles) || candles.length < 10) {
            return "Insufficient Data";
        }

        const recent = candles.slice(-10);
        const firstClose = recent[0].close;
        const lastClose = recent[recent.length - 1].close;

        const change = lastClose - firstClose;

        const averageRange =
            recent.reduce(
                (sum, candle) => sum + candle.high - candle.low,
                0
            ) / recent.length;

        if (averageRange === 0) {
            return "Low Activity / Unclear";
        }

        if (change > averageRange * 1.5) {
            return "Rising Structure";
        }

        if (change < -averageRange * 1.5) {
            return "Falling Structure";
        }

        return "Consolidation / Sideways";
    },

    // --------------------------------------
    // SINGLE CANDLE RECOGNITION
    // --------------------------------------

    detectSingleCandle(candle) {
        const info = this.getCandleInfo(candle);

        if (info.range <= 0) return [];

        const bodyRatio = info.body / info.range;
        const upperRatio = info.upperWick / info.range;
        const lowerRatio = info.lowerWick / info.range;

        const matches = [];

        if (info.doji) {
            matches.push("doji");

            if (upperRatio > 0.35 && lowerRatio > 0.35) {
                matches.push("long-legged-doji");
            }

            if (lowerRatio > 0.65 && upperRatio < 0.10) {
                matches.push("dragonfly-doji");
            }

            if (upperRatio > 0.65 && lowerRatio < 0.10) {
                matches.push("gravestone-doji");
            }

            return matches;
        }

        if (
            lowerRatio >= 0.60 &&
            upperRatio <= 0.15 &&
            bodyRatio <= 0.35
        ) {
            matches.push(
                info.bullish ? "hammer" : "hanging-man"
            );
        }

        if (
            upperRatio >= 0.60 &&
            lowerRatio <= 0.15 &&
            bodyRatio <= 0.35
        ) {
            matches.push(
                info.bullish ? "inverted-hammer" : "shooting-star"
            );
        }

        if (bodyRatio >= 0.85) {
            if (info.bullish) {
                matches.push("bullish-marubozu");
            } else if (info.bearish) {
                matches.push("bearish-marubozu");
            }
        }

        if (
            bodyRatio < 0.35 &&
            upperRatio > 0.20 &&
            lowerRatio > 0.20
        ) {
            matches.push("spinning-top");
        }

        return matches;
    },

    // --------------------------------------
    // TWO CANDLE RECOGNITION
    // --------------------------------------

    detectDoubleCandle(previous, current) {
        const matches = [];

        const first = this.getCandleInfo(previous);
        const second = this.getCandleInfo(current);

        if (first.range <= 0 || second.range <= 0) {
            return matches;
        }

        // Bullish Engulfing
        if (
            first.bearish &&
            second.bullish &&
            current.open <= previous.close &&
            current.close >= previous.open
        ) {
            matches.push("bullish-engulfing");
        }

        // Bearish Engulfing
        if (
            first.bullish &&
            second.bearish &&
            current.open >= previous.close &&
            current.close <= previous.open
        ) {
            matches.push("bearish-engulfing");
        }

        // Inside Bar
        if (
            current.high < previous.high &&
            current.low > previous.low
        ) {
            matches.push("inside-bar");
        }

        // Outside Bar
        if (
            current.high > previous.high &&
            current.low < previous.low
        ) {
            matches.push("outside-bar");
        }

        // Bullish Harami
        if (
            first.bearish &&
            second.bullish &&
            current.open > previous.close &&
            current.close < previous.open
        ) {
            matches.push("bullish-harami");
        }

        // Bearish Harami
        if (
            first.bullish &&
            second.bearish &&
            current.open < previous.close &&
            current.close > previous.open
        ) {
            matches.push("bearish-harami");
        }

        // Piercing Line
        const previousMidpoint =
            (previous.open + previous.close) / 2;

        if (
            first.bearish &&
            second.bullish &&
            current.open < previous.low &&
            current.close > previousMidpoint &&
            current.close < previous.open
        ) {
            matches.push("piercing-line");
        }

        // Dark Cloud Cover
        if (
            first.bullish &&
            second.bearish &&
            current.open > previous.high &&
            current.close < previousMidpoint &&
            current.close > previous.open
        ) {
            matches.push("dark-cloud-cover");
        }

        // Tweezer Top
        const priceTolerance =
            Math.max(previous.high, current.high) * 0.001;

        if (
            Math.abs(previous.high - current.high) <= priceTolerance &&
            first.bullish &&
            second.bearish
        ) {
            matches.push("tweezer-top");
        }

        // Tweezer Bottom
        if (
            Math.abs(previous.low - current.low) <= priceTolerance &&
            first.bearish &&
            second.bullish
        ) {
            matches.push("tweezer-bottom");
        }

        return matches;
    },

    // --------------------------------------
    // TREND CONTEXT
    // --------------------------------------

    getTrendContext(candles, indicators) {
        if (!indicators || candles.length < 50) {
            return "Insufficient Data";
        }

        const ema9 = indicators.ema9;
        const ema21 = indicators.ema21;
        const ema50 = indicators.ema50;

        if (!ema9.length || !ema21.length || !ema50.length) {
            return "Insufficient Data";
        }

        const latest9 = ema9[ema9.length - 1];
        const latest21 = ema21[ema21.length - 1];
        const latest50 = ema50[ema50.length - 1];

        if (latest9 > latest21 && latest21 > latest50) {
            return "Bullish EMA Alignment";
        }

        if (latest9 < latest21 && latest21 < latest50) {
            return "Bearish EMA Alignment";
        }

        return "Mixed EMA Alignment";
    },

    // --------------------------------------
    // MAIN ANALYSIS
    // --------------------------------------

    analyze(candles) {
        if (!TechnicalIndicators.validateCandles(candles)) {
            return {
                status: "RISK",
                message: "Invalid or missing OHLC data.",
                patterns: [],
                indicators: null
            };
        }

        if (candles.length < 50) {
            return {
                status: "RISK",
                message: "At least 50 candles are required for this analysis.",
                patterns: [],
                indicators: null
            };
        }

        const latest = candles[candles.length - 1];
        const previous = candles[candles.length - 2];

        const indicators =
            TechnicalIndicators.calculateAll(candles);

        if (!indicators.valid) {
            return {
                status: "RISK",
                message: indicators.error,
                patterns: [],
                indicators: null
            };
        }

        const singlePatterns =
            this.detectSingleCandle(latest);

        const doublePatterns =
            this.detectDoubleCandle(previous, latest);

        const detectedIds = [
            ...new Set([
                ...singlePatterns,
                ...doublePatterns
            ])
        ];

        const patterns = detectedIds.map(id => {
            const pattern = PatternDatabase.getById(id);

            return pattern ? {
                id: pattern.id,
                name: pattern.name,
                classification: pattern.classification,
                description: pattern.description
            } : null;
        }).filter(Boolean);

        const marketStructure =
            this.getMarketStructure(candles);

        const trendContext =
            this.getTrendContext(candles, indicators);

        const latestRSI =
            indicators.rsi14[indicators.rsi14.length - 1];

        let classification = "Neutral";

        const hasBullishPattern = patterns.some(p =>
            p.classification.includes("Bullish")
        );

        const hasBearishPattern = patterns.some(p =>
            p.classification.includes("Bearish")
        );

        if (
            hasBullishPattern &&
            !hasBearishPattern &&
            trendContext === "Bullish EMA Alignment"
        ) {
            classification = "Bullish Pattern Context";
        } else if (
            hasBearishPattern &&
            !hasBullishPattern &&
            trendContext === "Bearish EMA Alignment"
        ) {
            classification = "Bearish Pattern Context";
        }

        const warnings = [];

        if (latestRSI >= 70) {
            warnings.push("RSI is in a high range.");
        } else if (latestRSI <= 30) {
            warnings.push("RSI is in a low range.");
        }

        if (classification === "Neutral") {
            warnings.push(
                "No clear agreement between pattern and trend context."
            );
        }

        return {
            status: "ANALYZED",
            classification,
            marketStructure,
            trendContext,
            patterns,
            indicators: {
                latestRSI,
                ema9: indicators.ema9.at(-1),
                ema21: indicators.ema21.at(-1),
                ema50: indicators.ema50.at(-1),
                atr14: indicators.atr14.at(-1)
            },
            warnings,
            educationalNotice:
                "Educational market analysis only. Not a prediction or trading instruction."
        };
    }
};
