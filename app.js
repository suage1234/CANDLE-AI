
/* ==========================================
   CANDLE AI — APPLICATION CONTROLLER
   CSV Import | Orb | Settings | Analysis
========================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // --------------------------------------
    // ELEMENTS
    // --------------------------------------

    const orb = document.getElementById("am-orb");
    const orbResult = document.getElementById("orb-result");
    const progressCircle = document.getElementById("progress-circle");

    const scanStatus = document.getElementById("scan-status");
    const scanProgress = document.getElementById("scan-progress");

    const timeframeDisplay = document.getElementById("timeframe");
    const marketStructure = document.getElementById("market-structure");
    const detectedPattern = document.getElementById("detected-pattern");
    const patternClassification = document.getElementById("pattern-classification");
    const dataStatus = document.getElementById("data-status");

    const settingsPanel = document.getElementById("settings-panel");
    const timeframeSelect = document.getElementById("timeframe-select");
    const resetPositionButton = document.getElementById("reset-position");
    const closeSettingsButton = document.getElementById("close-settings");

    if (!orb || !scanStatus) {
        console.error("CANDLE AI: Required HTML elements are missing.");
        return;
    }

    // --------------------------------------
    // APPLICATION STATE
    // --------------------------------------

    let candles = [];
    let currentAnalysis = null;
    let isScanning = false;
    let selectedTimeframe = "1m";

    // --------------------------------------
    // CREATE CSV UPLOAD INTERFACE
    // --------------------------------------

    const uploadSection = document.createElement("section");

    uploadSection.className = "scan-information";

    uploadSection.innerHTML = `
        <h2>MARKET DATA</h2>
        <p style="color:#78919c;font-size:12px;line-height:1.6;">
            Import a CSV file containing real OHLC candle data.
        </p>

        <input
            id="candle-csv"
            type="file"
            accept=".csv,text/csv"
            style="
                width:100%;
                margin-top:15px;
                padding:12px;
                color:#dffcff;
                background:#07151d;
                border:1px solid rgba(0,245,212,.2);
                border-radius:9px;
                font-size:12px;
            "
        >

        <p id="csv-status"
           style="margin-top:12px;color:#78919c;font-size:12px;">
            No CSV file selected.
        </p>

        <p style="margin-top:8px;color:#78919c;font-size:11px;">
            Required columns: open, high, low, close.
            Timestamp and volume are optional.
        </p>
    `;

    const mainContainer = document.querySelector(".main-container");

    if (mainContainer) {
        mainContainer.insertBefore(
            uploadSection,
            mainContainer.querySelector(".analysis-panel")
        );
    }

    const csvInput = document.getElementById("candle-csv");
    const csvStatus = document.getElementById("csv-status");

    // --------------------------------------
    // CSV PARSER
    // --------------------------------------

    function parseCSVRows(text) {
        const rows = [];
        let row = [];
        let cell = "";
        let insideQuotes = false;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const next = text[i + 1];

            if (char === '"' && insideQuotes && next === '"') {
                cell += '"';
                i++;
            } else if (char === '"') {
                insideQuotes = !insideQuotes;
            } else if (char === "," && !insideQuotes) {
                row.push(cell.trim());
                cell = "";
            } else if (
                (char === "\n" || char === "\r") &&
                !insideQuotes
            ) {
                if (char === "\r" && next === "\n") i++;

                row.push(cell.trim());

                if (row.some(value => value !== "")) {
                    rows.push(row);
                }

                row = [];
                cell = "";
            } else {
                cell += char;
            }
        }

        row.push(cell.trim());

        if (row.some(value => value !== "")) {
            rows.push(row);
        }

        return rows;
    }

    function normalizeHeader(header) {
        return String(header)
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
    }

    function parseCandleCSV(text) {
        const rows = parseCSVRows(text);

        if (rows.length < 2) {
            throw new Error("CSV file has no candle rows.");
        }

        const headers = rows[0].map(normalizeHeader);

        const findColumn = names =>
            headers.findIndex(header => names.includes(header));

        const openIndex = findColumn(["open", "o"]);
        const highIndex = findColumn(["high", "h"]);
        const lowIndex = findColumn(["low", "l"]);
        const closeIndex = findColumn(["close", "c"]);
        const volumeIndex = findColumn(["volume", "vol", "v"]);
        const timeIndex = findColumn([
            "timestamp",
            "time",
            "date",
            "datetime"
        ]);

        if (
            openIndex === -1 ||
            highIndex === -1 ||
            lowIndex === -1 ||
            closeIndex === -1
        ) {
            throw new Error(
                "Required CSV columns: open, high, low, close."
            );
        }

        const result = [];

        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];

            const candle = {
                open: Number(row[openIndex]),
                high: Number(row[highIndex]),
                low: Number(row[lowIndex]),
                close: Number(row[closeIndex])
            };

            if (volumeIndex !== -1) {
                candle.volume = Number(row[volumeIndex]);
            }

            if (timeIndex !== -1) {
                candle.timestamp = row[timeIndex];
            }

            result.push(candle);
        }

        if (!TechnicalIndicators.validateCandles(result)) {
            throw new Error(
                "Invalid candle values. Please check your OHLC data."
            );
        }

        return result;
    }

    // --------------------------------------
    // CSV FILE IMPORT
    // --------------------------------------

    if (csvInput) {
        csvInput.addEventListener("change", async event => {

            const file = event.target.files[0];

            if (!file) return;

            if (!file.name.toLowerCase().endsWith(".csv")) {
                csvStatus.textContent = "Please select a CSV file.";
                return;
            }

            try {
                csvStatus.textContent = "Reading CSV file...";

                const text = await file.text();
                const importedCandles = parseCandleCSV(text);

                candles = importedCandles;
                currentAnalysis = null;

                dataStatus.textContent =
                    `${candles.length} candles loaded`;

                csvStatus.textContent =
                    `Successfully imported ${candles.length} candles.`;

                scanStatus.textContent =
                    "Market data loaded. Tap the orb to analyze.";

                resetProgress();

                resetResult();

            } catch (error) {

                candles = [];
                currentAnalysis = null;

                dataStatus.textContent = "Invalid Data";

                csvStatus.textContent =
                    error.message || "Unable to read CSV.";

                scanStatus.textContent =
                    "CSV import failed. Check your file.";
            }
        });
    }

    // --------------------------------------
    // PROGRESS MANAGEMENT
    // --------------------------------------

    function setProgress(value) {
        const safeValue = Math.max(0, Math.min(100, value));

        scanProgress.style.width = `${safeValue}%`;

        if (progressCircle) {
            const circumference = 452.4;

            progressCircle.style.strokeDasharray = circumference;
            progressCircle.style.strokeDashoffset =
                circumference - (circumference * safeValue / 100);
        }
    }

    function resetProgress() {
        setProgress(0);
    }

    // --------------------------------------
    // RESULT DISPLAY
    // --------------------------------------

    function resetResult() {
        orb.classList.remove(
            "scanning",
            "up",
            "down",
            "risk",
            "error"
        );

        orb.classList.add("normal");

        if (orbResult) {
            orbResult.textContent = "AM";
        }

        marketStructure.textContent = "Unavailable";
        detectedPattern.textContent = "None";
        patternClassification.textContent = "Neutral";
    }

    function displayAnalysis(result) {

        currentAnalysis = result;

        if (result.status !== "ANALYZED") {

            orb.classList.add("risk");

            if (orbResult) {
                orbResult.textContent = "RISK";
            }

            scanStatus.textContent = result.message;
            patternClassification.textContent = "Insufficient Data";

            return;
        }

        marketStructure.textContent =
            result.marketStructure;

        const patternNames = result.patterns.map(
            pattern => pattern.name
        );

        detectedPattern.textContent =
            patternNames.length
                ? patternNames.join(", ")
                : "No clear pattern";

        patternClassification.textContent =
            result.classification;

        if (result.classification === "Bullish Pattern Context") {

            orb.classList.add("up");

            if (orbResult) {
                orbResult.textContent = "BULL";
            }

        } else if (
            result.classification === "Bearish Pattern Context"
        ) {

            orb.classList.add("down");

            if (orbResult) {
                orbResult.textContent = "BEAR";
            }

        } else {

            orb.classList.add("risk");

            if (orbResult) {
                orbResult.textContent = "NEUTRAL";
            }
        }

        const warnings = result.warnings || [];

        scanStatus.textContent =
            warnings.length
                ? warnings.join(" ")
                : "Educational analysis completed.";
    }

    // --------------------------------------
    // ANALYSIS PROCESS
    // --------------------------------------

    function runAnalysis() {

        if (isScanning) return;

        if (!candles.length) {

            scanStatus.textContent =
                "Please import a valid OHLC CSV file first.";

            orb.classList.add("risk");

            if (orbResult) {
                orbResult.textContent = "NO DATA";
            }

            return;
        }

        isScanning = true;

        resetResult();

        orb.classList.remove("normal", "up", "down", "risk");
        orb.classList.add("scanning");

        if (orbResult) {
            orbResult.textContent = "SCAN";
        }

        try {

            // Stage 1: Validate imported data
            scanStatus.textContent = "Validating OHLC data...";
            setProgress(20);

            if (!TechnicalIndicators.validateCandles(candles)) {
                throw new Error("Invalid OHLC data.");
            }

            // Stage 2: Check pattern database
            scanStatus.textContent = "Checking pattern database...";
            setProgress(40);

            if (
                typeof PatternDatabase === "undefined" ||
                typeof CandleAnalysis === "undefined"
            ) {
                throw new Error("Analysis modules are unavailable.");
            }

            // Stage 3: Calculate indicators
            scanStatus.textContent = "Calculating technical indicators...";
            setProgress(65);

            const indicatorResult =
                TechnicalIndicators.calculateAll(candles);

            if (!indicatorResult.valid) {
                throw new Error(indicatorResult.error);
            }

            // Stage 4: Analyze candle structure
            scanStatus.textContent = "Analyzing candle structure...";
            setProgress(85);

            const result = CandleAnalysis.analyze(candles);

            // Stage 5: Display completed analysis
            setProgress(100);

            displayAnalysis(result);

        } catch (error) {

            orb.classList.remove("scanning");
            orb.classList.add("error");

            if (orbResult) {
                orbResult.textContent = "ERROR";
            }

            scanStatus.textContent =
                error.message || "Analysis could not be completed.";

        } finally {

            orb.classList.remove("scanning");
            isScanning = false;
        }
    }

    // --------------------------------------
    // ORB TAP
    // --------------------------------------

    orb.addEventListener("click", () => {

        if (orb.dataset.preventClick === "true") {
            orb.dataset.preventClick = "false";
            return;
        }

        runAnalysis();
    });

    // --------------------------------------
    // TIMEFRAME SETTINGS
    // --------------------------------------

    function updateTimeframe(value) {

        selectedTimeframe = value;

        if (timeframeDisplay) {
            timeframeDisplay.textContent =
                value === "10s" ? "10 Seconds" : "1 Minute";
        }

        scanStatus.textContent =
            "Selected timeframe: " +
            (value === "10s" ? "10 Seconds" : "1 Minute") +
            ". Imported CSV data is not automatically converted.";
    }

    if (timeframeSelect) {

        timeframeSelect.addEventListener("change", event => {
            updateTimeframe(event.target.value);
        });
    }

    // --------------------------------------
    // SETTINGS OPEN / CLOSE
    // --------------------------------------

    function openSettings() {
        if (settingsPanel) {
            settingsPanel.hidden = false;
        }
    }

    function closeSettings() {
        if (settingsPanel) {
            settingsPanel.hidden = true;
        }
    }

    if (closeSettingsButton) {
        closeSettingsButton.addEventListener(
            "click",
            closeSettings
        );
    }

    // --------------------------------------
    // DRAG ORB + 5 SECOND LONG PRESS
    // --------------------------------------

    let pointerStartX = 0;
    let pointerStartY = 0;

    let dragX = 0;
    let dragY = 0;

    let startDragX = 0;
    let startDragY = 0;

    let isDragging = false;
    let longPressTimer = null;

    const LONG_PRESS_TIME = 5000;
    const DRAG_THRESHOLD = 8;

    orb.addEventListener("pointerdown", event => {

        pointerStartX = event.clientX;
        pointerStartY = event.clientY;

        startDragX = dragX;
        startDragY = dragY;

        isDragging = false;

        clearTimeout(longPressTimer);

        longPressTimer = setTimeout(() => {

            if (!isDragging) {
                orb.dataset.preventClick = "true";
                openSettings();
            }

        }, LONG_PRESS_TIME);

    });

    orb.addEventListener("pointermove", event => {

        const moveX = event.clientX - pointerStartX;
        const moveY = event.clientY - pointerStartY;

        const distance = Math.sqrt(
            moveX * moveX + moveY * moveY
        );

        if (distance > DRAG_THRESHOLD) {

            clearTimeout(longPressTimer);
            isDragging = true;

            dragX = startDragX + moveX;
            dragY = startDragY + moveY;

            orb.style.transform =
                `translate(${dragX}px, ${dragY}px)`;

            orb.dataset.preventClick = "true";
        }
    });

    function finishPointerAction() {
        clearTimeout(longPressTimer);

        if (isDragging) {
            orb.dataset.preventClick = "true";
        }

        isDragging = false;
    }

    orb.addEventListener("pointerup", finishPointerAction);
    orb.addEventListener("pointercancel", finishPointerAction);
    orb.addEventListener("lostpointercapture", finishPointerAction);

    // --------------------------------------
    // RESET ORB POSITION
    // --------------------------------------

    if (resetPositionButton) {

        resetPositionButton.addEventListener("click", () => {

            dragX = 0;
            dragY = 0;

            orb.style.transform = "translate(0px, 0px)";

            closeSettings();

            scanStatus.textContent =
                "Orb position has been reset.";
        });
    }

    // --------------------------------------
    // INITIAL DISPLAY
    // --------------------------------------

    updateTimeframe(selectedTimeframe);

    resetProgress();

    resetResult();

    dataStatus.textContent = "No Data";

    scanStatus.textContent =
        "Waiting for a valid OHLC CSV file...";

    console.log("CANDLE AI application initialized.");

});
