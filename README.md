# Loan EMI Calculator

A small, self-contained React component that calculates a loan's monthly EMI, total interest and total payment from the loan amount, annual interest rate and tenure.

## Features

- Inputs: loan amount, annual interest rate (%), tenure in years or months
- Inline validation (shown after a field is touched) with accessible error messages
- Outputs: monthly EMI, total interest, total payment; hidden until all inputs are valid
- Handles a 0% rate
- Light and dark mode, responsive, no runtime dependencies beyond React
- EMI and validation logic is a pure module (`src/emi.js`) with unit tests

## Run it

```bash
npm install
npm run dev     # local dev server
npm test        # unit tests
npm run build   # production build in dist/
```

## Use the component

```jsx
import EmiCalculator from "./EmiCalculator.jsx";

<EmiCalculator currency="USD" locale="en-US" initialAmount="250000" initialRate="6.5" initialTenure="30" />
```

| Prop | Default | Description |
| --- | --- | --- |
| `currency` | `INR` | ISO currency code used for formatting |
| `locale` | `en-IN` | Locale for number formatting |
| `initialAmount` / `initialRate` / `initialTenure` | `1000000` / `8.5` / `20` | Starting values |
| `initialUnit` | `years` | `years` or `months` |

## Formula

```text
EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
```

`P` is the principal, `r` is the monthly rate (annual rate / 12 / 100) and `n` is the tenure in months. Total payment is `EMI * n`; total interest is `total payment - P`.

## Validation rules

| Field | Rule |
| --- | --- |
| Amount | 1,000 to 10,00,00,000 |
| Rate | 0% to 40% |
| Tenure | Whole number, 1 to 360 months (30 years) |

## Notes

Figures are unrounded internally and rounded to whole currency units for display, so they can differ by a small amount from a bank's schedule, which rounds each month.
