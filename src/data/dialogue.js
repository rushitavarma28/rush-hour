// ---------------------------------------------------------------
// Story beats. Each regular has a four-chapter arc, told across days.
// `stage` in the save file points at the next beat to play.
// ---------------------------------------------------------------

export const STORY_BEATS = {
  mabel: [
    {
      id: 'mabel_1', title: 'The Corner Table', minDay: 1,
      lines: [
        'I used to run the library across the street. Forty-one years.',
        'When they closed it, I told myself I would find somewhere else to read in the mornings. Somewhere with better coffee and fewer overdue notices.',
        { who: 'you', text: 'And did you?' },
        'I did. The coffee is certainly better. The chairs are kinder to my back. I think I\'ll stay a while, if that\'s all right.',
      ],
      choices: [
        { text: 'The corner table is yours. Whenever you like.', rel: 3, flag: 'mabel_corner' },
        { text: 'Only if you promise to recommend a book.', rel: 2, flag: 'mabel_book' },
      ],
    },
    {
      id: 'mabel_2', title: 'Crossword Weather', minDay: 2,
      lines: [
        'My husband and I did the crossword every morning. He was terrible at it. Wonderfully terrible.',
        'Four down was always "coffee" and he always guessed "cocoa". Every single day. I never corrected him.',
        'I still do the crossword. I leave four down blank until I get here. Makes it feel like a conversation.',
      ],
      choices: [
        { text: 'I\'ll save you the corner table. Every morning.', rel: 3 },
        { text: 'I could start leaving the crossword page by your cup.', rel: 2 },
      ],
      reward: { money: 10, rep: 1, lines: ['She tucks a ten-dollar bill under the saucer. "For the corner. And for listening."'] },
    },
    {
      id: 'mabel_3', title: 'Pressed Flowers', minDay: 4,
      lines: [
        'I brought you something. Pressed it myself, back when I still had the patience for such things.',
        'It\'s lavender from the garden. My husband planted it the year we moved in. It has outlived every fence we put around it.',
        'A café should have something living in it. Even if it\'s only a memory in a frame.',
      ],
      choices: [
        { text: 'It belongs by the window, where the light is.', rel: 3 },
        { text: 'I\'ll put it behind the counter, so I can see it while I work.', rel: 2 },
      ],
      reward: {
        furniture: 'plant_small', rep: 2,
        lines: ['You clear a spot for the little lavender. The café feels a size warmer.'],
      },
    },
    {
      id: 'mabel_4', title: 'The Library of Small Things', minDay: 6,
      lines: [
        'My granddaughter is visiting next week. She wants to learn to make coffee, she says. She wants to know why I come here every day.',
        'I told her: because the woman behind the counter remembers how I take it. That is a rare thing, being remembered.',
        'Someday she will come in here and order something complicated. Be kind to her. She has my genes and none of my patience.',
      ],
      choices: [
        { text: 'I\'ll teach her. And I\'ll remember her order too.', rel: 4 },
        { text: 'She can have the corner table while she learns.', rel: 3 },
      ],
      reward: { money: 25, rep: 3, lines: ['She leaves without finishing her crossword. Four down is filled in: C-O-F-F-E-E.'] },
    },
  ],

  theo: [
    {
      id: 'theo_1', title: 'Six Tabs and a Deadline', minDay: 1,
      lines: [
        'Okay. So. The thesis is due in two weeks. It has been due in two weeks for three weeks.',
        'I need a latte and the quietest corner you have. If the corner could also make eye contact with me encouragingly, that would help.',
        'Is it weird to order a drink by how much work it implies? Because I would like a "four more pages" latte.',
      ],
      choices: [
        { text: 'Quiet corner, coming right up.', rel: 3 },
        { text: 'Coffee first. Panic later.', rel: 2 },
      ],
    },
    {
      id: 'theo_2', title: 'The Sentence', minDay: 3,
      lines: [
        'I\'ve been staring at one sentence for an hour. I think it\'s a good sentence now. I also think it has stopped meaning anything.',
        'How do you know when something is finished? When do you stop tinkering and just... send it out into the world?',
        'Sorry. That was a big question for a Tuesday. Can I have the usual and maybe a napkin to write on?',
      ],
      choices: [
        { text: 'You\'re closer than you think. Send the sentence.', rel: 3 },
        { text: 'Read it to me. I\'ll tell you if it\'s alive.', rel: 2 },
      ],
      reward: { rep: 1, lines: ['He reads you one sentence about rivers. It is, in fact, a very good sentence.'] },
    },
    {
      id: 'theo_3', title: 'The Strongest Thing', minDay: 5,
      lines: [
        'Finals week. I have entered a state of pure academic panic. I require the strongest thing on the menu.',
        'No milk. No sugar. No comfort. Just something that will make my heart argue with my brain.',
        'Actually—wait. Maybe not the strongest. Maybe something that makes me feel like I might survive this. Is that on the menu?',
      ],
      choices: [
        { text: 'One espresso. And it\'s on me this time.', rel: 4, flag: 'theo_espresso' },
        { text: 'I\'ll make you a double and a very calm croissant.', rel: 3 },
      ],
      reward: { money: 0, rep: 2, lines: ['He drinks the espresso in tiny, heroic sips. Then he opens the laptop again.'] },
    },
    {
      id: 'theo_4', title: 'Four More Pages', minDay: 7,
      lines: [
        'I printed it. All of it. Held it in my hands and everything.',
        'It is a real thing now. It exists in the world, and no one can make me rewrite it unless they have a very good reason and a signed form.',
        'I wanted to say thank you. For the corner. For the coffee. For not asking me every day if I was done yet.',
      ],
      choices: [
        { text: 'Congratulations, Dr. Park. First coffee\'s on me.', rel: 4 },
        { text: 'You did the pages. I just kept the cup full.', rel: 3 },
      ],
      reward: { money: 20, rep: 3, lines: ['He leaves an enormous tip and his phone number. "For thesis emergencies. Not coffee emergencies. Those are always okay."'] },
    },
  ],

  iris: [
    {
      id: 'iris_1', title: 'The Light in Here', minDay: 2,
      lines: [
        'Don\'t move. The light on you just now — extraordinary. Like someone poured honey into the afternoon.',
        'I\'m painting the café. All of it. The counter, the little plant, the way the steam argues with the window.',
        'I need a mocha first. One does not paint existential warmth on an empty stomach.',
      ],
      choices: [
        { text: 'The light\'s best around four. That\'s when the counter glows.', rel: 3 },
        { text: 'You\'re painting me? I should have worn a better apron.', rel: 2 },
      ],
    },
    {
      id: 'iris_2', title: 'A Palette for the Walls', minDay: 4,
      lines: [
        'The painting is nearly done, but it\'s missing something. A color. The café has a color, and I can\'t name it.',
        'If you had to paint this room — not how it looks, how it feels — what color would you reach for?',
        'Be honest. There are no wrong answers. There are only colors that make me dramatically sigh.',
      ],
      choices: [
        { text: 'Sage green. Like the first day of spring.', rel: 3, flag: 'iris_sage' },
        { text: 'Caramel. Like the last good hour of sunlight.', rel: 3, flag: 'iris_caramel' },
        { text: 'Cream. Like a page waiting for something.', rel: 3, flag: 'iris_cream' },
      ],
      reward: {
        furniture: 'painting_easel', rep: 2,
        lines: ['She props a small painting against the wall. "For the café. It\'s not finished, but neither am I."'],
      },
    },
    {
      id: 'iris_3', title: 'The Small Show', minDay: 6,
      lines: [
        'I have a show. A tiny one. A back room with three walls and a very sincere radiator.',
        'You should come. I\'ll put the café painting in the middle, where the serious people can stand and pretend to understand it.',
        'Bring someone. Bring no one. Bring an opinion. I\'m collecting them.',
      ],
      choices: [
        { text: 'I\'ll be there. Front row, very serious face.', rel: 3 },
        { text: 'Only if you save me a postcard of the painting.', rel: 2 },
      ],
      reward: { money: 15, rep: 1, lines: ['She leaves two tickets on the counter. They are hand-painted. The radiator is rendered beautifully.'] },
    },
    {
      id: 'iris_4', title: 'Something Permanent', minDay: 8,
      lines: [
        'I have an idea. A terrible, wonderful idea. The wall behind the counter. I want to paint a mural.',
        'Nothing loud. Just the sky at closing time, when everyone is still here but nobody is in a hurry.',
        'You\'d have to trust me with a brush and your walls. I would understand if you said no.',
      ],
      choices: [
        { text: 'Paint it. Make it ours.', rel: 4 },
        { text: 'Only if you let me pick one cloud.', rel: 3 },
      ],
      reward: { money: 0, rep: 5, lines: ['She starts at dawn. By closing time, the back wall holds a sky that never quite darkens.'] },
    },
  ],

  finch: [
    {
      id: 'finch_1', title: 'Nine Fifteen', minDay: 2,
      lines: [
        'Espresso. Small. I have a 9:15, a 9:20, and an 8:50 that I am pretending is not happening.',
        'Don\'t put it in a paper cup. I\'m not a monster. I just have a schedule.',
        'Actually — no, don\'t bother with the saucer. I\'ll drink it at the counter. That is a leisure activity, statistically.',
      ],
      choices: [
        { text: 'I\'ll have it waiting before you finish paying.', rel: 3 },
        { text: 'Sit down for one minute. The clock won\'t notice.', rel: 2 },
      ],
    },
    {
      id: 'finch_2', title: 'The Wallet', minDay: 4,
      lines: [
        'I — ah. Left my wallet in the other coat. The one that is currently in my flat. Where I am not.',
        'I\'ll come back and pay you at lunch. I\'m good for it. I\'m an accountant. We\'re famously good for it.',
        'Unless you\'d like collateral. I have a very nice pen and a slightly panicked expression.',
      ],
      choices: [
        { text: 'It\'s on the house. Consider it a 9:15 emergency fund.', rel: 4, flag: 'finch_comped' },
        { text: 'Pay me tomorrow. I\'ll write "very serious debtor" on your cup.', rel: 2 },
      ],
      reward: { money: -4.5, rep: 1, lines: ['He looks at the cup for a moment too long, then leaves without a joke. It\'s the most thank you he\'s ever said.'] },
    },
    {
      id: 'finch_3', title: 'The Slow Hour', minDay: 6,
      lines: [
        'I have fifteen minutes. Unstructured. No meetings. I looked at my calendar and there was just... a blank space.',
        'I didn\'t know what to do with it. So I walked here. That seemed like the least irresponsible use of a blank space.',
        'May I sit? I might not know how. I\'ll try not to look like I\'m waiting for something.',
      ],
      choices: [
        { text: 'Stay as long as you like. The espresso will wait.', rel: 3 },
        { text: 'Take the window seat. It\'s the best blank space in town.', rel: 2 },
      ],
      reward: { money: 12, rep: 2, lines: ['He drinks his espresso in eight minutes. It is, by his own admission, a personal record for doing nothing.'] },
    },
    {
      id: 'finch_4', title: 'The Clock', minDay: 9,
      lines: [
        'I bought you something. Don\'t make it weird. It\'s a clock.',
        'It was in a client\'s office. They were closing. It\'s a good clock. It keeps time the way an accountant keeps promises — quietly and without fuss.',
        'You don\'t have to hang it. But if you did, it would be nice to know that some things around here keep counting even when I\'m not here.',
      ],
      choices: [
        { text: 'I\'ll hang it behind the counter. Right where I can see it.', rel: 4 },
        { text: 'Only if you promise to be late to it sometimes.', rel: 3 },
      ],
      reward: { money: 30, rep: 3, lines: ['The clock goes up above the shelf. It ticks softly, like a man trying to relax.'] },
    },
  ],

  noor: [
    {
      id: 'noor_1', title: 'The Window Seat', minDay: 3,
      lines: [
        '...Iced coffee. Please.',
        'Sorry. I\'m not — I\'m not very good at this part. The coffee is easy. It\'s the asking for it that\'s strange.',
        'The window, if it\'s free. I like to watch the street get quieter. It makes the letter easier to start.',
      ],
      choices: [
        { text: 'Take your time. I\'ll bring it over when it\'s ready.', rel: 3 },
        { text: 'Iced coffee, window seat. I\'ve got you.', rel: 2 },
      ],
    },
    {
      id: 'noor_2', title: 'A Letter Left Behind', minDay: 5,
      lines: [
        'I wrote a letter to my grandmother. She lives far away. She doesn\'t use the telephone. I\'m not sure she trusts it.',
        'I was going to post it, but I keep carrying it around. Maybe I\'m afraid of the answer. Or afraid there won\'t be one.',
        'If I left it here, just for the afternoon — would you keep it behind the counter? Not read it. Just keep it safe until I find the words for the envelope?',
      ],
      choices: [
        { text: 'Of course. I\'ll keep it safe. No peeking.', rel: 4, flag: 'noor_letter' },
        { text: 'Some letters need to travel. But it can rest here first.', rel: 3 },
      ],
      reward: { rep: 1, lines: ['She slides a pale blue envelope across the counter. For a moment, it feels like the whole café is keeping it safe.'] },
    },
    {
      id: 'noor_3', title: 'The Long Answer', minDay: 7,
      lines: [
        'She wrote back.',
        'Four pages. She told me about the garden and the neighbor\'s terrible dog and the price of oranges in her town. She did not mention the letter being late.',
        'I keep thinking: I could have sent it years ago. And she would have written back years ago. I don\'t know what to do with that much lost time.',
      ],
      choices: [
        { text: 'Write back again. Today.', rel: 3 },
        { text: 'Some letters take years. Hers found you anyway.', rel: 3 },
      ],
      reward: { money: 12, rep: 2, lines: ['She orders a second iced coffee and writes four pages in one sitting. The café is very quiet and very proud.'] },
    },
    {
      id: 'noor_4', title: 'The Book on the Shelf', minDay: 10,
      lines: [
        'I brought a book. It was hers. She sent it with the letter, wrapped in paper that smelled like the garden.',
        'It\'s a book of poems. She wrote a note in the front: "For whoever needs a slow page."',
        'I thought — if it lived here, on your shelf, people could find it. The right people. It doesn\'t need to stay with me anymore.',
      ],
      choices: [
        { text: 'I\'ll keep it on the shelf. For whoever needs it.', rel: 4 },
        { text: 'We\'ll leave it by the window. The slowest page in town.', rel: 3 },
      ],
      reward: { money: 10, rep: 4, furniture: 'shelf_books', lines: ['The poems go on the shelf beside the sugar jar. The front door bell sounds like a page turning.'] },
    },
  ],

  june: [
    {
      id: 'june_1', title: 'Flowers That Agree With Coffee', minDay: 4,
      lines: [
        'Brought you the good flowers. The ones that agree with coffee. That is a scientific classification I have just invented.',
        'The florist on the corner is mine. Well — it\'s my lease. The flowers belong to everyone.',
        'I\'ll take a cappuccino. Foam tall enough to need a permit. I\'m celebrating a very small win.',
      ],
      choices: [
        { text: 'They\'re gorgeous. The café smells like a garden now.', rel: 3 },
        { text: 'Did you steal these from your own shop?', rel: 2 },
      ],
    },
    {
      id: 'june_2', title: 'Favorite Pressed Thing', minDay: 6,
      lines: [
        'Quick question. Important. If you had to pick a favorite flower, what would it be?',
        'No hedging. No "they\'re all lovely". I need a real answer. The café has a flower-shaped hole in it and I intend to fill it.',
        'I\'m going to the market tomorrow. I\'ll bring you the ones you pick. Consider it a very small act of urban planning.',
      ],
      choices: [
        { text: 'Sunflowers. Big, unreasonably cheerful.', rel: 3, flag: 'june_sunflowers' },
        { text: 'Lavender. Quiet, and it keeps its smell.', rel: 3, flag: 'june_lavender' },
        { text: 'Whatever you think is bravest this week.', rel: 3, flag: 'june_surprise' },
      ],
      reward: {
        furniture: 'plant_big', rep: 1,
        lines: ['She arrives the next morning with an armful of green. "Brave," she declares, and puts it by the door.'],
      },
    },
    {
      id: 'june_3', title: 'Market Morning', minDay: 8,
      lines: [
        'The flower market is on Saturday. Starts before the sun, ends when the coffee runs out. There will be peonies the size of dinner plates.',
        'I usually go alone. Which is fine. I am excellent company. But it might be nicer with someone who understands the importance of a good cup.',
        'No pressure. I know you have a café to run. I just thought I\'d ask before I spend all my money on ranunculus.',
      ],
      choices: [
        { text: 'I\'ll come. I\'ll even bring the coffee.', rel: 4 },
        { text: 'Bring me back the bravest flower.', rel: 2 },
      ],
      reward: { money: 18, rep: 2, lines: ['She returns with a paper cone of flowers and a story about a man selling honey who knew her grandmother.'] },
    },
    {
      id: 'june_4', title: 'The Greenest Room', minDay: 11,
      lines: [
        'I\'ve been thinking. The café is the greenest room on the street now. All those plants, and the light, and the way people lean in to hear each other.',
        'You made a place where people want to stay. That\'s not a small thing. That\'s the whole thing, really.',
        'I brought you a lamp. For the evenings. So the warm part continues after the sun gives up.',
      ],
      choices: [
        { text: 'We make a good team. Coffee and flowers.', rel: 4 },
        { text: 'The lamp goes by the window. The flowers can watch.', rel: 3 },
      ],
      reward: { money: 0, rep: 4, furniture: 'lamp_floor', lines: ['The lamp clicks on. The café gets a little softer. June smiles like she planned the whole thing.'] },
    },
  ],
  priya: [
    {
      id: 'priya_1', title: 'Sound Check', minDay: 3,
      lines: [
        'Do you mind if I leave this little recorder on the counter? Just for the room tone.',
        'The hiss of the steam wand, the cups, somebody laughing by the window. That\'s the whole city in one minute.',
        'I\'ve been trying to explain this place to my listeners. I keep saying "warm" and then deleting it.',
      ],
      choices: [
        { text: 'Record whatever you like. Just tell them we open at seven.', rel: 3, flag: 'priya_radio' },
        { text: 'Only if I get a copy of the tape.', rel: 2, flag: 'priya_tape' },
      ],
    },
    {
      id: 'priya_2', title: 'The Late Segment', minDay: 5,
      lines: [
        'The piece aired last night. The bit about the evening crowd — people kept calling in to say it sounded like their own kitchen.',
        'A woman said she could smell the cinnamon through her radio. I don\'t know how that works. I\'m choosing to believe her.',
        'I brought you a copy. And a request: keep the lights on a little longer for the night people.',
      ],
      choices: [
        { text: 'The door stays open until the last cup.', rel: 3 },
        { text: 'Only if you come back and read us the letters.', rel: 2 },
      ],
      reward: { money: 12, rep: 2, lines: ['She slides a folded postcard across the counter with a little microphone doodle. "For the wall."'] },
    },
  ],
  silas: [
    {
      id: 'silas_1', title: 'Count Me In', minDay: 4,
      lines: [
        'Sixty years I kept time for other people. Now I mostly keep time for the toaster.',
        'You know what makes a room swing? Not the music. It\'s the pauses. A café needs room to breathe between the cups.',
        'You\'re doing all right. Let it settle. Don\'t rush the tempo.',
      ],
      choices: [
        { text: 'I\'ll put on something slow for the morning.', rel: 3, flag: 'silas_slow' },
        { text: 'You\'ll have to teach me the difference.', rel: 2, flag: 'silas_lesson' },
      ],
    },
    {
      id: 'silas_2', title: 'The Old Kit', minDay: 6,
      lines: [
        'Brought you something. Had it in the closet since the Blue Room closed.',
        'A little brass bell from the drum kit. Looks like it belongs on a café counter, don\'t you think?',
        'Every good room needs a bell. Ring it when something\'s ready.',
      ],
      choices: [
        { text: 'It will live right by the register.', rel: 3 },
        { text: 'I\'ll ring it for the first cup of the morning.', rel: 2 },
      ],
      reward: { furniture: 'side_table', rep: 2, lines: ['He polishes the bell on his sleeve and sets it down very gently, like a cymbal at the end of a set.'] },
    },
  ],
  lena: [
    {
      id: 'lena_1', title: 'Ninety Seconds', minDay: 3,
      lines: [
        'Okay, I have exactly one minute and a half. I\'m using forty seconds of it to tell you this.',
        'This is the only place on my route where the traffic stops feeling like a race.',
        'I ride faster when I know I\'m coming here. Don\'t tell my dispatch. Or do. Maybe it\'s good for business.',
      ],
      choices: [
        { text: 'I\'ll have your iced coffee ready before you lock up the bike.', rel: 3, flag: 'lena_regular' },
        { text: 'Ninety seconds counts as a proper visit.', rel: 2, flag: 'lena_visit' },
      ],
    },
    {
      id: 'lena_2', title: 'The Long Way Around', minDay: 5,
      lines: [
        'I took the long way today. Hill and everything. No parcels, just the ride.',
        'Ended up here anyway. Funny how that works.',
        'You should put a sign out for the cyclists. "Cold drinks, fast hands." I\'d wave at it every morning.',
      ],
      choices: [
        { text: 'I\'ll get the chalkboard out.', rel: 3 },
        { text: 'You\'re the sign, Lena. Just keep riding past.', rel: 2 },
      ],
      reward: { money: 8, rep: 2, lines: ['She leaves a folded delivery slip with a tip tucked inside and a note: "For the fastest iced coffee on the block."'] },
    },
  ],
  ezra: [
    {
      id: 'ezra_1', title: 'Parking Slip Poems', minDay: 4,
      lines: [
        'I wrote something on my break. It\'s not very good. It\'s about steam.',
        '"Steam is just water / remembering it once / wanted to fly."',
        'I don\'t know if that\'s a poem. But it\'s true, and it kept me awake until six.',
      ],
      choices: [
        { text: 'That\'s a poem. I\'d frame it.', rel: 3, flag: 'ezra_poem' },
        { text: 'Read me another one sometime?', rel: 2, flag: 'ezra_more' },
      ],
    },
    {
      id: 'ezra_2', title: 'The Quiet Shift', minDay: 6,
      lines: [
        'The building was quiet all night. Just me, the lobby clock, and a moth with big plans.',
        'I kept thinking about this room. How it\'s darkest before seven and then you open the door and the light gets in.',
        'Thank you for being open in the morning. Some of us are only just getting home.',
      ],
      choices: [
        { text: 'There\'s always a warm cup waiting for you.', rel: 3 },
        { text: 'The night shift deserves its own corner.', rel: 2 },
      ],
      reward: { rep: 3, lines: ['He finishes his drink slowly, watching the morning arrive through the window.'] },
    },
  ],
  winnie: [
    {
      id: 'winnie_1', title: 'Trade Secrets', minDay: 5,
      lines: [
        'Okay, I have to ask. How do you get the pastry case to smell like that? Ours just smells like butter and mild panic.',
        'Chef says the secret is patience. But Chef also says the secret is salt, so I\'m taking notes from everywhere.',
        'I brought you a muffin. It\'s a little lopsided. It\'s called character.',
      ],
      choices: [
        { text: 'Let\'s swap recipes. I\'ll trade you a syrup for a muffin.', rel: 3, flag: 'winnie_trade' },
        { text: 'Lopsided is how you know it\'s handmade.', rel: 2, flag: 'winnie_muffin' },
      ],
    },
    {
      id: 'winnie_2', title: 'The Morning Batch', minDay: 7,
      lines: [
        'Chef let me do the whole morning bake today! Croissants, cinnamon rolls, everything.',
        'I thought about your case the whole time. Which ones would sell first? Which ones would look best under the glass?',
        'I think I want my own counter someday. A little one. With a bell and maybe a cat.',
      ],
      choices: [
        { text: 'You\'ll have the best counter in town.', rel: 3 },
        { text: 'There\'s always room for one more baker in the rush.', rel: 2 },
      ],
      reward: { money: 0, rep: 3, lines: ['She leaves a paper bag of still-warm croissants on the counter before hurrying back to the bakery.'] },
    },
  ],
};

export function beatsFor(customerId) {
  return STORY_BEATS[customerId] || [];
}

export function beatAt(customerId, stage) {
  const beats = beatsFor(customerId);
  return beats[stage] || null;
}

// Tiny conversational barks used while serving or greeting.
export const BARK_LINES = {
  hello: ['Welcome in!', 'Morning!', 'Come in, it\'s warm.', 'Hi there — take a seat wherever.'],
  orderReady: ['Here you go — fresh and hot.', 'One right here.', 'Made it just for you.'],
  thanks: ['Thank you, sweetheart.', 'Perfect. Thanks.', 'Oh, lovely.', 'That\'s the stuff.', 'Thanks — I needed this.'],
  tooSlow: ['Never mind. I\'ll come back another time.', 'I really can\'t wait — sorry.', 'I have to run.'],
  wrongDrink: ['That\'s not... never mind. Thank you.', 'Oh. I ordered something else.', 'Is this mine?'],
};
