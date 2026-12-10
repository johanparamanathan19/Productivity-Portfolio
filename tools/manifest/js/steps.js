/**
 * How to Manifest — every word the tool shows, kept apart from logic.
 *
 * All of it paraphrases the practical sections of *Outsmarting Reality*
 * (Nero Knowledge, 2025) in our own words. Nothing here is quoted from the
 * book; the chapter each step draws on is named in `source` so the page can
 * credit it. Edit wording here without touching model.js or main.js.
 */

export const BOOK = {
  title: 'Outsmarting Reality',
  author: 'Nero Knowledge',
};

/**
 * Areas of life. The choice in step 1 picks which examples steps 3, 5, 6 and
 * 7 suggest — the book gives its own examples for love, a job, income, a
 * physique and a business; these are ours, in the same spirit.
 */
export const AREAS = [
  {
    id: 'love',
    label: 'Love',
    beliefs: [
      'There are good people everywhere, and some of them are looking for someone like me.',
      'I am easy to love.',
    ],
    dropping: 'There are no good partners left.',
    sentence: "I'm finally with someone who really sees me.",
    line: "This is exactly the love you deserve. Look how happy you are.",
    source: 'Show more warmth to the people already in my life.',
  },
  {
    id: 'money',
    label: 'Money',
    beliefs: [
      'I always have more than enough.',
      "Money can come to me easily. It doesn't have to be a grind.",
    ],
    dropping: 'You have to work yourself into the ground to have money.',
    sentence: 'I have more than I need now.',
    line: "I can't believe how well you're doing!",
    source: 'Tip well, and give a little away freely.',
  },
  {
    id: 'career',
    label: 'Career',
    beliefs: [
      'My work gets noticed and valued.',
      'The right roles find me.',
    ],
    dropping: "It's all about who you know.",
    sentence: "I'm so glad I got this role.",
    line: "Congratulations! I knew you'd get it.",
    source: "Point out a colleague's good work, out loud.",
  },
  {
    id: 'body',
    label: 'Body & health',
    beliefs: [
      'Getting fit comes naturally to me.',
      'My body responds quickly to how I treat it.',
    ],
    dropping: 'It only gets harder from here.',
    sentence: "I'm in the best shape of my life.",
    line: "You look amazing. You have to show me what you're doing.",
    source: 'Encourage a friend who is working on their own health.',
  },
  {
    id: 'business',
    label: 'Business',
    beliefs: [
      'Clients find me easily.',
      'People are glad to pay for what I make.',
    ],
    dropping: 'The market is too crowded for someone new.',
    sentence: 'Sales keep coming in these days.',
    line: 'How does it feel to be doing this well?',
    source: "Help with someone else's project, for nothing in return.",
  },
  {
    id: 'other',
    label: 'Something else',
    beliefs: [
      'This comes to me more easily than I expected.',
      'I already have what it takes.',
    ],
    dropping: "People like me don't get things like that.",
    sentence: "It's done, and it already feels normal.",
    line: "I'm so happy for you. You did it.",
    source: "Give other people what I'm hoping to receive.",
  },
];

/** Feelings people most often find underneath a desire. */
export const FEELINGS = [
  'secure', 'free', 'calm', 'relieved', 'proud', 'accomplished',
  'seen', 'appreciated', 'loved', 'confident', 'grateful', 'at peace',
];

/**
 * Everyday moods and their opposite. The first six pairs are the book's
 * own; the rest follow the same idea. Step 2 suggests the opposite when you
 * pick a mood, and you can always overwrite it.
 */
export const POLARITY = [
  ['unseen', 'seen'],
  ['unappreciated', 'appreciated'],
  ['like a burden', 'cherished'],
  ['defeated', 'victorious'],
  ['irritated', 'patient'],
  ['stressed', 'relieved'],
  ['worried', 'safe'],
  ['frustrated', 'at ease'],
  ['hopeless', 'hopeful'],
  ['inadequate', 'enough'],
  ['unqualified', 'qualified'],
  ['undeserving', 'deserving'],
  ['unlovable', 'lovable'],
  ['lonely', 'connected'],
  ['ashamed', 'proud'],
  ['guilty', 'at peace'],
  ['angry', 'calm'],
  ['sad', 'content'],
];

/** Touches for the scene. Any of them, or your own. */
export const TOUCHES = ['a hug', 'a high five', 'a hand on your shoulder', 'a fist bump', 'holding your hands'];

/**
 * Step 7's self-check. Every line is phrased so that "true now" is the
 * aligned answer. They are never scored: the book is clear that needing
 * proof works against you, and a percentage would be exactly that.
 */
export const CHECKS = [
  { id: 'withWithout', text: "I'm good with it, and I'm good without it." },
  { id: 'neverCame', text: 'I could still be happy if it never showed up.' },
  { id: 'feelNow', text: 'I already let myself feel the way I expect it to make me feel.' },
  { id: 'notWaiting', text: "I'm not waiting for proof before I feel good." },
  { id: 'small', text: 'It feels small and normal to me, not like a big deal.' },
];

/** The kinds of entry the evidence log accepts. */
export const EVIDENCE_KINDS = [
  { id: 'win', label: 'A sign it’s already here' },
  { id: 'nudge', label: 'A nudge I acted on' },
  { id: 'kept', label: 'I kept my word' },
  { id: 'small', label: 'A small thing showed up' },
];

/** The seven steps: title, a one-line why, and the chapter it comes from. */
export const STEPS = [
  {
    n: 1,
    title: 'Get clear',
    why: "You don't really want the thing. You want the way you think it would make you feel. Name both: the thing as precisely as you can, and the feeling underneath it.",
    source: 'The Desire of Your Desires',
  },
  {
    n: 2,
    title: 'Notice where you are',
    why: 'Whatever you feel about it most days is what keeps repeating. Name that feeling honestly, pick its opposite, and remember times you have already felt the opposite. However small they were, they count.',
    source: 'The Mechanics of the Universe',
  },
  {
    n: 3,
    title: 'Choose your beliefs',
    why: 'Beliefs are choices you made at some point, often without noticing. To live somewhere new, take on the beliefs you would have if you were already there, and drop the "common sense" that argues against it.',
    source: "You Don't Have Beliefs, They Have You · Transcend the Collective",
  },
  {
    n: 4,
    title: 'Keep your word',
    why: 'Conviction is built from self-trust, and self-trust is built from doing what you said you would. It does not have to be about the goal. Small promises you keep are the evidence.',
    source: 'The First Step to Mastering Reality · There’s No Creation Without Conviction',
  },
  {
    n: 5,
    title: 'Relax, then rehearse the scene',
    why: 'First relax properly. Then play a short scene in your head: someone who cares about you reacting to it already being true. Make it vivid enough that you feel it.',
    source: 'Redefining Manifestation · “On Earth, as It Is in Heaven”',
  },
  {
    n: 6,
    title: 'Carry the sentence',
    why: 'Take the feeling out of the scene and into your day with one short sentence you would naturally say once it is real. Repeat it in your head whenever you remember, and act quickly on the small nudges that come.',
    source: 'Redefining Manifestation · How to Know Exactly What Action to Take',
  },
  {
    n: 7,
    title: 'Let it go',
    why: 'Wanting tells you that you do not have it yet. The aim is to be fine either way: good with it, and good without it. When you feel that way, it stops being a big deal, and the book says that is when it comes.',
    source: 'The Annoying Law of the Universe · Redefining Manifestation',
  },
];

export const SCENE_RULES = [
  'Keep it short: one moment, not a whole film.',
  'Replay it on a loop, fading out and starting again.',
  'If the feeling won’t come, add detail: their voice, their face, the warmth of the touch.',
  'Stop as soon as it starts to feel like effort. Come back another time.',
];

export const SETTLE =
  'Sit or lie down and do nothing. Let your breathing slow. Wait until your body feels loose or heavy and your mind gets quieter. That might take five minutes or forty. It doesn’t matter how long, but don’t skip it.';

/** "When it goes wrong" — the book's emotional alchemy, in eight steps. */
export const ALCHEMY = [
  { title: 'Relax', text: 'Sit or lie somewhere quiet and let your body go loose.' },
  { title: 'Bring it to mind', text: 'Gently think about the situation, person or event that is getting to you.' },
  { title: 'Feel it fully', text: 'Let the feeling be as big as it is. Don’t push it away or argue with it.' },
  { title: 'Stay until it shifts', text: 'Stay with it until it starts to soften. Twenty minutes, an hour: there’s no rush.' },
  { title: 'Reach neutral', text: 'Eventually the charge fades and you can look at it without being pulled in.' },
  { title: 'Find the seed', text: 'From that calm place, look for something in it that points toward what you want: a lesson, an opening, a perspective.' },
  { title: 'Feel the shift', text: 'Focus on that seed and let yourself feel the lift it gives you.' },
  { title: 'Carry it', text: 'Go back to your day holding the seed. If your mind drifts back to the problem, steer it back gently.' },
];

export const GRACE = [
  {
    title: 'Slipping is normal',
    text: 'Moods rise and fall; that’s their nature. You haven’t gone back to the start. You only go back if you decide you have.',
  },
  {
    title: 'You only fell because you rose',
    text: 'Guilt and frustration feed the old pattern. Look at your evidence log instead and let yourself feel how far you came.',
  },
  {
    title: 'Drop the word “wrong”',
    text: 'Read the setback as old momentum running out, not a verdict. It isn’t proof that it isn’t working.',
  },
  {
    title: 'Stay calm in the chaos',
    text: 'The strength you are giving the problem is your own. You can point the same strength at staying calm.',
  },
];
