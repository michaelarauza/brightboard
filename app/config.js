// Brightboard sales settings. Change these, then bump VERSION in sw.js.
// paywall: true = Brightboard must be bought (with freeVersion: false, nothing works until it's unlocked).
// freeVersion: true would bring back a limited free version (3 custom words, 1 routine, no backup).
// buyUrl: your Polar checkout link. Until it's set, the lock screen says "Purchasing opens very soon."
// polarOrgId: your Polar Organization ID (Polar → Settings → General). It's public and safe to put here.
window.BB_CONFIG = {
  paywall: true,
  freeVersion: false,
  price: "$9.99",
  buyUrl: "", // paused while Polar reviews the account. Polar link: https://buy.polar.sh/polar_cl_mbQ7FHy1J4ktVJdEUg6U0c67xVt3jjMt4ODoL1QLlAH
  polarOrgId: "bacc2739-cc7e-41b0-8d67-1b00b80ed019",
  freeTiles: 3,
  // true = anyone who used Brightboard before the paywall was switched on keeps it, on that device.
  earlyAccessKeepsFull: true
};
