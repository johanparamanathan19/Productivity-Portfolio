/**
 * Value Generation — all of the copy.
 *
 * Drawn from the Value Generation workbook by Alex M H Smith, in our own
 * words. Kept apart from the logic in model.js so the wording can change
 * without touching code. The workbook's last page (a membership offer)
 * is deliberately not part of the tool.
 */

export const STEPS = [
  {
    n: 1,
    title: 'What you offer',
    eyebrow: 'What do people get?',
    why: 'Two questions tell you most of what you need to know about a business. What do people actually get from it, and how easily could they get that somewhere else? What people get is not the same as what the thing is. The product is one thing; the value is another.',
  },
  {
    n: 2,
    title: 'Where you sit',
    eyebrow: 'Desirability plus scarcity',
    why: 'Value needs both halves. Wanted and hard to get elsewhere is where the money is. Wanted but easy to find is a commodity. Hard to find but unwanted is a shrug. And unwanted and everywhere is pollution, a corner that gets more crowded every year.',
  },
  {
    n: 3,
    title: 'What kind of value',
    eyebrow: 'Relief and desire',
    why: 'Solving problems is one way to create value, not the only one. Plenty of big, profitable businesses solve no obvious problem at all. Value comes under two umbrellas: relief, when people need it, and desire, when they don’t need it but want it anyway.',
  },
  {
    n: 4,
    title: 'The shuffle',
    eyebrow: 'Value isn’t static',
    why: 'For a long time, what had value stayed put, so businesses could copy what already worked. Not any more. Scarce things become plentiful, wanted things go out of fashion, and some things move the other way. What’s valuable today may not be tomorrow.',
  },
  {
    n: 5,
    title: 'Fake value',
    eyebrow: 'New, not unique',
    why: '“Unique” is a word people use loosely: we’re great, they’re not, so we’re unique. A better test is “new”. Something either is new or it isn’t, and that’s much harder to fool yourself about. First, rule out the things that look like value but aren’t.',
  },
  {
    n: 6,
    title: 'Three value games',
    eyebrow: 'Ways to find new value',
    why: 'There’s no step-by-step method for finding new value. It can come from your brand, your supply chain, your features, your relationships. These three games push you into the right way of thinking. Play them as innovation, not as a way to relabel what you already do.',
  },
  {
    n: 7,
    title: 'The strategy hierarchy',
    eyebrow: 'Your whole business on one page',
    why: 'Once you’ve found something wanted and scarce, producing it becomes the whole job. Everything that doesn’t make it, speed it up or amplify it is surplus. This should be easy to fill in. It rarely is.',
  },
];

export const STEP_COUNT = STEPS.length;

/** Step 1: how easy is it to get the same thing elsewhere? */
export const EASE = [
  { id: 'easy', text: 'Easy' },
  { id: 'some', text: 'Some effort' },
  { id: 'hard', text: 'Hard' },
];

/** Step 2: the four corners of the value chart. */
export const CORNERS = {
  value: { label: 'Value', text: 'Wanted and hard to get elsewhere. This is where the money is.' },
  commodity: { label: 'Commodity', text: 'Wanted, but easy to get elsewhere. You compete on price and convenience.' },
  whocares: { label: 'Who cares', text: 'Hard to get elsewhere, but not much wanted. Scarcity alone isn’t value.' },
  pollution: { label: 'Pollution', text: 'Neither wanted nor scarce. There’s more of this every year.' },
};

/** Step 3: the seven forms of value. */
export const FORMS = [
  { id: 'fix', label: 'Fix', kind: 'relief', text: 'You solve an urgent problem.', example: 'a plumber, IT support' },
  { id: 'protect', label: 'Protect', kind: 'relief', text: 'You remove a risk or a worry before it happens.', example: 'insurance, a car brand built on safety' },
  { id: 'save', label: 'Save', kind: 'relief', text: 'You give people back time, money or effort.', example: 'fast delivery, flat-pack furniture prices' },
  { id: 'identity', label: 'Identity', kind: 'desire', text: 'It reflects who they are, or who they’d like to be.', example: 'a fashion label, a motorbike brand' },
  { id: 'pleasure', label: 'Pleasure', kind: 'desire', text: 'Delight, fun or beauty.', example: 'good chocolate, a great night out' },
  { id: 'belonging', label: 'Belonging', kind: 'desire', text: 'A tribe, club or movement where they have a place.', example: 'a members’ club, a gym community' },
  { id: 'meaning', label: 'Meaning or growth', kind: 'desire', text: 'They become more capable, or part of something bigger.', example: 'a church, a training app' },
];

/** Step 4: the four boxes of the shuffle. */
export const SHUFFLE = [
  { id: 'scarceToPlentiful', label: 'Used to be scarce, now plentiful', future: false },
  { id: 'desirableToLess', label: 'Used to be wanted, now less so', future: false },
  { id: 'plentifulToScarce', label: 'Used to be plentiful, now scarce', future: true },
  { id: 'unwantedToWanted', label: 'Used to be unwanted, now wanted', future: true },
];

/** Step 5: the five traps. */
export const TRAPS = [
  { id: 'process', label: 'A different process', why: 'Value is what the customer gets, not how you make it. Nobody cares how the sausage is made.' },
  { id: 'generic', label: 'Generic category value', why: 'What the whole category delivers. It matters hugely to customers, but it isn’t why they choose you.' },
  { id: 'usp', label: 'The bolted-on USP', why: 'A quirk or a feature. Different, yes, but it isn’t what drives the business.' },
  { id: 'values', label: 'Shared values', why: 'Purpose and company values. Customers mostly care about what’s in it for them.' },
  { id: 'messaging', label: 'Nice messaging', why: 'You can’t create value with words alone. Saying it isn’t doing it.' },
];

export const NEW_ANSWERS = [
  { id: 'yes', text: 'Yes, it’s new' },
  { id: 'no', text: 'No' },
  { id: 'unsure', text: 'Not sure' },
];

/** Step 6: the three games. */
export const GAMES = [
  {
    id: 'mixing',
    title: 'Value mixing',
    short: 'Borrow value from another category',
    why: 'Take what other, unrelated categories offer and imagine it in yours. This is how cleaning products picked up the design sense of premium kitchen goods. The first ideas will look odd, even silly. Keep pulling on the thread.',
  },
  {
    id: 'beyond',
    title: 'Selling beyond the market',
    short: 'Sell the category to people who don’t buy it',
    why: 'In a crowded market you don’t always need a gap. You can sell the category itself, not your product or brand, to people who don’t shop it yet. An oat drink brand did this by selling the idea behind oat milk to people who had no interest in oat milk, through coffee shops.',
  },
  {
    id: 'weakness',
    title: 'Cultivate a weakness',
    short: 'Find value your competitors can’t copy',
    why: 'New value that anyone can copy doesn’t last. Better is value your competitors would hurt themselves chasing, because it clashes with something central to how they work. So: what if you got worse at something, on purpose, and found the value that unlocks?',
  },
];

/** Unrelated categories to borrow from in the value-mixing game. */
export const RANDOM_CATEGORIES = [
  'Theme parks', 'Funeral homes', 'Luxury watches', 'Children’s toys', 'Airlines', 'Perfume',
  'Public libraries', 'Video games', 'Florists', 'Boutique hotels', 'Football clubs', 'Museums',
  'Street food', 'Wedding planners', 'Vinyl records', 'Camping gear', 'Opera', 'Pet grooming',
  'Tattoo studios', 'Bakeries', 'Escape rooms', 'Sailing schools', 'Board games', 'Spas',
];

/** Step 7: the three levels, top first. */
export const LEVELS = [
  { id: 'value', label: 'Value', hint: 'The thing the business produces to exchange for money.' },
  { id: 'product', label: 'Product or service', hint: 'How the value is made.' },
  { id: 'brand', label: 'Brand and messaging', hint: 'How the value is communicated and amplified.' },
];

export const SOURCE = { title: 'Value Generation', author: 'Alex M H Smith' };
