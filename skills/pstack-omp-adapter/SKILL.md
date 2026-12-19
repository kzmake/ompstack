---
name: pstack-omp-adapter
description: Maps the Cursor names in pstack skills to oh-my-pi. Read it once per session before you follow a pstack skill.
disable-model-invocation: true
---

# pstack in oh-my-pi

pstack skills use Cursor names. In oh-my-pi (omp), read this file once per session, then map each Cursor name in a skill with the tables below. If a Cursor field has no row, drop it and say so. Never pass a field or value the tool schema rejects.

`<pstack>` means this plugin. omp serves its files through `skill://` URLs, so never search the disk for them. See Paths.

pstack is installed here as the omp plugin `ompstack`. Where a skill or the guide tells the user how to install or update pstack in Cursor or Claude Code, give the omp command instead: `omp plugin install github:kzmake/ompstack#main` installs it and `omp plugin upgrade ompstack` updates it.

## Tools

| Cursor | oh-my-pi |
| --- | --- |
| `Task` | `task`. One call takes a shared `context` and a `tasks` list with one item per subagent, so a parallel fan-out is one call. Each item needs `task` and `solutionSpace`. |
| `AskQuestion` | `ask`. It takes one HTML `<form>`, so write each option as a radio input, or as a checkbox where the skill says `allow_multiple: true`. When the session has no `ask` tool, or `ask` fails as it does in `-p` mode, ask in plain text. |
| Open a todolist, or copy steps into the todolist tool | Use `todo` if the session offers it. Otherwise keep the list in your reply and update it at each phase. |
| Run another pstack skill (`/name` or "the **name** skill") | `read` `skill://<name>` and follow it. The skill catalog hides most pstack skills, so a missing catalog entry does not mean the skill is absent. When you tell the user to type it, write `/skill:<name>`. |
| `Grep`, `Glob` | `grep`, `glob`. |

## Subagent fields

Every field below goes on the `tasks` item, never at the top level of the `task` call.

| Cursor | oh-my-pi |
| --- | --- |
| `subagent_type: generalPurpose` | Omit `agent`. That runs the default `task` agent. |
| `poteto-agent`, `comment-sicko` | `agent: "poteto-agent"`, `agent: "comment-sicko"`. |
| The `model:` line in `poteto-agent`'s file | This plugin's copy holds an omp model selector, so no Cursor slug reaches the API. Pass `model` for it only when a role line names one. See Models. |
| `readonly: true` | Omit `agent`, and start the `task` with "Read-only. Do not edit files." Check `git status` afterward. `agent: "scout"` is only for finding files. It has no shell and runs on the small model. |
| `readonly: false` | Omit `agent`. It keeps the session's MCP servers. |
| `environment: "cloud"` | Make a worktree with `git worktree add`, or follow the session's "Separate checkouts" section when it has one, and name the path and the branch or commit in the `task`. Never pass `isolated: true` for this. omp applies an isolated task's changes to your own checkout when the task succeeds, and a cloud worker's changes must stay on its branch. |
| `environment: "local"` | Omit. |
| `cloud_base_branch: <b>` | Tell the worker to check out `<b>` first. |
| `run_in_background: true` | Omit. Subagents run in the background by default and their results arrive on their own. Never poll. Call `wait` only when you have nothing else to do. |
| `resume` | Give the spawn a `name`. The spawn result gives the agent's id, which is that name unless another agent already had it. When the agent's result offers a follow-up, `write` your message to `agent://<id>`. Otherwise spawn a new agent and paste the earlier result into its `task`. |
| `file_attachments` | List the paths in the `task`. Write a large payload to `local://<file>` and name that. |

A subagent usually cannot spawn its own subagents in omp. `poteto-agent` and `comment-sicko` never can, and the default agent can only when `task.maxRecursionDepth` is above `1`. When a skill tells a subagent to spawn and it has no `task` tool, it does the work itself and says so.

## Models

The `task` schema has a `model` field only when the user set `task.perCallModel: on`. Then the tool description lists the approved models, and `model` takes exactly one of them, written `provider/model-id:level`. An approved entry may itself end in `:<level>`, and that level is not part of the model id. Never pass a model that is not on that list.

| Cursor | oh-my-pi |
| --- | --- |
| `claude-<family>-<version>-<effort>[-fast]`, such as `claude-opus-5-5-xhigh` | Drop `-fast`. The last token is the effort, and the rest is the model. Look the model up in the slug table below. With a row, and with a `model` field in the `task` schema, pass `model: "<omp model>:<effort>"`. Otherwise omit `model`, so the subagent runs on its agent's model, and say so. |
| A `gemini-*` or other non-Claude slug | The same lookup. omp runs other vendors' models too, so a slug with a row maps like a Claude slug. With no row, omit `model` and say so. |
| `auto` or `inherit-parent` | Omit `model`. Where a skill says to spawn `generalPurpose` for these values, keep `poteto-agent` when the skill would otherwise spawn it. Cursor's `poteto-agent` pins a model and this plugin's does not, so it already runs on the model that the default agent gets. |
| The `pstack-models.mdc` rule, `~/.cursor/rules/pstack-models.mdc` | `~/.omp/agent/rules/pstack-models.md`. omp loads a rule that has `alwaysApply: true` into every new session and its subagents, so its role lines are already in context. If they are not, read the file. If the file or the role's line is missing, use the skill's default slug. |
| A role value `<model> <effort>`, such as `opus high` | In omp, `<model>` is an approved `provider/model-id`, so the value reads `deepseek/deepseek-v4.1-flash-1214 high`. Pass `model: "deepseek/deepseek-v4.1-flash-1214:high"` when the `task` schema has a `model` field. Otherwise omit `model` and say so. |

Slug table: this build maps no Cursor slug to an omp model, so every default slug means omit `model`. The table comes from `models.slugs` in the plugin's `ompstack.config.json`.

## setup-pstack

omp loads every `.md` file in `~/.omp/agent/rules/` that has `alwaysApply: true` into each new session, so `setup-pstack` writes its rule there. Follow its steps with these changes:

- Detect. The detected models are the approved models that the `task` tool description lists, each at the efforts `low`, `medium`, `high` and `xhigh`. Write a real model as `<provider/model-id> <effort>`, such as `deepseek/deepseek-v4.1-flash-1214 xhigh`. The effort is the last token, so the budget step works as written. With no `model` field in the `task` schema, nothing is detected. Then tell the user that omp runs every pstack role on its agent's model until they set `task.perCallModel: on` and name the models under `modelRoles` in `~/.omp/agent/config.yml`. Write no rule, and skip steps 2 to 6.
- Defaults. Map each default slug with the Models rows. A slug with a row in the slug table is `<omp model> <effort>`, and a slug with no row is `inherit-parent`.
- Write. Write `~/.omp/agent/rules/pstack-models.md` with the frontmatter that step 5 shows, then the comment lines, the `# budget` line, and one line per role from step 5. Overwrite the whole file. Never put the role lines in `AGENTS.md`.

## Paths

| Cursor | oh-my-pi |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.omp/skills/`, `~/.omp/agent/skills/` |
| `~/.cursor/plugins/`, `.cursor-plugin/plugin.json` | pstack is an installed omp plugin. Read its files through `skill://`, as the next rows show. Its manifest is the `omp` key of the plugin's `package.json`. |
| `.cursor/rules/*.mdc`, always-applied rules | `.omp/rules/*.md` in a project and `~/.omp/agent/rules/*.md` for the user, each with `alwaysApply: true` in its frontmatter. `AGENTS.md` also works for project instructions. |
| `https://github.com/cursor/plugins/blob/main/pstack/<path>` | `skill://<name>/<rest>` for `skills/<name>/<rest>`, `skill://pstack-omp-adapter/guide/<rest>` for `docs/guide/<rest>`, and `skill://pstack-omp-adapter/pstack-README.md` for `README.md`. Read the local copy and never fetch it. Give the user the URL when they need a link. |
| A sibling skill written `../<name>/SKILL.md`, or a skill file's absolute path | `skill://<name>`. Where a skill tells you to put its absolute path in a subagent prompt, put its `skill://` URL there, such as `skill://poteto-mode`. |
| A skill's own script or file, such as `scripts/watch-pr/watch-pr` | In `bash`, `realpath skill://<name>` prints the skill's folder on disk. Run the script from there, such as `"$(realpath skill://poteto-mode)/scripts/watch-pr/watch-pr"`. |
| Transcripts in `~/.cursor/projects/<slug>/agent-transcripts/` | `~/.omp/agent/sessions/<encoded-cwd>/<timestamp>_<sessionId>.jsonl`. For a workspace under the home folder, `<encoded-cwd>` is `-` and then the path from home with each `/` changed to `-`, so `~/src/proj` is `-src-proj`. The newest `.jsonl` directly in that folder is the current session. The folder with the same name, without `.jsonl`, holds each subagent's `<name>.jsonl` and `<name>.md`. In the session itself, `agent://<name>` is a subagent's output and `history://<name>` is its transcript. Read only this workspace's folder. |

`skill://poteto-mode/scripts/worktree-audit.sh` reads chat transcripts only from `~/.cursor/projects/`. In omp its `LAST_CHAT` column is always `-`, so it never reports `verify-recent-chat`, and a worktree that a recent session used can land in `safe`. Before you remove a worktree, search the omp session folders of this workspace and of that worktree for the worktree's path, and treat a session from the last 4 days as `verify-recent-chat`.

## Cursor-only features

oh-my-pi has no Cursor Automations, Bugbot, Cursor cloud agents, or built-in PR tool. When a step needs one, put one line in your reply, `Skipped in oh-my-pi: <step>. <reason>.`, then go on to the next step. Do not stop, ask, or retry. When a later step needs what the skipped step made, such as a URL or a key, leave a placeholder and name it in the line.

| Cursor | oh-my-pi |
| --- | --- |
| Cursor Automations: routines, `update_state` routine calls, `api2.cursor.sh/automations` webhooks, routine wakes, and `SendToUser` secret requests | Skip with the line. |
| Bugbot | Bugbot comments on a GitHub PR are ordinary review threads, so triage them with the forge command that the step gives. Skip a step that starts, waits for, or configures Bugbot when the PR has no Bugbot check or comment. |
| Cursor cloud agents | `environment: "cloud"` maps to a worktree, as in Subagent fields. Skip a step that needs the cloud agent itself, such as its dashboard status or its own machine. |
| A built-in PR tool | Use the forge command that the step gives, such as `gh pr create`. That is not a skip, so write no line. |
