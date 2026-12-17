import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const CONFIG_FILE = "ompstack.config.json";
export const LOCK_FILE = "upstream.lock.json";

const SHAPE = {
  upstream: { repo: "string", ref: "string", path: "string", web: "string", claudeTree: "string", claudeAdapter: "string" },
  adapter: { source: "string", skill: "string", ignoredUpstreamRows: "strings" },
  skills: { exclude: "strings" },
  agents: { keep: "strings", drop: "strings", set: "object", adapterLine: "strings" },
  models: { slugs: "object" },
};

const CHECKS = {
  string: (value) => typeof value === "string" && value.length > 0,
  strings: (value) => Array.isArray(value) && value.every((item) => typeof item === "string"),
  object: (value) => typeof value === "object" && value !== null && !Array.isArray(value),
};

export function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function loadConfig(root = ROOT) {
  const config = readJson(join(root, CONFIG_FILE));
  const problems = [];
  for (const key of Object.keys(config)) {
    if (!(key in SHAPE)) problems.push(`unknown section "${key}"`);
  }
  for (const [section, fields] of Object.entries(SHAPE)) {
    const value = config[section];
    if (!CHECKS.object(value)) {
      problems.push(`section "${section}" is missing`);
      continue;
    }
    for (const key of Object.keys(value)) {
      if (!(key in fields)) problems.push(`unknown key "${section}.${key}"`);
    }
    for (const [key, kind] of Object.entries(fields)) {
      if (!CHECKS[kind](value[key])) problems.push(`"${section}.${key}" must be ${kind === "strings" ? "a list of strings" : `a ${kind}`}`);
    }
  }
  if (problems.length > 0) throw new Error(`${CONFIG_FILE}: ${problems.join("; ")}`);
  return config;
}
