import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

const SKIPPED = new Set([".DS_Store", "node_modules", ".git"]);

export function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      if (SKIPPED.has(name)) return [];
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path) : [path];
    });
}

export function readEntry(path) {
  return { bytes: readFileSync(path), executable: (statSync(path).mode & 0o111) !== 0 };
}

// A tree is a Map from a posix path, relative to some root, to { bytes, executable }.
export function readTree(dir) {
  return new Map(walk(dir).map((path) => [relative(dir, path).split(sep).join("/"), readEntry(path)]));
}

export function writeTree(dir, tree) {
  for (const [path, { bytes, executable }] of tree) {
    const target = join(dir, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
    chmodSync(target, executable ? 0o755 : 0o644);
  }
}

export function replaceTree(dir, tree) {
  rmSync(dir, { recursive: true, force: true });
  writeTree(dir, tree);
}

export function diffTrees(want, have) {
  return [...new Set([...want.keys(), ...have.keys()])].sort().filter((path) => {
    const [a, b] = [want.get(path), have.get(path)];
    return !a || !b || !a.bytes.equals(b.bytes) || a.executable !== b.executable;
  });
}

export function subtree(tree, prefix) {
  const out = new Map();
  for (const [path, entry] of tree) {
    if (path.startsWith(`${prefix}/`)) out.set(path.slice(prefix.length + 1), entry);
  }
  return out;
}
