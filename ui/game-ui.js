import { createInitialState } from "../engine/state.js";
import { advanceTurn } from "../engine/model.js";

const METRICS = [
  ["gdpGrowth", "GDP Growth", "%"],
  ["unemployment", "Unemployment", "%"],
  ["inflation", "Inflation", "%"],
  ["budgetBalance", "Budget Balance", "% GDP"],
  ["currentAccount", "Current Account", "% GDP"],
  ["exchangeRate", "FX (L/US$)", ""],
  ["investment", "Investment", "% GDP"],
  ["consumption", "Consumption", "% GDP"],
  ["popularity", "Gov Popularity", "%"],
  ["hdi", "HDI", ""],
];

function round(value, digits = 2) {
  return Number.parseFloat(value).toFixed(digits);
}

export function bootstrapGame() {
  let state = createInitialState();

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

  function syncControlsFromState() {
    Object.entries(controls).forEach(([key, el]) => {
      el.value = state.policy[key];
      const out = document.getElementById(`${key}Value`);
      if (out) {
        out.textContent = `${round(Number(el.value), 1)}${el.tagName === "SELECT" ? "" : "%"}`;
      }
    });
  }

  function render() {
    turnLabel.textContent = `Month ${state.month}, ${state.year} — ${state.country}`;

    metricsGrid.innerHTML = "";
    METRICS.forEach(([key, label, unit]) => {
      const card = document.createElement("article");
      card.className = "metric";
      card.innerHTML = `
        <span>${label}</span>
        <span class="value">${round(state.indicators[key], key === "hdi" ? 3 : 2)} ${unit}</span>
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

  Object.values(controls).forEach((el) => {
    el.addEventListener("input", (event) => {
      const target = event.target;
      const out = document.getElementById(`${target.id}Value`);
      if (out && target.type !== "select-one") {
        out.textContent = `${round(Number(target.value), 1)}%`;
      }
    });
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

    state = advanceTurn(state, nextPolicy);
    syncControlsFromState();
    render();
  });

  syncControlsFromState();
  render();
}
