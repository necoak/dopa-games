# 公開のしかた

更新日：2026-12-19

## 形

ドパシリーズは **GitHub Pages** で公開します（ドパ球 2026-12-08、ドパ漫 2026-12-19 にユーザーが決めた）。

| もの | 公開先 | 出すもの |
| --- | --- | --- |
| 入口（このリポジトリ） | `necoak.github.io/dopa-games/` | `dist/index.html` |
| 各ゲーム | `necoak.github.io/dopa-<名前>/` | そのリポジトリの `dist/index.html` だけ（自己テスト入りの `dist/index.test.html` は出さない） |

入口からゲームへのリンクは相対（`../dopa-yakyu/`）です。同じ持ち主の Pages なので、そのままつながります。ページの中に `https://` を書かずに済みます。

## ゲームを公開する手順

1. リポジトリを **Public** にする（ユーザー）
2. `.github/workflows/pages.yml` を足す。ドパ球・ドパ漫と同じもの（`main` の `dist/index.html` が変わったら、ビルドし直してコミットと一致するか・静的チェックに合格するかを見てから、`dist/index.html` だけを出す）。持ち主は PO
3. `main` に入れる（ユーザーが頼んだとき。PR でも直接でもよい）
4. GitHub のリポジトリの Settings → Pages で、Source を「GitHub Actions」にする（ユーザー。最初の1回だけ）
5. 公開されたページを実機で開いて確かめる
6. **ハブを更新する**（下）

## ハブの更新

作品を公開したとき、マイルストーンが進んだとき、新作を始めたときに行います。

1. `data/games.json` の作品の行を直す
   - 公開したら `status: "published"`、`pagesPath: "../dopa-<名前>/"`、`version`
   - 進み具合が変わったら `progress`
   - どれかを直したら `asOf` をその日にする
2. [catalog.md](catalog.md) の表とメモを合わせる（時点の日付も `asOf` と同じにする）
3. `node tools/build.mjs` → `node --test tests/`
4. `data/games.json`・`docs/catalog.md`・`dist/index.html` を一緒にコミットする
5. `main` に入ると、このリポジトリのワークフローが入口を出し直す

## このリポジトリの Pages を最初に有効にする

`.github/workflows/pages.yml` は入れてあります。最初の1回だけ、ユーザーが GitHub の `necoak/dopa-games` の Settings → Pages で、Source を「GitHub Actions」にします。そのあと Actions の「GitHub Pages に公開」を手で1回回すか、`dist/index.html` の変わったコミットを `main` に入れると公開されます。
