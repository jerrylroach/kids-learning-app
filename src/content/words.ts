import type { Item } from '../core/types';

export interface WordItem extends Item {
  subject: 'words';
  word: string;
  /** A sentence with the word replaced by "___". */
  clue: string;
}

export const WORD_LEVEL_NAMES = [
  'Short sounds',
  'Blends and digraphs',
  'Magic e',
  'Vowel teams',
  'Tricky words',
] as const;

const RAW: readonly (readonly [string, number, string])[] = [
  ['cat', 1, 'The ___ curled up on the warm rug.'],
  ['sun', 1, 'The ___ is bright and yellow.'],
  ['dog', 1, 'My ___ wags its tail at the gate.'],
  ['hat', 1, 'She wore a red ___ in the rain.'],
  ['pig', 1, 'A ___ rolled in the mud.'],
  ['red', 1, 'An apple can be ___ or green.'],
  ['bus', 1, 'We rode the ___ to school.'],
  ['map', 1, 'Use the ___ to find the treasure.'],
  ['cup', 1, 'Please fill my ___ with milk.'],
  ['bed', 1, 'It is time to go to ___.'],
  ['frog', 2, 'The ___ jumped into the pond.'],
  ['ship', 2, 'A big ___ sailed across the sea.'],
  ['chip', 2, 'He dropped one crunchy ___ on the floor.'],
  ['star', 2, 'I made a wish on the first ___.'],
  ['plant', 2, 'We watered the ___ every morning.'],
  ['stop', 2, 'The sign says ___ at the corner.'],
  ['thin', 2, 'The paper was very ___.'],
  ['milk', 2, 'The kitten drank warm ___.'],
  ['jump', 2, 'Can you ___ over the puddle?'],
  ['clap', 2, 'We ___ when the show ends.'],
  ['cake', 3, 'We shared a ___ on her birthday.'],
  ['bike', 3, 'I ride my ___ to the park.'],
  ['home', 3, 'After school, I walk ___.'],
  ['kite', 3, 'The ___ danced high in the wind.'],
  ['rope', 3, 'We used a ___ to play tug-of-war.'],
  ['gate', 3, 'Please close the ___ behind you.'],
  ['bone', 3, 'The puppy buried a ___ in the yard.'],
  ['time', 3, 'What ___ does the clock say?'],
  ['mule', 3, 'A ___ carried the heavy bags.'],
  ['flame', 3, 'The candle had a tiny ___.'],
  ['rain', 4, 'We stayed inside because of the ___.'],
  ['boat', 4, 'The little ___ floated on the lake.'],
  ['team', 4, 'Our ___ won the relay race.'],
  ['moon', 4, 'The ___ glowed over the hills.'],
  ['tree', 4, 'A bird built a nest in the ___.'],
  ['night', 4, 'Stars come out at ___.'],
  ['light', 4, 'Turn on the ___ so we can read.'],
  ['coin', 4, 'She found a shiny ___ in the grass.'],
  ['green', 4, 'Leaves are ___ in the summer.'],
  ['road', 4, 'The ___ curved around the farm.'],
  ['friend', 5, 'A good ___ shares and listens.'],
  ['because', 5, 'I wore a coat ___ it was cold.'],
  ['people', 5, 'Many ___ came to the picnic.'],
  ['would', 5, 'I ___ like a glass of water.'],
  ['could', 5, 'She ___ not find her other shoe.'],
  ['through', 5, 'We walked ___ the tunnel.'],
  ['enough', 5, 'Do we have ___ chairs for everyone?'],
  ['together', 5, 'Let us build the tower ___.'],
  ['school', 5, 'The bell rings at ___ at nine.'],
  ['thought', 5, 'I ___ about it all day.'],
];

export const WORDS: readonly WordItem[] = RAW.map(([word, level, clue]) => ({
  id: `w:${word}`,
  subject: 'words' as const,
  level,
  word,
  clue,
}));

export const WORDS_MAX_LEVEL = WORD_LEVEL_NAMES.length;
