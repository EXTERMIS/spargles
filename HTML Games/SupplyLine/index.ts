import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
const BONUS_VALUES: Record<string, number> = {
  logistics: 1.5,
  industry: 3,
  deposit: 2,
  city: 1,
  refinedResources: 2.5
};
const CODE_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const projectUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
if (!projectUrl || !serviceRoleKey) {
  throw new Error("Missing Supabase environment variables for the match function.");
}

const admin = createClient(projectUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

type Cell = { player: number; health: number } | null;
type TileCooldown = { player: number; untilRound: number } | null;
type TileGrace = { player: number; untilRound: number } | null;
type GameState = {
  board: Cell[][];
  bonuses: (string | null)[][];
  revealed: boolean[][];
  cooldowns: TileCooldown[][];
  buildGrace: TileGrace[][];
  attackCooldowns: number[];
  scores: number[];
  currentPlayer: number;
  round: number;
  finished: boolean;
};
type MatchRow = {
  code: string;
  state: GameState;
  player1_id: string;
  player2_id: string | null;
  player1_online: boolean;
  player2_online: boolean;
  status: "waiting" | "playing" | "ended";
  started_at: string | null;
  version: number;
  created_at: string;
};

class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function randomInt(max: number) {
  const value = new Uint32Array(1);
  crypto.getRandomValues(value);
  return value[0] % max;
}

function createCode() {
  return Array.from(
    { length: 6 },
    () => CODE_CHARACTERS[randomInt(CODE_CHARACTERS.length)]
  ).join("");
}

function createInitialState(): GameState {
  const bonuses: (string | null)[][] = Array.from(
    { length: SIZE },
    () => Array(SIZE).fill(null)
  );
  const revealed = Array.from(
    { length: SIZE },
    () => Array(SIZE).fill(false)
  );
  const cooldowns: TileCooldown[][] = Array.from(
    { length: SIZE },
    () => Array(SIZE).fill(null)
  );
  const buildGrace: TileGrace[][] = Array.from(
    { length: SIZE },
    () => Array(SIZE).fill(null)
  );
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
  const randomBonusTypes = Object.keys(BONUS_VALUES);
  mapBonuses.push(
    randomBonusTypes[randomInt(randomBonusTypes.length)]
  );

  for (const bonus of mapBonuses) {
    const cellIndex = availableCells.splice(randomInt(availableCells.length), 1)[0];
    bonuses[Math.floor(cellIndex / SIZE)][cellIndex % SIZE] = bonus;
  }

  return {
    board: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)),
    bonuses,
    revealed,
    cooldowns,
    buildGrace,
    attackCooldowns: [0, 0],
    scores: [0, 0],
    currentPlayer: 0,
    round: 1,
    finished: false
  };
}

async function getMatch(code: string): Promise<MatchRow> {
  const { data, error } = await admin
    .from("matches")
    .select("*")
    .eq("code", code)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, "Match not found.");
  return data as MatchRow;
}

async function updateMatch(
  match: MatchRow,
  updates: Partial<MatchRow>
): Promise<MatchRow> {
  const { data, error } = await admin
    .from("matches")
    .update({ ...updates, version: match.version + 1 })
    .eq("code", match.code)
    .eq("version", match.version)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  if (!data) {
    throw new HttpError(409, "The match changed. Refresh and try again.");
  }
  return data as MatchRow;
}

function normalizeCode(value: unknown) {
  if (typeof value !== "string") {
    throw new HttpError(400, "Enter a valid match code.");
  }
  const code = value.trim().toUpperCase();
  if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(code)) {
    throw new HttpError(400, "Enter a valid 6-character match code.");
  }
  return code;
}

async function createMatch(userId: string) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const { data, error } = await admin
      .from("matches")
      .insert({
        code: createCode(),
        state: createInitialState(),
        player1_id: userId,
        status: "waiting"
      })
      .select("*")
      .single();
    if (!error) return { match: data, playerIndex: 0 };
    if (error.code !== "23505") throw error;
  }
  throw new HttpError(503, "Could not create a unique match code. Try again.");
}

async function joinMatch(code: string, userId: string) {
  const match = await getMatch(code);
  if (match.status === "ended") {
    throw new HttpError(409, "This match has ended.");
  }

  if (match.player1_id === userId) {
    const updated = match.player1_online
      ? match
      : await updateMatch(match, { player1_online: true });
    return { match: updated, playerIndex: 0 };
  }
  if (match.player2_id === userId) {
    const updated = match.player2_online
      ? match
      : await updateMatch(match, { player2_online: true });
    return { match: updated, playerIndex: 1 };
  }
  if (match.player2_id) {
    throw new HttpError(409, "This match already has two players.");
  }

  const updated = await updateMatch(match, {
    player2_id: userId,
    player2_online: true,
    status: "playing",
    started_at: match.started_at ?? new Date().toISOString()
  });
  return { match: updated, playerIndex: 1 };
}

async function leaveMatch(code: string, userId: string) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const match = await getMatch(code);
    if (match.player1_id !== userId && match.player2_id !== userId) {
      throw new HttpError(403, "You are not a player in this match.");
    }
    if (match.status === "ended") return { match };

    const updates: Partial<MatchRow> =
      match.player1_id === userId
        ? { player1_online: false }
        : { player2_online: false };
    const player1Online =
      match.player1_id === userId ? false : match.player1_online;
    const player2Online =
      match.player2_id === userId ? false : match.player2_online;
    if (match.player2_id && !player1Online && !player2Online) {
      updates.status = "ended";
    }
    try {
      return { match: await updateMatch(match, updates) };
    } catch (error) {
      if (!(error instanceof HttpError) || error.status !== 409 || attempt === 2) {
        throw error;
      }
    }
  }
  throw new HttpError(409, "The match changed. Try leaving again.");
}

function isOnBoard(row: number, column: number) {
  return row >= 0 && row < SIZE && column >= 0 && column < SIZE;
}

function getTileValue(state: GameState, row: number, column: number) {
  const cell = state.board[row][column];
  const bonus = state.bonuses[row][column];
  return 1 + (cell!.health - 1) * 0.5 + (bonus ? BONUS_VALUES[bonus] ?? 0 : 0);
}

function getLongestLine(state: GameState, player: number) {
  let longest = 0;
  let highestValue = 0;
  const visited = new Set<string>();

  for (let row = 0; row < SIZE; row += 1) {
    for (let column = 0; column < SIZE; column += 1) {
      const start = `${row},${column}`;
      if (state.board[row][column]?.player !== player || visited.has(start)) continue;

      const queue: [number, number][] = [[row, column]];
      let componentLength = 0;
      let componentValue = 0;
      visited.add(start);

      for (let index = 0; index < queue.length; index += 1) {
        const [currentRow, currentColumn] = queue[index];
        componentLength += 1;
        componentValue += getTileValue(state, currentRow, currentColumn);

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
        componentLength > longest ||
        (componentLength === longest && componentValue > highestValue)
      ) {
        longest = componentLength;
        highestValue = componentValue;
      }
    }
  }

  return highestValue;
}

async function makeMove(
  code: string,
  userId: string,
  row: unknown,
  column: unknown,
  action: unknown
) {
  if (
    !Number.isInteger(row) ||
    !Number.isInteger(column) ||
    (row as number) < 0 ||
    (row as number) >= SIZE ||
    (column as number) < 0 ||
    (column as number) >= SIZE
  ) {
    throw new HttpError(400, "Select a valid board tile.");
  }
  if (!["build", "attack", "reinforce"].includes(String(action))) {
    throw new HttpError(400, "Select a valid action.");
  }

  const match = await getMatch(code);
  if (match.status !== "playing" || match.state.finished) {
    throw new HttpError(409, "This match is not accepting moves.");
  }
  const player = match.player1_id === userId
    ? 0
    : match.player2_id === userId
      ? 1
      : -1;
  if (player < 0) throw new HttpError(403, "You are not a player in this match.");
  const online = player === 0 ? match.player1_online : match.player2_online;
  if (!online) throw new HttpError(409, "Rejoin the match before playing.");

  const state: GameState = structuredClone(match.state);
  if (!Number.isInteger(state.round) || state.round < 1) state.round = 1;
  if (!Array.isArray(state.revealed)) {
    state.revealed = state.board.map((boardRow) =>
      boardRow.map((cell) => Boolean(cell))
    );
  }
  if (!Array.isArray(state.cooldowns)) {
    state.cooldowns = Array.from(
      { length: SIZE },
      () => Array(SIZE).fill(null)
    );
  }
  if (!Array.isArray(state.buildGrace)) {
    state.buildGrace = Array.from(
      { length: SIZE },
      () => Array(SIZE).fill(null)
    );
  }
  if (!Array.isArray(state.attackCooldowns)) state.attackCooldowns = [0, 0];
  if (state.currentPlayer !== player) {
    throw new HttpError(409, "It is not your turn.");
  }
  if (action === "attack" && state.round <= GRACE_PERIOD_ROUNDS) {
    throw new HttpError(
      409,
      `Attacks are disabled for the first ${GRACE_PERIOD_ROUNDS} rounds.`
    );
  }
  if (action === "attack" && state.attackCooldowns[player] > 0) {
    throw new HttpError(409, "You cannot attack on the turn after attacking.");
  }
  const cell = state.board[row as number][column as number];
  if (action === "build") {
    if (cell) throw new HttpError(409, "That tile is occupied.");
    const cooldown = state.cooldowns[row as number][column as number];
    if (
      cooldown &&
      cooldown.player === player &&
      state.round <= cooldown.untilRound
    ) {
      throw new HttpError(409, "This tile is occupied for 1 more round.");
    }
    state.board[row as number][column as number] = { player, health: 1 };
    state.cooldowns[row as number][column as number] = null;
    for (let graceRow = 0; graceRow < SIZE; graceRow += 1) {
      for (let graceColumn = 0; graceColumn < SIZE; graceColumn += 1) {
        if (state.buildGrace[graceRow][graceColumn]?.player === player) {
          state.buildGrace[graceRow][graceColumn] = null;
        }
      }
    }
    state.buildGrace[row as number][column as number] = {
      player,
      untilRound: state.round + NEW_TILE_GRACE_ROUNDS
    };
    if (state.bonuses[row as number][column as number]) {
      state.revealed[row as number][column as number] = true;
    }
  } else if (action === "attack") {
    if (!cell || cell.player === player) {
      throw new HttpError(409, "Choose an enemy supply line.");
    }
    const grace = state.buildGrace[row as number][column as number];
    if (grace && state.round <= grace.untilRound) {
      throw new HttpError(409, "This segment is protected for 1 more round.");
    }
    if (cell.health === 1) {
      state.board[row as number][column as number] = null;
      state.buildGrace[row as number][column as number] = null;
      state.cooldowns[row as number][column as number] = {
        player: cell.player,
        untilRound: state.round + 1
      };
    } else {
      cell.health -= 1;
    }
  } else {
    if (!cell || cell.player !== player) {
      throw new HttpError(409, "Choose your own supply line.");
    }
    cell.health += 1;
  }

  if (state.attackCooldowns[player] > 0) state.attackCooldowns[player] -= 1;
  if (action === "attack") state.attackCooldowns[player] = 1;

  if (player === 0) {
    state.currentPlayer = 1;
  } else {
    state.scores[0] += getLongestLine(state, 0);
    state.scores[1] += getLongestLine(state, 1);
    state.finished = state.scores.some((score) => score >= WIN_SCORE);
    state.currentPlayer = 0;
    if (!state.finished) state.round += 1;
  }

  const updated = await updateMatch(match, {
    state,
    status: state.finished ? "ended" : match.status
  });
  return { match: updated };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const authorization = request.headers.get("Authorization");
    if (!authorization) throw new HttpError(401, "Sign in before joining a match.");
    const accessToken = authorization.replace(/^Bearer\s+/i, "").trim();
    if (!accessToken || accessToken === authorization) {
      throw new HttpError(401, "Your session expired. Try again.");
    }
    const { data: userData, error: userError } = await admin.auth.getUser(accessToken);
    if (userError || !userData.user) {
      throw new HttpError(401, "Your session expired. Try again.");
    }

    const body = await request.json();
    if (!body || typeof body !== "object") {
      throw new HttpError(400, "Invalid match request.");
    }
    const action = body.action;
    let result: { match: MatchRow; playerIndex?: number };
    if (action === "create") {
      result = await createMatch(userData.user.id);
    } else if (action === "join") {
      result = await joinMatch(normalizeCode(body.code), userData.user.id);
    } else if (action === "leave") {
      result = await leaveMatch(normalizeCode(body.code), userData.user.id);
    } else if (action === "move") {
      result = await makeMove(
        normalizeCode(body.code),
        userData.user.id,
        body.row,
        body.column,
        body.moveAction
      );
    } else {
      throw new HttpError(400, "Unknown match action.");
    }

    if (result.playerIndex === undefined) {
      result.playerIndex =
        result.match.player1_id === userData.user.id ? 0 : 1;
    }
    return jsonResponse(result);
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ error: error.message }, error.status);
    }
    console.error("Supply Line match request failed:", error);
    return jsonResponse({ error: "Match service error. Try again." }, 500);
  }
});
