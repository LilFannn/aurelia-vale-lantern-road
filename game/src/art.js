// Canvas 2D art for Aurelia Vale: every sprite is drawn with code, no assets.
// Characters are big and readable at thumbnail scale on purpose.

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(20,40,25,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawTree(ctx, x, y, s, v, snow = false, pine = false) {
  shadow(ctx, x, y + 4 * s, 30 * s, 9 * s);
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(x - 5 * s, y - 34 * s, 10 * s, 38 * s);
  if (pine) {
    const greens = snow ? ['#2f6b4f', '#357a59', '#3d8a64'] : ['#1f5c38', '#276b43', '#2f7d4e'];
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, top = y - (118 - i * 30) * s;
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.moveTo(x - w / 2, top + 52 * s); ctx.lineTo(x, top); ctx.lineTo(x + w / 2, top + 52 * s);
      ctx.closePath(); ctx.fill();
      if (snow) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.moveTo(x - w * 0.22, top + 24 * s); ctx.lineTo(x, top); ctx.lineTo(x + w * 0.22, top + 24 * s);
        ctx.closePath(); ctx.fill();
      }
    }
    return;
  }
  const hues = ['#2e7d32', '#388e3c', '#43a047', '#558b2f'];
  const base = hues[Math.floor(v * hues.length) % hues.length];
  ctx.fillStyle = base;
  for (const [dx, dy, r] of [[0, -78, 42], [-32, -56, 30], [32, -56, 30], [0, -48, 34]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.arc(x - 14 * s, y - 92 * s, 20 * s, 0, Math.PI * 2); ctx.fill();
  if (v > 0.55) {
    ctx.fillStyle = '#e4572e';
    for (let i = 0; i < 5; i++) {
      const a = v * 9 + i * 1.7;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 30 * s, y + (-66 + Math.sin(a) * 22) * s, 4.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawRock(ctx, x, y, s, v) {
  shadow(ctx, x, y + 3 * s, 26 * s, 8 * s);
  ctx.fillStyle = v > 0.5 ? '#8d99ae' : '#7c8a9e';
  ctx.beginPath();
  ctx.moveTo(x - 28 * s, y); ctx.lineTo(x - 16 * s, y - 26 * s); ctx.lineTo(x + 6 * s, y - 36 * s);
  ctx.lineTo(x + 28 * s, y - 14 * s); ctx.lineTo(x + 24 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(x - 16 * s, y - 26 * s); ctx.lineTo(x + 6 * s, y - 36 * s); ctx.lineTo(x + 8 * s, y - 12 * s);
  ctx.lineTo(x - 8 * s, y - 10 * s); ctx.closePath(); ctx.fill();
}

export function drawMountain(ctx, x, y, s) {
  shadow(ctx, x, y + 6 * s, 95 * s, 16 * s);
  ctx.fillStyle = '#6d7f95';
  ctx.beginPath();
  ctx.moveTo(x - 105 * s, y); ctx.lineTo(x, y - 185 * s); ctx.lineTo(x + 105 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a6c82';
  ctx.beginPath();
  ctx.moveTo(x, y - 185 * s); ctx.lineTo(x + 105 * s, y); ctx.lineTo(x + 18 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x - 34 * s, y - 128 * s); ctx.lineTo(x, y - 185 * s); ctx.lineTo(x + 34 * s, y - 128 * s);
  ctx.lineTo(x + 14 * s, y - 140 * s); ctx.lineTo(x, y - 124 * s); ctx.lineTo(x - 16 * s, y - 142 * s);
  ctx.closePath(); ctx.fill();
}

export function drawCactus(ctx, x, y, s) {
  shadow(ctx, x, y + 3 * s, 20 * s, 7 * s);
  ctx.fillStyle = '#2e8b57';
  ctx.beginPath(); ctx.roundRect(x - 9 * s, y - 62 * s, 18 * s, 64 * s, 9 * s); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - 28 * s, y - 46 * s, 12 * s, 30 * s, 6 * s); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x + 16 * s, y - 54 * s, 12 * s, 34 * s, 6 * s); ctx.fill();
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath(); ctx.arc(x, y - 66 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
}

export function drawFlowers(ctx, x, y, s, v) {
  const cols = ['#ff6b9d', '#ffd93d', '#ffffff', '#c77dff'];
  for (let i = 0; i < 7; i++) {
    const a = v * 20 + i * 2.4, r = (6 + (i % 3) * 9) * s;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55, 4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawGrass(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(30,90,40,0.55)';
  ctx.lineWidth = 2.4 * s;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 6 * s, y);
    ctx.quadraticCurveTo(x + i * 8 * s, y - 12 * s, x + i * 11 * s, y - 20 * s);
    ctx.stroke();
  }
}

export function drawHouse(ctx, x, y, s, roof) {
  shadow(ctx, x, y + 6 * s, 58 * s, 13 * s);
  ctx.fillStyle = '#f3e5cf';
  ctx.fillRect(x - 46 * s, y - 58 * s, 92 * s, 60 * s);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 58 * s, y - 56 * s); ctx.lineTo(x, y - 104 * s); ctx.lineTo(x + 58 * s, y - 56 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.moveTo(x, y - 104 * s); ctx.lineTo(x + 58 * s, y - 56 * s); ctx.lineTo(x, y - 56 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x - 11 * s, y - 40 * s, 22 * s, 42 * s);
  ctx.fillStyle = '#ffe08a';
  ctx.fillRect(x - 36 * s, y - 44 * s, 16 * s, 16 * s);
  ctx.fillRect(x + 20 * s, y - 44 * s, 16 * s, 16 * s);
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 2 * s;
  ctx.strokeRect(x - 36 * s, y - 44 * s, 16 * s, 16 * s);
  ctx.strokeRect(x + 20 * s, y - 44 * s, 16 * s, 16 * s);
}

function beaconFlame(ctx, x, y, lit, t, s = 1) {
  ctx.fillStyle = '#4a3728';
  ctx.fillRect(x - 5 * s, y - 6 * s, 10 * s, 26 * s);
  ctx.fillStyle = lit ? '#ffb703' : '#5a5a5a';
  ctx.beginPath(); ctx.arc(x, y - 16 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
  if (lit) {
    const flick = 1 + Math.sin(t * 9 + x) * 0.14;
    const g = ctx.createRadialGradient(x, y - 16 * s, 2, x, y - 16 * s, 74 * s * flick);
    g.addColorStop(0, 'rgba(255,190,60,0.55)');
    g.addColorStop(1, 'rgba(255,190,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 16 * s, 74 * s * flick, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(x, y - 18 * s, 6.5 * s, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawLandmark(ctx, lm, lit, t) {
  const { x, y, kind } = lm;
  if (kind === 'windmill') {
    shadow(ctx, x, y + 8, 62, 15);
    ctx.fillStyle = '#e8dcc3';
    ctx.beginPath();
    ctx.moveTo(x - 44, y); ctx.lineTo(x - 26, y - 150); ctx.lineTo(x + 26, y - 150); ctx.lineTo(x + 44, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b5522f';
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 148); ctx.lineTo(x, y - 196); ctx.lineTo(x + 36, y - 148);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a21'; ctx.fillRect(x - 12, y - 46, 24, 46);
    ctx.fillStyle = '#ffe08a'; ctx.fillRect(x - 9, y - 112, 18, 20);
    ctx.save();
    ctx.translate(x, y - 168);
    ctx.rotate(t * 0.55);
    ctx.fillStyle = '#fdf6e3';
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate((i * Math.PI) / 2);
      ctx.beginPath(); ctx.rect(6, -13, 86, 26); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#8a6d3b';
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    beaconFlame(ctx, x + 66, y - 6, lit, t, 1.15);
  } else if (kind === 'spire') {
    shadow(ctx, x, y + 8, 70, 16);
    const shards = [[0, -250, 46], [-58, -160, 32], [58, -175, 36], [-30, -110, 24], [34, -96, 22]];
    for (const [dx, top, w] of shards) {
      ctx.fillStyle = '#9be7f5';
      ctx.beginPath();
      ctx.moveTo(x + dx - w / 2, y); ctx.lineTo(x + dx, y + top); ctx.lineTo(x + dx + w / 2, y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.moveTo(x + dx - w / 2, y); ctx.lineTo(x + dx, y + top); ctx.lineTo(x + dx, y);
      ctx.closePath(); ctx.fill();
    }
    beaconFlame(ctx, x, y - 262, lit, t, 1.3);
  } else if (kind === 'castle') {
    shadow(ctx, x, y + 10, 130, 20);
    ctx.fillStyle = '#cbb9a0';
    ctx.fillRect(x - 105, y - 120, 210, 122);
    for (const dx of [-105, 63]) {
      ctx.fillStyle = '#bfae94';
      ctx.fillRect(x + dx, y - 196, 42, 198);
      ctx.fillStyle = '#c94f6d';
      ctx.beginPath();
      ctx.moveTo(x + dx - 8, y - 194); ctx.lineTo(x + dx + 21, y - 252); ctx.lineTo(x + dx + 50, y - 194);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.fillRect(x + dx + 13, y - 168, 16, 22);
    }
    ctx.fillStyle = '#d8c8ac';
    ctx.fillRect(x - 34, y - 176, 68, 178);
    ctx.fillStyle = '#a4133c';
    ctx.beginPath();
    ctx.moveTo(x - 44, y - 174); ctx.lineTo(x, y - 242); ctx.lineTo(x + 44, y - 174);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath(); ctx.roundRect(x - 24, y - 76, 48, 78, 22); ctx.fill();
    ctx.fillStyle = '#ffe08a';
    for (const dx of [-78, -52, 52, 78]) ctx.fillRect(x + dx, y - 96, 15, 20);
    ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y - 242); ctx.lineTo(x, y - 282); ctx.stroke();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(x, y - 282); ctx.lineTo(x + 44, y - 270 + Math.sin(t * 6) * 3); ctx.lineTo(x, y - 256);
    ctx.closePath(); ctx.fill();
    beaconFlame(ctx, x + 128, y - 4, lit, t, 1.15);
  } else if (kind === 'lighthouse') {
    shadow(ctx, x, y + 10, 58, 15);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f1faee' : '#e63946';
      const wBot = 84 - i * 9, wTop = 84 - (i + 1) * 9;
      ctx.beginPath();
      ctx.moveTo(x - wBot / 2, y - i * 52); ctx.lineTo(x - wTop / 2, y - (i + 1) * 52);
      ctx.lineTo(x + wTop / 2, y - (i + 1) * 52); ctx.lineTo(x + wBot / 2, y - i * 52);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(x - 30, y - 292, 60, 34);
    ctx.beginPath();
    ctx.moveTo(x - 38, y - 290); ctx.lineTo(x, y - 330); ctx.lineTo(x + 38, y - 290);
    ctx.closePath(); ctx.fill();
    if (lit) {
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = '#ffe66d';
      const a = Math.sin(t * 0.7) * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y - 276);
      ctx.lineTo(x + Math.cos(a) * 430, y - 276 + Math.sin(a) * 430 - 66);
      ctx.lineTo(x + Math.cos(a) * 430, y - 276 + Math.sin(a) * 430 + 66);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    beaconFlame(ctx, x, y - 268, lit, t, 1.25);
  } else if (kind === 'observatory') {
    shadow(ctx, x, y + 8, 74, 16);
    ctx.fillStyle = '#a493c4';
    ctx.fillRect(x - 56, y - 96, 112, 98);
    ctx.fillStyle = '#5e548e';
    ctx.beginPath(); ctx.arc(x, y - 96, 58, Math.PI, 0); ctx.fill();
    ctx.save();
    ctx.translate(x + 6, y - 128); ctx.rotate(-0.65);
    ctx.fillStyle = '#e0c97f';
    ctx.fillRect(0, -11, 118, 22);
    ctx.fillStyle = '#8a6d3b'; ctx.fillRect(104, -14, 18, 28);
    ctx.restore();
    ctx.fillStyle = '#ffe08a';
    ctx.fillRect(x - 34, y - 66, 18, 22); ctx.fillRect(x + 18, y - 66, 18, 22);
    ctx.fillStyle = '#4a3728'; ctx.fillRect(x - 12, y - 42, 24, 44);
  } else if (kind === 'oasis') {
    for (const [dx, dy, s] of [[-120, -10, 1.15], [120, -16, 1.3], [-70, 66, 0.95], [86, 60, 1.0]]) {
      drawPalm(ctx, x + dx, y + dy, s);
    }
    // Market stalls with striped awnings.
    for (const [dx, c1] of [[-88, '#e63946'], [0, '#2a9d8f'], [88, '#f4a261']]) {
      ctx.fillStyle = '#8a5a33';
      ctx.fillRect(x + dx - 38, y - 34, 76, 36);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#fff7e6' : c1;
        ctx.beginPath();
        ctx.moveTo(x + dx - 46 + i * 18.4, y - 34);
        ctx.lineTo(x + dx - 34 + i * 18.4, y - 66);
        ctx.lineTo(x + dx - 16 + i * 18.4, y - 66);
        ctx.lineTo(x + dx - 28 + i * 18.4, y - 34);
        ctx.closePath(); ctx.fill();
      }
    }
    beaconFlame(ctx, x, y - 92, lit, t, 1.2);
  } else if (kind === 'harbor') {
    // Pier + two sail boats on the water edge.
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x + 60, y - 14, 260, 26);
    for (let i = 0; i < 7; i++) ctx.fillRect(x + 76 + i * 38, y + 10, 9, 30);
    drawBoat(ctx, x + 210, y - 84, 1.15, t);
    drawBoat(ctx, x + 300, y + 74, 0.95, t + 2);
    beaconFlame(ctx, x + 318, y - 24, lit, t, 1.05);
  } else if (kind === 'camp') {
    for (const [dx, dy, c] of [[-84, 0, '#5d7a4a'], [0, -26, '#7a5c3d'], [84, 4, '#4a6b7a']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(x + dx - 52, y + dy); ctx.lineTo(x + dx, y + dy - 78); ctx.lineTo(x + dx + 52, y + dy);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2e2118';
      ctx.beginPath();
      ctx.moveTo(x + dx - 15, y + dy); ctx.lineTo(x + dx, y + dy - 40); ctx.lineTo(x + dx + 15, y + dy);
      ctx.closePath(); ctx.fill();
    }
    beaconFlame(ctx, x, y + 58, true, t, 0.95);
  } else if (kind === 'village') {
    // Central fountain + banner poles mark the starting town.
    ctx.fillStyle = '#b8c4ce';
    ctx.beginPath(); ctx.ellipse(x, y + 30, 62, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#57b8d6';
    ctx.beginPath(); ctx.ellipse(x, y + 27, 50, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8d99ae'; ctx.fillRect(x - 6, y - 26, 12, 52);
    ctx.strokeStyle = 'rgba(190,235,255,0.9)'; ctx.lineWidth = 3.5;
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 28);
      ctx.quadraticCurveTo(x + sgn * 30, y - 52 - Math.sin(t * 5) * 3, x + sgn * 44, y + 22);
      ctx.stroke();
    }
    beaconFlame(ctx, x - 96, y + 6, true, t, 1.0);
    beaconFlame(ctx, x + 96, y + 6, true, t, 1.0);
  }
}

export function drawPalm(ctx, x, y, s) {
  shadow(ctx, x, y + 4 * s, 30 * s, 9 * s);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14 * s, y - 58 * s, x + 30 * s, y - 104 * s);
  ctx.stroke();
  ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 7 * s;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.95 + i * 0.38;
    ctx.beginPath();
    ctx.moveTo(x + 30 * s, y - 104 * s);
    ctx.quadraticCurveTo(
      x + 30 * s + Math.cos(a) * 44 * s, y - 104 * s + Math.sin(a) * 34 * s - 16 * s,
      x + 30 * s + Math.cos(a) * 76 * s, y - 104 * s + Math.sin(a) * 52 * s + 18 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#a9713a';
  ctx.beginPath(); ctx.arc(x + 24 * s, y - 96 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 38 * s, y - 94 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
}

export function drawBoat(ctx, x, y, s, t) {
  const bob = Math.sin(t * 1.6 + x) * 4;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.fillStyle = '#8a4b2a';
  ctx.beginPath();
  ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.lineTo(38, 26); ctx.lineTo(-38, 26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -96); ctx.stroke();
  ctx.fillStyle = '#fff7e6';
  ctx.beginPath();
  ctx.moveTo(4, -94); ctx.lineTo(52, -8); ctx.lineTo(4, -8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(-4, -84); ctx.lineTo(-40, -8); ctx.lineTo(-4, -8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawHero(ctx, x, y, dir, walk, swing, t) {
  shadow(ctx, x, y + 6, 24, 8);
  const bob = Math.abs(Math.sin(walk)) * 4;
  const legSwing = Math.sin(walk) * 13;
  ctx.strokeStyle = '#3a4a6b'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, y - 26 - bob); ctx.lineTo(x - 8 + legSwing, y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 7, y - 26 - bob); ctx.lineTo(x + 9 - legSwing, y - 2); ctx.stroke();
  // Red travelling cloak + teal tunic: readable silhouette from far away.
  ctx.fillStyle = '#c1272d';
  ctx.beginPath();
  ctx.moveTo(x - dir * 6, y - 76 - bob);
  ctx.quadraticCurveTo(x - dir * 40, y - 44 - bob + Math.sin(t * 7) * 3, x - dir * 30, y - 8);
  ctx.lineTo(x - dir * 2, y - 16 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#128091';
  ctx.beginPath(); ctx.roundRect(x - 17, y - 74 - bob, 34, 52, 12); ctx.fill();
  ctx.fillStyle = '#f4c542';
  ctx.fillRect(x - 17, y - 40 - bob, 34, 8);
  // Lantern in the off hand.
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - dir * 16, y - 58 - bob); ctx.lineTo(x - dir * 30, y - 38 - bob); ctx.stroke();
  const g = ctx.createRadialGradient(x - dir * 32, y - 30 - bob, 2, x - dir * 32, y - 30 - bob, 46);
  g.addColorStop(0, 'rgba(255,205,80,0.65)'); g.addColorStop(1, 'rgba(255,205,80,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x - dir * 32, y - 30 - bob, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.roundRect(x - dir * 32 - 8, y - 40 - bob, 16, 20, 4); ctx.fill();
  // Sword arm; swing sweeps a bright arc.
  const armA = swing > 0 ? -2.2 + (1 - swing) * 3.1 : 0.5;
  const hx = x + dir * 18, hy = y - 60 - bob;
  const tx = hx + Math.cos(dir > 0 ? armA : Math.PI - armA) * 46;
  const ty = hy + Math.sin(armA) * 46;
  if (swing > 0) {
    ctx.strokeStyle = 'rgba(200,240,255,0.75)'; ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(x, y - 52 - bob, 62, dir > 0 ? -2.0 : Math.PI - 1.1, dir > 0 ? 1.1 : Math.PI + 2.0, dir < 0);
    ctx.stroke();
  }
  ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(hx - dir * 5, hy + 4); ctx.lineTo(hx + dir * 4, hy - 3); ctx.stroke();
  // Head, hair, determined face.
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(x, y - 92 - bob, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath(); ctx.arc(x, y - 100 - bob, 19, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(x - 19, y - 102 - bob, 8, 26);
  ctx.fillStyle = '#22303c';
  ctx.beginPath(); ctx.arc(x + dir * 7, y - 90 - bob, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + dir * 15, y - 90 - bob, 2.8, 0, Math.PI * 2); ctx.fill();
}

export function drawNpc(ctx, npc, t) {
  const { x, y } = npc;
  shadow(ctx, x, y + 5, 21, 7);
  const bob = Math.sin(t * 2.4 + x) * 2;
  ctx.fillStyle = npc.color;
  ctx.beginPath();
  ctx.moveTo(x - 19, y); ctx.lineTo(x - 13, y - 62 - bob); ctx.lineTo(x + 13, y - 62 - bob); ctx.lineTo(x + 19, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(x, y - 78 - bob, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f2a26';
  ctx.beginPath(); ctx.arc(x, y - 86 - bob, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath(); ctx.arc(x - 5, y - 76 - bob, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, y - 76 - bob, 2.4, 0, Math.PI * 2); ctx.fill();
  // Speech bubble with "!" so townsfolk read as quest givers at a glance.
  const by = y - 128 - bob + Math.sin(t * 3 + x) * 3;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.roundRect(x - 15, by - 17, 30, 30, 9); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 5, by + 12); ctx.lineTo(x + 7, by + 12); ctx.lineTo(x, by + 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', x, by - 1);
}

export function drawSlime(ctx, s, t) {
  const squash = 1 + Math.sin(t * 7 + s.phase) * 0.13;
  shadow(ctx, s.x, s.y + 5, 26 * squash, 8);
  ctx.fillStyle = s.flash > 0 ? '#ffffff' : '#5bc85b';
  ctx.beginPath();
  ctx.ellipse(s.x, s.y - 20 / squash, 30 * squash, 26 / squash, 0, Math.PI, 0);
  ctx.lineTo(s.x + 30 * squash, s.y);
  ctx.quadraticCurveTo(s.x, s.y + 7, s.x - 30 * squash, s.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.ellipse(s.x - 11, s.y - 34 / squash, 9, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#173d1d';
  ctx.beginPath(); ctx.arc(s.x - 10, s.y - 22 / squash, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(s.x + 10, s.y - 22 / squash, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#173d1d'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(s.x, s.y - 13 / squash, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  if (s.hp < s.maxHp) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(s.x - 24, s.y - 62, 48, 8);
    ctx.fillStyle = '#ff5964'; ctx.fillRect(s.x - 22, s.y - 60, 44 * (s.hp / s.maxHp), 4);
  }
}

export function drawWagon(ctx, wagon, t, occupied) {
  const { x, y, angle, speed } = wagon;
  ctx.save();
  ctx.translate(x, y);
  shadow(ctx, 0, 16, 74, 17);
  ctx.rotate(angle);
  // Wheels with spokes, spinning with speed.
  for (const [wx, wy] of [[-44, -34], [44, -34], [-44, 34], [44, 34]]) {
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath(); ctx.arc(wx, wy, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c89b62'; ctx.lineWidth = 3.4;
    for (let i = 0; i < 3; i++) {
      const a = wagon.wheel + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(a) * 13, wy - Math.sin(a) * 13);
      ctx.lineTo(wx + Math.cos(a) * 13, wy + Math.sin(a) * 13);
      ctx.stroke();
    }
    ctx.fillStyle = '#f4c542';
    ctx.beginPath(); ctx.arc(wx, wy, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  // Wooden hull with painted trim.
  ctx.fillStyle = '#a9713a';
  ctx.beginPath(); ctx.roundRect(-68, -36, 136, 72, 18); ctx.fill();
  ctx.fillStyle = '#c98a4b';
  ctx.beginPath(); ctx.roundRect(-60, -29, 120, 58, 14); ctx.fill();
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3;
  for (const yy of [-16, 0, 16]) {
    ctx.beginPath(); ctx.moveTo(-58, yy); ctx.lineTo(58, yy); ctx.stroke();
  }
  ctx.fillStyle = '#128091';
  ctx.beginPath(); ctx.roundRect(38, -36, 30, 72, 12); ctx.fill();
  // Lanterns on the corners.
  for (const [lx, ly] of [[-62, -32], [-62, 32], [62, -32], [62, 32]]) {
    const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 30);
    g.addColorStop(0, 'rgba(255,205,80,0.7)'); g.addColorStop(1, 'rgba(255,205,80,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lx, ly, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Mast + big striped sail: the "vehicle" reads instantly.
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-4, -128); ctx.stroke();
  const billow = 16 + Math.min(26, Math.abs(speed) * 0.09) + Math.sin(t * 5) * 4;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#fff7e6' : '#e4572e';
    const y0 = -124 + i * 27, y1 = y0 + 27;
    ctx.beginPath();
    ctx.moveTo(-4, y0);
    ctx.quadraticCurveTo(-58 - billow, (y0 + y1) / 2, -50, y1);
    ctx.lineTo(-4, y1);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.moveTo(-4, -128); ctx.lineTo(34, -118 + Math.sin(t * 8) * 3); ctx.lineTo(-4, -106);
  ctx.closePath(); ctx.fill();
  if (occupied) {
    // Driver head + cloak above the hull.
    ctx.fillStyle = '#c1272d';
    ctx.beginPath(); ctx.roundRect(16, -30, 30, 42, 11); ctx.fill();
    ctx.fillStyle = '#f2c29b';
    ctx.beginPath(); ctx.arc(31, -44, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a2c14';
    ctx.beginPath(); ctx.arc(31, -51, 16, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  }
  ctx.restore();
}

export function drawShard(ctx, x, y, t) {
  const bob = Math.sin(t * 3.2 + x * 0.05) * 6;
  const g = ctx.createRadialGradient(x, y - 26 + bob, 2, x, y - 26 + bob, 42);
  g.addColorStop(0, 'rgba(140,230,255,0.75)'); g.addColorStop(1, 'rgba(140,230,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y - 26 + bob, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fd8e8';
  ctx.beginPath();
  ctx.moveTo(x, y - 52 + bob); ctx.lineTo(x + 13, y - 26 + bob);
  ctx.lineTo(x, y - 2 + bob); ctx.lineTo(x - 13, y - 26 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.moveTo(x, y - 52 + bob); ctx.lineTo(x + 13, y - 26 + bob); ctx.lineTo(x, y - 26 + bob);
  ctx.closePath(); ctx.fill();
}
