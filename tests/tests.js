/** Tests for js/converter.js. Open tests.html in a browser to run them. */
(function () {
  "use strict";

  const { categories, convert, parseInput, formatNumber } = window.UnitConverter;
  const results = [];

  function check(name, passed, actual) {
    results.push({ name: name, passed: passed, actual: actual });
  }

  // [category, value, from, to, expected] using published reference values.
  const conversions = [
    ["length", 1, "in", "cm", 2.54],
    ["length", 1, "ft", "m", 0.3048],
    ["length", 1, "yd", "ft", 3],
    ["length", 1, "mi", "km", 1.609344],
    ["length", 1, "mi", "ft", 5280],
    ["length", 1, "nmi", "m", 1852],
    ["length", 1000, "mm", "m", 1],
    ["length", 100, "m", "ft", 328.0839895013],
    ["weight", 1, "kg", "lb", 2.2046226218488],
    ["weight", 1, "lb", "oz", 16],
    ["weight", 1, "oz", "g", 28.349523125],
    ["weight", 1, "st", "lb", 14],
    ["weight", 1, "ton", "lb", 2000],
    ["weight", 1, "t", "kg", 1000],
    ["weight", 1000, "mg", "g", 1],
    ["temperature", 0, "c", "f", 32],
    ["temperature", 100, "c", "f", 212],
    ["temperature", -40, "c", "f", -40],
    ["temperature", 98.6, "f", "c", 37],
    ["temperature", 32, "f", "c", 0],
    ["temperature", 0, "c", "k", 273.15],
    ["temperature", 0, "k", "c", -273.15],
    ["temperature", 0, "k", "f", -459.67],
    ["temperature", -459.67, "f", "k", 0],
    ["temperature", 212, "f", "k", 373.15],
    ["volume", 1, "l", "ml", 1000],
    ["volume", 1, "m3", "l", 1000],
    ["volume", 1, "galUS", "l", 3.785411784],
    ["volume", 1, "galImp", "l", 4.54609],
    ["volume", 1, "galUS", "qtUS", 4],
    ["volume", 1, "qtUS", "ptUS", 2],
    ["volume", 1, "ptUS", "cupUS", 2],
    ["volume", 1, "cupUS", "flozUS", 8],
    ["volume", 1, "cupUS", "ml", 236.5882365],
    ["volume", 1, "cupMetric", "ml", 250],
    ["volume", 1, "galImp", "galUS", 1.2009499255],
  ];

  conversions.forEach(([category, value, from, to, expected]) => {
    const actual = convert(value, category, from, to);
    const tolerance = Math.max(Math.abs(expected) * 1e-9, 1e-9);
    check(`${value} ${from} = ${expected} ${to}`, Math.abs(actual - expected) <= tolerance, actual);
  });

  // Converting there and back must return the starting value, for every unit pair.
  Object.entries(categories).forEach(([category, group]) => {
    const keys = Object.keys(group.units);
    const broken = [];
    keys.forEach((from) => {
      keys.forEach((to) => {
        const back = convert(convert(123.456, category, from, to), category, to, from);
        if (Math.abs(back - 123.456) > 1e-7) broken.push(`${from}/${to}`);
      });
    });
    check(`${category}: every unit pair round-trips`, broken.length === 0, broken.join(", "));
  });

  // [text, category, unit, expected: a number, "error" or "empty"]
  const inputs = [
    ["", "length", "m", "empty"],
    ["   ", "length", "m", "empty"],
    ["abc", "length", "m", "error"],
    ["12abc", "length", "m", "error"],
    ["1.2.3", "length", "m", "error"],
    ["1,5", "length", "m", "error"],
    ["-", "temperature", "c", "error"],
    ["Infinity", "length", "m", "error"],
    ["0x10", "length", "m", "error"],
    ["1,234.5", "length", "m", 1234.5],
    [" .5 ", "length", "m", 0.5],
    ["3e8", "length", "m", 3e8],
    ["-0", "length", "m", 0],
    ["-1", "length", "m", "error"],
    ["-1", "weight", "kg", "error"],
    ["-1", "volume", "l", "error"],
    ["-1", "temperature", "c", -1],
    ["-273.15", "temperature", "c", -273.15],
    ["-273.16", "temperature", "c", "error"],
    ["-459.67", "temperature", "f", -459.67],
    ["-459.68", "temperature", "f", "error"],
    ["0", "temperature", "k", 0],
    ["-0.01", "temperature", "k", "error"],
    ["1e100", "length", "m", 1e100],
    ["1e101", "length", "m", "error"],
    ["1e400", "length", "m", "error"],
    ["1e-100", "length", "m", 1e-100],
    ["1e-101", "length", "m", "error"],
    ["1e-400", "length", "m", "error"],
  ];

  inputs.forEach(([text, category, unit, expected]) => {
    const actual = parseInput(text, category, unit);
    let passed;
    if (expected === "error") passed = typeof actual.error === "string";
    else if (expected === "empty") passed = actual.empty === true;
    else passed = actual.value === expected;
    check(`input "${text}" (${category}, ${unit}) -> ${expected}`, passed, JSON.stringify(actual));
  });

  const formats = [
    [0, "0"],
    [1234567.5, "1,234,567.5"],
    [0.1 + 0.2, "0.3"],
    [3.280839895013123, "3.280839895"],
    [1e15, "1e15"],
    [2.5e-9, "2.5e-9"],
    [-459.66999999999996, "-459.67"],
  ];

  formats.forEach(([number, expected]) => {
    const actual = formatNumber(number);
    check(`format ${number} -> ${expected}`, actual === expected, actual);
  });

  const failed = results.filter((result) => !result.passed).length;
  const total = document.getElementById("total");
  total.textContent = `${results.length - failed} passed, ${failed} failed`;
  total.className = failed ? "fail" : "pass";

  document.getElementById("results").append(
    ...results.map((result) => {
      const item = document.createElement("li");
      item.className = result.passed ? "pass" : "fail";
      item.textContent = result.passed
        ? `PASS  ${result.name}`
        : `FAIL  ${result.name} (got ${result.actual})`;
      return item;
    })
  );
})();
