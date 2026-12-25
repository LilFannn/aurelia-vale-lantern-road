// Aurelia Vale — The Lantern Road: a complete open-world game in the browser.
// Explore a 3600x2600 vale on foot or by sail-wagon, follow the gold route on
// the world map, relight five landmark beacons, fight slimes, collect star
// shards and talk to townsfolk. Keyboard + mouse, no network, no assets.

import {
  WORLD, LANDMARKS, QUESTS, ROADS, BRIDGES, LAKE, OASIS_POOL, NPCS,
  SHARD_SPOTS, SLIME_SPOTS, biomeAt, BIOME_COLORS, hash2, riverX, generateScenery,
} from './world.js';
import {
  drawTree, drawRock, drawMountain, drawCactus, drawFlowers, drawGrass, drawHouse,
  drawLandmark, drawHero, drawNpc, drawSlime, drawWagon, drawShard,
} from './art.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const VW = 1280, VH = 720;
canvas.width = VW; canvas.height = VH;

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const scenery = generateScenery();
const landmarkById = Object.fromEntries(LANDMARKS.map(l => [l.id, l]));

const state = {
  mode: 'title', // title | play | map | pause | win
  t: 0,
  quest: 0,
  lit: new Set(),
  hearts: 5, maxHearts: 5,
  stamina: 1,
  coins: 0,
  shards: 0,
  startedAt: 0,
  elapsed: 0,
  dialogue: null,
  toast: null,
  shake: 0,
  sunset: 0,
};

const player = {
  x: 720, y: 1880, dir: 1, walk: 0, swing: 0, swingCd: 0, hurtCd: 0, moving: false,
};
const wagon = { x: 860, y: 1905, angle: -0.5, speed: 0, wheel: 0, occupied: false };
const slimes = SLIME_SPOTS.map(([x, y], i) => ({
  x, y, homeX: x, homeY: y, hp: 3, maxHp: 3, phase: i * 1.7, flash: 0, vx: 0, vy: 0,
}));
const shards = SHARD_SPOTS.map(([x, y]) => ({ x, y, taken: false }));
const particles = [];
const camera = { x: player.x, y: player.y, zoom: 1 };

const keys = new Set();
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (!keys.has(k)) onKeyPress(k);
  keys.add(k);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', e => {
  if (state.mode === 'title') { startGame(); return; }
  if (state.mode === 'win') { state.mode = 'play'; return; }
  if (state.mode === 'play') trySwing();
});

// ---------- audio: tiny synthesized WebAudio, original motifs ----------
let audioCtx = null, muted = false;
function beep(freq, dur = 0.14, type = 'sine', vol = 0.16, when = 0) {
  if (muted) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* audio is optional */ }
}
const sfx = {
  swing: () => beep(620, 0.09, 'triangle', 0.08),
  hit: () => beep(180, 0.12, 'square', 0.1),
  hurt: () => beep(140, 0.22, 'sawtooth', 0.12),
  pickup: () => { beep(880, 0.12, 'sine', 0.14); beep(1320, 0.18, 'sine', 0.12, 0.08); },
  coin: () => beep(1560, 0.1, 'square', 0.06),
  beacon: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.34, 'triangle', 0.16, i * 0.13)),
  talk: () => beep(440, 0.1, 'sine', 0.1),
  wagon: () => beep(330, 0.16, 'triangle', 0.12),
  win: () => [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => beep(f, 0.42, 'triangle', 0.16, i * 0.16)),
};

// ---------- helpers ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

function currentTarget() {
  if (state.quest >= QUESTS.length) return null;
  return landmarkById[QUESTS[state.quest].target];
}

function toast(text, sub = '') {
  state.toast = { text, sub, until: state.t + 3.6 };
}

function burst(x, y, color, n = 26, power = 190) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = power * (0.3 + Math.random() * 0.9);
    particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      life: 0.9 + Math.random() * 0.7, maxLife: 1.6, color, r: 3 + Math.random() * 5,
    });
  }
}

function onBridge(x, y) {
  return BRIDGES.some(b => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h);
}

function blocked(x, y, radius = 20) {
  if (x < 50 || y < 60 || x > WORLD.w - 40 || y > WORLD.h - 40) return true;
  const b = biomeAt(x, y);
  if ((b === 'sea' || b === 'lake' || b === 'river') && !onBridge(x, y)) return true;
  for (const item of scenery) {
    if (item.kind !== 'house' && item.kind !== 'mountain') continue;
    const r = item.kind === 'house' ? 52 * item.s : 78 * item.s;
    if (Math.abs(item.x - x) < r + radius && Math.abs(item.y - y) < r * 0.7 + radius) {
      if (dist(x, y, item.x, item.y - 10) < r * 0.82 + radius) return true;
    }
  }
  return false;
}

function moveActor(actor, dx, dy, radius = 20) {
  if (!blocked(actor.x + dx, actor.y, radius)) actor.x += dx;
  if (!blocked(actor.x, actor.y + dy, radius)) actor.y += dy;
}

// ---------- game flow ----------
function startGame() {
  state.mode = 'play';
  state.startedAt = performance.now();
  toast('QUEST 1 OF 5 — RELIGHT THE BEACONS', QUESTS[0].hint);
  sfx.beacon();
}

function onKeyPress(k) {
  if (k === 'n') { muted = !muted; toast(muted ? 'SOUND OFF' : 'SOUND ON'); return; }
  if (state.mode === 'title' && (k === 'enter' || k === ' ')) { startGame(); return; }
  if (state.mode === 'win' && (k === 'enter' || k === ' ')) { state.mode = 'play'; return; }
  if (k === 'm' && (state.mode === 'play' || state.mode === 'map')) {
    state.mode = state.mode === 'map' ? 'play' : 'map';
    return;
  }
  if (k === 'p' && (state.mode === 'play' || state.mode === 'pause')) {
    state.mode = state.mode === 'pause' ? 'play' : 'pause';
    return;
  }
  if (state.mode !== 'play') return;
  if (k === 'e') interact();
  if (k === ' ' || k === 'j') trySwing();
  if (k === 'r') resetRun();
}

function resetRun() {
  state.quest = 0; state.lit.clear();
  state.hearts = state.maxHearts; state.coins = 0; state.shards = 0;
  state.elapsed = 0; state.startedAt = performance.now();
  player.x = 720; player.y = 1880;
  wagon.x = 860; wagon.y = 1905; wagon.speed = 0; wagon.occupied = false;
  for (const s of shards) s.taken = false;
  for (const s of slimes) { s.x = s.homeX; s.y = s.homeY; s.hp = s.maxHp; }
  toast('A NEW JOURNEY BEGINS', QUESTS[0].hint);
}

function trySwing() {
  if (wagon.occupied || player.swingCd > 0) return;
  player.swing = 1; player.swingCd = 0.38;
  sfx.swing();
  for (const s of slimes) {
    if (s.hp <= 0) continue;
    if (dist(player.x, player.y, s.x, s.y) < 105) {
      s.hp -= 1; s.flash = 0.16;
      const a = Math.atan2(s.y - player.y, s.x - player.x);
      s.vx += Math.cos(a) * 260; s.vy += Math.sin(a) * 260;
      burst(s.x, s.y - 24, '#8fe388', 12, 150);
      sfx.hit();
      if (s.hp <= 0) {
        state.coins += 12;
        burst(s.x, s.y - 24, '#ffd93d', 30, 220);
        toast('SLIME DEFEATED  +12 COINS');
        sfx.coin();
        setTimeout(() => { s.hp = s.maxHp; s.x = s.homeX; s.y = s.homeY; }, 45000);
      }
    }
  }
}

function interact() {
  if (state.dialogue) { state.dialogue = null; return; }
  const target = currentTarget();
  const px = wagon.occupied ? wagon.x : player.x;
  const py = wagon.occupied ? wagon.y : player.y;
  if (target && dist(px, py, target.x, target.y) < 190 && !state.lit.has(target.id)) {
    lightBeacon(target);
    return;
  }
  if (!wagon.occupied && dist(player.x, player.y, wagon.x, wagon.y) < 120) {
    wagon.occupied = true;
    toast('SAIL-WAGON', 'WASD to drive · E to hop off · the Vale is yours');
    sfx.wagon();
    return;
  }
  if (wagon.occupied) {
    wagon.occupied = false;
    player.x = wagon.x + 70; player.y = wagon.y + 46;
    if (blocked(player.x, player.y)) { player.x = wagon.x - 70; player.y = wagon.y + 46; }
    wagon.speed = 0;
    sfx.wagon();
    return;
  }
  for (const npc of NPCS) {
    if (dist(player.x, player.y, npc.x, npc.y) < 110) {
      state.dialogue = npc;
      sfx.talk();
      return;
    }
  }
}

function lightBeacon(lm) {
  state.lit.add(lm.id);
  state.quest += 1;
  state.coins += 50;
  burst(lm.x, lm.y - 160, '#ffb703', 70, 330);
  burst(lm.x, lm.y - 160, '#fff3b0', 44, 240);
  sfx.beacon();
  if (state.quest >= QUESTS.length) {
    state.elapsed = (performance.now() - state.startedAt) / 1000;
    state.mode = 'win';
    sfx.win();
  } else {
    toast(`BEACON LIT — ${lm.name}  (${state.lit.size}/5)  +50 COINS`, QUESTS[state.quest].hint);
  }
}

// ---------- update ----------
function update(dt) {
  state.t += dt;
  if (state.toast && state.t > state.toast.until) state.toast = null;
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 260 * dt; p.vx *= 0.985;
  }
  if (state.mode !== 'play') return;

  const left = keys.has('a') || keys.has('arrowleft');
  const right = keys.has('d') || keys.has('arrowright');
  const up = keys.has('w') || keys.has('arrowup');
  const down = keys.has('s') || keys.has('arrowdown');

  if (wagon.occupied) {
    const turn = (left ? -1 : 0) + (right ? 1 : 0);
    wagon.angle += turn * 2.05 * dt // crisper steering at coast-road speed * (wagon.speed < 0 ? -1 : 1);
    if (up) wagon.speed += 430 * dt;
    if (down) wagon.speed -= 380 * dt;
    wagon.speed *= Math.pow(0.32, dt);
    wagon.speed = clamp(wagon.speed, -190, 560);
    const dx = Math.cos(wagon.angle) * wagon.speed * dt;
    const dy = Math.sin(wagon.angle) * wagon.speed * dt;
    const ox = wagon.x, oy = wagon.y;
    moveActor(wagon, dx, dy, 42);
    if (Math.abs(wagon.x - ox) + Math.abs(wagon.y - oy) < Math.abs(dx) + Math.abs(dy) - 0.01) {
      wagon.speed *= 0.45;
    }
    wagon.wheel += wagon.speed * dt / 17;
    player.x = wagon.x; player.y = wagon.y;
    player.dir = Math.cos(wagon.angle) >= 0 ? 1 : -1;
    if (Math.abs(wagon.speed) > 240 && Math.random() < 0.55) {
      particles.push({
        x: wagon.x - Math.cos(wagon.angle) * 62, y: wagon.y - Math.sin(wagon.angle) * 62 + 20,
        vx: -Math.cos(wagon.angle) * 60 + (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 40,
        life: 0.7, maxLife: 0.7, color: 'rgba(240,225,190,0.8)', r: 6 + Math.random() * 8,
      });
    }
  } else {
    let mx = (right ? 1 : 0) - (left ? 1 : 0);
    let my = (down ? 1 : 0) - (up ? 1 : 0);
    const len = Math.hypot(mx, my) || 1;
    mx /= len; my /= len;
    player.moving = mx !== 0 || my !== 0;
    const sprinting = keys.has('shift') && state.stamina > 0.02 && player.moving;
    if (sprinting) state.stamina = Math.max(0, state.stamina - dt * 0.32);
    else state.stamina = Math.min(1, state.stamina + dt * 0.22);
    const speed = sprinting ? 408 : 252; // sprint feels like a dash between landmarks
    if (player.moving) {
      moveActor(player, mx * speed * dt, my * speed * dt, 20);
      player.walk += dt * (sprinting ? 15 : 11);
      if (mx !== 0) player.dir = mx > 0 ? 1 : -1;
    }
  }

  player.swing = Math.max(0, player.swing - dt * 3.4);
  player.swingCd = Math.max(0, player.swingCd - dt);
  player.hurtCd = Math.max(0, player.hurtCd - dt);
  state.shake = Math.max(0, state.shake - dt * 26);

  // Slimes hop toward the hero when close; contact costs a heart.
  for (const s of slimes) {
    if (s.hp <= 0) continue;
    s.flash = Math.max(0, s.flash - dt);
    const d = dist(s.x, s.y, player.x, player.y);
    if (d < 330 && d > 46) {
      const a = Math.atan2(player.y - s.y, player.x - s.x);
      const hop = 78 + Math.max(0, Math.sin(state.t * 7 + s.phase)) * 92;
      moveActor(s, Math.cos(a) * hop * dt + s.vx * dt, Math.sin(a) * hop * dt + s.vy * dt, 24);
    } else {
      moveActor(s, s.vx * dt, s.vy * dt, 24);
    }
    s.vx *= Math.pow(0.001, dt); s.vy *= Math.pow(0.001, dt);
    if (d < 54 && player.hurtCd <= 0 && !wagon.occupied) {
      state.hearts -= 1;
      player.hurtCd = 1.1;
      state.shake = 9;
      burst(player.x, player.y - 50, '#ff5964', 16, 170);
      sfx.hurt();
      if (state.hearts <= 0) {
        state.hearts = state.maxHearts;
        player.x = 720; player.y = 1880;
        toast('THE LANTERN KEEPERS CARRY YOU HOME', 'Emberwick Village — your quest progress is kept.');
      } else {
        toast(`OUCH!  ${state.hearts} HEARTS LEFT`);
      }
    }
  }

  for (const shard of shards) {
    if (!shard.taken && dist(player.x, player.y, shard.x, shard.y) < 62) {
      shard.taken = true;
      state.shards += 1;
      state.coins += 25;
      burst(shard.x, shard.y - 30, '#7fd8e8', 30, 210);
      toast(`STAR SHARD  ${state.shards}/12  +25 COINS`);
      sfx.pickup();
    }
  }

  const focusX = wagon.occupied ? wagon.x : player.x;
  const focusY = wagon.occupied ? wagon.y : player.y;
  camera.x += (focusX - camera.x) * Math.min(1, dt * 5);
  camera.y += (focusY - camera.y) * Math.min(1, dt * 5);
  const targetZoom = wagon.occupied ? 0.82 : 1.0;
  camera.zoom += (targetZoom - camera.zoom) * Math.min(1, dt * 2.4);
}

// ---------- rendering ----------
function worldToScreen(x, y) {
  return [
    (x - camera.x) * camera.zoom + VW / 2,
    (y - camera.y) * camera.zoom + VH / 2,
  ];
}

function drawTerrain() {
  const tile = 90;
  const halfW = VW / 2 / camera.zoom + tile;
  const halfH = VH / 2 / camera.zoom + tile;
  const x0 = Math.floor((camera.x - halfW) / tile) * tile;
  const x1 = camera.x + halfW;
  const y0 = Math.floor((camera.y - halfH) / tile) * tile;
  const y1 = camera.y + halfH;
  for (let y = y0; y < y1; y += tile) {
    for (let x = x0; x < x1; x += tile) {
      const cx = x + tile / 2, cy = y + tile / 2;
      const b = biomeAt(cx, cy);
      const cols = BIOME_COLORS[b];
      ctx.fillStyle = cols[Math.floor(hash2(x / tile, y / tile) * cols.length) % cols.length];
      const [sx, sy] = worldToScreen(x, y);
      ctx.fillRect(sx - 1, sy - 1, tile * camera.zoom + 2, tile * camera.zoom + 2);
      if ((b === 'sea' || b === 'lake' || b === 'river') && hash2(x, y) > 0.55) {
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 2.4 * camera.zoom;
        const wy = sy + tile * camera.zoom * (0.3 + hash2(y, x) * 0.4);
        const wx = sx + tile * camera.zoom * 0.22 + Math.sin(state.t * 1.8 + x * 0.02) * 5;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 16 * camera.zoom, wy - 6 * camera.zoom, wx + 34 * camera.zoom, wy);
        ctx.stroke();
      }
    }
  }
  // Sandy shore where land meets the sea.
  ctx.strokeStyle = '#f0dc9f';
  ctx.lineWidth = 26 * camera.zoom;
  ctx.beginPath();
  for (let y = Math.max(0, y0); y < Math.min(WORLD.h, y1); y += 60) {
    const x = 3320 - Math.sin(y / 500) * 60;
    const [sx, sy] = worldToScreen(x, y);
    if (y === Math.max(0, y0)) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.stroke();
}

function strokeRoad(points, width, color, dash = null) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width * camera.zoom;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.setLineDash(dash ? dash.map(d => d * camera.zoom) : []);
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    const [sx, sy] = worldToScreen(x, y);
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  });
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawRoadsAndRoute() {
  for (const road of ROADS) {
    strokeRoad(road, 54, 'rgba(120,90,55,0.55)');
    strokeRoad(road, 44, '#d9b77c');
    strokeRoad(road, 5, 'rgba(255,250,230,0.75)', [26, 30]);
  }
  // Bridges over the river.
  for (const b of BRIDGES) {
    const [sx, sy] = worldToScreen(b.x, b.y);
    ctx.fillStyle = '#9c6b3f';
    ctx.fillRect(sx, sy, b.w * camera.zoom, b.h * camera.zoom);
    ctx.strokeStyle = '#6e4a26';
    ctx.lineWidth = 3 * camera.zoom;
    for (let i = 1; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(sx + (b.w * camera.zoom * i) / 7, sy);
      ctx.lineTo(sx + (b.w * camera.zoom * i) / 7, sy + b.h * camera.zoom);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(sx, sy - 8 * camera.zoom, b.w * camera.zoom, 10 * camera.zoom);
    ctx.fillRect(sx, sy + b.h * camera.zoom - 2 * camera.zoom, b.w * camera.zoom, 10 * camera.zoom);
  }
}

function drawQuestRoute() {
  // Gold quest route: dashed line + chevrons from hero to the beacon.
  const target = currentTarget();
  if (target && state.mode !== 'title') {
    const px = wagon.occupied ? wagon.x : player.x;
    const py = wagon.occupied ? wagon.y : player.y;
    const midX = (px + target.x) / 2;
    const midY = (py + target.y) / 2 - 130;
    ctx.strokeStyle = 'rgba(255,183,3,0.95)';
    ctx.lineWidth = 7 * camera.zoom;
    ctx.setLineDash([22 * camera.zoom, 16 * camera.zoom]);
    ctx.lineDashOffset = -state.t * 60 * camera.zoom;
    ctx.beginPath();
    const [ax, ay] = worldToScreen(px, py - 30);
    const [mx, my] = worldToScreen(midX, midY);
    const [bx, by] = worldToScreen(target.x, target.y - 60);
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();
    ctx.setLineDash([]);
    // Pulsing ring + bouncing marker at the objective.
    const pulse = 1 + Math.sin(state.t * 4) * 0.16;
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 6 * camera.zoom;
    ctx.beginPath();
    ctx.ellipse(bx, by + 58 * camera.zoom, 96 * camera.zoom * pulse, 30 * camera.zoom * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    const bounce = Math.abs(Math.sin(state.t * 3.4)) * 22;
    ctx.fillStyle = '#ffb703';
    ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, by - 92 * camera.zoom - bounce);
    ctx.lineTo(bx - 24, by - 142 * camera.zoom - bounce);
    ctx.lineTo(bx + 24, by - 142 * camera.zoom - bounce);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3800';
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', bx, by - 124 * camera.zoom - bounce);
  }
}

function drawSceneryItem(item) {
  const [sx, sy] = worldToScreen(item.x, item.y);
  if (sx < -260 || sx > VW + 260 || sy < -340 || sy > VH + 200) return;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(camera.zoom, camera.zoom);
  switch (item.kind) {
    case 'tree': drawTree(ctx, 0, 0, item.s, item.v); break;
    case 'pine': drawTree(ctx, 0, 0, item.s, item.v, false, true); break;
    case 'snowpine': drawTree(ctx, 0, 0, item.s, item.v, true, true); break;
    case 'rock': drawRock(ctx, 0, 0, item.s, item.v); break;
    case 'mountain': drawMountain(ctx, 0, 0, item.s); break;
    case 'cactus': drawCactus(ctx, 0, 0, item.s); break;
    case 'flowers': drawFlowers(ctx, 0, 0, item.s, item.v); break;
    case 'grass': drawGrass(ctx, 0, 0, item.s); break;
    case 'house': drawHouse(ctx, 0, 0, item.s, item.roof); break;
    case 'dune':
      ctx.fillStyle = 'rgba(210,170,90,0.55)';
      ctx.beginPath(); ctx.ellipse(0, 0, 64 * item.s, 15 * item.s, 0, 0, Math.PI * 2); ctx.fill();
      break;
  }
  ctx.restore();
}

function labelPill(x, y, text, color, scale = 1) {
  ctx.font = `900 ${Math.round(21 * scale)}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 30 * scale;
  ctx.fillStyle = 'rgba(18,32,42,0.82)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 17 * scale, w, 34 * scale, 17 * scale); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x - w / 2 + 17 * scale, y, 7 * scale, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 8 * scale, y + 1);
}

function drawWorld() {
  drawTerrain();
  drawRoadsAndRoute();
  // Depth-sorted draw list: scenery, landmarks, actors.
  const drawables = [];
  for (const item of scenery) drawables.push({ y: item.y, fn: () => drawSceneryItem(item) });
  for (const lm of LANDMARKS) {
    drawables.push({
      y: lm.y + 30,
      fn: () => {
        const [sx, sy] = worldToScreen(lm.x, lm.y);
        if (sx < -420 || sx > VW + 420 || sy < -520 || sy > VH + 260) return;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(camera.zoom, camera.zoom);
        drawLandmark(ctx, { ...lm, x: 0, y: 0 }, state.lit.has(lm.id) || !lm.beacon, state.t);
        ctx.restore();
      },
    });
  }
  for (const shard of shards) {
    if (shard.taken) continue;
    drawables.push({
      y: 100000 + shard.y,
      fn: () => {
        const [sx, sy] = worldToScreen(shard.x, shard.y);
        if (sx < -90 || sx > VW + 90 || sy < -120 || sy > VH + 90) return;
        ctx.save(); ctx.translate(sx, sy); ctx.scale(camera.zoom, camera.zoom);
        drawShard(ctx, 0, 0, state.t);
        ctx.restore();
      },
    });
  }
  for (const npc of NPCS) {
    drawables.push({
      y: 100000 + npc.y,
      fn: () => {
        const [sx, sy] = worldToScreen(npc.x, npc.y);
        if (sx < -120 || sx > VW + 120 || sy < -220 || sy > VH + 120) return;
        ctx.save(); ctx.translate(sx, sy); const as=Math.max(camera.zoom,0.82); ctx.scale(as, as);
        drawNpc(ctx, { ...npc, x: 0, y: 0 }, state.t);
        ctx.restore();
        labelPill(sx, sy + 26 * camera.zoom, npc.name.toUpperCase(), '#ffd93d', Math.max(0.72, camera.zoom));
      },
    });
  }
  for (const s of slimes) {
    if (s.hp <= 0) continue;
    drawables.push({
      y: 100000 + s.y,
      fn: () => {
        const [sx, sy] = worldToScreen(s.x, s.y);
        if (sx < -100 || sx > VW + 100 || sy < -140 || sy > VH + 100) return;
        ctx.save(); ctx.translate(sx, sy); const as=Math.max(camera.zoom,0.82); ctx.scale(as, as);
        drawSlime(ctx, { ...s, x: 0, y: 0 }, state.t);
        ctx.restore();
      },
    });
  }
  drawables.push({
    y: 100000 + wagon.y + 6,
    fn: () => {
      const [sx, sy] = worldToScreen(wagon.x, wagon.y);
      ctx.save(); ctx.translate(sx, sy); const as=Math.max(camera.zoom,0.9); ctx.scale(as, as);
      drawWagon(ctx, { ...wagon, x: 0, y: 0 }, state.t, wagon.occupied);
      ctx.restore();
      if (!wagon.occupied && dist(player.x, player.y, wagon.x, wagon.y) < 340) {
        labelPill(sx, sy - 168 * Math.max(camera.zoom,0.9), 'SAIL-WAGON · E TO RIDE', '#ffb703', Math.max(0.78, camera.zoom));
      } else if (SHOT === 'cover' || SHOT === 'vehicle') {
        labelPill(sx, sy - 168 * Math.max(camera.zoom,0.9), 'SAIL-WAGON', '#ffb703', 0.95);
      }
    },
  });
  if (!wagon.occupied) {
    drawables.push({
      y: 100000 + player.y + 8,
      fn: () => {
        const [sx, sy] = worldToScreen(player.x, player.y);
        if (player.hurtCd > 0 && Math.floor(state.t * 14) % 2 === 0) ctx.globalAlpha = 0.45;
        ctx.save(); ctx.translate(sx, sy); const as=Math.max(camera.zoom,0.9); ctx.scale(as, as);
        drawHero(ctx, 0, 0, player.dir, player.walk, player.swing, state.t);
        ctx.restore();
        ctx.globalAlpha = 1;
        labelPill(sx, sy + 34 * camera.zoom, 'YOU', '#ff5964', Math.max(0.8, camera.zoom));
      },
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();
  drawQuestRoute();

  // Landmark name pills on top so the world reads like a labelled map.
  for (const lm of LANDMARKS) {
    const [sx, sy] = worldToScreen(lm.x, lm.y);
    if (sx < -240 || sx > VW + 240 || sy < -80 || sy > VH + 80) continue;
    const lift = lm.kind === 'lighthouse' ? 356 : lm.kind === 'castle' ? 300 : lm.kind === 'spire' ? 300 : 218;
    labelPill(clamp(sx, 150, VW - 150), clamp(sy - lift * camera.zoom, 128, VH - 70), lm.name, lm.color, Math.max(0.8, Math.min(1.05, camera.zoom + 0.18)));
  }

  for (const p of particles) {
    const [sx, sy] = worldToScreen(p.x, p.y);
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(sx, sy, p.r * camera.zoom, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (state.sunset > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, `rgba(255,110,60,${0.24 * state.sunset})`);
    g.addColorStop(0.6, `rgba(255,170,80,${0.1 * state.sunset})`);
    g.addColorStop(1, `rgba(70,30,90,${0.2 * state.sunset})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);
  }
}

// ---------- HUD ----------
function panel(x, y, w, h, r = 16) {
  ctx.fillStyle = 'rgba(14,28,38,0.84)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
}

function drawHeart(x, y, s, full) {
  ctx.fillStyle = full ? '#ff5964' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(x, y + 12 * s);
  ctx.bezierCurveTo(x - 16 * s, y - 4 * s, x - 8 * s, y - 16 * s, x, y - 6 * s);
  ctx.bezierCurveTo(x + 8 * s, y - 16 * s, x + 16 * s, y - 4 * s, x, y + 12 * s);
  ctx.fill();
}

function drawMinimap(x, y, w, h, big = false) {
  panel(x - 8, y - 8, w + 16, h + 16, 18);
  const sx = v => x + (v / WORLD.w) * w;
  const sy = v => y + (v / WORLD.h) * h;
  // Biome wash.
  const step = big ? 60 : 120;
  for (let wy = 0; wy < WORLD.h; wy += step) {
    for (let wx = 0; wx < WORLD.w; wx += step) {
      const b = biomeAt(wx + step / 2, wy + step / 2);
      ctx.fillStyle = BIOME_COLORS[b][1];
      ctx.fillRect(sx(wx), sy(wy), (step / WORLD.w) * w + 1, (step / WORLD.h) * h + 1);
    }
  }
  // Roads.
  ctx.strokeStyle = '#e8cf9a';
  ctx.lineWidth = big ? 5 : 3;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([rx, ry], i) => {
      if (i === 0) ctx.moveTo(sx(rx), sy(ry)); else ctx.lineTo(sx(rx), sy(ry));
    });
    ctx.stroke();
  }
  // Gold route to objective.
  const target = currentTarget();
  const px = wagon.occupied ? wagon.x : player.x;
  const py = wagon.occupied ? wagon.y : player.y;
  if (target) {
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = big ? 6 : 4;
    ctx.setLineDash([big ? 14 : 9, big ? 10 : 7]);
    ctx.lineDashOffset = -state.t * 40;
    ctx.beginPath();
    ctx.moveTo(sx(px), sy(py));
    ctx.quadraticCurveTo(sx((px + target.x) / 2), sy((py + target.y) / 2 - 130), sx(target.x), sy(target.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Landmark dots + labels.
  for (const lm of LANDMARKS) {
    ctx.fillStyle = lm.color;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), big ? 11 : 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (lm.beacon) {
      ctx.fillStyle = state.lit.has(lm.id) ? '#ffb703' : '#22303c';
      ctx.font = `900 ${big ? 19 : 13}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(state.lit.has(lm.id) ? '★' : '☆', sx(lm.x), sy(lm.y) + 1);
    }
    if (big) {
      ctx.font = '900 20px system-ui, sans-serif';
      const tw = ctx.measureText(lm.name).width;
      const lx = clamp(sx(lm.x), x + tw / 2 + 8, x + w - tw / 2 - 8);
      ctx.fillStyle = 'rgba(14,28,38,0.85)';
      ctx.beginPath(); ctx.roundRect(lx - tw / 2 - 10, sy(lm.y) - 42, tw + 20, 30, 15); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(lm.name, lx, sy(lm.y) - 26);
    }
  }
  // Hero arrow.
  ctx.save();
  ctx.translate(sx(px), sy(py));
  ctx.rotate(wagon.occupied ? wagon.angle : (player.dir > 0 ? 0 : Math.PI));
  ctx.fillStyle = '#ff5964';
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
  const r = big ? 16 : 11;
  ctx.beginPath();
  ctx.moveTo(r, 0); ctx.lineTo(-r * 0.75, -r * 0.65); ctx.lineTo(-r * 0.4, 0); ctx.lineTo(-r * 0.75, r * 0.65);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${big ? 19 : 15}px system-ui, sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(big ? '' : 'MAP · M', x + 4, y + h - 4);
}

function drawHud() {
  // Top-left: hearts, stamina, coins, shards.
  panel(18, 16, 318, 104);
  for (let i = 0; i < state.maxHearts; i++) drawHeart(52 + i * 40, 48, 1.25, i < state.hearts);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(34, 72, 190, 15, 8); ctx.fill();
  ctx.fillStyle = '#7ee787';
  ctx.beginPath(); ctx.roundRect(34, 72, 190 * state.stamina, 15, 8); ctx.fill();
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath(); ctx.arc(256, 80, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5200';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('$', 256, 81);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(state.coins), 274, 81);
  ctx.fillStyle = '#7fd8e8';
  ctx.beginPath();
  ctx.moveTo(256, 28); ctx.lineTo(266, 44); ctx.lineTo(256, 60); ctx.lineTo(246, 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${state.shards}/12`, 274, 45);

  // Top-center: quest banner.
  const target = currentTarget();
  const questText = target
    ? `QUEST ${state.quest + 1}/5 · ${QUESTS[state.quest].title.toUpperCase()}`
    : 'ALL FIVE BEACONS BURN BRIGHT ★';
  ctx.font = '900 24px system-ui, sans-serif';
  const qw = Math.min(620, ctx.measureText(questText).width + 110);
  panel(VW / 2 - qw / 2, 16, qw, 78, 20);
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.arc(VW / 2 - qw / 2 + 38, 55, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3800';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', VW / 2 - qw / 2 + 38, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText(questText, VW / 2 + 26, 44);
  if (target) {
    const px = wagon.occupied ? wagon.x : player.x;
    const py = wagon.occupied ? wagon.y : player.y;
    const metres = Math.round(dist(px, py, target.x, target.y) / 10);
    ctx.fillStyle = '#ffd93d';
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillText(`${target.name} · ${metres} m · follow the gold route`, VW / 2 + 26, 74);
  }

  // Top-right minimap.
  drawMinimap(VW - 252, 24, 224, 162);

  // Bottom control strip.
  panel(VW / 2 - 430, VH - 54, 860, 40, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(
    wagon.occupied
      ? 'WASD drive the sail-wagon   ·   E hop off   ·   M world map   ·   P pause'
      : 'WASD / arrows move   ·   Shift sprint   ·   E talk / ride / light beacon   ·   Space / click sword   ·   M map',
    VW / 2, VH - 33);

  if (wagon.occupied) {
    panel(18, VH - 128, 190, 104, 18);
    ctx.fillStyle = '#ffd93d';
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.round(Math.abs(wagon.speed) / 8)), 113, VH - 92);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText('SAIL-WAGON km/h', 113, VH - 52);
  }

  if (state.toast) {
    ctx.font = '900 30px system-ui, sans-serif';
    const tw = Math.min(980, Math.max(ctx.measureText(state.toast.text).width, 420) + 70);
    panel(VW / 2 - tw / 2, 112, tw, state.toast.sub ? 92 : 62, 20);
    ctx.fillStyle = '#ffd93d';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.toast.text, VW / 2, state.toast.sub ? 142 : 143);
    if (state.toast.sub) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillText(state.toast.sub, VW / 2, 178);
    }
  }

  if (state.dialogue) {
    panel(150, VH - 232, VW - 300, 158, 22);
    ctx.fillStyle = state.dialogue.color;
    ctx.beginPath(); ctx.arc(222, VH - 153, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c29b';
    ctx.beginPath(); ctx.arc(222, VH - 166, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2f2a26';
    ctx.beginPath(); ctx.arc(222, VH - 178, 24, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffd93d';
    ctx.font = '900 27px system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(state.dialogue.name.toUpperCase(), 286, VH - 196);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 23px system-ui, sans-serif';
    wrapText(state.dialogue.line, 286, VH - 158, VW - 470, 32);
    ctx.fillStyle = '#9fb6c4';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText('E to close', VW - 250, VH - 100);
  }
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word; yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawTitle() {
  // Big readable title over the live world panorama.
  const g = ctx.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, 'rgba(10,24,40,0.42)');
  g.addColorStop(0.45, 'rgba(10,24,40,0.05)');
  g.addColorStop(1, 'rgba(10,24,40,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VW, VH);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 118px Georgia, serif';
  ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(20,36,48,0.9)';
  ctx.strokeText('AURELIA VALE', VW / 2, 118);
  const gold = ctx.createLinearGradient(0, 55, 0, 180);
  gold.addColorStop(0, '#fff3b0'); gold.addColorStop(0.55, '#ffb703'); gold.addColorStop(1, '#e07b1f');
  ctx.fillStyle = gold;
  ctx.fillText('AURELIA VALE', VW / 2, 118);
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(20,36,48,0.9)';
  ctx.strokeText('★  THE LANTERN ROAD  ·  OPEN WORLD  ★', VW / 2, 196);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('★  THE LANTERN ROAD  ·  OPEN WORLD  ★', VW / 2, 196);
  panel(VW / 2 - 470, VH - 196, 940, 168, 24);
  ctx.fillStyle = '#ffd93d';
  ctx.font = '900 31px system-ui, sans-serif';
  ctx.fillText('Cross the whole Vale — on foot or by sail-wagon', VW / 2, VH - 158);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 23px system-ui, sans-serif';
  ctx.fillText('Follow the gold route · relight 5 landmark beacons · fight slimes · find 12 star shards', VW / 2, VH - 116);
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillStyle = '#bfe3f2';
  ctx.fillText('WASD move · Shift sprint · E talk / ride · Space sword · M world map', VW / 2, VH - 80);
  const pulse = 1 + Math.sin(state.t * 4) * 0.04;
  ctx.save();
  ctx.translate(VW / 2, VH - 42);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.roundRect(-190, -24, 380, 48, 24); ctx.fill();
  ctx.fillStyle = '#4a2c00';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText('▶  PRESS ENTER TO EXPLORE', 0, 1);
  ctx.restore();
}

function drawMapScreen() {
  ctx.fillStyle = 'rgba(8,20,32,0.72)';
  ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 52px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('WORLD MAP — AURELIA VALE', VW / 2, 48);
  drawMinimap(150, 92, 980, 520, true);
  panel(150, 632, 980, 64, 18);
  ctx.fillStyle = '#ffd93d';
  ctx.font = '900 20px system-ui, sans-serif';
  const target = currentTarget();
  ctx.fillText(
    target
      ? `★ beacons · gold route to ${target.name} · red arrow = you · M close`
      : '★ all beacons lit · free-roam the Vale · M to close',
    VW / 2, 664);
}

function drawPause() {
  ctx.fillStyle = 'rgba(8,20,32,0.6)';
  ctx.fillRect(0, 0, VW, VH);
  panel(VW / 2 - 300, VH / 2 - 150, 600, 300, 26);
  ctx.fillStyle = '#ffd93d';
  ctx.font = '900 56px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', VW / 2, VH / 2 - 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 23px system-ui, sans-serif';
  ctx.fillText('WASD move · Shift sprint · E interact', VW / 2, VH / 2 - 14);
  ctx.fillText('Space / click sword · M world map · N sound', VW / 2, VH / 2 + 26);
  ctx.fillText('R restart the journey', VW / 2, VH / 2 + 66);
  ctx.fillStyle = '#bfe3f2';
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText('Press P to keep exploring', VW / 2, VH / 2 + 112);
}

function drawWin() {
  ctx.fillStyle = 'rgba(8,20,32,0.55)';
  ctx.fillRect(0, 0, VW, VH);
  panel(VW / 2 - 460, 92, 920, 520, 30);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffb703';
  ctx.font = '900 76px Georgia, serif';
  ctx.fillText('★ THE VALE SHINES ★', VW / 2, 176);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText('All five beacons burn bright along the Lantern Road', VW / 2, 240);
  const mins = Math.floor(state.elapsed / 60);
  const secs = Math.floor(state.elapsed % 60);
  const stats = [
    ['BEACONS LIT', '5 / 5'],
    ['STAR SHARDS', `${state.shards} / 12`],
    ['COINS', String(state.coins)],
    ['JOURNEY TIME', `${mins}:${String(secs).padStart(2, '0')}`],
  ];
  stats.forEach(([label, value], i) => {
    const x = VW / 2 - 330 + i * 220;
    ctx.fillStyle = '#9fb6c4';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(label, x, 330);
    ctx.fillStyle = '#ffd93d';
    ctx.font = '900 52px system-ui, sans-serif';
    ctx.fillText(value, x, 386);
  });
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Windmill Hill · Crystal Spire · Sunspire Castle · Lighthouse Point · Dune Market', VW / 2, 470);
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.roundRect(VW / 2 - 250, 516, 500, 58, 29); ctx.fill();
  ctx.fillStyle = '#4a2c00';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('ENTER — KEEP EXPLORING THE VALE', VW / 2, 546);
}

function render() {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawWorld();
  ctx.restore();
  if (state.mode === 'title') {
    drawTitle();
  } else if (state.mode === 'map') {
    drawMapScreen();
  } else if (state.mode === 'pause') {
    drawHud();
    drawPause();
  } else if (state.mode === 'win') {
    drawHud();
    drawWin();
  } else {
    drawHud();
  }
}

// ---------- screenshot staging: real renders of the game's own code ----------
function stageShot(name) {
  state.t = 12.4;
  if (name === 'cover') {
    // Panorama: hero + sail-wagon centre-frame, landmarks all around,
    // gold route running to the castle, quest HUD + minimap on top.
    state.mode = 'play';
    state.quest = 2;
    state.lit = new Set(['windmill', 'spire']);
    state.coins = 180; state.shards = 5; state.hearts = 5;
    player.x = 2050; player.y = 1080; player.dir = 1; player.walk = 1.2;
    wagon.x = 2250; wagon.y = 1145; wagon.angle = -0.42; wagon.occupied = false;
    camera.x = 2200; camera.y = 1000; camera.zoom = 0.52;
  } else if (name === 'map') {
    state.mode = 'map';
    state.quest = 1;
    state.lit = new Set(['windmill']);
    state.coins = 95; state.shards = 3;
    player.x = 1180; player.y = 1120;
    wagon.x = 1260; wagon.y = 1180; wagon.angle = -0.7;
    camera.x = player.x; camera.y = player.y; camera.zoom = 0.9;
  } else if (name === 'quest') {
    state.mode = 'play';
    state.quest = 0;
    state.coins = 40; state.shards = 1; state.hearts = 4;
    player.x = 655; player.y = 1845; player.dir = 1; player.walk = 0.8; player.swing = 0;
    wagon.x = 955; wagon.y = 1765; wagon.angle = 0.25;
    camera.x = 760; camera.y = 1785; camera.zoom = 0.95;
    state.dialogue = NPCS[0];
    const s = slimes[9]; s.x = 905; s.y = 1715;
  } else if (name === 'vehicle') {
    state.mode = 'play';
    state.quest = 3;
    state.lit = new Set(['windmill', 'spire', 'castle']);
    state.coins = 265; state.shards = 8; state.hearts = 5;
    state.sunset = 1;
    wagon.x = 2960; wagon.y = 1790; wagon.angle = -0.62; wagon.speed = 512; wagon.occupied = true;
    player.x = wagon.x; player.y = wagon.y; player.dir = 1;
    camera.x = 3040; camera.y = 1530; camera.zoom = 0.72;
  } else if (name === 'title') {
    state.mode = 'title';
    player.x = 2140; player.y = 1160;
    wagon.x = 2335; wagon.y = 1235; wagon.angle = -0.42;
    camera.x = 2260; camera.y = 1040; camera.zoom = 0.5;
  }
}

if (SHOT) stageShot(SHOT);
else {
  camera.x = 2260; camera.y = 1040; camera.zoom = 0.5;
  player.x = 2140; player.y = 1160;
  wagon.x = 2335; wagon.y = 1235; wagon.angle = -0.42;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT) {
    if (state.mode === 'title') {
      state.t += dt;
      camera.x = 2260 + Math.sin(state.t * 0.07) * 420;
      camera.y = 1040 + Math.cos(state.t * 0.05) * 190;
      camera.zoom = 0.5;
    } else {
      update(dt);
    }
  } else {
    state.t += dt * 0.25; // gentle life in staged shots, positions stay put
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; }
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
