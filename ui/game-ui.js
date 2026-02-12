import { createInitialState } from "../engine/state.js";
import { advanceTurn } from "../engine/model.js";

const METRICS = [
  ["gdpGrowth", "GDP Growth", "%", false],
  ["unemployment", "Unemployment", "%", true],
  ["inflation", "Inflation", "%", true],
  ["budgetBalance", "Budget Balance", "% GDP", false],
  ["currentAccount", "Current Account", "% GDP", false],
  ["exchangeRate", "FX (L/US$)", "", true],
  ["investment", "Investment", "% GDP", false],
  ["consumption", "Consumption", "% GDP", false],
  ["popularity", "Gov Popularity", "%", false],
  ["hdi", "HDI", "", false],
];

const REGIME_LABELS = {
  float: "Floating",
  managed: "Managed Float",
  peg: "USD Peg",
};

function round(value, digits = 2) {
  return Number.parseFloat(value).toFixed(digits);
}

function formatPolicyValue(key, value) {
  if (key === "exchangeRegime") {
    return REGIME_LABELS[value] ?? value;
  }
  return `${round(Number(value), 1)}%`;
}

function formatDelta(delta, badWhenRising) {
  const abs = Math.abs(delta);
  if (abs < 0.005) {
    return { cls: "flat", text: "→ 0.00" };
  }

  const rising = delta > 0;
  const isGood = badWhenRising ? !rising : rising;

  return {
    cls: isGood ? "up" : "down",
    text: `${rising ? "↑" : "↓"} ${round(abs, 2)}`,
  };
}

export function bootstrapGame() {
  let state = createInitialState();
  let previousIndicators = structuredClone(state.indicators);

  const form = document.getElementById("policy-form");
  const metricsGrid = document.getElementById("metrics-grid");
  const turnLabel = document.getElementById("turn-label");
  const newsList = document.getElementById("news-list");

  const controls = {
    interestRate: document.getElementById("interestRate"),
    govSpending: document.getElementById("govSpending"),
    taxRate: document.getElementById("taxRate"),
    exchangeRegime: document.getElementById("exchangeRegime"),
    moneySupplyGrowth: document.getElementById("moneySupplyGrowth"),
    reserveRatio: document.getElementById("reserveRatio"),
  };

  function syncControlValueDisplays() {
    Object.entries(controls).forEach(([key, el]) => {
      const out = document.getElementById(`${key}Value`);
      if (out) {
        out.textContent = formatPolicyValue(key, el.value);
      }
    });
  }

  function syncControlsFromState() {
    Object.entries(controls).forEach(([key, el]) => {
      el.value = state.policy[key];
    });
    syncControlValueDisplays();
  }

  function render() {
    turnLabel.textContent = `Month ${state.month}, ${state.year} — ${state.country}`;

    metricsGrid.innerHTML = "";
    METRICS.forEach(([key, label, unit, badWhenRising]) => {
      const card = document.createElement("article");
      card.className = "metric";

      const value = state.indicators[key];
      const delta = value - previousIndicators[key];
      const deltaView = formatDelta(delta, badWhenRising);

      card.innerHTML = `
        <span>${label}</span>
        <span class="value">${round(value, key === "hdi" ? 3 : 2)} ${unit}</span>
        <span class="delta ${deltaView.cls}">${deltaView.text} vs last month</span>
      `;
      metricsGrid.append(card);
    });

    newsList.innerHTML = "";
    state.news.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      newsList.append(li);
    });
  }

  Object.entries(controls).forEach(([key, el]) => {
    const eventName = key === "exchangeRegime" ? "change" : "input";
    el.addEventListener(eventName, syncControlValueDisplays);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const nextPolicy = {
      interestRate: Number(controls.interestRate.value),
      govSpending: Number(controls.govSpending.value),
      taxRate: Number(controls.taxRate.value),
      exchangeRegime: controls.exchangeRegime.value,
      moneySupplyGrowth: Number(controls.moneySupplyGrowth.value),
      reserveRatio: Number(controls.reserveRatio.value),
    };

    const oldIndicators = structuredClone(state.indicators);
    state = advanceTurn(state, nextPolicy);
    previousIndicators = oldIndicators;

    syncControlsFromState();
    render();
  });

  syncControlsFromState();
  render();
}
