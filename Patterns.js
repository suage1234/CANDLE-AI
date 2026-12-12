
/* ==========================================
   CANDLE AI — PATTERN DATABASE
   Educational candlestick reference
========================================== */

"use strict";

const CANDLE_PATTERNS = [

    // ======================================
    // SINGLE CANDLE PATTERNS
    // ======================================

    {
        id: "doji",
        name: "Doji",
        category: "Single Candle",
        candles: 1,
        classification: "Neutral",
        description: "Open and close prices are very close, showing market indecision.",
        reliability: "Context dependent",
        rules: {
            bodyToRangeMax: 0.10,
            wickRequired: false
        }
    },

    {
        id: "dragonfly-doji",
        name: "Dragonfly Doji",
        category: "Single Candle",
        candles: 1,
        classification: "Potential Bullish Reversal",
        description: "A small body near the high with a long lower shadow.",
        reliability: "Context dependent",
        rules: {
            bodyToRangeMax: 0.10,
            lowerWickToBodyMin: 2
        }
    },

    {
        id: "gravestone-doji",
        name: "Gravestone Doji",
        category: "Single Candle",
        candles: 1,
        classification: "Potential Bearish Reversal",
        description: "A small body near the low with a long upper shadow.",
        reliability: "Context dependent",
        rules: {
            bodyToRangeMax: 0.10,
            upperWickToBodyMin: 2
        }
    },

    {
        id: "long-legged-doji",
        name: "Long-Legged Doji",
        category: "Single Candle",
        candles: 1,
        classification: "Neutral",
        description: "A Doji with relatively long upper and lower shadows.",
        reliability: "Context dependent"
    },

    {
        id: "hammer",
        name: "Hammer",
        category: "Single Candle",
        candles: 1,
        classification: "Potential Bullish Reversal",
        description: "A small real body with a long lower shadow, often studied after a decline.",
        reliability: "Requires confirmation",
        rules: {
            lowerWickToBodyMin: 2,
            upperWickToBodyMax: 0.5,
            bodyPosition: "upper"
        }
    },

    {
        id: "hanging-man",
        name: "Hanging Man",
        category: "Single Candle",
        candles: 1,
        classification: "Potential Bearish Reversal",
        description: "A hammer-like candle appearing after an advance.",
        reliability: "Requires confirmation",
        rules: {
            lowerWickToBodyMin: 2,
            upperWickToBodyMax: 0.5,
            bodyPosition: "upper"
        }
    },

    {
        id: "inverted-hammer",
        name: "Inverted Hammer",
        category: "Single Candle",
        candles: 1,
        classification: "Potential Bullish Reversal",
        description: "A small body with a long upper shadow after a decline.",
        reliability: "Requires confirmation",
        rules: {
            upperWickToBodyMin: 2,
            lowerWickToBodyMax: 0.5
        }
    },

    {
        id: "shooting-star",
        name: "Shooting Star",
        category: "Single Candle",
        candles: 1,
        classification: "Potential Bearish Reversal",
        description: "A small body with a long upper shadow after an advance.",
        reliability: "Requires confirmation",
        rules: {
            upperWickToBodyMin: 2,
            lowerWickToBodyMax: 0.5
        }
    },

    {
        id: "bullish-marubozu",
        name: "Bullish Marubozu",
        category: "Single Candle",
        candles: 1,
        classification: "Bullish Momentum",
        description: "A strong bullish candle with very small shadows."
    },

    {
        id: "bearish-marubozu",
        name: "Bearish Marubozu",
        category: "Single Candle",
        candles: 1,
        classification: "Bearish Momentum",
        description: "A strong bearish candle with very small shadows."
    },

    {
        id: "spinning-top",
        name: "Spinning Top",
        category: "Single Candle",
        candles: 1,
        classification: "Neutral",
        description: "A small body with upper and lower shadows, indicating indecision."
    },

    {
        id: "high-wave",
        name: "High Wave",
        category: "Single Candle",
        candles: 1,
        classification: "Neutral",
        description: "A small body with unusually long upper and lower shadows."
    },

    // ======================================
    // DOUBLE CANDLE PATTERNS
    // ======================================

    {
        id: "bullish-engulfing",
        name: "Bullish Engulfing",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bullish Reversal",
        description: "A bullish real body engulfs the previous bearish real body.",
        reliability: "Requires trend context",
        rules: {
            first: "bearish",
            second: "bullish",
            engulfing: true
        }
    },

    {
        id: "bearish-engulfing",
        name: "Bearish Engulfing",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bearish Reversal",
        description: "A bearish real body engulfs the previous bullish real body.",
        reliability: "Requires trend context",
        rules: {
            first: "bullish",
            second: "bearish",
            engulfing: true
        }
    },

    {
        id: "bullish-harami",
        name: "Bullish Harami",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bullish Reversal",
        description: "A small bullish real body forms inside the previous bearish real body."
    },

    {
        id: "bearish-harami",
        name: "Bearish Harami",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bearish Reversal",
        description: "A small bearish real body forms inside the previous bullish real body."
    },

    {
        id: "piercing-line",
        name: "Piercing Line",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bullish Reversal",
        description: "A bullish candle closes above the midpoint of the previous bearish body."
    },

    {
        id: "dark-cloud-cover",
        name: "Dark Cloud Cover",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bearish Reversal",
        description: "A bearish candle closes below the midpoint of the previous bullish body."
    },

    {
        id: "tweezer-bottom",
        name: "Tweezer Bottom",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bullish Reversal",
        description: "Two candles form lows at approximately the same price."
    },

    {
        id: "tweezer-top",
        name: "Tweezer Top",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bearish Reversal",
        description: "Two candles form highs at approximately the same price."
    },

    {
        id: "bullish-kicking",
        name: "Bullish Kicking",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bullish Reversal",
        description: "A bearish Marubozu is followed by a bullish Marubozu with a gap."
    },

    {
        id: "bearish-kicking",
        name: "Bearish Kicking",
        category: "Double Candle",
        candles: 2,
        classification: "Potential Bearish Reversal",
        description: "A bullish Marubozu is followed by a bearish Marubozu with a gap."
    },

    {
        id: "inside-bar",
        name: "Inside Bar",
        category: "Double Candle",
        candles: 2,
        classification: "Neutral",
        description: "The second candle's high and low remain within the first candle's range."
    },

    {
        id: "outside-bar",
        name: "Outside Bar",
        category: "Double Candle",
        candles: 2,
        classification: "Neutral",
        description: "The second candle's range exceeds both the high and low of the first."
    },

    // ======================================
    // TRIPLE CANDLE PATTERNS
    // ======================================

    {
        id: "morning-star",
        name: "Morning Star",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bullish Reversal",
        description: "A bearish candle, a small middle candle, and a strong bullish candle."
    },

    {
        id: "evening-star",
        name: "Evening Star",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bearish Reversal",
        description: "A bullish candle, a small middle candle, and a strong bearish candle."
    },

    {
        id: "morning-doji-star",
        name: "Morning Doji Star",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bullish Reversal",
        description: "A Morning Star variation with a Doji as its middle candle."
    },

    {
        id: "evening-doji-star",
        name: "Evening Doji Star",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bearish Reversal",
        description: "An Evening Star variation with a Doji as its middle candle."
    },

    {
        id: "three-white-soldiers",
        name: "Three White Soldiers",
        category: "Triple Candle",
        candles: 3,
        classification: "Bullish Momentum",
        description: "Three consecutive strong bullish candles with progressively higher closes."
    },

    {
        id: "three-black-crows",
        name: "Three Black Crows",
        category: "Triple Candle",
        candles: 3,
        classification: "Bearish Momentum",
        description: "Three consecutive strong bearish candles with progressively lower closes."
    },

    {
        id: "three-inside-up",
        name: "Three Inside Up",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bullish Reversal",
        description: "A Bullish Harami followed by a bullish confirmation candle."
    },

    {
        id: "three-inside-down",
        name: "Three Inside Down",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bearish Reversal",
        description: "A Bearish Harami followed by a bearish confirmation candle."
    },

    {
        id: "three-outside-up",
        name: "Three Outside Up",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bullish Reversal",
        description: "A Bullish Engulfing followed by a bullish confirmation candle."
    },

    {
        id: "three-outside-down",
        name: "Three Outside Down",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bearish Reversal",
        description: "A Bearish Engulfing followed by a bearish confirmation candle."
    },

    {
        id: "bullish-abandoned-baby",
        name: "Bullish Abandoned Baby",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bullish Reversal",
        description: "A bearish candle, isolated Doji, and bullish candle with gaps."
    },

    {
        id: "bearish-abandoned-baby",
        name: "Bearish Abandoned Baby",
        category: "Triple Candle",
        candles: 3,
        classification: "Potential Bearish Reversal",
        description: "A bullish candle, isolated Doji, and bearish candle with gaps."
    },

    {
        id: "rising-three-methods",
        name: "Rising Three Methods",
        category: "Triple Candle",
        candles: 5,
        classification: "Bullish Continuation",
        description: "A strong bullish candle, a short consolidation, and bullish continuation."
    },

    {
        id: "falling-three-methods",
        name: "Falling Three Methods",
        category: "Triple Candle",
        candles: 5,
        classification: "Bearish Continuation",
        description: "A strong bearish candle, a short consolidation, and bearish continuation."
    },

    // ======================================
    // MULTI-CANDLE / SPECIAL PATTERNS
    // ======================================

    {
        id: "mat-hold",
        name: "Mat Hold",
        category: "Multi Candle",
        candles: 5,
        classification: "Bullish Continuation",
        description: "A strong upward candle followed by a controlled pause and continuation."
    },

    {
        id: "upside-gap-two-crows",
        name: "Upside Gap Two Crows",
        category: "Multi Candle",
        candles: 3,
        classification: "Potential Bearish Reversal",
        description: "A gap-up formation followed by two bearish candles."
    },

    {
        id: "downside-gap-three-methods",
        name: "Downside Gap Three Methods",
        category: "Multi Candle",
        candles: 3,
        classification: "Bearish Continuation",
        description: "A downside gap followed by a partial recovery candle."
    },

    {
        id: "unique-three-river",
        name: "Unique Three River",
        category: "Multi Candle",
        candles: 3,
        classification: "Potential Bullish Reversal",
        description: "A specific three-candle formation associated with a possible reversal."
    },

    {
        id: "concealing-baby-swallow",
        name: "Concealing Baby Swallow",
        category: "Multi Candle",
        candles: 4,
        classification: "Potential Bullish Reversal",
        description: "A four-candle bearish formation studied for possible reversal."
    },

    {
        id: "three-line-strike",
        name: "Three Line Strike",
        category: "Multi Candle",
        candles: 4,
        classification: "Context Dependent",
        description: "Three candles in one direction followed by a large opposite candle."
    },

    {
        id: "breakaway-bullish",
        name: "Bullish Breakaway",
        category: "Multi Candle",
        candles: 5,
        classification: "Potential Bullish Reversal",
        description: "A five-candle formation that may indicate a change in bearish momentum."
    },

    {
        id: "breakaway-bearish",
        name: "Bearish Breakaway",
        category: "Multi Candle",
        candles: 5,
        classification: "Potential Bearish Reversal",
        description: "A five-candle formation that may indicate a change in bullish momentum."
    }

];

/* ==========================================
   DATABASE HELPERS
========================================== */

const PatternDatabase = {

    getAll() {
        return CANDLE_PATTERNS;
    },

    getById(id) {
        return CANDLE_PATTERNS.find(pattern => pattern.id === id) || null;
    },

    getByCategory(category) {
        return CANDLE_PATTERNS.filter(
            pattern => pattern.category === category
        );
    },

    getByClassification(classification) {
        return CANDLE_PATTERNS.filter(
            pattern => pattern.classification === classification
        );
    },

    search(query) {
        const keyword = String(query || "").toLowerCase().trim();

        if (!keyword) return [];

        return CANDLE_PATTERNS.filter(pattern =>
            pattern.name.toLowerCase().includes(keyword) ||
            pattern.description.toLowerCase().includes(keyword)
        );
    },

    count() {
        return CANDLE_PATTERNS.length;
    }

};

/* ==========================================
   DATA VALIDATION
========================================== */

function validatePatternDatabase() {
    const ids = CANDLE_PATTERNS.map(pattern => pattern.id);

    const uniqueIds = new Set(ids);

    return {
        valid: ids.length === uniqueIds.size,
        totalPatterns: CANDLE_PATTERNS.length,
        duplicateIds: ids.filter(
            (id, index) => ids.indexOf(id) !== index
        )
    };
}
