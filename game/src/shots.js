// Screenshot staging (?shot=link|echo|pulse|atlas)
import { startScene, findDifference, startEcho } from './state.js';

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
  if (name === 'echo') {
    startScene(game, 38); // Star Observatory
    game.score = 0;
    const diffs = game.scene.differences;
    for (let i = 0; i < 5; i++) { game.elapsed = 8 + i * 6; findDifference(game, diffs[i]); }
    game.elapsed = 33.4; game.timeLeft = 91; game.pulse = null;
    startEcho(game); game.elapsed = 33.4; // mid-blink, panels swapped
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
    find(4, 33); find(5, 40);
    game.elapsed = 41; game.timeLeft = 82;
  } else return false;
  game.particles = [];
  return true;
}
