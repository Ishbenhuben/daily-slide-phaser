import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import type {
  LeaderboardMode,
  LeaderboardResponse,
  SubmitLeaderboardScoreResponse,
} from '../../src/shared/api.ts';

// In-memory copy of `/api/leaderboard` for local runs. Scores reset when the
// dev server restarts and never touch Reddit or Redis.

const LOCAL_USER = 'you (local)';
const LEADERBOARD_SIZE = 10;
const SEED_PLAYERS = ['snoo', 'twistfan', 'rowslider', 'colmaster', 'tilewiz'];

const boards = new Map<string, Map<string, number>>();

export function localLeaderboardApi(): Plugin {
  return {
    name: 'local-leaderboard-api',
    configureServer(server) {
      server.middlewares.use('/api/leaderboard', (req, res) => {
        void handle(req, res).catch((error: unknown) => {
          console.error('Local leaderboard mock failed:', error);
          sendJson(res, 500, { status: 'error', message: 'Mock failure' });
        });
      });
    },
  };
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  const day = getDay(req);
  if (req.method === 'GET') {
    const mode = new URL(req.url ?? '', 'http://local').searchParams.get('mode');
    if (!isMode(mode)) {
      return sendJson(res, 400, { status: 'error', message: 'Invalid mode' });
    }
    return sendJson(res, 200, read(day, mode));
  }

  if (req.method === 'POST') {
    const body: unknown = JSON.parse(await readBody(req));
    if (
      typeof body !== 'object' ||
      body === null ||
      !('mode' in body) ||
      !('moves' in body) ||
      !isMode(body.mode) ||
      typeof body.moves !== 'number' ||
      !Number.isSafeInteger(body.moves) ||
      body.moves < 1
    ) {
      return sendJson(res, 400, { status: 'error', message: 'Invalid score' });
    }

    const scores = getScores(day, body.mode);
    const previousBest = scores.get(LOCAL_USER);
    const isPersonalBest =
      previousBest === undefined || body.moves < previousBest;
    if (isPersonalBest) {
      scores.set(LOCAL_USER, body.moves);
    }
    const response: SubmitLeaderboardScoreResponse = {
      ...read(day, body.mode),
      bestScore: isPersonalBest ? body.moves : (previousBest ?? body.moves),
      isPersonalBest,
    };
    return sendJson(res, 200, response);
  }

  sendJson(res, 405, { status: 'error', message: 'Method not allowed' });
}

function getScores(day: string, mode: LeaderboardMode): Map<string, number> {
  const key = `${day}:${mode}`;
  let scores = boards.get(key);
  if (!scores) {
    // A few fake players so the leaderboard screens have something to show.
    const base = mode === 'standard' ? 12 : 20;
    scores = new Map(SEED_PLAYERS.map((name, index) => [name, base + index * 3]));
    boards.set(key, scores);
  }
  return scores;
}

function read(day: string, mode: LeaderboardMode): LeaderboardResponse {
  const entries = [...getScores(day, mode)]
    .sort(([, a], [, b]) => a - b)
    .slice(0, LEADERBOARD_SIZE)
    .map(([username, moves], index) => ({ rank: index + 1, username, moves }));
  return { day, mode, entries };
}

// The client doesn't send the puzzle date, so read `?date=` from the page URL.
function getDay(req: IncomingMessage): string {
  const referer = req.headers.referer;
  const date = referer ? new URL(referer).searchParams.get('date') : null;
  return date && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? date
    : new Date().toISOString().slice(0, 10);
}

function isMode(value: unknown): value is LeaderboardMode {
  return value === 'standard' || value === 'challenge';
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk: Buffer) => (data += chunk.toString()));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}
