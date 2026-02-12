import { rollShock } from "./shocks.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function enqueuePolicyEffects(state, newPolicy) {
  const delayedImpacts = [];

  delayedImpacts.push({
    delay: 2,
    note: "Interest and reserve changes started affecting lending conditions.",
    impacts: {
      investment:
        -0.45 * (newPolicy.interestRate - state.policy.interestRate) -
        0.15 * (newPolicy.reserveRatio - state.policy.reserveRatio),
      gdpGrowth:
        -0.12 * (newPolicy.interestRate - state.policy.interestRate),
      inflation: -0.08 * (newPolicy.interestRate - state.policy.interestRate),
    },
  });

  delayedImpacts.push({
    delay: 1,
    note: "Fiscal and tax adjustments filtered into household demand.",
    impacts: {
      gdpGrowth:
        0.16 * (newPolicy.govSpending - state.policy.govSpending) -
        0.12 * (newPolicy.taxRate - state.policy.taxRate),
      budgetBalance:
        -0.2 * (newPolicy.govSpending - state.policy.govSpending) +
        0.17 * (newPolicy.taxRate - state.policy.taxRate),
      consumption: -0.2 * (newPolicy.taxRate - state.policy.taxRate),
    },
  });

  delayedImpacts.push({
    delay: 3,
    note: "Monetary expansion impact reached inflation expectations.",
    impacts: {
      inflation: 0.13 * (newPolicy.moneySupplyGrowth - state.policy.moneySupplyGrowth),
      exchangeRate: 0.08 * (newPolicy.moneySupplyGrowth - state.policy.moneySupplyGrowth),
    },
  });

  state.pendingEffects.push(...delayedImpacts);
}

function applyImpacts(indicators, impacts) {
  Object.entries(impacts).forEach(([metric, delta]) => {
    indicators[metric] += delta;
  });
}

function applyStructuralDynamics(state) {
  const p = state.policy;
  const i = state.indicators;

  const realRate = p.interestRate - i.inflation;
  i.unemployment += clamp(0.16 * (-i.gdpGrowth + 2.6), -0.8, 1.1);
  i.inflation += clamp(
    0.05 * (i.gdpGrowth - 2.2) +
      0.04 * (p.moneySupplyGrowth - 8) -
      0.03 * (realRate - 2),
    -0.8,
    1.1,
  );

  if (p.exchangeRegime === "peg") {
    i.exchangeRate += clamp((p.moneySupplyGrowth - 6) * 0.02 - (p.interestRate - 8) * 0.05, -0.2, 0.2);
    i.currentAccount += clamp(-0.15 * (i.inflation - 4.5), -0.5, 0.4);
  } else if (p.exchangeRegime === "managed") {
    i.exchangeRate += clamp((p.moneySupplyGrowth - p.interestRate) * 0.02, -0.4, 0.4);
  } else {
    i.exchangeRate += clamp((p.moneySupplyGrowth - p.interestRate) * 0.04, -0.8, 0.8);
    i.currentAccount += clamp(0.05 * (24.8 - i.exchangeRate), -0.4, 0.4);
  }

  i.popularity += clamp(
    -0.25 * (i.inflation - 5.5) -
      0.45 * (i.unemployment - 8) +
      0.2 * (i.gdpGrowth - 3) +
      (i.budgetBalance > -2 ? 0.2 : -0.1),
    -2,
    2,
  );

  i.hdi += clamp(0.0007 * (i.gdpGrowth - 2) - 0.0004 * (i.inflation - 5), -0.002, 0.002);

  i.gdpGrowth = clamp(i.gdpGrowth, -8, 12);
  i.unemployment = clamp(i.unemployment, 2.5, 28);
  i.inflation = clamp(i.inflation, -2, 45);
  i.budgetBalance = clamp(i.budgetBalance, -14, 6);
  i.currentAccount = clamp(i.currentAccount, -12, 8);
  i.exchangeRate = clamp(i.exchangeRate, 12, 60);
  i.investment = clamp(i.investment, 12, 35);
  i.consumption = clamp(i.consumption, 45, 78);
  i.popularity = clamp(i.popularity, 0, 100);
  i.hdi = clamp(i.hdi, 0.45, 0.9);
}

function buildMonthlySummary(next, previous) {
  const gdpDelta = next.indicators.gdpGrowth - previous.indicators.gdpGrowth;
  const unempDelta = next.indicators.unemployment - previous.indicators.unemployment;
  const inflDelta = next.indicators.inflation - previous.indicators.inflation;

  return `Monthly summary: GDP ${gdpDelta >= 0 ? "up" : "down"} ${Math.abs(gdpDelta).toFixed(2)}pp, unemployment ${unempDelta >= 0 ? "up" : "down"} ${Math.abs(unempDelta).toFixed(2)}pp, inflation ${inflDelta >= 0 ? "up" : "down"} ${Math.abs(inflDelta).toFixed(2)}pp.`;
}

function processPendingEffects(state, newsLog) {
  for (const item of state.pendingEffects) {
    item.delay -= 1;
  }

  const due = state.pendingEffects.filter((item) => item.delay <= 0);
  state.pendingEffects = state.pendingEffects.filter((item) => item.delay > 0);

  for (const item of due) {
    applyImpacts(state.indicators, item.impacts);
    newsLog.push(item.note);
  }
}

export function advanceTurn(state, newPolicy) {
  const next = structuredClone(state);
  const previous = structuredClone(state);
  const newsLog = [];

  enqueuePolicyEffects(next, newPolicy);
  next.policy = { ...newPolicy };

  processPendingEffects(next, newsLog);

  const shock = rollShock();
  if (shock) {
    applyImpacts(next.indicators, shock.effects);
    next.activeShocks.push(shock.id);
    newsLog.push(`Shock: ${shock.headline}`);
  } else {
    newsLog.push("No major external shock this month.");
  }

  applyStructuralDynamics(next);
  newsLog.unshift(buildMonthlySummary(next, previous));

  next.month += 1;
  if (next.month > 12) {
    next.month = 1;
    next.year += 1;
    next.news = [`New fiscal year opened in ${next.year}.`, ...newsLog];
  } else {
    next.news = newsLog;
  }

  return next;
}
