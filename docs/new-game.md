# 新しいゲームを始める

更新日：2026-12-19

企画を選んでから、ハブに載せるまでの流れです。リポジトリの中の作業（名前の入れ替え、M0 の計画）は、テンプレートの `docs/template.md` が正です。ここはその前後をつなぎます。

## 流れ

1. **企画案を書く**：[ideas/_template.md](ideas/_template.md) を写して `docs/ideas/<名前>.md` を作り、[ideas/README.md](ideas/README.md) の表に「候補」で1行足す
2. **比べて選ぶ**：候補を [ideas/README.md](ideas/README.md) の「物差し」で採点する。案がいくつかあるときは、別のモデルの評価者に採点させてもよい（ドパ漫の D-001 のやり方）。結果を「評価の記録」に残す
3. **ユーザーが決める**：作る作品、納期、公開するか（公開するならリポジトリを Public に。公開はハブがまとめて行う）
4. **リポジトリを作る**：GitHub で `necoak/dopa-template` の「Use this template」から `necoak/dopa-<名前>` を作る（ユーザーが作る）
5. **クラウド環境**：テンプレートの `docs/dev-plan.md` 9節。セッションに付けるリポジトリは、新しいもの1つだけ（S-05）。セットアップスクリプトは `tools/cloud-setup.sh` の中身
6. **名前を替える**：`node tools/init-game.mjs --name ドパ〇〇 --slug dopa-<名前> --key dopa<名前> --tagline "ドーパミン〇〇"`（テンプレートの `docs/template.md`「新しいゲームを始める」）
7. **企画書を移す**：企画案の中身を、新しいリポジトリの `docs/game-design.md` の節の形に書き直す。節の名前はテンプレートのまま
8. **e2e の承認を記録する**：S-01 の e2e を、このゲームでも使ってよいかをユーザーに確かめ、新しいリポジトリの `docs/decisions.md` に書く
9. **M0 から作る**：テンプレートの `docs/dev-plan.md` 11節のキックオフ文
10. **ハブに載せる**（作り始めたらすぐ）：
    - `docs/ideas/<名前>.md` の状態を「採用」にし、リポジトリ名を書く。[ideas/README.md](ideas/README.md) の表も直す
    - `data/games.json` に1行足す（`status: "developing"`、`pagesPath: null`。載せたくないうちは `listed: false`）
    - [catalog.md](catalog.md) と [repo-structure.md](repo-structure.md) に足し、`node tools/build.mjs` と `node --test tests/`
11. **版とリンク**：テンプレート 1.1.0 より前から作るなら、[requests/version-and-link.md](requests/version-and-link.md) を最初の `main` までに入れる（版の目印、更新履歴、タイトルのランディングページへのリンク）
12. **公開する**：[publishing.md](publishing.md)

## ゲームの名前

- 「ドパ」＋漢字1字（球・拳・歌・漫）。読みは「ドパ＋訓読みか音読み」で、言いやすいもの
- 漢字1字はランディングページのリールに入るので、ほかの作品と重ならないもの
- 色は、ほかの作品と見分けがつくもの（白い字が読めること。`data/games.json` の `color`）
