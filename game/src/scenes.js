// The three night-market scenes. Each painter draws the same picture on both
// panels; `alt` is the set of difference ids switched on for the right-hand
// twin, and each painter checks it at exactly the spots levels.js lists.
// `t` (seconds) drives gentle shared animation — steam, shimmer, glow — and
// is identical for both panels, so motion never fakes a difference.

import {
  W, H, rng, sky, stars, sparkle, moon, skyline, stringLights, bunting,
  lantern, awning, signBoard, roundRect, person, crowd, cat, balloon,
  ground, stool, shade,
} from './art.js';

// ---------------------------------------------------------------- shared bits

// A food cart (gerobak): glass case, warm interior, vendor, wheels, awning.
function foodCart(ctx, cx, opts) {
  const { awningA, awningB, sign, signW = 118, vendorStyle = 'cap' } = opts;
  const top = 286;          // counter height
  const base = 370;         // cart bottom
  // Interior glow + back wall.
  const glow = ctx.createLinearGradient(0, 222, 0, top);
  glow.addColorStop(0, '#8a4a1e');
  glow.addColorStop(1, '#c97a2e');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 74, 224, 148, top - 224);
  // Shelves with jars and bottles.
  const rand = rng(cx);
  for (const shelfY of [244, 264]) {
    ctx.fillStyle = 'rgba(70,34,8,0.85)';
    ctx.fillRect(cx - 70, shelfY + 12, 140, 3.4);
    for (let x = cx - 64; x < cx + 58; x += 15 + rand() * 8) {
      const jarH = 9 + rand() * 6;
      ctx.fillStyle = ['#ffd76e', '#ff8fa3', '#7ee8d8', '#ffb340', '#e8f4ff'][Math.floor(rand() * 5)];
      ctx.globalAlpha = 0.92;
      roundRect(ctx, x, shelfY + 12 - jarH, 8.5, jarH, 2.5);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  // Vendor behind the counter.
  person(ctx, cx - 40, 252, 0.86, '#3a1c10', vendorStyle);
  // Posts.
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(cx - 80, 196, 6, base - 196);
  ctx.fillRect(cx + 74, 196, 6, base - 196);
  // Awning.
  awning(ctx, cx - 90, 186, 180, 34, awningA, awningB);
  // Sign under the awning.
  signBoard(ctx, cx + 14, 240, signW, 31, sign, '#6e3d16', '#ffe9b8', sign.length > 8 ? 16.5 : 19);
  // Counter and body.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(cx - 80, top, 160, 9);
  const body = ctx.createLinearGradient(0, top, 0, base);
  body.addColorStop(0, '#a06a34');
  body.addColorStop(1, '#6e451e');
  ctx.fillStyle = body;
  ctx.fillRect(cx - 76, top + 9, 152, base - top - 9);
  ctx.strokeStyle = 'rgba(60,32,8,0.55)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 76 + i * 30.4, top + 12);
    ctx.lineTo(cx - 76 + i * 30.4, base - 4);
    ctx.stroke();
  }
  // Painted menu dots on the body.
  const rand2 = rng(cx * 3);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = ['#ffd76e', '#ff8fa3', '#7ee8d8'][i % 3];
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(cx - 58 + i * 19, top + 34 + rand2() * 8, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Wheels + kickstand.
  for (const dx of [-52, 52]) {
    ctx.fillStyle = '#241028';
    ctx.beginPath();
    ctx.arc(cx + dx, base + 9, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx + dx, base + 9, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(cx + dx, base + 9, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Curling steam wisps above hot food.
function steam(ctx, x, y, t, count = 3, scale = 1) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,244,220,0.5)';
  ctx.lineWidth = 3.4 * scale;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const sx = x + (i - (count - 1) / 2) * 15 * scale;
    const sway = Math.sin(t * 1.7 + i * 2.1) * 4;
    ctx.globalAlpha = 0.34 + 0.16 * Math.sin(t * 2.3 + i * 1.7);
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.bezierCurveTo(sx - 6 + sway, y - 13 * scale, sx + 7 + sway, y - 24 * scale, sx + sway, y - 38 * scale);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- level 1

export function paintSateRow(ctx, alt, t) {
  sky(ctx);
  stars(ctx, 11, 95, 240);
  moon(ctx, 528, 64, 25, true);
  if (!alt.has('star')) sparkle(ctx, 92, 54, 14);            // DIFF: bright star
  skyline(ctx, 322, 41);
  bunting(ctx, -6, 132, 606, 120, 30, 14, 5);
  stringLights(ctx, -10, 56, 610, 56, 42, 13, 3,
    { 6: alt.has('bulb') ? '#3fd0c9' : '#ff5d73' });        // DIFF: bulb colour
  stringLights(ctx, -10, 152, 610, 144, 24, 11, 9);
  ground(ctx, 356);

  // Left cart: iced tea.
  foodCart(ctx, 108, { awningA: '#ff5d73', awningB: '#fff1d6', sign: 'ES TEH', vendorStyle: 'bun' });
  // Big tea jar + stacked cups on its counter.
  ctx.fillStyle = 'rgba(255,176,66,0.9)';
  roundRect(ctx, 128, 246, 30, 40, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  roundRect(ctx, 132, 250, 8, 32, 4); ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(126, 241, 34, 7);
  ctx.fillStyle = '#e8f4ff';
  for (let i = 0; i < 4; i++) ctx.fillRect(166, 272 - i * 6, 15, 5);

  // Centre cart: satay. Sign price is a difference.
  foodCart(ctx, 300, {
    awningA: '#ff9d2e', awningB: '#fff1d6',
    sign: alt.has('price') ? 'SATE 15K' : 'SATE 10K',   // DIFF: price board
    vendorStyle: 'cap',
  });
  // Charcoal grill with skewers (one goes missing in the twin).
  ctx.fillStyle = '#2b2b33';
  roundRect(ctx, 326, 268, 62, 18, 4); ctx.fill();
  ctx.fillStyle = '#ff7a2e';
  ctx.shadowColor = '#ff7a2e'; ctx.shadowBlur = 12;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(334 + i * 8.4, 272, 3.1, 0, Math.PI * 2); ctx.fill(); }
  ctx.shadowBlur = 0;
  for (let i = 0; i < 6; i++) {
    if (alt.has('skewer') && i === 4) continue;              // DIFF: missing skewer
    const x = 334 + i * 9.6;
    ctx.strokeStyle = '#e8c98a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 268); ctx.lineTo(x - 2, 250); ctx.stroke();
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = ['#b35c24', '#8a4218', '#c97a2e'][j];
      roundRect(ctx, x - 5.4 + j * 0.7, 252 + j * 6, 9.5, 5.8, 2.6); ctx.fill();
    }
  }
  steam(ctx, 352, 240, t, 3, 0.8);
  // Peanut-sauce pot.
  ctx.fillStyle = '#5a3418';
  ctx.beginPath(); ctx.ellipse(252, 280, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d98a3a';
  ctx.beginPath(); ctx.ellipse(252, 277, 14.5, 6, 0, 0, Math.PI * 2); ctx.fill();

  // Right cart: meatballs. Awning stripes change in the twin.
  foodCart(ctx, 492, {
    awningA: alt.has('awning') ? '#ff7ab8' : '#2fb8ac',     // DIFF: awning colour
    awningB: '#fff1d6', sign: 'BAKSO', vendorStyle: 'scarf',
  });
  // Steaming stock pot + bowls.
  ctx.fillStyle = '#9aa7b8';
  roundRect(ctx, 520, 252, 40, 34, 5); ctx.fill();
  ctx.fillStyle = '#7e8ca0';
  ctx.fillRect(520, 266, 40, 5);
  ctx.strokeStyle = '#7e8ca0';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(518, 262, 6, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(562, 262, 6, Math.PI * 1.5, Math.PI * 0.5); ctx.stroke();
  ctx.fillStyle = '#c7d2e0';
  ctx.beginPath(); ctx.ellipse(540, 252, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b06a';
  ctx.beginPath(); ctx.ellipse(540, 252, 15, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  steam(ctx, 540, 244, t, 3, 0.85);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#e8f4ff';
    ctx.beginPath(); ctx.arc(452, 278 - i * 7, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
  }

  // Hanging lanterns between the carts.
  lantern(ctx, 36, 240, 16, '#ff9d2e');
  lantern(ctx, 204, 234, 14.5, '#ff5d73');
  lantern(ctx, 396, 234, 14.5, alt.has('lantern') ? '#9b6bff' : '#ffb340'); // DIFF: lantern colour
  lantern(ctx, 564, 240, 16, '#3fd0c9');

  // Balloon tied to the right cart's pole.
  if (!alt.has('balloon')) balloon(ctx, 560, 148, 21, '#ff4757');  // DIFF: balloon gone

  // Gas canister + crates + stools.
  ctx.fillStyle = '#2e9e5b';
  roundRect(ctx, 206, 336, 21, 34, 7); ctx.fill();
  ctx.fillStyle = '#1f7040';
  ctx.fillRect(212, 329, 9, 8);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(24, 344, 34, 26);
  ctx.strokeStyle = 'rgba(40,20,4,0.6)'; ctx.lineWidth = 2;
  ctx.strokeRect(24, 344, 34, 26);
  ctx.beginPath(); ctx.moveTo(24, 357); ctx.lineTo(58, 357); ctx.stroke();
  stool(ctx, 96, 392, '#ff5d73');
  stool(ctx, 150, 398, '#3fd0c9');
  stool(ctx, 300, 394, '#ffd76e');
  stool(ctx, 486, 392, '#7ee787');

  // Shoppers mid-ground.
  person(ctx, 62, 330, 1.12, '#241040', 'bun');
  person(ctx, 402, 334, 1.18, '#1c0d38', 'cap');
  person(ctx, 540, 332, 1.1, '#241040', 'scarf');

  // The market cat, asleep on the bakso counter — original only.
  if (!alt.has('cat')) cat(ctx, 428, 268, 0.92);              // DIFF: cat gone

  crowd(ctx, 61);
  // Front-row regular: hat in the original, bare head in the twin.
  person(ctx, 438, 402, 1.34, '#372463', alt.has('hat') ? 'plain' : 'hat'); // DIFF: hat
}

// ---------------------------------------------------------------- level 2

function ferrisCabin(ctx, x, y, color, lit) {
  ctx.strokeStyle = 'rgba(20,10,40,0.9)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 4); ctx.stroke();
  const g = ctx.createLinearGradient(0, y - 4, 0, y + 24);
  g.addColorStop(0, shade(color, 30));
  g.addColorStop(1, shade(color, -34));
  ctx.fillStyle = g;
  roundRect(ctx, x - 18, y - 4, 36, 28, 7); ctx.fill();
  ctx.fillStyle = shade(color, -52);
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 3);
  ctx.quadraticCurveTo(x, y - 17, x + 20, y - 3);
  ctx.closePath(); ctx.fill();
  // Window.
  ctx.fillStyle = lit ? '#ffe9a8' : '#33204f';
  if (lit) { ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 10; }
  roundRect(ctx, x - 11, y + 3, 22, 13, 4); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(20,10,40,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x, y + 3); ctx.lineTo(x, y + 16); ctx.stroke();
}

export function paintFerris(ctx, alt, t) {
  sky(ctx, '#120a36', '#2e1660', '#7a2e63');
  stars(ctx, 22, 110, 260);
  moon(ctx, 64, 64, 26, !alt.has('moon'));                   // DIFF: crescent -> full
  skyline(ctx, 336, 52);
  ground(ctx, 390, '#241243');

  // --- the wheel
  const cx = 232, cy = 212, R = 148;
  // Support legs.
  ctx.strokeStyle = '#3a2266';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 86, 394); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 86, 394); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx - 58, 330); ctx.lineTo(cx + 58, 330); ctx.stroke();
  // Rim glow.
  ctx.save();
  ctx.shadowColor = '#ff8fa3';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#ff8fa3';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(cx, cy, R - 17, 0, Math.PI * 2); ctx.stroke();
  // Spokes + rim bulbs.
  const cabinColors = ['#ff5d8f', '#ffb340', '#3fd0c9', '#9b6bff', '#7ee787', '#ff7a45', '#4da3ff', '#ffd76e'];
  const bulbRand = rng(8);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    ctx.fillStyle = ['#ffd76e', '#ff8fa3', '#7ee8d8'][Math.floor(bulbRand() * 3)];
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 8 + 3 * Math.sin(t * 3 + i);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = 'rgba(255,215,110,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    ctx.stroke();
  }
  // Cabins (drawn after spokes so they hang in front).
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    let color = cabinColors[i];
    if (i === 0 && alt.has('cabin')) color = '#2fd4e8';      // DIFF: top cabin colour
    const lit = !(i === 2 && alt.has('cabinlight'));         // DIFF: dark cabin window
    ferrisCabin(ctx, x, y + 14, color, lit);
  }
  // Hub star.
  ctx.fillStyle = '#ffd76e';
  ctx.shadowColor = '#ffd76e'; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  sparkle(ctx, cx, cy, 11, '#fff3c4');

  stringLights(ctx, -10, 122, 610, 106, 34, 12, 6,
    alt.has('bulb2') ? { 2: 'off' } : {});                   // DIFF: dead bulb

  // --- ticket booth
  const bx = 470;
  ctx.fillStyle = '#4a2a7a';
  ctx.fillRect(bx - 62, 292, 124, 98);
  ctx.fillStyle = '#5f379c';
  ctx.fillRect(bx - 62, 292, 124, 10);
  awning(ctx, bx - 72, 244, 144, 34, '#ff5d73', '#fff1d6');
  ctx.fillStyle = '#2a1547';
  roundRect(ctx, bx - 34, 318, 68, 46, 6); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 12;
  roundRect(ctx, bx - 28, 324, 56, 34, 4); ctx.fill();
  ctx.shadowBlur = 0;
  person(ctx, bx, 336, 0.8, '#3a1c10', 'cap');
  signBoard(ctx, bx, 266, 122, 30, alt.has('ticket') ? 'TIKET 8K' : 'TIKET 5K', '#6e3d16', '#ffe9b8', 18); // DIFF: ticket price
  // Booth flag.
  ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx, 244); ctx.lineTo(bx, 196); ctx.stroke();
  ctx.fillStyle = alt.has('flag') ? '#4da3ff' : '#ff4757';   // DIFF: flag colour
  ctx.beginPath();
  ctx.moveTo(bx, 196);
  ctx.quadraticCurveTo(bx + 20, 200 + Math.sin(t * 4) * 2, bx + 36, 206);
  ctx.quadraticCurveTo(bx + 18, 212, bx, 216);
  ctx.closePath(); ctx.fill();
  // Queue rope.
  ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx - 78, 384);
  ctx.quadraticCurveTo(bx, 402, bx + 78, 384);
  ctx.stroke();
  for (const dx of [-78, 78]) {
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(bx + dx - 2.5, 368, 5, 26);
    ctx.beginPath(); ctx.arc(bx + dx, 366, 5, 0, Math.PI * 2); ctx.fill();
  }

  // --- balloon seller
  person(ctx, 556, 330, 1.16, '#1c0d38', 'hat');
  const bunch = [
    [522, 178, '#ff4757'], [552, 162, '#ffd76e'], [580, 182, '#3fd0c9'],
    [536, 206, '#9b6bff'], [568, 212, '#ff8fa3'],
  ];
  bunch.forEach(([x, y, c], i) => {
    if (alt.has('balloons') && i === 0) return;              // DIFF: one balloon fewer
    balloon(ctx, x, y, 19, c);
  });

  // --- cotton-candy seller (left)
  person(ctx, 40, 322, 1.05, '#241040', 'bun');
  ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(52, 330); ctx.lineTo(40, 282); ctx.stroke();
  const candyColor = alt.has('candy') ? '#4da3ff' : '#ff8fc7'; // DIFF: candy colour
  const rand = rng(15);
  for (let i = 0; i < 9; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * 15;
    ctx.fillStyle = i % 2 ? shade(candyColor, 26) : candyColor;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(38 + Math.cos(a) * d, 256 + Math.sin(a) * d * 0.9, 13 + rand() * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // --- duck-shoot stall (bottom left)
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(24, 386, 178, 40);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(18, 378, 190, 10);
  awning(ctx, 18, 314, 190, 26, '#3fd0c9', '#fff1d6');
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(26, 342, 6, 38);
  ctx.fillRect(194, 342, 6, 38);
  signBoard(ctx, 113, 400, 128, 23, 'TEMBAK BEBEK', '#6e3d16', '#ffe9b8', 13.5);
  for (let i = 0; i < 4; i++) {
    if (alt.has('ducks') && i === 2) continue;               // DIFF: missing duck
    const x = 52 + i * 40;
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath(); ctx.ellipse(x, 372, 13.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 10, 363, 6.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff8c2e';
    ctx.beginPath();
    ctx.moveTo(x + 15, 362); ctx.lineTo(x + 24, 364.6); ctx.lineTo(x + 15, 367);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241028';
    ctx.beginPath(); ctx.arc(x + 11.5, 361.5, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(214,150,40,0.8)';
    ctx.beginPath(); ctx.ellipse(x - 3, 371, 7.5, 5, -0.3, 0, Math.PI * 2); ctx.fill();
  }

  // Popcorn cart peeking by the wheel leg.
  ctx.fillStyle = '#fff1d6';
  roundRect(ctx, 352, 356, 44, 38, 5); ctx.fill();
  ctx.fillStyle = '#ff5d73';
  for (let i = 0; i < 3; i++) ctx.fillRect(358 + i * 14, 356, 7, 38);
  ctx.fillStyle = '#ffe9a8';
  const prand = rng(19);
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(358 + prand() * 32, 350 + prand() * 8, 5.4, 0, Math.PI * 2);
    ctx.fill();
  }

  crowd(ctx, 71);
}

// ---------------------------------------------------------------- level 3

function boat(ctx, cx, waterY, s, hull, sailColor, striped) {
  ctx.save();
  ctx.translate(cx, waterY);
  ctx.scale(s, s);
  // Mast + rigging.
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -104); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,210,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(-52, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(54, -4); ctx.stroke();
  // Sail.
  ctx.beginPath();
  ctx.moveTo(4, -100);
  ctx.quadraticCurveTo(40, -58, 46, -12);
  ctx.lineTo(4, -12);
  ctx.closePath();
  ctx.fillStyle = sailColor;
  ctx.fill();
  if (striped) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#ff7ab8';
    for (let i = 0; i < 4; i++) ctx.fillRect(0, -96 + i * 24, 52, 11);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(90,50,20,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, -100);
  ctx.quadraticCurveTo(40, -58, 46, -12);
  ctx.lineTo(4, -12);
  ctx.closePath(); ctx.stroke();
  // Hull with painted stripe + eye.
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-58, -8);
  ctx.lineTo(60, -8);
  ctx.quadraticCurveTo(48, 16, 22, 20);
  ctx.lineTo(-30, 20);
  ctx.quadraticCurveTo(-52, 14, -58, -8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76e';
  ctx.fillRect(-56, -8, 114, 5);
  ctx.fillStyle = '#fff6e8';
  ctx.beginPath(); ctx.arc(40, 4, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241028';
  ctx.beginPath(); ctx.arc(41.5, 4, 2.6, 0, Math.PI * 2); ctx.fill();
  // Reflection smear.
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.ellipse(0, 30, 52, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function paintHarbor(ctx, alt, t) {
  sky(ctx, '#0d1b3d', '#1d2f63', '#5c3a6e');
  stars(ctx, 33, 100, 230);
  moon(ctx, 96, 66, 25, false);
  // Seagulls.
  const gulls = [[208, 94], [262, 72], [320, 98]];
  ctx.strokeStyle = 'rgba(240,246,255,0.9)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  gulls.forEach(([x, y], i) => {
    if (alt.has('gull') && i === 1) return;                  // DIFF: missing gull
    const flap = Math.sin(t * 2.4 + i * 2) * 3;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 6, x, y);
    ctx.quadraticCurveTo(x + 4, y - 6, x + 13, y + flap);
    ctx.stroke();
  });
  // Far island silhouette.
  ctx.fillStyle = '#16244d';
  ctx.beginPath();
  ctx.moveTo(300, 322);
  ctx.quadraticCurveTo(400, 282, 480, 310);
  ctx.quadraticCurveTo(540, 326, 600, 318);
  ctx.lineTo(600, 330);
  ctx.lineTo(300, 330);
  ctx.closePath(); ctx.fill();

  // --- lighthouse on its rocks
  const lx = 520;
  // Beam.
  const beam = ctx.createLinearGradient(lx, 140, 240, 210);
  beam.addColorStop(0, 'rgba(255,233,168,0.4)');
  beam.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lx - 8, 134);
  ctx.lineTo(238, 178 + Math.sin(t * 0.7) * 8);
  ctx.lineTo(246, 238 + Math.sin(t * 0.7) * 8);
  ctx.lineTo(lx - 8, 150);
  ctx.closePath(); ctx.fill();
  // Tower with stripes; the middle stripe changes colour in the twin.
  const stripes = ['#f4ead8', '#e8452e', '#f4ead8', alt.has('lighthouse') ? '#2fb8ac' : '#e8452e', '#f4ead8', '#e8452e'];
  stripes.forEach((c, i) => {
    const y0 = 152 + i * 30;
    const wTop = 17 + i * 1.7;
    const wBot = 17 + (i + 1) * 1.7;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(lx - wTop, y0);
    ctx.lineTo(lx + wTop, y0);
    ctx.lineTo(lx + wBot, y0 + 30);
    ctx.lineTo(lx - wBot, y0 + 30);
    ctx.closePath(); ctx.fill();
  });
  // Gallery + lamp room.
  ctx.fillStyle = '#241028';
  ctx.fillRect(lx - 24, 146, 48, 7);
  ctx.fillStyle = '#ffe9a8';
  ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 24;
  roundRect(ctx, lx - 13, 122, 26, 24, 3); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#241028';
  ctx.beginPath();
  ctx.moveTo(lx - 17, 122); ctx.lineTo(lx, 104); ctx.lineTo(lx + 17, 122);
  ctx.closePath(); ctx.fill();
  // Keeper's door + window.
  ctx.fillStyle = '#3a1c10';
  roundRect(ctx, lx - 7, 300, 14, 26, 6); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(lx - 4, 196, 8, 10);

  // --- sea
  const sea = ctx.createLinearGradient(0, 318, 0, H);
  sea.addColorStop(0, '#1d4e6e');
  sea.addColorStop(0.4, '#143c5c');
  sea.addColorStop(1, '#0b2742');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 318, W, H - 318);
  // Wave sparkles.
  const wrand = rng(47);
  ctx.strokeStyle = 'rgba(160,220,255,0.5)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = wrand() * W;
    const y = 330 + wrand() * 108;
    const len = 9 + wrand() * 20;
    ctx.globalAlpha = 0.25 + wrand() * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Moon reflection column; one bright segment vanishes in the twin.
  const rrand = rng(53);
  for (let i = 0; i < 15; i++) {
    const y = 330 + i * 7.6;
    if (alt.has('reflection') && i >= 8 && i <= 10) continue; // DIFF: reflection gap
    const wob = Math.sin(t * 2 + i * 1.3) * 4;
    const len = 12 + rrand() * 26 + i * 1.6;
    ctx.strokeStyle = 'rgba(255,233,168,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(96 - len / 2 + wob, y);
    ctx.lineTo(96 + len / 2 + wob, y);
    ctx.stroke();
  }
  // Rocks under the lighthouse + foreground left.
  ctx.fillStyle = '#1a2440';
  for (const [x, y, rx, ry] of [[486, 338, 44, 15], [548, 342, 52, 17], [520, 330, 40, 14], [36, 436, 62, 20], [96, 446, 48, 16]]) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(190,225,255,0.35)';
  for (const [x, y] of [[462, 348], [576, 352], [70, 424]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 26, 4, 0, 0, Math.PI * 2); ctx.fill();
  }

  // --- shore warungs (left)
  ctx.fillStyle = '#2a1a4a';
  ctx.fillRect(0, 300, 236, 26);
  for (const [cx, a] of [[70, '#ff9d2e'], [172, '#3fd0c9']]) {
    ctx.fillStyle = '#6e451e';
    ctx.fillRect(cx - 46, 258, 92, 46);
    ctx.fillStyle = '#c97a2e';
    ctx.fillRect(cx - 46, 258, 92, 8);
    awning(ctx, cx - 54, 216, 108, 26, a, '#fff1d6');
    ctx.fillStyle = '#ffe9a8';
    ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 10;
    roundRect(ctx, cx - 30, 272, 60, 22, 4); ctx.fill();
    ctx.shadowBlur = 0;
    person(ctx, cx, 286, 0.62, '#3a1c10', 'cap');
  }
  signBoard(ctx, 121, 240, 168, 30,
    alt.has('sign') ? 'UDANG BAKAR' : 'IKAN BAKAR', '#5c3410', '#ffe9b8', 17); // DIFF: menu sign
  stringLights(ctx, -6, 170, 306, 152, 24, 9, 13);
  // Corner lantern of the right warung changes colour.
  lantern(ctx, 222, 226, 14, alt.has('docklantern') ? '#51e07a' : '#ffb340'); // DIFF: lantern colour
  lantern(ctx, 20, 232, 13, '#ff5d73');

  // --- wooden pier
  ctx.fillStyle = '#5a3a1c';
  ctx.fillRect(120, 334, 268, 9);
  ctx.fillStyle = '#6e4a24';
  for (let x = 124; x < 384; x += 22) ctx.fillRect(x, 334, 18, 9);
  ctx.fillStyle = '#452c12';
  for (const x of [140, 210, 282, 356]) ctx.fillRect(x, 340, 8, 34);
  // Crates on the pier; the top one vanishes in the twin.
  const crate = (x, y) => {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x - 15, y - 15, 30, 30);
    ctx.strokeStyle = 'rgba(50,28,6,0.7)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x - 15, y - 15, 30, 30);
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
    ctx.stroke();
  };
  crate(314, 319);
  crate(346, 319);
  if (!alt.has('crate')) crate(330, 289);                    // DIFF: missing crate
  // Fisher at the pier end.
  person(ctx, 374, 300, 0.95, '#14092e', 'hat');
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(382, 312); ctx.lineTo(428, 272); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(428, 272); ctx.lineTo(428, 352); ctx.stroke();
  ctx.fillStyle = '#ff4757';
  ctx.beginPath(); ctx.arc(428, 354, 3.6, 0, Math.PI * 2); ctx.fill();

  // --- boats
  boat(ctx, 252, 372, 1.02, '#b34a2e', alt.has('sail') ? '#fff1d6' : '#f7e3ba', alt.has('sail')); // DIFF: striped sail
  boat(ctx, 414, 388, 0.78, '#1f7a72', '#f7e3ba', false);
  // Mast lantern on the small boat.
  lantern(ctx, 414, 292, 11.5, alt.has('boatlantern') ? '#51e07a' : '#ffb340'); // DIFF: boat lantern
  lantern(ctx, 252, 256, 11, '#ff8fa3');

  // Buoy.
  ctx.fillStyle = '#e8452e';
  ctx.beginPath();
  ctx.moveTo(462, 408); ctx.lineTo(476, 432); ctx.lineTo(448, 432);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff1d6';
  ctx.fillRect(455, 419, 14, 5);
  ctx.fillStyle = '#ffd76e';
  ctx.shadowColor = '#ffd76e'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(462, 404, 4, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // The harbour crab, original only.
  if (!alt.has('crab')) {                                    // DIFF: crab gone
    ctx.save();
    ctx.translate(58, 424);
    ctx.fillStyle = '#e8452e';
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.arc(s * 19, -9, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c93a24';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(s * 12, 4 + i * 2);
        ctx.lineTo(s * (22 + i * 3), 11 + i * 2);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#e8452e';
    ctx.lineWidth = 2.4;
    for (const dx of [-5, 5]) {
      ctx.beginPath(); ctx.moveTo(dx, -8); ctx.lineTo(dx * 1.4, -16); ctx.stroke();
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath(); ctx.arc(dx * 1.4, -17, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241028';
      ctx.beginPath(); ctx.arc(dx * 1.4, -17, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
