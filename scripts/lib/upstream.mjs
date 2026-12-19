import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./config.mjs";

// A sparse clone of the upstream repository. It is a cache: the lock file pins what it must hold, and it is never committed.
export const CACHE = join(ROOT, ".upstream");

// Upstream's Claude Code tree puts this line under the H1 of every skill that uses Cursor names.
// The same skills need the oh-my-pi adapter line.
const CLAUDE_ADAPTER_LINE = /^In Claude Code, read \[the Claude Code adapter\]/m;

function git(...args) {
  return execFileSync("git", ["-C", CACHE, ...args], {
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function attempt(...args) {
  try {
    return git(...args);
  } catch {
    return undefined;
  }
}

export const trackedPaths = (upstream) => [upstream.path, `${upstream.claudeTree}/skills`];

function trees(upstream) {
  return Object.fromEntries(trackedPaths(upstream).map((path) => [path, attempt("rev-parse", `HEAD:${path}`)]));
}

const sameTrees = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Check out `rev`, a branch, tag or commit of the upstream repository, into the cache. Returns what was checked out.
export function checkout(upstream, rev) {
  if (!existsSync(join(CACHE, ".git")) || attempt("remote", "get-url", "origin") !== upstream.repo) {
    rmSync(CACHE, { recursive: true, force: true });
    mkdirSync(CACHE, { recursive: true });
    git("init", "--quiet");
    git("remote", "add", "origin", upstream.repo);
  }
  git("sparse-checkout", "set", "--cone", ...trackedPaths(upstream));
  // The history comes without file contents, so it is small. It tells when upstream last changed pstack.
  const deepen = attempt("rev-parse", "--is-shallow-repository") === "true" ? ["--unshallow"] : [];
  git("fetch", "--quiet", "--filter=blob:none", ...deepen, "origin", rev);
  git("checkout", "--quiet", "--force", "--detach", "FETCH_HEAD");
  git("clean", "--quiet", "-fdx");
  const found = trees(upstream);
  for (const [path, tree] of Object.entries(found)) {
    if (!tree) throw new Error(`${upstream.repo}@${rev} has no ${path}`);
  }
  const updated = Number(git("log", "-1", "--format=%ct", "HEAD", "--", upstream.path));
  return {
    commit: git("rev-parse", "HEAD"),
    committedAt: git("log", "-1", "--format=%cI"),
    updatedAt: new Date(updated * 1000).toISOString(),
    trees: found,
  };
}

// The plugin's version: the UTC date on which upstream last changed pstack, as year.month.day.
// Each part is a plain number, so the result is a valid semantic version.
export function versionOf(updatedAt) {
  const date = new Date(updatedAt);
  return `${date.getUTCFullYear()}.${date.getUTCMonth() + 1}.${date.getUTCDate()}`;
}

// Make the cache hold exactly what the lock pins, fetching the pinned commit when it does not.
export function ensure(upstream, lock) {
  if (existsSync(join(CACHE, ".git")) && sameTrees(trees(upstream), lock.trees)) {
    git("checkout", "--quiet", "--force", "--detach", "HEAD");
    git("clean", "--quiet", "-fdx");
    return;
  }
  const { trees: found } = checkout(upstream, lock.commit);
  if (!sameTrees(found, lock.trees)) throw new Error(`upstream commit ${lock.commit} does not hold the trees the lock records; run the sync again`);
}

export function adapterLineSkills(upstream) {
  const dir = join(CACHE, upstream.claudeTree, "skills");
  const names = readdirSync(dir)
    .filter((name) => {
      const path = join(dir, name, "SKILL.md");
      return existsSync(path) && CLAUDE_ADAPTER_LINE.test(readFileSync(path, "utf8"));
    })
    .sort();
  if (names.length === 0) throw new Error(`no skill in ${upstream.claudeTree}/skills carries the Claude Code adapter line; upstream changed its wording`);
  return names;
}
