// Screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game with a scripted autopilot, so the frame is
// what a real game looks like and the same seed always gives the same frame.
//   start: the title screen, no picks yet.
//   play:  the cover — perfect play through round 1 and round 2 steps 1-2,
//          stopping on round 2 step 3, which is a FLIP step (the hint line
//          says so, but no card is marked — finding the opposite is the
//          play; the rule banner reads, score and streak are live). The
//          FLIP deal holds exactly one antonym (TINY); the weak card is
//          HEFTY, a synonym of the current word HUGE, not a second antonym.
//   end:   a full mixed game — mostly strong links, a few weak ones, one
//          lost life — ending on the results screen with a real score.
import { FLIP_STEPS } from './config.js';
import { indexOfKind, pick, startGame } from './game.js';

/** The correct kind for a step: 'flip' on FLIP steps, 'strong' otherwise. */
function correctKind(state) {
  return FLIP_STEPS.includes(state.step + 1) ? 'flip' : 'strong';
}

/** One autopilot pick of the given kind (falls back to the correct kind). */
function autoPick(state, kind) {
  let i = indexOfKind(state, kind);
  if (i < 0) i = indexOfKind(state, correctKind(state));
  if (i < 0) return;
  pick(state, i);
}

/** The end-shot script: which kind to pick at each (round, step). A first-time
 * player: mostly right, tempted by the weak link about a third of the time,
 * and caught by an unrelated word twice (one life left at the end). */
export function endKind(round, step) {
  const n = round * 8 + step; // global link index 0..39
  if (n === 5 || n === 27) return 'grey';
  if (n % 3 === 1) return 'weak';
  return null; // correct kind
}

/**
 * Set `state` to the named scene and return the screen to draw.
 * `state` must be a fresh game from createGame(seed).
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'end') return { screen: 'title' };
  startGame(state);
  if (name === 'play') {
    // Round 1 perfect (8 picks), round 2 steps 1-2 perfect, stop on step 3.
    for (let n = 0; n < 10; n += 1) autoPick(state, correctKind(state));
    return { screen: 'play' };
  }
  // End: 40 scripted picks until the game is over.
  while (state.screen === 'play') {
    const kind = endKind(state.round, state.step) ?? correctKind(state);
    autoPick(state, kind);
  }
  return { screen: 'over' };
}
