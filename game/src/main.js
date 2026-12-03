// Entry point: canvas loop, ?shot= staging, window.__shotReady for the
// screenshot harness, window.__game for judges and CDP inspection.
import { CANVAS_H, CANVAS_W } from './config.js';
import { createGame } from './game.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { audio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const state = createGame(seed);
window.__game = state;
window.__errors = [];
window.addEventListener('error', (e) => window.__errors.push(String(e.message || e.error)));

attachInput(canvas, state, audio);
if (shot) stageShot(shot, state);

function frame() {
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// The first painted frame is the screenshot: the staged state is fully
// drawn synchronously once before the loop, so __shotReady is true only
// after real pixels exist.
draw(ctx, state);
window.__shotReady = true;
