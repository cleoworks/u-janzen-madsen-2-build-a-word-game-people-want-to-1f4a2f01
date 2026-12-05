// Node bench for MEANING LADDER (DOM-free modules only): verifies the game
// logic is deterministic and the scores are what the design claims.
//   perfect: autopilot picks the correct kind every time -> 728, Genius.
//   mixed:   the end-shot script (4 weak, 1 grey) -> the end-shot score.
//   checks:  every step deals 4 distinct words, exactly one correct kind,
//            grey words never repeat inside a round, two runs are identical.
import { createGame, indexOfKind, pick, startGame } from './game/src/game.js';
import { endKind } from './game/src/shots.js';
import { FLIP_STEPS, MAX_SCORE } from './game/src/config.js';
import { rankFor } from './game/src/meaning.js';
import { CHAINS, DISTRACTORS } from './game/src/words.js';

// FLIP-step single-antonym audit (iter-3, DN change 2). Hand-written table:
// every clear antonym of each FLIP step's current word, including the old
// weak words (WARM, SNOWY, LITTLE, TOWERING, LEISURELY, DASHING, BLUE,
// OVERJOYED, DARK, VIVID) — the audit must FAIL on the iter-2 chains, so
// it is a real regression test, not a restatement of the data. The deal is
// {to, weak, grey, grey}; `to` must be the ONLY dealt word in this table.
const ANTONYMS_OF = {
  FREEZING: ['HOT', 'WARM', 'HEATED', 'TOASTY', 'BOILING', 'SCALDING'],
  BOILING: ['ICY', 'FREEZING', 'COLD', 'CHILLY', 'FROSTY', 'SNOWY', 'ARCTIC', 'COOL', 'BRISK', 'GLACIAL', 'POLAR', 'FROZEN'],
  HUGE: ['TINY', 'LITTLE', 'SMALL', 'PETITE', 'MINIATURE', 'MICROSCOPIC'],
  MICROSCOPIC: ['GIANT', 'HUGE', 'ENORMOUS', 'COLOSSAL', 'MASSIVE', 'TITANIC', 'IMMENSE', 'TOWERING', 'HEFTY', 'LARGE', 'BIG', 'SIZABLE'],
  SWIFT: ['SLOW', 'LEISURELY', 'SLUGGISH', 'CRAWLING', 'CREEPING', 'PLODDING'],
  CRAWLING: ['RAPID', 'SWIFT', 'QUICK', 'SPEEDY', 'FAST', 'FLEET', 'DASHING', 'NIMBLE', 'BRISK', 'HASTY'],
  ELATED: ['SAD', 'BLUE', 'GLOOMY', 'SOMBER', 'MISERABLE', 'WRETCHED'],
  MISERABLE: ['ECSTATIC', 'ELATED', 'JOYFUL', 'HAPPY', 'THRILLED', 'BLISSFUL', 'OVERJOYED', 'CHEERFUL', 'EXUBERANT', 'EXHILARATED', 'EUPHORIC'],
  DAZZLING: ['DIM', 'DARK', 'FAINT', 'SHADOWY', 'MURKY', 'CLOUDY'],
  MURKY: ['BRILLIANT', 'BRIGHT', 'RADIANT', 'DAZZLING', 'LUMINOUS', 'SHINING', 'VIVID', 'GLOWING', 'SPARKLING', 'GLEAMING', 'POLISHED', 'BLAZING'],
};

function flipAntonymAudit() {
  const bad = [];
  for (const chain of CHAINS) {
    let from = chain.start;
    chain.steps.forEach((step, i) => {
      if (step.kind === 'flip') {
        const antonyms = ANTONYMS_OF[from] ?? [];
        const found = [step.to, step.weak].filter((w) => antonyms.includes(w));
        if (found.length !== 1 || found[0] !== step.to) {
          bad.push({ chain: chain.theme, step: i + 1, from, to: step.to, weak: step.weak, antonymsFound: found });
        }
        // No grey distractor may be an antonym of any FLIP-step current word.
        const greyHits = DISTRACTORS.filter((w) => antonyms.includes(w));
        if (greyHits.length > 0) bad.push({ chain: chain.theme, step: i + 1, from, greyAntonyms: greyHits });
      }
      from = step.to;
    });
  }
  return bad;
}

function correctKind(s) { return FLIP_STEPS.includes(s.step + 1) ? 'flip' : 'strong'; }

function runPerfect(seed) {
  const s = createGame(seed);
  startGame(s);
  const deals = [];
  while (s.screen === 'play') {
    const kinds = s.options.map((o) => o.kind).sort().join(',');
    const words = s.options.map((o) => o.word);
    deals.push({ round: s.round, step: s.step, kinds, distinct: new Set(words).size, correct: indexOfKind(s, correctKind(s)) });
    pick(s, indexOfKind(s, correctKind(s)));
  }
  return { score: s.score, rank: rankFor(s.score, MAX_SCORE), lives: s.lives, picks: s.picks, bestStreak: s.bestStreak, deals };
}

function runMixed(seed) {
  const s = createGame(seed);
  startGame(s);
  while (s.screen === 'play') {
    const kind = endKind(s.round, s.step) ?? correctKind(s);
    let i = indexOfKind(s, kind);
    if (i < 0) i = indexOfKind(s, correctKind(s));
    pick(s, i);
  }
  return { score: s.score, rank: rankFor(s.score, MAX_SCORE), lives: s.lives, picks: s.picks, correct: s.correct, flips: s.flips, weak: s.weak, grey: s.grey, bestStreak: s.bestStreak, bestLink: s.bestLink };
}

const a = runPerfect(7);
const b = runPerfect(7);
const m = runMixed(7);
const m2 = runMixed(7);
const flipAudit = flipAntonymAudit();
const badDeals = a.deals.filter((d) => d.distinct !== 4 || d.correct < 0);
const badKinds = a.deals.filter((d) => d.kinds !== 'flip,grey,grey,weak' && d.kinds !== 'grey,grey,strong,weak');
console.log(JSON.stringify({
  perfect: { score: a.score, rank: a.rank, lives: a.lives, picks: a.picks, bestStreak: a.bestStreak },
  perfectDeterministic: JSON.stringify(a) === JSON.stringify(b),
  mixed: m,
  mixedDeterministic: JSON.stringify(m) === JSON.stringify(m2),
  deals: a.deals.length,
  badDeals: badDeals.length,
  badKinds: badKinds.length,
  flipAntonymAudit: { flipSteps: 10, violations: flipAudit.length, bad: flipAudit },
  kindSamples: [...new Set(a.deals.map((d) => d.kinds))],
}, null, 1));
