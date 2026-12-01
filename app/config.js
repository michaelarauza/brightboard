// Brightboard sales settings. Change these, then bump VERSION in sw.js.
// paywall: false = everything free (early access). true = free version + paid "Brightboard Full" unlock.
// buyUrl: your Polar checkout link. The buy button only shows when this is set.
// polarOrgId: your Polar Organization ID (Polar → Settings → General). It's public and safe to put here.
window.BB_CONFIG = {
  paywall: false,
  price: "$9.99",
  buyUrl: "",
  polarOrgId: "",
  freeTiles: 3,
  // true = anyone who used Brightboard during free early access keeps Full forever, on that device.
  earlyAccessKeepsFull: true
};
