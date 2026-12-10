# How to Manifest

`tools/manifest/` is the one tool on this site with no numbers in it. Every
other tool shows its arithmetic. The equivalent here is being clear about
where the content comes from: it is the framework from *Outsmarting Reality*
(Nero Knowledge, 2025), put into steps, credited on the page, and presented
as a practice rather than a proven method.

## From 21 chapters to seven steps

Each chapter of the book has a "Principle" part and a "Practical" part. The
tool is built only from the practical parts. Ten distinct practices came out
of them, which is too many for an "easy" guide, so they are grouped into
seven screens with one idea each:

| Step | Practice | Chapter |
|---|---|---|
| 1 Get clear | Name the desire, then the feeling under it | The Desire of Your Desires |
| 2 Notice where you are | Everyday mood → its opposite → times you already felt it | The Mechanics of the Universe |
| 3 Choose your beliefs | "What would I believe if I were already there?" Drop the collective "common sense" | You Don't Have Beliefs… · Transcend the Collective |
| 4 Keep your word | One thing to start, one to stop, a small practice target | The First Step to Mastering Reality · No Creation Without Conviction |
| 5 The scene | Relax first, then a short looped scene with someone who cares, plus a touch | Redefining Manifestation · "On Earth, as It Is in Heaven" |
| 6 The sentence | One natural sentence held with the feeling; act on nudges | Redefining Manifestation · How to Know What Action to Take |
| 7 Let it go | "Good with it and good without it" check; be a source of it | The Annoying Law of the Universe |

The 8-step emotional alchemy and the "four ways to deal with adversity" get
their own screen, *When it goes wrong*, reached from the card. A setback is
when you need them, not while you're setting up.

## No score, no streak

There's no "you are 60% aligned" and no streak counter. Both would go
against what the book teaches. The book's definition of manifesting is
shifting internally until you no longer need to *see* reality change, and a
score is a demand to see change. After a slip, the book's advice is to
focus on past wins, not the fall, and a streak that resets points you at
the fall.

So the step-7 self-check is answered "True now / Not yet", is never added
up, and "Not yet" only sends you back to step 5. The evidence log only
grows. You can delete an entry, but only to fix a typo, and nothing ever
resets it. The *When it goes wrong* screen shows your most recent entries
under "Remember your rise".

The step rail's ticks show which steps have something in them. They're for
finding your way around, not a measure of progress. Moving forward is never
blocked, and empty steps show on the card as "Not filled in yet" with a link
back, never with made-up text.

## What was deliberately left out

- **Fasting, silence, a 20-minute meditation routine.** The book presents
  these as the author's own path to self-discipline, and fasting needs
  medical caveats a web page can't give. Step 4 keeps the principle (keep
  your word on anything) without the regimen.
- **Brainwave frequencies, the heart's electromagnetic field, scripture
  readings, client anecdotes.** These are the book's arguments, not its
  steps. Repeating them in a tool would present them as established fact.
- **"Reality doesn't care if you're nice" and "Prepare to be bad".** What's
  usable here is one line in step 7: make peace with being different. The
  rest is about breaking social contracts and doesn't belong on a personal
  practice card.

## Copyright and wording

All copy lives in `js/steps.js`, written in our own words. No passage from
the book is reproduced. Where the book gives worked examples (love, a job,
an income, a physique, a business), the tool offers its own example beliefs,
scene lines and sentences for the same areas. The book and author are
credited in the lede, and each step names the chapter it draws on.

## Structure

- `steps.js`: every string the tool shows. Edit wording here only.
- `model.js`: pure functions. `normaliseState()` merges a saved state over
  a fresh one and drops anything malformed. `stepStatus()` and
  `buildCard()` feed the rail and the card. `sceneScript()` writes the step-5
  scene back as a script. `addEvidence()`/`removeEvidence()` manage the log.
- `main.js`: renders one view at a time, routed by hash (`#step-1` …
  `#step-7`, `#card`, `#alchemy`), so the browser's back button works and a
  reload lands on the same screen. Text inputs write straight to state and
  storage without re-rendering, so focus is never pulled away mid-word.
  Navigating moves focus to the new view's heading.

State is a single key, `manifest.v1`, through `assets/js/store.js`. Answers
never leave the browser.
