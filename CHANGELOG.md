# Changelog

Notable changes to the site. Dates are when the change landed on `main`.

The format loosely follows [Keep a Changelog](https://keepachangelog.com/).
This project has no released versions — the deployed site is always whatever is
on `main` — so entries are grouped by date rather than version number.

## Unreleased

### Added

- **Dashboard** — the home page now opens with what you earn and how it splits
  into must-haves, nice-to-haves and future savings, with what you have left
  each month next to your pay, and one suggestion for what to look at next. Amounts can
  be hidden. First-time visitors get a short setup under the introduction.
- **Nice-to-haves in My Numbers** — one amount for what you could go without, such
  as the gym, shopping and restaurants.
- **My Numbers** — enter your pay, bills, savings, investments, net worth and age
  once, and five money tools use them. Type something different in a tool and it
  stays in that tool, with buttons to switch back or save it for the others.
  Figures already in the tools can be brought in, and are never overwritten
  silently. Linked from the home page and ⌘K search.
- **Manifestation** — a scroll story that lays out the theory of *Outsmarting
  Reality* by Nero Knowledge: the book's definition (no longer emotionally
  dependent on seeing reality change; good with it and good without it), a
  vibrating "Frequency", the seven keys of a frequency drawn as seven waves
  that come into phase as you scroll, the chain from attention to vibration,
  frequency and physical reality, and fourteen of the book's laws in three
  groups. Follows the theme, and holds still under reduced motion.
- **Value Generation** — a guided tool for working out what a business is
  worth to the people who buy from it, in seven steps from the *Value
  Generation* workbook by Alex M H Smith: what people get and where else
  they could get it, a desirability-and-scarcity chart with your
  competitors on it, the seven forms of value (relief and desire), the
  shuffle, five fake-value traps and a first-principles check, three games
  for finding new value (value mixing with a random-category draw, selling
  beyond the market, cultivating a weakness), and a strategy hierarchy
  with a stop list. Quiet "be harsh" nudges when an answer looks too kind,
  and everything comes together on one printable page.
- **Search from any page** — a search button in every top bar, or ⌘K /
  Ctrl+K (and "/"), opens a command palette that finds tools by name,
  tagline and tags, and switches theme.
- **Game Theory** — an interactive board for taking apart any game you're in
  or watching, from a classroom to a war between states, built on the
  *Predictive History* approach in five stations: the triad (a leverage
  ladder next to headcount, a casino test for rigged rules, and a
  convergence point where the strongest players' real incentives meet),
  context (five pillars and nested-game rings), power (a vitality gauge
  weighting mass, energy and coordination 1 : 2 : 4, incumbent vs.
  underdog, and a chess set and escalation ladder for geopolitical games),
  behind the cave (a coordination test capped by its weakest leg, and three
  vectors that must agree), and predictions that stay drafts until they have
  a deadline and a falsifier. Each station teaches with lens cards, quiet
  "check yourself" nudges and a worked example; three finished boards ship
  with it (a classroom, a promotion, Athens and Sparta in 432 BC). Several
  games side by side, JSON export and import, and a print view.
- **How to Manifest** — a guided practice drawn from the practical sections of
  *Outsmarting Reality* by Nero Knowledge, in seven plain steps: get clear on
  the desire and the feeling under it, notice the everyday mood and its
  opposite, choose new beliefs, keep small promises, relax and rehearse a
  short scene, carry one sentence through the day, and let it go. Ends in a
  daily card with an evidence log that only grows (no streak to break), plus
  a "when it goes wrong" screen. Paraphrased throughout; no scoring.
- **Black theme** — a seventh option in the theme picker for a completely
  dark page on every tool: pure black ground, no aurora glow or grain, and a
  neutral grey accent instead of a colour.
- **How to Split** — enter the total on a bill, a custom ratio (60/40, not
  just 50/50), and whatever was really just one person's — a PS5, a makeup
  order — and it tells you exactly what each person pays. Individual items
  come off the total before the ratio runs and land back on their owner in
  full, never touched by the split.
- **Where Am I in the World?** — places a net worth on the global wealth
  distribution, built on the four published bands of the UBS Global Wealth
  Report. The tail above USD 1 million is a power law fitted to the millionaire
  and billionaire counts and validated against two figures it was not built
  from; the lower bands are interpolated and labelled as such; zero or negative
  net worth gets the caveats but deliberately no rank. Nothing on the page is
  colour-coded, because a percentile is a fact about a dataset rather than a
  grade.
- **Debt Escape Plan** — enter what you owe and what you can put toward it
  each month; charts highest-rate-first against smallest-balance-first, plus
  a minimums-only baseline, and prices the gap between them in interest,
  months, and (given an hourly wage) life-hours. Runs in nominal terms, a
  deliberate break from the rest of the suite's real-terms modelling, because
  a debt contract is nominal. Includes a rate-cut lever, since cutting the
  rate on the worst debt usually beats choosing a payoff order.
- **When Could I Stop?** — the financial independence number from the Trinity
  Study's 4% rule, plus the year you would reach it. The withdrawal rate is a
  3–5% slider rather than a hardcoded 25×, and the chart draws the target as a
  band between the 4% and 3% figures, because that dispute is the real
  uncertainty in the model. Includes a lever section pricing a permanent cut in
  spending against a one-off windfall of the same size.
- **How Long Could I Last?** — savings divided by real monthly burn, shown as
  months of runway with a capped gauge bar. The burn rate is derived from
  income minus what you save, not just stated essentials, and the gap between
  the two is surfaced as its own figure. Includes a skipped-purchase section
  comparing a one-off saving against cancelling something recurring.
- **Pomodoro: a "How to use this" guide**, covering the method step by step and
  the research behind why it works — with an explicit note that the 25/5 split
  itself is not a research finding.
- **Pomodoro: backup and restore.** Sessions already persisted to
  `localStorage`; this covers the cases it cannot survive, such as clearing
  site data or moving machine. Restoring merges rather than replaces, so it
  cannot destroy existing history.
- **Calculator: a yearly take-home figure**, alongside the hours-of-work tile,
  showing what share of a year's pay the purchase represents.
- **Calculator: info boxes** on the three questions people most often answer
  wrong — after-tax income, monthly expenses, and what counts as spendable
  savings (cash, not index funds).
- Repository documentation: `SECURITY.md`, `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, issue and pull request templates, and design notes
  under `docs/`.

### Changed

- Shared builders for the step-by-step guides: `dom.js` (element and SVG
  helpers), `form.js` (fields, chips, 1–5 ratings), `rail.js` (the step
  rail) and `guide.css`. Manifest and Game Theory now use them instead of
  their own copies. Their rails now collapse at the same width (600px).
- The deploy workflow runs on the Node 24 releases of the Pages actions
  (`checkout` v7, `configure-pages` v6, `upload-pages-artifact` v5,
  `deploy-pages` v5), and Dependabot keeps them current weekly.
- Calculator questions rewritten in plain language, with a blank field no
  longer treated as a deliberate zero.
- README slimmed, with the deep-dive sections moved into `docs/`.

### Fixed

- An unanswered calculator question no longer counts as a financial warning,
  which could tip a clean "yes" into "go in deliberately".

## 2026-08-06

### Added

- **Synthesised background soundscapes** for the Pomodoro timer — rain, ocean,
  café, white noise, and a generative ambient pad, all generated in the browser
  with no audio files.
- **Can I Afford This?** — a purchase sanity check built on published
  affordability guidelines.

### Changed

- The focus timer was renamed from Grove to Pomodoro. Storage keys stay
  namespaced `grove.*` so existing history is not orphaned.
- The repository was restructured from a single-page app into a portfolio with
  a shared design system and per-tool folders.

### Fixed

- A dead `[data-mode="short"]` rule set `--accent` to a self-referential
  `var()`, risking the accent colour being dropped entirely.
- Button text was hardcoded to a dark colour, making it unreadable on light
  themes.
- The Pages workflow referenced a non-existent `actions/deploy-pages@v5`.
