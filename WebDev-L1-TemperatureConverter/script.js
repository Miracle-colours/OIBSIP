/**
 * Temperature Converter — Vanilla JS
 * Supports Celsius (°C), Fahrenheit (°F), and Kelvin (K)
 * with real-time validation and absolute zero edge-case handling.
 */

(() => {
  "use strict";

  const UNITS = {
    C: {
      code: "C",
      name: "Celsius",
      symbol: "°C",
      absZero: -273.15,
      absZeroLabel: "−273.15 °C",
    },
    F: {
      code: "F",
      name: "Fahrenheit",
      symbol: "°F",
      absZero: -459.67,
      absZeroLabel: "−459.67 °F",
    },
    K: {
      code: "K",
      name: "Kelvin",
      symbol: "K",
      absZero: 0,
      absZeroLabel: "0 K",
    },
  };

  // Strict pattern for valid decimal / scientific numbers (after normalizing unicode minus)
  const STRICT_NUMBER_REGEX = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
  // Partial prefixes allowed silently while the user is actively typing
  const INCOMPLETE_TYPING_REGEX =
    /^[+-]?\.?$|^[+-]?(?:\d+\.?\d*|\.\d+)e[+-]?$/i;

  // DOM Elements
  const card = document.querySelector(".converter-card");
  const form = document.getElementById("converter-form");
  const tempInput = document.getElementById("temp-input");
  const inputWrapper = document.getElementById("input-wrapper");
  const inputUnitBadge = document.getElementById("input-unit-badge");
  const absZeroHint = document.getElementById("absolute-zero-hint");
  const errorBox = document.getElementById("input-error");
  const errorText = document.getElementById("input-error-text");
  const fromUnitRadios = document.querySelectorAll('input[name="from-unit"]');
  const toUnitSelect = document.getElementById("to-unit");
  const autoConvertToggle = document.getElementById("auto-convert");
  const clearBtn = document.getElementById("clear-btn");
  const presetChips = document.querySelectorAll(".preset-chip");

  const resultsEmpty = document.getElementById("results-empty");
  const resultsContent = document.getElementById("results-content");
  const resultsSummary = document.getElementById("results-summary");
  const thermalBadge = document.getElementById("thermal-badge");
  const resultsGrid = document.getElementById("results-grid");

  // Track last successfully converted state so changing output filter updates smoothly
  let hasActiveResult = false;

  /**
   * Returns currently selected input unit code ('C' | 'F' | 'K').
   */
  function getFromUnit() {
    const checked = document.querySelector('input[name="from-unit"]:checked');
    return checked ? checked.value : "C";
  }

  /**
   * Normalizes whitespace and unicode minus/en-dash characters.
   */
  function normalizeRawInput(raw) {
    return raw.trim().replace(/[\u2212\u2013]/g, "-");
  }

  /**
   * Validates the temperature input string against the selected unit.
   * @param {string} rawValue
   * @param {string} unitCode
   * @param {{ isLive?: boolean }} options
   * @returns {{ status: 'valid' | 'empty' | 'incomplete' | 'invalid', value?: number, message?: string }}
   */
  function validateTemperature(rawValue, unitCode, { isLive = false } = {}) {
    const cleaned = normalizeRawInput(rawValue);

    if (cleaned === "") {
      if (isLive) {
        return { status: "empty" };
      }
      return {
        status: "invalid",
        message: "Please enter a temperature value to convert.",
      };
    }

    if (isLive && INCOMPLETE_TYPING_REGEX.test(cleaned)) {
      return { status: "incomplete" };
    }

    if (!STRICT_NUMBER_REGEX.test(cleaned)) {
      return {
        status: "invalid",
        message:
          "Invalid number. Please enter a numeric value (e.g., 25, -40, or 98.6).",
      };
    }

    const numericValue = Number(cleaned);
    if (!Number.isFinite(numericValue)) {
      return {
        status: "invalid",
        message: "Value is out of range. Please enter a finite number.",
      };
    }

    const unit = UNITS[unitCode];
    if (numericValue < unit.absZero) {
      if (unitCode === "K") {
        return {
          status: "invalid",
          message:
            "Below absolute zero (0 K). Kelvin temperatures cannot be negative.",
        };
      }
      return {
        status: "invalid",
        message: `Below absolute zero (${unit.absZeroLabel}). Temperatures cannot go lower than ${unit.absZeroLabel} (0 K).`,
      };
    }

    return {
      status: "valid",
      value: Object.is(numericValue, -0) ? 0 : numericValue,
    };
  }

  /**
   * Converts a temperature value from a given unit to all three scales.
   */
  function convertAllScales(value, fromUnit) {
    let c;
    let f;
    let k;

    if (fromUnit === "C") {
      c = value;
      f = (value * 9) / 5 + 32;
      k = value + 273.15;
    } else if (fromUnit === "F") {
      f = value;
      c = ((value - 32) * 5) / 9;
      k = c + 273.15;
    } else {
      k = value;
      c = value - 273.15;
      f = (c * 9) / 5 + 32;
    }

    // Clamp tiny floating-point inaccuracies right at absolute zero (e.g. -459.67 °F -> 0 K)
    if (Math.abs(k) < 1e-9) k = 0;
    if (Math.abs(c - -273.15) < 1e-9) c = -273.15;
    if (Math.abs(f - -459.67) < 1e-9) f = -459.67;

    return { C: cleanZero(c), F: cleanZero(f), K: cleanZero(k) };
  }

  function cleanZero(num) {
    return Math.abs(num) < 1e-12 ? 0 : num;
  }

  /**
   * Formats a number cleanly for display, removing trailing zeros and avoiding float noise.
   */
  function formatNumber(num) {
    const safeNum = cleanZero(num);
    const abs = Math.abs(safeNum);

    if (abs !== 0 && (abs >= 1e9 || abs < 1e-4)) {
      return Number(safeNum.toPrecision(6)).toString();
    }

    // Round to 4 decimal places to eliminate IEEE-754 artifacts like 37.00000000000001
    const rounded = Math.round((safeNum + Number.EPSILON) * 10000) / 10000;
    return cleanZero(rounded).toLocaleString("en-US", {
      maximumFractionDigits: 4,
      useGrouping: false,
    });
  }

  /**
   * Builds a readable formula string explaining how the result was computed.
   */
  function getFormulaText(inputVal, fromUnit, toUnit) {
    const x = formatNumber(inputVal);
    if (fromUnit === toUnit) {
      return "Same scale (no conversion needed)";
    }
    if (fromUnit === "C" && toUnit === "F") return `(${x} × 9/5) + 32`;
    if (fromUnit === "C" && toUnit === "K") return `${x} + 273.15`;
    if (fromUnit === "F" && toUnit === "C") return `(${x} − 32) × 5/9`;
    if (fromUnit === "F" && toUnit === "K") return `(${x} − 32) × 5/9 + 273.15`;
    if (fromUnit === "K" && toUnit === "C") return `${x} − 273.15`;
    if (fromUnit === "K" && toUnit === "F") return `(${x} − 273.15) × 9/5 + 32`;
    return "";
  }

  /**
   * Maps a Celsius temperature to a thermal visual state and descriptive label.
   */
  function getThermalContext(celsius) {
    if (Math.abs(celsius - -273.15) < 1e-6) {
      return { state: "cryo", label: "Absolute Zero" };
    }
    if (celsius < 0) {
      return { state: "cryo", label: "Below Freezing" };
    }
    if (Math.abs(celsius) < 1e-6) {
      return { state: "freezing", label: "Freezing Point of Water" };
    }
    if (celsius < 18) {
      return { state: "cool", label: "Cool" };
    }
    if (celsius <= 28) {
      return { state: "temperate", label: "Temperate" };
    }
    if (Math.abs(celsius - 37) < 0.05) {
      return { state: "warm", label: "Human Body Temp" };
    }
    if (celsius < 60) {
      return { state: "warm", label: "Warm" };
    }
    if (Math.abs(celsius - 100) < 1e-6) {
      return { state: "hot", label: "Boiling Point of Water" };
    }
    return { state: "hot", label: "High Heat" };
  }

  /**
   * Shows or clears inline validation errors.
   */
  function showError(message, { animate = false } = {}) {
    errorText.textContent = message;
    errorBox.hidden = false;
    inputWrapper.classList.add("has-error");
    tempInput.setAttribute("aria-invalid", "true");

    if (animate) {
      inputWrapper.classList.remove("shake");
      // Force reflow so animation replays cleanly
      void inputWrapper.offsetWidth;
      inputWrapper.classList.add("shake");
    }
  }

  function clearError() {
    errorText.textContent = "";
    errorBox.hidden = true;
    inputWrapper.classList.remove("has-error", "shake");
    tempInput.setAttribute("aria-invalid", "false");
  }

  /**
   * Clears results panel back to neutral state.
   */
  function clearResults() {
    hasActiveResult = false;
    resultsContent.hidden = true;
    resultsEmpty.hidden = false;
    resultsGrid.innerHTML = "";
    card.dataset.thermal = "neutral";
  }

  /**
   * Renders conversion results for either all target units or one selected target unit.
   */
  function renderResults(inputVal, fromUnit, toUnit) {
    const converted = convertAllScales(inputVal, fromUnit);
    const thermal = getThermalContext(converted.C);

    card.dataset.thermal = thermal.state;
    thermalBadge.textContent = thermal.label;

    const formattedInput = formatNumber(inputVal);
    resultsSummary.textContent = `${formattedInput} ${UNITS[fromUnit].symbol} converts to`;

    // Determine which output units to display
    let targetUnits;
    if (toUnit === "ALL") {
      targetUnits = ["C", "F", "K"].filter((code) => code !== fromUnit);
    } else {
      targetUnits = [toUnit];
    }

    resultsGrid.classList.toggle("multi-col", targetUnits.length > 1);
    resultsGrid.innerHTML = "";

    targetUnits.forEach((code) => {
      const unitMeta = UNITS[code];
      const formattedVal = formatNumber(converted[code]);
      const copyPayload = `${formattedVal} ${unitMeta.symbol}`;
      const isSameScale = code === fromUnit;

      const tile = document.createElement("article");
      tile.className = `result-tile${isSameScale ? " is-source" : ""}`;

      tile.innerHTML = `
        <div class="result-tile-top">
          <span class="result-unit-label">${unitMeta.name}</span>
          <button type="button" class="copy-btn" data-copy="${copyPayload}" aria-label="Copy ${copyPayload}">
            Copy
          </button>
        </div>
        <div class="result-value-row">
          <div class="result-value">
            <span>${formattedVal}</span><span class="result-unit-symbol">${unitMeta.symbol}</span>
          </div>
        </div>
        <div class="result-formula">${getFormulaText(inputVal, fromUnit, code)}</div>
      `;

      resultsGrid.appendChild(tile);
    });

    resultsEmpty.hidden = true;
    resultsContent.hidden = false;
    hasActiveResult = true;
  }

  /**
   * Executes full validation and conversion (triggered on Convert click / submit).
   */
  function performConversion({ animateOnError = true } = {}) {
    const fromUnit = getFromUnit();
    const toUnit = toUnitSelect.value;
    const validation = validateTemperature(tempInput.value, fromUnit, {
      isLive: false,
    });

    if (validation.status !== "valid") {
      showError(validation.message, { animate: animateOnError });
      clearResults();
      if (animateOnError) {
        tempInput.focus();
      }
      return false;
    }

    clearError();
    renderResults(validation.value, fromUnit, toUnit);
    return true;
  }

  /**
   * Performs real-time validation as the user types, and auto-converts if enabled.
   */
  function handleLiveInput() {
    const fromUnit = getFromUnit();
    const validation = validateTemperature(tempInput.value, fromUnit, {
      isLive: true,
    });

    if (validation.status === "invalid") {
      showError(validation.message, { animate: false });
      if (hasActiveResult) {
        clearResults();
      }
      return;
    }

    clearError();

    if (validation.status === "valid" && autoConvertToggle.checked) {
      renderResults(validation.value, fromUnit, toUnitSelect.value);
    } else if (validation.status === "empty" && autoConvertToggle.checked) {
      clearResults();
    }
  }

  /**
   * Updates visual labels tied to the currently selected input unit.
   */
  function syncInputUnitUI() {
    const unit = UNITS[getFromUnit()];
    inputUnitBadge.textContent = unit.symbol;
    absZeroHint.textContent = `Min: ${unit.absZeroLabel}`;
  }

  // Event Listeners
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    performConversion({ animateOnError: true });
  });

  tempInput.addEventListener("input", handleLiveInput);

  fromUnitRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      syncInputUnitUI();
      const fromUnit = getFromUnit();
      const validation = validateTemperature(tempInput.value, fromUnit, {
        isLive: true,
      });

      if (validation.status === "invalid") {
        showError(validation.message, { animate: false });
        clearResults();
        return;
      }

      clearError();

      if (
        validation.status === "valid" &&
        (autoConvertToggle.checked || hasActiveResult)
      ) {
        renderResults(validation.value, fromUnit, toUnitSelect.value);
      }
    });
  });

  toUnitSelect.addEventListener("change", () => {
    if (!hasActiveResult && !autoConvertToggle.checked) return;

    const fromUnit = getFromUnit();
    const validation = validateTemperature(tempInput.value, fromUnit, {
      isLive: true,
    });
    if (validation.status === "valid") {
      renderResults(validation.value, fromUnit, toUnitSelect.value);
    }
  });

  autoConvertToggle.addEventListener("change", () => {
    if (autoConvertToggle.checked) {
      const fromUnit = getFromUnit();
      const validation = validateTemperature(tempInput.value, fromUnit, {
        isLive: true,
      });
      if (validation.status === "valid") {
        clearError();
        renderResults(validation.value, fromUnit, toUnitSelect.value);
      }
    }
  });

  clearBtn.addEventListener("click", () => {
    tempInput.value = "";
    clearError();
    clearResults();
    tempInput.focus();
  });

  presetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const presetVal = chip.dataset.value;
      const presetUnit = chip.dataset.unit;

      const targetRadio = document.querySelector(
        `input[name="from-unit"][value="${presetUnit}"]`,
      );
      if (targetRadio) {
        targetRadio.checked = true;
        syncInputUnitUI();
      }

      tempInput.value = presetVal;
      performConversion({ animateOnError: false });
    });
  });

  // Event delegation for Copy buttons on result cards
  resultsGrid.addEventListener("click", async (event) => {
    const btn = event.target.closest(".copy-btn");
    if (!btn) return;

    const textToCopy = btn.dataset.copy;
    if (!textToCopy) return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const tempArea = document.createElement("textarea");
        tempArea.value = textToCopy;
        tempArea.style.position = "fixed";
        tempArea.style.opacity = "0";
        document.body.appendChild(tempArea);
        tempArea.select();
        document.execCommand("copy");
        document.body.removeChild(tempArea);
      }

      btn.textContent = "Copied";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("copied");
      }, 1400);
    } catch {
      btn.textContent = "Failed";
      setTimeout(() => {
        btn.textContent = "Copy";
      }, 1400);
    }
  });

  // Initialize UI labels on load
  syncInputUnitUI();
})();
