// Curated word chains — every word was chosen by hand, not generated.
// Each theme is a 9-word chain: a start word plus 8 links. Steps 3 and 6 of
// every round are FLIP steps: the next link is the ANTONYM of the current
// word (the ladder turns). Every other step is a SYNONYM step (the next link
// is a stronger synonym). `weak` is the plausible-but-weaker option for that
// step: related to the current word, but not the strongest link.
// No word is copied from any other entry; the chains are original.
export const CHAINS = [
  {
    theme: 'COLD',
    start: 'COLD',
    steps: [
      { to: 'CHILLY', kind: 'syn', weak: 'COOL' },
      { to: 'FREEZING', kind: 'syn', weak: 'BRISK' },
      { to: 'HOT', kind: 'flip', weak: 'WARM' },
      { to: 'WARM', kind: 'syn', weak: 'HEATED' },
      { to: 'BOILING', kind: 'syn', weak: 'TOASTY' },
      { to: 'ICY', kind: 'flip', weak: 'SNOWY' },
      { to: 'FROSTY', kind: 'syn', weak: 'GLACIAL' },
      { to: 'ARCTIC', kind: 'syn', weak: 'POLAR' },
    ],
  },
  {
    theme: 'BIG',
    start: 'BIG',
    steps: [
      { to: 'LARGE', kind: 'syn', weak: 'SIZABLE' },
      { to: 'HUGE', kind: 'syn', weak: 'MASSIVE' },
      { to: 'TINY', kind: 'flip', weak: 'LITTLE' },
      { to: 'SMALL', kind: 'syn', weak: 'PETITE' },
      { to: 'MICROSCOPIC', kind: 'syn', weak: 'MINIATURE' },
      { to: 'GIANT', kind: 'flip', weak: 'TOWERING' },
      { to: 'ENORMOUS', kind: 'syn', weak: 'IMMENSE' },
      { to: 'COLOSSAL', kind: 'syn', weak: 'TITANIC' },
    ],
  },
  {
    theme: 'FAST',
    start: 'FAST',
    steps: [
      { to: 'QUICK', kind: 'syn', weak: 'BRISK' },
      { to: 'SWIFT', kind: 'syn', weak: 'NIMBLE' },
      { to: 'SLOW', kind: 'flip', weak: 'LEISURELY' },
      { to: 'SLUGGISH', kind: 'syn', weak: 'PLODDING' },
      { to: 'CRAWLING', kind: 'syn', weak: 'CREEPING' },
      { to: 'RAPID', kind: 'flip', weak: 'DASHING' },
      { to: 'SPEEDY', kind: 'syn', weak: 'FLEET' },
      { to: 'LIGHTNING', kind: 'syn', weak: 'ROCKETING' },
    ],
  },
  {
    theme: 'HAPPY',
    start: 'HAPPY',
    steps: [
      { to: 'JOYFUL', kind: 'syn', weak: 'CHEERFUL' },
      { to: 'ELATED', kind: 'syn', weak: 'EXUBERANT' },
      { to: 'SAD', kind: 'flip', weak: 'BLUE' },
      { to: 'GLOOMY', kind: 'syn', weak: 'SOMBER' },
      { to: 'MISERABLE', kind: 'syn', weak: 'WRETCHED' },
      { to: 'ECSTATIC', kind: 'flip', weak: 'OVERJOYED' },
      { to: 'THRILLED', kind: 'syn', weak: 'EXHILARATED' },
      { to: 'BLISSFUL', kind: 'syn', weak: 'EUPHORIC' },
    ],
  },
  {
    theme: 'BRIGHT',
    start: 'BRIGHT',
    steps: [
      { to: 'RADIANT', kind: 'syn', weak: 'GLOWING' },
      { to: 'DAZZLING', kind: 'syn', weak: 'SPARKLING' },
      { to: 'DIM', kind: 'flip', weak: 'DARK' },
      { to: 'FAINT', kind: 'syn', weak: 'SHADOWY' },
      { to: 'MURKY', kind: 'syn', weak: 'CLOUDY' },
      { to: 'BRILLIANT', kind: 'flip', weak: 'VIVID' },
      { to: 'LUMINOUS', kind: 'syn', weak: 'GLEAMING' },
      { to: 'SHINING', kind: 'syn', weak: 'POLISHED' },
    ],
  },
];

// Distractors: plain nouns, unrelated to every chain word. Two are drawn per
// step (seeded, no repeat inside a round). None of these is a chain word,
// a weak word, or a word from any other entry's title we know.
export const DISTRACTORS = [
  'BANANA', 'ANCHOR', 'GUITAR', 'OCEAN', 'PYRAMID', 'ROBOT', 'PIZZA',
  'CASTLE', 'DRAGON', 'TIGER', 'VOLCANO', 'HAMMER', 'MIRROR', 'SADDLE',
  'PENCIL', 'BRIDGE', 'LANTERN', 'TORNADO', 'VELVET', 'ZEBRA', 'COBALT',
  'MARBLE', 'SABLE', 'QUARTZ', 'MEADOW', 'HARBOR', 'FABLE', 'JUNGLE',
  'TEMPLE', 'ROCKET', 'CANDLE', 'FEATHER', 'COMPASS', 'THUNDER', 'ORCHARD',
];

// Example links shown on the title screen (first three links of the COLD chain).
export const TITLE_EXAMPLES = [
  { from: 'COLD', to: 'CHILLY', note: 'synonym  +10' },
  { from: 'FREEZING', to: 'HOT', note: 'opposite  ★ +25' },
  { from: 'HOT', to: 'WARM', note: 'synonym  +10' },
];
