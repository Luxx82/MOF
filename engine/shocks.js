const SHOCKS = [
  {
    id: "oil-spike",
    probability: 0.08,
    headline: "Oil price spike raises import costs.",
    effects: { inflation: 1.2, gdpGrowth: -0.6, currentAccount: -0.8 },
  },
  {
    id: "tourism-boom",
    probability: 0.07,
    headline: "Regional tourism rebound boosts service exports.",
    effects: { gdpGrowth: 0.7, currentAccount: 0.9, popularity: 1.2 },
  },
  {
    id: "storm-damage",
    probability: 0.06,
    headline: "Severe storm damages infrastructure and crops.",
    effects: { gdpGrowth: -0.9, inflation: 0.4, budgetBalance: -0.7, hdi: -0.004 },
  },
  {
    id: "pandemic-wave",
    probability: 0.04,
    headline: "A pandemic wave suppresses activity and employment.",
    effects: { gdpGrowth: -1.5, unemployment: 1.1, budgetBalance: -1.2, popularity: -2 },
  },
  {
    id: "conflict-trade",
    probability: 0.05,
    headline: "Global conflict disrupts shipping and trade finance.",
    effects: { currentAccount: -1.1, inflation: 0.6, exchangeRate: 0.7 },
  },
];

export function rollShock() {
  for (const shock of SHOCKS) {
    if (Math.random() < shock.probability) {
      return shock;
    }
  }
  return null;
}
