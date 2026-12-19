#!/usr/bin/env node

// Move the pin in upstream.lock.json to the newest commit of the configured upstream ref,
// and set the version in package.json to the date on which upstream last changed pstack.
// Both change only when the upstream folders this plugin reads have changed.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LOCK_FILE, ROOT, loadConfig, readJson } from "./lib/config.mjs";
import { CACHE, checkout, versionOf } from "./lib/upstream.mjs";

const force = process.argv.includes("--force");
const { upstream } = loadConfig();
const lockPath = join(ROOT, LOCK_FILE);
const packagePath = join(ROOT, "package.json");
const current = existsSync(lockPath) ? readJson(lockPath) : undefined;

const found = checkout(upstream, upstream.ref);
const next = {
  repo: upstream.repo,
  ref: upstream.ref,
  commit: found.commit,
  committedAt: found.committedAt,
  version: readJson(join(CACHE, upstream.path, "plugin.json")).version,
  updatedAt: found.updatedAt,
  trees: found.trees,
};

if (current && !force && current.repo === next.repo && JSON.stringify(current.trees) === JSON.stringify(next.trees)) {
  console.log(`upstream pstack ${current.version} is unchanged since ${current.commit.slice(0, 12)}.`);
} else {
  writeFileSync(lockPath, `${JSON.stringify(next, null, 2)}\n`);
  const manifest = readFileSync(packagePath, "utf8");
  const version = versionOf(next.updatedAt);
  const versioned = manifest.replace(/("version":\s*")[^"]*(")/, `$1${version}$2`);
  if (versioned === manifest && !manifest.includes(`"version": "${version}"`)) throw new Error("package.json has no version to set");
  writeFileSync(packagePath, versioned);
  const from = current ? `${current.version} (${current.commit.slice(0, 12)})` : "nothing";
  console.log(`pinned upstream pstack: ${from} -> ${next.version} (${next.commit.slice(0, 12)}), last changed ${next.updatedAt}.`);
  console.log(`package.json version is ${version}.`);
  console.log("Run `node scripts/generate.mjs` next.");
}
