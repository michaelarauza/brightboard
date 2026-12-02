// Copies the web app (../app) into www/ for the store builds and swaps in the store config.
// In the store version Apple/Google handle payment (paid app), so there is no paywall,
// no buy buttons and no links that leave the app.
import { cpSync, rmSync, writeFileSync, readFileSync } from "node:fs";
const src = new URL("../../app/", import.meta.url), out = new URL("../www/", import.meta.url);
rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true, filter: p => !/(\/|\\)(sw\.js|thanks\.html|manifest\.json)$/.test(p) });
writeFileSync(new URL("config.js", out), `// Store build: bought through the App Store / Google Play, so everything is unlocked.
window.BB_CONFIG = { paywall: false, freeVersion: true, price: "", buyUrl: "", polarOrgId: "", store: true };
`);
let html = readFileSync(new URL("index.html", out), "utf8");
html = html.replace('<link rel="manifest" href="manifest.json">', "");
writeFileSync(new URL("index.html", out), html);
console.log("www/ ready for the store build");
