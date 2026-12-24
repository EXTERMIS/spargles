
const CONFIG = {
  SCALE: 2,
  ARENA_TILE_RADIUS: 38,
  SPEED: 200,
  SLOWDOWN_PER_SEGMENT: 0.008,
  MIN_SPEED_FRACTION: 0.85,
  BOOST_MULT: 1.6,
  BOOST_GOOP_PER_SEC: 10,
  TURN_RATE: 3.0,
  GOOP_FIRST_SEGMENT: 5,
  GOOP_STEP_PER_SEGMENT: 10,
  HIT_RADIUS: 19,
  SELF_SKIP: 2,
  ORB_TARGET: 520,
  ROUND_SECONDS: { timed1: 60, timed3: 180, timed5: 300, rvb: 180, small: 180 },
  SMALL_ENDLESS_COINS_PER: 2,
  SMALL_ENDLESS_KILL_MULT: 0.5,
  DROPPED_GOOP_SECONDS: 15,
  SEGMENT_GRACE_SECONDS: 2.5,
  SEGMENT_GRACE_ALPHA: 0.35,
  SMALL_TILE_RADIUS: 16,
  SMALL_SNAKES: 10,
  SMALL_ORB_TARGET: 120,
  SMALL_BANUNU_COUNT: 2,
  RVB_SNAKES: 30,
  BANUNU_GOOP: 50,
  CENTER_BIAS: 0.8,
  BANUNU_WAIT: [7, 14],
  BANUNU_COUNT: 5,
  FOV_START: 0.8,
  FOV_MAX: 1.15,
  FOV_MAX_SEGMENTS: 15,
  GOOP_PULL_RADIUS: 85,
  GOOP_PULL_SPEED: 550,
  GOOP_PER_COIN: 10,
  TEAM_WIN_COINS: 50,
  KILL_COINS_PER_100: 2,
  ENDLESS_COINS_PER: 3,
  PLACE_COINS: [100, 50, 25],
  EAT_FACE_SECONDS: 0.25,
  RESULTS_SECONDS: 10,
  BOT_RESPAWN_MS: 3000,
  PLAYER_NAME: 'Freedom',
  GOOP_PASS_TOTAL: 30,
  MAX_DROPPED_ORBS: 1200,
  BG_COLOR: '#0d0b12',
  EDGE_COLOR: '#fdf300',
  FLOOR_TINT_STRENGTH: 0.05,
  OUTSIDE_TINT: 'rgba(0, 0, 0, 0.78)',
};

const isEndless = (mode) => mode === 'endless' || mode === 'smallendless';
const isSmallMode = (mode) => mode === 'small' || mode === 'smallendless';

const ORB_COLORS = ['pink', 'cyan', 'lime', 'orange', 'purple', 'red', 'blue', 'white'];
const ORB_SIZES = [
  { name: 'small',  value: 1, weight: 60 },
  { name: 'medium', value: 2, weight: 30 },
  { name: 'large',  value: 4, weight: 10 },
];

const THEMES = [
  { id: 'default', name: 'Default', price: 0, primary: '#25222e', accent: '#fdf300', bg: '#0d0b12' },
  { id: 'radioactive', name: 'Radioactive Goop', price: 120, primary: '#1d5c2a', accent: '#b6ff1f' },
  { id: 'evil', name: 'EVIL zone', price: 200, primary: '#1d1519', accent: '#ff2e43', bg: '#080507' },
  { id: 'calm', name: 'Calm :D', price: 120, primary: '#23497a', accent: '#8fd4ff' },
  { id: 'cheese', name: 'Cheese', price: 120, primary: '#8f4a00', accent: '#ffd633' },
  { id: 'pink', name: 'Pink :3', price: 120, primary: '#8c2a63', accent: '#ff9ed6' },
  { id: 'grape', name: 'Grape Soda', price: 150, primary: '#4b2585', accent: '#d8a6ff' },
  { id: 'mint', name: 'Mint Choco', price: 150, primary: '#4a2f22', accent: '#8dffcf' },
  { id: 'vapor', name: 'Public Pool', price: 240, primary: '#3a1f73', accent: '#3df5ff' },
  { id: 'ghost', name: 'Ghost', price: 300, primary: '#3f4450', accent: '#f2f5ff' },
  { id: 'lava', name: 'Lava Lamp', price: 180, primary: '#5c1a4a', accent: '#ff8a1f' },
  { id: 'swamp', name: 'green 4 an amzing rzn', price: 150, primary: '#4a4a1c', accent: '#d9cf6a' },
  { id: 'cotton', name: 'Cotton Candy', price: 180, primary: '#2f5580', accent: '#ffb3e6' },
  { id: 'cherry', name: 'Cherry Cola', price: 180, primary: '#6a1224', accent: '#ffe0bd' },
  { id: 'midnight', name: 'Chuck E Cheese', price: 240, primary: '#141b4d', accent: '#ffab1a' },
  { id: 'melon', name: 'Watermelon', price: 150, primary: '#1f5a3a', accent: '#ff5c70' },
  { id: 'ketchup', name: 'Ketchup & Mustard', price: 150, primary: '#9c1c12', accent: '#ffc400' },
  { id: 'toothpaste', name: 'Toothpaste', price: 180, primary: '#0f6b6b', accent: '#e8fffb' },
  { id: 'cone', name: 'Traffic Cone', price: 180, primary: '#37383c', accent: '#ff6a00' },
  { id: 'pbj', name: 'PB & J', price: 180, primary: '#56265c', accent: '#e8ac62' },
  { id: 'banana', name: 'Banana Milk', price: 180, primary: '#6b5326', accent: '#fff2a8' },
  { id: 'blueprint', name: 'Blueprint', price: 210, primary: '#1038a8', accent: '#ffffff' },
  { id: 'hacker', name: 'Hacker Mode', price: 240, primary: '#06220f', accent: '#00ff66', bg: '#000000' },
  { id: 'carpet', name: 'Zub Wrold', price: 300, primary: '#24104f', accent: '#ff3df2' },
  { id: 'gold', name: 'Solid Gold', price: 600, primary: '#5c4300', accent: '#ffcf40' },
  { id: 'rainbow', name: 'Rainbow :DD', price: 400, primary: '#2b2140', accent: '#ffe600', colors: ['#ff3030', '#ff8c00', '#ffe600', '#22c55e', '#2f7bff', '#a24bff'] },
  { id: 'bi', name: 'Halo CE lighting according to twitter', price: 240, primary: '#0038a8', accent: '#ff5fae', colors: ['#d60270', '#9b4f96', '#0038a8'] },
  { id: 'blahaj', name: 'Blåhaj', price: 240, primary: '#23607d', accent: '#f5a9b8', colors: ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8'] },
  { id: 'voyager', name: 'Chaos Controller', price: 300, primary: '#464646', accent: '#ff9d00', bg: '#000000', colors: ['#ff0000', '#ff6a00', '#ff9d00', '#ffd900'] },
  { id: 'miku', name: 'Miku', price: 240, primary: '#1f5e63', accent: '#39e6da', colors: ['#39c5bb', '#39e6da', '#373b44', '#e12885'], border: ['#39c5bb', '#39e6da', '#e12885', '#39e6da'] },
  { id: 'gumi', name: 'Gumi', price: 240, primary: '#3d6318', accent: '#ff9a2e', colors: ['#8fd630', '#c2f24a', '#ff8c1a', '#ffd21f'] },
  { id: 'teto', name: 'Teto', price: 240, primary: '#4a3a44', accent: '#ff4d6a', colors: ['#d9334c', '#ff4d6a', '#5a5560', '#24202a'], border: ['#d9334c', '#ff4d6a', '#ff9db0', '#ff4d6a'] },
  { id: 'kagamine', name: 'Kagamine', price: 240, primary: '#3a3836', accent: '#ffd91f', colors: ['#ffd91f', '#fff3a0', '#ff9a1f', '#222222'], border: ['#ffd91f', '#fff3a0', '#ff9a1f', '#ffffff'] },
  { id: 'spargles', name: 'Spargles', price: 240, primary: '#1a0f26', accent: '#b77bff', colors: ['#000000', '#ffffff', '#8b2fd6'] },
  { id: 'Moneybags', name: 'Mr. Moneybags', price: 1000000, primary: '#00ac39', accent: '#3cff00', colors: ['#346e19', '#1a6d5ba1', '#1d6116'] },
];

const GOOP_PASS = Array.from({ length: CONFIG.GOOP_PASS_TOTAL }, (_, i) => ({ price: 50 * (i + 1), name: null, art: null }));
[
  { theme: 'banana' }, { skin: 'Classic' }, { name: 'Shades', art: 'shades' },
  { name: 'Wee Wee Bug', art: 'weeweebug' },
  { theme: 'cone' }, { name: 'Soapy', art: 'soapy' },
  { theme: 'mint' }, { name: 'Soldier', art: 'soldier' }, { name: 'Greenscale', art: 'greenscale' }, { name: 'Royal', art: 'royal' },
  { theme: 'ghost' }, { name: 'Mutated', art: 'mutated' }, { name: 'Cyber', art: 'cyber' },
  { theme: 'spargles' }, { name: 'Gas Mask', art: 'gasmask' }, { name: 'Red vs Blue', art: 'redvsblue' }, { name: 'Money Pants McGold', art: 'moneypantsmcgold' },
  { theme: 'gold' }, { name: 'Water Balloon', art: 'waterballoon', end: 1, solo: 1 }, { name: 'Robert', art: 'robert' },
  { theme: 'rainbow' }, { name: 'B.E.A.T', art: 'beat', end: 2, solo: 2 },
  { theme: 'voyager' },
  { name: 'Chaos Classic', art: 'chaosclassic' }, { name: 'Chaos Soldier', art: 'chaossoldier' },
  { name: 'Chaos Gas Mask', art: 'chaosgasmask' }, { name: 'Chaos Money Pants McGold', art: 'chaosmoneypantsmcgold' },
  { name: 'Chaos Robert', art: 'chaosrobert' }, { skin: 'Corrupt Voyager' },
  { name: 'Toxic Corrupt Voyager', art: 'toxiccorruptvoyager' },
].forEach((reward, tier) => Object.assign(GOOP_PASS[tier], reward));
const ASSET_PATHS = {
  floor: 'assets/floor.png',
  outside: 'assets/outside.png',
  banunu: 'assets/banunu.png',
  head: 'assets/head.png',
  headEat: 'assets/head_eat.png',
  body: 'assets/body.png',
};
for (const art of ['green', 'blue', 'red', 'pink', 'orange', 'purple', 'cyan', 'lime', 'brown', 'white', 'naynay', 'bee', 'classic', 'extreme', 'musicbox', '404', 'voyager', ...GOOP_PASS.filter(t => t.art).map(t => t.art)]) for (const part of ['head', 'eat', 'body']) {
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
GOOP_PASS.forEach((t, tier) => { if (t.art) SKINS.push({ name: t.name, art: t.art, end: t.end, solo: t.solo, tier }); });
GOOP_PASS.forEach(({ skin, theme }, tier) => {
  const item = skin ? SKINS.find(s => s.name === skin) : THEMES.find(t => t.id === theme);
  if (item) item.tier = tier;
});
const frameKeys = (s, part) => Array.from({ length: s[part] || 0 }, (_, i) => `${s.art}_${part}${i + 1}`);
for (const s of SKINS) {
  for (const key of [...frameKeys(s, 'end'), ...frameKeys(s, 'solo'), ...(s.solo ? [`${s.art}_soloeat`] : [])]) {
    ASSET_PATHS[key] = `assets/skins/${key}.png`;
  }
}
const FRAME_MS = 150;
const frameOf = (img) => Array.isArray(img) ? img[Math.floor(performance.now() / FRAME_MS) % img.length] : img;
const DEFAULT_BINDS = { chat: 'Enter', boost: 'Shift' };
const settings = { name: '', skin: 'Yellow', mode: 'timed3', coins: 0, owned: [], passDone: 0, binds: { ...DEFAULT_BINDS } };
try { Object.assign(settings, JSON.parse(localStorage.getItem('goopSettings'))); } catch (e) {}
function saveSettings() {
  try { localStorage.setItem('goopSettings', JSON.stringify(settings)); } catch (e) {}
}
if (!isEndless(settings.mode) && !CONFIG.ROUND_SECONDS[settings.mode]) settings.mode = 'timed3';
if (!Array.isArray(settings.owned)) settings.owned = [];
{
  const b = settings.binds && typeof settings.binds === 'object' ? settings.binds : {};
  const ok = (v) => typeof v === 'string' && /^[A-Za-z0-9]{1,24}$/.test(v);
  settings.binds = { chat: ok(b.chat) ? b.chat : DEFAULT_BINDS.chat, boost: ok(b.boost) ? b.boost : DEFAULT_BINDS.boost };
  if (settings.binds.chat === settings.binds.boost) settings.binds = { ...DEFAULT_BINDS };
}
settings.passDone = Math.max(0, Math.min(CONFIG.GOOP_PASS_TOTAL, Math.floor(+settings.passDone) || 0));
if (settings.passOrder !== 4) {
  const named = (start, names) => names.map((name, i) => [start + i, name]);
  let oldSkins, oldThemes;
  if (settings.passOrder === 3) {
    oldSkins = named(23, ['Toxic Corrupt Voyager', 'Chaos Classic', 'Chaos Soldier', 'Chaos Gas Mask', 'Chaos Money Pants McGold', 'Chaos Robert', 'Chaos Controller']);
    oldThemes = [];
  } else if (settings.passOrder === 2) {
    oldSkins = [[1, 'Classic'], [2, 'Shades'], [4, 'Soapy'], [6, 'Greenscale'], [7, 'Royal'], [9, 'Cyber'], [11, 'Gas Mask'],
      [12, 'Money Pants McGold'], [14, 'Water Balloon'], [16, 'B.E.A.T'], [18, 'Chaos Controller']];
    oldThemes = [[0, 'banana'], [3, 'cone'], [5, 'mint'], [8, 'ghost'], [10, 'spargles'], [13, 'gold'], [15, 'rainbow'], [17, 'voyager']];
  } else {
    oldSkins = [[4, 'Classic'], [9, 'Chaos Controller'], ...named(10, ['Shades', 'Soapy', 'Greenscale', 'Royal', 'Cyber', 'Gas Mask',
      'Money Pants McGold', 'Water Balloon', 'B.E.A.T'])];
    oldThemes = [[0, 'banana'], [1, 'cone'], [2, 'mint'], [3, 'ghost'], [5, 'spargles'], [6, 'gold'], [7, 'rainbow'], [8, 'voyager']];
  }
  const bought = (list) => list.filter(([tier]) => tier < settings.passDone).map(([, id]) => id);
  settings.owned = [...new Set([...settings.owned, ...bought(oldSkins)])];
  settings.ownedThemes = [...new Set([...(Array.isArray(settings.ownedThemes) ? settings.ownedThemes : []), ...bought(oldThemes)])];
  settings.passOrder = 4;
}
if (settings.skin === 'Chaos Controller') settings.skin = 'Corrupt Voyager';
settings.owned = [...new Set(settings.owned.map(n => n === 'Chaos Controller' ? 'Corrupt Voyager' : n))];
const ownsSkin = (name) => SKINS.some(s => s.name === name && (s.tier !== undefined ? settings.passDone > s.tier || settings.owned.includes(name) : !s.price || settings.owned.includes(name)));
const playerName = () => {
  const name = settings.name.trim();
  return name && !isBlockedName(name) ? name : CONFIG.PLAYER_NAME;
};
let playerSkins = {};

const canvas = document.getElementById('game');
let ctx = canvas.getContext('2d');
const world = document.createElement('canvas');
const worldCtx = world.getContext('2d');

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

function keyBindCode(e) {
  const c = e.code || '';
  return c.replace(/^(Shift|Control|Alt)(Left|Right)$/, '$1');
}
const mouseBindCode = (e) => e.button === 3 ? 'Mouse4' : e.button === 4 ? 'Mouse5' : null;
function bindLabel(code) {
  if (/^Mouse\d$/.test(code)) return 'Mouse ' + code.slice(5);
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  const names = { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\' };
  return names[code] || code.replace(/([a-z])([A-Z0-9])/g, '$1 $2');
}
for (const type of ['mousedown', 'mouseup', 'auxclick']) {
  window.addEventListener(type, (e) => { if (e.button === 3 || e.button === 4) e.preventDefault(); });
}

let boostHeld = false;
const isTyping = (t) => !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
window.addEventListener('keydown', (e) => { if (!isTyping(e.target) && keyBindCode(e) === settings.binds.boost) boostHeld = true; });
window.addEventListener('keyup', (e) => { if (keyBindCode(e) === settings.binds.boost) boostHeld = false; });
window.addEventListener('mousedown', (e) => { if (mouseBindCode(e) === settings.binds.boost) boostHeld = true; });
window.addEventListener('mouseup', (e) => { if (mouseBindCode(e) === settings.binds.boost) boostHeld = false; });
window.addEventListener('blur', () => { boostHeld = false; });

const TILE = 32 * CONFIG.SCALE;
let N = 0;
const solidRows = [];
const solidTiles = [];
function buildArena(radius) {
  N = radius;
  solidRows.length = solidTiles.length = 0;
  for (let j = -N; j < N; j++) {
    const row = [];
    for (let i = -N; i < N; i++) {
      const solid = Math.hypot(i + 0.5, j + 0.5) <= N;
      row.push(solid);
      if (solid) solidTiles.push({ i, j });
    }
    solidRows.push(row);
  }
}
buildArena(CONFIG.ARENA_TILE_RADIUS);
const isSmallArena = () => N === CONFIG.SMALL_TILE_RADIUS;
const orbTarget = () => isSmallArena() ? CONFIG.SMALL_ORB_TARGET : CONFIG.ORB_TARGET;

function tileSolid(i, j) {
  if (i < -N || i >= N || j < -N || j >= N) return false;
  return solidRows[j + N][i + N];
}
function solidAt(x, y) { return tileSolid(Math.floor(x / TILE), Math.floor(y / TILE)); }

function randomArenaPoint() {
  const t = solidTiles[Math.floor(Math.random() * solidTiles.length)];
  return { x: (t.i + 0.1 + Math.random() * 0.8) * TILE, y: (t.j + 0.1 + Math.random() * 0.8) * TILE };
}

function centerWeightedPoint() {
  let p;
  do p = randomArenaPoint();
  while (Math.random() < CONFIG.CENTER_BIAS * Math.hypot(p.x, p.y) / (N * TILE));
  return p;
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
  const p = centerWeightedPoint();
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
  const count = isSmallArena() ? CONFIG.SMALL_BANUNU_COUNT : CONFIG.BANUNU_COUNT;
  for (let n = 0; n < count; n++) {
    const p = centerWeightedPoint();
    orbs.push({ x: p.x, y: p.y, value: CONFIG.BANUNU_GOOP, key: 'banunu', natural: false });
  }
  resetBanunuWait();
}

const snakes = [];
let player = null;
let nextId = 1;

const BOT_NAMES = [
  'gooper', 'noob1', 'real person', 'qwertyuiop', 'chrom main', 'ur mom', 'cheeseman',
  'thepineappleman', 'kevinpromise', 'ethan camperwells', 'gumigumigumi', 'spargle',
  'greg heffley', 'MeeMeeMasher', 'MoneyBagMcGee', 'Ron Stoofs', ':3', 'JoyConDrift',
  'Mr. Mee Mee', 'G.L.I.T.C.H', 'MC Piggy', 'TVBox', 'V0YAG3R',
  'Little Billy', 'Little Timmy', 'goop man', 'Rookie',
  'Todd', 'Rob', 'getpwnednoob', 'ibxtoyrat', 'romanrat1974', 'wormwormwormworm',
  'iurftwqiupreg', '57340723', 'ppegrutwugre', 'sillycatXD', ':D', 'D:',
  'Kelston Morein', 'Tobias Foxtrot', 'BerdlyIsKool', 'KoolKidKeek', 'imthe13themblem?', 'ifureadthisusuck',
  'player', 'grrrr', 'gulpmaster9999', 'xXEpicGamerXx',
];

const BOT_ROSTER = [
  { style: 'grazer',    skill: 'easy' },
  { style: 'grazer',    skill: 'medium' },
  { style: 'drifter',   skill: 'easy' },
  { style: 'coiler',    skill: 'easy' },
  { style: 'glutton',   skill: 'medium' },
  { style: 'glutton',   skill: 'hard' },
  { style: 'scavenger', skill: 'medium' },
  { style: 'scavenger', skill: 'hard' },
  { style: 'coward',    skill: 'medium' },
  { style: 'hunter',    skill: 'hard' },
  { style: 'hunter',    skill: 'medium' },
  { style: 'trapper',   skill: 'hard' },
  { style: 'drifter',   skill: 'medium' },
  { style: 'coiler',    skill: 'medium' },
  { style: 'coward',    skill: 'easy' },
  { style: 'grazer',    skill: 'medium' },
  { style: 'drifter',   skill: 'hard' },
  { style: 'coiler',    skill: 'hard' },
  { style: 'glutton',   skill: 'easy' },
  { style: 'glutton',   skill: 'medium' },
  { style: 'scavenger', skill: 'easy' },
  { style: 'coward',    skill: 'hard' },
  { style: 'hunter',    skill: 'medium' },
  { style: 'hunter',    skill: 'easy' },
  { style: 'trapper',   skill: 'medium' },
  { style: 'glutton',   skill: 'hard' },
  { style: 'scavenger', skill: 'medium' },
  { style: 'hunter',    skill: 'hard' },
  { style: 'drifter',   skill: 'medium' },
];

function pickBotName() {
  const taken = new Set(snakes.map(s => s.name.toLowerCase()));
  if (typeof playerName === 'function') taken.add(playerName().toLowerCase());
  for (const q of respawnQueue) if (q.bot.name) taken.add(q.bot.name.toLowerCase());
  const free = BOT_NAMES.filter(n => !taken.has(n.toLowerCase()));
  const pool = free.length ? free : BOT_NAMES;
  return pool[Math.floor(Math.random() * pool.length)];
}

const BOT_BOOST = { MIN_GOOP: 20, SECONDS: 0.8 };
const BOT_CUT = { RANGE: 380, SECONDS: 1.6 };
const SKILLS = {
  easy:   { think: 0.28, look: 5,  margin: 4,  sight: 350, wobble: 0.35, blunder: 0.08, boost: 0.25, rest: 5,   cut: 0.2,  cutRest: 8 },
  medium: { think: 0.14, look: 9,  margin: 12, sight: 500, wobble: 0.12, blunder: 0.02, boost: 0.65, rest: 3,   cut: 0.45, cutRest: 6 },
  hard:   { think: 0.07, look: 14, margin: 16, sight: 700, wobble: 0,    blunder: 0,    boost: 0.95, rest: 2,   cut: 0.65, cutRest: 4.5 },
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
  const small = isSmallArena();
  const reach = small ? 0.7 : 0.55, headGap = small ? 300 : 400, bodyGap = small ? 180 : 300;
  let best = null, bestRoom = -Infinity;
  for (let attempt = 0; attempt < 40; attempt++) {
    const p = randomArenaPoint();
    if (Math.hypot(p.x, p.y) > N * TILE * reach) continue;
    let room = Infinity;
    for (const s of snakes) {
      if (!s.alive) continue;
      room = Math.min(room, Math.hypot(s.x - p.x, s.y - p.y) - headGap);
      for (const seg of s.segs) room = Math.min(room, Math.hypot(seg.x - p.x, seg.y - p.y) - bodyGap);
    }
    if (room >= 0) return p;
    if (room > bestRoom) { bestRoom = room; best = p; }
  }
  return best || randomArenaPoint();
}

const isTeamMode = () => (net ? net.mode : settings.mode) === 'rvb';
const TEAM_COLORS = { 1: [230, 55, 55], 2: [60, 110, 245] };
const TEAM_NAMES = { 1: 'Red', 2: 'Blue' };
const teamTag = (team) => TEAM_NAMES[team] ? ` (${TEAM_NAMES[team]})` : '';
const teamSprites = (sprites) => sprites;
function teamCounts() {
  const c = { 1: 0, 2: 0 };
  for (const s of snakes) if (s.alive && s.team) c[s.team]++;
  for (const r of respawnQueue) if (r.bot.team) c[r.bot.team]++;
  return c;
}
function smallerTeam() {
  const c = teamCounts();
  return c[1] === c[2] ? (Math.random() < 0.5 ? 1 : 2) : c[1] < c[2] ? 1 : 2;
}
function pickHumanTeam() {
  const humans = { 1: 0, 2: 0 };
  for (const s of snakes) if (s.alive && s.human && s.team) humans[s.team]++;
  return humans[1] !== humans[2] ? (humans[1] < humans[2] ? 1 : 2) : smallerTeam();
}

function createSnake({ name, isPlayer, goop, sprites, team }) {
  const p = findSafeSpawn();
  const s = {
    id: nextId++,
    name, isPlayer, team: team || 0,
    x: p.x, y: p.y,
    angle: Math.random() * Math.PI * 2,
    goop,
    alive: true,
    pts: [{ x: p.x, y: p.y }],
    segs: [],
    sprites,
    brain: isPlayer ? null : { timer: Math.random() * 0.1, desired: 0 },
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
  const team = isTeamMode() ? pickHumanTeam() : 0;
  player = createSnake({
    name: playerName(), isPlayer: true, goop: 0, team,
    sprites: teamSprites(playerSkins[settings.skin] || playerSkins.Yellow, team),
  });
  return player;
}

function botBrain(s, bot) {
  return { timer: Math.random() * 0.1, skill: SKILLS[bot.skill], style: bot.style, windup: 0, breakout: 0, boostFor: 0, boostWait: Math.random() * 3,
    prey: null, cutFor: 0, cutWait: Math.random() * 5,
    heading: s.angle, hold: 0, side: Math.random() < 0.5 ? 1 : -1 };
}

function randomSkin() {
  const weight = (s) => 1 / (s.price || (s.tier !== undefined ? 300 : 15));
  let roll = Math.random() * SKINS.reduce((sum, s) => sum + weight(s), 0);
  return (SKINS.find(s => (roll -= weight(s)) <= 0) || SKINS[0]).name;
}

function spawnBot(images, bot, name) {
  bot.name = name || pickBotName();
  bot.skin = randomSkin();
  bot.team = isTeamMode() ? smallerTeam() : 0;
  bot.sprites = teamSprites(playerSkins[bot.skin], bot.team);
  const s = createSnake({ name: bot.name, isPlayer: false, goop: 0, sprites: bot.sprites, team: bot.team });
  s.bot = bot;
  s.brain = botBrain(s, bot);
  return s;
}

function snakeSpeed(s) {
  const slow = Math.max(CONFIG.MIN_SPEED_FRACTION, 1 - segmentCount(s.goop) * CONFIG.SLOWDOWN_PER_SEGMENT);
  return CONFIG.SPEED * slow * (s.boostOn ? CONFIG.BOOST_MULT : 1);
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
  markFresh(s, segs);
  s.segs = segs;
}

// New segments are harmless for a few seconds. They join at the tail, so the fresh ones are always the last few.
// The host (or offline game) times them in s.grace; online guests are told the count in s.freshCount.
function markFresh(s, segs) {
  if (s.freshCount !== undefined) {
    segs.forEach((g, i) => { g.fresh = i >= segs.length - s.freshCount; });
    return;
  }
  const grace = s.grace || (s.grace = []);
  if (grace.length > segs.length) grace.length = segs.length;
  while (grace.length < segs.length) grace.push(CONFIG.SEGMENT_GRACE_SECONDS);
  segs.forEach((g, i) => { g.fresh = grace[i] > 0; });
}

function angleDiff(target, current) {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

function moveSnake(s, dt) {
  const maxTurn = CONFIG.TURN_RATE * dt;
  s.angle += Math.max(-maxTurn, Math.min(maxTurn, angleDiff(s.desired, s.angle)));
  s.boostOn = !!s.boosting && s.goop > 0;
  if (s.boostOn) {
    s.boostDebt = (s.boostDebt || 0) + CONFIG.BOOST_GOOP_PER_SEC * dt;
    const spent = Math.floor(s.boostDebt);
    if (spent > 0) { s.goop = Math.max(0, s.goop - spent); s.boostDebt -= spent; }
  }
  const speed = snakeSpeed(s);
  s.x += Math.cos(s.angle) * speed * dt;
  s.y += Math.sin(s.angle) * speed * dt;
  if (s.grace) s.grace = s.grace.map(t => Math.max(0, t - dt));
  updateTrail(s);
  rebuildSegments(s);
}

function eatOrbs(s, dt) {
  const reach = CONFIG.HIT_RADIUS + 16;
  const mx = s.x + Math.cos(s.angle) * CONFIG.HIT_RADIUS, my = s.y + Math.sin(s.angle) * CONFIG.HIT_RADIUS;
  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i];
    const d = Math.hypot(mx - o.x, my - o.y);
    if ((!o.by || !o.by.alive) && d < CONFIG.GOOP_PULL_RADIUS) o.by = s;
    if (o.by === s && d > 0) {
      const t = Math.min(1, CONFIG.GOOP_PULL_SPEED * dt / d);
      o.x += (mx - o.x) * t;
      o.y += (my - o.y) * t;
      o.moved = true;
    }
    const dx = o.x - s.x, dy = o.y - s.y;
    if (dx * dx + dy * dy < reach * reach) {
      s.goop += o.value;
      if (s === player) { bumpStat('gulped', o.value); playGulp(); }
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
  lastHitter = null;

  for (let i = CONFIG.SELF_SKIP; i < s.segs.length; i++) {
    if (s.segs[i].fresh) continue;
    const dx = s.segs[i].x - x, dy = s.segs[i].y - y;
    if (dx * dx + dy * dy < sum2) return 'You ran into your own body!';
  }
  for (const o of snakes) {
    lastHitter = o;
    if (o === s || !o.alive || (s.team && o.team === s.team)) continue;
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
      if (iAim && theyAim) return `You crashed head-on into ${o.name}!`;
    }
    for (const seg of o.segs) {
      if (seg.fresh) continue;
      dx = seg.x - x; dy = seg.y - y;
      if (dx * dx + dy * dy < sum2) return `You ran into ${o.name}'s body!`;
    }
  }
  return null;
}

let lastHitter = null;

function payKill(killer, victim) {
  if (!killer || !killer.human && killer !== player) return;
  const coins = victim.goop < 100 ? 1 : Math.floor(victim.goop / 100) * CONFIG.KILL_COINS_PER_100;
  if (killer !== player) return void net.kills.push([killer.human, coins]);
  addCoins(coins);
}

function addCoins(coins) {
  bumpStat('kills');
  if (currentMode() === 'smallendless') {
    // Keep the leftover half coin so two small kills still pay 1.
    const total = coins * CONFIG.SMALL_ENDLESS_KILL_MULT + (+settings.coinPart || 0);
    coins = Math.floor(total);
    settings.coinPart = total - coins;
  }
  settings.coins += coins;
  saveSettings();
  showCoins();
}

function killSnake(s, reason) {
  if (!s.alive) return;
  s.alive = false;
  turnToGoop(s);
  if (!s.isPlayer) burst(s);
  if (!(net && net.parked)) playDeath(s.x, s.y);
  if (net && net.isHost) net.deaths.push([Math.round(s.x), Math.round(s.y), s.id]);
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
    addOrb(x, y, size).life = CONFIG.DROPPED_GOOP_SECONDS;
    remaining -= size.value;
  }
}

const SIM_DT = 0.1;
const OFFSETS = [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2.0, -2.0, Math.PI];
const TURN_RADIUS = CONFIG.SPEED / CONFIG.TURN_RATE;

const headingTo = (s, p) => Math.atan2(p.y - s.y, p.x - s.x);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function simulateTimeToDanger(s, targetAngle) {
  const { look, margin } = s.brain.skill;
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
  const brain = s.brain;
  if ((brain.hold -= brain.skill.think) <= 0) {
    brain.hold = 1.5 + Math.random() * 2.5;
    brain.heading = s.angle + (Math.random() - 0.5) * 2;
  }
  if (Math.hypot(s.x, s.y) > N * TILE * 0.75) brain.heading = Math.atan2(-s.y, -s.x);
  return brain.heading;
}

const nearbyFood = (s) => bestOrb(s, s.brain.skill.sight, (o, d) => o.value / (d + 80));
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
    return o ? headingTo(s, o) : s.angle + s.brain.side * 0.8;
  },

  glutton(s) {
    const near = orbs.filter(o => dist(s, o) < s.brain.skill.sight);
    const o = bestOrb(s, s.brain.skill.sight, (o, d) => {
      let pile = 0;
      for (const p of near) if (Math.abs(p.x - o.x) < 90 && Math.abs(p.y - o.y) < 90) pile += p.value;
      return pile / (d + 150);
    });
    return o ? headingTo(s, o) : roam(s);
  },

  scavenger(s) {
    const o = bestOrb(s, s.brain.skill.sight * 2.2, (o, d) => o.natural ? 0 : o.value / (d + 200));
    return o ? headingTo(s, o) : forage(s);
  },

  coward(s) {
    const threat = nearestRival(s, 280);
    return threat ? headingTo(s, threat) + Math.PI : forage(s);
  },

  hunter(s) {
    const prey = nearestRival(s, s.brain.skill.sight);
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
    return headingTo(s, prey) + s.brain.side * (Math.PI / 2 - inward);
  },
};

function boostReason(s) {
  const { skill, style } = s.brain;
  const ahead = (p, spread) => Math.abs(angleDiff(headingTo(s, p), s.angle)) < spread;
  const rival = (o) => !(s.team && o.team === s.team);
  if (orbs.some(o => o.key === 'banunu' && dist(s, o) < skill.sight && ahead(o, 0.4))) return true;
  if (style === 'coward') return !!nearestRival(s, 220, rival);
  if (nearestRival(s, 150, o => rival(o) && Math.abs(angleDiff(headingTo(o, s), o.angle)) < 0.4)) return true;
  if (style !== 'hunter' && style !== 'trapper') return false;
  const prey = nearestRival(s, 350, rival);
  return !!prey && ahead({ x: prey.x + Math.cos(prey.angle) * 100, y: prey.y + Math.sin(prey.angle) * 100 }, 0.5);
}

function cutTarget(s) {
  const canCut = (o) => !(s.team && o.team === s.team) &&
    (s.x - o.x) * Math.cos(o.angle) + (s.y - o.y) * Math.sin(o.angle) > -60;
  return nearestRival(s, BOT_CUT.RANGE, o => (o.isPlayer || o.human) && canCut(o)) || nearestRival(s, BOT_CUT.RANGE, canCut);
}

function updateCut(s) {
  const brain = s.brain;
  if (brain.prey && (brain.cutFor <= 0 || !brain.prey.alive)) brain.prey = null;
  if (brain.prey || brain.cutWait > 0 || brain.style === 'coward' || !s.segs.length) return;
  const prey = cutTarget(s);
  if (!prey) return;
  brain.cutWait = brain.skill.cutRest;
  if (Math.random() < brain.skill.cut) { brain.prey = prey; brain.cutFor = BOT_CUT.SECONDS; }
}

function cutHeading(s, prey) {
  const lead = 110 + dist(s, prey) * 0.5;
  return headingTo(s, { x: prey.x + Math.cos(prey.angle) * lead, y: prey.y + Math.sin(prey.angle) * lead });
}

function thinkBot(s) {
  const brain = s.brain, { skill } = brain;
  updateCut(s);
  let wanted = (brain.prey ? cutHeading(s, brain.prey) : STYLES[brain.style](s)) + (Math.random() - 0.5) * 2 * skill.wobble;
  if (brain.breakout > 0) wanted = brain.heading;

  if (Math.random() < skill.blunder) { s.desired = wanted; brain.boostFor = 0; return; }

  let chosen = wanted, bestTime = -1;
  for (const off of OFFSETS) {
    const a = wanted + off * brain.side;
    const t = simulateTimeToDanger(s, a);
    if (t > bestTime) { bestTime = t; chosen = a; }
    if (t > skill.look) break;
  }
  s.desired = chosen;

  if (bestTime <= skill.look) brain.boostFor = 0;
  else if (brain.prey) brain.boostFor = Math.max(brain.boostFor, skill.think + 0.05);
  else if (brain.boostFor <= 0 && brain.boostWait <= 0 && boostReason(s)) {
    brain.boostWait = skill.rest;
    if (Math.random() < skill.boost) brain.boostFor = BOT_BOOST.SECONDS;
  }
}

function updateBot(s, dt) {
  const brain = s.brain;
  brain.windup = brain.windup * Math.exp(-dt / 4) + angleDiff(s.desired, s.angle) * Math.min(1, dt * CONFIG.TURN_RATE);
  if (brain.style !== 'coiler' && brain.style !== 'trapper' && Math.abs(brain.windup) > Math.PI * 2.5) {
    brain.windup = 0; brain.breakout = 1.5;
    brain.heading = Math.atan2(-s.y, -s.x) + (Math.random() - 0.5) * 2;
  }
  brain.breakout -= dt;
  brain.timer -= dt;
  brain.boostFor -= dt;
  brain.boostWait -= dt;
  brain.cutFor -= dt;
  brain.cutWait -= dt;
  if (brain.timer <= 0) { brain.timer = brain.skill.think; thinkBot(s); }
  s.boosting = brain.boostFor > 0 && s.goop > BOT_BOOST.MIN_GOOP;
}

let state = 'title';
let timeLeft = 0;
let resultsLeft = 0;
const respawnQueue = [];
let roundBots = BOT_ROSTER;

const snakeTotal = (mode) => mode === 'rvb' ? CONFIG.RVB_SNAKES : isSmallMode(mode) ? CONFIG.SMALL_SNAKES : BOT_ROSTER.length + 1;
const botOrder = (mode) => isSmallMode(mode) ? [...BOT_ROSTER].sort(() => Math.random() - 0.5) : BOT_ROSTER;

function setArena(mode) {
  const radius = isSmallMode(mode) ? CONFIG.SMALL_TILE_RADIUS : CONFIG.ARENA_TILE_RADIUS;
  if (radius === N) return;
  buildArena(radius);
  drawMapBase();
  snakes.length = orbs.length = respawnQueue.length = bursts.length = 0;
  player = null;
  camera.x = -Math.round(world.width / 2);
  camera.y = -Math.round(world.height / 2);
  for (let i = 0; i < orbTarget(); i++) spawnNaturalOrb();
}

function startRound() {
  setArena(settings.mode);
  stopVictory();
  snakes.length = 0;
  orbs.length = 0;
  resetBanunuWait();
  paidOut = false;
  respawnQueue.length = 0;
  for (let i = 0; i < orbTarget(); i++) spawnNaturalOrb();
  spawnPlayer(gameImages);
  roundBots = botOrder(settings.mode).slice(0, snakeTotal(settings.mode) - 1);
  for (const bot of roundBots) spawnBot(gameImages, bot);
  timeLeft = CONFIG.ROUND_SECONDS[settings.mode] || 0;
  state = 'playing';
  startScreen.hidden = resultsScreen.hidden = true;
  document.body.classList.remove('in-menu');
  timerEl.hidden = isEndless(settings.mode);
  menuBtn.hidden = !isEndless(settings.mode);
  updateTimer();
  updateHud();
}

let paidOut = true;
const teamWon = (totals, team) => !!(totals && team && totals[team - 1] > totals[2 - team]);
function cashOut(goop, place = -1, won = false) {
  if (player) recordBest(goop);
  if (paidOut) return 0;
  paidOut = true;
  if (goop > 0 && place >= 0 && place < 3) bumpStat(['first', 'second', 'third'][place]);
  if (won) bumpStat('teamWins');
  const mode = currentMode();
  const rate = mode === 'endless' ? CONFIG.ENDLESS_COINS_PER : mode === 'smallendless' ? CONFIG.SMALL_ENDLESS_COINS_PER : 1;
  const prizeSeconds = CONFIG.ROUND_SECONDS[mode === 'small' ? 'timed5' : mode] || 0;
  const prize = goop > 0 ? (CONFIG.PLACE_COINS[place] || 0) * prizeSeconds / CONFIG.ROUND_SECONDS.timed5 : 0;
  const earned = Math.floor(goop * rate / CONFIG.GOOP_PER_COIN) + Math.round(prize) + (won ? CONFIG.TEAM_WIN_COINS : 0);
  settings.coins += earned;
  saveSettings();
  showCoins(earned);
  return earned;
}
settings.stats = { first: 0, second: 0, third: 0, deaths: 0, kills: 0, gulped: 0, teamWins: 0, segments: 0, ...settings.stats };
settings.stats.played = { ...settings.stats.played };
let statsDirty = false, tracked = null;
function bumpStat(key, amount = 1) { settings.stats[key] = (+settings.stats[key] || 0) + amount; statsDirty = true; }
function trackStats() {
  if (state !== 'playing' || !player || !player.alive) return;
  const segs = segmentCount(player.goop);
  if (!tracked || tracked.snake !== player) {
    const mode = currentMode();
    settings.stats.played[mode] = (+settings.stats.played[mode] || 0) + 1;
    statsDirty = true;
    tracked = { snake: player, goop: player.goop, segs };
    return;
  }
  if (segs > tracked.segs) bumpStat('segments', segs - tracked.segs);
  if (net && !net.isHost && player.goop > tracked.goop) bumpStat('gulped', player.goop - tracked.goop);
  tracked.goop = player.goop;
  tracked.segs = segs;
}

if (!settings.best || typeof settings.best !== 'object') settings.best = {};
const currentMode = () => net ? net.mode : settings.mode;
function recordBest(goop) {
  const mode = currentMode();
  if (goop > (+settings.best[mode] || 0)) { settings.best[mode] = goop; saveSettings(); }
}

function showCoins(earned = 0) {
  coinTotal.textContent = settings.coins;
  document.getElementById('shop-coins').textContent = settings.coins;
  document.getElementById('theme-coins').textContent = settings.coins;
  document.getElementById('pass-coins').textContent = settings.coins;
  coinEarned.textContent = earned ? `+${earned}` : '';
}

let death = null;
const bursts = [];
function burst(s) {
  const parts = [
    { x: s.x, y: s.y, angle: s.angle, img: s.segs.length ? s.sprites.head : s.sprites.solo },
    ...s.segs.map((g, i) => ({ x: g.x, y: g.y, angle: g.angle, img: i === s.segs.length - 1 ? s.sprites.end : s.sprites.body })),
  ];
  const gap = Math.min(90, 1000 / parts.length);
  const b = { parts, gap, start: performance.now(), length: (parts.length - 1) * gap + 800 };
  bursts.push(b);
  return b;
}
function die() {
  bumpStat('deaths');
  cashOut(player.goop);
  state = 'dying';
  menuBtn.hidden = true;
  death = burst(player);
  if (player.alive) {
    if (!net) killSnake(player);
    else if (net.isHost) { removeHuman(net.id); net.wantFull = true; }
    else if (net.up) send(net.up, 'in', { t: 'quit' });
    player.alive = false;
  }
}

function drawDeath(images) {
  for (let j = bursts.length - 1; j >= 0; j--) {
    if (performance.now() - bursts[j].start >= bursts[j].length) bursts.splice(j, 1);
    else drawBurst(bursts[j], images);
  }
}

function drawBurst(b, images) {
  const t = performance.now() - b.start;
  for (let i = b.parts.length - 1; i >= 0; i--) {
    const p = b.parts[i], age = t - i * b.gap;
    if (age < 0) {
      drawSprite(p.img, p.x + Math.sin(t / 25 + i) * 2, p.y, p.angle);
      continue;
    }
    if (age > 500) continue;
    const k = age / 500, out = 60 * (1 - (1 - k) ** 2);
    for (let n = 0; n < 6; n++) {
      const img = images[`orb_${ORB_COLORS[(i + n) % ORB_COLORS.length]}_${ORB_SIZES[0].name}`];
      const size = img.width * CONFIG.SCALE * (1.6 - k * 1.4), a = n * Math.PI / 3 + i;
      ctx.drawImage(img, p.x + Math.cos(a) * out - camera.x - size / 2, p.y + Math.sin(a) * out - camera.y - size / 2, size, size);
    }
  }
}

function finishDeath() {
  if (state !== 'dying' || performance.now() - death.start < death.length) return;
  state = 'title';
  if (net) netQuitRound(); else showMenu();
}

let menuShownAt = 0;
function showMenu() {
  if (state === 'dying') return;
  if (state === 'playing' && player) return die();
  if (net && !net.parked) return netQuitRound();
  skinScreen.hidden = themeScreen.hidden = true;
  settingsScreen.hidden = true;
  passScreen.hidden = true;
  statsScreen.hidden = true;
  state = 'title';
  menuShownAt = performance.now();
  resultsScreen.hidden = menuBtn.hidden = true;
  startScreen.hidden = false;
  document.body.classList.add('in-menu');
  if (document.activeElement) document.activeElement.blur();
  stopVictory();
}

function endRound() {
  state = 'results';
  resultsLeft = CONFIG.RESULTS_SECONDS;
  const goopOf = (s) => s && s.alive ? s.goop : 0;
  const entries = [
    { name: player.name, me: true, head: player.sprites.head, goop: goopOf(player), team: player.team },
    ...roundBots.map(b => ({ name: b.name, head: b.sprites.head, goop: goopOf(snakes.find(s => s.bot === b)), team: b.team || 0 })),
  ];
  entries.sort((a, b) => b.goop - a.goop);
  setTeamResult(isTeamMode() ? teamTotals(entries) : null);

  const won = isTeamMode() && teamWon(teamTotals(entries), player.team);
  const earned = cashOut(goopOf(player), entries.findIndex(e => e.me), won);
  roundCoins.textContent = `+${earned}`;

  drawPodium(entries.slice(0, 5));
  playVictory();
  menuBtn.hidden = true;
  resultsScreen.hidden = false;
}

const teamTotals = (entries) => {
  const t = [0, 0];
  for (const e of entries) if (e.team) t[e.team - 1] += e.goop;
  return t;
};
function setTeamResult(totals) {
  const title = document.getElementById('results-title'), line = document.getElementById('team-result');
  if (!totals) { title.textContent = "Time's up!"; title.className = ''; line.hidden = true; return; }
  const [red, blue] = totals;
  title.textContent = red === blue ? "It's a tie!" : red > blue ? 'Red team wins!' : 'Blue team wins!';
  title.className = red === blue ? '' : red > blue ? 'team-red' : 'team-blue';
  line.innerHTML = `<span class="t-red">Red ${red}</span> &nbsp;-&nbsp; <span class="t-blue">Blue ${blue}</span>`;
  line.hidden = false;
}

function drawPodium(top) {
  podium.innerHTML = '';
  top.forEach((e, i) => {
    const li = document.createElement('li');
    li.className = `place-${i + 1}${e.me ? ' me' : ''}${e.team ? ` team-${TEAM_NAMES[e.team].toLowerCase()}` : ''}`;
    const head = document.createElement('canvas');
    head.width = e.head.width; head.height = e.head.height;
    head.getContext('2d').drawImage(e.head, 0, 0);
    li.append(head);
    for (const [cls, text] of [['p-name', e.name + teamTag(e.team)], ['p-goop', `${e.goop} goop`], ['p-block', ['1st', '2nd', '3rd', '4th', '5th'][i]]]) {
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
  countdown(t);
}

let lastTick = 0;
function countdown(t) {
  if (t > 10) { lastTick = 0; return; }
  if (t < 1 || t === lastTick || (state !== 'playing' && state !== 'dying')) return;
  lastTick = t;
  playCue(t > 3 ? 'tick' : 'tick_final', TICK_LEVEL);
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
  if (!isEndless(settings.mode) && state === 'playing') {
    timeLeft = Math.max(0, timeLeft - dt);
    updateTimer();
    if (timeLeft === 0) { endRound(); return; }
  }
  stepWorld(dt);
  if (state === 'playing' && player && !player.alive) showMenu();
}

function stepWorld(dt) {
  for (let i = respawnQueue.length - 1; i >= 0; i--) {
    if ((respawnQueue[i].wait -= dt) <= 0) spawnBot(gameImages, respawnQueue.splice(i, 1)[0].bot);
  }

  updateBanunu(dt);

  if (player && player.alive && state === 'playing') {
    player.desired = Math.atan2(pointer.y - canvas.height / 2, pointer.x - canvas.width / 2);
    player.boosting = boostHeld;
  }
  for (const s of snakes) if (s.alive && s.brain) updateBot(s, dt);

  for (const s of snakes) {
    if (!s.alive) continue;
    moveSnake(s, dt);
    s.eating = Math.max(0, (s.eating || 0) - dt);
    eatOrbs(s, dt);
  }

  const dying = [];
  for (const s of snakes) {
    if (!s.alive) continue;
    if (!noseSolid(s)) { dying.push([s, 'You hit the edge of the map!']); continue; }
    const reason = hitTest(s, s.x, s.y);
    if (reason) dying.push([s, reason, lastHitter]);
  }
  for (const [s, reason, killer] of dying) {
    if (killer && killer !== s) payKill(killer, s);
    killSnake(s, reason);
  }

  for (let i = orbs.length - 1; i >= 0; i--) {
    if (orbs[i].life !== undefined && (orbs[i].life -= dt) <= 0) orbs.splice(i, 1);
  }

  let dropped = 0;
  for (let i = orbs.length - 1; i >= 0; i--) {
    if (!orbs[i].natural && orbs[i].key !== 'banunu' && ++dropped > CONFIG.MAX_DROPPED_ORBS) orbs.splice(i, 1);
  }

  for (let i = snakes.length - 1; i >= 0; i--) if (!snakes[i].alive) snakes.splice(i, 1);
  let naturalCount = 0;
  for (const o of orbs) if (o.natural) naturalCount++;
  for (let i = 0; i < 6 && naturalCount < orbTarget(); i++, naturalCount++) spawnNaturalOrb();
}

const camera = { x: 0, y: 0 };
let fov = 1, fovOwner = null, fovTime = 0;

function updateFov() {
  const now = performance.now(), dt = Math.min((now - fovTime) / 1000, 0.1);
  fovTime = now;
  if (player && player.alive) {
    const grown = Math.min(1, segmentCount(player.goop) / CONFIG.FOV_MAX_SEGMENTS);
    const target = CONFIG.FOV_START + (CONFIG.FOV_MAX - CONFIG.FOV_START) * grown;
    fov = player === fovOwner ? fov + (target - fov) * Math.min(1, dt * 3) : target;
    fovOwner = player;
  } else if (state === 'title') fov = 1;
  const w = Math.round(canvas.width * fov), h = Math.round(canvas.height * fov);
  if (world.width !== w || world.height !== h) { world.width = w; world.height = h; }
}

function updateCamera() {
  if (player && player.alive) {
    camera.x = Math.round(player.x - world.width / 2);
    camera.y = Math.round(player.y - world.height / 2);
  }
}

function drawFloor(images) {
  const i0 = Math.floor(camera.x / TILE), i1 = Math.floor((camera.x + world.width) / TILE);
  const j0 = Math.floor(camera.y / TILE), j1 = Math.floor((camera.y + world.height) / TILE);
  const edge = CONFIG.EDGE_COLOR;
  const E = 4;

  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const x = i * TILE - camera.x, y = j * TILE - camera.y;
      if (!tileSolid(i, j)) {
        ctx.drawImage(images.outside, x, y, TILE, TILE);
        if (CONFIG.OUTSIDE_TINT) { ctx.fillStyle = CONFIG.OUTSIDE_TINT; ctx.fillRect(x, y, TILE, TILE); }
        continue;
      }
      ctx.drawImage(images.floor, x, y, TILE, TILE);
      if (CONFIG.FLOOR_TINT_STRENGTH && theme.id !== 'default') {
        ctx.globalAlpha = CONFIG.FLOOR_TINT_STRENGTH;
        ctx.fillStyle = theme.accent;
        ctx.fillRect(x, y, TILE, TILE);
        ctx.globalAlpha = 1;
      }
      if (edge) {
        const bands = theme.border || theme.colors;
        ctx.fillStyle = bands ? bands[Math.floor((Math.atan2(j + 0.5, i + 0.5) / (2 * Math.PI) + 0.5) * bands.length * 8) % bands.length] : edge;
        if (!tileSolid(i, j - 1)) ctx.fillRect(x, y, TILE, E);
        if (!tileSolid(i, j + 1)) ctx.fillRect(x, y + TILE - E, TILE, E);
        if (!tileSolid(i - 1, j)) ctx.fillRect(x, y, E, TILE);
        if (!tileSolid(i + 1, j)) ctx.fillRect(x + TILE - E, y, E, TILE);
        for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
          if (tileSolid(i + dx, j + dy) || !tileSolid(i + dx, j) || !tileSolid(i, j + dy)) continue;
          ctx.fillRect(dx > 0 ? x + TILE - E : x, dy > 0 ? y + TILE - E : y, E, E);
        }
      }
    }
  }
}

function drawOrbs(images) {
  const S = CONFIG.SCALE;
  for (const o of orbs) {
    const img = images[o.key];
    const w = img.width * S, h = img.height * S;
    if (o.px !== undefined) { o.px += (o.x - o.px) * 0.3; o.py += (o.y - o.py) * 0.3; }
    const x = (o.px ?? o.x) - camera.x, y = (o.py ?? o.y) - camera.y;
    if (x < -w || y < -h || x > world.width + w || y > world.height + h) continue;
    ctx.drawImage(img, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
  }
}

function drawSprite(img, x, y, angle) {
  img = frameOf(img);
  const w = img.width * CONFIG.SCALE, h = img.height * CONFIG.SCALE;
  const sx = x - camera.x, sy = y - camera.y;
  if (sx < -w || sy < -w || sx > world.width + w || sy > world.height + w) return;
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.rotate(angle);
  if (Math.cos(angle) < 0) ctx.scale(1, -1);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawSnake(s) {
  const last = s.segs.length - 1, sp = s.sprites;
  for (let i = last; i >= 0; i--) {
    const g = s.segs[i];
    ctx.globalAlpha = g.fresh ? CONFIG.SEGMENT_GRACE_ALPHA : 1;
    drawSprite(i === last ? sp.end : sp.body, g.x, g.y, g.angle);
  }
  ctx.globalAlpha = 1;
  const eating = s.eating > 0;
  drawSprite(last < 0 ? (eating ? sp.soloEat : sp.solo) : (eating ? sp.headEat : sp.head), s.x, s.y, headAngle(s));
}

// Point the head the way the snake is really travelling, so it turns at the same speed as the body.
const HEAD_LOOKBACK = 12;
function headAngle(s) {
  let length = 0;
  for (let i = 1; i < s.pts.length; i++) {
    const p = s.pts[i];
    length += Math.hypot(p.x - s.pts[i - 1].x, p.y - s.pts[i - 1].y);
    if (length >= HEAD_LOOKBACK) return Math.atan2(s.y - p.y, s.x - p.x);
  }
  return s.angle;
}

function drawName(s) {
  const x = Math.round((s.x - camera.x) / fov), y = Math.round((s.y - camera.y - 38) / fov);
  if (x < -100 || y < -20 || x > canvas.width + 100 || y > canvas.height + 20) return;
  ctx.font = '16px PixelFont, monospace';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#000';
  const label = s.name + teamTag(s.team);
  ctx.strokeText(label, x, y);
  ctx.fillStyle = s.team === 1 ? '#ff7a7a' : s.team === 2 ? '#7aa2ff' : s.isPlayer ? theme.accent : '#ffffff';
  ctx.fillText(label, x, y);
}

function render(images) {
  updateFov();
  const screen = ctx;
  ctx = worldCtx;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = CONFIG.BG_COLOR;
  ctx.fillRect(0, 0, world.width, world.height);

  updateCamera();
  drawFloor(images);
  drawOrbs(images);
  for (const s of snakes) if (s.alive && !s.isPlayer) drawSnake(s);
  if (player && player.alive) drawSnake(player);
  drawDeath(images);
  ctx = screen;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(world, 0, 0, canvas.width, canvas.height);
  for (const s of snakes) if (s.alive) drawName(s);
  drawMinimap();
  trackStats();
  finishDeath();
}

const minimap = document.getElementById('minimap');
const mmCtx = minimap.getContext('2d');
const MAP_SIZE = CONFIG.ARENA_TILE_RADIUS * 2;
minimap.width = MAP_SIZE;
minimap.height = MAP_SIZE;
const mmBase = document.createElement('canvas');
mmBase.width = MAP_SIZE;
mmBase.height = MAP_SIZE;
function drawMapBase() {
  const g = mmBase.getContext('2d'), k = MAP_SIZE / (N * 2);
  g.clearRect(0, 0, MAP_SIZE, MAP_SIZE);
  g.fillStyle = '#6b6b6b';
  for (const t of solidTiles) {
    const x = Math.floor((t.i + N) * k), y = Math.floor((t.j + N) * k);
    g.fillRect(x, y, Math.ceil((t.i + N + 1) * k) - x, Math.ceil((t.j + N + 1) * k) - y);
  }
}
drawMapBase();

function drawMinimap() {
  mmCtx.clearRect(0, 0, minimap.width, minimap.height);
  mmCtx.drawImage(mmBase, 0, 0);
  if (player && player.alive) {
    const k = MAP_SIZE / (N * 2);
    const mx = Math.floor((player.x / TILE + N) * k), my = Math.floor((player.y / TILE + N) * k);
    mmCtx.fillStyle = '#000';
    mmCtx.fillRect(mx - 2, my - 2, 5, 5);
    mmCtx.fillStyle = theme.accent;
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
  if (statsDirty) { statsDirty = false; saveSettings(); }
  const bestHud = document.getElementById('best-hud');
  bestHud.hidden = !(player && (state === 'playing' || state === 'dying'));
  if (!bestHud.hidden) {
    if (state === 'playing') recordBest(player.goop);
    bestHud.textContent = `Highscore: ${+settings.best[currentMode()] || 0}`;
  }
  const ranked = snakes.filter(s => s.alive).sort((a, b) => b.goop - a.goop);
  const top = ranked.slice(0, 10);
  let html = '';
  const row = (rank, s) =>
    `<li class="${s.isPlayer ? 'me' : ''}${s.team === 1 ? ' team-red' : s.team === 2 ? ' team-blue' : ''}"><span class="lb-name">${rank}. ${escapeText(s.name)}</span>${s.team ? `<span class="lb-tag">${teamTag(s.team).trim()}</span>` : ''}<span>${s.goop}</span></li>`;
  top.forEach((s, i) => { html += row(i + 1, s); });
  if (player && player.alive && !top.includes(player)) {
    html += '<li class="gap">...</li>' + row(ranked.indexOf(player) + 1, player);
  }
  lbList.innerHTML = html;

  const teamHud = document.getElementById('team-hud');
  if (isTeamMode()) {
    const t = [0, 0, 0];
    for (const s of snakes) if (s.alive && s.team) t[s.team] += s.goop;
    const mine = player && player.team;
    teamHud.innerHTML = `<span class="team red${mine === 1 ? ' mine' : ''}">Red ${t[1]}</span><span class="team blue${mine === 2 ? ' mine' : ''}">Blue ${t[2]}</span>`;
    teamHud.hidden = false;
  } else teamHud.hidden = true;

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
    const { name, price, tier } = SKINS.find(s => s.name === b.dataset.skin);
    const owned = ownsSkin(name);
    b.setAttribute('aria-pressed', name === settings.skin);
    b.setAttribute('aria-label', `${name} skin${owned ? '' : tier !== undefined ? ', Goop Pass' : `, ${price} coins`}`);
    b.classList.toggle('locked', !owned);
    b.querySelector('.price').textContent = owned ? (name === settings.skin ? 'Using' : 'Owned') : tier !== undefined ? 'Goop Pass' : `${price} coins`;
  }
  const preview = document.getElementById('skin-preview');
  const head = playerSkins[settings.skin].head;
  preview.width = head.width; preview.height = head.height;
  preview.getContext('2d').drawImage(head, 0, 0);
  drawSkinLineup();
  for (const b of modeButtons) b.setAttribute('aria-pressed', b.dataset.mode === settings.mode);
}

function drawSkinLineup() {
  const el = document.getElementById('skin-lineup');
  const sp = playerSkins[settings.skin];
  if (!el || !sp) return;
  const parts = [sp.end, sp.body, sp.head];
  el.width = 32 * parts.length + 8; el.height = 40;
  const c = el.getContext('2d');
  c.imageSmoothingEnabled = false;
  parts.forEach((img, i) => {
    const f = frameOf(img);
    c.drawImage(f, 20 + i * 32 - f.width / 2, 20 - f.height / 2);
  });
  el.setAttribute('aria-label', `Your ${settings.skin} skin: end, body and head`);
}

setInterval(() => { if (state === 'title' && Array.isArray(playerSkins[settings.skin]?.end)) drawSkinLineup(); }, FRAME_MS);

const passScreen = document.getElementById('pass-screen');
const passList = document.getElementById('pass-list');
const passMessage = (text) => { document.getElementById('pass-message').textContent = text; };
let buyingTier = null;
document.getElementById('pass-total').textContent = CONFIG.GOOP_PASS_TOTAL;

function markPass() {
  document.getElementById('pass-done').textContent = settings.passDone;
  GOOP_PASS.forEach(({ price }, i) => {
    const b = passList.children[i];
    const owned = i < settings.passDone, locked = i > settings.passDone;
    b.classList.toggle('owned', owned);
    b.classList.toggle('locked', locked);
    b.querySelector('.price').textContent = owned ? 'Owned' : `${price} coins`;
    b.setAttribute('aria-label', `Tier ${i + 1}, ${b.querySelector('.reward').textContent}, ${owned ? 'owned' : `${price} coins${locked ? ', locked' : ''}`}`);
  });
}

function buyTier(i) {
  const { price } = GOOP_PASS[i];
  const say = (text) => { buyingTier = null; passMessage(text); };
  if (i < settings.passDone) return say(`You already own tier ${i + 1}.`);
  if (i > settings.passDone) return say(`Buy tier ${i} first.`);
  if (settings.coins < price) return say(`You need ${price - settings.coins} more coins for tier ${i + 1}.`);
  if (buyingTier !== i) {
    buyingTier = i;
    return passMessage(`Click tier ${i + 1} again to buy it for ${price} coins.`);
  }
  settings.coins -= price;
  settings.passDone = i + 1;
  saveSettings();
  showCoins();
  say(`Tier ${i + 1} unlocked!`);
  markPass();
  applyTheme();
  if (gameImages) markChoices();
}

GOOP_PASS.forEach(({ art, skin, theme }, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  const reward = THEMES.find(t => t.id === theme);
  const skinArt = art || SKINS.find(s => s.name === skin)?.art;
  const picture = reward ? '<i class="art checker"></i>' : `<img class="art" alt="" src="${skinArt ? `assets/skins/${skinArt}_${GOOP_PASS[i].solo ? 'solo1' : 'head'}.png` : 'assets/head.png'}">`;
  b.innerHTML = `<span>Tier ${i + 1}</span>${picture}<span class="reward"></span><img class="lock" alt="" src="assets/lock.png"><span class="price"></span>`;
  if (reward) paintChecker(b.querySelector('.checker'), reward);
  b.querySelector('.reward').textContent = reward ? `${reward.name} theme` : `${skin || GOOP_PASS[i].name} skin`;
  if (GOOP_PASS[i].art) b.querySelector('.art').style.cssText = 'width:80px;height:80px;margin:-8px';
  b.addEventListener('click', () => buyTier(i));
  passList.append(b);
});
markPass();

passList.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  e.preventDefault();
  passList.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
}, { passive: false });

const openPass = (open) => {
  buyingTier = null;
  for (const b of passList.children) b.classList.remove('found');
  passMessage('');
  passScreen.hidden = !open;
  startScreen.hidden = open;
  const next = passList.children[Math.min(settings.passDone, GOOP_PASS.length - 1)];
  if (open) passList.scrollLeft = next.offsetLeft - passList.offsetLeft - next.offsetWidth;
};
function showPassTier(i) {
  openPass(true);
  const b = passList.children[i];
  passList.scrollLeft = b.offsetLeft - passList.offsetLeft - (passList.clientWidth - b.offsetWidth) / 2;
  b.classList.add('found');
  b.focus({ preventScroll: true });
  passMessage(`${b.querySelector('.reward').textContent} is tier ${i + 1}.`);
}
document.getElementById('pass-btn').addEventListener('click', () => openPass(true));
document.getElementById('pass-back-btn').addEventListener('click', () => openPass(false));
for (const b of modeButtons) {
  b.addEventListener('click', () => { settings.mode = b.dataset.mode; saveSettings(); markChoices(); });
}

let buying = null;
const skinMessage = (text) => { document.getElementById('skin-message').textContent = text; };
function pickSkin({ name, price, tier }) {
  if (!ownsSkin(name)) {
    if (tier !== undefined) { openSkins(false); return showPassTier(tier); }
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
    sprites.end = skin.end ? frameKeys(skin, 'end').map(k => images[k]) : sprites.body;
    sprites.solo = skin.solo ? frameKeys(skin, 'solo').map(k => images[k]) : sprites.head;
    sprites.soloEat = skin.solo ? images[`${art}_soloeat`] : sprites.headEat;
    playerSkins[name] = sprites;

    const b = document.createElement('button');
    b.type = 'button';
    b.title = name;
    b.dataset.skin = name;
    const c = document.createElement('canvas');
    c.width = sprites.head.width; c.height = sprites.head.height;
    c.getContext('2d').drawImage(frameOf(sprites.solo), 0, 0);
    if (c.width > 32) c.style.cssText = 'width:60px;height:60px;margin:-6px auto';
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

const statsScreen = document.getElementById('stats-screen');
const STAT_MODES = { timed1: 'Timed 1:00', timed3: 'Timed 3:00', timed5: 'Timed 5:00', rvb: 'RvB 3:00', small: 'Tiny 3:00', endless: 'Endless', smallendless: 'Tiny Endless' };
const STAT_TOTALS = { first: '1st places', second: '2nd places', third: '3rd places', teamWins: 'Team wins', kills: 'Kills', deaths: 'Deaths', gulped: 'Lifetime goop gulped', segments: 'Lifetime segments grown' };
const num = (v) => (+v || 0).toLocaleString();
function openStats(open) {
  if (open) {
    document.getElementById('stats-modes').innerHTML = '<tr><th>Mode</th><th>Highscore</th><th>Played</th></tr>' +
      Object.entries(STAT_MODES).map(([m, label]) => `<tr><td>${label}</td><td>${num(settings.best?.[m])}</td><td>${num(settings.stats.played[m])}</td></tr>`).join('');
    document.getElementById('stats-totals').innerHTML =
      Object.entries(STAT_TOTALS).map(([k, label]) => `<div><dt>${label}</dt><dd>${num(settings.stats[k])}</dd></div>`).join('');
  }
  statsScreen.hidden = !open;
  startScreen.hidden = open;
}
document.getElementById('stats-btn').addEventListener('click', () => openStats(true));
document.getElementById('stats-back-btn').addEventListener('click', () => openStats(false));

const booting = () => !!document.getElementById('boot');
function pressStart() {
  if ((net && !net.parked) || startBtn.disabled || state !== 'title' || !gameImages || booting() || !skinScreen.hidden || !themeScreen.hidden || !settingsScreen.hidden || !passScreen.hidden || !statsScreen.hidden || startScreen.hidden) return;
  if (!checkName()) return;
  if (performance.now() - menuShownAt < 500) return;
  nameInput.blur();
  if (net) {
    if (net.mode === settings.mode) return resumeHost();
    leaveMatch();
  }
  findMatch(settings.mode);
}
startBtn.addEventListener('click', pressStart);
const openSkins = (open) => { buying = null; skinMessage(''); skinScreen.hidden = !open; startScreen.hidden = open; };
document.getElementById('skins-btn').addEventListener('click', () => openSkins(true));
document.getElementById('skins-back-btn').addEventListener('click', () => openSkins(false));
if (!Array.isArray(settings.ownedThemes)) settings.ownedThemes = [];
const themeScreen = document.getElementById('theme-screen');
const ownsTheme = (t) => settings.ownedThemes.includes(t.id) || (t.tier !== undefined ? settings.passDone > t.tier : !t.price);
let theme = THEMES.find(t => t.id === settings.theme && ownsTheme(t)) || THEMES[0];
let buyingTheme = null;
const themeMessage = (text) => { document.getElementById('theme-message').textContent = text; };

function paintChecker(el, t) {
  el.style.setProperty('--p', t.primary);
  el.style.setProperty('--a', t.accent);
  if (!t.colors) { el.style.backgroundImage = el.style.backgroundSize = el.style.imageRendering = ''; return; }
  const c = document.createElement('canvas'), size = t.colors.length > 4 ? 6 : 4;
  c.width = c.height = size;
  const g = c.getContext('2d');
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    g.fillStyle = t.colors[(x + y) % t.colors.length];
    g.fillRect(x, y, 1, 1);
  }
  el.style.backgroundImage = `url(${c.toDataURL()})`;
  el.style.backgroundSize = '100% 100%';
  el.style.imageRendering = 'pixelated';
}

function applyTheme() {
  const root = document.documentElement.style;
  root.setProperty('--accent', theme.accent);
  root.setProperty('--panel', theme.primary);
  root.setProperty('--bg', theme.bg || `color-mix(in srgb, ${theme.primary} 40%, #000)`);
  CONFIG.EDGE_COLOR = theme.accent;
  paintChecker(document.getElementById('theme-preview'), theme);
  for (const b of document.getElementById('theme-list').children) {
    const t = THEMES.find(t => t.id === b.dataset.theme);
    b.classList.toggle('locked', !ownsTheme(t));
    b.setAttribute('aria-pressed', t === theme);
    b.querySelector('.price').textContent = t === theme ? 'Using' : ownsTheme(t) ? 'Owned' : t.tier !== undefined ? 'Goop Pass' : `${t.price} coins`;
  }
}
function pickTheme(t) {
  if (!ownsTheme(t)) {
    if (t.tier !== undefined) { openThemes(false); return showPassTier(t.tier); }
    if (settings.coins < t.price) {
      buyingTheme = null;
      return themeMessage(`You need ${t.price - settings.coins} more coins for ${t.name}.`);
    }
    if (buyingTheme !== t) {
      buyingTheme = t;
      return themeMessage(`Click ${t.name} again to buy it for ${t.price} coins.`);
    }
    settings.coins -= t.price;
    settings.ownedThemes.push(t.id);
    showCoins();
  }
  buyingTheme = null;
  themeMessage('');
  theme = t;
  settings.theme = t.id;
  saveSettings();
  applyTheme();
}
for (const t of THEMES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.theme = t.id;
  b.innerHTML = '<i class="checker" aria-hidden="true"></i><img src="assets/lock.png" alt="Locked"><span></span><span class="price"></span>';
  paintChecker(b.firstChild, t);
  b.querySelector('span').textContent = t.name;
  b.addEventListener('click', () => pickTheme(t));
  document.getElementById('theme-list').append(b);
}
applyTheme();
const openThemes = (open) => { buyingTheme = null; themeMessage(''); themeScreen.hidden = !open; startScreen.hidden = open; };
document.getElementById('themes-btn').addEventListener('click', () => openThemes(true));
document.getElementById('themes-back-btn').addEventListener('click', () => openThemes(false));

const openSettings = (open) => { if (rebinding) stopRebind(); settingsScreen.hidden = !open; startScreen.hidden = open; };
document.getElementById('settings-btn').addEventListener('click', () => openSettings(true));
document.getElementById('settings-back-btn').addEventListener('click', () => openSettings(false));

const BIND_NAMES = { chat: 'Open chat', boost: 'Boost' };
const bindMessage = (text) => { document.getElementById('bind-message').textContent = text; };
let rebinding = null;
function refreshBinds() {
  for (const action of Object.keys(BIND_NAMES)) {
    const b = document.getElementById(`bind-${action}`);
    b.textContent = rebinding === action ? 'Press a key...' : bindLabel(settings.binds[action]);
    b.setAttribute('aria-label', `${BIND_NAMES[action]}: ${bindLabel(settings.binds[action])}. Click to change.`);
    b.classList.toggle('waiting', rebinding === action);
  }
}
function stopRebind(message = '') { rebinding = null; bindMessage(message); refreshBinds(); }
function assignBind(code) {
  const action = rebinding;
  const other = action === 'chat' ? 'boost' : 'chat';
  let message = '';
  if (settings.binds[other] === code) {
    settings.binds[other] = settings.binds[action];
    message = `Swapped with ${BIND_NAMES[other]}.`;
  }
  settings.binds[action] = code;
  saveSettings();
  boostHeld = false;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  stopRebind(message);
}
for (const action of Object.keys(BIND_NAMES)) {
  document.getElementById(`bind-${action}`).addEventListener('click', () => {
    rebinding = rebinding === action ? null : action;
    bindMessage(rebinding ? 'Press a key or mouse 4 / 5. Esc to cancel.' : '');
    refreshBinds();
  });
}
document.getElementById('bind-reset').addEventListener('click', () => {
  settings.binds = { ...DEFAULT_BINDS };
  saveSettings();
  stopRebind('Controls reset.');
});
window.addEventListener('keydown', (e) => {
  if (!rebinding) return;
  e.preventDefault(); e.stopPropagation();
  if (e.repeat) return;
  if (e.code === 'Escape') return stopRebind();
  if (e.code) assignBind(keyBindCode(e));
}, true);
window.addEventListener('mousedown', (e) => {
  if (!rebinding) return;
  const code = mouseBindCode(e);
  if (!code) { rebinding = null; bindMessage(''); refreshBinds(); return; }
  e.preventDefault(); e.stopPropagation();
  assignBind(code);
}, true);
refreshBinds();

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
document.addEventListener('boot:complete', startMusic);
for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, startMusic);
startMusic();

showCoins();
menuBtn.addEventListener('click', showMenu);
document.getElementById('results-menu-btn').addEventListener('click', showMenu);
window.addEventListener('keydown', e => {
  if (e.code === 'Escape') {
    if (net && !net.parked && state === 'title') return netQuitRound();
    if (state !== 'title') showMenu(); else if (!skinScreen.hidden) openSkins(false); else if (!themeScreen.hidden) openThemes(false); else if (!settingsScreen.hidden) openSettings(false); else if (!passScreen.hidden) openPass(false); else if (!statsScreen.hidden) openStats(false);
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
  for (let i = 0; i < orbTarget(); i++) spawnNaturalOrb();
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

const dataMessage = (text) => { document.getElementById('data-message').textContent = text; };
const loadFile = document.getElementById('load-file');

const GOOP_KEY = new TextEncoder().encode('mee-mee-bug-goop-gulpers');
const scramble = (bytes) => bytes.map((b, i) => b ^ GOOP_KEY[i % GOOP_KEY.length] ^ (i * 31 & 255));
function checksum(text) {
  let h = 2166136261;
  for (const c of `goop:${text}`) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}
function packGoop(data) {
  const text = JSON.stringify(data);
  const bytes = scramble(new TextEncoder().encode(checksum(text) + text));
  return btoa(Array.from(bytes, b => String.fromCharCode(b)).join(''));
}
function unpackGoop(packed) {
  const bytes = scramble(Uint8Array.from(atob(packed.trim()), c => c.charCodeAt(0)));
  const plain = new TextDecoder().decode(bytes), text = plain.slice(8);
  if (checksum(text) !== plain.slice(0, 8)) throw new Error('edited or damaged');
  return JSON.parse(text);
}

document.getElementById('backup-btn').addEventListener('click', () => {
  const file = new Blob([packGoop({ game: 'goop-gulpers', settings })], { type: 'application/octet-stream' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = 'my-data.goop';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  dataMessage('Data Exported');
});

document.getElementById('load-btn').addEventListener('click', () => loadFile.click());
loadFile.addEventListener('change', async () => {
  const file = loadFile.files[0];
  loadFile.value = '';
  if (!file) return;
  try {
    const { game, settings: data } = unpackGoop(await file.text());
    if (game !== 'goop-gulpers' || !data || typeof data !== 'object') throw new Error('not a backup');
    if (!confirm('Replace your current data with this backup?')) return;
    data.name = typeof data.name === 'string' ? data.name.slice(0, 12) : '';
    data.coins = Math.max(0, Math.floor(+data.coins) || 0);
    localStorage.setItem('goopSettings', JSON.stringify(data));
    location.reload();
  } catch (e) {
    dataMessage("Couldn't load that file. Pick a .goop backup.");
  }
});

const HEAR_RANGE = 1400;
const sfxInput = document.getElementById('sfx-input');
const deathToggle = document.getElementById('death-toggle');
let audio = null, sfxOut = null, deathClips = [];
const GULP_SRC = 'assets/sounds/gulp.mp3', GULP_GAP_MS = 350;
const GULP_LEVEL = 0.3;
const gulpToggle = document.getElementById('gulp-toggle');
let gulpClip = null, lastGulp = 0;
const CUES = ['tick', 'tick_final', 'victory', 'click'];
const TICK_LEVEL = 0.8, VICTORY_LEVEL = 1;
const CLICK_LEVEL = 0.45;
const cueClips = {};
let victorySound = null;

function loadDeathSounds() {
  if (audio) return void audio.resume();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  audio = new AudioCtx();
  sfxOut = audio.createDynamicsCompressor();
  sfxOut.threshold.value = -6;
  sfxOut.knee.value = 6;
  sfxOut.ratio.value = 20;
  sfxOut.attack.value = 0.003;
  const trim = audio.createGain();
  trim.gain.value = 0.68;
  sfxOut.connect(trim).connect(audio.destination);
  for (const name of CUES) {
    if (location.protocol === 'file:') break;
    fetch(`assets/sounds/${name}.mp3`)
      .then(r => r.arrayBuffer())
      .then(data => audio.decodeAudioData(data, clip => { cueClips[name] = clip; }))
      .catch(() => {});
  }
  if (location.protocol !== 'file:') {
    fetch(GULP_SRC)
      .then(r => r.arrayBuffer())
      .then(data => audio.decodeAudioData(data, clip => { gulpClip = clip; }))
      .catch(() => {});
  }
  for (let i = 1; i <= 11; i++) {
    if (location.protocol === 'file:') { deathClips.push({ src: `assets/sounds/death${i}.mp3` }); continue; }
    fetch(`assets/sounds/death${i}.mp3`)
      .then(r => r.arrayBuffer())
      .then(data => audio.decodeAudioData(data, clip => deathClips.push({ clip, start: soundStart(clip) })))
      .catch(() => {});
  }
}

function soundStart(clip) {
  const data = clip.getChannelData(0);
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const first = data.findIndex(v => Math.abs(v) > peak * 0.05);
  return Math.max(0, first / clip.sampleRate - 0.01);
}

function playDeath(x, y) {
  if (!settings.deathSounds || !audio || !deathClips.length || (state !== 'playing' && state !== 'dying')) return;
  const near = 1 - Math.hypot(x - camera.x - world.width / 2, y - camera.y - world.height / 2) / HEAR_RANGE;
  const volume = Math.max(0, near) * (settings.sfxVolume / 100) ** 2;
  if (!volume) return;
  const { clip, start, src } = deathClips[Math.floor(Math.random() * deathClips.length)];
  if (src) {
    const sound = new Audio(src);
    sound.volume = volume;
    sound.play().catch(() => {});
    return;
  }
  const source = audio.createBufferSource(), gain = audio.createGain();
  source.buffer = clip;
  gain.gain.value = volume;
  source.connect(gain).connect(sfxOut);
  source.start(0, start);
}

function playGulp() {
  const now = performance.now();
  const volume = GULP_LEVEL * (settings.sfxVolume / 100) ** 2;
  if (!settings.gulpSound || !volume || !audio || state !== 'playing' || now - lastGulp < GULP_GAP_MS) return;
  lastGulp = now;
  if (gulpClip) {
    const source = audio.createBufferSource(), gain = audio.createGain();
    source.buffer = gulpClip;
    gain.gain.value = volume;
    source.connect(gain).connect(sfxOut);
    source.start();
  } else if (location.protocol === 'file:') {
    const sound = new Audio(GULP_SRC);
    sound.volume = volume;
    sound.play().catch(() => {});
  }
}

const sfxVolume = (level) => level * (settings.sfxVolume / 100) ** 2;

function playCue(name, level, volume = sfxVolume(level)) {
  if (!volume) return null;
  const clip = cueClips[name];
  if (audio && clip) {
    const source = audio.createBufferSource(), gain = audio.createGain();
    source.buffer = clip;
    gain.gain.value = volume;
    source.connect(gain).connect(audio.destination);
    source.start();
    return { setVolume: (v) => { gain.gain.value = v; }, stop: () => source.stop() };
  }
  const sound = new Audio(`assets/sounds/${name}.mp3`);
  sound.volume = volume;
  sound.play().catch(() => {});
  return { setVolume: (v) => { sound.volume = v; }, stop: () => sound.pause() };
}
function stopVictory() {
  if (victorySound) victorySound.stop();
  victorySound = null;
}
function playVictory() {
  stopVictory();
  victorySound = playCue('victory', VICTORY_LEVEL);
}

function showSfx() {
  sfxInput.value = settings.sfxVolume;
  document.getElementById('sfx-value').textContent = `${settings.sfxVolume}%`;
}
settings.sfxVolume = Number.isFinite(settings.sfxVolume) ? Math.max(0, Math.min(100, settings.sfxVolume)) : 50;
settings.deathSounds = settings.deathSounds === true;
deathToggle.checked = settings.deathSounds;
settings.gulpSound = settings.gulpSound !== false;
gulpToggle.checked = settings.gulpSound;
gulpToggle.addEventListener('change', () => { settings.gulpSound = gulpToggle.checked; saveSettings(); });
showSfx();
sfxInput.addEventListener('input', () => { settings.sfxVolume = +sfxInput.value; showSfx(); saveSettings(); if (victorySound) victorySound.setVolume(sfxVolume(VICTORY_LEVEL)); });
deathToggle.addEventListener('change', () => { settings.deathSounds = deathToggle.checked; saveSettings(); });
const uiInput = document.getElementById('ui-input');
settings.uiVolume = Number.isFinite(settings.uiVolume) ? Math.max(0, Math.min(100, settings.uiVolume)) : 50;
const playClick = () => playCue('click', CLICK_LEVEL, CLICK_LEVEL * (settings.uiVolume / 100) ** 2);
function showUi() {
  uiInput.value = settings.uiVolume;
  document.getElementById('ui-value').textContent = `${settings.uiVolume}%`;
}
showUi();
uiInput.addEventListener('input', () => { settings.uiVolume = +uiInput.value; showUi(); saveSettings(); });
uiInput.addEventListener('change', playClick);
document.addEventListener('click', (e) => { if (e.target.closest('button')) playClick(); }, true);

for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, loadDeathSounds, true);
