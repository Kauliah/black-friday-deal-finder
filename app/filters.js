// Deal Lantern — filtering and sorting for the deal list.
//
// One job: take the raw deals and the shopper's current choices and hand
// back the deals to show, in the order to show them. It knows nothing
// about the page; render.js does the drawing.

import { DEALS } from './deals.js';

// The discount of a deal, as a whole-number percent, computed from the
// two prices so it can never disagree with them.
export function discountPct(deal) {
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savedAmount(deal) {
  return deal.usual - deal.sale;
}

// How strongly a deal reads, for sorting by verdict first.
const VERDICT_RANK = { 'new-low': 0, strong: 1, good: 2, routine: 3 };

export function verdictRank(deal) {
  return VERDICT_RANK[deal.verdict] ?? 3;
}

export function money(n) {
  const cents = Math.round(n * 100) % 100;
  const whole = Math.floor(n);
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return cents === 0 ? '$' + grouped : '$' + grouped + '.' + String(cents).padStart(2, '0');
}

// The shopper's current choices. `query` is free text, `category` and
// `store` are single picks, `minDiscount` is a percent floor, and `sort`
// is one of: best, discount, saving, price.
export function emptyChoices() {
  return { query: '', category: 'All', store: 'All', minDiscount: 0, sort: 'best' };
}

export function applyChoices(choices) {
  const q = choices.query.trim().toLowerCase();
  let list = DEALS.filter((deal) => {
    if (choices.category !== 'All' && deal.category !== choices.category) return false;
    if (choices.store !== 'All' && deal.store !== choices.store) return false;
    if (discountPct(deal) < choices.minDiscount) return false;
    if (q) {
      const hay = (deal.name + ' ' + deal.brand + ' ' + deal.category + ' ' + deal.store).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const byDiscount = (a, b) => discountPct(b) - discountPct(a);
  const bySaving = (a, b) => savedAmount(b) - savedAmount(a);
  const byPrice = (a, b) => a.sale - b.sale;
  if (choices.sort === 'discount') list = [...list].sort(byDiscount);
  else if (choices.sort === 'saving') list = [...list].sort(bySaving);
  else if (choices.sort === 'price') list = [...list].sort(byPrice);
  else {
    list = [...list].sort(
      (a, b) => verdictRank(a) - verdictRank(b) || discountPct(b) - discountPct(a),
    );
  }
  return list;
}

// Totals for the stats strip: how many deals, the average discount, how
// many are new lows, and what one of each would save in total.
export function dealStats(list) {
  const total = list.length;
  const avgDiscount =
    total === 0 ? 0 : Math.round(list.reduce((sum, d) => sum + discountPct(d), 0) / total);
  const newLows = list.filter((d) => d.verdict === 'new-low').length;
  const totalSaving = list.reduce((sum, d) => sum + savedAmount(d), 0);
  return { total, avgDiscount, newLows, totalSaving };
}
