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
    <img alt="Three steps. 1: in a shell, omp plugin install github:kzmake/ompstack. 2, optional: in omp, /skill:setup-pstack picks models. 3: in omp, /skill:poteto-mode with a goal. If you copied pstack into ~/.omp/agent by hand before, pnpm diagnose, run in a clone of this repository, lists those copies." src="./.github/assets/install-en-light.png" width="880">
  </picture>
</p>

```sh
omp plugin install github:kzmake/ompstack   # follows the default branch, main
omp plugin upgrade ompstack                 # later, to take the newest commit
```

### What you get

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/contents-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/contents-en-light.png">
    <img alt="What omp loads once the plugin is installed: skills called with /skill:name, principles, the playbooks inside poteto-mode, two agents (poteto-agent and comment-sicko), and one adapter skill that maps Cursor names to omp and carries pstack's guide." src="./.github/assets/contents-en-light.png" width="880">
  </picture>
</p>

## Set up

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/setup-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/setup-en-light.png">
    <img alt="pstack works as installed: every subagent runs on poteto-agent's model or the session's model. To give each role its own model: 1, omp config set task.perCallModel on. 2, approve models under modelRoles in ~/.omp/agent/config.yml. 3, run /skill:setup-pstack in omp, which writes ~/.omp/agent/rules/pstack-models.md. At the end, setup offers /skill:create-verification-skill and /skill:create-formal-verification-skill, which each generate a project skill." src="./.github/assets/setup-en-light.png" width="880">
  </picture>
</p>

```sh
omp config set task.perCallModel on
```

```yaml
# ~/.omp/agent/config.yml
modelRoles:
  pstack_deep: deepseek-v4.1-flash-1214:max
  pstack_wide: deepseek-v4.1-flash-1214:xhigh
```

## Use pstack

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/skills-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/skills-en-light.png">
    <img alt="1, shape the ask with /skill:in-your-own-words, /skill:reframe or /skill:sharpen. 2, do the work with /skill:poteto-mode, which picks a playbook and runs other skills as its steps need them. 3, before review, /skill:no-comments. Any time, /skill:poteto-help answers a question and hands you a prompt." src="./.github/assets/skills-en-light.png" width="880">
  </picture>
</p>

### `/skill:in-your-own-words`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/in-your-own-words-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/in-your-own-words-en-light.png">
    <img alt="You send /skill:in-your-own-words after describing the task. The skill restates what it thinks your goals and your problem are. You get a restatement to confirm or correct before the agent starts." src="./.github/assets/in-your-own-words-en-light.png" width="880">
  </picture>
</p>

### `/skill:reframe`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/reframe-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/reframe-en-light.png">
    <img alt="You send /skill:reframe with your description of what you are building. The skill gives 8 to 12 expert terms, 2 or 3 neighboring fields, and what you did not mention, and confirms every link. You get your description rewritten with the new words." src="./.github/assets/reframe-en-light.png" width="880">
  </picture>
</p>

### `/skill:sharpen`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/sharpen-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/sharpen-en-light.png">
    <img alt="You send /skill:sharpen with the prompt you were about to send. The skill says what a top professional would add, the rawest material, the methods and tools, and an outside check. You get a rewritten prompt to send. It does not do the task." src="./.github/assets/sharpen-en-light.png" width="880">
  </picture>
</p>

### `/skill:poteto-mode`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/poteto-mode-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/poteto-mode-en-light.png">
    <img alt="You send /skill:poteto-mode with a goal and how to check it. The skill: 1, restates your goal. 2, picks a playbook and copies its steps into the todo list. 3, runs the steps, calling other skills and spawning poteto-agent subagents. 4, proves it works against the real artifact. 5, reports what changed, the evidence and the principles it applied. It pauses for irreversible writes." src="./.github/assets/poteto-mode-en-light.png" width="880">
  </picture>
</p>

```
/skill:poteto-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.
```

### `/skill:poteto-help`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/poteto-help-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/poteto-help-en-light.png">
    <img alt="You send /skill:poteto-help with a question. The skill works out which of five needs it is: get set up, start a task with poteto-mode, pick a skill, fix a run that went wrong, or make pstack your own. You get the answer, a prompt to send and its source. For a question it does not start the work." src="./.github/assets/poteto-help-en-light.png" width="880">
  </picture>
</p>

```
/skill:poteto-help which skill should i use to review this branch?
```

### `/skill:no-comments`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/no-comments-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/no-comments-en-light.png">
    <img alt="You send /skill:no-comments before review. The skill: 1, spawns comment-sicko, a reviewer that did not write the code, which deletes comments and flags the code a comment was excusing. 2, checks its report. 3, fixes the flagged code at the root cause. 4, offers to encode a constraint comment as a type, test or lint. 5, reports. License headers, public API doc comments, notes on behavior forced by an external dependency, prettier-ignore, and issue or RFC links survive." src="./.github/assets/no-comments-en-light.png" width="880">
  </picture>
</p>

## What ompstack changes for omp

pstack's text stays in Cursor's vocabulary. ompstack adds one page, [`adapter/oh-my-pi.md`](./adapter/oh-my-pi.md), that maps each Cursor name to omp, as upstream does for Claude Code with its own [adapter](https://github.com/cursor/plugins/blob/main/pstack/docs/harness/claude-code.md). The upstream version in use is in [`upstream.lock.json`](./upstream.lock.json).

### How it is built

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/flow-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/flow-en-light.png">
    <img alt="pnpm sync pins a commit of cursor/plugins pstack in upstream.lock.json. pnpm generate builds skills/ and agents/, which omp loads, from that pin, adapter/oh-my-pi.md and ompstack.config.json." src="./.github/assets/flow-en-light.png" width="880">
  </picture>
</p>

### What the generator rewrites

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/rewrites-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/rewrites-en-light.png">
    <img alt="Four rewrites. An adapter line is added under the H1 of a skill that uses Cursor names. A link between skills becomes a skill:// URL. An agent's Cursor frontmatter keys are replaced by omp keys. The guide and README move under the adapter skill. Everything else is copied byte for byte." src="./.github/assets/rewrites-en-light.png" width="880">
  </picture>
</p>

### How the adapter reads Cursor names

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/names-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/names-en-light.png">
    <img alt="Examples from the adapter. Task becomes task with a tasks list. AskQuestion becomes ask. /poteto-mode becomes /skill:poteto-mode. subagent_type generalPurpose means leave agent out. A Cursor model slug becomes a provider/id model only with a mapped slug and per-call models on. ~/.cursor/rules/pstack-models.mdc becomes ~/.omp/agent/rules/pstack-models.md. environment cloud becomes a git worktree. Cursor Automations are skipped with a note." src="./.github/assets/names-en-light.png" width="880">
  </picture>
</p>

### Reference

<details>
<summary><b>Models and omp settings</b></summary>

<br>

`/skill:setup-pstack` writes `~/.omp/agent/rules/pstack-models.md`. By hand it looks like this. A value is `<provider/model-id> <effort>` or `inherit-parent`. Write the model with its provider, as `omp models` lists it. omp accepts a model that appears as a `modelRoles` value, the session's own model, and the model in the spawned agent's own definition.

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

| Setting | Default | Effect on pstack |
| --- | --- | --- |
| `task.perCallModel` | `off` | `on` lets a role pick its model. |
| `modelRoles` | | A model written here as a value can be picked in a `task` call. The `task` role is also `poteto-agent`'s model. |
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
pnpm sync    # pin the newest upstream commit, then regenerate
pnpm test
git add -A && git commit
```

- `pnpm sync` moves the pin only when pstack, or upstream's Claude Code tree of it, changed. Upstream is a monorepo, so a commit that touches other plugins changes nothing here.
- `pnpm generate` rebuilds `skills/` and `agents/` from the pinned commit. It fetches that commit into `.upstream/`, a cache that is never committed. It also prints a note when a number in the README figures no longer matches the tree. Then run `pnpm figures`.
- `pnpm check` verifies that the generated tree matches the pin, the adapter and the config. [CI](./.github/workflows/check.yml) runs it too.
- A [scheduled workflow](./.github/workflows/sync-upstream.yml) syncs every day and opens a pull request when upstream changed. It needs the repository setting "Allow GitHub Actions to create and approve pull requests".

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
| `pnpm sync` | Pins the newest upstream commit and regenerates. |
| `pnpm generate` | Regenerates `skills/` and `agents/`. |
| `pnpm check` | Fails when the generated tree is out of date. |
| `pnpm test` | Tests the generator. |
| `pnpm diagnose` | Reports what in your omp setup affects this plugin. Read-only. |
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
| `upstream.lock.json` | Written by `pnpm sync`. |
| `skills/`, `agents/` | Rebuilt whole by `pnpm generate`. Never edit by hand. |
| `.upstream/` | A cache. Never committed. Safe to delete. |

Never add a `plugin.json` to the repository root. omp would then load skills with its strict loader, which rejects pstack's skills. The generator checks for the file and fails.

</details>

## License

MIT, the same as upstream pstack. See [`LICENSE`](./LICENSE).
