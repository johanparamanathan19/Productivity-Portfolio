# Manifestation

A scroll story about the *theory* in *Outsmarting Reality* (Nero Knowledge,
2025). Its sibling, [How to Manifest](how-to-manifest.md), is the practice;
this page is the "why" behind it. It cross-links at the end.

## Why a scroll story, not a tool

There's nothing to fill in. The point is to build one idea on top of the
last, in order, so the page reveals things as you scroll instead of putting
it all on screen at once:

1. **The definition.** Manifestation is an internal shift until you no
   longer depend emotionally on seeing reality change: good with it, good
   without it. A line that shakes and then settles, level, stands for that.
2. **Frequency.** The word itself vibrates: each letter rides a travelling
   sine, the word hums, and a wave runs through it. Both grow stronger as
   you scroll.
3. **The seven keys.** Beliefs, conviction, perception, emotionally charged
   thoughts, focus, reactions and expectations. Each is a wave with its own
   speed, wavelength and phase. As you scroll each one locks onto a shared
   wave, and the composite "your frequency" line below turns from
   interference into one clean signal. That's the book's claim that a
   frequency is the sum of all seven, and that aligning only a few leaves
   noise.
4. **The chain.** The book's order: *attention → vibration → frequency →
   physical reality*. Light converges on one point (attention), irregular
   ripples leave it (vibration), they settle into a rhythm (frequency), and
   the energy condenses into a solid form (the book's steam-to-ice image).
   The point of attention stays visible throughout, because everything
   starts there.
5. **The laws.** Fourteen, in three groups: how reality is made, how the
   universe responds, and how you receive. Each card has the rule in one
   line, a short explanation, and "in practice". Each has a small animated
   glyph that hints at the idea (a pendulum for rhythm, two seats for the
   two chairs).

## Choices

- **The words live in the HTML.** JavaScript only adds motion on top, so the
  page still reads in order with script off, and screen readers get plain
  text (the split letters and words carry `aria-hidden`, with the original
  text as the label).
- **Canvas scenes are pure drawing.** `js/main.js` measures scroll progress
  once per frame and hands each scene a getter; `js/canvas.js` handles pixel
  ratio, runs only while a canvas is on screen, and re-reads theme colours on
  `themechange`.
- **Reduced motion.** Time stops: the scenes redraw only when you scroll, and
  the letter, word and glyph animations are off.
- **Left out.** The book's material on specific techniques (scripting,
  affirmations, the 40-day reset) belongs to How to Manifest. Laws that
  repeat each other (energetic equilibrium, switching cycles) were folded
  into "magnify and maintain".
- **Copy.** Everything is paraphrased; the book and author are credited at
  the top and bottom, and the disclaimer says this is the book's framework,
  not established science.
