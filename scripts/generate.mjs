#!/usr/bin/env node

// Build the oh-my-pi plugin tree (skills/ and agents/) from the pinned upstream pstack, the adapter and ompstack.config.json.
// With --check, change nothing and fail when the tree on disk differs from what would be built.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LOCK_FILE, ROOT, loadConfig, readJson } from "./lib/config.mjs";
import { FIGURE_COUNTS, inventory } from "./lib/inventory.mjs";
import { render } from "./lib/render.mjs";
import { diffTrees, readTree, replaceTree, subtree } from "./lib/tree.mjs";
import { CACHE, adapterLineSkills, ensure } from "./lib/upstream.mjs";

const GENERATED = ["skills", "agents"];
const COMMAND = "node scripts/generate.mjs";

function fail(message) {
  console.log(`FAIL ${message}`);
  process.exit(1);
}

if (!existsSync(join(ROOT, LOCK_FILE))) fail(`${LOCK_FILE} is missing. Run \`node scripts/sync-upstream.mjs\` first.`);
// A root plugin.json in the Agent Plugins format makes omp load skills with its strict loader, which rejects the fields pstack skills use.
if (existsSync(join(ROOT, "plugin.json"))) fail("plugin.json at the repository root would switch omp to its strict skill loader. Remove it.");

const config = loadConfig();
ensure(config.upstream, readJson(join(ROOT, LOCK_FILE)));
const { tree, problems, notes, skills, agents } = render({
  upstream: readTree(join(CACHE, config.upstream.path)),
  adapterSource: readFileSync(join(ROOT, config.adapter.source), "utf8"),
  adapterLineSkills: adapterLineSkills(config.upstream),
  config,
});

for (const problem of problems) console.log(`FAIL ${problem}`);
if (problems.length > 0) process.exit(1);
for (const path of tree.keys()) {
  if (!GENERATED.some((dir) => path.startsWith(`${dir}/`))) throw new Error(`${path} is outside ${GENERATED.join(", ")}`);
}

if (process.argv.includes("--check")) {
  const drifted = GENERATED.flatMap((dir) => diffTrees(subtree(tree, dir), readTree(join(ROOT, dir))).map((path) => `${dir}/${path}`));
  for (const path of drifted.slice(0, 20)) console.log(path);
  if (drifted.length > 0) fail(`${drifted.length} generated files are out of date. Run \`${COMMAND}\` and commit the result.`);
  console.log(`${GENERATED.join(" and ")} are up to date.`);
} else {
  for (const dir of GENERATED) replaceTree(join(ROOT, dir), subtree(tree, dir));
  for (const note of notes) console.log(`note: ${note}`);
  const [shown, now] = [existsSync(join(ROOT, FIGURE_COUNTS)) ? readJson(join(ROOT, FIGURE_COUNTS)) : {}, inventory(ROOT, config.adapter.skill)];
  const behind = Object.keys(now).filter((key) => shown[key] !== now[key]);
  if (behind.length > 0) console.log(`note: the README figures show ${behind.map((key) => `${shown[key] ?? "no"} ${key}`).join(", ")}, and the tree now has ${behind.map((key) => `${now[key]} ${key}`).join(", ")}. Run \`pnpm figures\`.`);
  console.log(`${skills.length} skills and the ${config.adapter.skill} skill, ${agents.length} agents, ${tree.size} files.`);
}
