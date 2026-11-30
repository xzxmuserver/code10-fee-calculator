"""Fomo trading fee calculator: with and without referral code CODE10.

Spot bands from Fomo Help Center #14436214 (Solana lowest-fee route).
Referral discount: 10% off the percentage rate only, 0.50% -> 0.45%
(HC #15171268). The $190-$211 zone is unresolved: the Help Center says
the percentage rate applies from $190, but the exact fee at $200 is
$0.90 or $0.95 depending on where the 0.45% rate starts applying.

Perps (taker, tier 0, before funding): 0.095% per leg, which is 0.05%
Fomo fee plus 0.045% protocol fee. A round trip is about 0.19%,
or about $1.90 per $1,000 of notional. No referral discount on perps
is verified.

Checked 1 December 2026.
"""

from decimal import Decimal, ROUND_HALF_UP

CENT = Decimal("0.01")


def money(value):
    """Round a Decimal to cents, half up, and format as $x.xx."""
    return f"${value.quantize(CENT, rounding=ROUND_HALF_UP):.2f}"


def fee_without_code(amount):
    """Spot fee in USD without any referral code (Solana lowest-fee route)."""
    amount = Decimal(str(amount))
    if amount < 5:
        return Decimal("0.10")
    if amount < Decimal("47.50"):
        return amount * Decimal("0.02")
    if amount < 190:
        return Decimal("0.95")
    return amount * Decimal("0.005")


def fee_with_code10(amount):
    """Spot fee in USD with CODE10. Returns None in the unresolved $190-$211 zone."""
    amount = Decimal(str(amount))
    if amount < 190:
        return fee_without_code(amount)
    if amount < 211:
        return None
    return amount * Decimal("0.0045")


def perps_round_trip(amount):
    """Perps round trip, taker at tier 0, before funding: 0.19% of notional."""
    return Decimal(str(amount)) * Decimal("0.0019")


if __name__ == "__main__":
    print(f"{'Trade':>10} {'No code':>10} {'CODE10':>18} {'Saved':>8}")
    for amount in [10, 50, 100, 200, 250, 1000, 10000]:
        no_code = fee_without_code(amount)
        with_code = fee_with_code10(amount)
        if with_code is None:
            with_str = "$0.90 or $0.95 *"
            saved = "?"
        else:
            with_str = money(with_code)
            saved = money(no_code - with_code)
        print(f"${amount:>9,.0f} {money(no_code):>10} {with_str:>18} {saved:>8}")
    print()
    print("* $200 is in the unresolved $190-$211 zone. Check a $250")
    print("  preview in the app: if it shows 0.45%, the $200 fee is $0.90;")
    print("  if it shows the $0.95 floor, the $200 fee is $0.95.")
    print()
    print(f"Perps $1,000 round trip: {money(perps_round_trip(1000))} with or")
    print("without a code, before funding (0.095% per leg: 0.05% Fomo fee")
    print("plus 0.045% protocol fee). No perps discount is verified.")
