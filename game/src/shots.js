// Screenshot staging (?shot=link|pulse|lens|atlas): Bakery session beats,
// a Star Observatory magnifier hunt, and the six-world atlas.
import { PANEL } from './config.js';
import { startScene, findDifference } from './state.js';

export function applyShot(game, name) {
  if (!name) return false;
  game.progress = {};
  if (name === 'atlas') {
    for (let i = 0; i < 41; i++) game.progress[i] = { stars: i % 5 === 4 ? 2 : 3 };
    startScene(game, 27);
    game.score = 2021; game.timeLeft = 74; game.streak = 7;
    game.showMap = true;
    return true;
  }
  if (name === 'lens') {
    startScene(game, 38); // Star Observatory — a different world on show
    game.score = 0;
    const diffs = game.scene.differences;
    for (let i = 0; i < 6; i++) { game.elapsed = 8 + i * 6; findDifference(game, diffs[i]); }
    game.elapsed = 41; game.timeLeft = 82; game.pulse = null;
    game.magnifier = true;
    const target = diffs[5];
    game.mouse = { x: PANEL.rightX + target.x + 42, y: PANEL.y + target.y + 26 };
    game.message = 'Magnifier on — one still hiding'; game.messageUntil = 99;
    game.particles = [];
    return true;
  }
  startScene(game, 27); // Mochi Bakery 4
  game.score = 0;
  const diffs = game.scene.differences;
  const find = (i, at) => { game.elapsed = at; findDifference(game, diffs[i]); };
  find(0, 8); find(1, 14); find(2, 20); find(3, 26);
  if (name === 'link') {
    game.elapsed = 27; game.timeLeft = 102;
    game.message = 'Chain x4! The crystal is waking…'; game.messageUntil = 99;
  } else if (name === 'pulse') {
    find(4, 33);
    game.elapsed = 34; game.timeLeft = 91;
  } else return false;
  game.particles = [];
  return true;
}
