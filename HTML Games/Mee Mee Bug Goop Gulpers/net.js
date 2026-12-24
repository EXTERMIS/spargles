
const MP = {
  MAX_PLAYERS: 6,
  MAX_ROOMS: 30,
  SNAKES: 30,
  PARK_SECONDS: 180,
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

const chatEl = el('chat'), chatLog = el('chat-log'), chatForm = el('chat-form'), chatInput = el('chat-input');
const chatState = { sentAt: 0, heard: new Map() };

function chatShow(on) {
  chatEl.hidden = !on;
  if (!on) { chatLog.innerHTML = ''; chatState.heard.clear(); chatInput.value = ''; chatInput.blur(); }
}

function cleanChat(text) {
  text = String(text || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
  return text && !isBlockedName(text) ? text : '';
}

const chatTeam = (pid) => net.humanTeam[pid] || [...net.meta.values()].find(m => m.pid === pid)?.team || 0;
function addChat(name, text, cls, team) {
  const li = document.createElement('li');
  if (cls) li.className = cls;
  if (name) {
    const who = document.createElement('span');
    who.className = team ? `who t-${TEAM_NAMES[team].toLowerCase()}` : 'who';
    who.textContent = `${name}${teamTag(team)}: `;
    li.append(who);
  }
  li.append(document.createTextNode(text));
  chatLog.append(li);
  while (chatLog.children.length > 8) chatLog.firstChild.remove();
}

function onChat(msg) {
  if (!net || !msg || typeof msg.id !== 'string' || typeof msg.text !== 'string' || msg.id === net.id) return;
  const who = roster().find(p => p.id === msg.id);
  if (!who) return;
  const now = performance.now();
  if (now - (chatState.heard.get(msg.id) || 0) < 600) return;
  chatState.heard.set(msg.id, now);
  const text = cleanChat(msg.text);
  if (text) addChat(cleanName(who.name), text, '', chatTeam(msg.id));
}

function sendChat(raw) {
  if (!net || !net.joined || !raw.trim()) return;
  const text = cleanChat(raw);
  if (!text) return addChat('', 'That message is not allowed.', 'sys');
  const now = performance.now();
  if (now - chatState.sentAt < 1000) return addChat('', 'Slow down.', 'sys');
  chatState.sentAt = now;
  send(net.room, 'chat', { id: net.id, text });
  addChat(cleanName(playerName()), text, '', chatTeam(net.id));
}

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  sendChat(chatInput.value);
  chatInput.value = '';
  chatInput.blur();
});
chatInput.addEventListener('focus', () => chatEl.classList.add('typing'));
chatInput.addEventListener('blur', () => chatEl.classList.remove('typing'));
chatInput.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'Escape') { chatInput.value = ''; chatInput.blur(); }
});
chatEl.addEventListener('pointerdown', (e) => e.stopPropagation());
window.addEventListener('keydown', (e) => {
  if (keyBindCode(e) === settings.binds.chat && net && net.joined && !chatEl.hidden && e.target === document.body) {
    e.preventDefault();
    chatInput.focus();
  }
});
window.addEventListener('mousedown', (e) => {
  if (mouseBindCode(e) === settings.binds.chat && net && net.joined && !chatEl.hidden && document.activeElement !== chatInput) {
    e.preventDefault();
    chatInput.focus();
  }
});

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
    meta: new Map(), views: new Map(), orbs: new Map(), mySnake: null, humanTeam: {}, teamTotals: null, kills: [], deaths: [],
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
      setArena(mode);
      const session = net = newSession(mode, number);
      let synced;
      const firstSync = new Promise(r => { synced = r; });
      session.room.on('presence', { event: 'sync' }, () => { synced(); if (net === session && session.joined) onRoster(); });
      session.room.on('broadcast', { event: 'chat' }, ({ payload }) => { if (net === session && session.joined) onChat(payload); });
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
        chatShow(true);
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
  chatShow(false);
  stopTicker();
  const channels = [old.room, old.up, ...Object.values(old.inputs).map(i => i.channel)].filter(Boolean);
  leaving = Promise.all(channels.map(c => supa.removeChannel(c))).catch(() => {});
}

// A host who dies or opens the menu keeps running the match, so nobody else has to take over.
function parkHost() {
  removeHuman(net.id);
  net.wantFull = true;
  net.parked = performance.now();
  chatEl.hidden = true;
  chatInput.blur();
  setSearching(false);
  state = 'title';
  showMenu();
}

// Back into the same match: no searching and no host change.
function resumeHost() {
  net.parked = 0;
  net.wantFull = true;
  chatEl.hidden = false;
  net.room.track({ id: net.id, turn: net.turn, name: playerName(), skin: settings.skin });
  if (net.phase === 'results') return showResults(net.podium, 0, net.teamTotals);
  spawnHuman(net.id, playerName(), settings.skin);
  enterGame();
  updateHud();
}

// Time to hand over after PARK_SECONDS. Timed modes wait for the results screen, where a hitch isn't noticed.
const parkExpired = () => performance.now() - net.parked > MP.PARK_SECONDS * 1000 && (isEndless(net.mode) || net.phase === 'results');

function netQuitRound() {
  searchId++;
  if (state === 'playing') cashOut(player ? player.goop : 0);
  if (net.isHost && net.joined && Object.keys(net.inputs).length) return parkHost();
  leaveMatch();
}

function leaveMatch() {
  if (net.isHost && net.joined && Object.keys(net.inputs).length) {
    removeHuman(net.id);
    net.wantFull = true;
    send(net.room, 'snap', makeSnapshot(Object.keys(net.inputs).length + 1));
  } else if (net.up && !net.isHost) {
    send(net.up, 'in', { t: 'quit' });
  }
  const wasParked = !!net.parked;
  closeMatch();
  state = 'title';
  snakes.length = 0;
  orbs.length = 0;
  respawnQueue.length = 0;
  player = null;
  for (let i = 0; i < orbTarget(); i++) spawnNaturalOrb();
  if (!wasParked) showMenu();
}

function onRoster() {
  const people = roster();
  const rank = people.findIndex(p => p.id === net.id);
  if (rank < 0) return;
  if (net.parked && people[0].id !== net.id) return leaveMatch();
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
    s.grace = s.segs.map(g => g.fresh ? CONFIG.SEGMENT_GRACE_SECONDS : 0);
    delete s.freshCount;
    if (typeof meta.look === 'number') {
      s.bot = BOT_ROSTER[meta.look];
      s.bot.name = meta.name;
      s.bot.skin = meta.skin;
      s.bot.team = meta.team;
      s.bot.sprites = s.sprites;
      s.brain = botBrain(s, s.bot);
    } else {
      s.human = meta.pid;
      net.humanTeam[meta.pid] = meta.team;
      s.skin = meta.look;
      s.brain = null;
    }
  }
  for (const o of orbs) if (!o.natural && o.key !== 'banunu') o.life = CONFIG.DROPPED_GOOP_SECONDS;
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
  stopVictory();
  state = 'playing';
  paidOut = false;
  setSearching(false);
  startScreen.hidden = resultsScreen.hidden = skinScreen.hidden = themeScreen.hidden = passScreen.hidden = statsScreen.hidden = true;
  document.body.classList.remove('in-menu');
  timerEl.hidden = isEndless(net.mode);
  menuBtn.hidden = false;
  if (document.activeElement) document.activeElement.blur();
}

const humanSnake = (id) => snakes.find(s => s.human === id && s.alive);

function spawnHuman(id, name, skin) {
  if (humanSnake(id)) return;
  const team = net.mode === 'rvb' ? pickHumanTeam() : 0;
  net.humanTeam[id] = team;
  const s = createSnake({ name, isPlayer: id === net.id, goop: 0, team, sprites: teamSprites(playerSkins[skin], team) });
  s.brain = null;
  s.human = id;
  s.skin = skin;
  if (id === net.id) player = s;
}
function removeHuman(id) {
  const i = snakes.findIndex(s => s.human === id);
  if (i < 0) return;
  if (net.phase === 'round') killSnake(snakes[i]);
  snakes[i].alive = false;
  snakes.splice(i, 1);
}

function onInput(id, msg) {
  const input = net.inputs[id];
  if (!input || !msg) return;
  const s = humanSnake(id);
  if (msg.t === 'in' && s && Number.isFinite(msg.a)) { s.desired = msg.a; s.boosting = msg.b === 1; }
  if (msg.t === 'spawn' && net.phase === 'round') spawnHuman(id, input.name, input.skin);
  if (msg.t === 'quit') removeHuman(id);
  if (msg.t === 'resync') net.wantFull = true;
}

const activeBots = () => [...snakes.filter(s => s.alive && s.bot).map(s => s.bot), ...respawnQueue.map(r => r.bot)];

function balanceBots(delay) {
  const rvb = net.mode === 'rvb';
  const want = (rvb ? CONFIG.RVB_SNAKES : isSmallMode(net.mode) ? CONFIG.SMALL_SNAKES : MP.SNAKES) - snakes.filter(s => s.alive && s.human).length;
  for (let extra = activeBots().length - want; extra > 0; extra--) {
    const c = rvb ? teamCounts() : null;
    const big = rvb ? (c[1] >= c[2] ? 1 : 2) : 0;
    const fromTeam = (b) => !rvb || b.team === big;
    const queued = respawnQueue.findIndex(r => fromTeam(r.bot));
    if (queued >= 0) { respawnQueue.splice(queued, 1); continue; }
    const pool = snakes.filter(s => s.alive && s.bot && fromTeam(s.bot));
    const weakest = (pool.length ? pool : snakes.filter(s => s.alive && s.bot)).sort((a, b) => a.goop - b.goop)[0];
    weakest.alive = false;
    snakes.splice(snakes.indexOf(weakest), 1);
  }
  const active = activeBots();
  for (const bot of botOrder(net.mode).filter(b => !active.includes(b)).slice(0, Math.max(0, want - active.length))) {
    if (delay) respawnQueue.push({ bot, wait: delay });
    else spawnBot(gameImages, bot);
  }
}

function hostStartRound() {
  stopVictory();
  net.humanTeam = {};
  snakes.length = 0;
  orbs.length = 0;
  respawnQueue.length = 0;
  resetBanunuWait();
  for (let i = 0; i < orbTarget(); i++) spawnNaturalOrb();
  if (!net.parked) spawnHuman(net.id, playerName(), settings.skin);
  for (const [id, input] of Object.entries(net.inputs)) spawnHuman(id, input.name, input.skin);
  balanceBots(0);
  net.phase = 'round';
  timeLeft = CONFIG.ROUND_SECONDS[net.mode] || 0;
  net.wantFull = true;
  updateTimer();
  if (!net.parked) enterGame();
  updateHud();
}

function hostEndRound() {
  const me = net.parked ? [] : [[net.id, { name: playerName(), skin: settings.skin }]];
  const people = [...me, ...Object.entries(net.inputs)];
  const goopOf = (s) => s && s.alive ? s.goop : 0;
  const entries = [
    ...people.map(([id, p]) => ({ pid: id, name: p.name, look: p.skin, goop: goopOf(humanSnake(id)), team: net.humanTeam[id] || 0 })),
    ...activeBots().map(b => ({ name: b.name, look: BOT_ROSTER.indexOf(b), skin: b.skin, goop: goopOf(snakes.find(s => s.bot === b)), team: b.team || 0 })),
  ];
  entries.sort((a, b) => b.goop - a.goop);
  net.phase = 'results';
  net.podium = entries.slice(0, 5);
  net.teamTotals = net.mode === 'rvb' ? teamTotals(entries) : null;
  resultsLeft = CONFIG.RESULTS_SECONDS;
  if (!net.parked) showResults(net.podium, goopOf(player), net.teamTotals);
}

function showResults(top, myGoop, totals) {
  if (state === 'dying') return;
  const played = state === 'playing';
  state = 'results';
  const place = top.findIndex(e => e.pid === net.id);
  const earned = played ? cashOut(myGoop, place, teamWon(totals, player && player.team)) : 0;
  roundCoins.textContent = `+${earned}`;
  drawPodium(top.map(e => ({
    name: typeof e.look === 'number' ? String(e.name).slice(0, 24) : cleanName(e.name), me: e.pid === net.id, team: e.team, goop: e.goop,
    head: teamSprites(playerSkins[cleanSkin(typeof e.look === 'number' ? e.skin : e.look)], e.team).head,
  })));
  setTeamResult(totals || null);
  playVictory();
  setSearching(false);
  startScreen.hidden = skinScreen.hidden = themeScreen.hidden = passScreen.hidden = statsScreen.hidden = true;
  document.body.classList.remove('in-menu');
  menuBtn.hidden = true;
  resultsScreen.hidden = false;
}

function hostUpdate(dt) {
  if (net.parked && (!Object.keys(net.inputs).length || parkExpired())) return leaveMatch();
  if (net.phase === 'round') {
    balanceBots(CONFIG.BOT_RESPAWN_MS / 1000);
    stepWorld(dt);
    if (state === 'playing' && player && !player.alive) die();
    if (!isEndless(net.mode)) {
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
  else net.deaths.length = 0;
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
  if (net.phase === 'results') { snap.pod = net.podium; snap.rl = resultsLeft; snap.tt = net.teamTotals; }
  snap.k = net.kills.splice(0);
  snap.d = net.deaths.splice(0);
  for (const s of snakes) {
    if (!s.alive) continue;
    snap.s.push([s.id, Math.round(s.x), Math.round(s.y), +s.angle.toFixed(2), s.goop, s.eating > 0 ? 1 : 0, s.boostOn ? 1 : 0, s.segs.filter(g => g.fresh).length]);
    if (!net.known.has(s.id)) {
      net.known.add(s.id);
      snap.m.push([s.id, s.name, s.bot ? BOT_ROSTER.indexOf(s.bot) : s.skin, s.human || null, s.bot ? s.bot.skin : null, s.team || 0]);
    }
  }
  const now = new Set();
  for (const o of orbs) {
    o.id ||= nextOrbId++;
    now.add(o.id);
    if (!net.sent.has(o.id) || o.moved) snap.a.push([o.id, Math.round(o.x), Math.round(o.y), ORB_KEYS.indexOf(o.key), o.natural ? 1 : 0]);
    o.moved = false;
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
  for (const [pid, coins] of snap.k || []) if (pid === net.id) addCoins(coins);
  for (const [x, y, id] of snap.d || []) {
    const gone = net.views.get(id);
    if (gone && !gone.isPlayer) burst(gone);
    playDeath(x, y);
  }
  const before = net.phase;
  net.phase = snap.ph;
  if (snap.pod) net.podium = snap.pod;
  net.inputRate = snap.ir;
  timeLeft = snap.tl;
  updateTimer();

  if (snap.full) { net.meta.clear(); net.orbs.clear(); }
  for (const [id, name, look, pid, skin, team] of snap.m) {
    net.meta.set(id, { name: typeof look === 'number' ? String(name).slice(0, 24) : cleanName(name), look, pid, skin, team: team || 0 });
  }
  for (const [id, x, y, k, natural] of snap.a) {
    const key = ORB_KEYS[k];
    const value = key === 'banunu' ? CONFIG.BANUNU_GOOP : ORB_SIZES.find(z => key.endsWith(z.name)).value;
    const old = net.orbs.get(id);
    net.orbs.set(id, { id, x, y, key, value, natural: !!natural, px: old && (old.px ?? old.x), py: old && (old.py ?? old.y) });
  }
  for (const id of snap.r) net.orbs.delete(id);
  orbs.length = 0;
  for (const o of net.orbs.values()) orbs.push(o);

  const seen = new Set();
  for (const [id, x, y, angle, goop, eating, boosting, fresh] of snap.s) {
    const meta = net.meta.get(id);
    if (!meta) continue;
    seen.add(id);
    let s = net.views.get(id);
    if (!s) {
      s = {
        id, name: meta.name, isPlayer: meta.pid === net.id, x, y, angle, goop, freshCount: fresh || 0, alive: true, segs: [], pts: [], team: meta.team,
        sprites: teamSprites(playerSkins[cleanSkin(typeof meta.look === 'number' ? meta.skin : meta.look)], meta.team),
      };
      layTrail(s, x, y, angle);
      net.views.set(id, s);
    }
    if (s.isPlayer && goop > s.goop) playGulp();
    s.tx = x; s.ty = y; s.ta = angle; s.goop = goop; s.freshCount = fresh || 0; s.remoteBoost = !!boosting;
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
    if (snap.ph === 'round' && state !== 'playing' && state !== 'dying') enterGame();
  }
  if (snap.ph === 'results') {
    if (before !== 'results') { showResults(snap.pod, mine ? mine.goop : 0, snap.tt); net.mySnake = null; }
    resultsLeft = snap.rl;
  } else if (!mine && net.mySnake !== null && state === 'playing') {
    player.goop = net.lastGoop;
    player.alive = false;
    die();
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
    const mine = s === player && state === 'playing';
    s.boostOn = mine ? boostHeld && s.goop > 0 : s.remoteBoost;
    const speed = snakeSpeed(s);
    s.tx += Math.cos(s.ta) * speed * dt;
    s.ty += Math.sin(s.ta) * speed * dt;
    s.desired = s.angle;
    const goal = mine ? Math.atan2(pointer.y - canvas.height / 2, pointer.x - canvas.width / 2) : s.ta;
    s.angle += Math.max(-maxTurn, Math.min(maxTurn, angleDiff(goal, s.angle)));
    s.x += Math.cos(s.angle) * speed * dt;
    s.y += Math.sin(s.angle) * speed * dt;
    if (Math.hypot(s.tx - s.x, s.ty - s.y) > 200) layTrail(s, s.tx, s.ty, s.ta);
    else { s.x += (s.tx - s.x) * ease; s.y += (s.ty - s.y) * ease; }
    s.eating = Math.max(0, (s.eating || 0) - dt);
    updateTrail(s);
    rebuildSegments(s);
  }

  net.inputWait -= dt;
  if (state === 'playing' && player && net.inputWait <= 0) {
    const a = +Math.atan2(pointer.y - canvas.height / 2, pointer.x - canvas.width / 2).toFixed(2);
    const b = boostHeld ? 1 : 0;
    if (net.lastAngle === null || Math.abs(angleDiff(a, net.lastAngle)) > 0.04 || b !== (net.lastBoost || 0)) {
      net.lastAngle = a;
      net.lastBoost = b;
      net.inputWait = 1 / net.inputRate;
      send(net.up, 'in', { t: 'in', a, b });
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
