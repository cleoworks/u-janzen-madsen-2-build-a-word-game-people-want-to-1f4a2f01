// MEANING LADDER — hand-in for the make.fun word-game bounty.
//
// This is the entrypoint. It stages a self-contained copy of the game under
// the output directory and asks the vendored dossier library to summarise
// that copy for the judge. Node 22, standard library only: no network, no
// writes outside the output directory.
//
//   node main.ts                          -> writes /output/dossier.json
//   MAKEFUN_OUTPUT_DIR=out node main.ts   -> writes out/dossier.json
//
// The playable game lives in game/ (plain static files a desktop browser
// loads offline) and its screenshots live in screenshots/ (the first file
// by name is the cover). Both are copied verbatim; the dossier is built
// from the copy, so the judge reads exactly what ships. Serve the game
// locally with `node serve.ts`, then open http://localhost:8080.

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// The folder holding this file, and the folder the hand-in goes to.
const repoRoot = path.dirname(fileURLToPath(import.meta.url));
const handInDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (reference/gate.json). Only the text cap shapes the
// dossier bytes; the rest refuse an entry the scorer would refuse outright.
const dossierCaps: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

// Stage the game and its screenshots, then build the dossier from the copy.
fs.mkdirSync(handInDir, { recursive: true });
fs.cpSync(path.join(repoRoot, 'game'), path.join(handInDir, 'game'), { recursive: true });
fs.mkdirSync(path.join(handInDir, 'screenshots'), { recursive: true });
const shotsSrc = path.join(repoRoot, 'screenshots');
if (fs.existsSync(shotsSrc)) {
  fs.cpSync(shotsSrc, path.join(handInDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(handInDir, dossierCaps);
  fs.writeFileSync(path.join(handInDir, 'dossier.json'), dossier);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at the first refusal it meets; list every one so a
  // local run shows the whole problem before anything is submitted. The
  // grader keeps a run's output, so this is where you read it.
  console.error(refusalReport(handInDir, err));
  process.exitCode = 1;
}

// ---- refusal report: every reason buildDossier would refuse, in one go ----

// How a number prints in a refusal line.
function pretty(n: number): string {
  return n.toLocaleString('en-US');
}

// First bytes of a file, for the PNG/JPEG sniff.
function headBytes(file: string): Buffer {
  const buf = Buffer.alloc(8);
  const fd = fs.openSync(file, 'r');
  try {
    fs.readSync(fd, buf, 0, 8, 0);
  } finally {
    fs.closeSync(fd);
  }
  return buf;
}

function isDir(p: string): boolean {
  try {
    return fs.lstatSync(p).isDirectory();
  } catch {
    return false;
  }
}

function listDir(p: string, shown: string, problems: string[]): fs.Dirent[] {
  try {
    return fs.readdirSync(p, { withFileTypes: true });
  } catch {
    problems.push(`refused: ${shown} cannot be read`);
    return [];
  }
}

// Walk the staged game tree the way buildDossier walks it: every file,
// directory and link is one entry, file sizes are summed, and the longest
// paths, the biggest files and the busiest top-level folders are noted.
function auditGame(dir: string, problems: string[]): void {
  const tree = path.join(dir, 'game');
  const maxEntries = dossierCaps.game_max_files;
  const maxBytes = dossierCaps.game_max_bytes;
  const maxPath = dossierCaps.game_path_max_bytes;
  if (!isDir(tree)) {
    problems.push('refused: game/ is missing or not a directory (it holds the static files, index.html at its root)');
    return;
  }
  const files: { rel: string; bytes: number }[] = [];
  const folders: string[] = [];
  const tooLong: string[] = [];
  const perTop = new Map<string, number>();
  let entries = 0;
  const walk = (rel: string): void => {
    const here = rel === '' ? tree : path.join(tree, rel);
    const shown = rel === '' ? 'game/' : `game/${rel}/`;
    for (const entry of listDir(here, shown, problems)) {
      const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (Buffer.byteLength(relPath) > maxPath) {
        tooLong.push(`refused: game/${relPath} is a path of ${pretty(Buffer.byteLength(relPath))} bytes (max ${pretty(maxPath)})`);
      }
      entries += 1;
      const top = relPath.split('/')[0] as string;
      const st = fs.lstatSync(path.join(tree, relPath));
      if (st.isDirectory()) {
        folders.push(relPath);
        walk(relPath);
      } else if (st.isFile()) {
        files.push({ rel: relPath, bytes: st.size });
      } else {
        problems.push(`refused: game/${relPath} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
      if (rel !== '') perTop.set(top, (perTop.get(top) ?? 0) + 1);
    }
  };
  walk('');
  problems.push(...tooLong.slice(0, 5));
  if (tooLong.length > 5) {
    problems.push(`refused: ... and ${pretty(tooLong.length - 5)} more paths under game/ over ${pretty(maxPath)} bytes`);
  }
  if (entries > maxEntries) {
    const busiest = [...perTop].sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([top, count]) => `game/${top}/ (${pretty(count)})`);
    problems.push(`refused: game/ has ${pretty(entries)} files and directories (max ${pretty(maxEntries)})${busiest.length > 0 ? `; the most in ${busiest.join(', ')}` : ''}`);
  }
  const total = files.reduce((sum, f) => sum + f.bytes, 0);
  if (total > maxBytes) {
    const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
      .map((f) => `game/${f.rel} (${pretty(f.bytes)} bytes)`);
    problems.push(`refused: game/'s files come to ${pretty(total)} bytes (max ${pretty(maxBytes)}); the largest: ${largest.join(', ')}`);
  }
  const index = files.find((f) => f.rel === 'index.html');
  if (folders.includes('index.html')) {
    problems.push('refused: game/index.html is a directory, not the page');
  } else if (index === undefined) {
    problems.push("refused: game/index.html is missing (the page a browser opens, at game/'s root)");
  } else if (index.bytes > 1024 * 1024) {
    problems.push(`refused: game/index.html is ${pretty(index.bytes)} bytes (max ${pretty(1024 * 1024)})`);
  }
}

// Check the staged screenshots the way buildDossier reads them: plain files
// whose names do not start with '.', in name order.
function auditShots(dir: string, problems: string[]): void {
  const shotsDir = path.join(dir, 'screenshots');
  const maxShots = Math.min(dossierCaps.screenshots.max, 8);
  const maxShotBytes = Math.min(dossierCaps.screenshots.max_bytes, 4 * 1024 * 1024);
  if (!isDir(shotsDir)) {
    problems.push('refused: screenshots/ is missing or not a directory (it holds the PNG or JPEG screenshots, the first by name the cover)');
    return;
  }
  const names = listDir(shotsDir, 'screenshots/', problems)
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  if (names.length === 0) problems.push('refused: screenshots/ holds no image (the first by name is the cover)');
  if (names.length > maxShots) {
    problems.push(`refused: screenshots/ has ${pretty(names.length)} files (max ${pretty(maxShots)}): ${names.join(', ')}`);
  }
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of names) {
    const file = path.join(shotsDir, name);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`refused: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const bytes = fs.lstatSync(file).size;
    if (bytes > maxShotBytes) {
      problems.push(`refused: screenshots/${name} is ${pretty(bytes)} bytes (max ${pretty(maxShotBytes)})`);
    }
    const head = headBytes(file);
    const isPng = head.equals(pngMagic);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) {
      problems.push(`refused: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
    }
  }
}

// What main.ts prints on stderr when buildDossier refuses: every refusal
// the audit finds, then buildDossier's own words.
function refusalReport(dir: string, err: Error): string {
  let found: string[] = [];
  try {
    auditGame(dir, found);
    auditShots(dir, found);
  } catch {
    // A file that went away mid-walk: buildDossier's own words below still
    // name what it refused.
    found = [];
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
