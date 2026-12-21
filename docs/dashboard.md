# The dashboard

The home page opens with what you earn and how it divides into must-haves,
nice-to-haves and future savings. The arithmetic is in `assets/js/budget.js`,
the view in `assets/js/dashboard.js`, and the figures come from
[My Numbers](my-numbers.md).

## The groups

| Group | Made of |
| --- | --- |
| Must-haves | Regular bills plus loan and card payments |
| Nice-to-haves | A list: gym and memberships, shopping, restaurants, and your own |
| Future savings | What you set aside each month |
| Not accounted for | Whatever is left |

Nice-to-haves are listed, not worked out as "whatever is left". A leftover also
holds spending nobody has noticed, and calling that a nice-to-have would hide it.

The ten-year savings figure has no growth in it, and says so. *When Could I
Stop?* is the place for returns.

## One next step

The dashboard shows a single pointer, the first of these that applies:

1. More is going out than coming in
2. Regular bills or monthly saving is blank
3. Cash savings are blank
4. Cash covers less than three months, by the runway tool's own maths
5. There are loan or card payments
6. At least 10% of pay isn't accounted for
7. None of these: see when savings could cover spending for good

50/30/20 is shown as a rule of thumb next to each share. It never sets a
verdict or a colour, because rent alone breaks it for many people.

## Where it sits

With pay filled in, it's the first thing on the page. Without it, a short setup
sits under the introduction, so newcomers learn where they are first.

*Hide amounts* masks every amount and keeps the percentages, since a home page
is often open around other people.

## The bar

It uses the first three chart colours the time tool validated. In Lavender two
of them have low contrast against the background, so names and figures always
sit below the bar. The leftover gets a hatch, because it isn't a group.
