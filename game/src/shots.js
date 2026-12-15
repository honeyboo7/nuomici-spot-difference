// Screenshot staging (?shot=link|lens|clear|atlas): one real session in
// four beats — 4/7 linked, magnifier hunt at 5/7, crystal complete 7/7,
// then the 72-scene atlas. Finds go through the real scoring rules.
import { PANEL } from './config.js';
import { startScene, findDifference } from './state.js';

export function applyShot(game, name) {
  if (!name) return false;
  game.progress = {};
  startScene(game, 13); // Lantern Harbor 2 — dusk palette, lanterns glow
  game.score = 0;
  const diffs = game.scene.differences;
  const find = (i, at) => { game.elapsed = at; findDifference(game, diffs[i]); };
  if (name === 'link') {
    find(0, 8); find(1, 14); find(2, 20); find(3, 26);
    game.elapsed = 27; game.timeLeft = 102; game.message = 'Chain x4! The crystal is waking…';
    game.messageUntil = 99;
  } else if (name === 'lens') {
    find(0, 8); find(1, 14); find(2, 20); find(3, 26); find(4, 33);
    game.elapsed = 34; game.timeLeft = 91;
    game.magnifier = true;
    const target = diffs[4];
    game.mouse = { x: PANEL.rightX + target.x + 42, y: PANEL.y + target.y + 26 };
    game.message = 'Magnifier on — two still hiding';
    game.messageUntil = 99;
  } else if (name === 'clear') {
    find(0, 8); find(1, 14); find(2, 20); find(3, 26); find(4, 33); find(5, 40);
    game.timeLeft = 78; find(6, 46);
    game.elapsed = 47; game.messageUntil = 0;
  } else if (name === 'atlas') {
    find(0, 8); find(1, 14); find(2, 20); find(3, 26); find(4, 33); find(5, 40);
    game.timeLeft = 78; find(6, 46);
    game.elapsed = 47; game.cleared = false; game.playing = true; game.showMap = true;
    game.messageUntil = 0;
  } else return false;
  game.particles = [];
  return true;
}
