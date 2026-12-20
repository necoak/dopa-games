// ランディングページと作品データの検査。node --test tests/ で回す。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData, render, REPO_LINK, OGP_URL, OGP_META } from '../tools/build.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const data = loadData();

test('games.json：作品ごとに要る項目がそろっている', () => {
  const need = ['slug', 'name', 'reading', 'kanji', 'color', 'theme', 'tagline', 'playTime', 'goal', 'carryOver', 'status', 'version', 'listed', 'repo', 'defaultBranch', 'progress'];
  assert.match(data.asOf, /^\d{4}-\d{2}-\d{2}$/);
  const slugs = new Set();
  for (const g of data.games) {
    for (const k of need) assert.ok(g[k] !== undefined && g[k] !== '', `${g.slug ?? '?'}: ${k} がない`);
    assert.ok(!slugs.has(g.slug), `${g.slug} が重なっている`);
    slugs.add(g.slug);
    assert.match(g.slug, /^dopa-[a-z-]+$/);
    assert.equal(g.repo, `necoak/${g.slug}`);
    assert.equal([...g.kanji].length, 1, `${g.slug}: リールの字は1字`);
    assert.match(g.color, /^#[0-9a-f]{6}$/);
    assert.ok(['published', 'developing'].includes(g.status), `${g.slug}: status`);
    assert.match(g.version, /^\d+\.\d+(\.\d+)?$/, `${g.slug}: 版は 0.2 か 0.2.1 の形（G-09）`);
    if (g.status === 'published') assert.equal(g.pagesPath, `../${g.slug}/`, `${g.slug}: 公開中なら相対の pagesPath`);
    else assert.equal(g.pagesPath, null, `${g.slug}: 公開していないなら pagesPath は null`);
  }
});

test('dist/index.html はコミットしたデータから作り直したものと同じ', () => {
  assert.equal(read('dist/index.html'), render(data), 'node tools/build.mjs を回してからコミットする');
});

test('カード（OGP、G-11）：入口のカードの URL は公開先だけで、<meta> の中にだけある', () => {
  const html = read('dist/index.html');
  const metas = [...html.matchAll(OGP_META)];
  assert.ok(metas.some((m) => m[0].includes('og:image')), 'og:image がない');
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
  for (const m of metas) assert.match(m[3], OGP_URL, `公開先でない URL：${m[3]}`);
  assert.ok(existsSync(join(root, 'deploy/og/dopa-games.png')), '入口のカードの画像 deploy/og/dopa-games.png がない');
  for (const g of data.games.filter((x) => x.status === 'published')) assert.ok(existsSync(join(root, `deploy/og/${g.slug}.png`)), `${g.slug} のカードの画像がない`);
});

test('ランディングページの外部への参照は、シリーズのリポジトリへのリンクと、カードの <meta> だけ（G-08・G-11）', () => {
  const html = read('dist/index.html').replace(OGP_META, '');
  const urls = [...html.matchAll(/https?:\/\/[^"'\s<>)]*/gi)].map((m) => m[0]);
  assert.ok(urls.length > 0, 'リポジトリへのリンクがない');
  for (const u of urls) assert.match(u, REPO_LINK, `許していない外部参照：${u}`);
  const linked = [...html.matchAll(/<a [^>]*href="(https:[^"]+)"/g)].map((m) => m[1]);
  assert.equal(linked.length, urls.length, '外部の URL は <a href> の中にだけ置く（src や文の中に置かない）');
  assert.doesNotMatch(html, /\bsrc\s*=\s*["']https?:/i);
  assert.doesNotMatch(html, /(src|href)\s*=\s*["']\/\//i, 'プロトコル相対の参照');
  assert.doesNotMatch(html, /@import|url\(/i, 'CSS からの読み込み');
});

test('一覧に出す作品はすべてページに載り、公開中は遊ぶリンクがある', () => {
  const html = read('dist/index.html');
  for (const g of data.games.filter((x) => x.listed)) {
    assert.ok(html.includes(`data-slug="${g.slug}"`), `${g.slug} のカードがない`);
    if (g.status === 'published') assert.ok(html.includes(`href="${g.pagesPath}"`), `${g.slug} の遊ぶリンクがない`);
    assert.ok(html.includes(`href="https://github.com/${g.repo}"`), `${g.slug} のリポジトリへのリンクがない`);
  }
});

test('作品の一覧（docs/catalog.md）に、データのすべての作品とリポジトリが載っている', () => {
  const md = read('docs/catalog.md');
  for (const g of [...data.games, ...data.infra]) assert.ok(md.includes(g.repo), `catalog.md に ${g.repo} がない`);
  assert.ok(md.includes(data.asOf), 'catalog.md の時点が games.json の asOf と違う');
});

test('企画案：ひな形の項目がそろい、一覧（README）に載っている', () => {
  const dir = join(root, 'docs/ideas');
  const index = read('docs/ideas/README.md');
  const files = readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md' && !f.startsWith('_'));
  assert.ok(files.length > 0);
  for (const f of files) {
    const md = read(`docs/ideas/${f}`);
    for (const row of ['| 状態 |', '| 題材 |', '| 何回も遊ぶ理由 |', '| 出どころ |']) assert.ok(md.includes(row), `${f}: ${row} の行がない`);
    assert.match(md, /\| 状態 \| (採用|候補|保留|見送り)/, `${f}: 状態は 採用・候補・保留・見送り のどれか`);
    assert.ok(index.includes(`(${f})`), `ideas/README.md に ${f} へのリンクがない`);
  }
});

test('文書の中の相対リンクが切れていない', () => {
  const docs = ['README.md', 'CLAUDE.md', ...readdirSync(join(root, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`), ...readdirSync(join(root, 'docs/ideas')).filter((f) => f.endsWith('.md')).map((f) => `docs/ideas/${f}`), ...readdirSync(join(root, 'docs/requests')).filter((f) => f.endsWith('.md')).map((f) => `docs/requests/${f}`)];
  for (const d of docs) {
    for (const m of read(d).matchAll(/\]\(([^)#]+)(#[^)]*)?\)/g)) {
      const target = m[1];
      if (/^[a-z]+:/i.test(target)) continue;
      assert.ok(existsSync(join(root, dirname(d), target)), `${d}: ${target} が見つからない`);
    }
  }
});
