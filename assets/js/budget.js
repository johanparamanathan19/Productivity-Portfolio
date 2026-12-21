/**
 * Where a month's pay goes — the arithmetic behind the home page dashboard.
 *
 * Pure functions over a My Numbers profile (assets/js/profile.js). Nothing
 * here touches the page or decides wording; dashboard.js does that.
 */

import { isBlank, niceTotal } from './profile.js';
import { INDEFINITE, evaluate as evaluateRunway } from '../../tools/runway/js/model.js';

/** The 50/30/20 rule of thumb, as shares of take-home pay. */
export const RULE = { must: 50, nice: 30, saving: 20 };

/** The minimum most emergency-fund advice names, and the runway tool uses. */
export const CASH_TARGET_MONTHS = 3;

/** Below this share of pay, a leftover is rounding rather than a question. */
const LEFTOVER_WORTH_NAMING = 10;

const num = (value) => Number(value) || 0;

/** Months the cash would cover, by the runway tool's own maths. Null if unknown. */
function cashMonths(p) {
  if (isBlank(p.savings)) return null;
  if (num(p.savings) === 0) return 0;
  const r = evaluateRunway(
    {
      savings: num(p.savings), essentials: num(p.essentials), debtPayments: num(p.debt),
      income: num(p.income), monthlySaving: num(p.saving), incomeWhileOff: 0,
    },
    {
      savings: true, essentials: !isBlank(p.essentials),
      income: !isBlank(p.income), monthlySaving: !isBlank(p.saving),
    },
  );
  return r.ready ? r.months : null;
}

/** @returns {{ready: false} | object} not ready until there is some pay to divide */
export function summarise(profile) {
  const income = num(profile?.income);
  if (income <= 0) return { ready: false };

  const must = num(profile.essentials) + num(profile.debt);
  const nice = niceTotal(profile);
  const saving = num(profile.saving);
  // To the cent, so 0.1 + 0.2 never reads as money going missing.
  const left = Math.round((income - must - nice - saving) * 100) / 100;
  const share = (n) => (n / income) * 100;

  return {
    ready: true,
    income,
    must,
    nice,
    saving,
    unaccounted: Math.max(0, left),
    over: Math.max(0, -left),
    shares: { must: share(must), nice: share(nice), saving: share(saving), unaccounted: share(Math.max(0, left)) },
    yearlySaving: saving * 12,
    cashMonths: cashMonths(profile),
    debt: num(profile.debt),
    missing: ['essentials', 'saving'].filter((f) => isBlank(profile[f])),
  };
}

/** The one thing to look at next. The first that applies wins. */
export function nextStep(b) {
  if (b.over > 0) return 'over';
  if (b.missing.length) return 'missing';
  if (b.cashMonths === null) return 'cash-unknown';
  if (b.cashMonths !== INDEFINITE && b.cashMonths < CASH_TARGET_MONTHS) return 'cash-low';
  if (b.debt > 0) return 'debt';
  if (b.shares.unaccounted >= LEFTOVER_WORTH_NAMING) return 'unaccounted';
  return 'future';
}
