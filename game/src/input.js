// Input: keyboard (1-4 pick, Enter start, P pause, M mute, R restart) and
// mouse click on the option cards. Click coordinates are CSS pixels, the
// same space render.js draws in.
import { cardRects } from './render.js';
import { pick, startGame, togglePause } from './game.js';

/** Wire keyboard + mouse on `canvas` to drive `state`. `audio` is the sound
 * module (muted flag lives on the state). Returns a detach function. */
export function attachInput(canvas, state, audio) {
  const onKey = (e) => {
    const k = e.key;
    if (state.screen === 'title' && (k === 'Enter' || k === ' ')) {
      e.preventDefault();
      startGame(state);
      audio.blip();
      return;
    }
    if (state.screen === 'over' && (k === 'r' || k === 'R' || k === 'Enter')) {
      startGame(state);
      audio.blip();
      return;
    }
    if (k === 'm' || k === 'M') {
      state.muted = !state.muted;
      if (!state.muted) audio.blip();
      return;
    }
    if (k === 'p' || k === 'P') {
      if (state.screen === 'play' || state.screen === 'pause') togglePause(state);
      return;
    }
    if (state.screen === 'play' && ['1', '2', '3', '4'].includes(k)) {
      const fb = pick(state, Number(k) - 1);
      if (fb) audio.pickSound(state);
    }
  };
  const onClick = (e) => {
    if (state.screen === 'title') { startGame(state); audio.blip(); return; }
    if (state.screen === 'over') { startGame(state); audio.blip(); return; }
    if (state.screen !== 'play') return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    const rects = cardRects();
    const i = rects.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (i >= 0) {
      const fb = pick(state, i);
      if (fb) audio.pickSound(state);
    }
  };
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('click', onClick);
  return () => {
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('click', onClick);
  };
}
