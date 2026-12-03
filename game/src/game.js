// Game state: title -> play -> pause -> results. One game is 5 rounds x 8
// links; the ladder always moves on to the chain's next word, so every pick
// teaches and the game can only end by finishing all 40 links or losing all
// 3 lives. All randomness comes from the seeded RNG, so a seed replays.
import {
  CHAINS, DISTRACTORS,
} from './words.js';
import { buildOptions, rankFor, scorePick } from './meaning.js';
import {
  LINKS_PER_ROUND, LIVES, MAX_SCORE, ROUNDS, SCORE_ROUND,
} from './config.js';
import { mulberry32 } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

export function createGame(seed) {
  return {
    seed,
    rand: mulberry32(seed),
    screen: SCREEN_TITLE,
    round: 0, // 0-based
    step: 0, // 0-based inside the round
    current: CHAINS[0].start,
    options: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    lives: LIVES,
    picks: 0,
    correct: 0, // strong + flip picks
    flips: 0,
    bestLink: null, // { text, points }
    feedback: null, // { headline, reason, roundBonus }
    usedGrey: new Set(),
    muted: false,
    over: false,
    startedAt: 0,
  };
}

function chainOf(state) { return CHAINS[state.round]; }
function stepOf(state) { return chainOf(state).steps[state.step]; }

export function dealStep(state) {
  state.options = buildOptions(stepOf(state), state.current, state.rand, state.usedGrey, DISTRACTORS);
}

/** Start a fresh run from the title screen. */
export function startGame(state) {
  state.screen = SCREEN_PLAY;
  state.round = 0;
  state.step = 0;
  state.current = CHAINS[0].start;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.lives = LIVES;
  state.picks = 0;
  state.correct = 0;
  state.flips = 0;
  state.bestLink = null;
  state.feedback = null;
  state.usedGrey = new Set();
  state.over = false;
  state.startedAt = Date.now();
  dealStep(state);
}

/**
 * Resolve one pick (option index 0..3). Ignored unless the game is on the
 * play screen. Returns the feedback object, or null when ignored.
 */
export function pick(state, index) {
  if (state.screen !== SCREEN_PLAY) return null;
  if (index < 0 || index >= state.options.length) return null;
  const option = state.options[index];
  const step = stepOf(state);
  const from = state.current;
  const res = scorePick(option, step, from, state.streak);
  state.picks += 1;
  state.score += res.gained;
  state.streak = res.streak;
  if (res.streak > state.bestStreak) state.bestStreak = res.streak;
  if (option.kind === 'strong' || option.kind === 'flip') state.correct += 1;
  if (option.kind === 'flip') state.flips += 1;
  const base = option.kind === 'flip' ? 25 : option.kind === 'strong' ? 10 : option.kind === 'weak' ? 3 : 0;
  if (base > 0 && (!state.bestLink || base > state.bestLink.points)) {
    const rel = option.kind === 'flip' ? 'opposite of' : option.kind === 'strong' ? 'synonym of' : 'related to';
    state.bestLink = { text: `${option.word} — ${rel} ${from}`, points: base };
  }
  let roundBonus = 0;
  if (option.kind === 'grey') state.lives -= 1;
  const lastStep = state.step === LINKS_PER_ROUND - 1;
  const lastRound = state.round === ROUNDS - 1;
  if (lastStep) roundBonus = SCORE_ROUND;
  state.feedback = { headline: res.headline, reason: res.reason, roundBonus };
  // Advance the ladder to the chain's next word.
  state.current = step.to;
  if (state.lives <= 0) {
    state.lives = 0;
    state.screen = SCREEN_OVER;
    state.over = true;
    return state.feedback;
  }
  if (lastStep) {
    state.score += SCORE_ROUND;
    if (lastRound) {
      state.screen = SCREEN_OVER;
      state.over = true;
      return state.feedback;
    }
    state.round += 1;
    state.step = 0;
    state.current = chainOf(state).start;
    state.usedGrey = new Set();
  } else {
    state.step += 1;
  }
  dealStep(state);
  return state.feedback;
}

/** The option index of the first option of a given kind (for autopilot/shots). */
export function indexOfKind(state, kind) {
  return state.options.findIndex((o) => o.kind === kind);
}

export function togglePause(state) {
  if (state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSE;
  else if (state.screen === SCREEN_PAUSE) state.screen = SCREEN_PLAY;
}

export function rank(state) {
  return rankFor(state.score, MAX_SCORE);
}

export function progress(state) {
  return state.round * LINKS_PER_ROUND + state.step + (state.screen === SCREEN_OVER ? 1 : 0);
}
