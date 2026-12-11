# Value Generation

`tools/value-generation/` helps someone work out what their business is worth
to the people who buy from it. It follows the *Value Generation* workbook by
Alex M H Smith, in seven steps, written in our own words and credited on every
step.

## What "value" means here

Not a valuation. There's no revenue multiple and no discounted cash flow. The
workbook's idea is narrower and more useful for a founder: value is what the
customer gets, and it's worth something when it is both **desirable** and
**scarce**. A business can be good at what it does and still sit in a crowded
corner where customers can get the same thing anywhere. The disclaimer on the
page says this plainly, so nobody mistakes the tool for a valuation.

## The seven steps

| Step | The question | What the page does with it |
|---|---|---|
| 1 What you offer | What do people get, and where else could they get it? | Alternatives, each marked easy / some effort / hard, with a note once most of them are easy |
| 2 Where you sit | How wanted, and how scarce, out of 5? | Two ratings and a chart with four corners: value, commodity, who cares, pollution. Click a square as a shortcut. Competitors appear by initials |
| 3 What kind of value | Which of the seven forms do you deliver? | Fix, protect and save (relief); identity, pleasure, belonging and meaning (desire). Each rated today, with a "could build" flag and relief/desire totals |
| 4 The shuffle | What's changing in your category? | Four boxes. The two where new value tends to appear are highlighted. Pick the one your value is drifting towards |
| 5 Fake value | Is it new, or only described as unique? | Five traps to tick, then desirable / scarce / new, each with "who says so?" |
| 6 Three games | Where could new value come from? | Value mixing (with a random-category draw), selling beyond the market, cultivating a weakness. Shown as tabs, one at a time |
| 7 Strategy hierarchy | What is the business for? | Value, then product, then brand, plus a stop list |

The **one page** view pulls all seven together, with the hierarchy at the top
and the chart in miniature. It prints cleanly.

## Decisions

- **No overall score.** The workbook doesn't add things up, and a single
  number would invite exactly the flattering self-assessment the workbook
  warns against. Step 3 shows relief and desire totals, but only as a shape.
- **The chart splits at 3.** In the workbook's chart, the value region starts
  at 3 on both axes, so a 3 counts as the upper half. `corner()` in `model.js`
  is the one place this lives.
- **"Be harsh" nudges, never blocking.** The workbook keeps asking you to be
  honest. The tool turns that into quiet prompts when answers contradict
  each other. One example: scarcity scored high in step 2 when step 1's
  alternatives were mostly easy. Another: every form of value scored 4 or 5.
  They're suggestions. Nothing is locked.
- **Clicking the chart is a shortcut, not the input.** The 1–5 ratings next to
  it are the accessible way in. The SVG is `aria-hidden`, and the corner is
  announced in text.
- **Left out:** the workbook's last page, a membership offer. It's not part
  of the method.

## Code

Same shape as Manifest: `steps.js` holds all the copy, `model.js` is pure
(normalising saved data, the corner, form totals, nudges, the summary), and
`chart.js` draws the value chart. `main.js` is the view. Fields, chips,
ratings and the rail come from the shared `assets/js/form.js` and `rail.js`,
and the layout from `assets/css/guide.css`. Answers save to `localStorage`
under `valuegen.v1` on every keystroke.
