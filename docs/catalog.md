# 作品の一覧

時点：2026-12-22（`data/games.json` の `asOf`）

**進み具合の正は、各リポジトリの `docs/status.md`**。ここは要約です。マイルストーンが進んだら、`data/games.json` と一緒にここを直します（[publishing.md](publishing.md) の「ハブの更新」）。

## ゲーム

公開先は Cloudflare Pages の **`dopa-games.pages.dev`** です（G-07、2026-12-19 に最初の公開。[publishing.md](publishing.md)）。ゲームは `dopa-games.pages.dev/dopa-<名前>/`。下の表の GitHub Pages のURLも、引っ越しが済むまで動いています（そこで遊んだ名鑑は新しいURLに引き継がれない）。

| 作品 | 題材 | 状態 | 版 | 公開先（いま） | リポジトリ | 既定のブランチ | 進み具合 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ドパ球（ドパだま） | 野球 | 公開中 | 0.1 | `dopa-games.pages.dev/dopa-yakyu/`（古い：`necoak.github.io/dopa-yakyu/`） | `necoak/dopa-yakyu` | `main` | M0〜M15 完了・公開中。M16（ゲームの調整 Q1〜Q4）が進行中 |
| ドパ拳（ドパけん） | ボクシング | 開発中 | 0.1 | — | `necoak/dopa-boxing` | `claude/great-galileo-1pf6y6` | M0〜M3 完了。M4（演出）が進行中 |
| ドパ歌（ドパうた） | 大晦日の歌番組 | 開発中 | 0.2 | — | `necoak/dopa-uta-gassen` | `claude/stoic-ramanujan-ygdohk` | M0〜M4 完了。M5（調整・QA・リリース）の途中で、実機の確認の返事待ち |
| ドパ漫（ドパまん） | 年末の漫才の大会 | 公開中 | 1.0.1 | `dopa-games.pages.dev/dopa-manzai/`（古い：`necoak.github.io/dopa-manzai/`） | `necoak/dopa-manzai` | `main` | 1.0.1「結成10年物語」を公開中（iPhone の結成ガチャの崩れと決勝の暫定順位を直した） |
| ドパ襷（ドパだすき） | 大学駅伝の監督 | 開発中 | 0.1 | — | `necoak/dopa-ekiden` | `main` | M0（準備）の途中。企画書を書いたところ |

## 土台

| リポジトリ | 役割 | 版 |
| --- | --- | --- |
| `necoak/dopa-template` | 新作を始めるテンプレート（体制・道具・テスト・見本のゲーム）。使い方は、そのリポジトリの `docs/template.md` | 1.0.0 |
| `necoak/dopa-games` | このリポジトリ。ランディングページ、企画案、作品の一覧、シリーズ共通の資料。シリーズ全体を Cloudflare Pages に出す | — |

## 作品ごとのメモ

### ドパ球

- 1タップで1年。小1〜社会人まで最長18スピン、約3〜5分。ドラフトで指名されて入団すればクリア
- シリーズの最初の作品で、体制（PO・PM・qa・e2e など）と品質ゲートはここで生まれた。テンプレートより前から作っているので、`template.json` はない
- 公開：GitHub Pages（2026-12-08 にユーザーが決めた。比較の資料と Cloudflare Pages の手順書はそのリポジトリの `docs/publish/`）。2026-12-19 から Cloudflare Pages（`dopa-games.pages.dev/dopa-yakyu/`）にも出している（G-07）

### ドパ拳

- 半年に1回スロット。ジムと階級を選び、プロの王座を獲ればクリア。そのあとは防衛か、上の王座か、勇退か
- テンプレート 1.0.0 は、ドパ拳の M1.5 の体制・道具・テストから抜き出した
- 既定のブランチが `main` でない。公開するときは `main` を作り、ハブの `data/games.json` を `published` にする（[publishing.md](publishing.md)）

### ドパ歌

- 大晦日の歌番組（架空）のプロデューサー。予算をやりくりし、2つの組を接戦にして、他局と視聴率を争う。勇退か更迭で終わる
- テンプレート 1.0.0 から作った最初のゲーム（2026-12-12）
- 画面の流れの見本が、そのリポジトリの `docs/mock/screen-flow.html` にある

### ドパ漫

- 架空の「笑い納め杯」を1大会3分で勝ち抜く育成ローグライト。12-20 の大会の放送に合わせて 2026-12-19 に作って公開した
- 企画は5案を比べて選んだ（[ideas/README.md](ideas/README.md) の「評価の記録」）
- 0.2 で「結成10年物語」（ガチャで組んだコンビを10年以内に優勝させる育成）に作り直し、2026-12-20 に 1.0 として公開した（`main` の `1ef5b74`）。版の目印（G-09）とタイトルのシリーズへのリンク・引っ越しの案内（G-10）も入った
- 2026-12-20 に 1.0.1（`main` の `f166dc4`）：iPhone の結成ガチャの崩れと、決勝の暫定順位の表示の不具合を直した
- 変更履歴は、そのリポジトリの `docs/changelog.md`

### ドパ襷

- 架空の大学の駅伝部の監督。12人を育てて8区間に並べ、走っている部員に声をかける。最長4年で、総合優勝すればクリア
- テンプレート 1.1.0 から 2026-12-22 に作った。企画案は [ideas/ekiden.md](ideas/ekiden.md)、企画書の正はそのリポジトリの `docs/game-design.md`
- 正月（1月2日）に 0.1 を公開するのが目標
