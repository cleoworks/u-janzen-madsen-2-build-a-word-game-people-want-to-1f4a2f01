// MEANING LADDER — configuration: one place for every number the game uses.
// 5 rounds x 8 links = 40 links, 3 lives. Score: strong link +10, weak link +3,
// unrelated -1 life, FLIP (antonym) +25, round complete +20, streak +2 per
// consecutive strong/flip pick. Max score 728 (autopilot, perfect play:
// 30 strong x10 + 10 flip x25 + 39 streak x2 + 5 round x20 = 728).
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const ROUNDS = 5;
export const LINKS_PER_ROUND = 8;
export const LIVES = 3;
export const OPTIONS_PER_STEP = 4;
export const SCORE_STRONG = 10;
export const SCORE_WEAK = 3;
export const SCORE_FLIP = 25;
export const SCORE_ROUND = 20;
export const SCORE_STREAK = 2;
export const MAX_SCORE = 728;
// The House: the mixed-bot bench policy (runMixed, seed 7 — the end-shot
// script: mostly right, tempted by the weak link, caught twice) plays the
// same 40-link ladder and scores 486/728 (Wordsmith). The player races
// that score live; a session is won by scoring MORE than 486. Verified by
// bench.mjs: runMixed(7) == 486, deterministic across runs.
export const HOUSE_SCORE = 486;
export const RANK_GENIUS = 0.7; // >= 70% of max
export const RANK_WORDSMITH = 0.4; // >= 40% of max
// FLIP (the antonym step) appears at these 1-based steps inside every round.
export const FLIP_STEPS = [3, 6];

// Palette: deep indigo night, warm paper cards, Wordle-familiar feedback
// green / yellow / grey — the feedback language, not a copy of any board.
export const COLORS = {
  bgTop: '#1b1f3b',
  bgBottom: '#0e1126',
  panel: '#232850',
  panelLine: '#3a4170',
  ink: '#f4f1e6',
  muted: '#aab0d6',
  accent: '#ffd166',
  strong: '#4caf6d',
  strongDark: '#2e7d46',
  weak: '#e9c46a',
  weakDark: '#b08d2e',
  grey: '#6b7280',
  greyDark: '#4b5563',
  flip: '#f4a259',
  flipDark: '#c47a2e',
  danger: '#e4572e',
  card: '#faf7ee',
  cardInk: '#1d2440',
  cardLine: '#d8d2bd',
};

export const FONT_TITLE = '700 84px Georgia, "Times New Roman", serif';
export const FONT_WORD = '700 64px Georgia, "Times New Roman", serif';
export const FONT_OPTION = '700 34px Georgia, "Times New Roman", serif';
export const FONT_BIG = '700 40px Georgia, "Times New Roman", serif';
export const FONT_BODY = '400 22px Georgia, "Times New Roman", serif';
export const FONT_SMALL = '400 18px Georgia, "Times New Roman", serif';
export const FONT_HUD = '700 26px Georgia, "Times New Roman", serif';
export const FONT_RACE_LABEL = '700 18px Georgia, "Times New Roman", serif';
export const FONT_RACE_SUB = '400 16px Georgia, "Times New Roman", serif';
