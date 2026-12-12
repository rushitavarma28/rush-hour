// ---------------------------------------------------------------
// Recurring regulars + walk-in locals
// ---------------------------------------------------------------

export const RECURRING = {
  mabel: {
    id: 'mabel',
    name: 'Mabel Hart',
    role: 'Retired librarian',
    age: 72,
    personality: 'Warm, precise, quietly mischievous.',
    blurb: 'Runs the corner table like a reading room. Tips in exact change and good advice.',
    preferred: 'americano',
    patience: 1.35,
    schedule: { startDay: 1, every: 1, phase: 'morning' },
    accent: '#c98d82',
    look: { skin: '#e7b58d', hair: '#d8d2c4', top: '#7d9683', bottom: '#5b5a4e', style: 'bun', glasses: true },
    greeting: 'Morning, dear. Is the corner table behaving itself?',
    regularLines: [
      'The usual, when you have a moment. I am in no hurry at all.',
      'This place smells like a good chapter.',
      'I told the book club about your Americano. You may have created a monster.',
      'One shot, a little room for cream. You remembered.',
    ],
    reaction: {
      great: 'Oh, that is exactly right. You have a librarian\'s memory for detail.',
      ok: 'Lovely. A touch strong, but so am I.',
      bad: 'Well. It is warm, and so is the company.',
    },
  },
  theo: {
    id: 'theo',
    name: 'Theo Park',
    role: 'Grad student',
    age: 23,
    personality: 'Anxious, funny, overcaffeinated.',
    blurb: 'His thesis is due "in two weeks" every week. Orders a latte, opens six tabs.',
    preferred: 'latte',
    patience: 0.9,
    schedule: { startDay: 1, every: 2, phase: 'afternoon' },
    accent: '#8ba382',
    look: { skin: '#e6c39d', hair: '#312a28', top: '#9b6a55', bottom: '#404b57', style: 'messy', glasses: true },
    greeting: 'Hi, hello. Sorry. Is this seat still the quiet one?',
    regularLines: [
      'One latte, please. If it\'s possible to make it, uh, urgent?',
      'I have rewritten the same sentence forty times. It is now a very good sentence.',
      'Do you think a thesis can be about coffee? Asking for a friend. The friend is me.',
      'I\'ll take the usual. And maybe a straw for morale.',
    ],
    reaction: {
      great: 'This is the best thing that has happened to me all week, and it is Monday.',
      ok: 'Great, great. Fuels the machine. Thank you.',
      bad: 'It\'s fine! I mean, it\'s coffee. It will do the coffee thing.',
    },
  },
  iris: {
    id: 'iris',
    name: 'Iris Vale',
    role: 'Painter',
    age: 28,
    personality: 'Curious, dramatic, sees stories in everything.',
    blurb: 'Always sketching the light. Claims your mochas are "a mood, not a drink".',
    preferred: 'mocha',
    patience: 1.0,
    schedule: { startDay: 2, every: 2, phase: 'afternoon' },
    accent: '#d69a62',
    look: { skin: '#b97f5d', hair: '#7c3f37', top: '#d0a05f', bottom: '#4f5a46', style: 'long' },
    greeting: 'Don\'t move. The light on you just then — extraordinary.',
    regularLines: [
      'A mocha, please. Extra chocolate. I\'m working in earth tones today.',
      'I\'m painting the café. You\'re in it, but you\'re mostly a shadow with excellent posture.',
      'The trouble with coffee is that it keeps disappearing while I paint it.',
      'I need something bitter and sweet. The drink, too.',
    ],
    reaction: {
      great: 'That is a complete painting. I would hang it in a museum. I would hang it right here.',
      ok: 'Delicious. The composition needs work, but delicious.',
      bad: 'Interesting. Bold. Slightly tragic. I respect it.',
    },
  },
  finch: {
    id: 'finch',
    name: 'Arthur Finch',
    role: 'Accountant',
    age: 39,
    personality: 'Brusque, efficient, secretly sentimental.',
    blurb: 'In and out in four minutes. Has been coming for three years. Never once sat down.',
    preferred: 'espresso',
    patience: 0.65,
    schedule: { startDay: 2, every: 1, phase: 'morning' },
    accent: '#7e6a58',
    look: { skin: '#d9ab84', hair: '#4a3a30', top: '#6d7a86', bottom: '#3e4650', style: 'side', tie: '#a35443' },
    greeting: 'Espresso. Small. I have a 9:15 and a 9:20.',
    regularLines: [
      'Quick one, please. I\'m already late, and it is technically not my fault.',
      'Same as ever. I\'m not a complicated man, I just have a complicated calendar.',
      'Do you do receipts? Never mind. Don\'t. Better without.',
      'I\'ll be in and out. No need to write my name on it. I know my name.',
    ],
    reaction: {
      great: 'Perfect. Ten seconds. Maybe nine. I\'ll be back tomorrow.',
      ok: 'Good. Fine. I\'m off. Thank you.',
      bad: 'It\'s coffee. That\'s the assignment. I\'ll drink it in the cab.',
    },
  },
  noor: {
    id: 'noor',
    name: 'Noor Haddad',
    role: 'Letter writer',
    age: 25,
    personality: 'Quiet, observant, tender.',
    blurb: 'Writes letters by the window in careful handwriting. Orders iced coffee, even in winter.',
    preferred: 'iced',
    patience: 1.15,
    schedule: { startDay: 3, every: 2, phase: 'evening' },
    accent: '#9b8db5',
    look: { skin: '#c9926c', hair: '#2e252b', top: '#8b7fa8', bottom: '#4a4254', style: 'braid', scarf: '#c98d82' },
    greeting: '...Iced coffee. Please. If that\'s all right.',
    regularLines: [
      'The window seat, if it\'s free. I won\'t be long. Probably.',
      'Iced coffee, please. The cold makes the words come slower.',
      'The rain is good for letter writing. It gives you something to pause at.',
      'I always mean to order something warm. Then I see the window and forget.',
    ],
    reaction: {
      great: '...Thank you. That\'s exactly how it should taste.',
      ok: 'Good. Thank you. Really.',
      bad: '...It\'s okay. I can drink this.',
    },
  },
  june: {
    id: 'june',
    name: 'June Okafor',
    role: 'Florist next door',
    age: 31,
    personality: 'Bright, generous, gently nosy.',
    blurb: 'Keeps the café in flowers and gossip. Her cappuccino must have "a ridiculous amount of foam".',
    preferred: 'cappuccino',
    patience: 1.0,
    schedule: { startDay: 4, every: 3, phase: 'afternoon' },
    accent: '#c7a0b1',
    look: { skin: '#8a5a3c', hair: '#1f1a18', top: '#c7a0b1', bottom: '#51654c', style: 'bun2', apron: true },
    greeting: 'Brought you the good flowers. The ones that agree with coffee.',
    regularLines: [
      'A cappuccino, please. Foam should be tall enough to need a permit.',
      'The hydrangeas are staging a coup. You\'ll want to see it.',
      'I put a sprig of rosemary on your counter. It\'s a café now, it\'s official.',
      'One cappuccino. I\'ll drink it standing up, like a professional.',
    ],
    reaction: {
      great: 'That is a masterpiece. I\'m putting you on the flower shop chalkboard.',
      ok: 'Mmm. Friendly foam. Good work.',
      bad: 'Honey. The foam and I need to talk.',
    },
  },
};

export const RECURRING_ORDER = ['mabel', 'theo', 'iris', 'finch', 'noor', 'june'];

// Walk-in locals get generated visits, but still have names and faces.
export const WALKINS = [
  {
    id: 'wina', name: 'Wina Sol', role: 'Night-shift nurse', preferred: ['latte', 'americano'],
    patience: 1.0, accent: '#8ba382',
    look: { skin: '#c98e68', hair: '#2e2320', top: '#7e9b7a', bottom: '#3f4a44', style: 'side' },
    lines: ['I just got off work. Everything on the menu sounds like a lullaby.'],
  },
  {
    id: 'dov', name: 'Dov Adler', role: 'Bookseller', preferred: ['cappuccino', 'espresso'],
    patience: 1.1, accent: '#b8783f',
    look: { skin: '#e0b38e', hair: '#c3b6a2', top: '#8a6a4f', bottom: '#4d4436', style: 'messy', glasses: true },
    lines: ['I brought a book I can\'t sell. It\'s yours if the coffee\'s good.'],
  },
  {
    id: 'sana', name: 'Sana Iqbal', role: 'Urban planner', preferred: ['iced', 'latte'],
    patience: 0.9, accent: '#c98d82',
    look: { skin: '#a97251', hair: '#211a18', top: '#b76f57', bottom: '#3e4f58', style: 'long' },
    lines: ['Have you considered more trees out front? I have opinions and a clipboard.'],
  },
  {
    id: 'pip', name: 'Pip Nguyen', role: 'Illustrator', preferred: ['mocha', 'hotchoc'],
    patience: 1.2, accent: '#d6a25f',
    look: { skin: '#e8c39f', hair: '#4b6a63', top: '#e0b05f', bottom: '#5d5568', style: 'bun' },
    lines: ['I\'m drawing every cup in the city. Yours has the best personality.'],
  },
  {
    id: 'omar', name: 'Omar Reyes', role: 'Music teacher', preferred: ['americano', 'cappuccino'],
    patience: 1.05, accent: '#7e8f9b',
    look: { skin: '#b9815d', hair: '#332620', top: '#5b7b8c', bottom: '#3f3b35', style: 'side', glasses: true },
    lines: ['My students are playing scales. I am playing hooky.'],
  },
  {
    id: 'tess', name: 'Tess Brody', role: 'Cab driver', preferred: ['espresso', 'iced'],
    patience: 0.8, accent: '#c9a04e',
    look: { skin: '#d9a27d', hair: '#a65d45', top: '#cba64e', bottom: '#443f39', style: 'bun2' },
    lines: ['Double-park special. I need the strongest thing you have.'],
  },
  {
    id: 'arlo', name: 'Arlo Kim', role: 'Barista (off duty)', preferred: ['espresso', 'latte'],
    patience: 1.0, accent: '#8a7fa8',
    look: { skin: '#e2b896', hair: '#24201f', top: '#8a7fa8', bottom: '#3f3a44', style: 'messy' },
    lines: ['I promise not to judge your tamping. Okay, I promise to only judge a little.'],
  },
  {
    id: 'margot', name: 'Margot Ellis', role: 'Retired teacher', preferred: ['hotchoc', 'cappuccino'],
    patience: 1.25, accent: '#b8926d',
    look: { skin: '#e3bc9c', hair: '#cfc5b8', top: '#9b8d7b', bottom: '#584f47', style: 'bun', glasses: true },
    lines: ['I used to grade papers here. Now I grade the croissants. Both excellent.'],
  },
];

export function getCustomerProfile(id) {
  return RECURRING[id] || WALKINS.find((w) => w.id === id) || null;
}

export function getCustomerLook(id) {
  return getCustomerProfile(id)?.look || WALKINS[0].look;
}
