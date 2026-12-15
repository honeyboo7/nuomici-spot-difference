// Screenshot staging (?shot=link|pulse|lens|clear): one real session in the
// Mochi Bakery in four beats — 4/7 linked, Chain Pulse at 5/7, magnifier
// hunt at 6/7, crystal complete 7/7. Finds go through the real rules.
import { PANEL } from './config.js';
import { startScene, findDifference } from './state.js';

export function applyShot(game, name) {
  if (!name) return false;
  game.progress = {};
  startScene(game, 27); // Mochi Bakery 4 — cupcake and teapot silhouettes
  game.score = 0;
  const diffs = game.scene.differences;
  const find = (i, at) => { game.elapsed = at; findDifference(game, diffs[i]); };
  const opening = () => { find(0, 8); find(1, 14); find(2, 20); find(3, 26); };
  if (name === 'link') {
    opening();
    game.elapsed = 27; game.timeLeft = 102;
    game.message = 'Chain x4! The crystal is waking…'; game.messageUntil = 99;
  } else if (name === 'pulse') {
    opening(); find(4, 33);
    game.elapsed = 34; game.timeLeft = 91; // pulse ring still glowing
  } else if (name === 'lens') {
    opening(); find(4, 33); find(5, 40);
    game.elapsed = 41; game.timeLeft = 82; game.pulse = null;
    game.magnifier = true;
    const target = diffs[5];
    game.mouse = { x: PANEL.rightX + target.x + 42, y: PANEL.y + target.y + 26 };
    game.message = 'Magnifier on — one still hiding'; game.messageUntil = 99;
  } else if (name === 'clear') {
    opening(); find(4, 33); find(5, 40);
    game.timeLeft = 74; find(6, 47);
    game.elapsed = 48; game.pulse = null; game.messageUntil = 0;
  } else return false;
  game.particles = [];
  return true;
}
