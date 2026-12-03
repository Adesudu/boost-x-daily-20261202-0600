// main.ts — entrypoint: reads POSTS.json and copies it byte-for-byte to the output directory.
// Boost-posts entry for make.fun (Node 22, standard library only).
//
// The entry itself is four quote posts on X, each answering a different one of
// make.fun's newest posts. This program does the one mechanical job the grader
// asks of it: it carries POSTS.json — the list of the four posted quotes'
// addresses — from the repository into the output directory, byte for byte,
// and exits 0. The house reads POSTS.json from the repository and the posts'
// reposts, quotes and likes from X; nothing this program writes is scored.
//
// Run it twice and it writes the same bytes both times: it reads the file
// once and writes exactly those bytes out, with no timestamps or randomness.
// Outside the grader, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for
// /bot and /output, e.g.:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const fileName = "POSTS.json";

const sourcePath = join(botDir, fileName);
const targetPath = join(outputDir, fileName);

let payload: string;
try {
  payload = readFileSync(sourcePath, "utf8");
} catch (err) {
  console.error(`could not read ${sourcePath}: ${(err as Error).message}`);
  process.exit(1);
}

// The list must parse as JSON with a "posts" array; anything else is a
// broken entry, so fail loudly instead of copying garbage through.
const parsed: unknown = JSON.parse(payload);
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error(`${sourcePath} is not {"posts": [...]}, refusing to copy it`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, payload, "utf8");
