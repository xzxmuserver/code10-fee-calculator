# code10-fee-calculator

Fomo trading fee calculator: spot fees with and without referral code CODE10, the perps round trip, and the owner-paid cashback maths. The same numbers as [referralcode.site](https://referralcode.site/), as code you can run.

## The fee schedule

Solana lowest-fee route, from Fomo Help Center #14436214:

| Trade size | No code | With CODE10 |
| --- | --- | --- |
| Under $5 | $0.10 | $0.10 |
| $5 to $47.50 | 2% | 2% |
| $47.50 to $189.99 | $0.95 | $0.95 |
| $190 and above | 0.50% | 0.45% |

CODE10 gives 10% off the percentage rate only, 0.50% to 0.45% (Help Center #15171268). It does not change the under-$190 schedule, the 0.05% rate on select majors, or network fees.

## The $190-$211 zone

The Help Center says the percentage rate applies from $190, but at exactly $190, 0.45% is $0.855, below the $0.95 minimum. Fomo does not say whether $0.95 still acts as a minimum with a code between $190 and about $211. This calculator returns `null` for CODE10 in that zone and prints `$0.90 or $0.95`. Check a $250 preview in the app: if it shows 0.45%, the $200 fee is $0.90; if it shows the $0.95 floor, the $200 fee is $0.95.

## Perps

Perps taker at tier 0, before funding: 0.095% per leg (0.05% Fomo fee plus 0.045% protocol fee), about $1.90 per $1,000 of notional round trip, with or without a code. No referral discount on perps is verified.

## Cashback

Fomo pays no cashback. Two code owners promise it, paid from their own referral share: DEAL promises 12.5%, JOIN2026 promises 15%. If paid, the net fee per $1,000 traded is $3.94 for DEAL and $3.83 for JOIN2026, against CODE10's $4.50. Neither cashback has been proven paid at the promised rate as of 30 Nov 2026. JOIN2026's first payout round is 1 Dec 2026, and its own policy says payout proof is never published publicly. The full evidence is on the [cashback proof page](https://referralcode.site/fomo-cashback-proof/).

## Use

No dependencies. Node 18 or newer.

```js
import { feeWithoutCode, feeWithCode10, perpsRoundTrip, money } from "./fomo-fees.mjs";

feeWithoutCode(1000);   // 5
feeWithCode10(1000);    // 4.5
feeWithCode10(200);     // null: the $190-$211 zone is unresolved
perpsRoundTrip(1000);   // 1.9
money(4.5);             // "$4.50"
```

CLI:

```sh
node bin/fomo-fees.mjs
node bin/fomo-fees.mjs --size 500
node bin/fomo-fees.mjs --size 1000 --trades 200
node bin/fomo-fees.mjs --size 1000 --chain evm
node bin/fomo-fees.mjs --size 1000 --perps
```

The Python reference, `verify_fomo_fees.py`, prints the same table and was run to verify these numbers.

## Data

- `data/fomo-fee-schedule.csv`: the fee bands above, with sources and checked dates.
- `data/fomo-referral-code-registry.csv`: the referral codes tracked on referralcode.site, with their promises and proof status.

## Sources

- Fomo Help Center #15171268, "How referral codes and fee discounts work", updated 10 Nov 2026.
- Fomo Help Center #14436214, "Trading fees on fomo", updated 9 Nov 2026.
- Fomo Help Center #15453645, "Perps Trading Fees", updated 5 Nov 2026.
- Fomo Help Center #14478825, "The affiliate and creator program", updated 20 Nov 2026.
- Fomo Help Center #14436791, "Sending to another fomo user", updated 3 Nov 2026: "Sends start at 1 dollar."
- Fomo Terms, 26 Oct 2026, §8.3.

Checked 1 Dec 2026.

## Disclosure

This site promotes CODE10, and the author earns 25% of the fees from people who sign up with CODE10, paid from the fee itself at no extra cost to the user. Use CODE10 through [fomo.family/r/CODE10](https://fomo.family/r/CODE10) before your first trade.

## License

MIT. See LICENSE.
