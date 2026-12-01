// Brightboard sales settings. Change these, then bump VERSION in sw.js.
// paywall: false = everything free (early access). true = free version + paid "Brightboard Full" unlock.
// buyUrl: your Stripe Payment Link (https://buy.stripe.com/...). The buy button only shows when this is set.
// unlockHash: SHA-256 of the unlock code (the code itself is shown on thanks.html).
window.BB_CONFIG = {
  paywall: false,
  price: "$9.99",
  buyUrl: "",
  unlockHash: "8c96a79a60ee09ccd67093297b3b52b96763e445bee821831563039636742307",
  freeTiles: 3,
  // true = anyone who used Brightboard during free early access keeps Full forever, on that device.
  earlyAccessKeepsFull: true
};
