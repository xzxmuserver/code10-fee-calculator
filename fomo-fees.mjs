// Fomo trading fee calculator: with and without referral code CODE10.
//
// Spot bands from Fomo Help Center #14436214 (Solana lowest-fee route).
// Referral discount: 10% off the percentage rate only, 0.50% -> 0.45%
// (HC #15171268). The $190-$211 zone is unresolved: the Help Center says
// the percentage rate applies from $190, but the exact fee at $200 is
// $0.90 or $0.95 depending on where the 0.45% rate starts applying.
//
// Perps (taker, tier 0, before funding): 0.095% per leg, which is 0.05%
// Fomo fee plus 0.045% protocol fee. A round trip is about 0.19%,
// or about $1.90 per $1,000 of notional. No referral discount on perps
// is verified.
//
// Checked 1 December 2026.

// Round half up to cents, the way the site calculator does it.
export function roundHalfUpCents(value) {
  return Math.floor(value * 100 + 0.5) / 100;
}

export function money(value) {
  return "$" + roundHalfUpCents(value).toFixed(2);
}

// Spot fee in USD without any referral code (Solana lowest-fee route).
export function feeWithoutCode(amount) {
  if (amount < 5) return 0.10;
  if (amount < 47.5) return amount * 0.02;
  if (amount < 190) return 0.95;
  return amount * 0.005;
}

// Spot fee in USD with CODE10. Returns null in the unresolved $190-$211 zone.
export function feeWithCode10(amount) {
  if (amount < 190) return feeWithoutCode(amount);
  if (amount < 211) return null;
  return amount * 0.0045;
}

// Spot fee on other chains: percentage rate with a $0.95 floor.
export function feeEvm(amount, withCode) {
  return withCode
    ? Math.max(amount * 0.0045, 0.95)
    : Math.max(amount * 0.005, 0.95);
}

// Perps round trip, taker at tier 0, before funding: 0.19% of notional.
export function perpsRoundTrip(amount) {
  return amount * 0.0019;
}

// Net fee after owner-paid cashback, if paid. Cashback is a percentage of
// the fee actually paid with a code, on spot trades at the percentage rate.
// DEAL promises 12.5%, JOIN2026 promises 15%. Neither has been proven paid
// at the promised rate as of 30 Nov 2026.
export function cashbackNetFee(feeWithCode, cashbackRate) {
  return feeWithCode * (1 - cashbackRate);
}

export const CASHBACK_RATES = { DEAL: 0.125, JOIN2026: 0.15 };
