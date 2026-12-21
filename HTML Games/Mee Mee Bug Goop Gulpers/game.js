
const CONFIG = {
  SCALE: 2,
  ARENA_TILE_RADIUS: 38,
  SPEED: 200,
  TURN_RATE: 3.0,
  GOOP_FIRST_SEGMENT: 5,
  GOOP_STEP_PER_SEGMENT: 5,
  HIT_RADIUS: 19,
  SELF_SKIP: 2,
  ORB_TARGET: 520,
  ROUND_SECONDS: { timed1: 60, timed3: 180, timed5: 300 },
  BANUNU_GOOP: 50,
  BANUNU_WAIT: [30, 60],
  GOOP_PER_COIN: 10,
  PLACE_COINS: [100, 50, 25],
  EAT_FACE_SECONDS: 0.25,
  RESULTS_SECONDS: 10,
  BOT_RESPAWN_MS: 3000,
  PLAYER_NAME: 'Freedom',
  MAX_DROPPED_ORBS: 1200,
  BG_COLOR: '#0d0b12',
  EDGE_COLOR: '#fdf300',
};

const ORB_COLORS = ['pink', 'cyan', 'lime', 'orange', 'purple', 'red', 'blue', 'white'];
const ORB_SIZES = [
  { name: 'small',  value: 1, weight: 60 },
  { name: 'medium', value: 2, weight: 30 },
  { name: 'large',  value: 4, weight: 10 },
];

const ASSET_PATHS = {
  floor: 'assets/floor.png',
  banunu: 'assets/banunu.png',
  head: 'assets/head.png',
  headEat: 'assets/head_eat.png',
  body: 'assets/body.png',
};
for (const art of ['green', 'blue', 'red', 'pink', 'orange', 'purple', 'cyan', 'lime', 'brown', 'white', 'naynay', 'bee', 'classic', 'extreme', 'musicbox', '404', 'voyager']) for (const part of ['head', 'eat', 'body']) {
  ASSET_PATHS[`${art}_${part}`] = `assets/skins/${art}_${part}.png`;
}
for (const c of ORB_COLORS) for (const s of ORB_SIZES) {
  ASSET_PATHS[`orb_${c}_${s.name}`] = `assets/orbs/${c}_${s.name}.png`;
}

function loadImages(paths) {
  const jobs = Object.entries(paths).map(([key, src]) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve([key, img]);
    img.onerror = () => reject(new Error('Could not load ' + src));
    img.src = src;
  }));
  return Promise.all(jobs).then(Object.fromEntries);
}

const SKINS = [
  { name: 'Yellow', price: 0 },
  { name: 'Green', price: 30, art: 'green' },  { name: 'Blue', price: 30, art: 'blue' },
  { name: 'Red', price: 30, art: 'red' },    { name: 'Pink', price: 30, art: 'pink' },
  { name: 'Orange', price: 30, art: 'orange' }, { name: 'Purple', price: 30, art: 'purple' },
  { name: 'Cyan', price: 30, art: 'cyan' },   { name: 'Lime', price: 30, art: 'lime' },
  { name: 'Brown', price: 30, art: 'brown' },  { name: 'White', price: 30, art: 'white' },
  { name: 'Classic', price: 60, art: 'classic' },
  { name: 'Nay Nay', price: 75, art: 'naynay' },
  { name: 'Extreme', price: 105, art: 'extreme' },
  { name: 'Music Box', price: 105, art: 'musicbox' },
  { name: 'Bee', price: 150, art: 'bee' },
  { name: '404', price: 150, art: '404' },
  { name: 'Corrupt Voyager', price: 300, art: 'voyager' },
];
const settings = { name: '', skin: 'Yellow', mode: 'timed3', coins: 0, owned: [] };
try { Object.assign(settings, JSON.parse(localStorage.getItem('goopSettings'))); } catch (e) {}
function saveSettings() {
  try { localStorage.setItem('goopSettings', JSON.stringify(settings)); } catch (e) {}
}
if (settings.mode !== 'endless' && !CONFIG.ROUND_SECONDS[settings.mode]) settings.mode = 'timed3';
if (!Array.isArray(settings.owned)) settings.owned = [];
const ownsSkin = (name) => SKINS.some(s => s.name === name && (!s.price || settings.owned.includes(name)));
const playerName = () => {
  const name = settings.name.trim();
  return name && !isBlockedName(name) ? name : CONFIG.PLAYER_NAME;
};
let playerSkins = {};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);
resize();

const pointer = { x: window.innerWidth / 2 + 1, y: window.innerHeight / 2 };
function setPointer(e) { pointer.x = e.clientX; pointer.y = e.clientY; }
window.addEventListener('pointermove', setPointer);
window.addEventListener('pointerdown', setPointer);

const TILE = 32 * CONFIG.SCALE;
const N = CONFIG.ARENA_TILE_RADIUS;
const solidRows = [];
const solidTiles = [];
for (let j = -N; j < N; j++) {
  const row = [];
  for (let i = -N; i < N; i++) {
    const solid = Math.hypot(i + 0.5, j + 0.5) <= N;
    row.push(solid);
    if (solid) solidTiles.push({ i, j });
  }
  solidRows.push(row);
}

function tileSolid(i, j) {
  if (i < -N || i >= N || j < -N || j >= N) return false;
  return solidRows[j + N][i + N];
}
function solidAt(x, y) { return tileSolid(Math.floor(x / TILE), Math.floor(y / TILE)); }

function randomArenaPoint() {
  const t = solidTiles[Math.floor(Math.random() * solidTiles.length)];
  return { x: (t.i + 0.1 + Math.random() * 0.8) * TILE, y: (t.j + 0.1 + Math.random() * 0.8) * TILE };
}

const orbs = [];

function pickOrbSize() {
  let roll = Math.random() * ORB_SIZES.reduce((a, s) => a + s.weight, 0);
  for (const s of ORB_SIZES) { if ((roll -= s.weight) <= 0) return s; }
  return ORB_SIZES[0];
}

function addOrb(x, y, size) {
  const color = ORB_COLORS[Math.floor(Math.random() * ORB_COLORS.length)];
  size = size || pickOrbSize();
  orbs.push({ x, y, value: size.value, key: `orb_${color}_${size.name}`, natural: false });
  return orbs[orbs.length - 1];
}

function spawnNaturalOrb() {
  const p = randomArenaPoint();
  addOrb(p.x, p.y).natural = true;
}

let banunuWait = 0;
function resetBanunuWait() {
  const [lo, hi] = CONFIG.BANUNU_WAIT;
  banunuWait = lo + Math.random() * (hi - lo);
}
function updateBanunu(dt) {
  if (orbs.some(o => o.key === 'banunu')) return;
  if ((banunuWait -= dt) > 0) return;
  const p = randomArenaPoint();
  orbs.push({ x: p.x, y: p.y, value: CONFIG.BANUNU_GOOP, key: 'banunu', natural: false });
  resetBanunuWait();
}

const snakes = [];
let player = null;
let nextId = 1;

const BOT_ROSTER = [
  { name: 'Mee Mee',     style: 'grazer',    skill: 'easy' },
  { name: 'Blobert',     style: 'grazer',    skill: 'medium' },
  { name: 'Dribble',     style: 'drifter',   skill: 'easy' },
  { name: 'Wigglesworth',style: 'coiler',    skill: 'easy' },
  { name: 'Slurpee',     style: 'glutton',   skill: 'medium' },
  { name: 'Chompers',    style: 'glutton',   skill: 'hard' },
  { name: 'Mucky',       style: 'scavenger', skill: 'medium' },
  { name: 'Gunk',        style: 'scavenger', skill: 'hard' },
  { name: 'Squelch',     style: 'coward',    skill: 'medium' },
  { name: 'Goopzilla',   style: 'hunter',    skill: 'hard' },
  { name: 'Splat',       style: 'hunter',    skill: 'medium' },
  { name: 'Sir Gulps',   style: 'trapper',   skill: 'hard' },
];

const SKILLS = {
  easy:   { think: 0.28, look: 5,  margin: 4,  sight: 350, wobble: 0.35, blunder: 0.08 },
  medium: { think: 0.14, look: 9,  margin: 12, sight: 500, wobble: 0.12, blunder: 0.02 },
  hard:   { think: 0.07, look: 14, margin: 16, sight: 700, wobble: 0,    blunder: 0 },
};

function segmentCount(goop) {
  let n = 0, spent = 0;
  while (true) {
    const cost = CONFIG.GOOP_FIRST_SEGMENT + n * CONFIG.GOOP_STEP_PER_SEGMENT;
    if (spent + cost > goop) return n;
    spent += cost;
    n++;
  }
}

function findSafeSpawn() {
  for (let attempt = 0; attempt < 40; attempt++) {
    const p = randomArenaPoint();
    if (Math.hypot(p.x, p.y) > N * TILE * 0.55) continue;
    let ok = true;
    for (const s of snakes) {
      if (!s.alive) continue;
      if (Math.hypot(s.x - p.x, s.y - p.y) < 400) { ok = false; break; }
      for (const seg of s.segs) if (Math.hypot(seg.x - p.x, seg.y - p.y) < 300) { ok = false; break; }
      if (!ok) break;
    }
    if (ok) return p;
  }
  return randomArenaPoint();
}

function createSnake({ name, isPlayer, goop, sprites }) {
  const p = findSafeSpawn();
  const s = {
    id: nextId++,
    name, isPlayer,
    x: p.x, y: p.y,
    angle: Math.random() * Math.PI * 2,
    goop,
    alive: true,
    pts: [{ x: p.x, y: p.y }],
    segs: [],
    sprites,
    ai: isPlayer ? null : { timer: Math.random() * 0.1, desired: 0 },
  };
  s.angle = Math.atan2(-p.y, -p.x) + (Math.random() - 0.5);
  s.desired = s.angle;
  const trailLength = (segmentCount(goop) + 1) * SEG_SPACING + TRAIL_STEP * 4;
  for (let d = TRAIL_STEP; d <= trailLength; d += TRAIL_STEP) {
    s.pts.push({ x: p.x - Math.cos(s.angle) * d, y: p.y - Math.sin(s.angle) * d });
  }
  rebuildSegments(s);
  snakes.push(s);
  return s;
}

function spawnPlayer(images) {
  player = createSnake({
    name: playerName(), isPlayer: true, goop: 0,
    sprites: playerSkins[settings.skin] || playerSkins.Yellow,
  });
  return player;
}

function botAi(s, bot) {
  return { timer: Math.random() * 0.1, skill: SKILLS[bot.skill], style: bot.style, windup: 0, breakout: 0,
    heading: s.angle, hold: 0, side: Math.random() < 0.5 ? 1 : -1 };
}

function randomSkin() {
  const weight = (s) => 1 / (s.price || 15);
  let roll = Math.random() * SKINS.reduce((sum, s) => sum + weight(s), 0);
  return (SKINS.find(s => (roll -= weight(s)) <= 0) || SKINS[0]).name;
}

function spawnBot(images, bot) {
  bot.skin = randomSkin();
  bot.sprites = playerSkins[bot.skin];
  const s = createSnake({ name: bot.name, isPlayer: false, goop: 0, sprites: bot.sprites });
  s.bot = bot;
  s.ai = botAi(s, bot);
  return s;
}

const SEG_SPACING = 32 * CONFIG.SCALE;
const TRAIL_STEP = 4;

function updateTrail(s) {
  const head = s.pts[0];
  head.x = s.x; head.y = s.y;
  if (s.pts.length < 2 || Math.hypot(head.x - s.pts[1].x, head.y - s.pts[1].y) >= TRAIL_STEP) {
    s.pts.unshift({ x: s.x, y: s.y });
  }
  const maxPoints = Math.ceil(((segmentCount(s.goop) + 1) * SEG_SPACING) / TRAIL_STEP) + 4;
  if (s.pts.length > maxPoints) s.pts.length = maxPoints;
}

function rebuildSegments(s) {
  const n = segmentCount(s.goop);
  const segs = [];
  let ax = s.pts[0].x, ay = s.pts[0].y;
  let need = SEG_SPACING;
  let lastAngle = s.angle;
  for (let i = 1; i < s.pts.length && segs.length < n; i++) {
    const bx = s.pts[i].x, by = s.pts[i].y;
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
    while (d >= need && segs.length < n) {
      const t = need / d;
      ax += dx * t; ay += dy * t;
      lastAngle = Math.atan2(-dy, -dx);
      segs.push({ x: ax, y: ay, angle: lastAngle });
      dx = bx - ax; dy = by - ay; d = Math.hypot(dx, dy);
      need = SEG_SPACING;
    }
    need -= d; ax = bx; ay = by;
  }
  while (segs.length < n) {
    const tail = segs.length ? segs[segs.length - 1] : { x: s.x, y: s.y, angle: s.angle };
    segs.push({ x: tail.x, y: tail.y, angle: tail.angle });
  }
  s.segs = segs;
}

function angleDiff(target, current) {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

function moveSnake(s, dt) {
  const maxTurn = CONFIG.TURN_RATE * dt;
  s.angle += Math.max(-maxTurn, Math.min(maxTurn, angleDiff(s.desired, s.angle)));
  s.x += Math.cos(s.angle) * CONFIG.SPEED * dt;
  s.y += Math.sin(s.angle) * CONFIG.SPEED * dt;
  updateTrail(s);
  rebuildSegments(s);
}

function eatOrbs(s) {
  const reach = CONFIG.HIT_RADIUS + 16;
  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i];
    const dx = o.x - s.x, dy = o.y - s.y;
    if (dx * dx + dy * dy < reach * reach) {
      s.goop += o.value;
      s.eating = CONFIG.EAT_FACE_SECONDS;
      orbs.splice(i, 1);
    }
  }
}

const HIT_SUM = CONFIG.HIT_RADIUS * 2;
const HEAD_ON_COS = Math.cos(Math.PI * 0.28);

function noseSolid(s) {
  return solidAt(s.x + Math.cos(s.angle) * CONFIG.HIT_RADIUS, s.y + Math.sin(s.angle) * CONFIG.HIT_RADIUS);
}

function hitTest(s, x, y, margin = 0, angle = s.angle) {
  const sum = HIT_SUM + margin;
  const sum2 = sum * sum;

  for (let i = CONFIG.SELF_SKIP; i < s.segs.length; i++) {
    const dx = s.segs[i].x - x, dy = s.segs[i].y - y;
    if (dx * dx + dy * dy < sum2) return 'You ran into your own body!';
  }
  for (const o of snakes) {
    if (o === s || !o.alive) continue;
    const reach = (o.segs.length + 1) * SEG_SPACING + sum;
    if (Math.abs(o.x - x) > reach || Math.abs(o.y - y) > reach) continue;
    let dx = o.x - x, dy = o.y - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < sum2) {
      const d = Math.sqrt(d2) || 1;
      const ux = dx / d, uy = dy / d;
      const iAim = Math.cos(angle) * ux + Math.sin(angle) * uy > HEAD_ON_COS;
      const theyAim = -(Math.cos(o.angle) * ux + Math.sin(o.angle) * uy) > HEAD_ON_COS;
      if (iAim && !theyAim) return `You hit the side of ${o.name}'s head!`;
      if (iAim && theyAim && o.goop >= s.goop) return `You crashed head-on into ${o.name}!`;
    }
    for (const seg of o.segs) {
      dx = seg.x - x; dy = seg.y - y;
      if (dx * dx + dy * dy < sum2) return `You ran into ${o.name}'s body!`;
    }
  }
  return null;
}

function killSnake(s, reason) {
  if (!s.alive) return;
  s.alive = false;
  turnToGoop(s);
  if (!s.bot) return;
  else respawnQueue.push({ bot: s.bot, wait: CONFIG.BOT_RESPAWN_MS / 1000 });
}

function turnToGoop(s) {
  const spots = [{ x: s.x, y: s.y }, ...s.segs.map(g => ({ x: g.x, y: g.y }))];
  let remaining = Math.max(2, s.goop);
  let k = 0;
  while (remaining > 0) {
    let size = pickOrbSize();
    if (size.value > remaining) size = ORB_SIZES.filter(z => z.value <= remaining).pop();
    const base = spots[k++ % spots.length];
    let x = base.x + (Math.random() - 0.5) * 36;
    let y = base.y + (Math.random() - 0.5) * 36;
    for (let tries = 0; tries < 30 && !solidAt(x, y); tries++) { x *= 0.95; y *= 0.95; }
    addOrb(x, y, size);
    remaining -= size.value;
  }
}

const SIM_DT = 0.1;
const OFFSETS = [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2.0, -2.0, Math.PI];
const TURN_RADIUS = CONFIG.SPEED / CONFIG.TURN_RATE;

const headingTo = (s, p) => Math.atan2(p.y - s.y, p.x - s.x);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function simulateTimeToDanger(s, targetAngle) {
  const { look, margin } = s.ai.skill;
  let x = s.x, y = s.y, a = s.angle;
  for (let step = 1; step <= look; step++) {
    const maxTurn = CONFIG.TURN_RATE * SIM_DT;
    a += Math.max(-maxTurn, Math.min(maxTurn, angleDiff(targetAngle, a)));
    x += Math.cos(a) * CONFIG.SPEED * SIM_DT;
    y += Math.sin(a) * CONFIG.SPEED * SIM_DT;
    const px = x + Math.cos(a) * CONFIG.HIT_RADIUS;
    const py = y + Math.sin(a) * CONFIG.HIT_RADIUS;
    if (!solidAt(px, py) || hitTest(s, x, y, margin, a)) return step;
  }
  return look + 1;
}

function reachable(s, o) {
  for (const side of [-1, 1]) {
    const cx = s.x + Math.cos(s.angle + side * Math.PI / 2) * TURN_RADIUS;
    const cy = s.y + Math.sin(s.angle + side * Math.PI / 2) * TURN_RADIUS;
    if (Math.hypot(o.x - cx, o.y - cy) < TURN_RADIUS - CONFIG.HIT_RADIUS) return false;
  }
  return true;
}

function bestOrb(s, range, scoreFn) {
  let best = null, bestScore = 0;
  for (const o of orbs) {
    const d = dist(s, o);
    if (d > range || !reachable(s, o)) continue;
    const score = scoreFn(o, d);
    if (score > bestScore) { bestScore = score; best = o; }
  }
  return best;
}

function nearestRival(s, range, filter = () => true) {
  let best = null, bestD = range;
  for (const o of snakes) {
    if (o === s || !o.alive || !filter(o)) continue;
    const d = dist(s, o);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

function roam(s) {
  const ai = s.ai;
  if ((ai.hold -= ai.skill.think) <= 0) {
    ai.hold = 1.5 + Math.random() * 2.5;
    ai.heading = s.angle + (Math.random() - 0.5) * 2;
  }
  if (Math.hypot(s.x, s.y) > N * TILE * 0.75) ai.heading = Math.atan2(-s.y, -s.x);
  return ai.heading;
}

const nearbyFood = (s) => bestOrb(s, s.ai.skill.sight, (o, d) => o.value / (d + 80));
const forage = (s) => { const o = nearbyFood(s); return o ? headingTo(s, o) : roam(s); };

const STYLES = {
  grazer: forage,

  drifter(s) {
    const o = bestOrb(s, 160, (o, d) =>
      Math.abs(angleDiff(headingTo(s, o), s.angle)) < 0.7 ? o.value / (d + 40) : 0);
    return o ? headingTo(s, o) : roam(s);
  },

  coiler(s) {
    const o = bestOrb(s, 110, (o, d) => o.value / (d + 40));
    return o ? headingTo(s, o) : s.angle + s.ai.side * 0.8;
  },

  glutton(s) {
    const near = orbs.filter(o => dist(s, o) < s.ai.skill.sight);
    const o = bestOrb(s, s.ai.skill.sight, (o, d) => {
      let pile = 0;
      for (const p of near) if (Math.abs(p.x - o.x) < 90 && Math.abs(p.y - o.y) < 90) pile += p.value;
      return pile / (d + 150);
    });
    return o ? headingTo(s, o) : roam(s);
  },

  scavenger(s) {
    const o = bestOrb(s, s.ai.skill.sight * 2.2, (o, d) => o.natural ? 0 : o.value / (d + 200));
    return o ? headingTo(s, o) : forage(s);
  },

  coward(s) {
    const threat = nearestRival(s, 280);
    return threat ? headingTo(s, threat) + Math.PI : forage(s);
  },

  hunter(s) {
    const prey = nearestRival(s, s.ai.skill.sight);
    if (!prey || s.segs.length < 1) return forage(s);
    const lead = Math.min(1.2, dist(s, prey) / CONFIG.SPEED) * CONFIG.SPEED + 80;
    return headingTo(s, {
      x: prey.x + Math.cos(prey.angle) * lead,
      y: prey.y + Math.sin(prey.angle) * lead,
    });
  },

  trapper(s) {
    const prey = s.segs.length >= 6 &&
      nearestRival(s, 450, o => o.segs.length < s.segs.length - 2);
    if (!prey) { const o = nearbyFood(s); return o ? headingTo(s, o) : roam(s); }
    const radius = Math.max(110, s.segs.length * SEG_SPACING / 8);
    const inward = Math.max(-0.8, Math.min(1.2, (dist(s, prey) - radius) / 150));
    return headingTo(s, prey) + s.ai.side * (Math.PI / 2 - inward);
  },
};

function thinkBot(s) {
  const ai = s.ai, { skill } = ai;
  let wanted = STYLES[ai.style](s) + (Math.random() - 0.5) * 2 * skill.wobble;
  if (ai.breakout > 0) wanted = ai.heading;

  if (Math.random() < skill.blunder) { s.desired = wanted; return; }

  let chosen = wanted, bestTime = -1;
  for (const off of OFFSETS) {
    const a = wanted + off * ai.side;
    const t = simulateTimeToDanger(s, a);
    if (t > bestTime) { bestTime = t; chosen = a; }
    if (t > skill.look) break;
  }
  s.desired = chosen;
}

function updateBot(s, dt) {
  const ai = s.ai;
  ai.windup = ai.windup * Math.exp(-dt / 4) + angleDiff(s.desired, s.angle) * Math.min(1, dt * CONFIG.TURN_RATE);
  if (ai.style !== 'coiler' && ai.style !== 'trapper' && Math.abs(ai.windup) > Math.PI * 2.5) {
    ai.windup = 0; ai.breakout = 1.5;
    ai.heading = Math.atan2(-s.y, -s.x) + (Math.random() - 0.5) * 2;
  }
  ai.breakout -= dt;
  ai.timer -= dt;
  if (ai.timer <= 0) { ai.timer = ai.skill.think; thinkBot(s); }
}

let state = 'title';
let timeLeft = 0;
let resultsLeft = 0;
const respawnQueue = [];

function startRound() {
  snakes.length = 0;
  orbs.length = 0;
  resetBanunuWait();
  paidOut = false;
  respawnQueue.length = 0;
  for (let i = 0; i < CONFIG.ORB_TARGET; i++) spawnNaturalOrb();
  spawnPlayer(gameImages);
  for (const bot of BOT_ROSTER) spawnBot(gameImages, bot);
  timeLeft = CONFIG.ROUND_SECONDS[settings.mode] || 0;
  state = 'playing';
  startScreen.hidden = resultsScreen.hidden = true;
  document.body.classList.remove('in-menu');
  timerEl.hidden = settings.mode === 'endless';
  menuBtn.hidden = settings.mode !== 'endless';
  updateTimer();
  updateHud();
}

let paidOut = true;
function cashOut(goop, place = -1) {
  if (paidOut) return 0;
  paidOut = true;
  const earned = Math.floor(goop / CONFIG.GOOP_PER_COIN) + (goop > 0 ? CONFIG.PLACE_COINS[place] || 0 : 0);
  settings.coins += earned;
  saveSettings();
  showCoins(earned);
  return earned;
}
function showCoins(earned = 0) {
  coinTotal.textContent = settings.coins;
  document.getElementById('shop-coins').textContent = settings.coins;
  coinEarned.textContent = earned ? `+${earned}` : '';
}

let menuShownAt = 0;
function showMenu() {
  if (net) return netQuitRound();
  if (state === 'playing') cashOut(player.goop);
  skinScreen.hidden = true;
  settingsScreen.hidden = true;
  state = 'title';
  menuShownAt = performance.now();
  resultsScreen.hidden = menuBtn.hidden = true;
  startScreen.hidden = false;
  document.body.classList.add('in-menu');
  if (document.activeElement) document.activeElement.blur();
}

function endRound() {
  state = 'results';
  resultsLeft = CONFIG.RESULTS_SECONDS;
  const goopOf = (s) => s && s.alive ? s.goop : 0;
  const entries = [
    { name: player.name, me: true, head: player.sprites.head, goop: goopOf(player) },
    ...BOT_ROSTER.map(b => ({ name: b.name, head: b.sprites.head, goop: goopOf(snakes.find(s => s.bot === b)) })),
  ];
  entries.sort((a, b) => b.goop - a.goop);

  const earned = cashOut(goopOf(player), entries.findIndex(e => e.me));
  roundCoins.textContent = `+${earned}`;

  drawPodium(entries.slice(0, 3));
  menuBtn.hidden = true;
  resultsScreen.hidden = false;
}

function drawPodium(top) {
  podium.innerHTML = '';
  top.forEach((e, i) => {
    const li = document.createElement('li');
    li.className = `place-${i + 1}${e.me ? ' me' : ''}`;
    const head = document.createElement('canvas');
    head.width = e.head.width; head.height = e.head.height;
    head.getContext('2d').drawImage(e.head, 0, 0);
    li.append(head);
    for (const [cls, text] of [['p-name', e.name], ['p-goop', `${e.goop} goop`], ['p-block', ['1st', '2nd', '3rd'][i]]]) {
      const el = document.createElement('span');
      el.className = cls; el.textContent = text;
      li.append(el);
    }
    podium.append(li);
  });
}

function updateTimer() {
  const t = Math.ceil(timeLeft);
  timerEl.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  timerEl.classList.toggle('low', t <= 10);
}

function update(dt) {
  if (net) return;
  if (state === 'title') return;
  if (state === 'results') {
    resultsLeft -= dt;
    nextRoundEl.textContent = Math.max(1, Math.ceil(resultsLeft));
    if (resultsLeft <= 0) startRound();
    return;
  }
  if (settings.mode !== 'endless') {
    timeLeft = Math.max(0, timeLeft - dt);
    updateTimer();
    if (timeLeft === 0) { endRound(); return; }
  }
  stepWorld(dt);
  if (player && !player.alive) showMenu();
}

function stepWorld(dt) {
  for (let i = respawnQueue.length - 1; i >= 0; i--) {
    if ((respawnQueue[i].wait -= dt) <= 0) spawnBot(gameImages, respawnQueue.splice(i, 1)[0].bot);
  }

  updateBanunu(dt);

  if (player && player.alive && state === 'playing') {
    player.desired = Math.atan2(pointer.y - canvas.height / 2, pointer.x - canvas.width / 2);
  }
  for (const s of snakes) if (s.alive && s.ai) updateBot(s, dt);

  for (const s of snakes) {
    if (!s.alive) continue;
    moveSnake(s, dt);
    s.eating = Math.max(0, (s.eating || 0) - dt);
    eatOrbs(s);
  }

  const dying = [];
  for (const s of snakes) {
    if (!s.alive) continue;
    if (!noseSolid(s)) { dying.push([s, 'You hit the edge of the map!']); continue; }
    const reason = hitTest(s, s.x, s.y);
    if (reason) dying.push([s, reason]);
  }
  for (const [s, reason] of dying) killSnake(s, reason);

  let dropped = 0;
  for (let i = orbs.length - 1; i >= 0; i--) {
    if (!orbs[i].natural && orbs[i].key !== 'banunu' && ++dropped > CONFIG.MAX_DROPPED_ORBS) orbs.splice(i, 1);
  }

  for (let i = snakes.length - 1; i >= 0; i--) if (!snakes[i].alive) snakes.splice(i, 1);
  let naturalCount = 0;
  for (const o of orbs) if (o.natural) naturalCount++;
  for (let i = 0; i < 6 && naturalCount < CONFIG.ORB_TARGET; i++, naturalCount++) spawnNaturalOrb();
}

const camera = { x: 0, y: 0 };

function updateCamera() {
  if (player && player.alive) {
    camera.x = Math.round(player.x - canvas.width / 2);
    camera.y = Math.round(player.y - canvas.height / 2);
  }
}

function drawFloor(images) {
  const i0 = Math.floor(camera.x / TILE), i1 = Math.floor((camera.x + canvas.width) / TILE);
  const j0 = Math.floor(camera.y / TILE), j1 = Math.floor((camera.y + canvas.height) / TILE);
  const edge = CONFIG.EDGE_COLOR;
  const E = 4;

  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      if (!tileSolid(i, j)) continue;
      const x = i * TILE - camera.x, y = j * TILE - camera.y;
      ctx.drawImage(images.floor, x, y, TILE, TILE);
      if (edge) {
        ctx.fillStyle = edge;
        if (!tileSolid(i, j - 1)) ctx.fillRect(x, y, TILE, E);
        if (!tileSolid(i, j + 1)) ctx.fillRect(x, y + TILE - E, TILE, E);
        if (!tileSolid(i - 1, j)) ctx.fillRect(x, y, E, TILE);
        if (!tileSolid(i + 1, j)) ctx.fillRect(x + TILE - E, y, E, TILE);
      }
    }
  }
}

function drawOrbs(images) {
  const S = CONFIG.SCALE;
  for (const o of orbs) {
    const img = images[o.key];
    const w = img.width * S, h = img.height * S;
    const x = o.x - camera.x, y = o.y - camera.y;
    if (x < -w || y < -h || x > canvas.width + w || y > canvas.height + h) continue;
    ctx.drawImage(img, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
  }
}

function drawSprite(img, x, y, angle) {
  const w = img.width * CONFIG.SCALE, h = img.height * CONFIG.SCALE;
  const sx = x - camera.x, sy = y - camera.y;
  if (sx < -w || sy < -w || sx > canvas.width + w || sy > canvas.height + w) return;
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.rotate(angle);
  if (Math.cos(angle) < 0) ctx.scale(1, -1);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawSnake(s) {
  for (let i = s.segs.length - 1; i >= 0; i--) {
    const g = s.segs[i];
    drawSprite(s.sprites.body, g.x, g.y, g.angle);
  }
  drawSprite(s.eating > 0 ? s.sprites.headEat : s.sprites.head, s.x, s.y, s.angle);
}

function drawName(s) {
  const x = Math.round(s.x - camera.x), y = Math.round(s.y - camera.y - 38);
  if (x < -100 || y < -20 || x > canvas.width + 100 || y > canvas.height + 20) return;
  ctx.font = '16px PixelFont, monospace';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#000';
  ctx.strokeText(s.name, x, y);
  ctx.fillStyle = s.isPlayer ? '#fdf300' : '#ffffff';
  ctx.fillText(s.name, x, y);
}

function render(images) {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = CONFIG.BG_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  updateCamera();
  drawFloor(images);
  drawOrbs(images);
  for (const s of snakes) if (s.alive && !s.isPlayer) drawSnake(s);
  if (player && player.alive) drawSnake(player);
  for (const s of snakes) if (s.alive) drawName(s);
  drawMinimap();
}

const minimap = document.getElementById('minimap');
const mmCtx = minimap.getContext('2d');
minimap.width = N * 2;
minimap.height = N * 2;
const mmBase = document.createElement('canvas');
mmBase.width = N * 2;
mmBase.height = N * 2;
{
  const g = mmBase.getContext('2d');
  g.fillStyle = '#6b6b6b';
  for (const t of solidTiles) g.fillRect(t.i + N, t.j + N, 1, 1);
}

function drawMinimap() {
  mmCtx.clearRect(0, 0, minimap.width, minimap.height);
  mmCtx.drawImage(mmBase, 0, 0);
  if (player && player.alive) {
    const mx = Math.floor(player.x / TILE) + N, my = Math.floor(player.y / TILE) + N;
    mmCtx.fillStyle = '#000';
    mmCtx.fillRect(mx - 2, my - 2, 5, 5);
    mmCtx.fillStyle = '#fdf300';
    mmCtx.fillRect(mx - 1, my - 1, 3, 3);
  }
}

const lbList = document.getElementById('lb-list');
const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-btn');
const resultsScreen = document.getElementById('results-screen');
const podium = document.getElementById('podium');
const nextRoundEl = document.getElementById('next-round');
const timerEl = document.getElementById('timer');

function escapeText(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function updateHud() {
  const ranked = snakes.filter(s => s.alive).sort((a, b) => b.goop - a.goop);
  const top = ranked.slice(0, 10);
  let html = '';
  const row = (rank, s) =>
    `<li class="${s.isPlayer ? 'me' : ''}"><span class="lb-name">${rank}. ${escapeText(s.name)}</span><span>${s.goop}</span></li>`;
  top.forEach((s, i) => { html += row(i + 1, s); });
  if (player && player.alive && !top.includes(player)) {
    html += '<li class="gap">...</li>' + row(ranked.indexOf(player) + 1, player);
  }
  lbList.innerHTML = html;

}

const nameInput = document.getElementById('name-input');
const skinList = document.getElementById('skin-list');
const modeButtons = [...document.querySelectorAll('#mode-list button')];
const menuBtn = document.getElementById('menu-btn');
const skinScreen = document.getElementById('skin-screen');
const settingsScreen = document.getElementById('settings-screen');
const coinTotal = document.getElementById('coin-total');
const coinEarned = document.getElementById('coin-earned');
const roundCoins = document.getElementById('round-coins');

nameInput.value = settings.name;
const notice = (text) => { const n = document.getElementById('notice'); n.textContent = text; n.hidden = !text; };
const nameError = document.getElementById('name-error');
function checkName() {
  const bad = isBlockedName(nameInput.value);
  nameError.hidden = !bad;
  nameInput.setAttribute('aria-invalid', bad);
  startBtn.disabled = bad || !gameImages;
  return !bad;
}
nameInput.addEventListener('input', () => {
  if (checkName()) { settings.name = nameInput.value; saveSettings(); }
});

function markChoices() {
  for (const b of skinList.children) {
    const { name, price } = SKINS.find(s => s.name === b.dataset.skin);
    const owned = ownsSkin(name);
    b.setAttribute('aria-pressed', name === settings.skin);
    b.setAttribute('aria-label', `${name} skin${owned ? '' : `, ${price} coins`}`);
    b.classList.toggle('locked', !owned);
    b.querySelector('.price').textContent = owned ? (name === settings.skin ? 'Using' : 'Owned') : `${price} coins`;
  }
  const preview = document.getElementById('skin-preview');
  const head = playerSkins[settings.skin].head;
  preview.width = head.width; preview.height = head.height;
  preview.getContext('2d').drawImage(head, 0, 0);
  for (const b of modeButtons) b.setAttribute('aria-pressed', b.dataset.mode === settings.mode);
}
for (const b of modeButtons) {
  b.addEventListener('click', () => { settings.mode = b.dataset.mode; saveSettings(); markChoices(); });
}

let buying = null;
const skinMessage = (text) => { document.getElementById('skin-message').textContent = text; };
function pickSkin({ name, price }) {
  if (!ownsSkin(name)) {
    if (settings.coins < price) {
      buying = null;
      return skinMessage(`You need ${price - settings.coins} more coins for ${name}.`);
    }
    if (buying !== name) {
      buying = name;
      return skinMessage(`Click ${name} again to buy it for ${price} coins.`);
    }
    settings.coins -= price;
    settings.owned.push(name);
    showCoins();
  }
  buying = null;
  skinMessage('');
  settings.skin = name;
  saveSettings();
  markChoices();
}

function buildSkins(images) {
  if (!ownsSkin(settings.skin)) settings.skin = 'Yellow';
  for (const skin of SKINS) {
    const { name, art } = skin;
    const part = (own, base) => art ? images[`${art}_${own}`] : images[base];
    const sprites = { head: part('head', 'head'), headEat: part('eat', 'headEat'), body: part('body', 'body') };
    playerSkins[name] = sprites;

    const b = document.createElement('button');
    b.type = 'button';
    b.title = name;
    b.dataset.skin = name;
    const c = document.createElement('canvas');
    c.width = sprites.head.width; c.height = sprites.head.height;
    c.getContext('2d').drawImage(sprites.head, 0, 0);
    const label = document.createElement('span');
    label.className = 'price';
    const lock = new Image();
    lock.src = 'assets/lock.png';
    lock.alt = '';
    lock.className = 'lock';
    b.append(c, label, lock);
    b.addEventListener('click', () => pickSkin(skin));
    skinList.append(b);
  }
  markChoices();
}

const booting = () => !!document.getElementById('boot');
function pressStart() {
  if (net || startBtn.disabled || state !== 'title' || !gameImages || booting() || !skinScreen.hidden || !settingsScreen.hidden || startScreen.hidden) return;
  if (!checkName()) return;
  if (performance.now() - menuShownAt < 500) return;
  nameInput.blur();
  findMatch(settings.mode);
}
startBtn.addEventListener('click', pressStart);
const openSkins = (open) => { buying = null; skinMessage(''); skinScreen.hidden = !open; startScreen.hidden = open; };
document.getElementById('skins-btn').addEventListener('click', () => openSkins(true));
document.getElementById('skins-back-btn').addEventListener('click', () => openSkins(false));
const openSettings = (open) => { settingsScreen.hidden = !open; startScreen.hidden = open; };
document.getElementById('settings-btn').addEventListener('click', () => openSettings(true));
document.getElementById('settings-back-btn').addEventListener('click', () => openSettings(false));

// Background music (loops forever). Volume is saved in settings.volume (0-100).
const music = new Audio('assets/music/Coconut_Phase.mp3');
music.loop = true;
music.preload = 'auto';
const volumeInput = document.getElementById('volume-input');
const volumeValue = document.getElementById('volume-value');
if (typeof settings.volume !== 'number' || !isFinite(settings.volume)) settings.volume = 50;
settings.volume = Math.max(0, Math.min(100, Math.round(settings.volume)));

function applyVolume() {
  music.volume = (settings.volume / 100) ** 2;
  volumeInput.value = settings.volume;
  volumeValue.textContent = `${settings.volume}%`;
  volumeInput.setAttribute('aria-valuetext', `${settings.volume}%`);
}
function startMusic() {
  if (!music.paused || settings.volume === 0 || document.getElementById('boot')) return;
  music.play().catch(() => {});
}
volumeInput.addEventListener('input', () => {
  settings.volume = +volumeInput.value;
  applyVolume();
  saveSettings();
  startMusic();
});
applyVolume();
// Browsers block autoplay until the player interacts, so retry on the first click/key/tap.
document.addEventListener('boot:complete', startMusic);
for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, startMusic);
startMusic();

showCoins();
menuBtn.addEventListener('click', showMenu);
document.getElementById('results-menu-btn').addEventListener('click', showMenu);
window.addEventListener('keydown', e => {
  if (e.code === 'Escape') {
    if (net && state === 'title') return netQuitRound();
    if (state !== 'title') showMenu(); else if (!skinScreen.hidden) openSkins(false); else if (!settingsScreen.hidden) openSettings(false);
    return;
  }
  const free = e.target === document.body;
  const enterInName = e.target === nameInput && e.key === 'Enter';
  if (state === 'title' && !e.repeat && (enterInName || (free && (e.code === 'Space' || e.code === 'Enter')))) {
    e.preventDefault();
    pressStart();
  }
});

let gameImages = null;

window.gameReady = Promise.all([
  loadImages(ASSET_PATHS),
  document.fonts ? document.fonts.load('16px PixelFont').catch(() => {}) : Promise.resolve(),
]).then(([images]) => {
  gameImages = images;
  for (let i = 0; i < CONFIG.ORB_TARGET; i++) spawnNaturalOrb();
  buildSkins(images);
  checkName();

  let last = performance.now();
  let hudTimer = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    update(dt);
    render(images);
    hudTimer -= dt;
    if (hudTimer <= 0) { hudTimer = 0.25; updateHud(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}).catch(err => {
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  ctx.fillText(err.message + ' (run via a local server, not file://)', 20, 40);
  console.error(err);
});
