export function createInitialState() {
  return {
    month: 1,
    year: 2026,
    country: "Guarma",
    policy: {
      interestRate: 8.5,
      govSpending: 22,
      taxRate: 18,
      exchangeRegime: "managed",
      moneySupplyGrowth: 8,
      reserveRatio: 11,
    },
    indicators: {
      gdpGrowth: 3.2,
      unemployment: 7.8,
      inflation: 5.4,
      budgetBalance: -3.1,
      currentAccount: -2.2,
      exchangeRate: 24.7,
      investment: 21,
      consumption: 66,
      popularity: 54,
      hdi: 0.64,
    },
    activeShocks: [],
    pendingEffects: [],
    news: [
      "Welcome Minister. Honduras-based baseline loaded as Guarma's starting macro state.",
    ],
  };
}
