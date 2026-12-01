// Brightboard sales settings. Change these, then bump VERSION in sw.js.
// paywall: true = Brightboard must be bought (with freeVersion: false, nothing works until it's unlocked).
// freeVersion: true would bring back a limited free version (3 custom words, 1 routine, no backup).
// buyUrl: your Polar checkout link. Until it's set, the lock screen says "Purchasing opens very soon."
// polarOrgId: your Polar Organization ID (Polar → Settings → General). It's public and safe to put here.
window.BB_CONFIG = {
  paywall: true,
  freeVersion: false,
  price: "$9.99",
  buyUrl: "",
  polarOrgId: "",
  freeTiles: 3,
  // true = anyone who used Brightboard before the paywall was switched on keeps it, on that device.
  earlyAccessKeepsFull: true
};
