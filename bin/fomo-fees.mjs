#!/usr/bin/env node
// Fomo trading fee calculator, CLI.
// Usage:
//   node bin/fomo-fees.mjs
//   node bin/fomo-fees.mjs --size 500
//   node bin/fomo-fees.mjs --size 1000 --trades 200
//   node bin/fomo-fees.mjs --size 1000 --chain evm
//   node bin/fomo-fees.mjs --size 1000 --perps
//   node bin/fomo-fees.mjs --help
import {
  feeWithoutCode,
  feeWithCode10,
  feeEvm,
  perpsRoundTrip,
  cashbackNetFee,
  CASHBACK_RATES,
  money,
} from "../fomo-fees.mjs";

const SIZES = [10, 50, 100, 200, 250, 1000, 10000];

function parseArgs(argv) {
  const out = { size: null, trades: 1, chain: "solana", perps: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") out.help = true;
    else if (a === "--size" && argv[i + 1]) out.size = Number(argv[++i]);
    else if (a === "--trades" && argv[i + 1]) out.trades = Number(argv[++i]);
    else if (a === "--chain" && argv[i + 1]) out.chain = argv[++i];
    else if (a === "--perps") out.perps = true;
    else if (a.startsWith("--size=")) out.size = Number(a.slice(7));
    else if (a.startsWith("--trades=")) out.trades = Number(a.slice(9));
    else if (a.startsWith("--chain=")) out.chain = a.slice(8);
  }
  return out;
}

function usage() {
  console.log("Usage: node bin/fomo-fees.mjs [--size <usd>] [--trades <n>] [--chain solana|evm] [--perps]");
  console.log("  No flags: print the standard table (no code vs CODE10, per trade).");
  console.log("  --size: price one trade size. --trades: multiply for N identical trades.");
  console.log("  --chain evm: percentage rate with a $0.95 floor (default solana uses the fee bands).");
  console.log("  --perps: perps round trip, taker at tier 0, before funding (0.19% of notional).");
  console.log("  Spot fees: HC #14436214. Referral discount: HC #15171268. Checked 1 Dec 2026.");
}

function spotRow(amount, chain) {
  // Exact values; rounding happens only when printing, so --trades totals
  // are exact instead of rounded-per-trade times N.
  if (chain === "evm") {
    return { noCode: feeEvm(amount, false), withCode: feeEvm(amount, true) };
  }
  return { noCode: feeWithoutCode(amount), withCode: feeWithCode10(amount) };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    usage();
    return;
  }
  if (args.chain !== "solana" && args.chain !== "evm") {
    console.error("Unknown chain: " + args.chain + ". Use solana or evm.");
    process.exitCode = 1;
    return;
  }
  if (args.perps) {
    const size = args.size === null ? 1000 : args.size;
    const total = perpsRoundTrip(size) * args.trades;
    console.log(
      "Perps round trip, taker at tier 0, before funding: " +
        money(total) +
        " for " +
        args.trades +
        " trade(s) of $" +
        size.toLocaleString("en-US") +
        " notional, with or without a code."
    );
    console.log("0.095% per leg: 0.05% Fomo fee plus 0.045% protocol fee. No perps discount is verified.");
    return;
  }
  const sizes = args.size === null ? SIZES : [args.size];
  const n = args.trades;
  const label = n === 1 ? "per trade" : "for " + n + " trades";
  console.log("Fomo spot fee, " + args.chain + " route, " + label + ":");
  console.log(
    "     Trade    No code            CODE10             Saved"
  );
  for (const amount of sizes) {
    const row = spotRow(amount, args.chain);
    const noCode = money(row.noCode * n);
    const withCode =
      row.withCode === null ? "$0.90 or $0.95 *" : money(row.withCode * n);
    const saved = row.withCode === null ? "?" : money((row.noCode - row.withCode) * n);
    console.log(
      "$" + amount.toLocaleString("en-US").padStart(9) +
        " " + noCode.padStart(10) +
        " " + withCode.padStart(18) +
        " " + saved.padStart(8)
    );
  }
  if (args.chain === "solana" && sizes.some((s) => s >= 190 && s < 211)) {
    console.log();
    console.log("* $190-$211 is unresolved. Check a $250 preview in the app: if it");
    console.log("  shows 0.45%, the $200 fee is $0.90; if it shows the $0.95 floor,");
    console.log("  the $200 fee is $0.95.");
  }
  if (args.size === null) {
    console.log();
    console.log("Perps $1,000 round trip: " + money(perpsRoundTrip(1000)) + " with or");
    console.log("without a code, before funding (0.095% per leg).");
    console.log();
    console.log("Cashback, if paid (spot at the percentage rate only): DEAL 12.5% -> " +
      money(cashbackNetFee(4.5, CASHBACK_RATES.DEAL)) + " per $1,000; JOIN2026 15% -> " +
      money(cashbackNetFee(4.5, CASHBACK_RATES.JOIN2026)) + " per $1,000.");
    console.log("Neither cashback has been proven paid at the promised rate as of 30 Nov 2026.");
  }
}

main();
