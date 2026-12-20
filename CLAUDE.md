# ドパゲームズ 開発ルール

このリポジトリは、ドパシリーズの入口（ランディングページ）と、企画案・作品の一覧・シリーズ共通の資料を置く。**ゲームのコードは置かない。** 各ゲームは自分のリポジトリで、そのリポジトリの `CLAUDE.md` に従って作る。

## 正となるもの

| もの | 正 | ここに置くもの |
| --- | --- | --- |
| 作品の一覧（名前・題材・状態・公開先） | `data/games.json` | ランディングページと `docs/catalog.md` はここから作る・合わせる |
| 各ゲームの仕様と進み具合 | 各リポジトリの `docs/game-design.md` と `docs/status.md` | 要約だけ（日付を付ける） |
| シリーズ共通の決まり（体制・道具・テスト。S-番号） | `necoak/dopa-template` の `docs/decisions.md` と `docs/template.md` | 場所の案内と要約だけ |
| シリーズをまたぐ決定（ハブ・企画・公開の決まり。G-番号） | `docs/decisions.md` | 本文 |
| 企画案 | `docs/ideas/` | 本文。採用したら、企画書は新しいリポジトリへ移る |
| 各ゲームへの依頼（シリーズ共通の直し） | `docs/requests/` | 決まり・完了条件・各ゲームのセッションに貼る文と、ゲームごとの状態 |

決まったことは必ずファイルに書く。会話の記憶を当てにしない。

## 言語

報告、ドキュメント、コミットメッセージは日本語で書く。コードの識別子とファイル名は英語。

## 外部通信の禁止

シリーズと同じ。GitHub への `git push` と `git pull` 以外の外部通信はしない。

- `npm install`、`npm ci`、`npx`、`pip install` を使わない。Node.js の標準機能だけで作る
- CDN、Webフォント、外部画像を使わない。フォントは端末のシステムフォント
- WebFetch、WebSearch、ブラウザのダウンロードを使わない
- ランディングページに `http://` や `https://` の参照を入れない（`tests/site.test.mjs` で検査する）。ゲームへのリンクは相対（`../dopa-yakyu/`）。例外は、シリーズのリポジトリへのリンク `https://github.com/necoak/dopa-…`（G-08）と、カード（OGP）の `<meta>` の中の公開先 `https://dopa-games.pages.dev/…`（G-11）だけ
- 公開（Cloudflare Pages）は GitHub Actions が行う（G-07、`docs/publishing.md`）。エージェントは Cloudflare に直接つながない（wrangler を手元で使わない）。鍵はユーザーが GitHub の Secrets に入れる。チャットやファイルに書かない

## コマンド

| 目的 | コマンド |
| --- | --- |
| ランディングページを作る | `node tools/build.mjs` |
| 検査 | `node --test tests/` |
| 公開するサイトを組み立てる（ゲームの `dist/` を並べたフォルダから） | `node tools/assemble.mjs --games <dir> --out _site` |
| カード（OGP）の画像を作り直す（作品が増えた・紹介文を変えたとき。入っている Chromium を使う） | `node tools/og/shoot.mjs` |

`data/games.json` か `site/` を変えたら、`node tools/build.mjs` を回して `dist/index.html` も一緒にコミットする。コミットの前に `node --test tests/` を通す。

## 変えるときの決まり

- **作品の状態が変わったら**（公開した、マイルストーンが進んだ、新作を始めた）：`data/games.json` の行と `asOf` を直し、`docs/catalog.md` を合わせ、作り直す。手順は `docs/publishing.md` と `docs/new-game.md`
- **企画案を足すとき**：`docs/ideas/_template.md` を写して `docs/ideas/<英語の短い名前>.md` を作り、`docs/ideas/README.md` の表に1行足す。状態は「候補・保留・見送り・採用」のどれか
- **実在の名前を使わない**：大会名・団体名・チーム名・選手名、既存のゲームの作品名と能力名。企画案の中でも、題材の説明に要る一般名詞（駅伝、相撲、番付など）だけにする
- ランディングページの見た目は、どのゲームの画面にも寄せすぎない（シリーズの入口なので）。派手なのはヒーローのリール1本だけにする

## 持ち主

ここには実行部隊（dev-engine など）を置かない。書くのは PO（メインセッション）。各ゲームのリポジトリの中身は、ここから書き換えない（そのリポジトリのセッションで直す）。

## Git

- 既定のブランチは `main`。`main` に入れるのは、ユーザーが頼んだとき。ふだんはセッションの作業ブランチに push し、`https://github.com/necoak/dopa-games/compare/<ブランチ>` を報告する
- PR は、ユーザーが頼んだときだけ作る
