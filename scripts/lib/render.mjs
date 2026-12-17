import { posix } from "node:path";

const GUIDE = "docs/guide";
const README = "README.md";
const LINK = /\]\(([^)\s]+)\)/g;
const KEY = /^([A-Za-z_][\w-]*):/;
const OMP_MODEL = /^[^\s/:]+\/[^\s]+$/;
// A model id may hold colons, such as `ollama/glm:cloud`, so only a trailing omp thinking level is refused.
const OMP_LEVEL = /:(off|minimal|low|medium|high|xhigh|max|auto|inherit)$/;

const text = (entry) => entry.bytes.toString("utf8");
const entryOf = (string) => ({ bytes: Buffer.from(string), executable: false });

// Split a markdown file into its frontmatter lines and its body. A file without frontmatter has no lines.
export function splitFrontmatter(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return { lines: [], body: source, has: false };
  return { lines: match[1].split("\n"), body: source.slice(match[0].length), has: true };
}

// Group frontmatter lines by top-level key. Indented and blank lines belong to the key above them.
export function frontmatterBlocks(lines) {
  const blocks = [];
  for (const line of lines) {
    const key = line.match(KEY)?.[1];
    if (key) blocks.push({ key, lines: [line] });
    else if (blocks.length > 0) blocks.at(-1).lines.push(line);
    else blocks.push({ key: undefined, lines: [line] });
  }
  return blocks;
}

function scalar(lines, key) {
  const block = frontmatterBlocks(lines).find((item) => item.key === key);
  if (!block) return undefined;
  return block.lines[0]
    .slice(key.length + 1)
    .trim()
    .replace(/^(["'])(.*)\1$/, "$2");
}

function yaml(key, value) {
  if (Array.isArray(value)) return [`${key}:`, ...value.map((item) => `  - ${JSON.stringify(item)}`)];
  if (["string", "number", "boolean"].includes(typeof value)) return [`${key}: ${JSON.stringify(value)}`];
  throw new Error(`cannot write ${key}: only strings, numbers, booleans and lists are supported`);
}

// The body with `line` as its own paragraph under the first H1, or undefined when the body has no H1.
export function underH1(body, line) {
  if (!/^# .*$/m.test(body)) return undefined;
  return body.replace(/^(# .*)\n*/m, `$1\n\n${line}\n\n`);
}

// First cells of every table row, and every H2, in an adapter file.
export function adapterKeys(markdown) {
  const rows = [];
  const headings = [];
  for (const line of markdown.split("\n")) {
    if (line.startsWith("## ")) headings.push(line.slice(3).trim());
    if (!line.startsWith("|")) continue;
    const first = line.split(/(?<!\\)\|/)[1]?.trim() ?? "";
    if (first && !/^:?-+:?$/.test(first)) rows.push(first);
  }
  return { rows, headings };
}

function slugTable(slugs, problems) {
  const rows = Object.entries(slugs).sort(([a], [b]) => b.length - a.length || a.localeCompare(b));
  for (const [slug, model] of rows) {
    if (typeof model !== "string" || !OMP_MODEL.test(model) || OMP_LEVEL.test(model)) problems.push(`models.slugs["${slug}"] must be an omp model written provider/model-id, without a level`);
  }
  if (rows.length === 0) {
    return "Slug table: this build maps no Cursor slug to an omp model, so every default slug means omit `model`. The table comes from `models.slugs` in the plugin's `ompstack.config.json`.";
  }
  return [
    "Slug table. A slug takes the row with the longest prefix that it starts with.",
    "",
    "| Cursor slug starts with | omp model |",
    "| --- | --- |",
    ...rows.map(([slug, model]) => `| \`${slug}\` | \`${model}\` |`),
  ].join("\n");
}

// Build the plugin tree from upstream's pstack tree. Pure: no file access.
// `upstream` and the returned `tree` map a posix path to { bytes, executable }.
// `adapterLineSkills` names the skills that use Cursor names, so they tell the reader to read the adapter first.
export function render({ upstream, adapterSource, adapterLineSkills, config }) {
  const problems = [];
  const notes = [];
  const adapterSkill = config.adapter.skill;
  const adapterLine =
    `In oh-my-pi, read \`skill://${adapterSkill}\` once per session before you follow this skill. ` +
    "It maps the Cursor names in pstack skills to oh-my-pi.";

  const upstreamSkills = [...new Set([...upstream.keys()].filter((path) => path.startsWith("skills/")).map((path) => path.split("/")[1]))]
    .filter((name) => upstream.has(`skills/${name}/SKILL.md`))
    .sort();
  for (const name of config.skills.exclude) {
    if (!upstreamSkills.includes(name)) problems.push(`skills.exclude names ${name}, which upstream does not have`);
  }
  const skills = upstreamSkills.filter((name) => !config.skills.exclude.includes(name));
  const included = new Set(skills);
  if (upstreamSkills.includes(adapterSkill)) problems.push(`adapter.skill is ${adapterSkill}, but upstream has a skill with that name`);

  // Where an upstream file or folder lands in the plugin tree, or undefined when the tree leaves it out.
  function place(path) {
    const parts = path.split("/");
    if (parts[0] === "skills" && parts.length > 1) return included.has(parts[1]) ? path : undefined;
    if (parts[0] === "agents" && parts.length === 2 && path.endsWith(".md")) return path;
    if (path === GUIDE || path.startsWith(`${GUIDE}/`)) return `skills/${adapterSkill}/guide${path.slice(GUIDE.length)}`;
    if (path === README) return `skills/${adapterSkill}/pstack-README.md`;
    return undefined;
  }
  const skillOf = (path) => (path.startsWith("skills/") ? path.split("/")[1] : undefined);
  const isFolder = (path) => [...upstream.keys()].some((key) => key.startsWith(`${path}/`));

  function rewriteLinks(source, from, to) {
    return source.replace(LINK, (link, href) => {
      const cut = href.search(/[#?]/);
      const target = cut === -1 ? href : href.slice(0, cut);
      const suffix = cut === -1 ? "" : href.slice(cut);
      if (!target || target.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(target)) return link;
      const resolved = posix.join(posix.dirname(from), target).replace(/\/$/, "");
      if (resolved === "." || resolved.startsWith("..")) return link;
      const folder = !upstream.has(resolved) && isFolder(resolved);
      if (!upstream.has(resolved) && !folder) return link;
      const placed = place(resolved);
      const external = `](${config.upstream.web}/${folder ? "tree" : "blob"}/main/${config.upstream.path}/${resolved}${suffix})`;
      if (!placed) return external;
      const [here, there] = [skillOf(to), skillOf(placed)];
      if (there === undefined) return here === undefined ? `](${posix.relative(posix.dirname(to), placed)}${suffix})` : external;
      if (here === there) return from === to ? link : `](${posix.relative(posix.dirname(to), placed) || "."}${suffix})`;
      const rest = placed.split("/").slice(2).join("/");
      return `](skill://${there}${rest && rest !== "SKILL.md" ? `/${rest}` : ""}${suffix})`;
    });
  }

  const tree = new Map();
  for (const [path, entry] of upstream) {
    const to = place(path);
    if (!to) continue;
    tree.set(to, path.endsWith(".md") ? { ...entry, bytes: Buffer.from(rewriteLinks(text(entry), path, to)) } : entry);
  }

  for (const name of skills) {
    const path = `skills/${name}/SKILL.md`;
    const { lines, has } = splitFrontmatter(text(upstream.get(path)));
    if (!has) problems.push(`${path} has no frontmatter`);
    if (scalar(lines, "name") !== name) problems.push(`${path} has name ${JSON.stringify(scalar(lines, "name") ?? "")}, not its folder name ${name}`);
    if (!scalar(lines, "description")) problems.push(`${path} has no description, so omp would not load it`);
  }

  for (const name of adapterLineSkills) {
    if (config.skills.exclude.includes(name)) continue;
    const path = `skills/${name}/SKILL.md`;
    if (!tree.has(path)) {
      problems.push(`${path} carries the adapter line in upstream's Claude Code tree but is not in upstream's ${config.upstream.path}`);
      continue;
    }
    const source = text(tree.get(path));
    const { body } = splitFrontmatter(source);
    const wrapped = underH1(body, adapterLine);
    if (wrapped === undefined) problems.push(`${path} needs the adapter line but has no H1`);
    else tree.set(path, { ...tree.get(path), bytes: Buffer.from(source.slice(0, source.length - body.length) + wrapped) });
  }

  const agents = [...upstream.keys()].filter((path) => place(path) === path && path.startsWith("agents/")).map((path) => path.slice("agents/".length, -".md".length));
  for (const name of [...Object.keys(config.agents.set), ...config.agents.adapterLine]) {
    if (!agents.includes(name)) problems.push(`agents config names ${name}, which upstream does not have`);
  }
  for (const name of agents) {
    const path = `agents/${name}.md`;
    const source = text(tree.get(path));
    const { lines, body, has } = splitFrontmatter(source);
    if (!has) {
      problems.push(`${path} has no frontmatter`);
      continue;
    }
    const kept = [];
    for (const block of frontmatterBlocks(lines)) {
      if (block.key === undefined || config.agents.keep.includes(block.key)) kept.push(...block.lines);
      else if (!config.agents.drop.includes(block.key)) problems.push(`${path} has frontmatter key ${block.key}; add it to agents.keep or agents.drop`);
    }
    const set = config.agents.set[name] ?? {};
    for (const [key, value] of Object.entries(set)) {
      if (config.agents.keep.includes(key)) problems.push(`agents.set.${name}.${key} would duplicate a kept key; move ${key} to agents.drop`);
      else kept.push(...yaml(key, value));
    }
    if (Object.keys(set).length === 0) notes.push(`${path} has no agents.set entry, so it runs on the parent model`);
    let rendered = body;
    if (config.agents.adapterLine.includes(name)) {
      rendered = underH1(body, adapterLine.replace("follow this skill", "do any work"));
      if (rendered === undefined) {
        problems.push(`${path} needs the adapter line but has no H1`);
        continue;
      }
    }
    tree.set(path, entryOf(`---\n${kept.join("\n")}\n---\n${rendered}`));
  }

  const claudeAdapter = upstream.get(config.upstream.claudeAdapter);
  if (!claudeAdapter) {
    problems.push(`upstream has no ${config.upstream.claudeAdapter}, so adapter coverage cannot be checked`);
  } else {
    const [theirs, ours] = [adapterKeys(text(claudeAdapter)), adapterKeys(adapterSource)];
    const ignored = config.adapter.ignoredUpstreamRows;
    for (const heading of theirs.headings) {
      if (!ours.headings.includes(heading)) problems.push(`${config.adapter.source} has no "## ${heading}" section, which upstream's Claude Code adapter has`);
    }
    for (const row of theirs.rows) {
      if (!ours.rows.includes(row) && !ignored.includes(row)) problems.push(`${config.adapter.source} has no row for ${row}; add one, or list it in adapter.ignoredUpstreamRows`);
    }
    for (const row of ignored) {
      if (!theirs.rows.includes(row)) problems.push(`adapter.ignoredUpstreamRows lists a row that upstream no longer has: ${row}`);
    }
  }

  const adapter = adapterSource.replaceAll("{{adapter_skill}}", adapterSkill).replaceAll("{{slug_table}}", slugTable(config.models.slugs, problems));
  const leftover = adapter.match(/\{\{[^}]*\}\}/);
  if (leftover) problems.push(`${config.adapter.source} has an unknown placeholder ${leftover[0]}`);
  tree.set(`skills/${adapterSkill}/SKILL.md`, entryOf(adapter));

  return { tree, problems, notes, skills, agents };
}
