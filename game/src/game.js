// Night Market Twins — game logic: state machine, input, markers, HUD.
// Two canvases show the same procedural scene; the right one is painted with
// the level's difference ids switched on. Clicking either panel guesses.

import { LEVELS } from './levels.js';
import { sound } from './sound.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-left'), $('panel-right')];
const ctxs = panels.map((c) => c.getContext('2d'));
const overlay = $('overlay');
const toastEl = $('toast');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');            // start | play | play2 | end (screenshots)
const SHOT_T = 1.35;                        // frozen animation clock for shots

const state = {
  screen: 'start',          // start | play | pause | clear | over | win
  level: 0,
  found: new Set(),
  score: 0,
  levelStartScore: 0,
  timeLeft: 0,
  hints: 3,
  streak: 0,
  mistakes: 0,
  hintId: null,
  hintUntil: 0,
  wrongMark: null,          // {x, y, panel, until}
  crosshair: { x: 300, y: 225, panel: 0, visible: false },
  lastTickSecond: -1,
  startedAt: 0,
};

const level = () => LEVELS[state.level];
const remaining = () => level().diffs.filter((d) => !state.found.has(d.id));
const now = () => performance.now() / 1000;

// ------------------------------------------------------------------ flow

function startLevel(index, keepScore = true) {
  state.level = index;
  state.found = new Set();
  state.timeLeft = level().time;
  state.hints = 3;
  state.streak = 0;
  state.mistakes = 0;
  state.hintId = null;
  state.wrongMark = null;
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  state.levelStartScore = state.score;
  state.screen = 'play';
  hideOverlay();
  toast(`Level ${index + 1} — ${level().name}: find ${level().diffs.length} differences!`);
  syncHud();
}

function showStart() {
  state.screen = 'start';
  state.level = 0;
  state.found = new Set();
  state.timeLeft = LEVELS[0].time;
  state.score = 0;
  state.hints = 3;
  overlay.innerHTML = `
    <div class="card">
      <h2>Night Market <span class="gold">Twins</span></h2>
      <p>Two pasar malam scenes, side by side — but the twin has been
         <b>quietly rearranged</b>. A lantern changed colour, a price crept up,
         the cat is gone. Find all <b>9 differences</b> in each market before
         the lanterns burn down.</p>
      <p>Wrong taps burn <b>5 seconds</b>. Hints cost points. Streaks pay extra.</p>
      <div class="levels">
        ${LEVELS.map((l, i) => `
          <button data-level="${i}" class="${i === 0 ? 'primary' : ''}">
            ${i + 1}. ${l.name}<small>${l.blurb}</small>
          </button>`).join('')}
      </div>
      <div class="keys">
        <b>Click</b> either picture · <b>H</b> hint · <b>P</b> pause · <b>R</b> restart<br>
        <b>←↑↓→</b> move crosshair · <b>Tab</b> switch panel · <b>Enter</b> guess
      </div>
    </div>`;
  overlay.classList.add('show');
  overlay.querySelectorAll('[data-level]').forEach((b) => {
    b.addEventListener('click', () => { sound.unlock(); sound.click(); startLevel(Number(b.dataset.level), false); });
  });
  syncHud();
}

function showPause() {
  state.screen = 'pause';
  overlay.innerHTML = `
    <div class="card">
      <h2>Paused <span class="gold">☕</span></h2>
      <p>The market waits. ${remaining().length} difference${remaining().length === 1 ? '' : 's'}
         still hiding in ${level().name}.</p>
      <div class="row">
        <button class="primary" id="ov-resume">▶ Keep hunting</button>
        <button id="ov-restart">↻ Restart level</button>
        <button id="ov-menu">Menu</button>
      </div>
    </div>`;
  overlay.classList.add('show');
  $('ov-resume').addEventListener('click', resume);
  $('ov-restart').addEventListener('click', () => startLevel(state.level));
  $('ov-menu').addEventListener('click', showStart);
}

function resume() {
  if (state.screen !== 'pause') return;
  state.screen = 'play';
  hideOverlay();
  sound.click();
}

function levelCleared() {
  const bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  const last = state.level === LEVELS.length - 1;
  state.screen = last ? 'win' : 'clear';
  sound.levelClear();
  overlay.innerHTML = `
    <div class="card">
      <h2>${last ? '🏮 Market Master!' : '✨ Level clear!'}</h2>
      <p>${last
        ? 'Every twin in the pasar malam has been caught. The lanterns applaud you.'
        : `All ${level().diffs.length} differences found in ${level().name}.`}</p>
      <div class="bigscore">${state.score.toLocaleString()} pts</div>
      <p>Time bonus +${bonus} · Mistakes ${state.mistakes} · Hints left ${state.hints}</p>
      <div class="row">
        ${last
          ? `<button class="primary" id="ov-again">↻ Play again</button>`
          : `<button class="primary" id="ov-next">Next market ▶</button>`}
        <button id="ov-menu">Menu</button>
      </div>
    </div>`;
  overlay.classList.add('show');
  const next = $('ov-next');
  if (next) next.addEventListener('click', () => startLevel(state.level + 1));
  const again = $('ov-again');
  if (again) again.addEventListener('click', () => startLevel(0, false));
  $('ov-menu').addEventListener('click', showStart);
  syncHud();
}

function gameOver() {
  state.screen = 'over';
  sound.gameOver();
  const left = remaining().length;
  overlay.innerHTML = `
    <div class="card">
      <h2>🌙 Lanterns out…</h2>
      <p>Time ran out in ${level().name} with <b>${left} difference${left === 1 ? '' : 's'}</b>
         still hiding. The twin keeps its secrets — this time.</p>
      <div class="bigscore">${state.score.toLocaleString()} pts</div>
      <div class="row">
        <button class="primary" id="ov-retry">↻ Try again</button>
        <button id="ov-menu">Menu</button>
      </div>
    </div>`;
  overlay.classList.add('show');
  $('ov-retry').addEventListener('click', () => {
    state.score = state.levelStartScore;
    startLevel(state.level);
  });
  $('ov-menu').addEventListener('click', showStart);
  syncHud();
}

function hideOverlay() {
  overlay.classList.remove('show');
  overlay.innerHTML = '';
}

let toastTimer = 0;
function toast(msg, ms = 2400) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
}

// ------------------------------------------------------------------ HUD

function fmtTime(s) {
  const v = Math.max(0, Math.ceil(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
}

function syncHud() {
  $('hud-level').textContent = `${state.level + 1} · ${level().short}`;
  const left = remaining().length;
  $('hud-left').textContent = `${state.found.size}/${level().diffs.length} found · ${left} left`;
  $('hud-time').textContent = fmtTime(state.timeLeft);
  $('hud-score').textContent = state.score.toLocaleString();
  $('pill-time').classList.toggle('warn', state.screen === 'play' && state.timeLeft <= 20);
  const hintBtn = $('btn-hint');
  hintBtn.textContent = `💡 Hint ×${state.hints}`;
  hintBtn.disabled = state.screen !== 'play' || state.hints <= 0 || left === 0;
  $('btn-pause').textContent = state.screen === 'pause' ? '▶ Resume' : '⏸ Pause';
}

// ------------------------------------------------------------------ guessing

function guess(x, y, panel) {
  if (state.screen !== 'play') return;
  sound.unlock();
  const hit = remaining()
    .map((d) => ({ d, dist: Math.hypot(d.x - x, d.y - y) }))
    .filter(({ d, dist }) => dist <= d.r + 6)
    .sort((a, b) => a.dist - b.dist)[0];
  if (hit) {
    const { d } = hit;
    state.found.add(d.id);
    state.streak += 1;
    const gained = 200 + (state.streak - 1) * 25;
    state.score += gained;
    if (state.hintId === d.id) state.hintId = null;
    sound.found(state.streak);
    toast(`✓ ${d.label}  (+${gained})`);
    if (remaining().length === 0) {
      syncHud();
      setTimeout(levelCleared, 650);
      state.screen = 'clearing';
    }
  } else {
    state.streak = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMark = { x, y, panel, until: now() + 0.55 };
    panels[panel].classList.remove('shake');
    void panels[panel].offsetWidth;
    panels[panel].classList.add('shake');
    sound.wrong();
    toast('✗ Nothing changed there — 5 seconds burned!', 1500);
    if (state.timeLeft <= 0) gameOver();
  }
  syncHud();
}

function useHint() {
  if (state.screen !== 'play' || state.hints <= 0) return;
  const left = remaining();
  if (!left.length) return;
  sound.unlock();
  state.hints -= 1;
  state.score = Math.max(0, state.score - 150);
  const d = left[Math.floor(Math.random() * left.length)];
  state.hintId = d.id;
  state.hintUntil = now() + 2.6;
  sound.hint();
  toast('💡 Something glows near a hiding difference… (−150)');
  syncHud();
}

// ------------------------------------------------------------------ drawing

function drawMarker(ctx, d, t) {
  const pulse = 1 + Math.sin(t * 3.2) * 0.07;
  const r = (d.r * 0.82 + 6) * pulse;
  ctx.save();
  ctx.strokeStyle = '#7dff8a';
  ctx.lineWidth = 3.6;
  ctx.shadowColor = '#2eff5e';
  ctx.shadowBlur = 13;
  ctx.beginPath();
  ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.4;
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(d.x, d.y, r - 3.4, 0, Math.PI * 2);
  ctx.stroke();
  // Little check badge at the ring's top-right.
  const bx = d.x + r * 0.72;
  const by = d.y - r * 0.72;
  ctx.fillStyle = '#1fae4e';
  ctx.beginPath();
  ctx.arc(bx, by, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 4, by);
  ctx.lineTo(bx - 1.2, by + 3.2);
  ctx.lineTo(bx + 4.4, by - 3.4);
  ctx.stroke();
  ctx.restore();
}

function drawHintHalo(ctx, d, t) {
  const r = 58 + Math.sin(t * 5) * 9;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,215,110,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.lineDashOffset = -t * 26;
  ctx.shadowColor = '#ffd76e';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawWrong(ctx, m) {
  ctx.save();
  ctx.strokeStyle = '#ff4757';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.shadowColor = '#ff4757';
  ctx.shadowBlur = 10;
  const s = 13;
  ctx.beginPath();
  ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
  ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
  ctx.stroke();
  ctx.restore();
}

function drawCrosshair(ctx, c, active) {
  ctx.save();
  ctx.strokeStyle = active ? '#ffffff' : 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.arc(c.x, c.y, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[-22, 0], [22, 0], [0, -22], [0, 22]]) {
    ctx.moveTo(c.x + dx * 0.72, c.y + dy * 0.72);
    ctx.lineTo(c.x + dx, c.y + dy);
  }
  ctx.stroke();
  ctx.fillStyle = active ? '#ffd76e' : 'rgba(255,215,110,0.5)';
  ctx.beginPath();
  ctx.arc(c.x, c.y, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function draw(t) {
  const lv = level();
  const alt = new Set(lv.diffs.map((d) => d.id));
  ctxs.forEach((ctx, panel) => {
    ctx.clearRect(0, 0, 600, 450);
    lv.paint(ctx, panel === 1 ? alt : new Set(), t);
    for (const d of lv.diffs) {
      if (state.found.has(d.id)) drawMarker(ctx, d, t);
    }
    if (state.hintId && now() < state.hintUntil) {
      const d = lv.diffs.find((v) => v.id === state.hintId);
      if (d) drawHintHalo(ctx, d, t);
    }
    if (state.wrongMark && state.wrongMark.panel === panel && now() < state.wrongMark.until) {
      drawWrong(ctx, state.wrongMark);
    }
    if (state.crosshair.visible && state.screen === 'play') {
      drawCrosshair(ctx, state.crosshair, state.crosshair.panel === panel);
    }
    // Soft vignette so the frame feels like a lit stall window.
    const v = ctx.createRadialGradient(300, 215, 240, 300, 225, 430);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(8,2,24,0.34)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, 600, 450);
  });
}

// ------------------------------------------------------------------ loop

let lastFrame = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastFrame) / 1000);
  lastFrame = ts;
  if (state.screen === 'play' && !shot) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      if (sec <= 10 && sec > 0) sound.tick();
      syncHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      gameOver();
    }
  }
  draw(shot ? SHOT_T : ts / 1000);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ input

panels.forEach((canvas, panel) => {
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 600;
    const y = ((e.clientY - rect.top) / rect.height) * 450;
    state.crosshair = { x, y, panel, visible: false };
    guess(x, y, panel);
  });
});

$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', () => {
  sound.unlock();
  if (state.screen === 'play') showPause();
  else if (state.screen === 'pause') resume();
});
$('btn-restart').addEventListener('click', () => {
  sound.unlock();
  if (['play', 'pause', 'over', 'clear'].includes(state.screen)) {
    state.score = state.levelStartScore;
    startLevel(state.level);
  }
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') { useHint(); return; }
  if (k === 'p' || k === 'escape') {
    if (state.screen === 'play') showPause();
    else if (state.screen === 'pause') resume();
    return;
  }
  if (k === 'r' && ['play', 'pause', 'over', 'clear'].includes(state.screen)) {
    state.score = state.levelStartScore;
    startLevel(state.level);
    return;
  }
  if (['1', '2', '3'].includes(k)) {
    sound.unlock();
    startLevel(Number(k) - 1, state.screen !== 'start');
    return;
  }
  if (state.screen !== 'play') return;
  const c = state.crosshair;
  const step = e.shiftKey ? 26 : 11;
  if (k.startsWith('arrow')) {
    e.preventDefault();
    c.visible = true;
    if (k === 'arrowleft') c.x = Math.max(8, c.x - step);
    if (k === 'arrowright') c.x = Math.min(592, c.x + step);
    if (k === 'arrowup') c.y = Math.max(8, c.y - step);
    if (k === 'arrowdown') c.y = Math.min(442, c.y + step);
  } else if (k === 'tab') {
    e.preventDefault();
    c.visible = true;
    c.panel = 1 - c.panel;
  } else if (k === 'enter' || k === ' ') {
    e.preventDefault();
    c.visible = true;
    guess(c.x, c.y, c.panel);
  }
});

// ------------------------------------------------------------------ boot / shots

function bootShot() {
  // Deterministic poses for screenshots: frozen clock, fixed HUD numbers.
  if (shot === 'start') {
    showStart();
  } else if (shot === 'play' || shot === 'play2' || shot === 'play3') {
    const idx = shot === 'play' ? 0 : shot === 'play2' ? 1 : 2;
    startLevel(idx, false);
    const preFound = shot === 'play' ? ['star', 'price', 'cat']
      : shot === 'play2' ? ['moon', 'ticket'] : ['gull', 'sail', 'crab'];
    preFound.forEach((id) => state.found.add(id));
    state.score = shot === 'play' ? 675 : shot === 'play2' ? 425 : 1975;
    state.timeLeft = shot === 'play' ? 117 : shot === 'play2' ? 142 : 96;
    state.hints = shot === 'play' ? 2 : 3;
    state.streak = preFound.length;
    hideOverlay();
    toastEl.classList.remove('show');
    syncHud();
  } else if (shot === 'end') {
    startLevel(2, false);
    level().diffs.forEach((d) => state.found.add(d.id));
    state.score = 4455; // + 370 time bonus in levelCleared = 4,825 on card and HUD
    state.timeLeft = 74;
    state.mistakes = 2;
    state.hints = 1;
    hideOverlay();
    toastEl.classList.remove('show');
    levelCleared();
    syncHud();
  }
}

if (shot) bootShot();
else showStart();
requestAnimationFrame(frame);
