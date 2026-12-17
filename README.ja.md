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
  <a href="./README.md">English</a> / <b>日本語</b>
</p>

<br>

ompstack は、Cursor 向けのスキルとサブエージェント集 [pstack](https://github.com/cursor/plugins/tree/main/pstack) を [oh-my-pi](https://github.com/can1357/oh-my-pi)(omp)のプラグインにしたものです。固定した upstream の commit からスクリプトが作り直すので、手作業の移植はありません。

## 導入

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/install-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/install-ja-light.png">
    <img alt="3 つの手順。1: シェルで omp plugin install github:kzmake/ompstack を実行する。2(任意): omp の中で /skill:setup-pstack を実行してモデルを選ぶ。3: omp の中で /skill:poteto-mode にゴールを渡す。以前 pstack を ~/.omp/agent に手でコピーしていた場合は、このリポジトリを clone した中で pnpm diagnose を実行すると、そのコピーを一覧できる。" src="./.github/assets/install-ja-light.png" width="880">
  </picture>
</p>

```sh
omp plugin install github:kzmake/ompstack   # 既定ブランチ(main)を取得する
omp plugin upgrade ompstack                 # あとで最新の commit に更新する
```

### インストールで入るもの

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/contents-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/contents-ja-light.png">
    <img alt="インストールすると omp が読み込むもの: /skill:name で呼び出すスキル、原則、poteto-mode の中のプレイブック、2 つのエージェント(poteto-agent と comment-sicko)、そして Cursor の名前を omp に読み替え、pstack のガイドを同梱するアダプタのスキル 1 つ。" src="./.github/assets/contents-ja-light.png" width="880">
  </picture>
</p>

## セットアップ

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/setup-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/setup-ja-light.png">
    <img alt="pstack はインストールしたままで動く。サブエージェントはすべて poteto-agent のモデルかセッションのモデルで動く。役割ごとにモデルを分けるには、1: omp config set task.perCallModel on を実行する。2: ~/.omp/agent/config.yml の modelRoles に使ってよいモデルを登録する。3: omp の中で /skill:setup-pstack を実行すると、~/.omp/agent/rules/pstack-models.md が書き出される。setup の最後に /skill:create-verification-skill と /skill:create-formal-verification-skill が提案され、それぞれプロジェクト用のスキルを生成する。" src="./.github/assets/setup-ja-light.png" width="880">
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

## pstack の使い方

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/skills-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/skills-ja-light.png">
    <img alt="1: /skill:in-your-own-words、/skill:reframe、/skill:sharpen で依頼を整える。2: /skill:poteto-mode に作業を任せる。poteto-mode はプレイブックを選び、手順に応じて他のスキルを使う。3: レビューの前に /skill:no-comments を使う。いつでも、/skill:poteto-help が質問に答え、送るべきプロンプトを渡す。" src="./.github/assets/skills-ja-light.png" width="880">
  </picture>
</p>

### `/skill:in-your-own-words`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/in-your-own-words-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/in-your-own-words-ja-light.png">
    <img alt="タスクを説明したあとに /skill:in-your-own-words を送る。スキルは、あなたのゴールと課題をどう理解したかを自分の言葉で言い直す。エージェントの着手前に、確認・訂正できる言い直しを受け取る。" src="./.github/assets/in-your-own-words-ja-light.png" width="880">
  </picture>
</p>

### `/skill:reframe`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/reframe-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/reframe-ja-light.png">
    <img alt="作ろうとしているものの説明と一緒に /skill:reframe を送る。スキルは、専門用語を 8〜12 個、隣接分野を 2〜3 個、あなたが触れていない論点を挙げ、リンクをすべて確かめる。新しい言葉で書き直した説明を受け取る。" src="./.github/assets/reframe-ja-light.png" width="880">
  </picture>
</p>

### `/skill:sharpen`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/sharpen-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/sharpen-ja-light.png">
    <img alt="送ろうとしていたプロンプトと一緒に /skill:sharpen を送る。スキルは、一流の専門家なら足すこと、最も生の材料、手法と道具、第三者による確かめ方を述べる。送るための書き直されたプロンプトを受け取る。タスクは実行しない。" src="./.github/assets/sharpen-ja-light.png" width="880">
  </picture>
</p>

### `/skill:poteto-mode`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/poteto-mode-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/poteto-mode-ja-light.png">
    <img alt="ゴールとその確かめ方を添えて /skill:poteto-mode を送る。スキルは、1: ゴールを言い直す。2: プレイブックを選び、その手順を todo リストに写す。3: 手順を実行し、他のスキルを使い、poteto-agent のサブエージェントを起動する。4: 実物で動くことを証明する。5: 何が変わったか、証拠、適用した原則を報告する。取り消せない書き込みの前では止まる。" src="./.github/assets/poteto-mode-ja-light.png" width="880">
  </picture>
</p>

```
/skill:poteto-mode リトライが実行中に重なると export が行を重複して書く。まず再現し、直して検証する。
```

### `/skill:poteto-help`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/poteto-help-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/poteto-help-ja-light.png">
    <img alt="質問を添えて /skill:poteto-help を送る。スキルは、5 つの相談(セットアップする、poteto-mode でタスクを始める、スキルを選ぶ、うまくいかなかった実行を立て直す、pstack を自分用に育てる)のどれかを見極める。答えと、送るプロンプトと、その出典を受け取る。質問に対しては作業を始めない。" src="./.github/assets/poteto-help-ja-light.png" width="880">
  </picture>
</p>

```
/skill:poteto-help このブランチのレビューにはどのスキルを使えばいい?
```

### `/skill:no-comments`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/no-comments-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/no-comments-ja-light.png">
    <img alt="レビューの前に /skill:no-comments を送る。スキルは、1: そのコードを書いていないレビュアー comment-sicko を起動する。comment-sicko はコメントを削除し、コメントが言い訳していたコードに印を付ける。2: その報告を点検する。3: 指摘されたコードを根本原因から直す。4: 制約コメントを型・テスト・lint に置き換えることを提案する。5: 報告する。ライセンスヘッダ、公開 API の doc コメント、外部依存に強いられた挙動の説明、prettier-ignore、issue や RFC へのリンクは残る。" src="./.github/assets/no-comments-ja-light.png" width="880">
  </picture>
</p>

## ompstack が omp 向けに変えているところ

pstack の本文は Cursor の用語のままです。ompstack は、Cursor の名前を omp に読み替える対応表 [`adapter/oh-my-pi.md`](./adapter/oh-my-pi.md) を 1 枚だけ足します。upstream も Claude Code 向けに同じ方式の[アダプタ](https://github.com/cursor/plugins/blob/main/pstack/docs/harness/claude-code.md)を持っています。いま使っている upstream のバージョンは [`upstream.lock.json`](./upstream.lock.json) にあります。

### 生成の流れ

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/flow-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/flow-ja-light.png">
    <img alt="pnpm sync が cursor/plugins の pstack の commit を upstream.lock.json に固定する。pnpm generate が、その固定先と adapter/oh-my-pi.md と ompstack.config.json から、omp が読み込む skills/ と agents/ を作る。" src="./.github/assets/flow-ja-light.png" width="880">
  </picture>
</p>

### 生成時に書き換える箇所

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/rewrites-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/rewrites-ja-light.png">
    <img alt="書き換えは 4 つ。Cursor の名前を使うスキルの H1 直下にアダプタ行を足す。スキル間のリンクを skill:// の URL にする。エージェントの Cursor 用 frontmatter キーを omp 用のキーに置き換える。ガイドと README をアダプタのスキルの下に移す。それ以外は 1 バイトも変えずにコピーする。" src="./.github/assets/rewrites-ja-light.png" width="880">
  </picture>
</p>

### アダプタによる名前の読み替え

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/names-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/names-ja-light.png">
    <img alt="アダプタの例。Task は tasks のリストを持つ task になる。AskQuestion は ask になる。/poteto-mode は /skill:poteto-mode になる。subagent_type generalPurpose は agent の省略になる。Cursor のモデル slug は、slug を対応付けて呼び出しごとのモデル指定を有効にしたときだけ provider/id 形式のモデルになる。~/.cursor/rules/pstack-models.mdc は ~/.omp/agent/rules/pstack-models.md になる。environment cloud は git worktree になる。Cursor Automations は注記を出してスキップする。" src="./.github/assets/names-ja-light.png" width="880">
  </picture>
</p>

### リファレンス

<details>
<summary><b>モデルと omp の設定</b></summary>

<br>

`/skill:setup-pstack` が `~/.omp/agent/rules/pstack-models.md` を書き出します。手で書く場合は次の形です。値は `<provider/model-id> <effort>` か `inherit-parent` です。モデルは、`omp models` の一覧に出るとおりプロバイダ付きで書きます。omp が受け付けるのは、`modelRoles` に値として書かれたモデル、セッション自身のモデル、起動するエージェント自身の定義にあるモデルです。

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

| 設定 | 既定 | pstack への影響 |
| --- | --- | --- |
| `task.perCallModel` | `off` | `on` にすると、役割ごとのモデル指定が効きます。 |
| `modelRoles` | | ここに値として書いたモデルを `task` 呼び出しで指定できます。`task` ロールは `poteto-agent` のモデルにもなります。 |
| `task.agentModelOverrides` | | エージェントのモデルを固定します。固定したエージェントには呼び出しごとのモデル指定ができません(omp が衝突エラーにします)。 |
| `task.maxRecursionDepth` | `1` | `1` では、既定の `task` エージェントはサブエージェントを起動できず、自分で作業します。`poteto-agent` と `comment-sicko` は `spawns` を宣言していないので、どの値でも起動しません。`0` では omp がサブエージェントを一切起動しません。 |
| `task.isolation.*` | 無効 | 使いません。omp の隔離タスクは成功時に変更を親のチェックアウトへ適用するため、Cursor のクラウドワーカーは git worktree に対応させています。 |
| `skills.enableSkillCommands` | `true` | `false` では `/skill:<name>` が使えません。 |

</details>

<details>
<summary><b>ompstack.config.json</b></summary>

<br>

omp 向けに変える点は、すべて [`ompstack.config.json`](./ompstack.config.json) にあります。変更したら `pnpm generate` を実行し、生成物をコミットします。知らないキーがあるとビルドが失敗します。

| キー | 意味 |
| --- | --- |
| `upstream.repo`、`ref` | 取り込み元のリポジトリと、追従するブランチ・タグ・commit。 |
| `upstream.path` | そのリポジトリ内の pstack の場所。 |
| `upstream.claudeTree`、`claudeAdapter` | upstream の Claude Code 用ツリーとアダプタ。アダプタ行を入れるスキルと、omp 用アダプタが網羅すべき範囲を決めます。 |
| `upstream.web` | 同梱しないファイルへのリンク先にする GitHub の URL。 |
| `adapter.source`、`skill` | omp 用アダプタの原稿と、それを公開するスキル名。 |
| `adapter.ignoredUpstreamRows` | upstream のアダプタにある行のうち、omp では不要な行。 |
| `skills.exclude` | 同梱しないスキル。 |
| `agents.keep`、`drop` | エージェントの frontmatter で残すキーと落とすキー。どちらにも無いキーがあるとビルドが失敗します。 |
| `agents.set.<name>` | そのエージェントに足す omp 用の frontmatter。`model` には omp のモデルか、`@task` や `@slow` などのロールを書きます。 |
| `agents.adapterLine` | 本文にアダプタ行を入れるエージェント。 |
| `models.slugs` | Cursor の slug の先頭部分から omp のモデル ID への対応。例: `{ "claude-opus-5-5": "deepseek/deepseek-v4.1-flash-1214" }`。ルールファイルに行が無い役割は、スキルの既定 slug をここで引きます。空の場合、既定 slug は「モデル指定なし」になります。 |

</details>

<details>
<summary><b>upstream に追従する</b></summary>

<br>

```sh
pnpm sync    # upstream の最新 commit に固定し直して、再生成する
pnpm test
git add -A && git commit
```

- `pnpm sync` は、pstack か、upstream が持つその Claude Code 用ツリーが変わったときだけ固定先を動かします。upstream はモノレポなので、他のプラグインだけを変えた commit では何も変わりません。
- `pnpm generate` は、固定した commit から `skills/` と `agents/` を作り直します。その commit は `.upstream/` に取得します。`.upstream/` はコミットしないキャッシュです。README の図の中の数がツリーと合わなくなったときは、その旨の注記も出します。その場合は `pnpm figures` を実行します。
- `pnpm check` は、生成物が固定先・アダプタ・設定と一致しているかを確かめます。[CI](./.github/workflows/check.yml) でも実行します。
- [定期実行のワークフロー](./.github/workflows/sync-upstream.yml)が毎日 sync し、upstream が変わっていれば pull request を作ります。リポジトリの設定「Allow GitHub Actions to create and approve pull requests」を有効にしてください。

upstream が omp 側より先に進むと、ビルドは理由を出して止まります。

| メッセージ | 意味 | 直し方 |
| --- | --- | --- |
| `has no row for ...` | upstream のアダプタに行が増えました。スキルが新しい Cursor の名前を使い始めています。 | `adapter/oh-my-pi.md` に、1 列目が同じ行を足します。omp で不要なら `adapter.ignoredUpstreamRows` に入れます。 |
| `has no "## ..." section` | upstream のアダプタに節が増えました。 | `adapter/oh-my-pi.md` に同じ節を足します。 |
| `has frontmatter key ...` | upstream のエージェントに frontmatter のキーが増えました。 | そのキーを `agents.keep` か `agents.drop` に入れます。 |
| `no skill ... carries the Claude Code adapter line` | upstream が Claude Code 用ツリーの文言か場所を変えました。 | `scripts/lib/upstream.mjs` の判定と `upstream.claudeTree` を合わせます。 |

</details>

<details>
<summary><b>開発</b></summary>

<br>

Node 20 以上、[pnpm](https://pnpm.io)、git、[mise](https://mise.jdx.dev) が必要です。pnpm のバージョンは `package.json` の `packageManager` で、そのほかのツールは [`mise.toml`](./mise.toml) で固定しています。スクリプトは npm の依存パッケージを使いません。

| コマンド | 内容 |
| --- | --- |
| `pnpm sync` | upstream の最新 commit に固定し直して、再生成します。 |
| `pnpm generate` | `skills/` と `agents/` を再生成します。 |
| `pnpm check` | 生成物が古いと失敗します。 |
| `pnpm test` | 生成スクリプトをテストします。 |
| `pnpm diagnose` | 手元の omp の設定のうち、このプラグインに影響するものを報告します。読み取りだけです。 |
| `pnpm figures` | README の図を HTML の原稿から描画します。Chrome か Chromium が必要です。 |

**コミット時のシークレット検査。** pre-commit フックが、ステージした変更に [betterleaks](https://github.com/betterleaks/betterleaks) をかけます。シークレットを含むコミットと、betterleaks が見つからないときのコミットを拒否します。クローンごとに一度、次を実行します。

```sh
mise install
git config core.hooksPath .githooks
```

シークレットではない値が検出されたときは、その値のフィンガープリントを `.betterleaksignore` に足します。フックはこのファイルを betterleaks に渡します。

```sh
printf '%s' '<value>' | betterleaks fingerprint >> .betterleaksignore
```

**変更を omp で試す。** 普段の `~/.omp` に触れないように、`HOME` を空のフォルダに向けます。

```sh
export HOME="$(mktemp -d)"   # このシェルだけ。終わったらシェルを閉じる
cd "$HOME"
omp plugin link /path/to/ompstack
omp skill list --json              # 全スキルが並び、名前に "/" を含むものが無いこと
omp render-system --tool task      # エージェント一覧に poteto-agent と comment-sicko があること
omp read skill://pstack-omp-adapter
```

**編集するもの、しないもの。**

| パス | 扱い |
| --- | --- |
| `adapter/oh-my-pi.md`、`ompstack.config.json`、`scripts/`、README | 手で編集します。 |
| `.github/assets/figures/` | 図の HTML 原稿です。編集したら `pnpm figures` を実行します。 |
| `.github/assets/*.png`、`.github/assets/figures/counts.json` | `pnpm figures` が描画します。手で編集しません。 |
| `upstream.lock.json` | `pnpm sync` が書きます。 |
| `skills/`、`agents/` | `pnpm generate` が丸ごと作り直します。手で編集しません。 |
| `.upstream/` | キャッシュです。コミットしません。消して構いません。 |

リポジトリのルートに `plugin.json` を置かないでください。omp がスキルを厳格なローダーで読むようになり、pstack のスキルが弾かれます。生成スクリプトがこのファイルを検出して失敗します。

</details>

## ライセンス

MIT です。upstream の pstack と同じです。[`LICENSE`](./LICENSE) を参照してください。
