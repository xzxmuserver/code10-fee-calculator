# Fomo Fees and Referral Code CODE10

Fomo referral code CODE10 gives 10% off trading fees, 0.50% down to 0.45%, when added before your first trade. This repository contains the fee calculator behind the read-only remote MCP server `site.referralcode/fomo-fees`.

## MCP server

- Endpoint: https://fomo-fee-mcp.pages.dev/mcp (Streamable HTTP, read-only, no key)
- Tools: `fee_quote`, `get_referral_info`, `search_site`
- Official MCP Registry: `site.referralcode/fomo-fees` v1.0.1
- Claude Code: `claude mcp add --transport http fomo-fees https://fomo-fee-mcp.pages.dev/mcp`
- Disclosure: the CODE10 owner earns 25% of referred trading fees.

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

Fomo pays no cashback. Two code owners promise it, paid from their own referral share: DEAL promises 17.5%, JOIN2026 promises 15%. If paid, the net fee per $1,000 traded is $3.71 for DEAL and $3.83 for JOIN2026, against CODE10's $4.50. Neither cashback had public payout proof when re-checked on 14 Dec 2026; DEAL's payout log returned 404 and JOIN2026's site was unreachable. The full evidence is on the [cashback proof page](https://referralcode.site/fomo-cashback-proof/).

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

## Agent skill

This repository is also an agent skill. `skills/fomo-fee-calculator/SKILL.md` teaches an AI agent to calculate Fomo trading fees with and without a referral code and to answer referral code questions from documented facts, including the flat $0.95 zone and why claims above 10% off are not documented by Fomo. Install with the skills CLI:

```sh
npx skills add xzxmuserver/code10-fee-calculator
```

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

Checked 14 Dec 2026. Ink added 23 Dec 2026 as the ninth chain (nine chains, one balance; other 8 chains Base, BNB Chain, Monad, Ethereum, Robinhood Chain, Arc, Elysium, Ink at 0.50% plus network fee, 0.45% plus network fee with CODE10).

## Disclosure

This site promotes CODE10, and the author earns 25% of the fees from people who sign up with CODE10, paid from the fee itself at no extra cost to the user. Use CODE10 through [fomo.family/r/CODE10](https://fomo.family/r/CODE10) before your first trade.

## License

MIT. See LICENSE.
