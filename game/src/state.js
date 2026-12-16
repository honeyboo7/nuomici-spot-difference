// Game state and rules: find, miss, hint, chain-streak scoring, timer,
// scene clear with stars, and the 72-scene atlas progress.
import { DIFFICULTIES, SCORE, SCENE_COUNT } from './config.js';
import { generateScene } from './scene-gen.js';

export function loadProgress() {
  try { return JSON.parse(localStorage.getItem('mochi-memory-link') || '{}'); } catch { return {}; }
}
export function saveProgress(progress) {
  try { localStorage.setItem('mochi-memory-link', JSON.stringify(progress)); } catch { /* hosted copy may refuse */ }
}

export function createGame() {
  return {
    sceneIndex: 0, difficulty: 1, scene: generateScene(0),
    score: 0, streak: 0, bestStreak: 0, mistakes: 0, hintsLeft: 3,
    timeLeft: DIFFICULTIES[1].seconds, playing: true, cleared: false, failed: false,
    paused: false, showMap: false, magnifier: false, mouse: { x: 640, y: 360 },
    marks: [], particles: [], hintPulse: null, pulse: null, echoHeld: false, echoStart: -99, echoCooldownUntil: 0, lastFindAt: -99, elapsed: 0,
    progress: loadProgress(), message: '', messageUntil: 0,
  };
}
export function startScene(game, sceneIndex, keepScore = true) {
  game.sceneIndex = ((sceneIndex % SCENE_COUNT) + SCENE_COUNT) % SCENE_COUNT;
  game.scene = generateScene(game.sceneIndex);
  const diff = DIFFICULTIES[game.difficulty];
  game.timeLeft = diff.seconds; game.hintsLeft = diff.hints;
  game.streak = 0; game.mistakes = 0; game.cleared = false; game.failed = false;
  game.playing = true; game.paused = false; game.showMap = false;
  game.marks = []; game.particles = []; game.hintPulse = null; game.pulse = null; game.echoHeld = false; game.echoCooldownUntil = 0; game.lastFindAt = -99;
  if (!keepScore) game.score = 0;
  return game;
}
export function foundCount(game) { return game.scene.differences.filter((d) => d.found).length; }
export function remainingCount(game) { return game.scene.differences.length - foundCount(game); }

// A click in panel-local coordinates. Returns 'found' | 'miss' | 'again'.
export function clickAt(game, localX, localY) {
  if (!game.playing || game.cleared || game.failed || game.paused || game.showMap) return 'again';
  const radius = DIFFICULTIES[game.difficulty].radius + 12;
  const hit = game.scene.differences.find((d) => !d.found &&
    Math.hypot(d.x - localX, d.y - localY) <= Math.max(radius, d.size * 0.72));
  if (!hit) {
    const already = game.scene.differences.some((d) => d.found && Math.hypot(d.x - localX, d.y - localY) <= radius);
    if (already) return 'again';
    game.mistakes++; game.streak = 0;
    game.score = Math.max(0, game.score - SCORE.mistakePenalty);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.marks.push({ x: localX, y: localY, at: game.elapsed, kind: 'miss' });
    game.message = 'Not there — −5s'; game.messageUntil = game.elapsed + 1.4;
    return 'miss';
  }
  return findDifference(game, hit);
}
export function findDifference(game, diff) {
  diff.found = true; diff.foundAt = game.elapsed;
  const chained = game.elapsed - game.lastFindAt < 9 && game.streak > 0;
  game.streak++; game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.lastFindAt = game.elapsed;
  const gained = SCORE.find + (game.streak - 1) * SCORE.streakBonus + (chained ? SCORE.chainBonus : 0);
  game.score += gained;
  game.message = chained ? `Chain x${game.streak}! +${gained}` : `Linked! +${gained}`;
  game.messageUntil = game.elapsed + 1.6;
  // Chain Pulse: at chain x3+ the crystal hums around one hiding difference
  // (a broad glow, never the exact spot) — the chain changes how you hunt.
  const hiding = game.scene.differences.filter((d) => !d.found);
  if (game.streak >= 3 && hiding.length) {
    const t = hiding.reduce((a, b) => Math.abs(b.x - 271) < Math.abs(a.x - 271) ? b : a);
    game.pulse = { x: t.x, y: t.y, at: game.elapsed };
    game.message = `CHAIN PULSE x${game.streak} — a hidden difference is nearby`;
    game.messageUntil = game.elapsed + 2.2;
  }
  if (remainingCount(game) === 0) clearScene(game);
  return 'found';
}
export function clearScene(game) {
  game.cleared = true; game.playing = false;
  const bonus = Math.ceil(game.timeLeft) * SCORE.timeBonusPerSecond;
  game.score += bonus; game.clearBonus = bonus;
  game.stars = game.mistakes === 0 ? 3 : game.mistakes <= 2 ? 2 : 1;
  const prev = game.progress[game.sceneIndex];
  if (!prev || game.stars > prev.stars) game.progress[game.sceneIndex] = { stars: game.stars };
  saveProgress(game.progress);
}
export function useHint(game) {
  if (game.hintsLeft <= 0 || game.cleared || game.failed) return null;
  const left = game.scene.differences.filter((d) => !d.found);
  if (!left.length) return null;
  game.hintsLeft--; game.streak = 0;
  const target = left[Math.floor(Math.random() * left.length)];
  game.hintPulse = { x: target.x, y: target.y, at: game.elapsed };
  game.message = 'The crystal hums near a difference…'; game.messageUntil = game.elapsed + 1.8;
  return target;
}
export function tick(game, dt) {
  game.elapsed += dt;
  if (game.playing && !game.paused && !game.showMap && !game.cleared && !game.failed) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) { game.timeLeft = 0; game.failed = true; game.playing = false; }
  }
  if (game.echoHeld && game.elapsed - game.echoStart >= 2) endEcho(game);
  game.marks = game.marks.filter((m) => game.elapsed - m.at < 0.9);
  for (const p of game.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; p.life -= dt; }
  game.particles = game.particles.filter((p) => p.life > 0);
}
export function burst(game, x, y, color = '#ff7fae') {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, sp = 55 + (i % 5) * 26;
    game.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 45, life: 0.75, color });
  }
}
export function clearedScenes(game) { return Object.keys(game.progress).length; }

// Twin Echo: hold to blink the twins — both pictures swap contents in sync
// so hiding differences flicker. 2s max, 7s cooldown, no score/time cost,
// never marks a position.
export function startEcho(game) {
  if (!game.playing || game.elapsed < game.echoCooldownUntil) return false;
  game.echoHeld = true; game.echoStart = game.elapsed;
  game.message = 'TWIN ECHO — HOLD TO BLINK'; game.messageUntil = game.elapsed + 2.2;
  return true;
}
export function endEcho(game) {
  if (!game.echoHeld) return;
  game.echoHeld = false; game.echoCooldownUntil = game.elapsed + 7;
}
export function echoActive(game) { return game.echoHeld && game.elapsed - game.echoStart < 2; }
