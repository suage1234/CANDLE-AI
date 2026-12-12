
/* ==========================================
   CANDLE AI — TECHNICAL INDICATORS
   EMA | RSI | MACD | ATR | Bollinger Bands
========================================== */

"use strict";

const TechnicalIndicators = {

    // Validate OHLC candle data
    validateCandles(candles) {
        if (!Array.isArray(candles) || candles.length === 0) {
            return false;
        }

        return candles.every(c => {
            if (!c) return false;

            const values = [
                c.open,
                c.high,
                c.low,
                c.close
            ];

            if (!values.every(Number.isFinite)) return false;

            return (
                c.high >= c.low &&
                c.high >= Math.max(c.open, c.close) &&
                c.low <= Math.min(c.open, c.close) &&
                c.low >= 0
            );
        });
    },

    // Exponential Moving Average
    ema(values, period) {
        if (!Array.isArray(values) || period < 1 ||
            values.length < period) {
            return [];
        }

        const multiplier = 2 / (period + 1);
        const result = [];

        let previous = values
            .slice(0, period)
            .reduce((sum, value) => sum + value, 0) / period;

        result.push(previous);

        for (let i = period; i < values.length; i++) {
            previous =
                (values[i] - previous) * multiplier + previous;

            result.push(previous);
        }

        return result;
    },

    // Relative Strength Index
    rsi(values, period = 14) {
        if (!Array.isArray(values) ||
            values.length <= period) {
            return [];
        }

        let gains = 0;
        let losses = 0;

        for (let i = 1; i <= period; i++) {
            const change = values[i] - values[i - 1];

            if (change > 0) gains += change;
            else losses += Math.abs(change);
        }

        let averageGain = gains / period;
        let averageLoss = losses / period;

        const result = [];

        const calculateRSI = () => {
            if (averageLoss === 0) return 100;

            const relativeStrength =
                averageGain / averageLoss;

            return 100 - (100 / (1 + relativeStrength));
        };

        result.push(calculateRSI());

        for (let i = period + 1; i < values.length; i++) {
            const change = values[i] - values[i - 1];

            const gain = Math.max(change, 0);
            const loss = Math.max(-change, 0);

            averageGain =
                ((averageGain * (period - 1)) + gain) / period;

            averageLoss =
                ((averageLoss * (period - 1)) + loss) / period;

            result.push(calculateRSI());
        }

        return result;
    },

    // Moving Average Convergence Divergence
    macd(values, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
        if (!Array.isArray(values) ||
            values.length < slowPeriod + signalPeriod) {
            return null;
        }

        const fastEMA = this.ema(values, fastPeriod);
        const slowEMA = this.ema(values, slowPeriod);

        const offset = slowPeriod - fastPeriod;

        const macdLine = [];

        for (let i = 0; i < slowEMA.length; i++) {
            macdLine.push(
                fastEMA[i + offset] - slowEMA[i]
            );
        }

        const signalLine = this.ema(
            macdLine,
            signalPeriod
        );

        const histogram = [];

        const signalOffset =
            macdLine.length - signalLine.length;

        for (let i = 0; i < signalLine.length; i++) {
            const macdValue = macdLine[i + signalOffset];

            histogram.push(
                macdValue - signalLine[i]
            );
        }

        return {
            macd: macdLine,
            signal: signalLine,
            histogram
        };
    },

    // Average True Range
    atr(candles, period = 14) {
        if (!this.validateCandles(candles) ||
            candles.length <= period) {
            return [];
        }

        const trueRanges = [];

        for (let i = 1; i < candles.length; i++) {
            const current = candles[i];
            const previous = candles[i - 1];

            const range1 = current.high - current.low;

            const range2 = Math.abs(
                current.high - previous.close
            );

            const range3 = Math.abs(
                current.low - previous.close
            );

            trueRanges.push(
                Math.max(range1, range2, range3)
            );
        }

        return this.ema(trueRanges, period);
    },

    // Bollinger Bands
    bollingerBands(values, period = 20, multiplier = 2) {
        if (!Array.isArray(values) ||
            values.length < period) {
            return null;
        }

        const middle = [];
        const upper = [];
        const lower = [];

        for (let i = period - 1; i < values.length; i++) {
            const window = values.slice(
                i - period + 1,
                i + 1
            );

            const average =
                window.reduce((sum, value) => sum + value, 0)
                / period;

            const variance =
                window.reduce(
                    (sum, value) =>
                        sum + Math.pow(value - average, 2),
                    0
                ) / period;

            const standardDeviation = Math.sqrt(variance);

            middle.push(average);

            upper.push(
                average + multiplier * standardDeviation
            );

            lower.push(
                average - multiplier * standardDeviation
            );
        }

        return {
            middle,
            upper,
            lower
        };
    },

    // Calculate all indicators together
    calculateAll(candles) {
        if (!this.validateCandles(candles)) {
            return {
                valid: false,
                error: "Invalid or missing OHLC candle data."
            };
        }

        const closes = candles.map(c => c.close);

        return {
            valid: true,

            ema9: this.ema(closes, 9),
            ema21: this.ema(closes, 21),
            ema50: this.ema(closes, 50),

            rsi14: this.rsi(closes, 14),

            macd: this.macd(closes),

            atr14: this.atr(candles, 14),

            bollingerBands: this.bollingerBands(
                closes,
                20,
                2
            )
        };
    }
};
