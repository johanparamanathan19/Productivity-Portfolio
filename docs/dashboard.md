# The dashboard

The home page opens with what you earn and how it divides into must-haves,
nice-to-haves, future savings and what's left. The arithmetic is in `assets/js/budget.js`,
the view in `assets/js/dashboard.js`, and the figures come from
[My Numbers](my-numbers.md).

## The groups

| Group | Made of |
| --- | --- |
| Must-haves | Regular bills plus loan and card payments |
| Nice-to-haves | One amount for what you could go without |
| Future savings | What you set aside each month |
| **Left** | Pay minus all three |

Nice-to-haves are one amount, not a list. The first version had an
itemised list; anything saved in it is added up into the single amount on load.

What's left sits at the top, next to pay, because it's the answer most people
come for. While a group is still blank it says "after what you have filled in so
far", since the figure would otherwise look better than it is. When more goes
out than comes in, it shows how much you're short instead.

The ten-year savings figure has no growth in it, and says so. *When Could I
Stop?* is the place for returns.

## One next step

The dashboard shows a single pointer, the first of these that applies:

1. More is going out than coming in
2. Regular bills, nice-to-haves or monthly saving is blank
3. Cash savings are blank
4. Cash covers less than three months, by the runway tool's own maths
5. There are loan or card payments
6. At least 10% of pay is left: is it still there at the end of the month?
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
sit below the bar. What's left gets a hatch, because it isn't a group.
