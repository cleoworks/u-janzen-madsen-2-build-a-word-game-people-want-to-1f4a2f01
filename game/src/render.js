// Canvas rendering: title, play, pause, results. One screen at a time, no
// images, no network — flat colours, big Georgia type, the feedback colours
// green / yellow / grey carrying the meaning. Card rectangles are exported
// so input.js hit-tests the exact pixels drawn here. The House
// (config HOUSE_SCORE, 486) races the player: the HUD shows
// YOU n — HOUSE 486 live, and the results screen names the race winner.
import {
  CANVAS_H, CANVAS_W, COLORS, FONT_BIG, FONT_BODY, FONT_HUD, FONT_OPTION,
  FONT_RACE_LABEL, FONT_RACE_SUB, FONT_SMALL, FONT_TITLE, FONT_WORD,
  HOUSE_SCORE, LINKS_PER_ROUND, MAX_SCORE, RANK_GENIUS, RANK_WORDSMITH, ROUNDS,
} from './config.js';
import { CHAINS, TITLE_EXAMPLES } from './words.js';
import { rank } from './game.js';

export const CARD_W = 560;
export const CARD_H = 112;
export const CARD_GAP = 24;
export const CARD_X0 = (CANVAS_W - 2 * CARD_W - CARD_GAP) / 2;
export const CARD_Y0 = 330;

/** The 4 option-card rectangles, in option order (2 columns x 2 rows). */
export function cardRects() {
  const rects = [];
  for (let i = 0; i < 4; i += 1) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    rects.push({
      x: CARD_X0 + col * (CARD_W + CARD_GAP),
      y: CARD_Y0 + row * (CARD_H + CARD_GAP),
      w: CARD_W,
      h: CARD_H,
    });
  }
  return rects;
}

function bg(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, COLORS.bgTop);
  g.addColorStop(1, COLORS.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function text(ctx, s, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function hearts(lives) {
  return '♥'.repeat(lives) + '♡'.repeat(3 - lives);
}

function drawHud(ctx, state) {
  // Top bar: round + theme | score | lives | streak.
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, CANVAS_W, 64);
  ctx.fillStyle = COLORS.panelLine;
  ctx.fillRect(0, 64, CANVAS_W, 2);
  const chain = CHAINS[state.round];
  text(ctx, `ROUND ${state.round + 1}/${ROUNDS}  ·  ${chain.theme}`, 24, 33, FONT_HUD, COLORS.ink, 'left');
  // The live race: your score against the House (mixed-bot bench, 486).
  text(ctx, `YOU ${state.score} — HOUSE ${HOUSE_SCORE}`, CANVAS_W / 2, 33, FONT_HUD, COLORS.accent);
  text(ctx, `${hearts(state.lives)}   STREAK ${state.streak}`, CANVAS_W - 24, 33, FONT_HUD, COLORS.ink, 'right');
}

function drawCurrentWord(ctx, state) {
  const chain = CHAINS[state.round];
  const target = chain.steps[LINKS_PER_ROUND - 1].to;
  // One-line rule banner: the cover must teach the game alone — title + rule
  // on every play frame, not only on the title screen.
  text(ctx, 'MEANING LADDER  ·  Pick the word closest in meaning — ★ FLIP is the opposite!', CANVAS_W / 2, 92, FONT_SMALL, COLORS.muted);
  text(ctx, `LINK ${state.step + 1} OF ${LINKS_PER_ROUND}  —  TARGET: ${target}`, CANVAS_W / 2, 128, FONT_BODY, COLORS.muted);
  text(ctx, state.current, CANVAS_W / 2, 192, FONT_WORD, COLORS.ink);
  const step = chain.steps[state.step];
  const hint = step.kind === 'flip'
    ? '★ FLIP STEP — the opposite is the perfect link! (+25)'
    : 'Pick the word closest in meaning (+10)';
  text(ctx, hint, CANVAS_W / 2, 250, FONT_BODY, step.kind === 'flip' ? COLORS.flip : COLORS.muted);
}

function drawOptions(ctx, state) {
  const rects = cardRects();
  // Every card draws the same before the pick: no card is marked as the
  // FLIP (the antonym) — finding it is the play. The feedback lines below
  // the cards still name the FLIP after the pick is made.
  state.options.forEach((opt, i) => {
    const r = rects[i];
    ctx.fillStyle = COLORS.card;
    ctx.strokeStyle = COLORS.cardLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.stroke();
    // Key number chip.
    ctx.fillStyle = COLORS.panel;
    ctx.beginPath();
    ctx.roundRect(r.x + 16, r.y + r.h / 2 - 20, 40, 40, 8);
    ctx.fill();
    text(ctx, String(i + 1), r.x + 36, r.y + r.h / 2 + 1, FONT_HUD, COLORS.ink);
    text(ctx, opt.word, r.x + 72, r.y + r.h / 2 + 1, FONT_OPTION, COLORS.cardInk, 'left');
  });
}

function drawFeedback(ctx, state) {
  const fb = state.feedback;
  const y = 640;
  if (!fb) {
    text(ctx, 'Pick the word closest in meaning  ·  ★ FLIP = opposite  ·  keys 1–4 or click', CANVAS_W / 2, y, FONT_SMALL, COLORS.muted);
    return;
  }
  const color = fb.headline.includes('PERFECT') ? COLORS.flip
    : fb.headline.startsWith('+') ? COLORS.strong
    : COLORS.danger;
  text(ctx, fb.headline, CANVAS_W / 2, y - 18, FONT_BIG, color);
  // Labelled feedback (Wordle positional principle): the reason line
  // carries the LINK number of the pick it judges, so it is never read as
  // a comment on the fresh options of the next step already on screen.
  text(ctx, `LINK ${fb.link} — ${fb.reason}`, CANVAS_W / 2, y + 18, FONT_BODY, COLORS.ink);
  if (fb.roundBonus > 0) {
    text(ctx, `ROUND COMPLETE  +${fb.roundBonus} — target reached!`, CANVAS_W / 2, y + 52, FONT_BODY, COLORS.accent);
  }
}

function drawRaceBox(ctx, state) {
  // The House race box: the opponent, the target score, and the win rule —
  // the reason to replay. Score is 0 before play starts. Placed between
  // the tagline and the rule so the cover shows the race at a glance.
  const w = 620;
  const x = (CANVAS_W - w) / 2;
  const y = 192;
  const h = 88;
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  text(ctx, '★ BEAT THE HOUSE ★', CANVAS_W / 2, 214, FONT_RACE_LABEL, COLORS.accent);
  text(ctx, `YOU ${state.score} — HOUSE ${HOUSE_SCORE}`, CANVAS_W / 2, 242, FONT_HUD, COLORS.ink);
  text(ctx, '486 points to beat the House — win by scoring more than 486', CANVAS_W / 2, 268, FONT_RACE_SUB, COLORS.muted);
}

function drawTitle(ctx, state) {
  text(ctx, 'MEANING LADDER', CANVAS_W / 2, 104, FONT_TITLE, COLORS.ink);
  text(ctx, 'Climb by meaning, not letters.', CANVAS_W / 2, 166, FONT_BIG, COLORS.accent);
  drawRaceBox(ctx, state);
  text(ctx, 'Pick the word closest in meaning to the big word — ★ FLIP is the opposite!', CANVAS_W / 2, 302, FONT_BODY, COLORS.ink);
  // Four example links, one per kind (synonym / opposite / weak / grey),
  // each on its own line. Spacing tightened 48 -> 40 to make room for the
  // race box without pushing the CTA off the screen.
  TITLE_EXAMPLES.forEach((ex, i) => {
    const y = 336 + i * 40;
    text(ctx, `${ex.from}  →  ${ex.to}`, CANVAS_W / 2 - 40, y, FONT_BIG, COLORS.ink);
    text(ctx, ex.note, CANVAS_W / 2 + 190, y, FONT_BODY, ex.note.includes('★') ? COLORS.flip : COLORS.muted, 'left');
  });
  text(ctx, '5 ROUNDS  ·  40 LINKS  ·  3 LIVES', CANVAS_W / 2, 500, FONT_HUD, COLORS.accent);
  text(ctx, 'Click a card or press 1–4  ·  P pause  ·  M mute', CANVAS_W / 2, 538, FONT_BODY, COLORS.muted);
  text(ctx, 'PRESS ENTER TO PLAY', CANVAS_W / 2, 606, FONT_BIG, COLORS.ink);
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(10, 12, 30, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'PAUSED', CANVAS_W / 2, 330, FONT_TITLE, COLORS.ink);
  text(ctx, 'Press P to resume  ·  R to restart', CANVAS_W / 2, 420, FONT_BODY, COLORS.muted);
}

function drawOver(ctx, state) {
  const died = state.lives <= 0;
  // The session is won by beating the House (>486), not merely by
  // finishing the ladder: the title names the race outcome.
  const beatsHouse = state.score > HOUSE_SCORE;
  const tiesHouse = state.score === HOUSE_SCORE;
  const title = died ? 'OUT OF LIVES'
    : beatsHouse ? 'YOU BEAT THE HOUSE!'
    : tiesHouse ? 'TIED WITH THE HOUSE'
    : 'THE HOUSE WINS';
  text(ctx, title, CANVAS_W / 2, 110, FONT_TITLE, died ? COLORS.danger : COLORS.accent);
  text(ctx, `SCORE  ${state.score}  /  ${MAX_SCORE}`, CANVAS_W / 2, 184, FONT_BIG, COLORS.ink);
  // The race scoreboard: your final score against the House.
  text(ctx, `YOU ${state.score} — HOUSE ${HOUSE_SCORE}`, CANVAS_W / 2, 224, FONT_BIG, beatsHouse ? COLORS.accent : COLORS.muted);
  const r = rank(state);
  text(ctx, `RANK: ${r.toUpperCase()}`, CANVAS_W / 2, 262, FONT_BIG, r === 'Genius' ? COLORS.flip : COLORS.accent);
  // Rank thresholds, so the player sees how far the next rank is.
  const geniusAt = Math.ceil(RANK_GENIUS * MAX_SCORE);
  const wordsmithAt = Math.ceil(RANK_WORDSMITH * MAX_SCORE);
  text(ctx, `Genius ${geniusAt}+  ·  Wordsmith ${wordsmithAt}+`, CANVAS_W / 2, 308, FONT_BODY, COLORS.muted);
  const rows = [
    `Links climbed: ${state.picks} of 40`,
    `Strong links: ${state.correct - state.flips}   ·   ★ FLIPs: ${state.flips}`,
    `Best streak: ${state.bestStreak}`,
    state.bestLink ? `Best link: ${state.bestLink.text}  (+${state.bestLink.points})` : 'Best link: —',
  ];
  rows.forEach((line, i) => text(ctx, line, CANVAS_W / 2, 350 + i * 40, FONT_BODY, COLORS.ink));
  // Session receipt: the counts behind the score, comparable across runs.
  const strong = state.correct - state.flips;
  text(ctx, `Strong ${strong}  ·  Weak ${state.weak}  ·  Grey ${state.grey}  ·  Lives left ${state.lives}`, CANVAS_W / 2, 522, FONT_BODY, COLORS.accent);
  text(ctx, 'Press R to play again', CANVAS_W / 2, 580, FONT_BIG, COLORS.ink);
}

/** Draw the current screen. `state` is the game object from game.js. */
export function draw(ctx, state) {
  bg(ctx);
  if (state.screen === 'title') { drawTitle(ctx, state); return; }
  if (state.screen === 'over') { drawOver(ctx, state); return; }
  drawHud(ctx, state);
  drawCurrentWord(ctx, state);
  drawOptions(ctx, state);
  drawFeedback(ctx, state);
  if (state.screen === 'pause') drawPause(ctx);
}
