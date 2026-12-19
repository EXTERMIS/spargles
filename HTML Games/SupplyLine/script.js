const SIZE = 7;
const WIN_SCORE = 400;
const GRACE_PERIOD_ROUNDS = 3;
const NEW_TILE_GRACE_ROUNDS = 1;
const DIRECTIONS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1]
];
const BONUS_TILES = {
  logistics: { name: "Logistics", value: 1.5, image: "assets/Logistics.png" },
  industry: { name: "Industry", value: 3, image: "assets/Industry.png" },
  refinedResources: {
    name: "Refined Resources",
    value: 2.5,
    image: "assets/Refined Resources.png"
  },
  deposit: { name: "Deposit", value: 2, image: "assets/Deposit.png" },
  city: { name: "City", value: 1, image: "assets/City.png" }
};

const boardElement = document.querySelector("#board");
const cellMenu = document.querySelector("#cell-menu");
const cellMenuPoi = document.querySelector("#cell-menu-poi");
const cellMenuPoiName = document.querySelector("#cell-menu-poi-name");
const cellMenuPoiBonus = document.querySelector("#cell-menu-poi-bonus");
const rulesButton = document.querySelector("#rules-button");
const rulesDialog = document.querySelector("#rules-dialog");
const menuItems = [...cellMenu.querySelectorAll(".menu-item")];
const attackMenuItem = menuItems.find((item) => item.dataset.action === "attack");
const buildMenuItem = menuItems.find((item) => item.dataset.action === "build");
const playerCards = [
  document.querySelector("#player-one-card"),
  document.querySelector("#player-two-card")
];
const scoreElements = [
  document.querySelector("#player-one-score"),
  document.querySelector("#player-two-score")
];
const projectionElements = [
  document.querySelector("#player-one-next"),
  document.querySelector("#player-two-next")
];
const mainMenu = document.querySelector("#main-menu");
const mainMenuActions = document.querySelector("#main-menu-actions");
const createMatchButton = document.querySelector("#create-match-button");
const createOfflineMatchButton = document.querySelector("#create-offline-match-button");
const joinMatchButton = document.querySelector("#join-match-button");
const joinForm = document.querySelector("#join-form");
const joinCodeInput = document.querySelector("#join-code-input");
const joinMessage = document.querySelector("#join-message");
const joinBackButton = document.querySelector("#join-back-button");
const menuMessage = document.querySelector("#menu-message");
const matchScreen = document.querySelector("#match-screen");
const matchCodeElement = document.querySelector("#match-code");
const matchCodeLabel = document.querySelector("#match-code-label");
const matchStatusElement = document.querySelector("#match-status");
const matchBackButton = document.querySelector("#match-back-button");
const newMatchButton = document.querySelector("#new-match-button");
const matchRoundElement = document.querySelector("#match-round");
const matchTimerElement = document.querySelector("#match-timer");

let state;
let selectedCell = null;
let selectedCellButton = null;
let matchStartedAt = 0;
let matchTimerInterval = null;
let supabaseClient = null;
let matchChannel = null;
let currentMatch = null;
let currentPlayerIndex = null;
let matchMode = null;

function createBonusMap() {
  const bonuses = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const availableCells = Array.from({ length: SIZE * SIZE }, (_, index) => index);
  const mapBonuses = [
    "city",
    "city",
    "city",
    "logistics",
    "logistics",
    "deposit",
    "industry",
    "refinedResources"
  ];
  const randomBonusTypes = Object.keys(BONUS_TILES);
  mapBonuses.push(
    randomBonusTypes[Math.floor(Math.random() * randomBonusTypes.length)]
  );

  mapBonuses.forEach((type) => {
    const randomIndex = Math.floor(Math.random() * availableCells.length);
    const cellIndex = availableCells.splice(randomIndex, 1)[0];
    const row = Math.floor(cellIndex / SIZE);
    const column = cellIndex % SIZE;
    bonuses[row][column] = type;
  });

  return bonuses;
}

function renderBoard(longestLines) {
  boardElement.replaceChildren();
  const viewPlayer = getViewPlayer();

  state.board.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "cell";
      const bonus = state.bonuses[rowIndex][columnIndex];
      const cooldown = getActiveCooldown(rowIndex, columnIndex);
      const protectedFromAttack =
        cell &&
        cell.player !== viewPlayer &&
        isTileProtectedFromAttack(rowIndex, columnIndex);
      if (bonus) {
        button.classList.add("has-bonus");
      }
      if (!cell && cooldown?.player === viewPlayer) {
        button.classList.add("cooldown");
      }
      if (protectedFromAttack) {
        button.classList.add("grace-protected");
      }
      button.setAttribute("role", "gridcell");
      button.setAttribute("aria-haspopup", "menu");
      button.setAttribute("aria-expanded", "false");
      button.dataset.row = String(rowIndex);
      button.dataset.column = String(columnIndex);
      button.setAttribute(
        "aria-label",
        getCellLabel(cell, rowIndex, columnIndex, longestLines)
      );
      button.disabled = state.finished;
      button.addEventListener("click", (event) =>
        openCellMenu(rowIndex, columnIndex, button, event)
      );

      if (bonus) {
        const icon = document.createElement("img");
        icon.className = "bonus-icon";
        icon.src = state.revealed[rowIndex][columnIndex]
          ? BONUS_TILES[bonus].image
          : "assets/Hidden.png";
        icon.alt = "";
        icon.setAttribute("aria-hidden", "true");
        button.append(icon);
      }

      if (cell) {
        button.classList.add("occupied");
        const player = cell.player;
        button.classList.add(player === 0 ? "player-one" : "player-two");
        if (longestLines[player].cells.has(`${rowIndex},${columnIndex}`)) {
          button.classList.add(
            player === 0 ? "longest-player-one" : "longest-player-two"
          );
        }

        const marker = document.createElement("span");
        marker.className = "cell-marker";
        marker.textContent = String(cell.health);
        marker.setAttribute("aria-hidden", "true");
        button.append(marker);
      }

      boardElement.append(button);
    });
  });
}

function getCellLabel(cell, row, column, longestLines) {
  const position = `Row ${row + 1}, column ${column + 1}`;
  const bonus = state.bonuses[row][column];
  const revealed = state.revealed[row][column];
  const cooldown = getActiveCooldown(row, column);
  const bonusLabel = bonus && revealed
    ? `, ${BONUS_TILES[bonus].name} bonus worth ${BONUS_TILES[bonus].value}`
    : bonus
      ? ", hidden POI"
      : "";
  if (!cell) {
    const cooldownLabel = cooldown?.player === getViewPlayer()
      ? `, occupied for Player ${cooldown.player + 1} for 1 round`
      : "";
    return `${position}, empty${bonusLabel}${cooldownLabel}`;
  }
  const longest = longestLines[cell.player].cells.has(`${row},${column}`)
    ? ", on longest line"
    : "";
  const graceLabel =
    cell.player !== getViewPlayer() && isTileProtectedFromAttack(row, column)
      ? ", protected from attack"
      : "";
  return `${position}, Player ${cell.player + 1}, health ${cell.health}${bonusLabel}${longest}${graceLabel}`;
}

function updateDisplay() {
  const longestLines = [getLongestLine(0), getLongestLine(1)];
  newMatchButton.hidden = !state.finished;
  matchRoundElement.textContent = `Round ${state.round}`;
  renderBoard(longestLines);
  scoreElements.forEach((element, index) => {
    element.textContent = formatScore(state.scores[index]);
    const projection = `+${formatScore(longestLines[index].score)}`;
    projectionElements[index].textContent = projection;
    projectionElements[index].setAttribute(
      "aria-label",
      `Projected points at the end of the round: ${projection}`
    );
  });
  playerCards.forEach((card, index) => {
    const active = !state.finished && index === state.currentPlayer;
    card.classList.toggle("active", active);
    card.classList.toggle("winner", state.finished && state.scores[index] >= WIN_SCORE);
    if (active) {
      card.setAttribute("aria-current", "step");
    } else {
      card.removeAttribute("aria-current");
    }
  });
}

function formatScore(score) {
  return score.toFixed(1).replace(/\.0$/, "");
}

function updateMatchTimer() {
  const elapsedSeconds = Math.floor((Date.now() - matchStartedAt) / 1000);
  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;
  const pad = (value) => String(value).padStart(2, "0");

  matchTimerElement.textContent =
    hours > 0
      ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
      : `${pad(Math.floor(elapsedSeconds / 60))}:${pad(seconds)}`;
}

function syncMatchTimer(startedAt, status) {
  const timestamp = startedAt ? Date.parse(startedAt) : 0;
  if (!timestamp) {
    stopMatchTimer();
    matchStartedAt = 0;
    matchTimerElement.textContent = "00:00";
    return;
  }
  if (timestamp !== matchStartedAt) {
    stopMatchTimer();
    matchStartedAt = timestamp;
  }
  updateMatchTimer();
  if (status === "playing" && matchTimerInterval === null) {
    matchTimerInterval = window.setInterval(updateMatchTimer, 1000);
  } else if (status !== "playing") {
    stopMatchTimer();
  }
}

function stopMatchTimer() {
  if (matchTimerInterval !== null) {
    window.clearInterval(matchTimerInterval);
    matchTimerInterval = null;
  }
}

function openCellMenu(row, column, button, event) {
  if (state.finished) return;

  if (selectedCellButton) {
    selectedCellButton.setAttribute("aria-expanded", "false");
  }
  selectedCell = { row, column };
  selectedCellButton = button;
  button.setAttribute("aria-expanded", "true");

  const cell = state.board[row][column];
  const player = state.currentPlayer;
  const canAct = isLocalPlayerTurn();
  const globalGraceRounds = getGraceRoundsRemaining();
  const cooldown = getActiveCooldown(row, column);
  const buildGrace = getActiveBuildGrace(row, column);
  const buildBlocked = cooldown?.player === player;
  const attackOnCooldown = (state.attackCooldowns?.[player] ?? 0) > 0;
  const protectedTarget = Boolean(
    cell &&
    cell.player !== player &&
    (globalGraceRounds > 0 || buildGrace)
  );
  const displayedGraceRounds = globalGraceRounds > 0
    ? globalGraceRounds
    : protectedTarget
      ? NEW_TILE_GRACE_ROUNDS
      : 0;
  buildMenuItem.textContent = buildBlocked
    ? "Build (Occupied: 1 Round)"
    : "Build";
  attackMenuItem.textContent = displayedGraceRounds > 0
    ? `Attack (Grace Period: ${displayedGraceRounds} ${displayedGraceRounds === 1 ? "Round" : "Rounds"})`
    : attackOnCooldown
      ? "Attack (Cooldown: 1 Turn)"
      : "Attack";
  cellMenu.classList.toggle("grace-period", displayedGraceRounds > 0 || attackOnCooldown);
  cellMenu.classList.toggle("cooldown", buildBlocked);
  const availableActions = {
    build: canAct && !cell && !buildBlocked,
    attack: canAct && !attackOnCooldown && !protectedTarget && Boolean(cell && cell.player !== player),
    reinforce: canAct && Boolean(cell && cell.player === player)
  };
  menuItems.forEach((item) => {
    item.disabled = !availableActions[item.dataset.action];
  });

  const bonus = state.bonuses[row][column];
  if (bonus && state.revealed[row][column]) {
    const tile = BONUS_TILES[bonus];
    cellMenuPoi.hidden = false;
    cellMenuPoiName.textContent = tile.name;
    cellMenuPoiBonus.textContent =
      `+${formatScore(tile.value)} value to any supply line segment on it.`;
    cellMenu.setAttribute(
      "aria-label",
      `${tile.name} bonus, plus ${formatScore(tile.value)} value. Tile actions`
    );
  } else {
    cellMenuPoi.hidden = true;
    cellMenu.setAttribute("aria-label", "Tile actions");
  }

  cellMenu.hidden = false;
  const bounds = button.getBoundingClientRect();
  const x = event.detail === 0 ? bounds.left + bounds.width / 2 : event.clientX;
  const y = event.detail === 0 ? bounds.top + bounds.height / 2 : event.clientY;
  const left = Math.max(8, Math.min(x + 6, window.innerWidth - cellMenu.offsetWidth - 8));
  const top = Math.max(8, Math.min(y + 6, window.innerHeight - cellMenu.offsetHeight - 8));
  cellMenu.style.left = `${left}px`;
  cellMenu.style.top = `${top}px`;

  const firstEnabled = menuItems.find((item) => !item.disabled);
  if (firstEnabled) firstEnabled.focus();
}

function closeCellMenu(restoreFocus = false) {
  cellMenu.hidden = true;
  if (selectedCellButton) {
    selectedCellButton.setAttribute("aria-expanded", "false");
  }
  if (restoreFocus && selectedCellButton?.isConnected) {
    selectedCellButton.focus();
  }
  selectedCell = null;
  selectedCellButton = null;
}

async function performAction(action) {
  if (!selectedCell || !isLocalPlayerTurn()) return;
  const { row, column } = selectedCell;
  closeCellMenu();
  if (matchMode === "offline") {
    performOfflineAction(action, row, column);
    return;
  }
  try {
    const result = await invokeMatch("move", {
      code: currentMatch.code,
      row,
      column,
      moveAction: action
    });
    applyMatchRow(result.match);
  } catch (error) {
    setMatchStatus(error.message);
  }
}

function performOfflineAction(action, row, column) {
  const cell = state.board[row][column];
  const player = state.currentPlayer;

  if (action === "build") {
    state.board[row][column] = { player, health: 1 };
    state.cooldowns[row][column] = null;
    state.buildGrace.forEach((graceRow, graceRowIndex) => {
      graceRow.forEach((grace, graceColumnIndex) => {
        if (grace?.player === player) {
          state.buildGrace[graceRowIndex][graceColumnIndex] = null;
        }
      });
    });
    state.buildGrace[row][column] = {
      player,
      untilRound: state.round + NEW_TILE_GRACE_ROUNDS
    };
    if (state.bonuses[row][column]) state.revealed[row][column] = true;
  } else if (action === "attack") {
    if (
      !cell ||
      cell.player === player ||
      isTileProtectedFromAttack(row, column) ||
      state.attackCooldowns[player] > 0
    ) {
      return;
    }
    if (cell.health === 1) {
      state.board[row][column] = null;
      state.buildGrace[row][column] = null;
      state.cooldowns[row][column] = {
        player: cell.player,
        untilRound: state.round + 1
      };
    } else {
      cell.health -= 1;
    }
  } else {
    cell.health += 1;
  }

  if (state.attackCooldowns[player] > 0) state.attackCooldowns[player] -= 1;
  if (action === "attack") state.attackCooldowns[player] = 1;

  if (player === 0) {
    state.currentPlayer = 1;
  } else {
    state.scores[0] += getLongestLine(0).score;
    state.scores[1] += getLongestLine(1).score;
    state.finished = state.scores.some((score) => score >= WIN_SCORE);
    state.currentPlayer = 0;
    if (!state.finished) state.round += 1;
  }

  if (state.finished) stopMatchTimer();
  updateDisplay();
  if (state.finished) {
    const winner = state.scores.findIndex((score) => score >= WIN_SCORE);
    setMatchStatus(`Player ${winner + 1} wins`);
  } else {
    setMatchStatus(`Player ${state.currentPlayer + 1}'s turn`);
  }
}

function getLongestLine(player) {
  let longest = 0;
  let highestValue = 0;
  const cells = new Set();
  const visited = new Set();

  for (let row = 0; row < SIZE; row += 1) {
    for (let column = 0; column < SIZE; column += 1) {
      const start = `${row},${column}`;
      if (state.board[row][column]?.player !== player || visited.has(start)) continue;

      const queue = [[row, column]];
      const component = [];
      let componentValue = 0;
      visited.add(start);

      for (let index = 0; index < queue.length; index += 1) {
        const [currentRow, currentColumn] = queue[index];
        component.push(`${currentRow},${currentColumn}`);
        componentValue += getTileValue(currentRow, currentColumn);

        for (const [rowStep, columnStep] of DIRECTIONS) {
          const nextRow = currentRow + rowStep;
          const nextColumn = currentColumn + columnStep;
          const next = `${nextRow},${nextColumn}`;
          if (
            isOnBoard(nextRow, nextColumn) &&
            state.board[nextRow][nextColumn]?.player === player &&
            !visited.has(next)
          ) {
            visited.add(next);
            queue.push([nextRow, nextColumn]);
          }
        }
      }

      if (
        component.length > longest ||
        (component.length === longest && componentValue > highestValue)
      ) {
        longest = component.length;
        highestValue = componentValue;
        cells.clear();
      }
      if (component.length === longest && componentValue === highestValue) {
        component.forEach((position) => cells.add(position));
      }
    }
  }

  return { length: longest, score: highestValue, cells };
}

function getTileValue(row, column) {
  const cell = state.board[row][column];
  const bonus = state.bonuses[row][column];
  return 1 + (cell.health - 1) * 0.5 + (bonus ? BONUS_TILES[bonus].value : 0);
}

function isOnBoard(row, column) {
  return row >= 0 && row < SIZE && column >= 0 && column < SIZE;
}

function getGraceRoundsRemaining() {
  return Math.max(0, GRACE_PERIOD_ROUNDS - state.round + 1);
}

function getViewPlayer() {
  if (matchMode === "online" && currentPlayerIndex !== null) {
    return currentPlayerIndex;
  }
  return state.currentPlayer;
}

function getActiveBuildGrace(row, column) {
  const grace = state.buildGrace[row]?.[column];
  return grace && state.round <= grace.untilRound ? grace : null;
}

function isTileProtectedFromAttack(row, column) {
  return state.round <= GRACE_PERIOD_ROUNDS ||
    Boolean(getActiveBuildGrace(row, column));
}

function getActiveCooldown(row, column) {
  const cooldown = state.cooldowns[row]?.[column];
  return cooldown && state.round <= cooldown.untilRound ? cooldown : null;
}

function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;

  const url = window.SUPABASE_URL;
  const publishableKey = window.SUPABASE_PUBLISHABLE_KEY;
  if (
    !url ||
    !publishableKey ||
    url.includes("YOUR_PROJECT_ID") ||
    publishableKey.includes("YOUR_SUPABASE")
  ) {
    throw new Error("Add your Supabase URL and publishable key to supabase-config.js.");
  }
  if (!window.supabase?.createClient) {
    throw new Error("Supabase client failed to load. Check your internet connection.");
  }

  supabaseClient = window.supabase.createClient(url, publishableKey);
  return supabaseClient;
}

async function invokeMatch(action, payload = {}) {
  const client = getSupabaseClient();
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw sessionError;
  if (!sessionData.session) {
    const { error } = await client.auth.signInAnonymously();
    if (error) throw error;
  }

  const { data, error } = await client.functions.invoke("match", {
    body: { action, ...payload }
  });
  if (error) {
    if (data?.error) throw new Error(data.error);
    if (error.context && typeof error.context.clone === "function") {
      const responseBody = await error.context.clone().json();
      if (typeof responseBody?.error === "string") {
        throw new Error(responseBody.error);
      }
    }
    throw error;
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

function isLocalPlayerTurn() {
  if (!state || state.finished) return false;
  if (matchMode === "offline") return true;
  if (!currentMatch || currentPlayerIndex === null) return false;
  const isOnline = currentPlayerIndex === 0
    ? currentMatch.player1_online
    : currentMatch.player2_online;
  return currentMatch.status === "playing" &&
    isOnline &&
    state.currentPlayer === currentPlayerIndex;
}

function applyMatchRow(match) {
  currentMatch = match;
  state = match.state;
  if (!Number.isInteger(state.round) || state.round < 1) state.round = 1;
  if (!Array.isArray(state.revealed)) {
    state.revealed = state.board.map((row) => row.map((cell) => Boolean(cell)));
  }
  if (!Array.isArray(state.cooldowns)) {
    state.cooldowns = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  }
  if (!Array.isArray(state.buildGrace)) {
    state.buildGrace = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  }
  if (!Array.isArray(state.attackCooldowns)) state.attackCooldowns = [0, 0];
  if (match.status === "ended") state.finished = true;
  closeCellMenu();
  matchCodeElement.textContent = match.code;
  syncMatchTimer(match.started_at, match.status);
  updateDisplay();

  if (match.status === "waiting") {
    setMatchStatus("Waiting for another player");
  } else if (match.status === "ended") {
    const winner = state.scores.findIndex((score) => score >= WIN_SCORE);
    setMatchStatus(winner >= 0 ? `Player ${winner + 1} wins` : "Match ended");
  } else if (!match.player1_online) {
    setMatchStatus("Player 1 is away — waiting to rejoin");
  } else if (!match.player2_online) {
    setMatchStatus("Player 2 is away — waiting to rejoin");
  } else if (state.currentPlayer === currentPlayerIndex) {
    setMatchStatus("Your turn");
  } else {
    setMatchStatus(`Player ${state.currentPlayer + 1}'s turn`);
  }
}

function setMatchStatus(message) {
  const isTurnStatus = message === "Your turn" ||
    /^Player [12]'s turn$/.test(message);
  matchStatusElement.hidden = isTurnStatus;
  matchStatusElement.textContent = isTurnStatus ? "" : message;
}

function showOfflineMatch() {
  matchMode = "offline";
  currentMatch = null;
  currentPlayerIndex = null;
  state = {
    board: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)),
    bonuses: createBonusMap(),
    revealed: Array.from({ length: SIZE }, () => Array(SIZE).fill(false)),
    cooldowns: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)),
    buildGrace: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)),
    attackCooldowns: [0, 0],
    scores: [0, 0],
    currentPlayer: 0,
    round: 1,
    finished: false
  };
  mainMenu.hidden = true;
  matchScreen.hidden = false;
  joinForm.hidden = true;
  matchCodeLabel.hidden = true;
  matchCodeElement.hidden = true;
  matchCodeElement.textContent = "";
  closeCellMenu();
  updateDisplay();
  syncMatchTimer(new Date().toISOString(), "playing");
  setMatchStatus("Player 1's turn");
}

function showOnlineMatch(result) {
  matchMode = "online";
  currentPlayerIndex = result.playerIndex;
  mainMenu.hidden = true;
  matchScreen.hidden = false;
  mainMenuActions.hidden = false;
  joinForm.hidden = true;
  menuMessage.textContent = "";
  joinMessage.textContent = "";
  joinCodeInput.value = "";
  matchCodeLabel.hidden = false;
  matchCodeElement.hidden = false;
  closeCellMenu();
  applyMatchRow(result.match);
  subscribeToMatch(result.match.code).catch((error) => {
    setMatchStatus(error.message);
  });
}

async function subscribeToMatch(code) {
  const client = getSupabaseClient();
  if (matchChannel) {
    await client.removeChannel(matchChannel);
  }
  matchChannel = client
    .channel(`match:${code}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "matches",
        filter: `code=eq.${code}`
      },
      (payload) => applyMatchRow(payload.new)
    )
    .subscribe((status) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        setMatchStatus("Realtime connection lost");
      }
    });
}

function returnToMenu() {
    currentMatch = null;
    currentPlayerIndex = null;
    matchMode = null;
    stopMatchTimer();
    matchStartedAt = 0;
    matchTimerElement.textContent = "00:00";
    matchCodeLabel.hidden = false;
    matchCodeElement.hidden = false;
    matchCodeElement.textContent = "";
    matchStatusElement.textContent = "";
    closeCellMenu();
    matchScreen.hidden = true;
    mainMenu.hidden = false;
    mainMenuActions.hidden = false;
    joinForm.hidden = true;
    joinCodeInput.value = "";
    joinMessage.textContent = "";
    menuMessage.textContent = "";
}

async function leaveMatch() {
    if (matchMode === "offline") {
      returnToMenu();
      return;
    }
    if (!currentMatch) return;
  matchBackButton.disabled = true;
  try {
    await invokeMatch("leave", { code: currentMatch.code });
    if (matchChannel && supabaseClient) {
      await supabaseClient.removeChannel(matchChannel);
    }
    matchChannel = null;
    returnToMenu();
  } catch (error) {
    setMatchStatus(error.message);
  } finally {
    matchBackButton.disabled = false;
  }
}

menuItems.forEach((item) => {
  item.addEventListener("click", () => performAction(item.dataset.action));
});

rulesButton.addEventListener("click", () => rulesDialog.showModal());

createMatchButton.addEventListener("click", async () => {
  createMatchButton.disabled = true;
  menuMessage.textContent = "";
  try {
    const result = await invokeMatch("create");
    showOnlineMatch(result);
  } catch (error) {
    menuMessage.textContent = error.message;
  } finally {
    createMatchButton.disabled = false;
  }
});

createOfflineMatchButton.addEventListener("click", showOfflineMatch);

joinMatchButton.addEventListener("click", () => {
  menuMessage.textContent = "";
  mainMenuActions.hidden = true;
  joinForm.hidden = false;
  joinCodeInput.focus();
});

joinBackButton.addEventListener("click", () => {
  joinForm.hidden = true;
  mainMenuActions.hidden = false;
  joinMessage.textContent = "";
});

joinForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const code = joinCodeInput.value.trim().toUpperCase();
  if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(code)) {
    joinMessage.textContent = "Enter a 6-character join code.";
    return;
  }
  const submitButton = joinForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  joinMessage.textContent = "";
  try {
    const result = await invokeMatch("join", { code });
    showOnlineMatch(result);
  } catch (error) {
    joinMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

matchBackButton.addEventListener("click", leaveMatch);

newMatchButton.addEventListener("click", async () => {
  if (matchMode === "offline") {
    showOfflineMatch();
    return;
  }
  if (matchMode !== "online") return;

  newMatchButton.disabled = true;
  try {
    const result = await invokeMatch("create");
    showOnlineMatch(result);
  } catch (error) {
    setMatchStatus(error.message);
  } finally {
    newMatchButton.disabled = false;
  }
});

document.addEventListener("pointerdown", (event) => {
  if (!cellMenu.hidden && !cellMenu.contains(event.target)) {
    closeCellMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (cellMenu.hidden) return;

  if (event.key === "Escape") {
    closeCellMenu(true);
    return;
  }

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const enabledItems = menuItems.filter((item) => !item.disabled);
    const currentIndex = enabledItems.indexOf(document.activeElement);
    const direction = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + direction + enabledItems.length) % enabledItems.length;
    enabledItems[nextIndex].focus();
  }
});

