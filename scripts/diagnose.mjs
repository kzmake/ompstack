#!/usr/bin/env node

// Report what in the local oh-my-pi setup keeps this plugin from working as built. It reads only and changes nothing.
// It looks at the default profile: ~/.omp, or the folders PI_CONFIG_DIR and PI_CODING_AGENT_DIR name.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { ROOT, readJson } from "./lib/config.mjs";

const configRoot = join(homedir(), process.env.PI_CONFIG_DIR ?? ".omp");
const agentDir = process.env.PI_CODING_AGENT_DIR ?? join(configRoot, "agent");
const plugin = readJson(join(ROOT, "package.json")).name;
let blocked = false;

const say = (mark, message) => console.log(`${mark.padEnd(5)}${message}`);
const same = (a, b) => readFileSync(a).equals(readFileSync(b));

function installed() {
  const lock = join(configRoot, "plugins", "omp-plugins.lock.json");
  const state = existsSync(lock) ? readJson(lock).plugins?.[plugin] : undefined;
  if (!state) say("warn", `${plugin} is not installed. Run \`omp plugin install github:kzmake/${plugin}#main\`, or \`omp plugin link ${ROOT}\` to use this checkout.`);
  else if (!state.enabled) say("warn", `${plugin} is installed but disabled. Run \`omp plugin enable ${plugin}\`.`);
  else say("ok", `${plugin} ${state.version} is installed and enabled.`);
}

// omp loads a user's own skill or agent ahead of a plugin's one with the same name.
function shadows() {
  const pairs = [
    ...readdirSync(join(ROOT, "skills")).map((name) => ({ kind: "skill", name, ours: join(ROOT, "skills", name, "SKILL.md"), theirs: join(agentDir, "skills", name, "SKILL.md"), remove: join(agentDir, "skills", name) })),
    ...readdirSync(join(ROOT, "agents")).map((file) => ({ kind: "agent", name: file, ours: join(ROOT, "agents", file), theirs: join(agentDir, "agents", file), remove: join(agentDir, "agents", file) })),
  ].filter((pair) => existsSync(pair.theirs));
  if (pairs.length === 0) {
    say("ok", `no skill or agent in ${agentDir} has the name of one in this plugin.`);
    return;
  }
  blocked = true;
  const differing = pairs.filter((pair) => !same(pair.ours, pair.theirs));
  say("FAIL", `${pairs.length} skills and agents in ${agentDir} have the name of one in this plugin, and omp loads those first. ${differing.length} of them differ from this plugin's.`);
  for (const pair of pairs) console.log(`       ${pair.kind} ${pair.name}${differing.includes(pair) ? " (differs)" : ""}`);
  const backup = join(agentDir, `pre-${plugin}`);
  console.log(`     To move them out of the way, after checking that none holds your own edits:`);
  console.log(`       mkdir -p "${backup}/skills" "${backup}/agents"`);
  for (const pair of pairs) console.log(`       mv "${pair.remove}" "${backup}/${pair.kind}s/"`);
}

function setting(key, explain) {
  let value;
  try {
    value = execFileSync("omp", ["config", "get", key], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().split("\n").at(-1);
  } catch {
    say("warn", `could not read ${key}; is \`omp\` on PATH?`);
    return;
  }
  const [mark, message] = explain(value);
  say(mark, `${key} is ${value}. ${message}`);
}

function modelRule() {
  const rule = join(agentDir, "rules", "pstack-models.md");
  if (!existsSync(rule)) say("info", `${rule} does not exist, so every pstack role uses its skill default. With task.perCallModel on, \`/skill:setup-pstack\` writes it.`);
  else if (!/^alwaysApply:\s*true\s*$/m.test(readFileSync(rule, "utf8"))) say("warn", `${rule} has no \`alwaysApply: true\` in its frontmatter, so omp does not load it into sessions.`);
  else say("ok", `${rule} sets pstack's models per role.`);
}

installed();
shadows();
setting("skills.enableSkillCommands", (value) => (value === "true" ? ["ok", "`/skill:<name>` runs a pstack skill."] : ["warn", "Set it to true to run a pstack skill with `/skill:<name>`."]));
setting("task.perCallModel", (value) => (value === "on" ? ["ok", "A pstack role can pick an approved model for its subagents."] : ["info", "Every pstack subagent runs on its agent's or the parent's model. Set it to on, and name models under `modelRoles`, to let a role pick one."]));
setting("task.maxRecursionDepth", (value) => {
  if (Number(value) === 0) return ["warn", "omp spawns no subagents at all, so pstack cannot delegate. Set it to 1 or more."];
  if (Number(value) === 1) return ["info", "A subagent cannot spawn subagents, so it does such work itself."];
  return ["info", "The default agent can spawn its own subagents. poteto-agent and comment-sicko still cannot."];
});
modelRule();
process.exit(blocked ? 1 : 0);
