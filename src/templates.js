import { formatMoney } from './calculator.js';

/**
 * Generates a ready-to-send brand deal quote or counter-offer email
 * based on the calculated breakdown and selected tone.
 */
export function generateCounterEmail(quote, options = {}) {
  const {
    tone = 'collaborative',
    brandName = '[Brand Name]',
    creatorName = '[Your Name]',
    deliverableName = 'short-form video',
    brandOffer = 0,
  } = options;

  const brand = brandName.trim() || '[Brand Name]';
  const creator = creatorName.trim() || '[Your Name]';
  const asset = deliverableName.trim() || 'short-form video';
  const curr = quote.currency;

  const bulletLines = quote.lineItems
    .map((item) => `• ${item.label}: ${formatMoney(item.amount, curr)} (${item.detail})`)
    .join('\n');

  const totalStr = formatMoney(quote.total, curr);
  const anchorStr = formatMoney(quote.anchorHigh, curr);
  const offerNum = Number(brandOffer) || 0;

  if (tone === 'budget_pushback') {
    const offerNote =
      offerNum > 0 && offerNum < quote.total
        ? `I appreciate the ${formatMoney(offerNum, curr)} offer, though at that budget I wouldn't be able to include the full licensing and usage rights requested.`
        : `To keep everything within a tighter budget, we can adjust the scope rather than cutting my production rate.`;

    return `Subject: ${brand} x ${creator} — Scope & Rate Options

Hi ${brand} team,

Thanks so much for reaching out—I'd love to collaborate on this ${asset} campaign!

${offerNote}

Here is the itemized breakdown for the full requested scope:
${bulletLines}
• Total Package: ${totalStr}

If ${totalStr} is above your current budget, here are two easy ways we can make this work:
1. Keep the ${formatMoney(quote.productionTotal, curr)} production scope for organic posting only (removing paid ad usage/exclusivity for now), with an option to add paid usage later.
2. Start with a 30-day usage test instead of a longer buyout.

Let me know which option works best for your team and I'll send over the agreement!

Best,
${creator}`;
  }

  if (tone === 'firm') {
    return `Subject: Rate Breakdown & Usage Terms — ${brand} x ${creator}

Hi ${brand} team,

Thank you for the brief! Based on the deliverables and licensing terms requested, my rate for this project is ${anchorStr} (standard package rate: ${totalStr}).

Here is the itemized breakdown:
${bulletLines}

Total: ${totalStr} (valid for 14 days; 50% deposit upon signing, 50% net-15 upon delivery).

Please confirm if these terms work on your end and I will lock in the production dates on my calendar.

Best regards,
${creator}`;
  }

  // Default: collaborative
  return `Subject: ${brand} x ${creator} — Campaign Quote & Breakdown

Hi ${brand} team,

Excited about the opportunity to work together on this ${asset} campaign! I put together a transparent breakdown based on the deliverables and usage rights you're looking for:

${bulletLines}

Total Investment: ${totalStr}

This includes scripting, filming, editing, 1 round of minor revisions, and the licensing terms listed above. If you'd like to adjust the usage window or add extra hook variations for A/B testing, I'm happy to tailor the package.

Would you like me to send over the agreement so we can lock in a delivery date?

Best,
${creator}`;
}
