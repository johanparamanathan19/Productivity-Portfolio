/**
 * Game Theory — all of the copy.
 *
 * Station text, lens cards, chip options and per-scale wording live here,
 * apart from the logic in model.js, so the words can be edited without
 * touching code. Everything is our own paraphrase of the "Predictive
 * History" framework; none of it is presented as established fact.
 */

/** The three sizes of game. Changing scale only shows or hides panels. */
export const SCALES = [
  { id: 'everyday', label: 'Everyday', hint: 'a classroom, a family, a friend group, a dating market' },
  { id: 'organisation', label: 'Organisation', hint: 'a workplace, a company, a market, a club' },
  { id: 'geopolitical', label: 'Geopolitical', hint: 'states, blocs, a conflict between them' },
];

/** Default ring labels per scale, innermost first. */
export const RINGS = {
  everyday: ['Self', 'Home', 'School or work', 'Friends', 'Town', 'Country'],
  organisation: ['Self', 'Home', 'Team', 'Company', 'Industry', 'Country'],
  geopolitical: ['Leader', 'Inner circle', 'Elites', 'Nation', 'Region', 'World'],
};

/** Five pillars of the surrounding society, reworded for small games. */
export const PILLARS = [
  { id: 'demographics', label: 'Demographics', small: 'Who is here', prompt: 'Who is in this game, how many, how old, arriving or leaving?' },
  { id: 'economics', label: 'Economics', small: 'Money', prompt: 'Where does the money come from, and is there more or less of it each year?' },
  { id: 'culture', label: 'Culture', small: 'Culture', prompt: 'What is admired here, and what is laughed at?' },
  { id: 'politics', label: 'Politics', small: 'Who decides', prompt: 'Who makes the decisions, and how are they chosen or replaced?' },
  { id: 'religion', label: 'Religion and belief', small: 'Beliefs', prompt: 'What story about meaning or the future do people share here?' },
];

export const DIRECTIONS = [
  { id: 'up', text: '↑ Rising' },
  { id: 'steady', text: '→ Steady' },
  { id: 'down', text: '↓ Falling' },
];

/** Where a player's leverage comes from. */
export const LEVERS = [
  { id: 'rules', text: 'Sets the rules' },
  { id: 'money', text: 'Controls money or resources' },
  { id: 'veto', text: 'Can veto' },
  { id: 'exit', text: 'Can exit cheaply' },
  { id: 'info', text: 'Controls information or attention' },
  { id: 'numbers', text: 'Has the numbers' },
  { id: 'violence', text: 'Can use force' },
];

/** Real incentives that tend to sit behind a stated prize. */
export const INCENTIVES = [
  { id: 'status', text: 'Status' },
  { id: 'effort', text: 'Least effort, most return' },
  { id: 'attention', text: 'Attention' },
  { id: 'security', text: 'Security' },
  { id: 'money', text: 'Money' },
  { id: 'belonging', text: 'Belonging' },
  { id: 'control', text: 'Control' },
  { id: 'blame', text: 'Avoiding blame' },
  { id: 'survival', text: 'Staying in power' },
];

/** Signs that a game is built like a casino. */
export const CASINO_SIGNS = [
  { id: 'house', text: 'The house wins over time' },
  { id: 'ceiling', text: 'There’s a ceiling on how far you can rise' },
  { id: 'rewrite', text: 'The people who benefit can change the rules' },
  { id: 'exit', text: 'Entry is cheap, exit is expensive' },
  { id: 'energy', text: 'It rewards energy spent, not results won' },
  { id: 'score', text: 'The house keeps the scoreboard' },
];

export const VERDICTS = [
  { id: 'fair', text: 'Fair' },
  { id: 'tilted', text: 'Tilted' },
  { id: 'rigged', text: 'Rigged' },
];

export const RATING_WORDS = ['', 'Very low', 'Low', 'Middling', 'High', 'Very high'];

/** The escalation ladder, in the framework's ranked order: most decisive first. */
export const RUNGS = [
  { id: 0, label: 'Narrative', hint: 'the story people believe about who is right and who is winning' },
  { id: 1, label: 'Political', hint: 'alliances, legitimacy, votes, recognition' },
  { id: 2, label: 'Economic', hint: 'trade, sanctions, currency, supply chains' },
  { id: 3, label: 'Military', hint: 'force and the threat of it' },
];

export const STYLES = [
  { id: 'rigid', text: 'Rigid escalation dominance' },
  { id: 'calibrated', text: 'Calibrated flexibility' },
];

export const WAR_PILLARS = [
  { id: 'economics', label: 'Economics' },
  { id: 'organisation', label: 'Organisation' },
  { id: 'logistics', label: 'Logistics' },
];

/** The chess set for a state. */
export const PIECES = [
  { id: 'king', glyph: '♚', label: 'King', hint: 'The political system’s core vulnerability. What, if hit, ends the game for it?' },
  { id: 'queen', glyph: '♛', label: 'Queen', hint: 'Its grand strategy. The one move it keeps trying to make.' },
  { id: 'bishop', glyph: '♝', label: 'Bishop', hint: 'An attack vector, e.g. religion, propaganda, technology.' },
  { id: 'knight', glyph: '♞', label: 'Knight', hint: 'An attack vector that jumps over obstacles, e.g. currency, proxies, cyber.' },
  { id: 'rook', glyph: '♜', label: 'Rook', hint: 'A heavy, straight-line vector, e.g. geography, a navy, energy.' },
  { id: 'pawns', glyph: '♟', label: 'Pawns', hint: 'Who it is willing to sacrifice.' },
];

/** Default names of the three vectors, per scale. */
export const VECTORS = {
  big: ['Geopolitics and economics', 'Religious or end-times scripts', 'Imperial decline'],
  small: ['Money', 'Story or belief', 'Decline of the current top player'],
};

export const CONFIDENCE = [
  { id: 'low', text: 'Low' },
  { id: 'medium', text: 'Medium' },
  { id: 'high', text: 'High' },
];

export const PRED_STATUS = [
  { id: 'open', text: 'Open' },
  { id: 'held', text: 'Held' },
  { id: 'broken', text: 'Broken' },
];

/**
 * The five stations. `idea` is shown at the top of each station; `lenses`
 * are the creative prompts you can try there.
 */
export const STATIONS = [
  {
    n: 1,
    id: 'triad',
    title: 'The triad',
    short: 'Players, rules, incentives',
    idea: [
      'Every game has three parts: who plays, what the rules are, and what people actually want. Rank players by leverage, not by headcount or title. In a school the students are the majority, but parents and teachers set the game.',
      'Then test the rules. If the game is built like a casino, to take your energy while capping your rise, playing by the rules guarantees you lose.',
      'Last, look past the stated prize to the real incentives, and find where the strongest players’ interests line up. That convergence point is the real game. A strategy that ignores it gets rejected.',
    ],
    lenses: [
      { id: 'exit', title: 'Follow the exit', prompt: 'Who could walk away tomorrow at no cost? Whoever can leave cheaply has leverage over those who can’t.' },
      { id: 'score', title: 'Who keeps score?', prompt: 'Who decides what counts as winning, and who writes it down? Whoever keeps the scoreboard usually owns the house.' },
      { id: 'delete', title: 'Delete the prize', prompt: 'If the stated prize vanished tomorrow, who would keep playing, and why? What’s left is the real incentive.' },
      { id: 'shadow', title: 'Shadow budget', prompt: 'Where do the players’ time and attention actually go, not where they say they go?' },
      { id: 'newcomer', title: 'The newcomer’s eyes', prompt: 'What would someone joining today find strange about how this game works?' },
    ],
  },
  {
    n: 2,
    id: 'context',
    title: 'Context',
    short: 'Pillars and nested games',
    idea: [
      'No game is played in a vacuum. Five pillars of the surrounding society shape it: demographics, economics, culture, politics and religion. Shift one and the same human impulse turns into a different game.',
      'Everyone also plays several games at once, nested inside each other: home, work, city, nation. The Law of Proximity says the closest one drives decisions. A nation’s moves abroad are often driven more by competition among its own elites than by any foreign threat.',
    ],
    lenses: [
      { id: 'swap', title: 'Swap the society', prompt: 'Move this exact game to another country or another decade. Which pillar changes the game most?' },
      { id: 'closer', title: 'One ring closer', prompt: 'For the player you understand least: what is the game one ring closer to them, and what does it ask of them?' },
      { id: 'flip', title: 'Flip a pillar', prompt: 'Pick the pillar most likely to shift in the next few years. Who gains leverage if it flips?' },
      { id: 'home', title: 'What happens at home?', prompt: 'What would the most powerful player need to explain to the people closest to them if they lost?' },
    ],
  },
  {
    n: 3,
    id: 'power',
    title: 'Power',
    short: 'Vitality, asymmetry, escalation',
    idea: [
      'The framework scores a side’s vitality as Mass × Energy × Coordination, and treats coordination as about four times, and energy about twice, as decisive as mass. A small, driven, tightly coordinated group can beat a large, tired, divided one.',
      'Incumbents have mass, organisation and depth. Underdogs have energy, openness and cohesion. Over time an incumbent’s strengths can decay into liabilities: inequality, too many elites competing for too few top places, and hubris.',
      'For conflicts between states, the framework also maps each side as a chess set and scores escalation on four ranked levels: narrative first, then political, economic and military.',
    ],
    lenses: [
      { id: 'pawn', title: 'The pawn question', prompt: 'Who is being spent in this game, and do they know it?' },
      { id: 'decay', title: 'Strength into weakness', prompt: 'Take the incumbent’s biggest strength. How could it become the thing that brings it down?' },
      { id: 'small', title: 'The small, coordinated group', prompt: 'Which small group here is more coordinated than its size suggests?' },
      { id: 'story', title: 'Who is winning the story?', prompt: 'Forget the scoreboard. Which side do onlookers believe is right, and which do they believe is winning?' },
    ],
  },
  {
    n: 4,
    id: 'cave',
    title: 'Behind the cave',
    short: 'Surface, coordination, vectors',
    idea: [
      'Like the shadows on the wall of Plato’s cave, the explanation everyone repeats may be a projection of something else. Look at what might be casting it.',
      'Hidden coordination needs three things at once: secrecy, trust and a shared script. If one is missing, the claim is weak. A claim is never stronger than its weakest leg.',
      'Never rely on one explanation. Test whether three independent vectors point to the same outcome. One is a story, two is a pattern, three that agree is a signal.',
    ],
    lenses: [
      { id: 'steelman', title: 'Steelman the surface', prompt: 'Before you look underneath, make the official story as strong as you can. Does it still fail? Where?' },
      { id: 'benefit', title: 'Who loses if this works?', prompt: 'Pick the move everyone is talking about. Who pays for it, and are they saying so?' },
      { id: 'quiet', title: 'Who is quiet?', prompt: 'Which player with a lot to lose is saying surprisingly little?' },
      { id: 'false', title: 'What would you see if you were wrong?', prompt: 'If your hidden explanation were false, what would you expect to see instead?' },
    ],
  },
  {
    n: 5,
    id: 'predict',
    title: 'Predict',
    short: 'Skeleton, predictions, falsifiers',
    idea: [
      'Build the skeleton before the facts: a few sentences on the structure you think drives this game. Then make specific predictions from it.',
      'For each one, say up front which observable event would prove you wrong. When one happens, don’t explain it away. Mark the prediction broken and rebuild the model.',
    ],
    lenses: [
      { id: 'premortem', title: 'Pre-mortem', prompt: 'It is a year from now and your main prediction broke. What was the most likely reason?' },
      { id: 'boring', title: 'The boring prediction', prompt: 'What is the most boring outcome, the one where nothing changes? Why won’t it happen?' },
      { id: 'tell', title: 'The first tell', prompt: 'What is the earliest, smallest sign that your model is working?' },
    ],
  },
];

/** Labels for the worked examples, matched to a board's scale. */
export const EXAMPLE_FOR_SCALE = {
  everyday: 'classroom',
  organisation: 'promotion',
  geopolitical: 'athens',
};
