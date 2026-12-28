/**
 * User interface: reads the form, calls UnitConverter and shows the result.
 */
(function () {
  "use strict";

  const { categories, convert, parseInput, formatNumber } = window.UnitConverter;

  const tabs = document.querySelectorAll("[data-category]");
  const form = document.getElementById("converter-form");
  const fromValue = document.getElementById("from-value");
  const toValue = document.getElementById("to-value");
  const fromUnit = document.getElementById("from-unit");
  const toUnit = document.getElementById("to-unit");
  const errorMessage = document.getElementById("error-message");
  const summary = document.getElementById("summary");
  const volumeNote = document.getElementById("volume-note");
  const swapButton = document.getElementById("swap-button");
  const clearButton = document.getElementById("clear-button");

  let currentCategory = "length";

  function fillUnitList(select, selectedKey) {
    const units = categories[currentCategory].units;
    select.replaceChildren(
      ...Object.entries(units).map(
        ([key, unit]) => new Option(`${unit.label} (${unit.symbol})`, key)
      )
    );
    select.value = selectedKey;
  }

  function selectCategory(category) {
    currentCategory = category;
    const [from, to] = categories[category].defaults;
    fillUnitList(fromUnit, from);
    fillUnitList(toUnit, to);

    tabs.forEach((tab) => {
      const isActive = tab.dataset.category === category;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-pressed", String(isActive));
    });

    // Phone number pads have no minus key, so temperature uses the full keyboard.
    fromValue.inputMode = category === "temperature" ? "text" : "decimal";
    volumeNote.classList.toggle("d-none", category !== "volume");
    update();
  }

  function showError(message) {
    errorMessage.textContent = message;
    fromValue.classList.toggle("is-invalid", message !== "");
    fromValue.setAttribute("aria-invalid", String(message !== ""));
  }

  // Runs on every change, so results appear as the user types.
  function update() {
    const input = parseInput(fromValue.value, currentCategory, fromUnit.value);
    const units = categories[currentCategory].units;

    showError(input.error || "");

    if (input.error || input.empty) {
      toValue.value = "";
      summary.textContent = input.error ? "" : "Type a value to see the result.";
      return;
    }

    const result = convert(input.value, currentCategory, fromUnit.value, toUnit.value);
    toValue.value = formatNumber(result);
    summary.textContent =
      `${formatNumber(input.value)} ${units[fromUnit.value].symbol} = ` +
      `${formatNumber(result)} ${units[toUnit.value].symbol}`;
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => selectCategory(tab.dataset.category));
  });

  fromValue.addEventListener("input", update);
  fromUnit.addEventListener("change", update);
  toUnit.addEventListener("change", update);

  // Pressing Enter should not reload the page.
  form.addEventListener("submit", (event) => event.preventDefault());

  swapButton.addEventListener("click", () => {
    [fromUnit.value, toUnit.value] = [toUnit.value, fromUnit.value];
    update();
  });

  clearButton.addEventListener("click", () => {
    fromValue.value = "";
    update();
    fromValue.focus();
  });

  selectCategory(currentCategory);
})();
