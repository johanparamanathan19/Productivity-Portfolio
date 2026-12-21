<div align="center">

# Productivity Portfolio

**Small, focused web tools that do one thing well.**

No framework · no build step · no tracking · nothing leaves your device

[![Deploy](https://github.com/johanparamanathan19/Productivity-Portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/johanparamanathan19/Productivity-Portfolio/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-informational.svg)](LICENSE)

[**Open the site →**](https://johanparamanathan19.github.io/Productivity-Portfolio/)

</div>

---

## The tools

| | Tool | What it does |
| :--: | --- | --- |
| 🌱 | **[Pomodoro](tools/pomodoro/)** | Focus timer with tasks, statistics, synthesised background soundscapes, and a garden that grows as you work |
| 💸 | **[Can I Afford This?](tools/affordability/)** | Runs a purchase past the affordability rules lenders and planners actually use, and tells you what would change the answer |
| ⏳ | **[How Much Time Do I Spend?](tools/time/)** | Treats a year as a fixed budget of 8,760 hours, prices your time from your own salary and work hours, and charts where it actually goes |
| ⚖️ | **[Is This Offer Worth It?](tools/value/)** | Scores any offer with Alex Hormozi's Value Equation — dream outcome, belief, time delay, and effort |
| 📈 | **[Buy It, or Invest It?](tools/invest/)** | Charts a purchase against leaving the same money in an index fund, in today's money, with the resale value you'd keep |
| 🪂 | **[How Long Could I Last?](tools/runway/)** | Divides your savings by your real monthly burn and shows the answer as months of runway, with a bar and what skipping one purchase is worth |
| 🏁 | **[When Could I Stop?](tools/fi/)** | Turns a year of spending into a financial independence target from the Trinity Study's 4% rule, charts when you would reach it, and prices what one permanent cut in spending is worth |
| 🪜 | **[Debt Escape Plan](tools/debt/)** | Charts avalanche vs. snowball payoff for whatever you owe, and prices the interest saved in money and life-hours |
| 🌍 | **[Where Am I in the World?](tools/world/)** | Places your net worth on the global wealth distribution from the UBS Global Wealth Report, and spends as much space on what the percentile leaves out |
| 🧾 | **[How to Split](tools/split/)** | Takes a bill total, a split ratio, and whatever was really just one person's, and tells you exactly what each person pays |
| ✨ | **[How to Manifest](tools/manifest/)** | Seven plain steps drawn from *Outsmarting Reality* by Nero Knowledge (get clear, feel it first, let it go), ending in a daily card with an evidence log that only grows |
| 〰️ | **[Manifestation](tools/manifestation/)** | The theory behind *Outsmarting Reality*, told as you scroll: the definition (good with it, good without it), a vibrating Frequency, the seven keys that build one coming into phase, how attention becomes vibration, frequency and then physical reality, and the book's laws |
| ♟️ | **[Game Theory](tools/game-theory/)** | An interactive board for taking apart any game, from a classroom to a war between states, in five stations built on the *Predictive History* approach: leverage, rules, incentives, nested games, power, hidden coordination, and predictions with falsifiers |
| 💎 | **[Value Generation](tools/value-generation/)** | Work out what your business is worth to the people who buy from it, in seven steps from the *Value Generation* workbook: what people get, where you sit on desirability and scarcity, the seven forms of value, the shuffle, fake value, three games for finding new value, and a strategy hierarchy on one page |

**[My Numbers](my-numbers/)** holds the figures the money tools share, such as pay,
bills and savings, so you enter them once. The home page turns them into a dashboard: what you earn,
your must-haves, nice-to-haves and future savings, and what you have left.

Every tool stores its data in `localStorage`. There is no backend, no account,
and no analytics — see [SECURITY.md](SECURITY.md) for what that means in practice.

## Getting started

ES modules must be served over HTTP; opening `index.html` from the filesystem
will not work. Any static server does the job:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## How it fits together

```
├── index.html          Portfolio home — hero, tool grid, about
├── 404.html            Pages fallback (self-contained)
├── assets/
│   ├── css/            tokens.css · base.css · home.css · guide.css (shared by the step-by-step guides)
│   └── js/             tools.js · theme.js · modal.js · store.js · toast.js · home.js · currency.js
│                       dom.js · form.js · rail.js (shared builders) · palette.js (⌘K search)
│                       profile.js · profile-strip.js (My Numbers)
│                       dashboard.js · budget.js (home page dashboard)
├── my-numbers/         The page for the figures the money tools share
├── docs/               Design notes for the non-obvious parts
└── tools/
    ├── pomodoro/       index.html · pomodoro.css · js/ (12 modules)
    ├── affordability/  index.html · affordability.css · js/ (model + main)
    ├── time/           index.html · time.css · js/ (model + yearbar chart + main)
    ├── value/          index.html · value.css · js/ (model + main)
    ├── invest/         index.html · invest.css · js/ (model + growth chart + main)
    ├── runway/         index.html · runway.css · js/ (model + bar + main)
    ├── fi/             index.html · fi.css · js/ (model + accumulation chart + main)
    ├── debt/           index.html · debt.css · js/ (model + payoff chart + main)
    ├── world/          index.html · world.css · js/ (model + distribution chart + main)
    ├── split/          index.html · split.css · js/ (model + split bar + main)
    ├── manifest/       index.html · manifest.css · js/ (steps copy + model + main)
    ├── manifestation/  index.html · manifestation.css · js/ (canvas plumbing + scenes + scroll story)
    ├── game-theory/    index.html · game-theory.css · js/ (stations copy + examples + model + drawings + main)
    └── value-generation/ index.html · value-generation.css · js/ (steps copy + model + value chart + main)
```

Three layers, in load order:

1. **`tokens.css`** — design tokens and the six colour themes. Nothing else
   defines a raw colour.
2. **`base.css`** — reset, page chrome, and the primitives every tool reuses:
   buttons, cards, modals, toasts.
3. **The tool's own stylesheet** — only what is genuinely specific to it.

Shared behaviour lives in `assets/js/`: `store.js` for persistence, `modal.js`
for dialogs, `toast.js` for status messages, `theme.js` for the palette.

### Design notes

A few parts are worth reading about before changing them:

- **[The dashboard](docs/dashboard.md)** — how pay is split into three groups, and
  how it picks the one next step it shows.
- **[My Numbers](docs/my-numbers.md)** — how the money tools share figures, and
  why a figure you typed in a tool is never overwritten silently.
- **[The affordability model](docs/affordability-model.md)** — which published
  guidelines the calculator applies, and why it answers *how much* rather than
  just *whether*.
- **[Synthesised soundscapes](docs/soundscapes.md)** — how rain, ocean, café,
  white noise, and the ambient pad are generated without any audio files.
- **[The time model and its chart](docs/time-model.md)** — how the hourly rate
  is derived, and how the yearly overview's colours were chosen and validated
  rather than picked.
- **[The Value Equation](docs/value-equation.md)** — how Alex Hormozi's
  four-lever formula was turned into concrete questions instead of an
  abstract 1–10 guess, and how the score and its weakest-lever advice work.
- **[Buying it vs. investing it](docs/invest-vs-buy.md)** — why the whole model
  runs in real terms, how the uncertainty band and depreciation keep the
  comparison honest, and how the chart's colours were validated.
- **[The runway model](docs/runway.md)** — why the burn rate is derived from
  income minus savings rather than trusted essentials alone, and why the bar
  is capped at 24 months.
- **[Financial independence](docs/financial-independence.md)** — what the
  Trinity Study actually found, why the withdrawal rate is a slider rather
  than a hardcoded 25×, and why the target is drawn as a band.
- **[The debt payoff model](docs/debt-payoff.md)** — why this tool runs in
  nominal terms unlike the rest of the suite, the evidence for avalanche vs.
  snowball, and why cutting the rate is priced as its own lever.
- **[Global wealth distribution](docs/global-wealth.md)** — which four
  published numbers the percentile rests on, how the top tail was fitted and
  validated, which parts are interpolated, and why nothing here is
  colour-coded.
- **[How to Split](docs/how-to-split.md)** — why the flow asks for a total and
  its exceptions instead of a full line-by-line itemisation, why individual
  items are never touched by the ratio, and why the figures, the bar's
  legend, and the individual-items summary were each written to answer a
  different question instead of repeating one number.
- **[How to Manifest](docs/how-to-manifest.md)** — how a 21-chapter book became
  seven steps, what was deliberately left out, why there's no score and no
  streak, and how the copy stays in our own words.
- **[Manifestation](docs/manifestation.md)** — why a scroll story instead of a
  tool, how each animation stands for an idea (seven waves into phase,
  steam into ice), which laws were picked, and why the words live in the HTML.
- **[Game Theory](docs/game-theory.md)** — why a structured board instead of a
  whiteboard, how the vitality weights became a formula, why the geopolitical
  example is historical, and the guard rails on the "behind the cave" step.
- **[Value Generation](docs/value-generation.md)** — what "the value of a business"
  means here (not a valuation), why nothing is scored overall, how the chart
  splits at 3, and what was left out of the workbook.

## Adding a tool

1. Create `tools/<slug>/index.html`, plus a stylesheet and a `js/` folder.
2. Link the shared layers first, then your own:
   ```html
   <link rel="stylesheet" href="../../assets/css/tokens.css" />
   <link rel="stylesheet" href="../../assets/css/base.css" />
   <link rel="stylesheet" href="<slug>.css" />
   ```
3. Copy the inline theme script from an existing page's `<head>`, so the saved
   theme applies before first paint instead of flashing.
4. Add an entry to `assets/js/tools.js` — the home page grid and the ⌘K search
   both render from it.
5. Load the search as the page's last script:
   `<script type="module" src="../../assets/js/palette.js"></script>`. It adds
   its own button to `.topbar-actions`.
6. A step-by-step guide can also link `guide.css` and build its fields with
   `assets/js/form.js` and its step rail with `assets/js/rail.js`, as Manifest,
   Game Theory and Value Generation do.

## Theming

Six themes ship in `assets/css/tokens.css`. Components only ever reference
semantic variables (`--accent`, `--surface`, `--text`, …), so a new theme is one
block of tokens plus one entry in `assets/js/theme.js`. The choice persists
under `site.theme` and is shared across every tool.

## Deployment

`.github/workflows/deploy.yml` publishes the repository root to GitHub Pages on
every push to `main`. There is no build step — what is committed is what ships.

## Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md)
for the conventions this repo follows, and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
for the ground rules.

## License

[MIT](LICENSE) © Johan Paramanathan
