import { describe, it, expect } from "vitest";
import { calculateEmi, validate, toMonths } from "./emi.js";

describe("calculateEmi", () => {
  it("matches a known value (10,00,000 @ 8.5% for 20 years)", () => {
    const { emi, totalInterest } = calculateEmi(1000000, 8.5, 240);
    expect(emi).toBeCloseTo(8678.23, 2);
    expect(totalInterest).toBeCloseTo(emi * 240 - 1000000, 6);
  });
  it("handles 0% interest", () => {
    const { emi, totalInterest } = calculateEmi(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });
});

describe("toMonths", () => {
  it("converts years and passes months through", () => {
    expect(toMonths(5, "years")).toBe(60);
    expect(toMonths(18, "months")).toBe(18);
  });
});

describe("validate", () => {
  const ok = { amount: "500000", rate: "9", tenure: "5", unit: "years" };
  it("accepts valid input and returns tenure in months", () => {
    const { errors, values } = validate(ok);
    expect(errors).toEqual({});
    expect(values).toEqual({ amount: 500000, rate: 9, tenureMonths: 60 });
  });
  it("flags empty fields", () => {
    const { errors } = validate({ ...ok, amount: "", rate: " ", tenure: "" });
    expect(Object.keys(errors).sort()).toEqual(["amount", "rate", "tenure"]);
  });
  it("flags out-of-range values", () => {
    expect(validate({ ...ok, amount: "10" }).errors.amount).toBeTruthy();
    expect(validate({ ...ok, rate: "-1" }).errors.rate).toBeTruthy();
    expect(validate({ ...ok, rate: "55" }).errors.rate).toBeTruthy();
    expect(validate({ ...ok, tenure: "31" }).errors.tenure).toBeTruthy();
    expect(validate({ ...ok, tenure: "400", unit: "months" }).errors.tenure).toBeTruthy();
  });
  it("rejects fractional tenure and non-numeric text", () => {
    expect(validate({ ...ok, tenure: "2.5" }).errors.tenure).toBeTruthy();
    expect(validate({ ...ok, amount: "abc" }).errors.amount).toBeTruthy();
  });
  it("allows a 0% rate", () => {
    expect(validate({ ...ok, rate: "0" }).errors.rate).toBeUndefined();
  });
});
