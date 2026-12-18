// boost-x-daily-20261217-2000 entry program (Node 22, stdlib only).
// The entry itself is the set of X quote posts named in POSTS.json.
// This program sanity-checks that list, then copies it to the output
// directory exactly as written, so two runs produce identical bytes.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const listPath = join(sourceDir, 'POSTS.json');
const parsed: unknown = JSON.parse(readFileSync(listPath, 'utf8'));
const posts = (parsed as { posts?: unknown }).posts;

if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  throw new Error('POSTS.json must name between 1 and 4 posts');
}

const statusUrl = /^https:\/\/(?:x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !statusUrl.test(post)) {
    throw new Error(`POSTS.json holds a non-status address: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`POSTS.json names ${post} twice`);
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(listPath, join(outputDir, 'POSTS.json'));
console.log(`boost-x 1217: handed in ${posts.length} quote posts, list copied unchanged`);
