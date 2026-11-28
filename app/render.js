// Deal Lantern — rendering the deal list and the deal detail page.
//
// One job: turn deals into HTML and put it on the page. It never fetches
// anything and never changes the data; filters.js decides what to show.

import { CHECKED_DAY, VERDICT_LABELS } from './deals.js';
import { discountPct, money, savedAmount } from './filters.js';

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// A small coloured tag for the deal's verdict, with a symbol so the
// meaning reads even without the colour.
function verdictTag(deal) {
  const marks = { 'new-low': '★', strong: '▲', good: '●', routine: '○' };
  return (
    '<span class="verdict verdict-' +
    deal.verdict +
    '">' +
    (marks[deal.verdict] || '●') +
    ' ' +
    VERDICT_LABELS[deal.verdict] +
    '</span>'
  );
}

// One deal card: product, store, sale price, usual price, discount,
// saving, verdict with its evidence, check time and source, store link.
export function dealCard(deal) {
  const pct = discountPct(deal);
  return (
    '<article class="card" data-id="' +
    deal.id +
    '">' +
    '<div class="card-top"><span class="chip">' +
    escapeHtml(deal.category) +
    '</span><span class="store">' +
    escapeHtml(deal.store) +
    '</span></div>' +
    '<h3 class="card-name"><a href="#/deal/' +
    deal.id +
    '">' +
    escapeHtml(deal.name) +
    '</a></h3>' +
    '<p class="card-blurb">' +
    escapeHtml(deal.blurb) +
    '</p>' +
    '<div class="price-row">' +
    '<span class="sale">' +
    money(deal.sale) +
    '</span>' +
    '<span class="usual"><s>' +
    money(deal.usual) +
    '</s></span>' +
    '<span class="pct">−' +
    pct +
    '%</span>' +
    '</div>' +
    '<p class="saving">You save ' +
    money(savedAmount(deal)) +
    '</p>' +
    verdictTag(deal) +
    '<p class="evidence">' +
    escapeHtml(deal.verdictNote) +
    '</p>' +
    '<p class="checked">Checked ' +
    CHECKED_DAY +
    ' · via ' +
    escapeHtml(deal.source) +
    '</p>' +
    '<div class="card-actions">' +
    '<a class="btn-store" href="' +
    deal.url +
    '" target="_blank" rel="noopener">See it at ' +
    escapeHtml(deal.store) +
    ' ↗</a>' +
    '<a class="btn-detail" href="#/deal/' +
    deal.id +
    '">Details</a>' +
    '</div>' +
    '</article>'
  );
}

export function renderGrid(container, list) {
  if (list.length === 0) {
    container.innerHTML =
      '<p class="empty">No deals match those choices. Try a wider search or clear a filter.</p>';
    return;
  }
  container.innerHTML = list.map(dealCard).join('');
}

// The detail page for one deal: everything the card shows, plus the
// full evidence note and the other deals in the same category.
export function renderDetail(container, deal, siblings) {
  const pct = discountPct(deal);
  const others = siblings
    .filter((d) => d.id !== deal.id)
    .slice(0, 4)
    .map(
      (d) =>
        '<li><a href="#/deal/' +
        d.id +
        '">' +
        escapeHtml(d.name) +
        '</a> — <strong>' +
        money(d.sale) +
        '</strong> at ' +
        escapeHtml(d.store) +
        ' (−' +
        discountPct(d) +
        '%)</li>',
    )
    .join('');
  container.innerHTML =
    '<p class="back"><a href="#/">← All deals</a></p>' +
    '<article class="detail">' +
    '<div class="card-top"><span class="chip">' +
    escapeHtml(deal.category) +
    '</span><span class="store">' +
    escapeHtml(deal.store) +
    '</span></div>' +
    '<h2>' +
    escapeHtml(deal.name) +
    '</h2>' +
    '<p class="card-blurb">' +
    escapeHtml(deal.blurb) +
    '</p>' +
    '<div class="price-row big">' +
    '<span class="sale">' +
    money(deal.sale) +
    '</span>' +
    '<span class="usual"><s>' +
    money(deal.usual) +
    '</s></span>' +
    '<span class="pct">−' +
    pct +
    '%</span>' +
    '</div>' +
    '<p class="saving">You save ' +
    money(savedAmount(deal)) +
    ' off the usual price of ' +
    money(deal.usual) +
    '.</p>' +
    verdictTag(deal) +
    '<p class="evidence">' +
    escapeHtml(deal.verdictNote) +
    '</p>' +
    '<p class="checked">Price checked ' +
    CHECKED_DAY +
    ' — read at the store or in a deals roundup that names the store: ' +
    escapeHtml(deal.source) +
    '.</p>' +
    '<p class="checked">The store link opens the store\u2019s listing for this exact product. Prices can change during the sale — check the store page before you buy.</p>' +
    '<div class="card-actions">' +
    '<a class="btn-store" href="' +
    deal.url +
    '" target="_blank" rel="noopener">See it at ' +
    escapeHtml(deal.store) +
    ' ↗</a>' +
    '</div>' +
    '</article>' +
    '<section class="siblings"><h3>More in ' +
    escapeHtml(deal.category) +
    '</h3><ul>' +
    others +
    '</ul></section>';
}
