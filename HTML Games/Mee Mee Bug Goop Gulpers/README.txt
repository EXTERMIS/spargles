Mee Mee Bug Goop Gulpers

Run with a local server (or just open index.html):
  python3 -m http.server 8000
then open http://localhost:8000

Controls: move the mouse (or drag a finger) to steer. You always move forward.
Space / Enter starts from the menu. Esc returns to the menu.

Menu: set your name, pick a skin and a mode. Dying returns you to the menu.
  Timed    1:00, 3:00 or 5:00 rounds, podium for the top three, then everyone restarts.
  Endless  no timer. Leave with the Menu button or Esc.

Names: swears and slurs are blocked (filter.js; add words to EXTRA_BLOCKED).
Coins: 1 per 10 goop when a run ends, plus 100 / 50 / 25 for 1st / 2nd / 3rd.
Skins: Yellow is free; colors cost 30, Classic 60, Nay Nay 75, Extreme and Music Box 105,
Bee and 404 150, Corrupt Voyager 300 (SKINS in game.js).
Music: assets/music/Coconut_Phase.mp3 loops in the background. Menu > Settings has a music volume slider
(saved as settings.volume). Browsers only allow audio after the first click or key press.
Banunu: appears rarely and is worth 50 goop.

The intro (boot.js, boot.css, assets/boot/) comes from Roman Defense.
Bots wear random skins, cheaper ones more often (randomSkin in game.js).
Bot personalities and difficulty are in BOT_ROSTER and SKILLS in game.js.

Assets (all in assets/):
  floor.png, head.png, head_eat.png, body.png   your art
  orbs/<color>_<small|medium|large>.png   goop orbs
  fonts/RasterForge.ttf     pixel font: Raster Forge by GGBotNet (CC0)

Tuning lives in the CONFIG block at the top of game.js.

  fonts/pirkkala.ttf        title font on the start menu

Live matches (net.js)
  Start joins a public match for the chosen mode, or opens one if none has room.
  Each person takes a bot's place (13 snakes total, up to 6 people per match).
  Dying or pressing Menu leaves the match. If the host leaves, the next player takes over.
  If Supabase can't be reached, you play offline against bots.
  Uses Realtime broadcast and presence only (no tables). supabase-config.js points at
  this game's own Supabase project; public channel access must be allowed there.
  The free plan's 100 messages/sec is shared by the whole project (about one busy match).
