# Brightboard: launch checklist

What's in this folder:

- `index.html`: the landing page
- `privacy.html`: the privacy policy (both app stores require one)
- `app/`: the app itself (Talk, My Day, Timer). It installs to the home screen and works offline.

## 1. Pick the final name (free)
1. Search the name on the App Store, on Google Play, and at tmsearch.uspto.gov.
2. Check that the .com (or .app) is available at Cloudflare Registrar or Porkbun.
3. To rename, find and replace `Brightboard` in these files:
   - `index.html`
   - `privacy.html`
   - `app/index.html`
   - `app/manifest.json`

## 2. Put it online (about $11 a year)
1. Buy the domain at **Cloudflare Registrar** (at cost, about $10–11 a year for a .com) or at **Porkbun**.
2. Create a free **Cloudflare Pages** account. Go to Workers & Pages → Create → Pages → **Upload assets**, and drag in this whole folder.
3. Under Custom domains, add your domain.
4. Open `yourdomain.com/app/` on your phone, then tap Share → **Add to Home Screen**.

The app only works offline once it's on a real https address, like the one Cloudflare gives you.

## 3. Before you share it
- In `privacy.html`, change the Contact section to your support email. A free Gmail like brightboard.help@gmail.com is fine.
- Whenever you change any file in `app/`, bump `VERSION` in `app/sw.js` (bb-v1 → bb-v2). Otherwise installed phones keep the old version.

## 4. App stores (later: $25 for Google, $99 a year for Apple)
1. Wrap the `app/` folder with **Capacitor** (capacitorjs.com), using `npx cap add ios` and `npx cap add android`. Point `webDir` at `app`.
2. Use `app/img/icon-1024.png` as the store icon.
3. Building for iOS needs a Mac, or a cloud build service such as Ionic Appflow or Codemagic, which has a free tier.
4. Sign up as an **Individual** to start. Switch to an Organization once you have an LLC, so the company name shows as the seller.
5. In the store listings, choose "No data collected." That matches the privacy policy.
6. Don't say it treats or cures anything. Describe it as a "communication and routine support tool."

## Credits (keep these in the footer)
- Pictures: Twemoji by X Corp and contributors, CC-BY 4.0
- Fonts: Fredoka and Atkinson Hyperlegible, SIL Open Font License

## Selling Brightboard Full
Sales are controlled by `app/config.js`. After any change there, bump `VERSION` in `app/sw.js`.

1. In Stripe, go to **Payment Links → New**. Create the product **Brightboard Full**, priced at **$9.99, one time**.
2. If you're eligible, turn on **Managed Payments**, so Stripe handles sales tax as merchant of record. Otherwise, turn on Stripe Tax.
3. Under **After payment**, choose **Don't show confirmation page → Redirect**, and enter:
   `https://getbrightboard.com/app/thanks.html?session_id={CHECKOUT_SESSION_ID}`
4. Copy the link (`https://buy.stripe.com/...`) into `buyUrl`, and set `paywall: true`.

Free version: all built-in words, 3 custom words, the first routine, and the timer.
Full: unlimited words, all routines, new routines, and backup.
People who used the app during early access keep Full (`earlyAccessKeepsFull`).
