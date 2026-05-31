import { describe, it, expect } from "vitest";

function getAmountTolerance(currency: string): number {
  switch (currency) {
    case "KHR": return 1;
    case "USD": return 0.01;
    default: return 0.01;
  }
}

function amountsMatch(a: number, b: number, currency: string): boolean {
  const tolerance = getAmountTolerance(currency);
  return Math.abs(a - b) <= tolerance;
}

describe("Currency-Aware Amount Tolerance", () => {
  it("USD tolerance is 0.01", () => {
    expect(getAmountTolerance("USD")).toBe(0.01);
    expect(amountsMatch(10.00, 10.00, "USD")).toBe(true);
    expect(amountsMatch(10.00, 10.01, "USD")).toBe(true);
    expect(amountsMatch(10.00, 10.02, "USD")).toBe(false);
  });

  it("KHR tolerance is 1", () => {
    expect(getAmountTolerance("KHR")).toBe(1);
    expect(amountsMatch(10000, 10000, "KHR")).toBe(true);
    expect(amountsMatch(10000, 10001, "KHR")).toBe(true);
    expect(amountsMatch(10000, 10002, "KHR")).toBe(false);
  });

  it("defaults to USD tolerance for unknown currency", () => {
    expect(getAmountTolerance("EUR")).toBe(0.01);
  });
});
