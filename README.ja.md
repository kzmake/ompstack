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
    <img alt="3 つの手順。1: シェルで omp plugin install github:kzmake/ompstack#main を実行する。2(任意): omp の中で /skill:setup-pstack を実行し、役割ごとにモデルを選ぶ。3: omp の中で /skill:poteto-mode に、ゴールとその確かめ方を渡す。" src="./.github/assets/install-ja-light.png" width="880">
  </picture>
</p>

`main` をインストールしてください。このリポジトリが取り込んだ最新の pstack が入っています。

```sh
omp plugin install github:kzmake/ompstack#main
```

あとで新しい取り込みに更新するときは、プラグインをアップグレードします。omp が `main` の最新の commit に移ります。

```sh
omp plugin upgrade ompstack
```

プラグインのバージョンは、upstream が pstack を最後に変更した日付で、`年.月.日` の形です(例: `2026.12.4`)。`omp plugin list` を見れば、手元のコピーがどれくらい新しいかが分かります。

### インストールで入るもの

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/contents-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/contents-ja-light.png">
    <img alt="インストールすると omp が読み込むもの: スキル、原則、プレイブック、2 つのエージェント、1 つのアダプタ。それぞれの置き場所のフォルダ名つき。" src="./.github/assets/contents-ja-light.png" width="880">
  </picture>
</p>

- **スキル。** `/skill:<name>` で名前を指定して呼び出します。モデルのスキル一覧に出るのは `setup-pstack` だけです。ほかのスキルは、呼び出すまで邪魔になりません。
- **原則。** `prove-it-works` や `fix-root-causes` のような、名前の付いたルールです。`poteto-mode` が適用する原則を読み、返答の中でその名前を挙げます。
- **プレイブック。** `poteto-mode` の中にある手順のリストです。バグ修正、機能追加、リファクタリング、調査などがあります。`poteto-mode` がタスクに合うものを選びます。
- **エージェント。** `poteto-agent` と `comment-sicko` です。omp の `task` ツールが起動できます。
- **アダプタ。** `pstack-omp-adapter` です。ompstack が足す唯一のページで、Cursor の名前を omp に読み替え、pstack のガイドも同梱します。

## セットアップ

pstack はインストールしたままで動きます。その場合、pstack のサブエージェントはすべて、`poteto-agent` のモデル(omp の `task` ロール)か、セッションのモデルで動きます。モデルの設定が必要なのは、コード担当・レビューパネル・判定役といった役割ごとにモデルを分けたいときだけです。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/setup-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/setup-ja-light.png">
    <img alt="4 つの手順。1: シェルで omp config set task.perCallModel on を実行する。2: config.yml の modelRoles に使ってよいモデルを登録する。3: omp の中で /skill:setup-pstack を実行する。結果: 役割ごとに 1 行を持つ pstack-models.md ができる。" src="./.github/assets/setup-ja-light.png" width="880">
  </picture>
</p>

**1. `task` 呼び出しごとのモデル指定を許可する。** 有効にするまで、omp は呼び出しごとのモデル指定を拒否します。

```sh
omp config set task.perCallModel on
```

**2. 使ってよいモデルを登録する。** 役割が選べるのは、`~/.omp/agent/config.yml` の `modelRoles` に値として書かれたモデルです。

```yaml
modelRoles:
  pstack_deep: deepseek-v4.1-flash-1214:max
  pstack_wide: deepseek-v4.1-flash-1214:xhigh
```

**3. omp の中で setup を実行する。** 登録済みのモデルを挙げ、推論の予算を尋ね、役割ごとの割り当てを見せて、変えたい点を尋ねます。

```
/skill:setup-pstack
```

setup は `~/.omp/agent/rules/pstack-models.md` を書き出します。omp はこのファイルを新しいセッションごとに読み込みます。1 行が 1 つの役割のモデルです。値は `<provider/model-id> <effort>` か `inherit-parent` で、モデルは `omp models` の一覧に出るとおりプロバイダ付きで書きます。このファイルは手で書いても構いません。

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

setup は最後に一度だけ、プロジェクト用のスキルを 2 つ生成するかを尋ねます。`/skill:create-verification-skill` は、エージェントが実際のアプリを操作して変更が動くことを証明できるようにするスキルを生成します。`/skill:create-formal-verification-skill` は、コードの重要な性質を形式検証するスキルを生成します。

## pstack の使い方

pstack が身につけさせる習慣は、エージェントにゴールとその確かめ方を渡し、手順は `/skill:poteto-mode` に選ばせることです。ほかのスキルは、その前後を助けます。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/skills-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/skills-ja-light.png">
    <img alt="1: /skill:in-your-own-words、/skill:reframe、/skill:sharpen で依頼を整える。2: /skill:poteto-mode に作業を任せる。3: レビューの前に /skill:no-comments を使う。いつでも、/skill:poteto-help にどのスキルが合うかを質問できる。" src="./.github/assets/skills-ja-light.png" width="880">
  </picture>
</p>

### `/skill:in-your-own-words`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/in-your-own-words-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/in-your-own-words-ja-light.png">
    <img alt="タスクを説明して /skill:in-your-own-words を送る。スキルは、ゴールと課題をエージェント自身の言葉で言い直す。確認・訂正できる言い直しを受け取る。次に /skill:poteto-mode で作業を始める。" src="./.github/assets/in-your-own-words-ja-light.png" width="880">
  </picture>
</p>

エージェントが、あなたのゴールと、解こうとしている課題をどう理解したかを言い直します。それ以外のことはしません。

読み違いが高くつくタスクの前に使います。かかるのは 1 往復で、理解のずれがコードを変える前に見つかります。

```
/skill:in-your-own-words export ジョブにリトライを入れたい。ただしリトライで同じ行を二度書いてはいけない
```

言い直しが合っていれば、`/skill:poteto-mode` でタスクを送ります。合っていなければ、訂正してもう一度尋ねます。

### `/skill:reframe`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/reframe-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/reframe-ja-light.png">
    <img alt="作るものを説明して /skill:reframe を送る。スキルは、専門用語を 8〜12 個、影響の大きい順に、確認済みの出典つきで挙げる。続けて隣接分野を 2〜3 個と、触れていない論点を挙げる。新しい言葉で書き直された説明を受け取る。" src="./.github/assets/reframe-ja-light.png" width="880">
  </picture>
</p>

作ろうとしているものを表す専門家の言葉を、あなた自身のファイルや説明を出発点にして教えます。

- 用語を 8〜12 個、作るものへの影響が大きい順に挙げます。それぞれに、1 文での意味、あなたの説明のどの部分を指すか、その言葉を使っている実在のプロジェクトや論文、それを使ってエージェントに何を頼めるかが付きます。
- 同じ問題を別の名前で解いた隣接分野を 2〜3 個選び、何が持ち込めて、どこで類推が破綻するかを述べます。
- あなたが触れていないが、気にすべきことを挙げます。
- 新しい言葉で、あなたの説明を書き直します。

リンクはすべて開いて、用語がその意味で使われているかを確かめ、確認できない引用は削ります。やりたいことは説明できるが、正確に頼むための言葉が足りないときに使います。

```
/skill:reframe 失敗した export ジョブを、同じ行を二度書かずに再実行するキューを作っている
```

### `/skill:sharpen`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/sharpen-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/sharpen-ja-light.png">
    <img alt="送ろうとしていたプロンプトと一緒に /skill:sharpen を送る。スキルは、一流の専門家なら足すことを、生の材料・手法・道具とともに述べ、結果の正しさを示す第三者の確かめ方を挙げる。深くなったプロンプトを受け取る。タスク自体は実行しない。" src="./.github/assets/sharpen-ja-light.png" width="880">
  </picture>
</p>

タスクを「大きく」ではなく「深く」して、プロンプトを書き直します。書き直す前に、次の 4 つを述べます。

- その分野の一流の専門家ならやるのに、あなたが頼んでいないこと
- 専門家が出発点にする、最も生の材料
- 専門家が使う具体的な手法と道具
- あなたでもエージェントでもない何が、結果の正しさを示すか

書き直したプロンプトは、実験で決められる選択は試作して決めるようエージェントに求め、製品や好みの選択はあなたに残します。このスキルはプロンプトを返すだけで、タスクは実行しません。プロンプトが短いときや、あいまいなときに使います。

```
/skill:sharpen export ジョブを速くして
```

返ってきたプロンプトを `/skill:poteto-mode` で送ります。

### `/skill:poteto-mode`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/poteto-mode-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/poteto-mode-ja-light.png">
    <img alt="ゴールとその確かめ方を添えて /skill:poteto-mode を送る。スキルは、ゴールを言い直し、bug-fix や feature などのプレイブックを選び、スキルとサブエージェントを使って手順を実行し、実物で動くことを証明する。証拠つきの報告を受け取る。" src="./.github/assets/poteto-mode-ja-light.png" width="880">
  </picture>
</p>

実際に作業をするスキルです。ゴールと、それが終わったと分かる方法を伝えます。プレイブックの名前やスキルの一覧は書きません。手書きの一覧は、プレイブックが守っている手順を落としがちだからです。

```
/skill:poteto-mode リトライが実行中に重なると export が行を重複して書く。まず再現し、直して検証する。
/skill:poteto-mode このコマンドに --json フラグを足す。テキスト出力は 1 バイトも変えない。両方を検証する。
```

これを受けて、スキルは次のように進めます。

1. ゴールと、それを満たす最小の変更を言い直します。
2. タスクをプレイブック(バグ修正、機能追加、リファクタリング、調査、性能問題など)に当てはめ、その手順を todo リストに写します。
3. 手順を実行します。手順は必要に応じて他のスキルを使います。関数の境界をまたぐコードの前には `architect`、意見が割れる設計には `interrogate`、レビューの前には `no-comments` です。委任する作業は `poteto-agent` のサブエージェントに渡します。
4. 代用品や「コンパイルが通る」ではなく、実物で結果を証明します。
5. あなたにとって何が変わるかを、各主張の証拠と、判断を左右した原則とともに報告します。

取り消せる作業は確認なしで進めます。取り消せない書き込み(共有ブランチへの force-push、デプロイ、データ削除、顧客へのメッセージ)の前では必ず止まります。

### `/skill:no-comments`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/no-comments-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/no-comments-ja-light.png">
    <img alt="レビュー前の差分に対して /skill:no-comments を送る。1: comment-sicko がコメントを削除し、言い訳されていたコードに印を付ける。2: スキルが報告を点検し、誤った指摘を退ける。3: 指摘箇所を根本原因から直す。4: 制約を型・テスト・lint にすることを提案する。削除・修正・未解決の報告を受け取る。" src="./.github/assets/no-comments-ja-light.png" width="880">
  </picture>
</p>

レビューの前に、そのコードを書いていないレビュアーを使ってコメントを削ります。対象は、指定したファイルや差分です。指定しなければ、作業ツリーを含む `main` に対する現在の差分です。

```
/skill:no-comments
/skill:no-comments src/export/
```

1. `comment-sicko` を起動します。`comment-sicko` はコメントを削除し、コメントが言い訳していたコードに `MUST KILL` の印を付けます。アプリケーションのコードは書きません。
2. その報告を点検します。誤った指摘は退け、削除されたコメントは証拠があるときだけ戻します。
3. 受け入れた指摘を、対象範囲の中で、根本原因に対する最小の修正で直します。設計が要る修正では `architect` を一度使います。
4. `do not remove` のようなコメントには、その制約を型・テスト・lint に置き換えることを提案し、承認を待ちます。
5. 削除、戻したコメント、修正、未解決のまま残るものを報告します。

次のコメントは残ります。ライセンスヘッダ、公開 API を定義する doc コメント、外部依存に強いられた挙動の説明、`// prettier-ignore`、コードで表せない制約を示す issue や RFC へのリンクです。

### `/skill:poteto-help`

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/poteto-help-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/poteto-help-ja-light.png">
    <img alt="pstack についての質問を添えて /skill:poteto-help を送る。スキルは、セットアップ、タスクの開始、スキル選び、実行の立て直し、自分用の mode のどの相談かを見極める。答える前に該当するスキルやガイドを読む。答えと、送るプロンプトを受け取る。作業は始めない。" src="./.github/assets/poteto-help-ja-light.png" width="880">
  </picture>
</p>

どのスキルが合うか分からないときに尋ねます。質問に答え、送るプロンプトを 1 つ渡し、答えの出典のファイル名を示します。質問に対しては作業を始めません。pstack の実行はトークンを使うからです。準備ができたら、あなたがプロンプトを送ります。

```
/skill:poteto-help このブランチのレビューにはどのスキルを使えばいい?
/skill:poteto-help 前回の実行が途中でうまくいかなくなった。どう再開すればいい?
```

## ompstack が omp 向けに変えているところ

pstack の本文は Cursor の用語のままです(`Task`、`AskQuestion`、モデルの slug、`~/.cursor/...` など)。ompstack はその本文を書き換えません。Cursor の名前を omp に読み替える対応表 [`adapter/oh-my-pi.md`](./adapter/oh-my-pi.md) を 1 枚足し、Cursor の名前を使うスキルには、最初にそのページを読むようエージェントに伝える 1 行を入れます。upstream も Claude Code 向けに同じ方式の[アダプタ](https://github.com/cursor/plugins/blob/main/pstack/docs/harness/claude-code.md)を持っています。

### 生成の流れ

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/flow-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/flow-ja-light.png">
    <img alt="pnpm sync が cursor/plugins の pstack の commit を upstream.lock.json に固定する。pnpm generate が、その固定先と adapter/oh-my-pi.md と ompstack.config.json から、omp が読み込む skills/ と agents/ を作る。" src="./.github/assets/flow-ja-light.png" width="880">
  </picture>
</p>

`pnpm sync` は、upstream の最新の commit を [`upstream.lock.json`](./upstream.lock.json) に固定し、プラグインのバージョンを、upstream が pstack を最後に変更した日付にします。続けて `pnpm generate` が、その固定先とアダプタと [`ompstack.config.json`](./ompstack.config.json) から `skills/` と `agents/` を作ります。定期実行のワークフローがこの 2 つを毎日実行し、upstream が変わっていれば pull request を作ります。

upstream が、アダプタに対応の無い Cursor の名前を使い始めると、ビルドはその名前を示して止まります。アダプタで説明できないスキルは出荷しません。

### 生成時に書き換える箇所

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/rewrites-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/rewrites-ja-light.png">
    <img alt="書き換えは 4 つ。左が upstream、右が生成物。スキルの H1 の直下にアダプタ行を足す。スキル間のリンクを skill:// の URL にする。エージェントの model と is_background のキーを omp の model と thinking-level のキーにする。ガイドを skill://pstack-omp-adapter/guide/ の下に移す。" src="./.github/assets/rewrites-ja-light.png" width="880">
  </picture>
</p>

生成スクリプトが行う変更は 4 つで、それ以外は 1 バイトも変えずにコピーします。

| 変更 | 理由 |
| --- | --- |
| アダプタ行 | Cursor の名前を使うスキルの H1 直下に「最初に `skill://pstack-omp-adapter` を読む」という 1 行を入れます。対象は、upstream の Claude Code 用ツリーで同じ行が入っているスキルです。 |
| リンク | omp はスキルの外へ出る `..` を拒否するため、別のスキルへの相対リンクを `skill://<name>/<path>` にします。同梱しないファイルへのリンクは GitHub の URL にします。 |
| エージェント | Cursor 用の frontmatter キー(`model` の slug と `is_background`)を落とし、設定ファイルで指定した omp 用のキーを足します。Cursor の slug が omp に渡ることはありません。 |
| ドキュメント | upstream の `docs/guide/` と `README.md` を `skills/pstack-omp-adapter/` の下に移し、`skill://` で読めるようにします。 |

### アダプタによる名前の読み替え

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/names-ja-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/names-ja-light.png">
    <img alt="アダプタの例。Task は tasks のリストを持つ task に対応する。AskQuestion は ask に対応する。/poteto-mode は /skill:poteto-mode に対応する。environment cloud は git worktree に対応する。subagent_type generalPurpose は agent の省略になる。Cursor Automations は注記を出してスキップする。Cursor のモデル slug は provider/model-id 形式のモデルか、指定なしになる。~/.cursor/rules/pstack-models.mdc は ~/.omp/agent/rules/pstack-models.md に対応する。" src="./.github/assets/names-ja-light.png" width="880">
  </picture>
</p>

| pstack のスキルの記述 | omp では |
| --- | --- |
| `Task` | `task` ツールです。1 回の呼び出しに `tasks` のリストを渡すので、並列の起動も 1 回の呼び出しで済みます。 |
| `AskQuestion` | `ask` ツールです。HTML フォームを 1 つ渡します。 |
| `/poteto-mode`、または「**name** スキル」 | エージェントは `skill://<name>` を読みます。あなたは `/skill:<name>` と入力します。 |
| `subagent_type: generalPurpose` | `agent` を省略します。omp の既定の `task` エージェントが動きます。 |
| `claude-opus-5-5-xhigh-fast` のようなモデルの slug | `models.slugs` で slug を対応付け、呼び出しごとのモデル指定を有効にしていれば `model: "<provider/model-id>:xhigh"` です。それ以外はモデルを指定せず、サブエージェントはエージェント定義のモデルで動きます。 |
| `~/.cursor/rules/pstack-models.mdc` | `~/.omp/agent/rules/pstack-models.md` |
| `environment: "cloud"` | git worktree です。omp の隔離タスクは変更をあなたのチェックアウトへ適用するため、使いません。 |
| Cursor Automations | 返答に 1 行の注記を出してスキップします。 |

### リファレンス

<details>
<summary><b>pstack に影響する omp の設定</b></summary>

<br>

| 設定 | 既定 | pstack への影響 |
| --- | --- | --- |
| `task.perCallModel` | `off` | `on` にすると、役割ごとのモデル指定が効きます。 |
| `modelRoles` | | ここに値として書いたモデルを `task` 呼び出しで指定できます。omp は、セッション自身のモデルと、起動するエージェント自身の定義にあるモデルも受け付けます。`task` ロールは `poteto-agent` のモデルです。 |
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
pnpm sync    # upstream の最新 commit に固定し直し、バージョンを設定して、再生成する
pnpm test
git add -A && git commit
```

- `pnpm sync` は、pstack か、upstream が持つその Claude Code 用ツリーが変わったときだけ固定先を動かします。upstream はモノレポなので、他のプラグインだけを変えた commit では何も変わりません。`package.json` のバージョンは、upstream が pstack を最後に変更した UTC の日付にします。
- `pnpm generate` は、固定した commit から `skills/` と `agents/` を作り直します。その commit は `.upstream/` に取得します。`.upstream/` はコミットしないキャッシュです。README の図の中の数がツリーと合わなくなったときは、その旨の注記も出します。その場合は `pnpm figures` を実行します。
- `pnpm check` は、生成物が固定先・アダプタ・設定と一致しているかを確かめます。[CI](./.github/workflows/check.yml) でも実行します。
- [定期実行のワークフロー](./.github/workflows/sync-upstream.yml)には、リポジトリの設定「Allow GitHub Actions to create and approve pull requests」が必要です。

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
| `pnpm sync` | upstream の最新 commit に固定し直し、バージョンを設定して、再生成します。 |
| `pnpm generate` | `skills/` と `agents/` を再生成します。 |
| `pnpm check` | 生成物が古いと失敗します。 |
| `pnpm test` | 生成スクリプトをテストします。 |
| `pnpm diagnose` | 手元の omp の設定のうち、このプラグインに影響するものを報告します。たとえば、omp がプラグインより優先して読み込む、手でコピーした pstack のスキルです。読み取りだけです。 |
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
| `upstream.lock.json`、`package.json` のバージョン | `pnpm sync` が書きます。 |
| `skills/`、`agents/` | `pnpm generate` が丸ごと作り直します。手で編集しません。 |
| `.upstream/` | キャッシュです。コミットしません。消して構いません。 |

リポジトリのルートに `plugin.json` を置かないでください。omp がスキルを厳格なローダーで読むようになり、pstack のスキルが弾かれます。生成スクリプトがこのファイルを検出して失敗します。

</details>

## ライセンス

MIT です。upstream の pstack と同じです。[`LICENSE`](./LICENSE) を参照してください。
