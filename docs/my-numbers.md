# My Numbers

Several tools ask for the same figures: pay, bills, savings. My Numbers holds
them once. The rules live in `assets/js/profile.js`, the strip shown in each
tool in `assets/js/profile-strip.js`, and the page in `my-numbers/`.

## Following, or its own

Each linked field in a tool is in one of two states:

- **Following**: it takes the value in My Numbers every time the tool opens.
- **Its own**: someone typed something different in the tool. It stays put until
  they press *Use My Numbers*, or type the matching figure back in.

An own figure is never overwritten silently. That includes figures saved before
My Numbers existed: if they differ, the tool keeps them and says so.

The list of own fields is stored under `site.profile.own`, apart from each
tool's data, so no tool's storage format had to change.

## What maps to what

| My Numbers (monthly) | Tools |
| --- | --- |
| Take-home pay | Affordability, Runway; ×12 in FI and Time |
| Regular bills, debt payments, cash savings | Affordability, Runway |
| What you set aside | Affordability, Runway; ×12 in FI |
| Investments, age | FI |
| Net worth | World |

FI's yearly spending is worked out from pay minus saving, or from bills plus
debt payments and nice-to-haves when either is missing. That total can't be split back up, so it
has no *Save to My Numbers*.

**Cash, investments and net worth are never mapped onto each other.** They are
three different quantities, and mixing them gives a confident, wrong answer.

Nice-to-haves are a list of their own, used by the [dashboard](dashboard.md) and
that yearly total. The affordability and runway tools don't ask for them.

## Currency

Nothing is converted, so a tool set to another currency shares no figures with
My Numbers. Invest, Debt and Split only use it to pick a starting currency.

## Details worth keeping

- The page saves when you leave a field, not on each keystroke. Halfway through
  typing 30000 the field reads 3000, which could match a tool's own figure and
  make it follow by accident.
- `saveProfile` settles every tool's state straight away, not when the tool next
  opens. Otherwise a figure that matched yesterday would look like the tool's
  own after today's raise.
- Tools re-read My Numbers when another tab changes it, and when the Back button
  restores a page from memory.
- With no profile, the older first-run prefills between tools still apply.

## Linking another tool

Add an entry to `LINKS`, call `pull` when the tool loads its state, call
`mountProfileStrip` after the first render, and call the strip's `edited()`
wherever the tool saves. The runway tool is the simplest example.
