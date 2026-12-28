/**
 * Conversion logic for the Unit Converter.
 * This file has no DOM code, so it can be tested on its own (see tests/tests.html).
 *
 * Every category converts through one base unit:
 *   length -> metre, weight -> kilogram, volume -> litre, temperature -> Celsius.
 *
 * Volume definitions:
 *   US liquid gallon = 3.785411784 L     Imperial gallon = 4.54609 L
 *   US customary cup = 236.5882365 mL    Metric cup      = 250 mL
 *   (fl oz, pint and quart are the US liquid versions)
 */
(function () {
  "use strict";

  // Largest and smallest (non-zero) sizes accepted as input.
  const MAX_INPUT = 1e100;
  const MIN_INPUT = 1e-100;

  const ABSOLUTE_ZERO_C = -273.15;

  // A "linear" unit is a fixed multiple of its category's base unit.
  function linear(label, symbol, factor) {
    return {
      label: label,
      symbol: symbol,
      toBase: (value) => value * factor,
      fromBase: (base) => base / factor,
    };
  }

  const categories = {
    length: {
      label: "Length",
      defaults: ["m", "ft"],
      units: {
        mm: linear("Millimetre", "mm", 0.001),
        cm: linear("Centimetre", "cm", 0.01),
        m: linear("Metre", "m", 1),
        km: linear("Kilometre", "km", 1000),
        in: linear("Inch", "in", 0.0254),
        ft: linear("Foot", "ft", 0.3048),
        yd: linear("Yard", "yd", 0.9144),
        mi: linear("Mile", "mi", 1609.344),
        nmi: linear("Nautical mile", "nmi", 1852),
      },
    },
    weight: {
      label: "Weight",
      defaults: ["kg", "lb"],
      units: {
        mg: linear("Milligram", "mg", 0.000001),
        g: linear("Gram", "g", 0.001),
        kg: linear("Kilogram", "kg", 1),
        t: linear("Metric tonne", "t", 1000),
        oz: linear("Ounce", "oz", 0.028349523125),
        lb: linear("Pound", "lb", 0.45359237),
        st: linear("Stone", "st", 6.35029318),
        ton: linear("US short ton", "short ton", 907.18474),
      },
    },
    temperature: {
      label: "Temperature",
      defaults: ["c", "f"],
      units: {
        c: {
          label: "Celsius",
          symbol: "°C",
          min: ABSOLUTE_ZERO_C,
          toBase: (value) => value,
          fromBase: (celsius) => celsius,
        },
        f: {
          label: "Fahrenheit",
          symbol: "°F",
          min: -459.67,
          toBase: (value) => ((value - 32) * 5) / 9,
          fromBase: (celsius) => (celsius * 9) / 5 + 32,
        },
        k: {
          label: "Kelvin",
          symbol: "K",
          min: 0,
          toBase: (value) => value + ABSOLUTE_ZERO_C,
          fromBase: (celsius) => celsius - ABSOLUTE_ZERO_C,
        },
      },
    },
    volume: {
      label: "Volume",
      defaults: ["l", "galUS"],
      units: {
        ml: linear("Millilitre", "mL", 0.001),
        l: linear("Litre", "L", 1),
        m3: linear("Cubic metre", "m³", 1000),
        flozUS: linear("US fluid ounce", "US fl oz", 0.0295735295625),
        cupUS: linear("US cup, 236.6 mL", "US cup", 0.2365882365),
        cupMetric: linear("Metric cup, 250 mL", "metric cup", 0.25),
        ptUS: linear("US pint", "US pt", 0.473176473),
        qtUS: linear("US quart", "US qt", 0.946352946),
        galUS: linear("US gallon", "US gal", 3.785411784),
        galImp: linear("Imperial gallon", "imp gal", 4.54609),
      },
    },
  };

  /** Converts a number from one unit to another within a category. */
  function convert(value, category, fromKey, toKey) {
    if (fromKey === toKey) {
      return value;
    }

    const units = categories[category].units;
    const result = units[toKey].fromBase(units[fromKey].toBase(value));

    // Remove floating-point noise around zero (e.g. 5.7e-14 instead of 0).
    if (category === "temperature" && Math.abs(result) < 1e-10) {
      return 0;
    }
    return result;
  }

  /**
   * Checks the text a user typed.
   * Returns { value: number } when valid, { error: string } when invalid,
   * or { empty: true } when there is nothing to convert.
   */
  function parseInput(text, category, unitKey) {
    let cleaned = text.trim();
    if (cleaned === "") {
      return { empty: true };
    }

    // Accept thousands separators only when they are placed correctly (1,234.5).
    if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(cleaned)) {
      cleaned = cleaned.replace(/,/g, "");
    }

    // Digits, optional decimal point and optional exponent (e.g. -12.5 or 3e8).
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i.test(cleaned)) {
      return { error: "Enter a valid number, such as 12.5 or 3e8. Use a dot for decimals." };
    }

    const value = Number(cleaned);
    const hasNonZeroDigit = /[1-9]/.test(cleaned.split(/e/i)[0]);

    if (Math.abs(value) > MAX_INPUT) {
      return { error: "That number is too large. The limit is 1e100." };
    }
    if (hasNonZeroDigit && Math.abs(value) < MIN_INPUT) {
      return { error: "That number is too small. The smallest non-zero size is 1e-100." };
    }

    const unit = categories[category].units[unitKey];

    if (category === "temperature") {
      if (value < unit.min) {
        return { error: `Below absolute zero. The lowest possible value is ${unit.min} ${unit.symbol}.` };
      }
    } else if (value < 0) {
      return { error: `${categories[category].label} cannot be negative.` };
    }

    // "|| 0" turns -0 into 0.
    return { value: value || 0 };
  }

  /** Formats a number for display, with up to 10 significant digits. */
  function formatNumber(number) {
    const rounded = Number(number.toPrecision(10)) || 0;
    const size = Math.abs(rounded);

    if (size !== 0 && (size >= 1e12 || size < 1e-6)) {
      return rounded.toExponential().replace("e+", "e");
    }
    return rounded.toLocaleString("en-US", { maximumSignificantDigits: 10 });
  }

  window.UnitConverter = {
    categories: categories,
    convert: convert,
    parseInput: parseInput,
    formatNumber: formatNumber,
  };
})();
