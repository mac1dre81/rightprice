# RightPrice — Creator & UGC Usage-Rights Quote Calculator

A zero-backend, $0-to-host web app that calculates creator & UGC brand deal quotes (including **paid ad usage rights**, **whitelisting/Spark Ads**, **exclusivity**, **raw footage**, and **rush fees**) and generates a 1-click counter-offer email.

Includes the complete **`/vault`** digital product folder ready to zip and sell for **$19** on Gumroad or Lemon Squeezy.

---

## Project Structure

- `index.html` — Responsive UI & printable PDF rate card layout
- `styles.css` — Clean editorial SaaS styling + `@media print` rules
- `src/calculator.js` — Deterministic pricing engine, anchors, and rights warnings
- `src/templates.js` — 3-tone counter-offer email generator
- `src/app.js` — DOM bindings & `CHECKOUT_URL` config
- `vault/` — Ready-to-sell digital product (`01_Negotiation_Scripts.md`, `02_UGC_Sponsorship_Agreement_Template.md`, `03_Brand_Deal_and_Renewal_Tracker.csv`)

---

## $0 Launch Checklist

1. **Create your digital product ($0/mo):**
   - Zip the `vault/` folder (or export the `.md` files to PDF).
   - Upload to **Gumroad** or **Lemon Squeezy** at **$19**.
   - Copy your checkout link and paste it into `CHECKOUT_URL` at the top of `src/app.js`.
2. **Deploy the web app ($0/mo):**
   - Drag-and-drop this folder into **Cloudflare Pages**, **Netlify**, or push to **GitHub Pages** / **Vercel**. No build step required.
3. **Get your first users for free:**
   - Record a 30-second TikTok / Reel: *"Brands are scamming creators on 'usage rights'. I built a free calculator that prices whitelisting & exclusivity and writes your counter-offer email."*
   - Share in `r/UGCcreators`, `r/influencermarketing`, and creator Discord/Facebook groups.
