/**
 * Pure EMI math + validation. No React imports, so it is trivially testable.
 */

export const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0, max: 40 },
  tenureMonths: { min: 1, max: 360 },
};

/**
 * Standard reducing-balance EMI:
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * where r = annualRate / 12 / 100 and n = tenure in months.
 * A 0% rate is handled separately (P / n) to avoid dividing by zero.
 */
export function calculateEmi(principal, annualRatePercent, tenureMonths) {
  const r = annualRatePercent / 12 / 100;
  const n = tenureMonths;
  const emi =
    r === 0
      ? principal / n
      : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayment = emi * n;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

/** Convert the user-entered tenure to months. */
export function toMonths(value, unit) {
  return unit === "years" ? value * 12 : value;
}

/** Validate raw string inputs. Returns { errors, values }. */
export function validate({ amount, rate, tenure, unit }) {
  const errors = {};
  const parse = (s) => (String(s).trim() === "" ? NaN : Number(s));
  const a = parse(amount);
  const r = parse(rate);
  const t = parse(tenure);

  if (Number.isNaN(a)) errors.amount = "Enter a loan amount.";
  else if (a < LIMITS.amount.min || a > LIMITS.amount.max)
    errors.amount = `Amount must be between ${LIMITS.amount.min.toLocaleString("en-IN")} and ${LIMITS.amount.max.toLocaleString("en-IN")}.`;

  if (Number.isNaN(r)) errors.rate = "Enter an interest rate.";
  else if (r < LIMITS.rate.min || r > LIMITS.rate.max)
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%.`;

  if (Number.isNaN(t)) errors.tenure = "Enter a tenure.";
  else if (!Number.isInteger(t)) errors.tenure = "Tenure must be a whole number.";
  else {
    const months = toMonths(t, unit);
    if (months < LIMITS.tenureMonths.min || months > LIMITS.tenureMonths.max)
      errors.tenure = unit === "years" ? "Tenure must be between 1 and 30 years." : "Tenure must be between 1 and 360 months.";
  }

  if (Object.keys(errors).length) return { errors, values: null };
  return { errors, values: { amount: a, rate: r, tenureMonths: toMonths(t, unit) } };
}
