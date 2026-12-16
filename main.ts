// Post-list checker for the make.fun Boost X bounty entry of 16 December 2026.
// Reads POSTS.json beside this file, validates 1-4 X post URLs from a single
// account with distinct ids, prints the accepted list, and exits 0.
// Any problem prints an error and exits 1. Node 22+, standard library only,
// no network access.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folder = dirname(fileURLToPath(import.meta.url));
const manifest = join(folder, "POSTS.json");

function reject(reason: string): never {
  console.error(`POSTS.json rejected: ${reason}`);
  process.exit(1);
}

let text: string;
try {
  text = readFileSync(manifest, "utf8");
} catch {
  reject("file could not be read");
}

let parsed: unknown;
try {
  parsed = JSON.parse(text);
} catch {
  reject("file is not valid JSON");
}

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  reject('expected an object holding a "posts" array');
}

const list = (parsed as { posts: unknown }).posts;
if (!Array.isArray(list)) {
  reject('"posts" is not an array');
}
if (list.length === 0 || list.length > 4) {
  reject(`"posts" must contain 1 to 4 entries, found ${list.length}`);
}

const shape = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;
const ids = new Set<string>();
let handle: string | null = null;

for (const item of list) {
  if (typeof item !== "string") {
    reject("every entry must be a URL string");
  }
  const found = shape.exec(item);
  if (found === null) {
    reject(`unexpected URL shape: ${item}`);
  }
  const [, account, id] = found;
  if (handle === null) {
    handle = account;
  } else if (account !== handle) {
    reject(`mixed accounts: @${handle} and @${account}`);
  }
  if (ids.has(id)) {
    reject(`post id ${id} appears twice`);
  }
  ids.add(id);
}

console.log(`All checks passed: ${list.length} post(s) by @${handle}:`);
for (const url of list) {
  console.log(`  ${url}`);
}
process.exit(0);
