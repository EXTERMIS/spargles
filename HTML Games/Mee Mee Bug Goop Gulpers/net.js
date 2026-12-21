
const MP = {
  MAX_PLAYERS: 6,
  MAX_ROOMS: 30,
  SNAKES: 13,
  RATES: { 1: [0, 5], 2: [15, 10], 3: [12, 7], 4: [10, 6], 5: [8, 5], 6: [8, 4] },
};
const ORB_KEYS = [...ORB_COLORS.flatMap(c => ORB_SIZES.map(s => `orb_${c}_${s.name}`)), 'banunu'];
let net = null;
let supa = null;
let leaving = Promise.resolve();
let searchId = 0;

const el = (id) => document.getElementById(id);
const randomId = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)),
  b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');

function getSupabase() {
  if (supa) return supa;
  if (!window.supabase || !window.SUPABASE_URL) throw new Error('Could not load Supabase. Check your connection.');
  supa = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_PUBLISHABLE_KEY,
    { realtime: { params: { eventsPerSecond: 30 } } });
  return supa;
}

function cleanName(name) {
  name = String(name || '').trim().slice(0, 12);
  return name && !isBlockedName(name) ? name : CONFIG.PLAYER_NAME;
}
const cleanSkin = (skin) => SKINS.some(s => s.name === skin) ? skin : 'Yellow';

function subscribe(channel) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Could not reach the server.')), 10000);
    channel.subscribe(status => {
      if (status === 'SUBSCRIBED') { clearTimeout(timer); resolve(); }
      if (status === 'CHANNEL_ERROR') { clearTimeout(timer); reject(new Error('Could not reach the server.')); }
    });
  });
}
const send = (channel, event, payload) => channel.send({ type: 'broadcast', event, payload });

function roster() {
  return Object.values(net.room.presenceState()).map(metas => metas[0])
    .sort((a, b) => (a.turn - b.turn) || a.id.localeCompare(b.id));
}

function setSearching(on) {
  startBtn.textContent = on ? 'Finding a match...' : 'Start';
  startBtn.disabled = on;
}

function newSession(mode, number) {
  const id = randomId(8);
  return {
    id, mode, number, turn: 1, isHost: false, joined: false, hostId: null, phase: 'round',
    seq: 0, sendWait: 0, inputs: {}, wantSpawn: true, spawnAskedAt: 0, lastSeq: null, askedAt: 0,
    meta: new Map(), views: new Map(), orbs: new Map(), mySnake: null,
    lastHeard: performance.now(), lastAngle: null, inputWait: 0, inputRate: 5,
    room: supa.channel(`goop:live:${mode}:${number}`, { config: { presence: { key: id } } }),
  };
}

async function findMatch(mode, skip = 0) {
  if (net || !gameImages) return;
  setSearching(true);
  notice('');
  const search = ++searchId;
  try {
    getSupabase();
    await leaving;
    if (search !== searchId) return;
    for (let number = 1; number <= MP.MAX_ROOMS; number++) {
      if (number === skip) continue;
      const session = net = newSession(mode, number);
      let synced;
      const firstSync = new Promise(r => { synced = r; });
      session.room.on('presence', { event: 'sync' }, () => { synced(); if (net === session && session.joined) onRoster(); });
      session.room.on('broadcast', { event: 'snap' }, ({ payload }) => {
        if (net === session && !session.isHost && payload.h === session.hostId) onSnapshot(payload);
      });
      await subscribe(session.room);
      await Promise.race([firstSync, new Promise(r => setTimeout(r, 2000))]);
      if (net !== session) return;

      const people = roster();
      if (people.length < MP.MAX_PLAYERS) {
        session.turn = 1 + Math.max(0, ...people.map(p => p.turn));
        session.up = supa.channel(`goop:live:${mode}:${number}:in:${session.id}`);
        await subscribe(session.up);
        await session.room.track({ id: session.id, turn: session.turn, name: playerName(), skin: settings.skin });
        if (net !== session) return;
        session.joined = true;
        startTicker();
        onRoster();
        return;
      }
      net = null;
      await supa.removeChannel(session.room);
    }
    throw new Error('Every match is full.');
  } catch (err) {
    if (search !== searchId) return;
    console.warn(err);
    closeMatch();
    notice('Offline: playing with bots only.');
    startRound();
  }
}

function closeMatch() {
  setSearching(false);
  if (!net) return;
  const old = net;
  net = null;
  stopTicker();
  const channels = [old.room, old.up, ...Object.values(old.inputs).map(i => i.channel)].filter(Boolean);
  leaving = Promise.all(channels.map(c => supa.removeChannel(c))).catch(() => {});
}

function netQuitRound() {
  searchId++;
  if (state === 'playing') cashOut(player ? player.goop : 0);
  if (net.isHost && net.joined && Object.keys(net.inputs).length) {
    removeHuman(net.id);
    net.wantFull = true;
    send(net.room, 'snap', makeSnapshot(Object.keys(net.inputs).length + 1));
  } else if (net.up && !net.isHost) {
    send(net.up, 'in', { t: 'quit' });
  }
  closeMatch();
  state = 'title';
  snakes.length = 0;
  orbs.length = 0;
  respawnQueue.length = 0;
  player = null;
  for (let i = 0; i < CONFIG.ORB_TARGET; i++) spawnNaturalOrb();
  showMenu();
}

function onRoster() {
  const people = roster();
  const rank = people.findIndex(p => p.id === net.id);
  if (rank < 0) return;
  if (rank >= MP.MAX_PLAYERS) {
    const { mode, number } = net;
    closeMatch();
    findMatch(mode, number);
    return;
  }
  const hostId = people[0].id;
  if (hostId !== net.hostId) {
    const wasHost = net.isHost;
    net.hostId = hostId;
    net.lastSeq = null;
    net.lastHeard = performance.now();
    if (hostId === net.id) becomeHost();
    else if (wasHost) becomeGuest();
  }
  if (!net.isHost) return;

  const here = new Set(people.map(p => p.id));
  for (const p of people) {
    if (p.id === net.id || net.inputs[p.id]) continue;
    const channel = supa.channel(`goop:live:${net.mode}:${net.number}:in:${p.id}`);
    net.inputs[p.id] = { channel, name: cleanName(p.name), skin: cleanSkin(p.skin) };
    channel.on('broadcast', { event: 'in' }, ({ payload }) => { if (net) onInput(p.id, payload); }).subscribe();
    net.wantFull = true;
  }
  for (const s of snakes.filter(s => s.human && !here.has(s.human))) removeHuman(s.human);
  for (const id of Object.keys(net.inputs)) {
    if (here.has(id)) continue;
    supa.removeChannel(net.inputs[id].channel);
    delete net.inputs[id];
  }
}

function becomeHost() {
  net.isHost = true;
  if (!net.meta.size) { hostStartRound(); return; }
  for (const s of snakes) {
    const meta = net.meta.get(s.id);
    s.desired = s.angle;
    if (typeof meta.look === 'number') {
      s.bot = BOT_ROSTER[meta.look];
      s.bot.skin = meta.skin;
      s.bot.sprites = s.sprites;
      s.ai = botAi(s, s.bot);
    } else {
      s.human = meta.pid;
      s.skin = meta.look;
      s.ai = null;
    }
  }
  nextId = Math.max(nextId, ...snakes.map(s => s.id + 1));
  nextOrbId = Math.max(nextOrbId, ...orbs.map(o => o.id + 1));
  respawnQueue.length = 0;
  resetBanunuWait();
  net.wantFull = true;
  if (net.wantSpawn && net.phase === 'round') {
    spawnHuman(net.id, playerName(), settings.skin);
    enterGame();
  }
}

function becomeGuest() {
  net.isHost = false;
  for (const input of Object.values(net.inputs)) supa.removeChannel(input.channel);
  net.inputs = {};
  net.meta.clear(); net.views.clear(); net.orbs.clear();
  net.mySnake = null;
  net.wantSpawn = true;
  snakes.length = 0;
  orbs.length = 0;
  player = null;
}

function enterGame() {
  state = 'playing';
  paidOut = false;
  setSearching(false);
  startScreen.hidden = resultsScreen.hidden = skinScreen.hidden = true;
  document.body.classList.remove('in-menu');
  timerEl.hidden = net.mode === 'endless';
  menuBtn.hidden = false;
  if (document.activeElement) document.activeElement.blur();
}

const humanSnake = (id) => snakes.find(s => s.human === id && s.alive);

function spawnHuman(id, name, skin) {
  if (humanSnake(id)) return;
  const s = createSnake({ name, isPlayer: id === net.id, goop: 0, sprites: playerSkins[skin] });
  s.ai = null;
  s.human = id;
  s.skin = skin;
  if (id === net.id) player = s;
}
function removeHuman(id) {
  const i = snakes.findIndex(s => s.human === id);
  if (i >= 0) { snakes[i].alive = false; snakes.splice(i, 1); }
}

function onInput(id, msg) {
  const input = net.inputs[id];
  if (!input || !msg) return;
  const s = humanSnake(id);
  if (msg.t === 'in' && s && Number.isFinite(msg.a)) s.desired = msg.a;
  if (msg.t === 'spawn' && net.phase === 'round') spawnHuman(id, input.name, input.skin);
  if (msg.t === 'quit') removeHuman(id);
  if (msg.t === 'resync') net.wantFull = true;
}

const activeBots = () => [...snakes.filter(s => s.alive && s.bot).map(s => s.bot), ...respawnQueue.map(r => r.bot)];

function balanceBots(delay) {
  const want = MP.SNAKES - snakes.filter(s => s.alive && s.human).length;
  for (let extra = activeBots().length - want; extra > 0; extra--) {
    if (respawnQueue.length) { respawnQueue.pop(); continue; }
    const weakest = snakes.filter(s => s.alive && s.bot).sort((a, b) => a.goop - b.goop)[0];
    weakest.alive = false;
    snakes.splice(snakes.indexOf(weakest), 1);
  }
  const active = activeBots();
  for (const bot of BOT_ROSTER.filter(b => !active.includes(b)).slice(0, Math.max(0, want - active.length))) {
    if (delay) respawnQueue.push({ bot, wait: delay });
    else spawnBot(gameImages, bot);
  }
}

function hostStartRound() {
  snakes.length = 0;
  orbs.length = 0;
  respawnQueue.length = 0;
  resetBanunuWait();
  for (let i = 0; i < CONFIG.ORB_TARGET; i++) spawnNaturalOrb();
  spawnHuman(net.id, playerName(), settings.skin);
  for (const [id, input] of Object.entries(net.inputs)) spawnHuman(id, input.name, input.skin);
  balanceBots(0);
  net.phase = 'round';
  timeLeft = CONFIG.ROUND_SECONDS[net.mode] || 0;
  net.wantFull = true;
  updateTimer();
  enterGame();
  updateHud();
}

function hostEndRound() {
  const people = [[net.id, { name: playerName(), skin: settings.skin }], ...Object.entries(net.inputs)];
  const goopOf = (s) => s && s.alive ? s.goop : 0;
  const entries = [
    ...people.map(([id, p]) => ({ pid: id, name: p.name, look: p.skin, goop: goopOf(humanSnake(id)) })),
    ...activeBots().map(b => ({ name: b.name, look: BOT_ROSTER.indexOf(b), skin: b.skin, goop: goopOf(snakes.find(s => s.bot === b)) })),
  ];
  entries.sort((a, b) => b.goop - a.goop);
  net.phase = 'results';
  net.podium = entries.slice(0, 3);
  resultsLeft = CONFIG.RESULTS_SECONDS;
  showResults(net.podium, goopOf(player));
}

function showResults(top, myGoop) {
  const played = state === 'playing';
  state = 'results';
  const place = top.findIndex(e => e.pid === net.id);
  const earned = played ? cashOut(myGoop, place) : 0;
  roundCoins.textContent = `+${earned}`;
  drawPodium(top.map(e => ({
    name: cleanName(e.name), me: e.pid === net.id, goop: e.goop,
    head: playerSkins[cleanSkin(typeof e.look === 'number' ? e.skin : e.look)].head,
  })));
  setSearching(false);
  startScreen.hidden = skinScreen.hidden = true;
  document.body.classList.remove('in-menu');
  menuBtn.hidden = true;
  resultsScreen.hidden = false;
}

function hostUpdate(dt) {
  if (net.phase === 'round') {
    balanceBots(CONFIG.BOT_RESPAWN_MS / 1000);
    stepWorld(dt);
    if (state === 'playing' && player && !player.alive) { netQuitRound(); return; }
    if (net.mode !== 'endless') {
      timeLeft = Math.max(0, timeLeft - dt);
      updateTimer();
      if (timeLeft === 0) hostEndRound();
    }
  } else if (net.phase === 'results') {
    resultsLeft -= dt;
    nextRoundEl.textContent = Math.max(1, Math.ceil(resultsLeft));
    if (resultsLeft <= 0) hostStartRound();
  }

  net.sendWait -= dt;
  if (net.sendWait > 0) return;
  const players = Object.keys(net.inputs).length + 1;
  const rate = players === 1 ? 0 : net.phase === 'round' ? MP.RATES[players][0] : 2;
  net.sendWait = rate ? 1 / rate : 0.5;
  if (rate) send(net.room, 'snap', makeSnapshot(players));
}

let nextOrbId = 1;
function makeSnapshot(players) {
  const full = net.wantFull || !net.sent;
  net.wantFull = false;
  if (full) { net.sent = new Set(); net.known = new Set(); }
  const snap = {
    h: net.id, q: ++net.seq, full, ph: net.phase, tl: +timeLeft.toFixed(2),
    ir: MP.RATES[players][1], s: [], m: [], a: [], r: [],
  };
  if (net.phase === 'results') { snap.pod = net.podium; snap.rl = resultsLeft; }
  for (const s of snakes) {
    if (!s.alive) continue;
    snap.s.push([s.id, Math.round(s.x), Math.round(s.y), +s.angle.toFixed(2), s.goop, s.eating > 0 ? 1 : 0]);
    if (!net.known.has(s.id)) {
      net.known.add(s.id);
      snap.m.push([s.id, s.name, s.bot ? BOT_ROSTER.indexOf(s.bot) : s.skin, s.human || null, s.bot ? s.bot.skin : null]);
    }
  }
  const now = new Set();
  for (const o of orbs) {
    o.id ||= nextOrbId++;
    now.add(o.id);
    if (!net.sent.has(o.id)) snap.a.push([o.id, Math.round(o.x), Math.round(o.y), ORB_KEYS.indexOf(o.key), o.natural ? 1 : 0]);
  }
  for (const id of net.sent) if (!now.has(id)) snap.r.push(id);
  net.sent = now;
  return snap;
}

function onSnapshot(snap) {
  net.lastHeard = performance.now();
  if (!snap.full && (net.lastSeq === null || snap.q !== net.lastSeq + 1)) {
    net.lastSeq = null;
    if (net.up && net.lastHeard - net.askedAt > 1000) { net.askedAt = net.lastHeard; send(net.up, 'in', { t: 'resync' }); }
    return;
  }
  net.lastSeq = snap.q;
  const before = net.phase;
  net.phase = snap.ph;
  if (snap.pod) net.podium = snap.pod;
  net.inputRate = snap.ir;
  timeLeft = snap.tl;
  updateTimer();

  if (snap.full) { net.meta.clear(); net.orbs.clear(); }
  for (const [id, name, look, pid, skin] of snap.m) {
    net.meta.set(id, { name: typeof look === 'number' ? BOT_ROSTER[look].name : cleanName(name), look, pid, skin });
  }
  for (const [id, x, y, k, natural] of snap.a) {
    const key = ORB_KEYS[k];
    const value = key === 'banunu' ? CONFIG.BANUNU_GOOP : ORB_SIZES.find(z => key.endsWith(z.name)).value;
    net.orbs.set(id, { id, x, y, key, value, natural: !!natural });
  }
  for (const id of snap.r) net.orbs.delete(id);
  orbs.length = 0;
  for (const o of net.orbs.values()) orbs.push(o);

  const seen = new Set();
  for (const [id, x, y, angle, goop, eating] of snap.s) {
    const meta = net.meta.get(id);
    if (!meta) continue;
    seen.add(id);
    let s = net.views.get(id);
    if (!s) {
      s = {
        id, name: meta.name, isPlayer: meta.pid === net.id, x, y, angle, goop, alive: true, segs: [], pts: [],
        sprites: playerSkins[cleanSkin(typeof meta.look === 'number' ? meta.skin : meta.look)],
      };
      layTrail(s, x, y, angle);
      net.views.set(id, s);
    }
    s.tx = x; s.ty = y; s.ta = angle; s.goop = goop;
    if (eating) s.eating = CONFIG.EAT_FACE_SECONDS;
  }
  for (const id of net.views.keys()) if (!seen.has(id)) net.views.delete(id);
  snakes.length = 0;
  for (const s of net.views.values()) snakes.push(s);

  const mine = snakes.find(s => s.isPlayer) || null;
  if (mine) {
    player = mine;
    net.mySnake = mine.id;
    net.lastGoop = mine.goop;
    net.wantSpawn = false;
    if (snap.ph === 'round' && state !== 'playing') enterGame();
  }
  if (snap.ph === 'results') {
    if (before !== 'results') { showResults(snap.pod, mine ? mine.goop : 0); net.mySnake = null; }
    resultsLeft = snap.rl;
  } else if (!mine && net.mySnake !== null && state === 'playing') {
    cashOut(net.lastGoop);
    netQuitRound();
  }
}

function layTrail(s, x, y, angle) {
  s.x = x; s.y = y;
  s.pts = [];
  const length = (segmentCount(s.goop) + 1) * SEG_SPACING;
  for (let d = 0; d <= length; d += TRAIL_STEP) s.pts.push({ x: x - Math.cos(angle) * d, y: y - Math.sin(angle) * d });
  rebuildSegments(s);
}

function guestUpdate(dt) {
  const now = performance.now();
  if (now - net.lastHeard > 8000) {
    const { mode, number } = net;
    if (state === 'playing') cashOut(player.goop);
    closeMatch();
    state = 'title';
    showMenu();
    findMatch(mode, number);
    return;
  }
  if (net.wantSpawn && now - net.spawnAskedAt > 1000) {
    net.spawnAskedAt = now;
    send(net.up, 'in', { t: 'spawn' });
  }
  if (state === 'results') nextRoundEl.textContent = Math.max(1, Math.ceil(resultsLeft -= dt));
  if (net.phase !== 'round') return;
  const maxTurn = CONFIG.TURN_RATE * dt, ease = Math.min(1, dt * 6);
  for (const s of snakes) {
    s.tx += Math.cos(s.ta) * CONFIG.SPEED * dt;
    s.ty += Math.sin(s.ta) * CONFIG.SPEED * dt;
    const mine = s === player && state === 'playing';
    s.desired = s.angle;
    const goal = mine ? Math.atan2(pointer.y - canvas.height / 2, pointer.x - canvas.width / 2) : s.ta;
    s.angle += Math.max(-maxTurn, Math.min(maxTurn, angleDiff(goal, s.angle)));
    s.x += Math.cos(s.angle) * CONFIG.SPEED * dt;
    s.y += Math.sin(s.angle) * CONFIG.SPEED * dt;
    if (Math.hypot(s.tx - s.x, s.ty - s.y) > 200) layTrail(s, s.tx, s.ty, s.ta);
    else { s.x += (s.tx - s.x) * ease; s.y += (s.ty - s.y) * ease; }
    s.eating = Math.max(0, (s.eating || 0) - dt);
    updateTrail(s);
    rebuildSegments(s);
  }

  net.inputWait -= dt;
  if (state === 'playing' && player && net.inputWait <= 0) {
    const a = +Math.atan2(pointer.y - canvas.height / 2, pointer.x - canvas.width / 2).toFixed(2);
    if (net.lastAngle === null || Math.abs(angleDiff(a, net.lastAngle)) > 0.04) {
      net.lastAngle = a;
      net.inputWait = 1 / net.inputRate;
      send(net.up, 'in', { t: 'in', a });
    }
  }
}

let ticker = null;
function startTicker() {
  const url = URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 16)'], { type: 'text/javascript' }));
  ticker = new Worker(url);
  URL.revokeObjectURL(url);
  let last = performance.now();
  ticker.onmessage = () => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (net) (net.isHost ? hostUpdate : guestUpdate)(dt);
  };
}
function stopTicker() { if (ticker) ticker.terminate(); ticker = null; }
