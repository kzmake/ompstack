import assert from "node:assert/strict";
import { test } from "node:test";
import { adapterKeys, render } from "./render.mjs";

const file = (string, executable = false) => ({ bytes: Buffer.from(string), executable });
const skill = (name, body, extra = "") => file(`---\nname: ${name}\ndescription: about ${name}\n${extra}---\n\n${body}`);
const read = (tree, path) => tree.get(path).bytes.toString("utf8");

const CLAUDE_ADAPTER = "# pstack in Claude Code\n\n## Tools\n\n| Cursor | Claude Code |\n| --- | --- |\n| `Task` | `Agent` |\n| `Old` | gone |\n";
const OMP_ADAPTER = "---\nname: {{adapter_skill}}\ndescription: adapter\n---\n\n# pstack in oh-my-pi\n\n## Tools\n\n| Cursor | oh-my-pi |\n| --- | --- |\n| `Task` | `task` |\n\n{{slug_table}}\n";

function fixture() {
  return {
    upstream: new Map([
      ["skills/alpha/SKILL.md", skill("alpha", "# Alpha\n\nUse [beta](../beta/SKILL.md), [its notes](../beta/notes.md#top), [mine](./mine.md), [guide](../../docs/guide/01.md), [bots](../../automations/bot.md), [site](https://example.com) and [the adapter](../../docs/harness/claude-code.md).\n")],
      ["skills/alpha/mine.md", file("mine\n")],
      ["skills/alpha/run.sh", file("#!/bin/sh\n", true)],
      ["skills/beta/SKILL.md", skill("beta", "# Beta\n\nPlain.\n")],
      ["skills/beta/notes.md", file("notes\n")],
      ["agents/worker.md", file("---\nname: worker\ndescription: works\nis_background: true\nmodel: claude-opus-5-5-xhigh-fast\n---\n\n# Worker\n\nDo the work.\n")],
      ["agents/critic.md", file("---\nname: critic\ndescription: criticizes\n---\n\n# Critic\n\nCriticize.\n")],
      ["docs/guide/01.md", file("# Guide\n\nSee [alpha](../../skills/alpha/SKILL.md), [next](02.md) and [the readme](../../README.md).\n")],
      ["docs/guide/02.md", file("# Next\n")],
      ["docs/harness/claude-code.md", file(CLAUDE_ADAPTER)],
      ["automations/bot.md", file("bot\n")],
      ["README.md", file("# pstack\n\n[alpha](./skills/alpha/SKILL.md), [guide](./docs/guide/01.md), [skills](./skills)\n")],
    ]),
    adapterSource: OMP_ADAPTER,
    config: {
      upstream: { web: "https://github.com/cursor/plugins", path: "pstack", claudeAdapter: "docs/harness/claude-code.md" },
      adapter: { source: "adapter/oh-my-pi.md", skill: "pstack-omp-adapter", ignoredUpstreamRows: ["`Old`"] },
      skills: { exclude: [] },
      agents: { keep: ["name", "description"], drop: ["is_background", "model"], set: { worker: { model: ["@task"], "thinking-level": "high" } }, adapterLine: ["worker"] },
      models: { slugs: {} },
    },
    adapterLineSkills: ["alpha"],
  };
}

test("rewrites links to where the target lands", () => {
  const { tree, problems } = render(fixture());
  assert.deepEqual(problems, []);
  const alpha = read(tree, "skills/alpha/SKILL.md");
  assert.match(alpha, /\[beta\]\(skill:\/\/beta\)/);
  assert.match(alpha, /\[its notes\]\(skill:\/\/beta\/notes\.md#top\)/);
  assert.match(alpha, /\[mine\]\(\.\/mine\.md\)/);
  assert.match(alpha, /\[guide\]\(skill:\/\/pstack-omp-adapter\/guide\/01\.md\)/);
  assert.match(alpha, /\[bots\]\(https:\/\/github\.com\/cursor\/plugins\/blob\/main\/pstack\/automations\/bot\.md\)/);
  assert.match(alpha, /\[site\]\(https:\/\/example\.com\)/);
  assert.match(alpha, /\[the adapter\]\(https:\/\/github\.com\/cursor\/plugins\/blob\/main\/pstack\/docs\/harness\/claude-code\.md\)/);
});

test("moves the guide and the readme into the adapter skill", () => {
  const { tree } = render(fixture());
  const guide = read(tree, "skills/pstack-omp-adapter/guide/01.md");
  assert.match(guide, /\[alpha\]\(skill:\/\/alpha\)/);
  assert.match(guide, /\[next\]\(02\.md\)/);
  assert.match(guide, /\[the readme\]\(\.\.\/pstack-README\.md\)/);
  const readme = read(tree, "skills/pstack-omp-adapter/pstack-README.md");
  assert.match(readme, /\[guide\]\(guide\/01\.md\)/);
  assert.match(readme, /\[skills\]\(https:\/\/github\.com\/cursor\/plugins\/tree\/main\/pstack\/skills\)/);
  assert.equal(tree.has("docs/harness/claude-code.md"), false);
  assert.equal(tree.has("automations/bot.md"), false);
});

test("adds the adapter line only to the skills that use Cursor names", () => {
  const { tree } = render(fixture());
  assert.match(read(tree, "skills/alpha/SKILL.md"), /^# Alpha\n\nIn oh-my-pi, read `skill:\/\/pstack-omp-adapter` once per session before you follow this skill\./m);
  assert.doesNotMatch(read(tree, "skills/beta/SKILL.md"), /In oh-my-pi/);
  assert.equal(tree.get("skills/alpha/run.sh").executable, true);
});

test("rewrites agent frontmatter for omp", () => {
  const { tree, notes } = render(fixture());
  const worker = read(tree, "agents/worker.md");
  assert.match(worker, /^---\nname: worker\ndescription: works\nmodel:\n  - "@task"\nthinking-level: "high"\n---\n/);
  assert.doesNotMatch(worker, /is_background|claude-opus/);
  assert.match(worker, /^# Worker\n\nIn oh-my-pi, read `skill:\/\/pstack-omp-adapter` once per session before you do any work\./m);
  assert.equal(read(tree, "agents/critic.md"), "---\nname: critic\ndescription: criticizes\n---\n\n# Critic\n\nCriticize.\n");
  assert.deepEqual(notes, ["agents/critic.md has no agents.set entry, so it runs on the parent model"]);
});

test("renders the adapter skill with the slug table", () => {
  const input = fixture();
  assert.match(read(render(input).tree, "skills/pstack-omp-adapter/SKILL.md"), /^---\nname: pstack-omp-adapter\n[\s\S]*maps no Cursor slug/);
  input.config.models.slugs = { "claude-opus": "anthropic/claude-opus-5-5", "claude-opus-5-5": "anthropic/claude-opus-5-5", "gemini-4": "ollama/glm-5.3-flash:cloud" };
  const rendered = render(input);
  assert.deepEqual(rendered.problems, []);
  const adapter = read(rendered.tree, "skills/pstack-omp-adapter/SKILL.md");
  assert.ok(adapter.indexOf("| `claude-opus-5-5` |") < adapter.indexOf("| `claude-opus` |"));
  assert.match(adapter, /\| `gemini-4` \| `ollama\/glm-5\.3-flash:cloud` \|/);
});

test("fails when upstream needs something the omp side does not cover", () => {
  const cases = [
    [(input) => input.upstream.set("docs/harness/claude-code.md", file(`${CLAUDE_ADAPTER}| \`NewThing\` | mapped |\n`)), /no row for `NewThing`/],
    [(input) => input.upstream.set("docs/harness/claude-code.md", file(`${CLAUDE_ADAPTER}\n## Sandboxes\n`)), /no "## Sandboxes" section/],
    [(input) => input.config.adapter.ignoredUpstreamRows.push("`Gone`"), /upstream no longer has: `Gone`/],
    [(input) => input.upstream.set("agents/critic.md", file("---\nname: critic\ndescription: criticizes\nreadonly: true\n---\n\n# Critic\n")), /frontmatter key readonly/],
    [(input) => input.config.agents.adapterLine.push("ghost"), /agents config names ghost/],
    [(input) => input.config.skills.exclude.push("ghost"), /skills\.exclude names ghost/],
    [(input) => input.upstream.set("skills/gamma/SKILL.md", file("---\nname: other\ndescription: x\n---\n\n# Gamma\n")), /not its folder name gamma/],
    [(input) => input.upstream.set("skills/gamma/SKILL.md", file("---\nname: gamma\n---\n\n# Gamma\n")), /has no description/],
    [(input) => input.adapterLineSkills.push("missing"), /skills\/missing\/SKILL\.md carries the adapter line/],
    [(input) => (input.config.models.slugs = { "claude-opus": "opus" }), /provider\/model-id/],
    [(input) => (input.config.models.slugs = { "claude-opus": "anthropic/claude-opus-5-5:high" }), /without a level/],
    [(input) => (input.adapterSource += "{{nope}}\n"), /unknown placeholder \{\{nope\}\}/],
  ];
  for (const [mutate, expected] of cases) {
    const input = fixture();
    mutate(input);
    assert.match(render(input).problems.join("\n"), expected);
  }
});

test("leaves an excluded skill out and points links to it at upstream", () => {
  const input = fixture();
  input.config.skills.exclude = ["beta"];
  const { tree, problems } = render(input);
  assert.deepEqual(problems, []);
  assert.equal(tree.has("skills/beta/SKILL.md"), false);
  assert.match(read(tree, "skills/alpha/SKILL.md"), /\[beta\]\(https:\/\/github\.com\/cursor\/plugins\/blob\/main\/pstack\/skills\/beta\/SKILL\.md\)/);
});

test("reads table rows and headings from an adapter", () => {
  assert.deepEqual(adapterKeys(CLAUDE_ADAPTER), { rows: ["Cursor", "`Task`", "`Old`"], headings: ["Tools"] });
});
