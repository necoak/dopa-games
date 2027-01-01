# リポジトリの構成

更新日：2026-12-19

## 全体

ドパシリーズのリポジトリは、1作品につき1つです。すべて GitHub の `necoak` の下にあります。

```
necoak/
├── dopa-games        入口（このリポジトリ）：ランディングページ、企画案、作品の一覧、シリーズ共通の資料
├── dopa-template     新作のテンプレート：体制・道具・テスト・見本のゲーム（S-番号の正）
├── dopa-yakyu        ドパ球（テンプレートより前から作っている）
├── dopa-boxing       ドパ拳（テンプレート 1.0.0 の元）
├── dopa-uta-gassen   ドパ歌（テンプレート 1.0.0 から）
├── dopa-manzai       ドパ漫（テンプレート 1.0.0 から）
├── dopa-paint        ドパ絵（テンプレートを使わない小さな作り。G-11）
├── dopa-block        ドパブロック（テンプレート 1.1.1 から。パズル。G-11）
└── dopa-ekiden       ドパ襷（テンプレート 1.1.0 から）
```

| どこに | 何を書く |
| --- | --- |
| dopa-games | 作品の一覧、企画案（採用前）、シリーズをまたぐ決定（G-番号）、公開の入口 |
| dopa-template | 全作品に共通の体制・道具・テスト（S-番号）。直したらテンプレートの版を上げる |
| 各ゲーム | そのゲームの企画書・計画・決定（D-番号）・コード・テスト・進み具合 |

リポジトリ名は `dopa-<題材の英語かローマ字>`（例：`dopa-ekiden`）。ゲームの名前は「ドパ＋漢字1字」を基本にし、リールに入る1字（`data/games.json` の `kanji`）を決めます。

## このリポジトリ（dopa-games）

```
dopa-games/
├── README.md                  入口の案内
├── CLAUDE.md                  このリポジトリの決まり
├── data/games.json            作品の一覧の正（ランディングページと catalog.md の元）
├── site/                      ランディングページの材料
│   ├── index.template.html      骨組み（差し込み口）
│   ├── style.css
│   └── app.js                   リールの演出（JS がなくても一覧は読める）
├── tools/build.mjs            site/ と data/ から dist/index.html を作る
├── tools/assemble.mjs         入口と公開中のゲームを1つのサイト（_site/）に組み立てる
├── deploy/_headers            公開するサイトのヘッダー（CSP）
├── dist/index.html            ランディングページ（コミットに入れる。Pages に出す）
├── tests/                     index.js（入口）、site.test.mjs（データ・外部参照・一覧とのずれ・企画案の形・リンク切れ）、assemble.test.mjs（組み立てとヘッダー）
├── .github/workflows/cloudflare.yml  サイトを組み立てて Cloudflare Pages に出す（main の変更・毎日・手で）
└── docs/
    ├── series.md              シリーズの型と、新作の条件
    ├── catalog.md             作品の一覧（くわしい版）
    ├── repo-structure.md      この文書
    ├── new-game.md            新作の始め方（企画 → リポジトリ → 公開 → ハブへの登録）
    ├── publishing.md          公開のしかた（Cloudflare Pages）、引っ越し、ハブの更新
    ├── cloudflare-guide.html  公開の手順書（アカウント・トークン・鍵の管理・困ったとき）
    ├── decisions.md           シリーズをまたぐ決定（G-番号）と S-番号の案内
    ├── requests/
    │   ├── README.md          各ゲームへの依頼の一覧と、ゲームごとの状態
    │   └── <依頼>.md          決まり・完了条件・各ゲームのセッションに貼る文
    └── ideas/
        ├── README.md          企画案の一覧、物差し、評価の記録
        ├── _template.md       企画案のひな形
        └── <名前>.md          企画案1つにつき1ファイル
```

## ゲームのリポジトリ（テンプレート 1.0.0 の形）

テンプレートから作ると、この形になります。ドパ球はテンプレートより前の作品なので、`template.json`・`docs/template.md`・`tools/gate.mjs` などがない、少し違う形です。

```
dopa-<名前>/
├── CLAUDE.md                全エージェントの決まり
├── README.md
├── template.json            どのテンプレートの版から作ったか（createdFrom）
├── package.json / package-lock.json   e2e のテスト専用（devDependencies だけ。版を固定）
├── e2e.config.mjs
├── .claude/
│   ├── agents/              pm・senior-pm・pmo・dev-engine・dev-ui・qa・e2e の7体
│   └── settings.json        外部通信とパッケージの取得の禁止
├── .github/workflows/pages.yml   GitHub Pages で公開していたもの（ドパ球・ドパ漫。Cloudflare に移ったら要らなくなる）
├── docs/
│   ├── game-design.md       企画書（PO）。節の名前はテンプレートのまま
│   ├── dev-plan.md          体制・ゲート・クラウド環境・次のセッションの始め方（PO）
│   ├── api.md               エンジンと画面の約束（PM）
│   ├── backlog.md           タスクと割り当て表（PM）
│   ├── decisions.md         S-番号（シリーズ）と D-番号（このゲーム）（PM）
│   ├── status.md            進み具合。次のセッションの PO が最初に読む（PMO）
│   ├── template.md          テンプレートの使い方と変更の記録
│   └── qa/                  検証の記録 log.md、実機の確認 device-check.md（qa）
├── src/
│   ├── engine/              画面に依存しない純粋な関数。数値は config.js に集める（dev-engine）
│   ├── ui/                  画面・自己テスト・見本（dev-ui）
│   ├── styles/
│   └── index.html
├── tests/
│   ├── engine/ helpers/ index.js   （dev-engine）
│   ├── flow/ static/               （qa）
│   ├── build/                      （dev-ui）
│   └── e2e/                        基準画像を含む（e2e）
├── tools/
│   ├── build.mjs minify.mjs shot.mjs        （dev-ui）
│   ├── check.mjs check-words.mjs gate.mjs   （qa）
│   ├── sim.mjs                              （dev-engine）
│   ├── e2e.mjs                              （e2e）
│   └── cloud-setup.sh init-game.mjs         （PO）
└── dist/index.html          成果物の1枚（サーバーなしで動く）
```

持ち主の正は、各リポジトリの `CLAUDE.md` の「ディレクトリの持ち主」の表です。

## 共通の部分を直すとき

| 直すもの | 直す場所 | ほかの作品へ |
| --- | --- | --- |
| 体制・道具・`tests/static/`・`tests/build/`・e2e の下ごしらえ・自己テストの共通の項目 | 見つけたゲームで直し、D-番号で記録 → PO が決めればテンプレートにも入れて版を上げる（テンプレートの `docs/template.md`「直したものをテンプレートに戻す」） | 急がない。直したいときに `template.json` の `createdFrom.version` とテンプレートの変更の記録を見比べて取り込む |
| 作品の一覧・企画・公開の入口・シリーズをまたぐ決まり | このリポジトリ（G-番号） | — |
| ゲームの規則・数値・画面・禁止語の題材・不変条件 | そのゲームだけ | テンプレートに戻さない |

いまのテンプレートの版と、各ゲームの元の版：

| リポジトリ | テンプレートの版 |
| --- | --- |
| dopa-template | 1.0.0 |
| dopa-uta-gassen | 1.0.0 から（2026-12-12） |
| dopa-manzai | 1.0.0 から（2026-12-19） |
| dopa-boxing | 1.0.0 の元（ドパ拳 2ffa1c7 から抜き出した） |
| dopa-yakyu | テンプレートより前 |
