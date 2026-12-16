// Rendering: twin picture panels, the memory crystal between them, pink
// light-chains for every find, HUD with the real volume numbers, the atlas
// of 72 scenes, magnifier lens and clear/fail cards.
import { VIEW, PANEL, CRYSTAL_X, COLORS, DIFFICULTIES, formatTime, TOTAL_DIFFS } from './config.js';
import { WORLDS, sceneName } from './worlds.js';
import { rightVariant } from './scene-gen.js';
import { drawShape, drawStar } from './shapes.js';
import { foundCount, remainingCount, clearedScenes, echoActive } from './state.js';
import { mulberry32 } from './random.js';

const FONT = '"Avenir Next","Trebuchet MS",Verdana,sans-serif';
function text(ctx, str, x, y, size, color = COLORS.ink, align = 'left', weight = 800) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function chip(ctx, x, y, label, fill = '#ffffff') {
  ctx.font = `800 17px ${FONT}`;
  const w = ctx.measureText(label).width + 26;
  rrect(ctx, x, y, w, 34, 17, fill);
  text(ctx, label, x + w / 2, y + 18, 17, COLORS.ink, 'center');
  return w;
}

export function drawBackdrop(ctx, scene) {
  const w = scene.world, rng = mulberry32(scene.seed ^ 0x51ab);
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  grad.addColorStop(0, w.sky[0]); grad.addColorStop(1, w.sky[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  // sun / moon and drifting dots (stars, petals, bubbles by world)
  ctx.fillStyle = 'rgba(255,241,190,.95)';
  ctx.beginPath(); ctx.arc(PANEL.w - 74, 62, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 42; i++) {
    ctx.beginPath(); ctx.arc(rng() * PANEL.w, rng() * 190, 1.6 + rng() * 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // far hills
  ctx.fillStyle = w.far; ctx.beginPath(); ctx.moveTo(0, 218);
  for (let x = 0; x <= PANEL.w; x += 54) ctx.quadraticCurveTo(x + 27, 168 + rng() * 44, x + 54, 212 + rng() * 18);
  ctx.lineTo(PANEL.w, PANEL.h); ctx.lineTo(0, PANEL.h); ctx.closePath(); ctx.fill();
  // ground with a winding path
  ctx.fillStyle = w.ground; ctx.fillRect(0, 252, PANEL.w, PANEL.h - 252);
  ctx.fillStyle = w.groundDark;
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.ellipse(rng() * PANEL.w, 262 + rng() * (PANEL.h - 272), 16 + rng() * 30, 5 + rng() * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,246,241,.65)'; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(60, PANEL.h + 8);
  ctx.bezierCurveTo(180, 356, 330, 402, PANEL.w - 70, 300); ctx.stroke();
}

export function drawSceneContents(ctx, scene, side) {
  drawBackdrop(ctx, scene);
  const sorted = [...scene.objects].sort((a, b) => a.y - b.y);
  for (const obj of sorted) {
    if (side === 'left') drawShape(ctx, obj.kind, obj.x, obj.y, obj.size, obj.color);
    else {
      const v = rightVariant(scene, obj);
      if (!v.hidden) drawShape(ctx, obj.kind, obj.x, obj.y, v.size, v.color, v.accessory);
    }
  }
}

function panelFrame(ctx, x, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(58,36,64,.28)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rrect(ctx, x - 5, PANEL.y - 5, PANEL.w + 10, PANEL.h + 10, 22, '#ffffff');
  ctx.restore();
  rrect(ctx, x + 14, PANEL.y + 12, 118, 30, 15, 'rgba(58,36,64,.72)');
  text(ctx, label, x + 73, PANEL.y + 28, 16, '#ffffff', 'center');
}
function drawPanel(ctx, game, side, x) {
  panelFrame(ctx, x, side === 'left' ? 'ORIGINAL' : 'TWIN');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.clip();
  ctx.translate(x, PANEL.y);
  drawSceneContents(ctx, game.scene, side);
  // found rings
  for (const d of game.scene.differences) {
    if (!d.found) continue;
    const pulse = 1 + Math.sin(game.elapsed * 4 + d.x) * 0.05;
    const fresh = game.elapsed - (d.foundAt ?? 0) < 6;
    ctx.globalAlpha = fresh ? 1 : 0.55;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.size * 0.72 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.size * 0.72 * pulse, 0, Math.PI * 2); ctx.stroke();
    drawStar(ctx, d.x + d.size * 0.62, d.y - d.size * 0.62, 11, COLORS.gold);
    ctx.globalAlpha = 1;
  }
  // miss marks + hint pulse
  for (const m of game.marks) {
    const a = 1 - (game.elapsed - m.at) / 0.9;
    ctx.strokeStyle = `rgba(232,78,134,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13); ctx.stroke();
  }
  if (game.hintPulse && game.elapsed - game.hintPulse.at < 2.2) {
    const t = (game.elapsed - game.hintPulse.at) / 2.2;
    ctx.strokeStyle = `rgba(255,200,87,${1 - t})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(game.hintPulse.x, game.hintPulse.y, 26 + t * 58, 0, Math.PI * 2); ctx.stroke();
  }
  if (game.pulse && game.elapsed - game.pulse.at < 2.6) {
    const t = (game.elapsed - game.pulse.at) / 2.6;
    const r = 74 + Math.sin(game.elapsed * 5) * 7;
    const g = ctx.createRadialGradient(game.pulse.x, game.pulse.y, 8, game.pulse.x, game.pulse.y, r);
    g.addColorStop(0, `rgba(255,127,174,${0.42 * (1 - t * 0.5)})`);
    g.addColorStop(1, 'rgba(255,127,174,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(game.pulse.x, game.pulse.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(232,78,134,${1.0 * (1 - t * 0.5)})`; ctx.lineWidth = 5;
    ctx.setLineDash([12, 9]); ctx.lineDashOffset = -game.elapsed * 40;
    ctx.beginPath(); ctx.arc(game.pulse.x, game.pulse.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function facetY(i) { return PANEL.y + 66 + i * 54; }
function drawCrystal(ctx, game) {
  const found = foundCount(game);
  // pedestal + glow
  const glow = ctx.createRadialGradient(CRYSTAL_X, 344, 8, CRYSTAL_X, 344, 190);
  glow.addColorStop(0, `rgba(255,127,174,${0.16 + found * 0.055})`);
  glow.addColorStop(1, 'rgba(255,127,174,0)');
  ctx.fillStyle = glow; ctx.fillRect(CRYSTAL_X - 190, 130, 380, 430);
  ctx.strokeStyle = 'rgba(139,111,216,.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(CRYSTAL_X, PANEL.y + 34); ctx.lineTo(CRYSTAL_X, PANEL.y + PANEL.h - 22); ctx.stroke();
  game.scene.differences.forEach((d, i) => {
    const y = facetY(i), lit = d.found;
    ctx.save(); ctx.translate(CRYSTAL_X, y);
    if (lit) { ctx.shadowColor = COLORS.pink; ctx.shadowBlur = 22; }
    ctx.fillStyle = lit ? COLORS.pink : '#e9e2f4';
    ctx.beginPath();
    ctx.moveTo(0, -25); ctx.lineTo(19, 0); ctx.lineTo(0, 25); ctx.lineTo(-19, 0); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = lit ? '#ffd3e4' : '#ffffff';
    ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(19, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  });
  // mochi keeper under the crystal
  drawShape(ctx, 'mochi', CRYSTAL_X, PANEL.y + PANEL.h - 6, 40, '#ffd9e8');
  text(ctx, `${found}/7`, CRYSTAL_X, PANEL.y + 22, 21, COLORS.deepPink, 'center');
}
function drawChains(ctx, game) {
  game.scene.differences.forEach((d, i) => {
    if (!d.found) return;
    const fy = facetY(i);
    const age = Math.min(1, (game.elapsed - (d.foundAt ?? 0)) / 0.55);
    ctx.save();
    ctx.strokeStyle = COLORS.pink; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(232,78,134,.55)'; ctx.shadowBlur = 7; ctx.lineCap = 'round';
    ctx.shadowColor = COLORS.pink; ctx.shadowBlur = 12;
    ctx.setLineDash([10, 7]); ctx.lineDashOffset = -game.elapsed * 46;
    const lx = PANEL.leftX + d.x, rx = PANEL.rightX + d.x, y = PANEL.y + d.y;
    ctx.beginPath(); ctx.moveTo(lx, y);
    ctx.quadraticCurveTo((lx + CRYSTAL_X) / 2, y + (fy - y) * 0.4 - 26, lx + (CRYSTAL_X - lx) * age, y + (fy - y) * age);
    ctx.stroke();
    if (age >= 1) {
      ctx.beginPath(); ctx.moveTo(CRYSTAL_X, fy);
      ctx.quadraticCurveTo((CRYSTAL_X + rx) / 2, fy + (y - fy) * 0.4 - 26, rx, y);
      ctx.stroke();
    }
    ctx.restore();
  });
  for (const p of game.particles) {
    ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, p.life / 0.75);
    drawStar(ctx, p.x, p.y, 6, p.color);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, game) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#ffeef5'); grad.addColorStop(0.55, '#fff6f1'); grad.addColorStop(1, '#ffe3ee');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawShape(ctx, 'mochi', 52, 48, 56, '#ffd9e8');
  text(ctx, 'MOCHI MEMORY LINK', 92, 30, 32, COLORS.ink);
  text(ctx, 'Hold to Blink the Twins. Spot the Changes. Link the Clues.', 94, 58, 17, COLORS.deepPink, 'left', 800);
  let x = 92;
  for (const label of ['72 SCENES', `${TOTAL_DIFFS} DIFFERENCES`, '6 WORLDS', '3 DIFFICULTIES']) {
    x += chip(ctx, x, 74, label, '#ffffff') + 8;
  }
  // right stats
  const low = game.timeLeft < 20 && game.playing;
  rrect(ctx, 896, 16, 118, 62, 16, low ? '#e84e86' : '#3a2440');
  text(ctx, 'TIME', 955, 33, 14, 'rgba(255,255,255,.75)', 'center');
  text(ctx, formatTime(game.timeLeft), 955, 58, 30, '#ffffff', 'center');
  rrect(ctx, 1026, 16, 118, 62, 16, '#ffffff');
  text(ctx, 'SCORE', 1085, 33, 14, '#8a6d8f', 'center');
  text(ctx, String(game.score), 1085, 58, 28, COLORS.ink, 'center');
  rrect(ctx, 1156, 16, 104, 62, 16, game.streak >= 3 ? COLORS.gold : '#ffffff');
  text(ctx, 'CHAIN', 1208, 33, 14, '#8a6d8f', 'center');
  text(ctx, `x${game.streak}`, 1208, 58, 28, COLORS.ink, 'center');
  text(ctx, `Scene ${game.sceneIndex + 1}/72 · ${sceneName(game.sceneIndex)} · ${DIFFICULTIES[game.difficulty].name.slice(0,4)}`,
    1258, 94, 17, '#8a6d8f', 'right', 700);
}

function button(ctx, game, id, x, y, w, label, fill = '#ffffff', color = COLORS.ink) {
  rrect(ctx, x, y, w, 46, 23, fill);
  text(ctx, label, x + w / 2, y + 24, 18, color, 'center');
  game.buttons.push({ id, x, y, w, h: 46 });
}
function drawBottom(ctx, game) {
  const found = foundCount(game), left = remainingCount(game);
  rrect(ctx, 26, 588, 430, 112, 20, '#3a2440');
  text(ctx, `FOUND ${found} / 7`, 50, 620, 30, '#ffffff');
  text(ctx, left ? `${left} still hiding in the twin picture` : 'Crystal complete!', 50, 654, 18, '#ffd3e4', 'left', 700);
  for (let i = 0; i < 7; i++) {
    const x = 356 + i * 0; // pips drawn below instead
    void x;
  }
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i < found ? COLORS.pink : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(56 + i * 34, 684, 11, 0, Math.PI * 2); ctx.fill();
    if (i < found) drawStar(ctx, 56 + i * 34, 684, 7, '#ffffff');
  }
  text(ctx, `mistakes ${game.mistakes}`, 420, 684, 16, 'rgba(255,255,255,.7)', 'right', 700);
  if (game.message && game.elapsed < game.messageUntil) {
    text(ctx, game.message, 640, 606, 21, COLORS.deepPink, 'center');
  } else {
    text(ctx, 'MEMORY LINK: click a difference in either picture', 640, 606, 19, '#8a6d8f', 'center', 700);
  }
  const echoReady = game.elapsed >= game.echoCooldownUntil;
  button(ctx, game, 'echo', 486, 632, 150, echoActive(game) ? 'ECHO ON' : echoReady ? 'ECHO · HOLD' : `ECHO ${Math.ceil(game.echoCooldownUntil - game.elapsed)}s`, echoActive(game) ? COLORS.deepPink : '#ffd3e4', echoActive(game) ? '#ffffff' : COLORS.ink);
  button(ctx, game, 'hint', 648, 632, 130, `HINT · ${game.hintsLeft}`, COLORS.gold);
  button(ctx, game, 'magnifier', 790, 632, 150, game.magnifier ? 'LENS ON' : 'MAGNIFIER', game.magnifier ? COLORS.mint : '#ffffff');
  button(ctx, game, 'map', 952, 632, 120, 'ATLAS 72');
  button(ctx, game, 'prev', 1084, 632, 52, '‹');
  button(ctx, game, 'next', 1144, 632, 52, '›');
  button(ctx, game, 'difficulty', 1196, 632, 58, DIFFICULTIES[game.difficulty].name.slice(0,4), '#ffe3ee');
  text(ctx, 'Hold E echo · H hint · M lens · A atlas · ←/→ scene', 872, 700, 15, '#b08bb4', 'center', 600);
}

function drawMagnifier(ctx, game) {
  if (!game.magnifier) return;
  const { x, y } = game.mouse;
  const side = x < CRYSTAL_X ? 'left' : 'right';
  const panelX = side === 'left' ? PANEL.leftX : PANEL.rightX;
  const lx = x - panelX, ly = y - PANEL.y;
  if (lx < 0 || lx > PANEL.w || ly < 0 || ly > PANEL.h) return;
  const R = 104, zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-lx, -ly);
  drawSceneContents(ctx, game.scene, side);
  for (const d of game.scene.differences) {
    if (!d.found) continue;
    ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.size * 0.72, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.22, y + R * 1.22); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,78,134,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18, y); ctx.lineTo(x - 6, y); ctx.moveTo(x + 6, y); ctx.lineTo(x + 18, y);
  ctx.moveTo(x, y - 18); ctx.lineTo(x, y - 6); ctx.moveTo(x, y + 6); ctx.lineTo(x, y + 18);
  ctx.stroke();
  rrect(ctx, x - 62, y - R - 34, 124, 28, 14, 'rgba(58,36,64,.8)');
  text(ctx, 'MAGNIFIER', x, y - R - 19, 15, '#ffffff', 'center');
}

function drawAtlas(ctx, game) {
  ctx.fillStyle = 'rgba(58,36,64,.55)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rrect(ctx, 90, 56, 1100, 608, 26, '#fff6f1');
  text(ctx, 'SCENE ATLAS', 130, 102, 34, COLORS.ink);
  text(ctx, `72 scenes · 504 differences · ${clearedScenes(game)} cleared`,
    1070, 102, 19, '#8a6d8f', 'right', 700);
  WORLDS.forEach((world, wi) => {
    const y = 140 + wi * 84;
    text(ctx, world.name.toUpperCase(), 130, y + 14, 17, COLORS.deepPink);
    for (let s = 0; s < 12; s++) {
      const idx = wi * 12 + s, x = 130 + s * 88, done = game.progress[idx];
      const current = idx === game.sceneIndex;
      const tg = ctx.createLinearGradient(x, y + 30, x, y + 74);
      tg.addColorStop(0, world.sky[0]); tg.addColorStop(1, world.sky[1]);
      rrect(ctx, x, y + 30, 76, 44, 12, tg);
      ctx.fillStyle = world.ground; ctx.fillRect(x + 3, y + 62, 70, 9);
      drawShape(ctx, world.kinds[0], x + 58, y + 52, 30, world.accent);
      if (current) { ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 3.5; ctx.strokeRect(x + 2, y + 32, 72, 40); }
      text(ctx, String(idx + 1), x + 22, y + 48, 19, ['harbor','observatory'].includes(world.id) ? '#ffffff' : COLORS.ink, 'center');
      if (done) for (let k = 0; k < done.stars; k++) drawStar(ctx, x + 24 + k * 14, y + 66, 6, COLORS.gold);
      else text(ctx, '7 to find', x + 38, y + 66, 12, current ? '#ffffff' : '#a58bb0', 'center', 700);
      game.buttons.push({ id: `scene:${idx}`, x, y: y + 30, w: 76, h: 44 });
    }
  });
  button(ctx, game, 'close-map', 1090, 92 - 46, 70, '✕', '#ffe3ee');
}

function drawEndCard(ctx, game) {
  if (!game.cleared && !game.failed && !game.paused) return;
  ctx.fillStyle = 'rgba(58,36,64,.26)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rrect(ctx, 370, 352, 540, 204, 26, 'rgba(255,246,241,.96)');
  drawShape(ctx, 'mochi', 438, 424, 62, '#ffd9e8');
  if (game.paused && !game.cleared && !game.failed) {
    text(ctx, 'PAUSED', 680, 402, 36, COLORS.ink, 'center');
    text(ctx, 'The crystal waits for you.', 680, 440, 19, '#8a6d8f', 'center', 700);
    button(ctx, game, 'pause', 580, 472, 200, 'RESUME', COLORS.pink, '#ffffff');
    return;
  }
  if (game.cleared) {
    text(ctx, 'CRYSTAL COMPLETE!', 682, 394, 33, COLORS.ink, 'center');
    for (let i = 0; i < 3; i++) drawStar(ctx, 634 + i * 48, 434, 19, i < game.stars ? COLORS.gold : '#e5d8ec');
    text(ctx, `7/7 found · time bonus +${game.clearBonus} · score ${game.score}`, 682, 468, 18, '#8a6d8f', 'center', 700);
    button(ctx, game, 'next', 512, 492, 160, 'NEXT SCENE', COLORS.pink, '#ffffff');
    button(ctx, game, 'map', 688, 492, 160, 'ATLAS 72');
  } else {
    text(ctx, 'TIME UP', 682, 400, 36, COLORS.ink, 'center');
    text(ctx, `${foundCount(game)}/7 found — ${remainingCount(game)} stayed hidden`, 682, 444, 19, '#8a6d8f', 'center', 700);
    button(ctx, game, 'retry', 512, 478, 160, 'TRY AGAIN', COLORS.pink, '#ffffff');
    button(ctx, game, 'map', 688, 478, 160, 'ATLAS 72');
  }
}

export function render(ctx, game) {
  game.buttons = [];
  drawHud(ctx, game);
  const echoSwap = echoActive(game) && Math.floor(game.elapsed * 2.5) % 2 === 1;
  drawPanel(ctx, game, echoSwap ? 'right' : 'left', PANEL.leftX);
  drawPanel(ctx, game, echoSwap ? 'left' : 'right', PANEL.rightX);
  if (echoActive(game)) {
    const glow = 0.55 + Math.sin(game.elapsed * 10) * 0.3;
    ctx.strokeStyle = `rgba(232,78,134,${glow})`; ctx.lineWidth = 6;
    ctx.strokeRect(PANEL.leftX - 3, PANEL.y - 3, PANEL.w + 6, PANEL.h + 6);
    ctx.strokeRect(PANEL.rightX - 3, PANEL.y - 3, PANEL.w + 6, PANEL.h + 6);
    rrect(ctx, 490, 128, 300, 40, 20, COLORS.deepPink);
    text(ctx, 'TWIN ECHO — HOLD TO BLINK', 640, 154, 19, '#ffffff', 'center');
  }
  drawChains(ctx, game);
  drawCrystal(ctx, game);
  drawBottom(ctx, game);
  drawMagnifier(ctx, game);
  if (game.showMap) drawAtlas(ctx, game);
  drawEndCard(ctx, game);
}
