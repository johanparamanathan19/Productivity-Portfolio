/**
 * Game Theory — the three worked examples.
 *
 * Plain data in the same shape as a saved board (see model.js). They are
 * read-only on the page and can be copied into your own boards. The
 * geopolitical one is deliberately historical (Athens and Sparta, seen from
 * 432 BC), so the tool never takes a side in a live conflict, and because
 * history lets the predictions be marked held or broken.
 */

const player = (id, name, leverage, size, levers, stated, real, ring, note = '') => ({
  id, name, leverage, size, levers, stated, real, realCustom: '', ring, note,
});

const pillar = (now, shift, dir) => ({ now, shift, dir });

export const EXAMPLES = [
  {
    id: 'classroom',
    title: 'A classroom',
    scale: 'everyday',
    blurb: 'Students outnumber everyone, and still sit near the bottom of the ladder.',
    players: [
      player('p_head', 'Head of school', 5, 1, ['rules', 'money', 'veto'], 'A good education for every child', ['survival', 'status', 'blame'], 4, 'Competes with other schools on results and reputation.'),
      player('p_parents', 'Parents', 5, 4, ['veto', 'info', 'money'], 'Their child’s success', ['status', 'security'], 1),
      player('p_teachers', 'Teachers', 4, 2, ['rules', 'info'], 'Learning', ['effort', 'security', 'blame'], 2),
      player('p_students', 'Students', 2, 5, ['numbers'], 'Good grades', ['status', 'belonging', 'effort', 'attention'], 3),
    ],
    rules: {
      list: 'Grades come from tests and homework.\nTeachers decide seating, pace and what counts as “good work”.\nParents can complain to the head; students can’t, not directly.\nUnwritten: the quiet, tidy student gets the benefit of the doubt.',
      signs: ['score', 'energy', 'rewrite'],
      verdict: 'tilted',
      nextGame: '',
    },
    convergence: {
      text: 'Everyone with leverage wants a calm class whose results look good on paper: parents for status, teachers for a quiet day, the head for the school’s ranking.',
      strategies: [
        { id: 's1', text: 'Be visibly reliable on the things that get reported home', serves: 'yes' },
        { id: 's2', text: 'Argue in front of the class that the marking is unfair', serves: 'no' },
      ],
    },
    pillars: {
      demographics: pillar('30 students, 1 teacher per class', 'Classes getting bigger', 'up'),
      economics: pillar('School funding follows results and numbers', 'Budgets tight, private tutoring growing', 'down'),
      culture: pillar('Being “smart” is admired, trying hard is mocked', 'Social media status matters more each year', 'up'),
      politics: pillar('Head decides, parents lobby', 'Parents get more say through online channels', 'up'),
      religion: pillar('Shared belief: grades decide your future', 'Doubt growing as degrees pay less', 'down'),
    },
    proximity: 'Students play the friend-group game first. Status with friends drives what they do in class far more than grades do.',
    rings: ['Self', 'Home', 'School or work', 'Friends', 'Town', 'Country'],
    vitality: {
      p_students: { mass: 5, energy: 3, coordination: 1 },
      p_teachers: { mass: 2, energy: 2, coordination: 4 },
      p_parents: { mass: 4, energy: 3, coordination: 2 },
    },
    contrast: {
      incumbentId: 'p_teachers',
      underdogId: 'p_students',
      incumbent: { mass: 3, organisation: 5, depth: 4 },
      underdog: { energy: 4, openness: 4, cohesion: 2 },
      decay: {
        inequality: 'Same rules for everyone, but some families pay for tutoring.',
        overproduction: 'Too many good students chasing too few top grades and places.',
        hubris: 'Assumes students will always comply because they always have.',
      },
    },
    chess: {},
    escalation: {},
    cave: {
      surface: 'Grades measure how much you learned.',
      underneath: 'Grades partly measure how well you fit the classroom routine, and they’re how the school proves itself to parents.',
      coordination: { secrecy: 1, trust: 3, script: 4, evidence: 'No plot is needed. The incentives line up in the open.' },
      outcome: 'Quiet, reliable students get better grades than equally able loud ones.',
      vectors: [
        { label: 'Money', reasoning: 'The school is ranked and funded on results and calm.', agrees: 'yes' },
        { label: 'Story or belief', reasoning: 'The “good student” story rewards tidiness and compliance.', agrees: 'yes' },
        { label: 'Decline of the current top player', reasoning: 'Teacher authority is slipping as students find other sources online, which may give loud students more room.', agrees: 'no' },
      ],
    },
    skeleton: 'The real game is a calm class that looks good on paper. Parents and the head hold the leverage; students hold the numbers but no coordination. Students mostly play the friend-group game, so anything that costs status with friends fails, however sensible.',
    predictions: [
      {
        id: 'x1',
        text: 'If I hand work in early and ask one good question per lesson, my grade goes up by the next report.',
        by: 'Next report',
        confidence: 'medium',
        falsifiers: 'A full term of doing it and the next report shows no change.',
        status: 'open',
        note: '',
      },
    ],
    lenses: {
      exit: 'Nobody can exit cheaply except parents, who can move their child to another school. That’s why the head listens to them.',
      closer: 'For the students, the closer game is the friend group. Status there beats grades.',
    },
  },

  {
    id: 'promotion',
    title: 'A promotion at work',
    scale: 'organisation',
    blurb: 'Working harder is a casino move. The convergence point is a safe pick.',
    players: [
      player('p_dir', 'Director', 5, 1, ['rules', 'veto', 'money'], 'The best person for the role', ['control', 'blame', 'status'], 3, 'Answers to a VP who wants no surprises.'),
      player('p_mgr', 'My manager', 4, 1, ['info', 'veto'], 'Growing their people', ['effort', 'security'], 2),
      player('p_hr', 'HR', 3, 1, ['rules', 'info'], 'A fair process', ['blame', 'security'], 3),
      player('p_rival', 'Rival colleague', 2, 1, ['info'], 'The promotion', ['status', 'attention'], 2),
      player('p_me', 'Me', 2, 1, ['exit'], 'The promotion', ['money', 'status'], 0),
      player('p_team', 'The team', 1, 5, ['numbers'], 'A good lead', ['belonging', 'effort'], 2),
    ],
    rules: {
      list: 'Promotions are decided once a year in a calibration meeting.\nYour manager puts you forward; the director decides.\nUnwritten: being seen by the director counts more than output.',
      signs: ['energy', 'score', 'ceiling'],
      verdict: 'tilted',
      nextGame: 'Get an outside offer. The market next door sets my price better than the review does.',
    },
    convergence: {
      text: 'The director and my manager both want a promotion that makes them look good and costs them nothing: a safe pick who won’t leave a hole behind.',
      strategies: [
        { id: 's1', text: 'Train my replacement before I ask, so promoting me leaves no hole', serves: 'yes' },
        { id: 's2', text: 'Work longer hours to prove myself', serves: 'no' },
        { id: 's3', text: 'Ask the director what “ready” looks like, before calibration', serves: 'yes' },
      ],
    },
    pillars: {
      demographics: pillar('A team of eight, two people at my level', 'A hiring freeze', 'down'),
      economics: pillar('One promotion budgeted this year', 'Costs under review', 'down'),
      culture: pillar('Visibility is rewarded, quiet work isn’t', 'More remote work, less face time', 'steady'),
      politics: pillar('Director decides, VP signs off', 'A reorganisation is rumoured', 'up'),
      religion: pillar('“We promote people who already act at the next level”', '', 'steady'),
    },
    proximity: 'The director’s closest game isn’t my team, it’s their own standing with the VP. Whoever makes them look safe there wins.',
    rings: ['Self', 'Home', 'Team', 'Company', 'Industry', 'Country'],
    vitality: {
      p_me: { mass: 2, energy: 4, coordination: 2 },
      p_rival: { mass: 2, energy: 3, coordination: 4 },
    },
    contrast: {
      incumbentId: 'p_rival',
      underdogId: 'p_me',
      incumbent: { mass: 3, organisation: 4, depth: 3 },
      underdog: { energy: 4, openness: 4, cohesion: 2 },
      decay: {
        inequality: '',
        overproduction: 'Two people ready for one slot, and more coming up behind.',
        hubris: 'Assumes the role is theirs because they’re already visible.',
      },
    },
    chess: {},
    escalation: {},
    cave: {
      surface: 'It goes to whoever performs best this year.',
      underneath: 'It goes to whoever the director already trusts in meetings. Performance is the explanation given afterwards.',
      coordination: { secrecy: 4, trust: 3, script: 3, evidence: 'The rival has lunch with the director’s deputy every week.' },
      outcome: 'The rival gets it this cycle.',
      vectors: [
        { label: 'Money', reasoning: 'There’s budget for one, and keeping me costs less if I stay where I am.', agrees: 'yes' },
        { label: 'Story or belief', reasoning: '“Already acts at the next level” fits the rival’s visibility.', agrees: 'yes' },
        { label: 'Decline of the current top player', reasoning: 'My manager is losing standing in the reorganisation, so their backing counts for less.', agrees: 'yes' },
      ],
    },
    skeleton: 'The real game is the director looking safe to the VP. A promotion is a risk decision, not a reward. Coordination beats effort: the rival has allies, I have hours. The only fair game nearby is the outside market.',
    predictions: [
      {
        id: 'x1',
        text: 'If I raise it with the director directly before calibration and bring a successor plan, I’ll be on the shortlist.',
        by: 'Next review cycle',
        confidence: 'medium',
        falsifiers: 'The shortlist comes out without me, even though I raised it and brought the plan.',
        status: 'open',
        note: '',
      },
      {
        id: 'x2',
        text: 'Without that, the rival gets it this cycle.',
        by: 'Next review cycle',
        confidence: 'high',
        falsifiers: 'The promotion goes to me or to an outside hire.',
        status: 'open',
        note: '',
      },
    ],
    lenses: {
      delete: 'If the title disappeared, I’d still want the money. The director would still want no surprises. That tells me which one to talk about.',
      pawn: 'The team is the pawn. Nobody asked them who they want as a lead.',
    },
  },

  {
    id: 'athens',
    title: 'Athens and Sparta, 432 BC',
    scale: 'geopolitical',
    blurb: 'A sea power and a land power on the eve of war. History tells us which predictions held.',
    players: [
      player('p_ath', 'Athens', 5, 4, ['money', 'rules', 'info'], 'Freedom of the seas, protecting its allies', ['control', 'money', 'status'], 3, 'Leads the Delian League and collects tribute from it.'),
      player('p_spa', 'Sparta', 4, 2, ['violence', 'veto'], 'Freeing the Greeks from Athenian tyranny', ['survival', 'security', 'status'], 3, 'A small citizen body living on top of a much larger enslaved helot population.'),
      player('p_per', 'Persia', 4, 5, ['money'], 'Staying out of Greek quarrels', ['control', 'security'], 5, 'Lost the Ionian Greek cities and wants them back.'),
      player('p_cor', 'Corinth', 3, 2, ['info'], 'Justice for its colonies', ['money', 'security'], 4, 'Trade rival of Athens, pushing Sparta to act.'),
    ],
    rules: {
      list: 'The Thirty Years’ Peace (446 BC) splits Greece into two blocs.\nDisputes are meant to go to arbitration.\nAllies are bound by oaths; leaving the Athenian league is treated as revolt.',
      signs: ['rewrite', 'exit', 'house'],
      verdict: 'tilted',
      nextGame: '',
    },
    convergence: {
      text: 'Both leaderships need the war to look defensive to their own people and allies. Athens can’t be seen to lose an ally; Sparta can’t be seen to let one down.',
      strategies: [
        { id: 's1', text: 'Athens: avoid land battles, hold the walls, raid by sea', serves: 'yes' },
        { id: 's2', text: 'Athens: punish Megara with a trade ban', serves: 'no' },
      ],
    },
    pillars: {
      demographics: pillar('Athens has many citizens; Sparta few, over many helots', 'Spartan citizen numbers shrinking', 'down'),
      economics: pillar('Athens rich from tribute, trade and silver', 'Athenian reserves spent on building and war', 'down'),
      culture: pillar('Athens open and restless; Sparta closed and disciplined', '', 'steady'),
      politics: pillar('Athenian democracy led by Pericles; Spartan kings and ephors', 'Athenian politics turning to ambitious new men', 'up'),
      religion: pillar('Shared gods, oracles and festivals', 'Delphi seen as leaning towards Sparta', 'steady'),
    },
    proximity: 'Sparta’s closest game is at home: keeping the helots down. That makes it slow to send its army far, whatever happens abroad.',
    rings: ['Leader', 'Inner circle', 'Elites', 'Nation', 'Region', 'World'],
    vitality: {
      p_ath: { mass: 4, energy: 4, coordination: 3 },
      p_spa: { mass: 3, energy: 3, coordination: 5 },
      p_per: { mass: 5, energy: 2, coordination: 3 },
      p_cor: { mass: 2, energy: 4, coordination: 3 },
    },
    contrast: {
      incumbentId: 'p_ath',
      underdogId: 'p_spa',
      incumbent: { mass: 5, organisation: 4, depth: 4 },
      underdog: { energy: 3, openness: 1, cohesion: 5 },
      decay: {
        inequality: 'The allies pay tribute that builds Athens’ temples.',
        overproduction: 'Ambitious young aristocrats compete for glory and push for bigger ventures.',
        hubris: 'The belief that the fleet can do anything, anywhere.',
      },
    },
    chess: {
      p_ath: { king: 'Grain imports by sea and the allies’ tribute', queen: 'Outlast Sparta behind the Long Walls', bishop: 'The story of Athens as the school of Greece', knight: 'Stirring up democrats in other cities', rook: 'The navy', pawns: 'The farmers of Attica, whose land is left to be raided' },
      p_spa: { king: 'The helots: a revolt at home', queen: 'Invade Attica each year until Athens gives in', bishop: '“Freedom for the Greeks”', knight: 'Persian money, later', rook: 'The hoplite army', pawns: 'Its allies’ soldiers' },
    },
    escalation: {
      p_ath: { now: 2, strongest: 2, style: 'calibrated', pillars: { economics: 5, organisation: 4, logistics: 4 } },
      p_spa: { now: 1, strongest: 3, style: 'rigid', pillars: { economics: 2, organisation: 4, logistics: 2 } },
    },
    cave: {
      surface: 'The war is about small quarrels: Corcyra, Potidaea and the Megarian trade ban.',
      underneath: 'Sparta fears Athens’ growing power. The quarrels are the occasion, not the cause.',
      coordination: { secrecy: 2, trust: 3, script: 4, evidence: 'Corinth lobbies openly at Sparta’s assembly.' },
      outcome: 'Athens loses its empire within a generation.',
      vectors: [
        { label: 'Geopolitics and economics', reasoning: 'A sea power can’t beat a land power on land, and its income depends on allies who resent it.', agrees: 'yes' },
        { label: 'Religious or end-times scripts', reasoning: 'Delphi is said to promise Sparta help; when plague hits Athens, many read it as the god’s side.', agrees: 'yes' },
        { label: 'Imperial decline', reasoning: 'Tribute-funded hubris invites overreach.', agrees: 'yes' },
      ],
    },
    skeleton: 'A long war of a whale against an elephant. Neither can strike the other’s core directly. The side whose inner game breaks first loses: Athens through overreach and its own politics, Sparta through a helot revolt. Outside money decides the sea.',
    predictions: [
      {
        id: 'x1',
        text: 'Neither side wins quickly. Expect at least ten years without a decision.',
        by: '421 BC',
        confidence: 'high',
        falsifiers: 'Either side asks for terms within five years.',
        status: 'held',
        note: 'The first phase ended in the Peace of Nicias (421 BC), a draw.',
      },
      {
        id: 'x2',
        text: 'Sparta can’t win at sea without outside money.',
        by: 'End of the war',
        confidence: 'high',
        falsifiers: 'Sparta beats the Athenian fleet with only its own and its allies’ resources.',
        status: 'held',
        note: 'Persian funding paid for the Spartan fleet that won at Aegospotami (405 BC).',
      },
      {
        id: 'x3',
        text: 'Athenian democracy holds steady through the war.',
        by: 'End of the war',
        confidence: 'medium',
        falsifiers: 'An oligarchic coup in Athens.',
        status: 'broken',
        note: 'The coup of the Four Hundred (411 BC). The model underrated Athens’ inner game. Rebuild: station 2.',
      },
    ],
    lenses: {
      pawn: 'Attica’s farmers watch their land burn every summer so the strategy can work.',
      decay: 'Athens’ fleet, its biggest strength, makes distant adventures look easy. Sicily (415 BC) is the result.',
    },
  },
];

/** @param {string} id */
export function exampleById(id) {
  return EXAMPLES.find((e) => e.id === id) || null;
}
