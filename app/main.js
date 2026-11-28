// Deal Lantern — wiring the page together.
//
// One job: read the shopper's choices (from the toolbar and from the
// address bar), ask filters.js for the deals to show, and ask render.js
// to draw them. It also handles the #/deal/<id> detail route.

import { CATEGORIES, DEALS, STORES } from './deals.js';
import { applyChoices, dealStats, emptyChoices, money } from './filters.js';
import { renderDetail, renderGrid } from './render.js';

const grid = document.getElementById('grid');
const detail = document.getElementById('detail');
const countLine = document.getElementById('count-line');
const statsLine = document.getElementById('stats-line');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const storeSelect = document.getElementById('store');
const discountSelect = document.getElementById('discount');
const sortSelect = document.getElementById('sort');

const choices = emptyChoices();

function fillOptions(select, values) {
  select.innerHTML = values
    .map((v) => '<option value="' + v + '">' + v + '</option>')
    .join('');
}

fillOptions(categorySelect, CATEGORIES);
fillOptions(storeSelect, STORES);

// Read the starting choices from the address bar so a link can open a
// filtered view (for example ?cat=TVs or ?q=OLED).
function readParams() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  if (q) choices.query = q;
  const cat = params.get('cat');
  if (cat && CATEGORIES.includes(cat)) choices.category = cat;
  const store = params.get('store');
  if (store && STORES.includes(store)) choices.store = store;
  const min = Number(params.get('min'));
  if (Number.isFinite(min) && min > 0) choices.minDiscount = min;
  const sort = params.get('sort');
  if (sort && ['best', 'discount', 'saving', 'price'].includes(sort)) choices.sort = sort;
}

function syncToolbar() {
  searchInput.value = choices.query;
  categorySelect.value = choices.category;
  storeSelect.value = choices.store;
  discountSelect.value = String(choices.minDiscount);
  sortSelect.value = choices.sort;
}

function updateStats() {
  const all = dealStats(DEALS);
  statsLine.textContent =
    DEALS.length +
    ' verified deals · average discount ' +
    all.avgDiscount +
    '% · ' +
    all.newLows +
    ' new lows · ' +
    money(all.totalSaving) +
    ' total saving if you bought one of each';
}

function showList() {
  const list = applyChoices(choices);
  renderGrid(grid, list);
  grid.hidden = false;
  detail.hidden = true;
  detail.innerHTML = '';
  const stats = dealStats(list);
  countLine.textContent =
    'Showing ' +
    stats.total +
    ' of ' +
    DEALS.length +
    ' deals' +
    (choices.query ? ' for \u201c' + choices.query + '\u201d' : '') +
    '.';
  updateStats();
}

function showDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    showList();
    return;
  }
  const siblings = DEALS.filter((d) => d.category === deal.category);
  renderDetail(detail, deal, siblings);
  detail.hidden = false;
  grid.hidden = true;
  countLine.textContent = deal.name + ' — ' + deal.store + '.';
  updateStats();
  window.scrollTo(0, 0);
}

function route() {
  const hash = window.location.hash;
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) showDetail(match[1]);
  else showList();
}

function refresh() {
  const params = new URLSearchParams();
  if (choices.query) params.set('q', choices.query);
  if (choices.category !== 'All') params.set('cat', choices.category);
  if (choices.store !== 'All') params.set('store', choices.store);
  if (choices.minDiscount > 0) params.set('min', String(choices.minDiscount));
  if (choices.sort !== 'best') params.set('sort', choices.sort);
  const suffix = params.toString();
  const next = window.location.pathname + (suffix ? '?' + suffix : '') + window.location.hash;
  window.history.replaceState(null, '', next);
  route();
}

searchInput.addEventListener('input', () => {
  choices.query = searchInput.value;
  refresh();
});
categorySelect.addEventListener('change', () => {
  choices.category = categorySelect.value;
  refresh();
});
storeSelect.addEventListener('change', () => {
  choices.store = storeSelect.value;
  refresh();
});
discountSelect.addEventListener('change', () => {
  choices.minDiscount = Number(discountSelect.value);
  refresh();
});
sortSelect.addEventListener('change', () => {
  choices.sort = sortSelect.value;
  refresh();
});
document.getElementById('clear-filters').addEventListener('click', () => {
  Object.assign(choices, emptyChoices());
  syncToolbar();
  refresh();
});

window.addEventListener('hashchange', route);

readParams();
syncToolbar();
route();
