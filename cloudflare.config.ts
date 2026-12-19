import { defineConfig, triggers } from 'cf/config';

// The account ID comes from the environment, never from the repository. Locally it is read from
// the git-ignored `.env` file; in CI it comes from the `CLOUDFLARE_ACCOUNT_ID` secret.
try {
  process.loadEnvFile('.env');
} catch {
  // No .env file: rely on variables already set in the environment.
}

const accountId = process.env['CLOUDFLARE_ACCOUNT_ID'];
if (!accountId) {
  throw new Error('Set CLOUDFLARE_ACCOUNT_ID (see .env.example) before building or deploying.');
}

export default defineConfig({
  accountId: accountId,
  worker: {
    name: 'antoniosantangelo-portfolio',
    compatibilityDate: '2026-09-23',
    workersDev: true,
    // Serve `404.html` for unknown paths; without it Cloudflare answers with an empty 404.
    assets: { notFoundHandling: '404-page' },
    triggers: [triggers.fetch({ pattern: 'antoniosantangelo.it/*', zone: 'antoniosantangelo.it' })],
  },
});
