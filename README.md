# ドパゲームズ

ドパシリーズ（スマホの縦画面で遊ぶ、育成スロットの小さなゲーム）の入口のリポジトリです。ゲームのコードはここに置きません。ここにあるのは、次の4つです。

| 中身 | 場所 |
| --- | --- |
| ランディングページ | `site/`（材料）、`data/games.json`（作品の一覧の正）、`dist/index.html`（できあがり） |
| シリーズ全体の公開（Cloudflare Pages。入口と公開中のゲームを1つのサイトに組み立てる） | `tools/assemble.mjs`、`deploy/_headers`、`.github/workflows/cloudflare.yml`。手順は [docs/publishing.md](docs/publishing.md) |
| 作品の一覧（リポジトリ・公開先・進み具合） | [docs/catalog.md](docs/catalog.md) |
| 企画案（候補・保留・見送り）と、案を比べる物差し | [docs/ideas/README.md](docs/ideas/README.md) |
| シリーズ共通の資料（型、リポジトリの構成、新作の始め方、公開のしかた、決定） | [docs/](docs/series.md) |

## 作品

| | 題材 | 状態 | リポジトリ |
| --- | --- | --- | --- |
| ドパ球 | 野球 | 公開中 | `necoak/dopa-yakyu` |
| ドパ拳 | ボクシング | 開発中 | `necoak/dopa-boxing` |
| ドパ歌 | 大晦日の歌番組 | 公開中 | `necoak/dopa-uta-gassen` |
| ドパ漫 | 年末の漫才の大会 | 公開中 | `necoak/dopa-manzai` |
| ドパ絵 | みんなでお絵かき | 公開中 | `necoak/dopa-paint` |
| ドパブロック | 色ブロックのパズル | 公開中 | `necoak/dopa-block` |
| ドパ襷 | 正月の大学駅伝 | 公開中 | `necoak/dopa-ekiden` |
| ドパ雛形 | 新作のテンプレート | — | `necoak/dopa-template` |

くわしくは [docs/catalog.md](docs/catalog.md)。

## 読むもの

| 知りたいこと | 読むもの |
| --- | --- |
| このリポジトリの決まり | [CLAUDE.md](CLAUDE.md) |
| ドパシリーズとは何か。新作の条件 | [docs/series.md](docs/series.md) |
| 各リポジトリの中の構成と、持ち主 | [docs/repo-structure.md](docs/repo-structure.md) |
| 新しいゲームを始める手順（企画からハブへの登録まで） | [docs/new-game.md](docs/new-game.md) |
| 公開のしかた（Cloudflare Pages）と、GitHub Pages からの引っ越し | [docs/publishing.md](docs/publishing.md) |
| Cloudflare のアカウント・API トークン・GitHub の鍵の管理・最初の公開の手順書（ブラウザで開く） | [docs/cloudflare-guide.html](docs/cloudflare-guide.html) |
| 各ゲームへの依頼（版の上げ方、ランディングページへのリンク） | [docs/requests/README.md](docs/requests/README.md) |
| シリーズをまたぐ決定（G-番号）と、テンプレートの決まり（S-番号）の場所 | [docs/decisions.md](docs/decisions.md) |

## コマンド

Node.js の標準機能だけで動きます（パッケージは入れません）。

| 目的 | コマンド |
| --- | --- |
| ランディングページを作る | `node tools/build.mjs` |
| 検査（データ・外部参照・一覧とのずれ・リンク切れ・サイトの組み立て） | `node --test tests/` |
| 公開するサイトを組み立てる | `node tools/assemble.mjs --games <dir> --out _site` |

`dist/index.html` はコミットに入れます。サーバーなしで、ファイルを直接開いても見られます（ゲームへのリンクは公開したサイトの上でだけつながります）。
