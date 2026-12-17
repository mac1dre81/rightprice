/**
 * RightPrice — Creator & UGC Usage-Rights Pricing Engine
 * Pure, deterministic calculation module with zero external dependencies.
 */

export const CURRENCIES = {
  USD: { symbol: '$', code: 'USD' },
  EUR: { symbol: '€', code: 'EUR' },
  GBP: { symbol: '£', code: 'GBP' },
  CAD: { symbol: 'CA$', code: 'CAD' },
  AUD: { symbol: 'A$', code: 'AUD' },
};

export const CREATOR_PRESETS = {
  ugc_starter: { label: 'UGC Starter (0–6 mo)', baseRate: 250, unitLabel: 'UGC Video' },
  ugc_pro: { label: 'UGC Pro (Proven ROAS)', baseRate: 450, unitLabel: 'UGC Video' },
  micro_organic: { label: 'Organic Creator (10k–50k)', baseRate: 600, unitLabel: 'Dedicated Post/Reel' },
  mid_organic: { label: 'Mid-Tier Creator (50k–250k)', baseRate: 1500, unitLabel: 'Dedicated Post/Reel' },
  newsletter: { label: 'Newsletter / Substack (5k–25k)', baseRate: 400, unitLabel: 'Dedicated Sponsor Slot' },
};

export const USAGE_TIERS = {
  none: { label: 'Organic only (No paid ads)', multiplier: 0, shortLabel: 'Organic Only' },
  '30d': { label: '30-Day Paid Ad Usage', multiplier: 0.25, shortLabel: '30 Days' },
  '90d': { label: '90-Day Paid Ad Usage', multiplier: 0.65, shortLabel: '90 Days' },
  '180d': { label: '6-Month Paid Ad Usage', multiplier: 1.1, shortLabel: '6 Months' },
  '365d': { label: '12-Month Paid Ad Usage', multiplier: 1.75, shortLabel: '12 Months' },
  perpetual: { label: 'Perpetual / In-Perpetuity', multiplier: 3.0, shortLabel: 'Perpetual (Buyout)' },
};

export const EXCLUSIVITY_TIERS = {
  none: { label: 'No exclusivity', multiplier: 0, shortLabel: 'None' },
  '30d': { label: '30-Day Category Exclusivity', multiplier: 0.3, shortLabel: '30 Days' },
  '90d': { label: '90-Day Category Exclusivity', multiplier: 0.75, shortLabel: '90 Days' },
  '180d': { label: '6-Month Category Exclusivity', multiplier: 1.4, shortLabel: '6 Months' },
};

export const RUSH_TIERS = {
  none: { label: 'Standard (5–7 business days)', multiplier: 0, shortLabel: 'Standard' },
  '72h': { label: 'Priority (72-hour turnaround)', multiplier: 0.25, shortLabel: '72h Rush' },
  '48h': { label: 'Express (24–48 hour turnaround)', multiplier: 0.4, shortLabel: '48h Express' },
};

/**
 * Formats a numeric amount into a clean currency string (rounded to nearest whole unit).
 */
export function formatMoney(amount, currencyCode = 'USD') {
  const curr = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const rounded = Math.round(Number(amount) || 0);
  return `${curr.symbol}${rounded.toLocaleString('en-US')}`;
}

/**
 * Rounds to nearest $5 for clean, professional-looking agency quotes.
 */
function roundToFive(value) {
  return Math.round(value / 5) * 5;
}

/**
 * Computes an itemized brand deal & usage-rights quote.
 * @param {Object} input
 * @returns {Object} Full quote breakdown, line items, negotiation anchors, and warnings.
 */
export function calculateQuote(input) {
  const baseRate = Math.max(0, Number(input.baseRate) || 0);
  const deliverableCount = Math.max(1, Math.min(20, Math.floor(Number(input.deliverableCount) || 1)));
  const hookVariations = Math.max(0, Math.min(20, Math.floor(Number(input.hookVariations) || 0)));
  const rawFootage = Boolean(input.rawFootage);
  const whitelisting = Boolean(input.whitelisting);

  const usageTier = USAGE_TIERS[input.usageDuration] || USAGE_TIERS.none;
  const exclusivityTier = EXCLUSIVITY_TIERS[input.exclusivity] || EXCLUSIVITY_TIERS.none;
  const rushTier = RUSH_TIERS[input.rush] || RUSH_TIERS.none;
  const currency = CURRENCIES[input.currency] ? input.currency : 'USD';

  // Volume discount applies gently on 3+ deliverables (10% off extra deliverables)
  const firstDeliverable = baseRate;
  const extraCount = deliverableCount - 1;
  const extraRate = deliverableCount >= 3 ? baseRate * 0.9 : baseRate;
  const deliverablesSubtotal = roundToFive(firstDeliverable + extraCount * extraRate);

  // Extra hooks (3-5s alternate openings) priced at 20% of single deliverable base each
  const hookUnitPrice = roundToFive(baseRate * 0.2);
  const hooksSubtotal = hookVariations * hookUnitPrice;

  const productionTotal = deliverablesSubtotal + hooksSubtotal;

  // Usage rights, whitelisting, exclusivity, raw footage, and rush are calculated against productionTotal
  const usageFee = roundToFive(productionTotal * usageTier.multiplier);
  const whitelistingFee = whitelisting ? roundToFive(productionTotal * 0.3) : 0;
  const rawFootageFee = rawFootage ? roundToFive(productionTotal * 0.4) : 0;
  const exclusivityFee = roundToFive(productionTotal * exclusivityTier.multiplier);
  const rushFee = roundToFive(productionTotal * rushTier.multiplier);

  const total = productionTotal + usageFee + whitelistingFee + rawFootageFee + exclusivityFee + rushFee;
  const rightsTotal = usageFee + whitelistingFee + rawFootageFee + exclusivityFee;

  // Negotiation anchors
  const anchorHigh = roundToFive(total * 1.15);
  const walkAwayFloor = roundToFive(Math.max(productionTotal, total * 0.82));

  const lineItems = [
    {
      label: `${deliverableCount}× Core Deliverable${deliverableCount > 1 ? 's' : ''}`,
      detail:
        deliverableCount >= 3
          ? `${formatMoney(baseRate, currency)} base + 10% bundle discount on extras`
          : `${formatMoney(baseRate, currency)} per asset (creation & editing)`,
      amount: deliverablesSubtotal,
      category: 'production',
    },
  ];

  if (hookVariations > 0) {
    lineItems.push({
      label: `${hookVariations}× Alternate Hook Variation${hookVariations > 1 ? 's' : ''}`,
      detail: `20% of base per 3–5s opening hook (${formatMoney(hookUnitPrice, currency)} each)`,
      amount: hooksSubtotal,
      category: 'production',
    });
  }

  if (usageFee > 0) {
    lineItems.push({
      label: usageTier.label,
      detail: `+${Math.round(usageTier.multiplier * 100)}% licensing fee for paid media usage`,
      amount: usageFee,
      category: 'rights',
    });
  }

  if (whitelistingFee > 0) {
    lineItems.push({
      label: 'Whitelisting / Spark Ads Access',
      detail: '+30% fee for running ads through creator handle',
      amount: whitelistingFee,
      category: 'rights',
    });
  }

  if (rawFootageFee > 0) {
    lineItems.push({
      label: 'Raw / Unedited Footage Buyout',
      detail: '+40% fee for source clips & project assets',
      amount: rawFootageFee,
      category: 'rights',
    });
  }

  if (exclusivityFee > 0) {
    lineItems.push({
      label: exclusivityTier.label,
      detail: `+${Math.round(exclusivityTier.multiplier * 100)}% opportunity-cost fee`,
      amount: exclusivityFee,
      category: 'rights',
    });
  }

  if (rushFee > 0) {
    lineItems.push({
      label: rushTier.label,
      detail: `+${Math.round(rushTier.multiplier * 100)}% expedited delivery surcharge`,
      amount: rushFee,
      category: 'service',
    });
  }

  // Actionable warnings so creators don't accidentally give away rights
  const warnings = [];
  if (input.usageDuration === 'perpetual') {
    warnings.push({
      level: 'danger',
      title: 'Perpetual Rights Warning',
      message:
        'Perpetual usage lets the brand run your likeness in paid ads forever. Counter with a 12-month renewable term unless they pay the full 3× buyout.',
    });
  }
  if (whitelisting && input.usageDuration === 'none') {
    warnings.push({
      level: 'warn',
      title: 'Whitelisting Usually Requires Paid Usage',
      message:
        'If a brand asks for Spark Ads or whitelisting, they are running paid ads. Select at least 30-day Paid Ad Usage above.',
    });
  }
  if (baseRate > 0 && baseRate < 150) {
    warnings.push({
      level: 'info',
      title: 'Low Base Rate Check',
      message:
        'Rates below $150 per video rarely cover scripting, filming, editing, and revisions. Consider raising your base rate.',
    });
  }

  return {
    currency,
    productionTotal,
    rightsTotal,
    usageFee,
    whitelistingFee,
    rawFootageFee,
    exclusivityFee,
    rushFee,
    total,
    anchorHigh,
    walkAwayFloor,
    rightsSharePct: total > 0 ? Math.round((rightsTotal / total) * 100) : 0,
    lineItems,
    warnings,
    meta: {
      usageShort: usageTier.shortLabel,
      exclusivityShort: exclusivityTier.shortLabel,
      rushShort: rushTier.shortLabel,
    },
  };
}
