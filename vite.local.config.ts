import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { localLeaderboardApi } from './tools/local/leaderboard_mock.ts';

// Local-only dev server: `npm run dev:local`. It never contacts Reddit; the
// Devvit client SDK and the leaderboard API are replaced with local mocks.
const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: fromRoot('./src/client'),
  publicDir: fromRoot('./public'),
  resolve: {
    alias: {
      '@devvit/web/client': fromRoot('./tools/local/devvit_client_mock.ts'),
    },
  },
  plugins: [localLeaderboardApi()],
  server: {
    host: true,
    port: 5173,
    open: '/game.html',
  },
});
