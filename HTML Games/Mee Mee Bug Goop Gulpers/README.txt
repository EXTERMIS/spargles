Mee Mee Bug Goop Gulpers

Run with a local server (or just open index.html):
  python3 -m http.server 8000
then open http://localhost:8000

Controls: move the mouse (or drag a finger) to steer. You always move forward.
Space / Enter starts from the menu. Esc returns to the menu.

Menu: set your name, pick a skin and a mode. Dying returns you to the menu.
  Timed    1:00, 3:00 or 5:00 rounds, podium shows the top five, then everyone restarts.
  Tiny     3:00 round in a much smaller arena with 10 snakes (SMALL_* in CONFIG). Pays 5:00 prizes.
  Tiny Endless  the tiny arena with no timer. Pays 2 coins per 10 goop and half the usual kill coins.
  Endless  no timer. Leave with the Menu button or Esc.

Names: swears and slurs are blocked (filter.js; add words to EXTRA_BLOCKED).
A tick plays each second for the last 10 seconds, and assets/sounds/victory.mp3 plays when the winners show.
Both follow the Sounds slider. 4th and 5th place get no prize coins.
Settings > UI slider (settings.uiVolume) sets the button click, assets/sounds/click.mp3.
Coins: 1 per 10 goop when a run ends (3 per 10 in Endless, 2 in Tiny Endless). 1st / 2nd / 3rd prizes: 5:00 and Tiny = 100/50/25, 3:00 and RvB = 60/30/15, 1:00 = 20/10/5. Winning RvB team: +50 each. Kills: 2 per full 100 goop the victim had (1 if under 100). Tiny Endless pays half for kills.
Skins: Yellow is free; colors cost 30, Classic 60, Nay Nay 75, Extreme and Music Box 105,
Bee and 404 150, Corrupt Voyager 300 (SKINS in game.js).
Themes: Menu > Themes sells UI colors + map border color (THEMES in game.js; Default is free).
Music: assets/music/Coconut_Phase.mp3 loops in the background. Menu > Settings has a music volume slider
(saved as settings.volume). Browsers only allow audio after the first click or key press.
Sounds: Settings > Sounds slider (settings.sfxVolume) and the "Super hyper realistic death sounds" toggle (off by
default). When on, each death plays a random assets/sounds/death1-11.mp3, quieter with distance and silent past
HEAR_RANGE (game.js). Deaths can overlap. They work from the local server or a double-clicked index.html.
Chat: in an online match press Enter (or tap the box) to type, Enter to send, Esc to cancel. Only real players
chat; bots never do. Messages go through the same filter as names (filter.js), max 100 chars, 1 per second.
Goop dropped by a dead snake disappears after 15 seconds. Newly grown segments are faded and harmless for
5 seconds (DROPPED_GOOP_SECONDS / SEGMENT_GRACE_SECONDS in CONFIG).
Banunu: appears in batches of 5 (BANUNU_COUNT / BANUNU_WAIT in CONFIG) and each is worth 50 goop.

The intro (boot.js, boot.css, assets/boot/) comes from Roman Defense.
Bots wear random skins, cheaper ones more often (randomSkin in game.js).
Bot personalities and difficulty are in BOT_ROSTER and SKILLS in game.js. Bot names are separate: BOT_NAMES
in game.js is a pool, and each bot gets a random unused name every time it spawns, so a name never
determines how a bot plays.

Assets (all in assets/):
  floor.png, head.png, head_eat.png, body.png   your art
  outside.png   tiled texture for the area outside the arena
  orbs/<color>_<small|medium|large>.png   goop orbs
  fonts/RasterForge.ttf     pixel font: Raster Forge by GGBotNet (CC0)

Tuning lives in the CONFIG block at the top of game.js.

  fonts/pirkkala.ttf        title font on the start menu

Live matches (net.js)
  Start joins a public match for the chosen mode, or opens one if none has room.
  Each person takes a bot's place (30 snakes total, 10 in Tiny; up to 6 people per match).
  Dying or pressing Menu leaves the match. If the host leaves, the next player takes over.
  A host who dies or opens the menu keeps hosting from there; pressing Start in the same mode drops them back in.
  They hand over when they Start a different mode, close the game, or after 3 minutes away (PARK_SECONDS in
  net.js; timed modes wait for the round to end).
  If Supabase can't be reached, you play offline against bots.
  Uses Realtime broadcast and presence only (no tables). supabase-config.js points at
  this game's own Supabase project; public channel access must be allowed there.
  The free plan's 100 messages/sec is shared by the whole project (about one busy match).

Speed, boost and controls
  Longer snakes are slightly slower (SLOWDOWN_PER_SEGMENT / MIN_SPEED_FRACTION in CONFIG, game.js).
  Hold the boost key (Shift by default) to go BOOST_MULT times faster; it burns BOOST_GOOP_PER_SEC goop a second.
  Settings > Controls lets players rebind Open chat (Enter) and Boost (Shift) to any key or to mouse 4 / 5.
  Binds are saved in the player's settings; binding a key already used by the other action swaps them.

Red vs Blue (RvB) mode
  Everyone is tinted red or blue. Lobbies hold RVB_SNAKES snakes (30 = 15 per team) and the round is 3:00.
  Real players are split as evenly as possible between the teams; bots fill the rest and are trimmed from the bigger team.
  The winning team is the one with the most total goop when time runs out. Teams don't change collisions.

The Goop Pass has 30 tiers; the Chaos super styles are last, then Toxic Corrupt Voyager. Animated or solo-head skins use end: / solo: frame counts (see GOOP_PASS in game.js).

Bots boost in short bursts (Banunu, escaping, cutting off). All styles but the coward also try to cut off nearby snakes, players first. Tune BOT_BOOST, BOT_CUT and SKILLS boost / rest / cut / cutRest in game.js.
assets/sounds/gulp.mp3 plays when you eat goop; its volume follows the Sounds slider. Settings has a Gulp sound toggle (on by default); GULP_LEVEL in game.js sets its mix.
