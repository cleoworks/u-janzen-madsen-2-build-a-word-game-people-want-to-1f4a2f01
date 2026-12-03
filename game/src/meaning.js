// Meaning: what each kind of link is worth, and the reason line the player
// reads after every pick. The reason is always about the pick that was made,
// so a wrong pick still teaches.
import {
  RANK_GENIUS, RANK_WORDSMITH, SCORE_FLIP, SCORE_STRONG, SCORE_STREAK, SCORE_WEAK,
} from './config.js';

/**
 * Build the 4 options for one step. `step` is the chain step ({to, kind,
 * weak}), `from` the current word, `rand` the seeded RNG, `usedGrey` the
 * distractor words already used this round (so no grey repeats in a round).
 * Returns { options: [{word, kind}], grey } — kind is 'strong' | 'flip' |
 * 'weak' | 'grey'. The correct link is 'strong' on synonym steps and 'flip'
 * on antonym steps. Order is a seeded shuffle.
 */
export function buildOptions(step, from, rand, usedGrey, distractors) {
  const correctKind = step.kind === 'flip' ? 'flip' : 'strong';
  const pool = distractors.filter((w) => !usedGrey.has(w) && w !== from && w !== step.to && w !== step.weak);
  const grey1 = pool[Math.floor(rand() * pool.length)];
  usedGrey.add(grey1);
  const pool2 = pool.filter((w) => w !== grey1);
  const grey2 = pool2[Math.floor(rand() * pool2.length)];
  usedGrey.add(grey2);
  const raw = [
    { word: step.to, kind: correctKind },
    { word: step.weak, kind: 'weak' },
    { word: grey1, kind: 'grey' },
    { word: grey2, kind: 'grey' },
  ];
  // Seeded shuffle, done here so the deal is deterministic for a seed.
  for (let i = raw.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const t = raw[i]; raw[i] = raw[j]; raw[j] = t;
  }
  return raw;
}

/**
 * Score one pick. `pick` is the chosen option, `step` the chain step,
 * `streak` the current streak of consecutive strong/flip picks.
 * Returns { gained, streak, reason, headline } — `headline` is the short
 * feedback line ("PERFECT LINK!", "+10", "+3", "-1 LIFE"), `reason` the
 * one-line explanation. The ladder always moves on to the chain's next word:
 * a weak or unrelated pick costs points/lives, never the chain itself.
 */
export function scorePick(pick, step, from, streak) {
  if (pick.kind === 'flip') {
    return {
      gained: SCORE_FLIP + (streak > 0 ? SCORE_STREAK : 0),
      streak: streak + 1,
      headline: 'PERFECT LINK!  +25',
      reason: `${step.to} is the OPPOSITE of ${from} — the ladder turns!`,
    };
  }
  if (pick.kind === 'strong') {
    return {
      gained: SCORE_STRONG + (streak > 0 ? SCORE_STREAK : 0),
      streak: streak + 1,
      headline: `+${SCORE_STRONG}`,
      reason: `${step.to} is a synonym of ${from}.`,
    };
  }
  if (pick.kind === 'weak') {
    return {
      gained: SCORE_WEAK,
      streak: 0,
      headline: `+${SCORE_WEAK}`,
      reason: `${pick.word} is related to ${from}, but ${step.to} is the stronger link.`,
    };
  }
  return {
    gained: 0,
    streak: 0,
    headline: '-1 LIFE',
    reason: `${pick.word} has nothing to do with ${from}. The ladder moves on to ${step.to}.`,
  };
}

/** Rank name from a final score (fraction of MAX_SCORE). */
export function rankFor(score, maxScore) {
  const f = score / maxScore;
  if (f >= RANK_GENIUS) return 'Genius';
  if (f >= RANK_WORDSMITH) return 'Wordsmith';
  return 'Beginner';
}
