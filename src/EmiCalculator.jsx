import { useMemo, useState } from "react";
import { calculateEmi, validate } from "./emi.js";
import "./EmiCalculator.css";

/** Self-contained EMI calculator. Optional props: currency, locale and initial values. */
export default function EmiCalculator({
  currency = "INR", locale = "en-IN", initialAmount = "1000000",
  initialRate = "8.5", initialTenure = "20", initialUnit = "years",
}) {
  const [amount, setAmount] = useState(initialAmount);
  const [rate, setRate] = useState(initialRate);
  const [tenure, setTenure] = useState(initialTenure);
  const [unit, setUnit] = useState(initialUnit);
  const [touched, setTouched] = useState({});

  const { errors, values } = useMemo(
    () => validate({ amount, rate, tenure, unit }), [amount, rate, tenure, unit]
  );
  const result = useMemo(
    () => values ? calculateEmi(values.amount, values.rate, values.tenureMonths) : null,
    [values]
  );
  const money = (n) => new Intl.NumberFormat(locale, {
    style: "currency", currency, maximumFractionDigits: 0,
  }).format(n);
  const touch = (name) => () => setTouched((t) => ({ ...t, [name]: true }));
  const showError = (name) => touched[name] && errors[name];

  const field = (name, label, value, setValue) => (
    <div className="emi-field">
      <label htmlFor={`emi-${name}`}>{label}</label>
      <input id={`emi-${name}`} inputMode="decimal" value={value}
        onChange={(e) => setValue(e.target.value)} onBlur={touch(name)}
        aria-invalid={Boolean(showError(name))}
        aria-describedby={showError(name) ? `emi-${name}-err` : undefined} />
      {showError(name) && <p className="emi-error" id={`emi-${name}-err`} role="alert">{errors[name]}</p>}
    </div>
  );

  return (
    <section className="emi" aria-label="Loan EMI calculator">
      <h2>Loan EMI Calculator</h2>
      <form onSubmit={(e) => e.preventDefault()} noValidate>
        {field("amount", `Loan amount (${currency})`, amount, setAmount)}
        {field("rate", "Interest rate (% per year)", rate, setRate)}
        <div className="emi-field">
          <label htmlFor="emi-tenure">Tenure</label>
          <div className="emi-row">
            <input id="emi-tenure" inputMode="numeric" value={tenure}
              onChange={(e) => setTenure(e.target.value)} onBlur={touch("tenure")}
              aria-invalid={Boolean(showError("tenure"))}
              aria-describedby={showError("tenure") ? "emi-tenure-err" : undefined} />
            <select aria-label="Tenure unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="years">Years</option><option value="months">Months</option>
            </select>
          </div>
          {showError("tenure") && <p className="emi-error" id="emi-tenure-err" role="alert">{errors.tenure}</p>}
        </div>
      </form>
      <div className="emi-output" aria-live="polite">
        {result ? <>
          <div className="emi-main"><span>Monthly EMI</span><strong>{money(result.emi)}</strong></div>
          <dl>
            <div><dt>Total interest</dt><dd>{money(result.totalInterest)}</dd></div>
            <div><dt>Total payment</dt><dd>{money(result.totalPayment)}</dd></div>
          </dl>
        </> : <p className="emi-placeholder">Fix the highlighted fields to see your EMI.</p>}
      </div>
    </section>
  );
}
