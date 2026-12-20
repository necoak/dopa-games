# 公開のしかた

更新日：2026-12-20

## 形（G-07）

シリーズ全体を、**Cloudflare Pages のプロジェクト1つ**にまとめて出します。独自ドメインは取らず、`pages.dev` のURLをずっと使います（ユーザーの決定 2026-12-19。費用は0円）。

| パス | 中身 | 元 |
| --- | --- | --- |
| `/` | ランディングページ | このリポジトリの `dist/index.html` |
| `/dopa-<名前>/` | 公開中のゲーム（`data/games.json` の `status` が `published`） | 各ゲームのリポジトリの `main` の `dist/index.html` だけ（自己テスト入りの `dist/index.test.html` は出さない） |
| `/og/<slug>.png` | URL を貼ったときのカードの画像（G-11）。入口とゲームのページの `<meta property="og:image">` が指す | このリポジトリの `deploy/og/`（`node tools/og/shoot.mjs` で作る） |
| 全ページ | ヘッダー：CSP（`default-src 'none'`。外への通信をブラウザが止める）ほか | `deploy/_headers` |

- **URL：`https://dopa-games.pages.dev/`**（2026-12-19 に最初の公開。プロジェクト名 `dopa-games`。GitHub の変数 `CF_PAGES_PROJECT` は足していない）
- **一度公開したURLは変えない**。保存（localStorage）はドメインごとに分かれるので、URLを変えると遊んでいる人の名鑑が新しいURLに引き継がれない
- ランディングページからゲームへのリンクは相対（`../dopa-yakyu/`）。サイトの直下の `/dopa-yakyu/` に届く

## 仕組み

`.github/workflows/cloudflare.yml`（GitHub の上で動く。エージェントは `git push` だけ）。

1. ランディングページを作り直してコミットと一致するか、`node --test tests/` に合格するかを見る
2. 公開中のゲームごとに、`main` の `dist/index.html` だけを取る（`git clone --sparse`）
3. `node tools/assemble.mjs --games _games --out _site` でサイトを組み立てる。ゲームのページの `<head>` に、そのゲームのカード（OGP）の `<meta>` を差し込み、`deploy/og/` の画像を `/og/` に置く（G-11）。ゲームの HTML に `http(s)://` の参照があれば止める。ゲームの版の目印 `<meta name="dopa-version">` を読み、`data/games.json` の版とずれていれば（目印がなければ）、実行の画面に黄色の警告を出す（止めない。G-09）
4. Cloudflare の鍵があれば `wrangler pages deploy` で出す。なければ組み立てまでで止める（失敗にしない）

Actions の部品：`actions/checkout@v5`・`actions/setup-node@v5`（Node 24）、`cloudflare/wrangler-action@v3`（2026-12-19 の時点で Node 20 の古い形のまま。GitHub が Node 24 で動かしていて、警告が出るが公開には影響しない。新しい版が出たら上げる）。

動くとき：このリポジトリの `main` で `dist/index.html`・`data/games.json`・`deploy/`・`tools/assemble.mjs`・ワークフローが変わったとき、毎日 3:17（日本時間。ゲームの `main` の更新を拾う）、手で回したとき。

手元で組み立てだけ試すとき（ゲームの `dist/` を並べたフォルダを用意して）：

```
node tools/assemble.mjs --list
node tools/assemble.mjs --games <ゲームを並べたフォルダ> --out _site
```

### 確かめたこと（2026-12-19）

ワークフローと同じ取り方（`git clone --sparse`）でドパ球（`14cf558`）とドパ漫（`7bd9b69`）の `main` を取り、組み立てたサイトを `_headers` のヘッダー付きで手元から配り、Chromium（幅390）で開いた。

- ランディングページ・ドパ球・ドパ漫の3ページで、CSP の違反0件、ページのエラー0件、外へのリクエスト0件
- ドパ球は小2の結果まで、ドパ漫は決勝まで進めた
- `data:` と `blob:` の画像は表示でき（ドパ球の結果の画像は `blob:` を使う）、`fetch` は CSP で止まった
- ランディングページの「遊ぶ」のリンク2つが、どちらも 200 で開いた
- 実機（iPhone の Safari など）では、まだ見ていない

## 最初の公開（ユーザーがすること）

画面ごとのくわしい手順、鍵の管理（作り直し・漏れたとき）、困ったときの表は、手順書 [cloudflare-guide.html](cloudflare-guide.html) にあります。ここは短い版です。

1. **Cloudflare のアカウントを作る**（無料）
2. **APIトークンを作る**：Cloudflare のダッシュボードの「My Profile → API Tokens → Create Token」で、「Custom token」を選び、権限を **Account・Cloudflare Pages・Edit** だけにする
3. **アカウントIDを控える**：ダッシュボードの「Workers & Pages」の画面の右側に出る
4. **GitHub に鍵を入れる**：`necoak/dopa-games` の Settings → Secrets and variables → Actions で、Secrets に `CLOUDFLARE_API_TOKEN`（2 のトークン）と `CLOUDFLARE_ACCOUNT_ID`（3 のID）を足す。チャットに鍵を貼らない
5. **手で1回回す**：Actions の「Cloudflare Pages に公開」→「Run workflow」。プロジェクトがなければ自動で作られる
6. **URLを確かめる**：Cloudflare の「Workers & Pages」でプロジェクトを開き、URL（`dopa-games.pages.dev` など）をスマホで開く。名前が使われていて別の名前を付けたいときは、GitHub の Variables に `CF_PAGES_PROJECT` を足して、5 からやり直す
7. 決まったURLを、このファイルの「形」と `docs/catalog.md` に書く

2026-12-19：1〜6 が済み、手で回した公開（workflow_dispatch）が成功した。プロジェクト `dopa-games` が作られ、3つのファイル（入口・ドパ球 `14cf558`・ドパ漫 `7bd9b69`）が送られた。実機での確認は、2026-12-19 にユーザーが行い、問題はなかった。2回目の公開（`882f8c5`。リポジトリへのリンクを足したランディングページ）も成功した

2026-12-20：ドパ漫 1.0（`main` の `1ef5b74`。0.2「結成10年物語」と 1.0 の直し、版の目印あり）を出した。`data/games.json` の版を 1.0 にし、紹介文を 1.0 に合わせた。出す前に、ワークフローと同じ取り方でドパ球（`14cf558`）とドパ漫（`1ef5b74`）を取って組み立て、CSP 付きで手元から配って Chromium（幅390）で開いた：ランディングページとドパ漫で CSP の違反0件・ページのエラー0件・外へのリクエスト0件、ドパ漫のタイトルに「ver 1.0」、1〜10年目まで進んだ、「遊ぶ」のリンクは 200。版（G-09）の警告はドパ漫の分が消え、ドパ球の「目印がない」だけが残る

2026-12-20：ドパ漫 1.0.1（`main` の `f166dc4`。iPhone の結成ガチャの崩れと決勝の暫定順位の直し）を出した。`data/games.json` の版を 1.0.1 にした。ゲームの側で全ゲート（テスト481・e2e 248・静的チェック）に合格し、ユーザーがアーティファクトで iPhone の見た目を確かめた。期限のため、このリポジトリでの組み立ての手元の確かめは省いた（ワークフローの組み立てと版の警告で見る）

## 前の公開先（GitHub Pages）からの引っ越し

ドパ球とドパ漫は `necoak.github.io/dopa-<名前>/` で公開中です。

| # | すること | どこで | いつ |
| --- | --- | --- | --- |
| 1 | 新しいURL（`dopa-games.pages.dev/dopa-<名前>/`）で遊べることを実機で確かめる | ユーザー | 最初の公開のあと |
| 2 | 新しいURLだけを案内する（SNS などで古いURLを広めない） | ユーザー | 1 のあと |
| 3 | 古いURLのタイトル画面に「引っ越しました」の案内を出すか決める。名鑑は引き継がれないことも書く。ゲームの中に `https://` を入れない決まりがあるので、案内は文字だけにするか、決まりに例外を足すかを決める | 各ゲームのリポジトリのセッション | ドパ漫は大会の放送（12-20）のあと |
| 4 | 古い GitHub Pages を止めるか、残すかを決める（残すと、そこで遊び続ける人の名鑑は消えない） | ユーザー | 3 のあと |
| 5 | 保存の書き出しと読み込みを作れば、名鑑を新しいURLへ持っていける（各ゲームの後回し項目） | 各ゲームのリポジトリのセッション | 任意 |

このリポジトリ（入口）は GitHub Pages では公開していません。GitHub Pages の設定は要りません。

## ゲームを公開する手順

1. ゲームの `main` に、公開できる `dist/index.html` を入れる（そのゲームのリポジトリのセッションで。qa の合格のあと）。リポジトリは **Public** にする（ワークフローが鍵なしで取れるように）
2. **ハブを更新する**（下）。`status` を `published` にすると、次の公開から `/dopa-<名前>/` に出る
3. 公開されたページを実機で開いて確かめる

## 版がずれたとき（G-09）

Actions の実行の画面に「版（G-09）」の黄色の警告が出たら、`data/games.json` のそのゲームの `version` を、警告に出ているゲームの版に直して `asOf` を進め、下の「ハブの更新」をする。各ゲームが版の目印を入れるまでは、「目印がない」の警告が出続ける（[requests/version-and-link.md](requests/version-and-link.md)）。

## ハブの更新

作品を公開したとき、マイルストーンが進んだとき、新作を始めたときに行います。

1. `data/games.json` の作品の行を直す
   - 公開したら `status: "published"`、`pagesPath: "../dopa-<名前>/"`、`version`
   - 進み具合が変わったら `progress`
   - どれかを直したら `asOf` をその日にする
2. [catalog.md](catalog.md) の表とメモを合わせる（時点の日付も `asOf` と同じにする）
3. `node tools/build.mjs` → `node --test tests/`
4. `data/games.json`・`docs/catalog.md`・`dist/index.html` を一緒にコミットする
5. `main` に入ると、ワークフローがサイト全体を出し直す
