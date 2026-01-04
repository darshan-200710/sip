import type { z } from "zod";

export const riskProfiles = {
  Low: { equity: 30, debt: 70, returnRate: 8, label: "Low (30% Equity, 70% Debt)" },
  Medium: { equity: 60, debt: 40, returnRate: 10, label: "Medium (60% Equity, 40% Debt)" },
  High: { equity: 80, debt: 20, returnRate: 12, label: "High (80% Equity, 20% Debt)" },
};

export type RiskProfile = keyof typeof riskProfiles;

export function calculateSip(
  goalAmount: number,
  timeHorizonYears: number,
  annualReturnRate: number
): number {
  const n = timeHorizonYears * 12; // number of months
  const r = annualReturnRate / 100 / 12; // monthly rate of return

  if (r === 0) {
    return goalAmount / n;
  }

  // Formula for SIP at the beginning of the period
  // FV = P * [((1+r)^n - 1) / r] * (1+r)
  const monthlySip = goalAmount / ((((1 + r) ** n - 1) / r) * (1 + r));

  return monthlySip > 0 ? monthlySip : 0;
}

export interface ProjectionPoint {
  year: number;
  totalInvestment: number;
  projectedValue: number;
  gains: number;
}

export function generateProjection(
  monthlySip: number,
  timeHorizonYears: number,
  annualReturnRate: number
): ProjectionPoint[] {
  const n = timeHorizonYears * 12;
  const r = annualReturnRate / 100 / 12;
  const projections: ProjectionPoint[] = [{ year: 0, totalInvestment: 0, projectedValue: 0, gains: 0 }];

  let futureValue = 0;
  let totalInvestment = 0;

  for (let i = 1; i <= n; i++) {
    // Each month, the previous balance gains interest, and a new SIP is added.
    futureValue = futureValue * (1 + r) + monthlySip;
    totalInvestment += monthlySip;

    if (i % 12 === 0) {
      projections.push({
        year: i / 12,
        totalInvestment: Math.round(totalInvestment),
        projectedValue: Math.round(futureValue),
        gains: Math.round(futureValue - totalInvestment),
      });
    }
  }
  
  // Ensure the last point is included if not perfectly divisible by 12
  if (n % 12 !== 0) {
     projections.push({
        year: timeHorizonYears,
        totalInvestment: Math.round(totalInvestment),
        projectedValue: Math.round(futureValue),
        gains: Math.round(futureValue - totalInvestment),
      });
  }


  return projections;
}
