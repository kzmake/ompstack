<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/banner-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/banner-light.svg">
    <img alt="ompstack: pstack, regenerated for oh-my-pi" src="./.github/assets/banner-light.svg" width="520">
  </picture>
</p>

<p align="center">
  <kbd>oh-my-pi plugin</kbd>&nbsp;
  <kbd>tracks cursor/plugins</kbd>&nbsp;
  <kbd>MIT</kbd>
</p>

<p align="center">
  <b>English</b> / <a href="./README.ja.md">日本語</a>
</p>

<br>

ompstack is [pstack](https://github.com/cursor/plugins/tree/main/pstack), Cursor's agent skills and subagents, packaged as a plugin for [oh-my-pi](https://github.com/can1357/oh-my-pi) (omp). A script rebuilds it from a pinned upstream commit, so nothing is ported by hand.

## Install

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/install-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/install-en-light.png">
    <img alt="Three steps. 1: in a shell, omp plugin install github:kzmake/ompstack#main. 2, optional: in omp, /skill:setup-pstack picks a model per role. 3: in omp, /skill:poteto-mode with a goal and a way to check it." src="./.github/assets/install-en-light.png" width="880">
  </picture>
</p>

Install `main`. It holds the newest pstack that this repository has imported.

```sh
omp plugin install github:kzmake/ompstack#main
```

To take a newer import later, upgrade the plugin. omp then moves to the newest commit on `main`.

```sh
omp plugin upgrade ompstack
```

The plugin's version is the date on which upstream last changed pstack, written `year.month.day`, such as `2026.12.4`. So `omp plugin list` shows how fresh your copy is.

### What you get

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/contents-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/contents-en-light.png">
    <img alt="What omp loads once the plugin is installed: skills, principles, playbooks, two agents and one adapter, each with the folder it lives in." src="./.github/assets/contents-en-light.png" width="880">
  </picture>
</p>

- **Skills.** You call one by name with `/skill:<name>`. Only `setup-pstack` appears in the model's skill catalog. The others stay out of the way until you call them.
- **Principles.** Named rules such as `prove-it-works` and `fix-root-causes`. `poteto-mode` reads the ones it applies and names them in its reply.
- **Playbooks.** Step lists inside `poteto-mode`, such as bug fix, feature, refactoring and investigation. `poteto-mode` picks the one that fits your task.
- **Agents.** `poteto-agent` and `comment-sicko`. omp's `task` tool can spawn them.
- **Adapter.** `pstack-omp-adapter`, the one page that ompstack adds. It maps Cursor's names to omp and carries pstack's guide.

## Set up

pstack works as installed. Every pstack subagent then runs on `poteto-agent`'s model, which is omp's `task` role, or on your session's model. Set up models only when you want each pstack role, such as code, review panels and judges, on its own model.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/setup-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/setup-en-light.png">
    <img alt="Four steps. 1: in a shell, omp config set task.perCallModel on. 2: approve models under modelRoles in config.yml. 3: in omp, run /skill:setup-pstack. Result: pstack-models.md with one line per role." src="./.github/assets/setup-en-light.png" width="880">
  </picture>
</p>

**1. Let a `task` call pick its model.** omp refuses a per-call model until you turn this on.

```sh
omp config set task.perCallModel on
```

**2. Approve the models.** A role can pick a model that appears as a `modelRoles` value in `~/.omp/agent/config.yml`.

```yaml
modelRoles:
  pstack_deep: deepseek-v4.1-flash-1214:max
  pstack_wide: deepseek-v4.1-flash-1214:xhigh
```

**3. Run setup in omp.** It lists the approved models, asks for a reasoning budget, shows each role, and asks what to change.

```
/skill:setup-pstack
```

It writes `~/.omp/agent/rules/pstack-models.md`, which omp loads into every new session. Each line gives one role its model. A value is `<provider/model-id> <effort>` or `inherit-parent`, and the model is written with its provider, as `omp models` lists it. You can also write the file by hand.

```md
---
description: pstack per-role model choices (overrides skill defaults)
alwaysApply: true
---
# pstack model configuration. One line per role. Delete a line to fall back to the skill default.
# defaults: 3
# budget: large (xhigh)
feature, refactoring: deepseek/deepseek-v4.1-flash-1214 xhigh
bug-fix: deepseek/deepseek-v4.1-flash-1214 xhigh
arena runners: deepseek/deepseek-v4.1-flash-1214 xhigh, deepseek/deepseek-v4.1-flash-1214 high, inherit-parent
swarm workers: inherit-parent
```

At the end, setup offers once to generate two skills for your project. `/skill:create-verification-skill` generates a skill that teaches agents to drive your real app, so they can prove a change works. `/skill:create-formal-verification-skill` generates a skill that formally verifies a key property of your code.

## Use pstack

The habit pstack teaches is to give the agent a goal and a way to check it, and to let `/skill:poteto-mode` choose the steps. The other skills help before and after.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/skills-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/skills-en-light.png">
    <img alt="1, shape the ask with /skill:in-your-own-words, /skill:reframe or /skill:sharpen. 2, do the work with /skill:poteto-mode. 3, before review, /skill:no-comments. Any time, ask /skill:poteto-help which skill fits." src="./.github/assets/skills-en-light.png" width="880">
  </picture>
</p>

### `/skill:in-your-own-words`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/in-your-own-words-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/in-your-own-words-en-light.png">
    <img alt="You describe the task and send /skill:in-your-own-words. The skill restates your goal and your problem in its own words. You get a restatement to confirm or correct. Next, start the work with /skill:poteto-mode." src="./.github/assets/in-your-own-words-en-light.png" width="880">
  </picture>
</p>

The agent restates what it thinks your goals are and what problem you are trying to solve. It does nothing else.

Use it before a task where a wrong reading would be expensive. It costs one turn, and a misunderstanding shows up before any code changes.

```
/skill:in-your-own-words we need retries on the export job, but a retry must never write a row twice
```

If the restatement is right, send the task with `/skill:poteto-mode`. If it is not, correct it and ask again.

### `/skill:reframe`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/reframe-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/reframe-en-light.png">
    <img alt="You describe what you are building and send /skill:reframe. The skill gives 8 to 12 expert terms ranked by impact, each with a checked source, then 2 or 3 neighboring fields and what you did not mention. You get your description rewritten with the new words." src="./.github/assets/reframe-en-light.png" width="880">
  </picture>
</p>

It teaches you the expert words for what you are building, starting from your own files and description.

- It gives 8 to 12 terms, ranked by how much each would change what gets built. Each comes with its meaning in one sentence, the part of your description it names, a real project or paper that uses it, and what it lets you ask an agent for.
- It picks 2 or 3 neighboring fields that solved the same problem under other names, and says what carries over and where the analogy breaks.
- It names what you did not mention but should care about.
- It rewrites your description with the new words.

It opens every link to confirm the term is used that way, and cuts a citation it cannot confirm. Use it when you can describe what you want but lack the words to ask for it precisely.

```
/skill:reframe i'm building a queue that re-runs failed export jobs without writing a row twice
```

### `/skill:sharpen`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/sharpen-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/sharpen-en-light.png">
    <img alt="You send /skill:sharpen with the prompt you were about to send. The skill says what a top professional would add, with raw material, methods and tools, and names an outside check that shows the result is right. You get a deeper prompt to send. The task itself is not done." src="./.github/assets/sharpen-en-light.png" width="880">
  </picture>
</p>

It makes a task deeper, not bigger, and then rewrites your prompt. Before rewriting, it says four things:

- what a top professional in the field would do that you are not asking for
- the rawest material they would start from
- the specific methods and tools they would use
- what, other than you or the agent, would show the result is right

The rewritten prompt asks the agent to prototype any choice an experiment can settle, and leaves product and preference choices to you. The skill returns the prompt and does not do the task. Use it when your prompt is short or vague.

```
/skill:sharpen make the export job faster
```

Then send the prompt it returns with `/skill:poteto-mode`.

### `/skill:poteto-mode`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/poteto-mode-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/poteto-mode-en-light.png">
    <img alt="You send /skill:poteto-mode with a goal and how to check it. The skill restates the goal, picks a playbook such as bug-fix or feature, runs the steps with skills and subagents, and proves the result on the real artifact. You get a report with evidence." src="./.github/assets/poteto-mode-en-light.png" width="880">
  </picture>
</p>

This is the skill that does the work. State the goal and how to tell it is done. Do not name a playbook or list skills, because the playbook keeps steps that a hand-written list tends to drop.

```
/skill:poteto-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.
/skill:poteto-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

What it does with that:

1. It restates your goal and the smallest change that meets it.
2. It matches the task to a playbook, such as bug fix, feature, refactoring, investigation or perf issue, and copies the playbook's steps into the todo list.
3. It runs the steps. They call other skills as needed, such as `architect` before code that crosses a function boundary, `interrogate` for a contested design, and `no-comments` before review. Delegated work goes to `poteto-agent` subagents.
4. It proves the result against the real artifact, not a proxy or "it compiles".
5. It reports what changes for you, with the evidence for each claim and each principle that shaped a decision.

It goes ahead on reversible work without asking. It always pauses for irreversible writes: a force-push to a shared branch, a deploy, data deletion, or a message to a customer.

### `/skill:no-comments`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/no-comments-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/no-comments-en-light.png">
    <img alt="You send /skill:no-comments on your diff before review. 1: comment-sicko deletes comments and flags the code they excused. 2: the skill checks the report and rejects wrong flags. 3: it fixes flagged code at the root cause. 4: it offers to encode constraints as a type, test or lint. You get a report of deletions, fixes and open work." src="./.github/assets/no-comments-en-light.png" width="880">
  </picture>
</p>

It strips comments before review, using a reviewer that did not write the code. The scope is the files or diff you name. Without one, it is the current diff against `main`, working tree included.

```
/skill:no-comments
/skill:no-comments src/export/
```

1. It spawns `comment-sicko`, which deletes comments and marks the code a comment was excusing `MUST KILL`. `comment-sicko` never writes application code.
2. It checks that report. It rejects a flag that is wrong, and restores a deleted comment only with proof.
3. It fixes the accepted flags with the smallest root-cause fix inside the scope. It runs `architect` once when a fix needs a shape.
4. For a comment such as `do not remove`, it offers to encode the constraint as a type, a test or a lint, and waits for your approval.
5. It reports the deletions, the restored comments, the fixes, and what stays open.

These comments survive: license headers, doc comments that define a public API, notes on behavior forced by an external dependency, `// prettier-ignore`, and issue or RFC links for a constraint that code cannot express.

### `/skill:poteto-help`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/poteto-help-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/poteto-help-en-light.png">
    <img alt="You send /skill:poteto-help with a question about pstack. The skill works out what you need: setup, starting a task, picking a skill, fixing a run, or your own mode. It reads the skill or guide page before it answers. You get the answer and a prompt to send. It does not start the work." src="./.github/assets/poteto-help-en-light.png" width="880">
  </picture>
</p>

Ask it when you cannot tell which skill fits. It answers, hands you one prompt to send, and names the file the answer came from. For a question it does not start the work, because a pstack run spends real tokens. You send the prompt when you are ready.

```
/skill:poteto-help which skill should i use to review this branch?
/skill:poteto-help my last run went wrong half way. how do i pick it up?
```

## What ompstack changes for omp

pstack's text stays in Cursor's vocabulary: `Task`, `AskQuestion`, model slugs, `~/.cursor/...`. ompstack does not rewrite that text. It adds one page, [`adapter/oh-my-pi.md`](./adapter/oh-my-pi.md), that maps each Cursor name to omp, and a skill that uses Cursor names tells the agent to read that page first. Upstream does the same for Claude Code with its own [adapter](https://github.com/cursor/plugins/blob/main/pstack/docs/harness/claude-code.md).

### How it is built

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/flow-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/flow-en-light.png">
    <img alt="pnpm sync pins a commit of cursor/plugins pstack in upstream.lock.json. pnpm generate builds skills/ and agents/, which omp loads, from that pin, adapter/oh-my-pi.md and ompstack.config.json." src="./.github/assets/flow-en-light.png" width="880">
  </picture>
</p>

`pnpm sync` pins the newest upstream commit in [`upstream.lock.json`](./upstream.lock.json) and sets the plugin's version to the date of upstream's last change to pstack. `pnpm generate` then builds `skills/` and `agents/` from that pin, the adapter and [`ompstack.config.json`](./ompstack.config.json). A scheduled workflow runs both every day and opens a pull request when upstream changed.

When upstream starts using a Cursor name that the adapter does not cover, the build stops and says which one. It does not ship a skill the adapter cannot explain.

### What the generator rewrites

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/rewrites-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/rewrites-en-light.png">
    <img alt="Four rewrites, upstream on the left and generated on the right. An adapter line is added under a skill's H1. A link between skills becomes a skill:// URL. An agent's model and is_background keys become omp's model and thinking-level keys. The guide moves under skill://pstack-omp-adapter/guide/." src="./.github/assets/rewrites-en-light.png" width="880">
  </picture>
</p>

The generator makes four changes and copies everything else byte for byte.

| Change | Why |
| --- | --- |
| Adapter line | A skill that uses Cursor names gets one line under its H1: read `skill://pstack-omp-adapter` first. The skills are the ones that carry the same line in upstream's Claude Code tree. |
| Links | omp refuses a `..` that leaves a skill, so a relative link from one skill to another becomes `skill://<name>/<path>`. A link to a file the plugin leaves out becomes its GitHub URL. |
| Agents | Cursor's frontmatter keys, the `model` slug and `is_background`, are dropped. The omp keys that the config file names are added, so no Cursor slug reaches omp. |
| Docs | Upstream's `docs/guide/` and `README.md` move under `skills/pstack-omp-adapter/`, where `skill://` can reach them. |

### How the adapter reads Cursor names

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/names-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/names-en-light.png">
    <img alt="Examples from the adapter. Task maps to task with a tasks list. AskQuestion maps to ask. /poteto-mode maps to /skill:poteto-mode. environment cloud maps to a git worktree. subagent_type generalPurpose means agent is left out. Cursor Automations are skipped with a note. A Cursor model slug maps to a provider/model-id model, or to no model. ~/.cursor/rules/pstack-models.mdc maps to ~/.omp/agent/rules/pstack-models.md." src="./.github/assets/names-en-light.png" width="880">
  </picture>
</p>

| A pstack skill says | In omp |
| --- | --- |
| `Task` | The `task` tool. One call takes a `tasks` list, so a parallel fan-out is one call. |
| `AskQuestion` | The `ask` tool, which takes one HTML form. |
| `/poteto-mode`, or "the **name** skill" | The agent reads `skill://<name>`. You type `/skill:<name>`. |
| `subagent_type: generalPurpose` | `agent` is left out, which runs omp's default `task` agent. |
| A model slug such as `claude-opus-5-5-xhigh-fast` | `model: "<provider/model-id>:xhigh"` when you mapped the slug in `models.slugs` and turned per-call models on. Otherwise no model, so the subagent runs on its agent's model. |
| `~/.cursor/rules/pstack-models.mdc` | `~/.omp/agent/rules/pstack-models.md` |
| `environment: "cloud"` | A git worktree. omp's isolated tasks apply their changes to your checkout, so they are not used. |
| Cursor Automations | Skipped, with a one-line note in the reply. |

### Reference

<details>
<summary><b>omp settings that affect pstack</b></summary>

<br>

| Setting | Default | Effect on pstack |
| --- | --- | --- |
| `task.perCallModel` | `off` | `on` lets a role pick its model. |
| `modelRoles` | | A model written here as a value can be picked in a `task` call. omp also accepts the session's own model and the model in the spawned agent's own definition. The `task` role is `poteto-agent`'s model. |
| `task.agentModelOverrides` | | Pins an agent to a model. A pinned agent cannot take a per-call model: omp reports a conflict. |
| `task.maxRecursionDepth` | `1` | At `1` the default `task` agent cannot spawn subagents and does such work itself. `poteto-agent` and `comment-sicko` declare no `spawns`, so they never spawn at any value. At `0` omp spawns no subagents at all. |
| `task.isolation.*` | off | Not used. omp applies an isolated task's changes to the parent checkout when the task succeeds, so Cursor's cloud workers map to git worktrees. |
| `skills.enableSkillCommands` | `true` | `false` turns off `/skill:<name>`. |

</details>

<details>
<summary><b>ompstack.config.json</b></summary>

<br>

Everything that differs for omp lives in [`ompstack.config.json`](./ompstack.config.json). After a change, run `pnpm generate` and commit the result. An unknown key fails the build.

| Key | Meaning |
| --- | --- |
| `upstream.repo`, `ref` | The repository to import from, and the branch, tag or commit to follow. |
| `upstream.path` | Where pstack lives in that repository. |
| `upstream.claudeTree`, `claudeAdapter` | Upstream's Claude Code tree and adapter. They decide which skills get the adapter line and what the omp adapter must cover. |
| `upstream.web` | The GitHub URL that links to left-out files point at. |
| `adapter.source`, `skill` | The omp adapter's source file, and the skill name it is published under. |
| `adapter.ignoredUpstreamRows` | Rows of upstream's adapter that omp does not need. |
| `skills.exclude` | Skills to leave out. |
| `agents.keep`, `drop` | Agent frontmatter keys to keep and to drop. A key in neither list fails the build. |
| `agents.set.<name>` | omp frontmatter to add to that agent. `model` takes an omp model or a role such as `@task` or `@slow`. |
| `agents.adapterLine` | Agents whose body gets the adapter line. |
| `models.slugs` | Maps the start of a Cursor slug to an omp model id, such as `{ "claude-opus-5-5": "deepseek/deepseek-v4.1-flash-1214" }`. A role with no line in the rule file looks up its skill's default slug here. With an empty map, a default slug means no model. |

</details>

<details>
<summary><b>Keeping up with upstream</b></summary>

<br>

```sh
pnpm sync    # pin the newest upstream commit, set the version, then regenerate
pnpm test
git add -A && git commit
```

- `pnpm sync` moves the pin only when pstack, or upstream's Claude Code tree of it, changed. Upstream is a monorepo, so a commit that touches other plugins changes nothing here. It sets the version in `package.json` to the UTC date of upstream's last change to pstack.
- `pnpm generate` rebuilds `skills/` and `agents/` from the pinned commit. It fetches that commit into `.upstream/`, a cache that is never committed. It also prints a note when a number in the README figures no longer matches the tree. Then run `pnpm figures`.
- `pnpm check` verifies that the generated tree matches the pin, the adapter and the config. [CI](./.github/workflows/check.yml) runs it too.
- The [scheduled workflow](./.github/workflows/sync-upstream.yml) needs the repository setting "Allow GitHub Actions to create and approve pull requests".

When upstream moves ahead of the omp side, the build stops and says why.

| Message | Meaning | Fix |
| --- | --- | --- |
| `has no row for ...` | Upstream's adapter gained a row, so skills started using a new Cursor name. | Add a row with the same first cell to `adapter/oh-my-pi.md`, or list the row in `adapter.ignoredUpstreamRows` when omp has no use for it. |
| `has no "## ..." section` | Upstream's adapter gained a section. | Add the section to `adapter/oh-my-pi.md`. |
| `has frontmatter key ...` | An upstream agent gained a frontmatter key. | Put the key in `agents.keep` or `agents.drop`. |
| `no skill ... carries the Claude Code adapter line` | Upstream changed the wording or the place of its Claude Code tree. | Update the check in `scripts/lib/upstream.mjs` and `upstream.claudeTree`. |

</details>

<details>
<summary><b>Development</b></summary>

<br>

You need Node 20 or newer, [pnpm](https://pnpm.io), git and [mise](https://mise.jdx.dev). `packageManager` in `package.json` pins the pnpm version, and [`mise.toml`](./mise.toml) pins the other tools. The scripts use no npm dependencies.

| Command | What it does |
| --- | --- |
| `pnpm sync` | Pins the newest upstream commit, sets the version, and regenerates. |
| `pnpm generate` | Regenerates `skills/` and `agents/`. |
| `pnpm check` | Fails when the generated tree is out of date. |
| `pnpm test` | Tests the generator. |
| `pnpm diagnose` | Reports what in your omp setup affects this plugin, such as a hand-made copy of a pstack skill that omp would load ahead of the plugin. Read-only. |
| `pnpm figures` | Renders the README figures from their HTML sources. Needs Chrome or Chromium. |

**Secret scanning on commit.** A pre-commit hook runs [betterleaks](https://github.com/betterleaks/betterleaks) on the staged changes and refuses a commit that holds a secret, or when betterleaks is missing. Set it up once per clone.

```sh
mise install
git config core.hooksPath .githooks
```

For a value that is not a secret, add its fingerprint to `.betterleaksignore`, which the hook passes to betterleaks.

```sh
printf '%s' '<value>' | betterleaks fingerprint >> .betterleaksignore
```

**Trying a change in omp.** Point `HOME` at an empty folder to leave your own `~/.omp` untouched.

```sh
export HOME="$(mktemp -d)"   # this shell only; close it when you are done
cd "$HOME"
omp plugin link /path/to/ompstack
omp skill list --json              # every skill is listed, and no name holds a "/"
omp render-system --tool task      # poteto-agent and comment-sicko are among the agents
omp read skill://pstack-omp-adapter
```

**What to edit.**

| Path | Rule |
| --- | --- |
| `adapter/oh-my-pi.md`, `ompstack.config.json`, `scripts/`, the READMEs | Edit by hand. |
| `.github/assets/figures/` | The HTML sources of the figures. Edit them, then run `pnpm figures`. |
| `.github/assets/*.png`, `.github/assets/figures/counts.json` | Rendered by `pnpm figures`. Never edit by hand. |
| `upstream.lock.json`, the version in `package.json` | Written by `pnpm sync`. |
| `skills/`, `agents/` | Rebuilt whole by `pnpm generate`. Never edit by hand. |
| `.upstream/` | A cache. Never committed. Safe to delete. |

Never add a `plugin.json` to the repository root. omp would then load skills with its strict loader, which rejects pstack's skills. The generator checks for the file and fails.

</details>

## License

MIT, the same as upstream pstack. See [`LICENSE`](./LICENSE).
