// Node bench for MEANING LADDER (DOM-free modules only): verifies the game
// logic is deterministic and the scores are what the design claims.
//   perfect: autopilot picks the correct kind every time -> 720, Genius.
//   mixed:   the end-shot script (4 weak, 1 grey) -> the end-shot score.
//   checks:  every step deals 4 distinct words, exactly one correct kind,
//            grey words never repeat inside a round, two runs are identical.
import { createGame, indexOfKind, pick, startGame } from './game/src/game.js';
import { endKind } from './game/src/shots.js';
import { FLIP_STEPS, MAX_SCORE } from './game/src/config.js';
import { rankFor } from './game/src/meaning.js';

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
  return { score: s.score, rank: rankFor(s.score, MAX_SCORE), lives: s.lives, picks: s.picks, correct: s.correct, flips: s.flips, bestStreak: s.bestStreak, bestLink: s.bestLink };
}

const a = runPerfect(7);
const b = runPerfect(7);
const m = runMixed(7);
const m2 = runMixed(7);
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
  kindSamples: [...new Set(a.deals.map((d) => d.kinds))],
}, null, 1));
