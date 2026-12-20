// ランディングページを作る：data/games.json と site/ から dist/index.html の1枚を書く。
// Node.js の標準機能だけ。外部への参照は入れない（tests/site.test.mjs で検査）。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// G-08：ランディングページから出てよい外部へのリンクは、シリーズの GitHub のリポジトリだけ
export const REPO_LINK = /^https:\/\/github\.com\/necoak\/dopa-[a-z-]+$/;
// G-11：URL を貼ったときのカード（OGP）。<meta> の content にだけ、公開先の絶対 URL を書いてよい
// （og:image と og:url は絶対 URL でないと効かない。<meta> はページから通信しないので CSP は変えない）
export const SITE_URL = 'https://dopa-games.pages.dev';
export const OGP_URL = /^https:\/\/dopa-games\.pages\.dev\/([a-z-]+\/)*([a-z0-9-]+\.png)?$/;
export const OGP_META = /<meta (property|name)="(og|twitter):[a-z:_]+" content="(https:[^"]*)">/g;

// カードの <meta> 群。page は { path: '' か 'dopa-manzai/', image: 'og/dopa-manzai.png', title, description }
export function ogpTags({ path, image, title, description }) {
  const url = `${SITE_URL}/${path}`;
  const img = `${SITE_URL}/${image}`;
  for (const u of [url, img]) if (!OGP_URL.test(u)) throw new Error(`OGP の URL が公開先の形でない（${u}）`);
  return [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'ドパシリーズ'],
    ['property', 'og:locale', 'ja_JP'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', img],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['name', 'twitter:card', 'summary_large_image'],
  ].map(([a, k, v]) => `<meta ${a}="${k}" content="${esc(v)}">`).join('\n');
}

// ゲームのページのカード
export function gameOgp(g) {
  return ogpTags({
    path: `${g.slug}/`,
    image: `og/${g.slug}.png`,
    title: `${g.name}｜${g.tagline}`,
    description: `${g.theme}がテーマの育成×スロット。1回${g.playTime.split('。')[0]}。スマホの縦画面で、登録なしですぐ遊べる。`,
  });
}

export function repoUrl(repo) {
  const url = `https://github.com/${repo}`;
  if (!REPO_LINK.test(url)) throw new Error(`リポジトリの名前がシリーズの形でない（${repo}）`);
  return url;
}

const STATE = {
  published: '公開中',
  developing: '開発中',
};

export function loadData() {
  return JSON.parse(read('data/games.json'));
}

function card(g) {
  const state = STATE[g.status];
  if (!state) throw new Error(`${g.slug}: status が不明（${g.status}）`);
  const play = g.status === 'published' && g.pagesPath
    ? `<a class="play" href="${esc(g.pagesPath)}">${esc(g.name)}で遊ぶ</a>`
    : '';
  return `      <li class="game" data-slug="${esc(g.slug)}" style="--c:${esc(g.color)}">
        <div class="game-head">
          <div class="game-mark" aria-hidden="true">${esc(g.kanji)}</div>
          <div>
            <h3>${esc(g.name)}<small>${esc(g.reading)}</small></h3>
            <p class="game-tag">${esc(g.tagline)}</p>
          </div>
        </div>
        <dl>
          <dt>1回</dt><dd>${esc(g.playTime)}</dd>
          <dt>目標</dt><dd>${esc(g.goal)}</dd>
          <dt>残るもの</dt><dd>${esc(g.carryOver)}</dd>
        </dl>
        <div class="game-foot">${play}<span class="state state-${esc(g.status)}">${state}　ver ${esc(g.version)}</span><a class="repo" href="${esc(repoUrl(g.repo))}">GitHub で見る</a></div>
      </li>`;
}

export function render(data) {
  const games = data.games.filter((g) => g.listed);
  // 公開中を先に。同じ状態の中は games.json の並び
  const order = (g) => (g.status === 'published' ? 0 : 1);
  const sorted = games.map((g, i) => [g, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map((x) => x[0]);
  const first = sorted[0];
  const reel = `<span>${esc(first.kanji)}</span>`;
  const result = first.status === 'published' && first.pagesPath
    ? `<p><a class="play" href="${esc(first.pagesPath)}">${esc(first.name)}で遊ぶ</a></p>`
    : '';
  // JS に渡すのは表示に要るものだけ
  const pub = { games: games.map(({ slug, name, kanji, status, pagesPath, listed }) => ({ slug, name, kanji, status, pagesPath, listed })) };
  const json = JSON.stringify(pub).replace(/</g, '\\u003c');
  const hub = data.infra.find((x) => x.slug === 'dopa-games');
  const tpl = data.infra.find((x) => x.slug === 'dopa-template');
  const links = [hub && `<a href="${esc(repoUrl(hub.repo))}">このページと企画案（${esc(hub.repo)}）</a>`, tpl && `<a href="${esc(repoUrl(tpl.repo))}">新作のテンプレート（${esc(tpl.repo)}）</a>`].filter(Boolean).join('<br>');
  const ogp = ogpTags({ path: '', image: 'og/dopa-games.png', title: 'ドパシリーズ｜1タップで1年。スロットで育てる小さなゲーム', description: `${games.filter((g) => g.status === 'published').map((g) => g.name).join('・')}が遊べます。1回数分、スマホの縦画面で、登録なしですぐ遊べる。` });
  const fill = { OGP: ogp, REPOS: links, STYLE: read('site/style.css').trim(), SCRIPT: read('site/app.js').trim(), GAMES: sorted.map(card).join('\n'), REEL: reel, RESULT: result, DATA: json, AS_OF: esc(data.asOf) };
  return read('site/index.template.html').replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => {
    if (!(k in fill)) throw new Error(`差し込み口 ${m} の中身がない`);
    return fill[k];
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const html = render(loadData());
  mkdirSync(join(root, 'dist'), { recursive: true });
  writeFileSync(join(root, 'dist/index.html'), html);
  console.log(`dist/index.html を書いた（${Buffer.byteLength(html)} バイト）`);
}
