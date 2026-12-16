// Procedural painting kit for the night market: every scene is drawn with
// Canvas 2D shapes and gradients at runtime. No images, no fonts to load.
// Scene space is always 600 x 450. A seeded RNG keeps both twins identical
// except for the differences a level plants on purpose.

export const W = 600;
export const H = 450;

// Deterministic RNG (mulberry32) so stars and sparkles never flicker or drift
// between the two panels.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sky(ctx, top = '#170c3d', mid = '#3a1a63', horizon = '#8a3464') {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(0.82, horizon);
  g.addColorStop(1, '#5c2447');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Warm market glow hugging the horizon.
  const glow = ctx.createRadialGradient(300, 400, 40, 300, 400, 420);
  glow.addColorStop(0, 'rgba(255,166,66,0.34)');
  glow.addColorStop(1, 'rgba(255,166,66,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

export function stars(ctx, seed, count = 90, maxY = 250) {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * maxY;
    const r = 0.6 + rand() * 1.5;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.fillStyle = rand() > 0.82 ? '#ffd9a0' : '#e8ecff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A bright four-point sparkle star.
export function sparkle(ctx, x, y, r, color = '#fff3c4') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.24;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function moon(ctx, x, y, r, crescent = true) {
  ctx.save();
  ctx.shadowColor = '#ffe9a8';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffedb8';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  if (crescent) {
    ctx.fillStyle = '#2a1454';
    ctx.beginPath();
    ctx.arc(x + r * 0.45, y - r * 0.22, r * 0.86, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(214,178,110,0.55)';
    for (const [dx, dy, cr] of [[-0.3, 0.15, 0.2], [0.25, -0.3, 0.15], [0.1, 0.4, 0.12]]) {
      ctx.beginPath();
      ctx.arc(x + dx * r, y + dy * r, cr * r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Distant rooftops / palm silhouettes along a baseline.
export function skyline(ctx, baseY, seed, color = '#1c0e3e') {
  const rand = rng(seed);
  ctx.fillStyle = color;
  let x = -10;
  while (x < W + 10) {
    const w = 42 + rand() * 58;
    const h = 26 + rand() * 62;
    ctx.fillRect(x, baseY - h, w, h);
    // Pitched roof.
    ctx.beginPath();
    ctx.moveTo(x - 4, baseY - h);
    ctx.lineTo(x + w / 2, baseY - h - 14 - rand() * 12);
    ctx.lineTo(x + w + 4, baseY - h);
    ctx.closePath();
    ctx.fill();
    // A few lit windows.
    ctx.fillStyle = 'rgba(255,196,96,0.85)';
    const wins = Math.floor(rand() * 4);
    for (let i = 0; i < wins; i++) {
      ctx.fillRect(x + 6 + rand() * (w - 14), baseY - h + 8 + rand() * (h - 18), 4, 5);
    }
    ctx.fillStyle = color;
    x += w + 4 + rand() * 16;
  }
}

// One sagging string of glowing bulbs. Returns the bulb centres so a level
// can plant a difference on a known bulb. `tweaks` maps bulb index -> colour,
// or 'off' for a dead bulb.
export function stringLights(ctx, x0, y0, x1, y1, sag, count, seed, tweaks = {}) {
  const palette = ['#ffd76e', '#ff8fa3', '#7ee8d8', '#ffb340', '#c39bff'];
  const rand = rng(seed);
  const pts = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    pts.push({
      x: x0 + (x1 - x0) * t,
      y: y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag,
    });
  }
  ctx.strokeStyle = 'rgba(20,10,40,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y - 7) : ctx.lineTo(p.x, p.y - 7)));
  ctx.stroke();
  pts.forEach((p, i) => {
    const tweak = tweaks[i];
    const rolled = palette[Math.floor(rand() * palette.length)]; // always roll: twins must stay in sync
    const color = tweak && tweak !== 'off' ? tweak : rolled;
    ctx.strokeStyle = 'rgba(20,10,40,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 7);
    ctx.lineTo(p.x, p.y - 2);
    ctx.stroke();
    if (tweak === 'off') {
      ctx.fillStyle = '#4a3a63';
      ctx.beginPath();
      ctx.arc(p.x, p.y + 3, 4.6, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y + 3, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(p.x - 1.6, p.y + 1.2, 1.7, 0, Math.PI * 2);
    ctx.fill();
  });
  return pts;
}

// Triangular bunting flags along a sagging line.
export function bunting(ctx, x0, y0, x1, y1, sag, count, seed) {
  const palette = ['#ff5d73', '#ffd76e', '#3fd0c9', '#ff9d2e', '#c39bff', '#7ee787'];
  const rand = rng(seed);
  ctx.strokeStyle = 'rgba(20,10,40,0.8)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
    const w = ((x1 - x0) / count) * 0.72;
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x, y + 19);
    ctx.closePath();
    ctx.fill();
  }
}

// A round paper lantern with ribs and a tassel.
export function lantern(ctx, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = 'rgba(20,10,40,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x, y - r - 14);
  ctx.lineTo(x, y - r);
  ctx.stroke();
  ctx.shadowColor = color;
  ctx.shadowBlur = 22;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.15, x, y, r);
  g.addColorStop(0, '#fff6d8');
  g.addColorStop(0.45, color);
  g.addColorStop(1, shade(color, -42));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.86, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(90,30,10,0.35)';
  ctx.lineWidth = 1.2;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 0.86 + 1.5, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a3b12';
  ctx.fillRect(x - r * 0.34, y - r - 4, r * 0.68, 5);
  ctx.fillRect(x - r * 0.34, y + r - 1, r * 0.68, 5);
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r + 4);
  ctx.lineTo(x, y + r + 15);
  ctx.stroke();
  ctx.restore();
}

// Darken/lighten a #rrggbb colour by an amount.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt);
  const g = clamp(((n >> 8) & 0xff) + amt);
  const b = clamp((n & 0xff) + amt);
  return `rgb(${r},${g},${b})`;
}

// Striped scalloped awning over a stall.
export function awning(ctx, x, y, w, h, colorA, colorB) {
  const stripes = 8;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y + h);
    ctx.lineTo(x + i * sw + sw * 0.18, y);
    ctx.lineTo(x + (i + 1) * sw - sw * 0.18, y);
    ctx.lineTo(x + (i + 1) * sw, y + h);
    ctx.arc(x + (i + 0.5) * sw, y + h, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x, y + h + sw / 2 - 3, w, 4);
}

// Wooden sign board with painted text.
export function signBoard(ctx, x, y, w, h, text, bg = '#7a4a21', fg = '#ffe9b8', fontPx = 19) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, x - w / 2 + 3, y - h / 2 + 4, w, h, 7);
  ctx.fill();
  const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, shade(bg, 26));
  g.addColorStop(1, shade(bg, -22));
  ctx.fillStyle = g;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.5)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 5);
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = `900 ${fontPx}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A market-goer silhouette: head, shoulders, optional hat / bun / cap.
export function person(ctx, x, y, scale, color, style = 'plain') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  // Shoulders and torso fading into the crowd.
  ctx.beginPath();
  ctx.moveTo(-17, 46);
  ctx.quadraticCurveTo(-16, 14, -7, 8);
  ctx.lineTo(7, 8);
  ctx.quadraticCurveTo(16, 14, 17, 46);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.beginPath();
  ctx.arc(0, -2, 9.5, 0, Math.PI * 2);
  ctx.fill();
  if (style === 'hat') {
    ctx.fillRect(-14, -11, 28, 3.4);
    ctx.beginPath();
    ctx.arc(0, -10, 8.5, Math.PI, 0);
    ctx.fill();
  } else if (style === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -13, 4.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'cap') {
    ctx.beginPath();
    ctx.arc(0, -4, 9.8, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(2, -6, 13, 3);
  } else if (style === 'scarf') {
    ctx.beginPath();
    ctx.arc(0, 0, 12, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(13, 16, 7, 20);
    ctx.lineTo(-7, 20);
    ctx.quadraticCurveTo(-13, 16, -12, 0);
    ctx.fill();
  }
  ctx.restore();
}

// Foreground crowd along the bottom edge, backs to the viewer.
export function crowd(ctx, seed, baseY = 452, tweaks = {}) {
  const rand = rng(seed);
  const styles = ['plain', 'bun', 'cap', 'scarf', 'plain', 'bun'];
  let i = 0;
  for (let x = 16; x < W; x += 44 + rand() * 26) {
    const s = 0.95 + rand() * 0.5;
    const style = tweaks[i] ?? styles[Math.floor(rand() * styles.length)];
    const tone = ['#14092e', '#1a0d38', '#100726'][Math.floor(rand() * 3)];
    person(ctx, x, baseY - 34 * s + rand() * 8, s, tone, style);
    i++;
  }
}

// A sitting cat silhouette with glowing eyes.
export function cat(ctx, x, y, s = 1, color = '#160a30') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  // Body haunch.
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Chest and head.
  ctx.beginPath();
  ctx.ellipse(9, -8, 9, 12, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(13, -21, 8.5, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  for (const dx of [-5.5, 4.5]) {
    ctx.beginPath();
    ctx.moveTo(13 + dx - 3.4, -26);
    ctx.lineTo(13 + dx, -35);
    ctx.lineTo(13 + dx + 3.8, -26.5);
    ctx.closePath();
    ctx.fill();
  }
  // Curled tail.
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, 6);
  ctx.quadraticCurveTo(-26, 2, -22, -12);
  ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#ffd76e';
  ctx.shadowColor = '#ffd76e';
  ctx.shadowBlur = 6;
  for (const dx of [-3.2, 3.4]) {
    ctx.beginPath();
    ctx.arc(13 + dx, -21.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A balloon on a string.
export function balloon(ctx, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,240,210,0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.quadraticCurveTo(x + 7, y + r + 26, x - 2, y + r + 52);
  ctx.stroke();
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, color);
  g.addColorStop(1, shade(color, -46));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.84, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = shade(color, -30);
  ctx.beginPath();
  ctx.moveTo(x - 4, y + r - 1);
  ctx.lineTo(x + 4, y + r - 1);
  ctx.lineTo(x, y + r + 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Paved market ground with warm light pools.
export function ground(ctx, y, color = '#2a1547') {
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, shade(color, 26));
  g.addColorStop(1, shade(color, -26));
  ctx.fillStyle = g;
  ctx.fillRect(0, y, W, H - y);
  const rand = rng(77);
  ctx.fillStyle = 'rgba(255,190,100,0.10)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(rand() * W, y + 14 + rand() * (H - y - 24), 34 + rand() * 46, 7 + rand() * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, y + ((H - y) / 4) * i);
    ctx.lineTo(W, y + ((H - y) / 4) * i);
    ctx.stroke();
  }
}

// Little plastic stool, the pasar malam throne.
export function stool(ctx, x, y, color) {
  ctx.fillStyle = shade(color, -18);
  ctx.fillRect(x - 11, y, 4.5, 15);
  ctx.fillRect(x + 6.5, y, 4.5, 15);
  ctx.fillStyle = color;
  roundRect(ctx, x - 14, y - 6, 28, 8, 3);
  ctx.fill();
}
