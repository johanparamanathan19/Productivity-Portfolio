/**
 * The tool registry — the single source of truth for the home page grid.
 *
 * To add a tool: build it under `tools/<slug>/`, then add an entry here.
 * `status: 'live'` renders a real link; anything else renders a
 * non-interactive "coming soon" card.
 *
 * @typedef {object} Tool
 * @property {string} name
 * @property {string} tagline   one line, shown on the card
 * @property {string} icon      emoji used as the card mark
 * @property {string[]} tags    short keywords
 * @property {'live'|'soon'} status
 * @property {string} [href]    required when status is 'live'
 */

/** @type {Tool[]} */
export const TOOLS = [
  {
    name: 'Pomodoro',
    tagline: 'A focus timer that grows a small garden while you work.',
    icon: '🌱',
    tags: ['Focus', 'Timer', 'Tasks'],
    status: 'live',
    href: 'tools/pomodoro/',
  },
  {
    name: 'Can I Afford This?',
    tagline: 'Run a purchase past the rules of thumb lenders and planners actually use.',
    icon: '💸',
    tags: ['Money', 'Budgeting', 'Decisions'],
    status: 'live',
    href: 'tools/affordability/',
  },
  {
    name: 'How Much Time Do I Spend?',
    tagline: 'See where your 8,760 hours a year actually go, and what they are worth.',
    icon: '⏳',
    tags: ['Time', 'Life audit', 'Money'],
    status: 'live',
    href: 'tools/time/',
  },
  {
    name: 'Is This Offer Worth It?',
    tagline: "Score any offer with Alex Hormozi's Value Equation — outcome, belief, delay, and effort.",
    icon: '⚖️',
    tags: ['Decisions', 'Offers', 'Value'],
    status: 'live',
    href: 'tools/value/',
  },
  {
    name: 'Buy It, or Invest It?',
    tagline: 'Chart what a purchase costs you against leaving the same money in an index fund.',
    icon: '📈',
    tags: ['Money', 'Investing', 'Decisions'],
    status: 'live',
    href: 'tools/invest/',
  },
  {
    name: 'How Long Could I Last?',
    tagline: 'Savings divided by real monthly burn — freedom measured in months, not vibes.',
    icon: '🪂',
    tags: ['Money', 'Runway', 'Decisions'],
    status: 'live',
    href: 'tools/runway/',
  },
  {
    name: 'When Could I Stop?',
    tagline: 'Your financial independence number, the year you would reach it, and what one habit changes.',
    icon: '🏁',
    tags: ['Money', 'Investing', 'Independence'],
    status: 'live',
    href: 'tools/fi/',
  },
  {
    name: 'Debt Escape Plan',
    tagline: 'Chart avalanche vs. snowball payoff, and what the difference costs in money and life-hours.',
    icon: '🪜',
    tags: ['Money', 'Debt', 'Plan'],
    status: 'live',
    href: 'tools/debt/',
  },
  {
    name: 'Where Am I in the World?',
    tagline: 'Put your net worth on the global distribution — and see what that number leaves out.',
    icon: '🌍',
    tags: ['Money', 'Perspective', 'Data'],
    status: 'live',
    href: 'tools/world/',
  },
  {
    name: 'How to Split',
    tagline: 'Split a bill by whatever ratio you agree on, keep some items at 100%, and see who owes whom.',
    icon: '🧾',
    tags: ['Money', 'Sharing', 'Decisions'],
    status: 'live',
    href: 'tools/split/',
  },
  {
    name: 'How to Manifest',
    tagline: 'A step-by-step practice from Outsmarting Reality: get clear, feel it first, then let it go.',
    icon: '✨',
    tags: ['Mindset', 'Guide', 'Daily'],
    status: 'live',
    href: 'tools/manifest/',
  },
  {
    name: 'Manifestation',
    tagline: 'The theory, scroll by scroll: the seven keys of a frequency, how attention becomes reality, and the laws behind it.',
    icon: '〰️',
    tags: ['Mindset', 'Theory', 'Frequency'],
    status: 'live',
    href: 'tools/manifestation/',
  },
  {
    name: 'Game Theory',
    tagline: "Take apart any game you're in: who really has leverage, what everyone actually wants, and what would prove you wrong.",
    icon: '♟️',
    tags: ['Strategy', 'Guide', 'Thinking'],
    status: 'live',
    href: 'tools/game-theory/',
  },
  {
    name: 'Value Generation',
    tagline: 'What your business is worth to people: how wanted, how scarce, and where new value could come from.',
    icon: '💎',
    tags: ['Business', 'Strategy', 'Guide'],
    status: 'live',
    href: 'tools/value-generation/',
  },
];
