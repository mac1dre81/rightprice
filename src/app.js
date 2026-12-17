import {
  CREATOR_PRESETS,
  CURRENCIES,
  calculateQuote,
  formatMoney,
} from './calculator.js';
import { generateCounterEmail } from './templates.js';

/**
 * Paste your affiliate/referral link (e.g., Hello Bonsai, HoneyBook, or Moxie) here.
 * Example: 'https://www.hellobonsai.com/?fp_ref=yourcode'
 */
const PARTNER_URL = '';

const DEFAULT_STATE = {
  currency: 'USD',
  baseRate: 450,
  deliverableCount: 1,
  hookVariations: 0,
  rawFootage: false,
  usageDuration: '90d',
  whitelisting: false,
  exclusivity: 'none',
  rush: 'none',
  brandOffer: '',
  brandName: '',
  creatorName: '',
  deliverableName: 'UGC video',
  tone: 'collaborative',
  activePreset: 'ugc_pro',
};

let state = { ...DEFAULT_STATE };

// DOM References
const els = {
  currencySelect: document.getElementById('currencySelect'),
  currencyPrefix: document.getElementById('currencyPrefix'),
  offerCurrencyPrefix: document.getElementById('offerCurrencyPrefix'),
  presetPills: document.getElementById('presetPills'),
  baseRateInput: document.getElementById('baseRateInput'),
  deliverableCountInput: document.getElementById('deliverableCountInput'),
  hookVariationsInput: document.getElementById('hookVariationsInput'),
  rawFootageToggle: document.getElementById('rawFootageToggle'),
  usageDurationSelect: document.getElementById('usageDurationSelect'),
  whitelistingToggle: document.getElementById('whitelistingToggle'),
  exclusivitySelect: document.getElementById('exclusivitySelect'),
  rushSelect: document.getElementById('rushSelect'),
  brandOfferInput: document.getElementById('brandOfferInput'),
  brandNameInput: document.getElementById('brandNameInput'),
  creatorNameInput: document.getElementById('creatorNameInput'),
  deliverableNameInput: document.getElementById('deliverableNameInput'),
  quoteTotal: document.getElementById('quoteTotal'),
  anchorHigh: document.getElementById('anchorHigh'),
  walkAwayFloor: document.getElementById('walkAwayFloor'),
  rightsSharePct: document.getElementById('rightsSharePct'),
  splitProdBar: document.getElementById('splitProdBar'),
  splitRightsBar: document.getElementById('splitRightsBar'),
  offerGapBanner: document.getElementById('offerGapBanner'),
  warningsList: document.getElementById('warningsList'),
  lineItemsList: document.getElementById('lineItemsList'),
  toneTabs: document.getElementById('toneTabs'),
  emailPreview: document.getElementById('emailPreview'),
  copyEmailBtn: document.getElementById('copyEmailBtn'),
  printBtn: document.getElementById('printBtn'),
  resetBtn: document.getElementById('resetBtn'),
  partnerCtaBtn: document.getElementById('partnerCtaBtn'),
  partnerQuoteAmount: document.getElementById('partnerQuoteAmount'),
  outputTabs: document.getElementById('outputTabs'),
  goToEmailBtn: document.getElementById('goToEmailBtn'),
  openPartnerTabBtn: document.getElementById('openPartnerTabBtn'),
  estHoursInput: document.getElementById('estHoursInput'),
  estHourlyInput: document.getElementById('estHourlyInput'),
  estExpensesInput: document.getElementById('estExpensesInput'),
};

function switchOutputView(viewName) {
  document.querySelectorAll('#outputTabs .output-tab').forEach((tab) => {
    const active = tab.dataset.view === viewName;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  ['quote', 'email', 'partner'].forEach((name) => {
    const el = document.getElementById(`view-${name}`);
    if (el) el.classList.toggle('hidden', name !== viewName);
  });
}

function syncInputsFromState() {
  els.currencySelect.value = state.currency;
  els.baseRateInput.value = state.baseRate;
  els.deliverableCountInput.value = state.deliverableCount;
  els.hookVariationsInput.value = state.hookVariations;
  els.rawFootageToggle.checked = state.rawFootage;
  els.usageDurationSelect.value = state.usageDuration;
  els.whitelistingToggle.checked = state.whitelisting;
  els.exclusivitySelect.value = state.exclusivity;
  els.rushSelect.value = state.rush;
  els.brandOfferInput.value = state.brandOffer;
  els.brandNameInput.value = state.brandName;
  els.creatorNameInput.value = state.creatorName;
  els.deliverableNameInput.value = state.deliverableName;

  document.querySelectorAll('#presetPills .pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === state.activePreset);
  });

  document.querySelectorAll('#toneTabs .tone-tab').forEach((tab) => {
    const isActive = tab.dataset.tone === state.tone;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });
}

function render() {
  const currInfo = CURRENCIES[state.currency] || CURRENCIES.USD;
  els.currencyPrefix.textContent = currInfo.symbol;
  els.offerCurrencyPrefix.textContent = currInfo.symbol;

  const quote = calculateQuote(state);

  // Totals & anchors
  const totalFormatted = formatMoney(quote.total, quote.currency);
  els.quoteTotal.textContent = totalFormatted;
  if (els.partnerQuoteAmount) els.partnerQuoteAmount.textContent = totalFormatted;
  els.anchorHigh.textContent = formatMoney(quote.anchorHigh, quote.currency);
  els.walkAwayFloor.textContent = formatMoney(quote.walkAwayFloor, quote.currency);
  els.rightsSharePct.textContent = `${quote.rightsSharePct}%`;

  const prodPct = Math.max(0, 100 - quote.rightsSharePct);
  els.splitProdBar.style.width = `${prodPct}%`;
  els.splitRightsBar.style.width = `${quote.rightsSharePct}%`;

  // Offer comparison banner
  const offerVal = Number(state.brandOffer);
  if (state.brandOffer !== '' && !Number.isNaN(offerVal) && offerVal >= 0) {
    const diff = quote.total - offerVal;
    els.offerGapBanner.classList.remove('hidden', 'underpaid', 'fair');
    if (diff > 0) {
      els.offerGapBanner.classList.add('underpaid');
      els.offerGapBanner.textContent = `You're leaving ${formatMoney(diff, quote.currency)} on the table compared to standard usage & licensing rates.`;
    } else {
      els.offerGapBanner.classList.add('fair');
      els.offerGapBanner.textContent = `Brand's offer meets or exceeds your recommended package by ${formatMoney(Math.abs(diff), quote.currency)}.`;
    }
  } else {
    els.offerGapBanner.classList.add('hidden');
  }

  // Warnings
  els.warningsList.innerHTML = '';
  quote.warnings.forEach((w) => {
    const div = document.createElement('div');
    div.className = `warning-box ${w.level}`;
    const title = document.createElement('strong');
    title.textContent = w.title;
    const msg = document.createElement('span');
    msg.textContent = w.message;
    div.append(title, msg);
    els.warningsList.appendChild(div);
  });

  // Line items
  els.lineItemsList.innerHTML = '';
  quote.lineItems.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'line-item';

    const left = document.createElement('div');
    const title = document.createElement('span');
    title.className = 'line-item-title';
    title.textContent = item.label;
    const detail = document.createElement('span');
    detail.className = 'line-item-detail';
    detail.textContent = item.detail;
    left.append(title, detail);

    const amount = document.createElement('span');
    amount.className = 'line-item-amount';
    amount.textContent = formatMoney(item.amount, quote.currency);

    li.append(left, amount);
    els.lineItemsList.appendChild(li);
  });

  // Email preview
  els.emailPreview.value = generateCounterEmail(quote, {
    tone: state.tone,
    brandName: state.brandName,
    creatorName: state.creatorName,
    deliverableName: state.deliverableName,
    brandOffer: state.brandOffer,
  });
}

function bindEvents() {
  els.currencySelect.addEventListener('change', (e) => {
    state.currency = e.target.value;
    render();
  });

  els.presetPills.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    const presetKey = btn.dataset.preset;
    const preset = CREATOR_PRESETS[presetKey];
    if (!preset) return;
    state.activePreset = presetKey;
    state.baseRate = preset.baseRate;
    syncInputsFromState();
    render();
  });

  els.baseRateInput.addEventListener('input', (e) => {
    state.baseRate = e.target.value;
    state.activePreset = '';
    document.querySelectorAll('#presetPills .pill').forEach((p) => p.classList.remove('active'));
    render();
  });

  els.deliverableCountInput.addEventListener('input', (e) => {
    state.deliverableCount = e.target.value;
    render();
  });

  els.hookVariationsInput.addEventListener('input', (e) => {
    state.hookVariations = e.target.value;
    render();
  });

  els.rawFootageToggle.addEventListener('change', (e) => {
    state.rawFootage = e.target.checked;
    render();
  });

  els.usageDurationSelect.addEventListener('change', (e) => {
    state.usageDuration = e.target.value;
    render();
  });

  els.whitelistingToggle.addEventListener('change', (e) => {
    state.whitelisting = e.target.checked;
    render();
  });

  els.exclusivitySelect.addEventListener('change', (e) => {
    state.exclusivity = e.target.value;
    render();
  });

  els.rushSelect.addEventListener('change', (e) => {
    state.rush = e.target.value;
    render();
  });

  els.brandOfferInput.addEventListener('input', (e) => {
    state.brandOffer = e.target.value;
    render();
  });

  els.brandNameInput.addEventListener('input', (e) => {
    state.brandName = e.target.value;
    render();
  });

  els.creatorNameInput.addEventListener('input', (e) => {
    state.creatorName = e.target.value;
    render();
  });

  els.deliverableNameInput.addEventListener('input', (e) => {
    state.deliverableName = e.target.value;
    render();
  });

  els.toneTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.tone-tab');
    if (!tab) return;
    state.tone = tab.dataset.tone;
    syncInputsFromState();
    render();
  });

  els.copyEmailBtn.addEventListener('click', async () => {
    const text = els.emailPreview.value;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      els.emailPreview.select();
      document.execCommand('copy');
    }
    const original = els.copyEmailBtn.textContent;
    els.copyEmailBtn.textContent = 'Copied!';
    setTimeout(() => {
      els.copyEmailBtn.textContent = original;
    }, 1800);
  });

  els.printBtn.addEventListener('click', () => {
    window.print();
  });

  els.resetBtn.addEventListener('click', () => {
    state = { ...DEFAULT_STATE };
    syncInputsFromState();
    switchOutputView('quote');
    render();
  });

  els.outputTabs?.addEventListener('click', (e) => {
    const tab = e.target.closest('.output-tab');
    if (tab?.dataset.view) switchOutputView(tab.dataset.view);
  });

  els.goToEmailBtn?.addEventListener('click', () => {
    switchOutputView('email');
  });

  const applyHoursEstimate = () => {
    const hrs = Math.max(0, Number(els.estHoursInput?.value) || 0);
    const rate = Math.max(0, Number(els.estHourlyInput?.value) || 0);
    const exp = Math.max(0, Number(els.estExpensesInput?.value) || 0);
    state.baseRate = Math.round(hrs * rate + exp);
    state.activePreset = '';
    els.baseRateInput.value = state.baseRate;
    document.querySelectorAll('#presetPills .pill').forEach((p) => p.classList.remove('active'));
    render();
  };

  els.estHoursInput?.addEventListener('input', applyHoursEstimate);
  els.estHourlyInput?.addEventListener('input', applyHoursEstimate);
  els.estExpensesInput?.addEventListener('input', applyHoursEstimate);

  els.openPartnerTabBtn?.addEventListener('click', () => {
    switchOutputView('partner');
  });

  if (PARTNER_URL) {
    els.partnerCtaBtn.href = PARTNER_URL;
  } else {
    els.partnerCtaBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      alert(
        'Partner setup tip: Sign up for Hello Bonsai, HoneyBook, or Moxie affiliate program, then paste your referral link into PARTNER_URL in src/app.js.'
      );
    });
  }
}

syncInputsFromState();
bindEvents();
render();
