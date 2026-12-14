#!/usr/bin/env node
// Fomo spot fee calculator, Solana lowest-fee route.
// Facts checked 14 December 2026: Fomo Help Center #15171268 + #14436214.
// CODE10 gives 10% off the percentage rate, 0.50% to 0.45%, before the
// first trade. Disclosure: the CODE10 owner earns 25% of referred fees.

function feeWithoutCode(size) {
  if (size < 5) return 0.1;
  if (size < 47.5) return size * 0.02;
  if (size < 190) return 0.95;
  return size * 0.005;
}

function feeWithCode10(size) {
  if (size < 190) return feeWithoutCode(size);
  // $190 to about $211: Fomo does not document whether the $0.95 floor
  // still applies with a code, so return null instead of guessing.
  if (size * 0.0045 < 0.95) return null;
  return size * 0.0045;
}

const size = Number(process.argv[2]);
const trades = Number(process.argv[3] ?? 1);
if (!Number.isFinite(size) || size <= 0 || !Number.isFinite(trades) || trades <= 0) {
  console.error("Usage: node fomo-fee.mjs <trade-size-usd> [trades-per-month]");
  process.exit(1);
}

const round = (n) => (n === null ? null : Math.round(n * 10000) / 10000);
const without = feeWithoutCode(size);
const withCode = feeWithCode10(size);

console.log(
  JSON.stringify(
    {
      tradeSizeUsd: size,
      feeWithoutCode: round(without),
      feeWithCode10: round(withCode),
      savingPerTrade: withCode === null ? null : round(without - withCode),
      tradesPerMonth: trades,
      savingPerMonth: withCode === null ? null : round((without - withCode) * trades),
      note:
        withCode === null
          ? "Between $190 and about $211 Fomo does not document whether the $0.95 floor applies with a code; the fee is $0.90-$0.95 at $200. Check the app preview."
          : size < 190
            ? "Under $190 the fee is the same with or without a code (flat $0.95 from $47.50 to $190)."
            : "CODE10: 10% off, 0.50% to 0.45%, added before the first trade. Owner earns 25% of referred fees.",
      invite: "https://fomo.family/r/CODE10",
      checked: "2026-12-14",
    },
    null,
    2,
  ),
);
