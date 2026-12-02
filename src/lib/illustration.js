// Pure illustration maths (no DOM). Premium and bonus rules follow the original plan-generator calculator.
import { RATES } from "../data/rates.js";

const bands = (...list) => list.map(([from, to, rate]) => ({ from, to, rate }));

/**
 * rate: column in the rate table. bonus: null = no bonus rates supplied, so only the premium is illustrated.
 * Bonus rates are per 1,000 sum assured per year; terminal is per 1,000 per year for `years`; loyalty is per 1,000 once.
 */
export const PLANS = [
  { id: "03/20", payYears: 20, group: "Endowment", label: "Endowment (20 Years)", term: 20, bonus: { bands: bands([1, 5, 52], [6, 16, 117], [17, 20, 178]), terminal: { rate: 70, years: 10 }, loyalty: 200 } },
  { id: "03/15", payYears: 15, group: "Endowment", label: "Endowment (15 Years)", term: 15, bonus: { bands: bands([1, 5, 35], [6, 15, 98]), terminal: { rate: 70, years: 5 }, loyalty: 200 } },
  { id: "03/10", payYears: 10, group: "Endowment", label: "Endowment (10 Years)", term: 10, bonus: { bands: bands([1, 5, 21], [6, 10, 80]), loyalty: 200 } },
  { id: "81/20", payYears: 20, group: "Endowment", label: "Golden Endowment (20 Years)", term: 20, bonus: { bands: bands([1, 5, 52], [6, 16, 117], [17, 20, 178]), terminal: { rate: 70, years: 10 }, loyalty: 200 } },
  { id: "PLATINUM", payYears: null, group: "Platinum", label: "Platinum (10 Years)", term: 10, bonus: { bands: bands([1, 5, 32], [6, 10, 120]), loyalty: 200, special: 0.5 } },
  { id: "TE20", group: "Takaful", label: "Takaful Endowment (20 Years)", term: 20, takaful: true, disabled: true, bonus: null },
  { id: "TE15", group: "Takaful", label: "Takaful Endowment (15 Years)", term: 15, takaful: true, disabled: true, bonus: null },
  { id: "TGOLD", group: "Takaful", label: "Takaful Golden Endowment", term: null, takaful: true, disabled: true, bonus: null },
];

export const MIN_AGE = 20, MAX_AGE = 60, MIN_SUM = 100000, MAX_SUM = 100000000;
const DISCOUNT_FROM = 300000, DISCOUNT = 0.5, POLICY_FEE = 100;

export const rateFor = (planId, age) => RATES[age]?.[planId] ?? null;

export function illustrate({ name, age, planId, sum, year = new Date().getFullYear() }) {
  const clean = String(name || "").trim();
  if (clean.length < 2) throw new Error("Please enter the client's name.");
  const a = Number(age), s = Number(sum);
  if (!Number.isInteger(a) || a < MIN_AGE || a > MAX_AGE) throw new Error(`Age must be a whole number from ${MIN_AGE} to ${MAX_AGE}.`);
  if (!Number.isFinite(s) || s < MIN_SUM || s > MAX_SUM) throw new Error("Sum assured must be between Rs 100,000 and Rs 10 crore.");
  const plan = PLANS.find((p) => p.id === planId);
  if (!plan || plan.disabled) throw new Error("Please choose an available plan.");
  const tableRate = rateFor(plan.id, a);
  if (tableRate === null) throw new Error(`${plan.label} has no rate for age ${a}. Try another plan.`);

  const discounted = s >= DISCOUNT_FROM;
  const rate = discounted ? Math.max(0, tableRate - DISCOUNT) : tableRate;
  const per = s / 1000;
  const premium = Math.round(rate * per + POLICY_FEE);

  let bonus = null;
  if (plan.bonus) {
    const rows = plan.bonus.bands.map((b) => {
      const years = b.to - b.from + 1, perYear = Math.round(b.rate * per);
      return { kind: "band", from: b.from, to: b.to, label: `Years ${b.from}–${b.to}`, perYear, years, total: Math.round(b.rate * per * years) };
    });
    const t = plan.bonus.terminal;
    if (t) rows.push({ kind: "terminal", label: "Terminal bonus (at maturity)", perYear: Math.round(t.rate * per), years: t.years, total: Math.round(t.rate * per * t.years) });
    const loyalty = Math.round(plan.bonus.loyalty * per);
    rows.push({ kind: "loyalty", label: "Loyalty terminal bonus (at maturity)", perYear: loyalty, years: 1, total: loyalty });
    if (plan.bonus.special) {
      const sp = Math.round(rows.reduce((x, r) => x + r.total, 0) * plan.bonus.special);
      rows.push({ kind: "special", label: "One-time special bonus (50%)", perYear: sp, years: 1, total: sp });
    }
    const total = rows.reduce((x, r) => x + r.total, 0);
    bonus = { rows, total, maturity: s + total };
  }

  // Plain-language outlook: premium spread out, pay vs get, and a timeline of the policy
  const maturityYear = plan.term ? year + plan.term : null;
  const outlook = {
    perMonth: Math.round(premium / 12),
    perDay: Math.round(premium / 365),
    maturityYear,
    ageAtMaturity: plan.term ? a + plan.term : null,
    payYears: plan.payYears || null,
    totalPaid: plan.payYears ? premium * plan.payYears : null,
    timeline: [],
  };
  if (bonus && plan.term) {
    outlook.timeline.push({ kind: "today", year, age: a, title: "Today", amount: s, caption: "life cover starts" });
    let soFar = 0;
    plan.bonus.bands.forEach((b, i) => {
      soFar += bonus.rows[i].total;
      if (b.to < plan.term) outlook.timeline.push({ kind: "year", atYear: b.to, year: year + b.to, age: a + b.to, title: `Year ${b.to}`, amount: soFar, caption: "bonus so far" });
    });
    outlook.timeline.push({ kind: "maturity", year: maturityYear, age: a + plan.term, title: "Maturity", amount: bonus.maturity, caption: "maturity value" });
  }

  return {
    name: clean, age: a, plan, sum: s, premium, discounted, bonus, outlook,
  };
}

export const rs = (n) => "Rs " + Math.round(n).toLocaleString("en-US");
