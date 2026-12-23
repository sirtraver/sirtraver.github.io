// Publishes _site/ to the gh-pages branch (GitHub Pages "Deploy from a branch").
// Use: npm run deploy   (needs WEB3FORMS_ACCESS_KEY in .env or the environment).
// Each deploy is one commit on gh-pages named after the source commit of main.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const SITE = path.join(ROOT, '_site');
const git = (args, cwd = ROOT) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();

if (git(['status', '--porcelain', '--untracked-files=no'])) throw new Error('Commit your changes before deploying.');
const source = git(['rev-parse', '--short', 'HEAD']);

// A copy older than main must never be published: it would take back what someone else has just put online
// (on 23 December 2026 one deploy removed a project film from the home gallery this way).
const published = git(['ls-remote', 'origin', 'refs/heads/main']).split(/\s/)[0];
try {
  execFileSync('git', ['merge-base', '--is-ancestor', published, 'HEAD'], { cwd: ROOT, stdio: 'ignore' });
} catch {
  throw new Error(`origin/main has commits that are not in this copy (${published.slice(0, 7)}). Run: git pull, build and export again, then deploy.`);
}

// Copy waiting for a decision is marked [PENDIENTE]; it must never be published.
const pending = [];
for (const entry of await fs.readdir(SITE, { recursive: true })) {
  if (entry.endsWith('.html') && (await fs.readFile(path.join(SITE, entry), 'utf8')).includes('[PENDIENTE]')) pending.push(entry);
}
if (pending.length) throw new Error(`[PENDIENTE] is still in: ${pending.join(', ')}. Fill it in or remove it before deploying.`);
const remote = git(['remote', 'get-url', 'origin']);

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'sirtraver-pages-'));
try {
  git(['init', '-q', '-b', 'gh-pages'], dir);
  try {
    git(['fetch', '-q', '--depth=1', remote, 'gh-pages'], dir);
    git(['reset', '-q', '--soft', 'FETCH_HEAD'], dir);
  } catch {
    console.log('Creating the gh-pages branch.');
  }
  await fs.cp(SITE, dir, { recursive: true });
  git(['add', '-A'], dir);
  git(['-c', `user.name=${git(['config', 'user.name'])}`, '-c', `user.email=${git(['config', 'user.email'])}`, 'commit', '-q', '--allow-empty', '-m', `Deploy ${source} from main`], dir);
  git(['push', '-q', remote, 'HEAD:gh-pages'], dir);
  console.log(`Deployed ${source} to gh-pages.`);
} finally {
  await fs.rm(dir, { recursive: true, force: true });
}
