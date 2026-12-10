# Game Theory

`tools/game-theory/` is a board for taking apart any game: a classroom, a
workplace, a dating market, a company, a conflict between states. Most
tools on this site show their arithmetic. This one shows its *method*. It's
the five-step "Predictive History" approach, put into five stations and
credited on the page. It's presented as a lens, a way of looking, and not
as established fact.

The name is a nod to strategic thinking in general. It isn't formal game
theory: there are no payoff matrices and no equilibria.

## The five stations

| Station | The move | What the board makes of it |
|---|---|---|
| 1 The triad | Rank players by real leverage; test the rules for a casino; find the convergence point behind the stated prizes | Leverage ladder with a faint headcount bar · six casino signs and a verdict you choose · an incentives grid that highlights what the strongest players share |
| 2 Context | Five pillars of the surrounding society; the Law of Proximity across nested games | Pillar cards with a direction · six concentric rings with each player in the one that drives them |
| 3 Power | Vitality = Mass × Energy × Coordination; incumbent vs. underdog; chess set and escalation for states | A gauge per player · two-column contrast with a decay check · *geopolitical only:* chess set, four-rung escalation ladder, warfighting pillars |
| 4 Behind the cave | Surface stories as projections; hidden coordination needs secrecy, trust and a script; three vectors must agree | Surface vs. underneath · a coordination limit set by the weakest leg · three arrows aimed at one outcome |
| 5 Predict | Skeleton before facts; specific predictions; falsifiers up front | A skeleton (with an optional draft built from the board) · predictions that stay drafts until they have a deadline and a falsifier |

The **board** view puts all five zones on one screen, read top to bottom.
Every zone links back to its station for editing. A zone you haven't filled
in shows the question it's waiting for, not an empty box.

## Why a structured board, not a whiteboard

A free canvas would look more like "a board", but it would teach less. The
fixed zones carry the method's reading order (players before incentives,
incentives before convergence, structure before predictions). They also
work on a 375px phone, need no drag and drop (the ladder sorts itself by
leverage), and stay usable with a keyboard and a screen reader. Each drawing
is decorative (`aria-hidden`) and sits next to a text equivalent: the ring
legend, the vector list, the gauge sentence.

## How it teaches

- **The idea** opens each station: two or three paragraphs in our own words.
- **Lens cards**: four or five creative prompts per station ("Follow the
  exit", "Delete the prize", "Swap the society", "Steelman the surface",
  "Pre-mortem"…), with a "draw one at random" button. Answers are saved with
  the game and listed under the board as lens notes.
- **Check yourself**: `model.nudges()` compares answers and raises a quiet
  line when something looks too easy. For example: leverage ranked exactly
  like headcount, a "fair" verdict with three casino signs ticked, a
  strategy that fights the convergence point, everyone in one ring, a
  coordination claim without evidence, a single vector, a prediction with
  no falsifier. Nudges never block and are never counted.
- **Worked examples**: three finished boards, each readable on its own and
  shown inside every station, matched to the game's scale: a classroom
  (everyday), a promotion (organisation), Athens and Sparta in 432 BC
  (geopolitical). They are read-only and can be copied into your games.

## Small games and big games

Each game has a scale (everyday, organisation or geopolitical), and you can
change it at any time. The scale only shows or hides panels and rewords
labels. It never deletes anything:

- The chess set, escalation ladder and warfighting pillars appear only for
  geopolitical games.
- Pillars read "Money", "Who decides", "Beliefs" for smaller games.
- Ring defaults and vector names change with the scale. The three
  geopolitical vectors (geopolitics and economics, religious or end-times
  scripts, imperial decline) become money, story or belief, and decline of
  the current top player. A label you wrote yourself is kept when the scale
  changes; only untouched defaults are swapped.

## The vitality formula

The framework says coordination is about four times, and energy about
twice, as decisive as mass. The tool reads that as exponents in a weighted
geometric mean:

```
V = ( (M/5)¹ × (E/5)² × (C/5)⁴ ) ^ (1/7) × 100      each rated 1–5
```

It's multiplicative, so one very low factor drags the whole score down,
which a weighted sum wouldn't do. And +1 coordination always moves it more
than +1 mass. The floor is 20 (all ones), not 0, because the lowest rating
is "very low", not "absent". The formula is printed under every gauge, with
one line saying which factor would add the most. It is the only computed
number in the tool, and it's labelled as a lens for comparing sides, not a
forecast.

## Guard rails on "behind the cave"

This step is where a method like this can turn into conspiracy thinking.
The board keeps it honest in three ways:

1. **The weakest-leg rule.** A hidden-coordination claim is capped by the
   lowest of secrecy, trust and shared script, and the board says which leg
   that is.
2. **Evidence.** The test asks for what you have actually seen, and nudges
   you if you rate the legs without writing any.
3. **Agreement, not volume.** Vectors are read as a story (one), a pattern
   (two that agree) or a signal (three that agree). A vector that points
   elsewhere is drawn veering off, not hidden.

The classroom example deliberately rates secrecy 1 of 5: the outcome
happens in the open, and no plot is needed. That is the lesson.

## Why the geopolitical example is historical

A live conflict would make the site look like it takes a side, and it would
present contested claims as fact. Athens and Sparta on the eve of the
Peloponnesian War show every panel (chess set, escalation ladder,
three-vector convergence), and hindsight lets the predictions be marked:
two *held*, one *broken* (the oligarchic coup of 411 BC), with a note on
which station to rebuild. The tool never fills in a current board for you.

## Storage

One key, `gametheory.v1`, through `assets/js/store.js`:
`{ boards: [Board], activeId, lastView }`. Several games sit side by side.
`normaliseBoard()` fills in any missing or malformed field, so the shape
can grow without a migration. The active game lives in storage, not in the
URL, so nothing about your game ends up in the address bar or in history.

**Export** writes one board as JSON (`{ format: 'game-theory-board',
version: 1, board }`). **Import** reads it back as a new game with a fresh
id. **Print** hides the chrome and prints only the board.

## What it deliberately leaves out

- **No live news and no AI.** Everything comes from what you type, like the
  rest of the site.
- **No verdicts on real conflicts.** No prefilled current geopolitical
  boards.
- **No truth score.** Predictions carry your confidence, not a computed one.
- **No real names needed.** The copy suggests roles ("the director",
  "parents"), and nothing leaves the browser either way.
- **No formal game theory** (payoff matrices, equilibria).

## Files

```
tools/game-theory/
├── index.html        topbar, lede, board bar, station rail, view, delete modal
├── game-theory.css
└── js/
    ├── stations.js   all copy: station ideas, lenses, chips, pillars, rings, pieces
    ├── examples.js   the three worked boards (plain data)
    ├── model.js      pure: shapes, normalise, ladder, casino tally, convergence
    │                 candidates, vitality, coordination limit, vector reading,
    │                 nudges, skeleton draft, import/export
    ├── draw.js       SVG: nested rings, vitality gauge, three vectors
    └── main.js       routing (#list, #step-1…5, #board, #example-<id>),
                      rendering, autosave
```
