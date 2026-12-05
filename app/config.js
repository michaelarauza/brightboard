// Brightboard sales settings. Change these, then bump VERSION in sw.js.
// paywall: true = Brightboard must be bought (with freeVersion: true, nothing works until it's unlocked).
// freeVersion: true would bring back a limited free version (3 custom words, 1 routine, no backup).
// buyUrl: your Polar checkout link. Until it's set, the lock screen says "Purchasing opens very soon."
// polarOrgId: your Polar Organization ID (Polar → Settings → General). It's public and safe to put here.
window.BB_CONFIG = {
  paywall: true,
  freeVersion: true,
  price: "$29.99",
  buyUrl: "https://getbrightboard.com/#price", // free version on the web; full version is bought in the App Store, Microsoft Store or Google Play
  polarOrgId: "bacc2739-cc7e-41b0-8d67-1b00b80ed019",
  freeTiles: 3,
  // true = anyone who used Brightboard before the paywall was switched on keeps it, on that device.
  earlyAccessKeepsFull: true
};
