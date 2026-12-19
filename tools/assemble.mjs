// Cloudflare Pages に出すサイトを組み立てる（G-07）。
//   node tools/assemble.mjs --list                       公開中のゲームの slug を1行ずつ出す
//   node tools/assemble.mjs --games <dir> --out <dir>    サイトを組み立てる
// <games>/<slug>/dist/index.html（各ゲームの main をチェックアウトしたもの）を <out>/<slug>/index.html に置き、
// ランディングページ（dist/index.html）を <out>/index.html、deploy/_headers を <out>/_headers に置く。
// 外への通信はしない（ゲームの取得はワークフローが git でする）。Node.js の標準機能だけ。
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO_LINK } from './build.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export function publishedGames(data) {
  return data.games.filter((g) => g.status === 'published');
}

// 配る HTML の検査。ゲームのリポジトリの静的チェックと同じ約束を、ここでもう一度見る
// allowRepoLinks：ランディングページだけ、シリーズのリポジトリへの <a href> を許す（G-08）
export function checkHtml(name, html, { allowRepoLinks = false } = {}) {
  const problems = [];
  if (!/^<!DOCTYPE html>/i.test(html.trimStart())) problems.push('<!DOCTYPE html> で始まっていない');
  const body = allowRepoLinks ? html.replace(/<a ([^>]*)href="([^"]+)"/g, (m, a, u) => (REPO_LINK.test(u) ? `<a ${a}href=""` : m)) : html;
  if (/https?:\/\//i.test(body)) problems.push('http(s):// の参照がある');
  if (/(src|href)\s*=\s*["']\/\//i.test(html)) problems.push('プロトコル相対の参照がある');
  if (problems.length) throw new Error(`${name}: ${problems.join('、')}`);
}

// G-09：ゲームの HTML の版の目印 <meta name="dopa-version" content="0.1.1"> を読む。なければ null
export function readVersion(html) {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    if (!/\bname\s*=\s*["']dopa-version["']/i.test(tag)) continue;
    const c = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
    return c ? c[1].trim() : null;
  }
  return null;
}

// 一覧（games.json）の版と、配るゲームの版の目印を比べる。止めずに知らせるだけ
export function versionNotes(game, html) {
  const v = readVersion(html);
  if (v === null) return [`${game.slug}：版の目印 <meta name="dopa-version"> がない（G-09。一覧の版は ${game.version}）`];
  if (v !== game.version) return [`${game.slug}：ゲームの版は ${v}、一覧（data/games.json）は ${game.version}。一覧を直す`];
  return [];
}

export function assemble({ data, landing, headers, gamesDir, outDir }) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  checkHtml('ランディングページ', landing, { allowRepoLinks: true });
  writeFileSync(join(outDir, 'index.html'), landing);
  if (!/Content-Security-Policy:.*default-src 'none'/.test(headers)) throw new Error("_headers に default-src 'none' の CSP がない");
  writeFileSync(join(outDir, '_headers'), headers);
  const placed = [];
  for (const g of publishedGames(data)) {
    const src = join(gamesDir, g.slug, 'dist', 'index.html');
    if (!existsSync(src)) throw new Error(`${g.slug}: ${src} がない（公開中なのに取れていない）`);
    const html = readFileSync(src, 'utf8');
    checkHtml(g.slug, html);
    // ランディングページの相対リンク ../<slug>/ は、サイトの直下の /<slug>/ に届く
    if (g.pagesPath !== `../${g.slug}/`) throw new Error(`${g.slug}: pagesPath が ../${g.slug}/ でない`);
    mkdirSync(join(outDir, g.slug), { recursive: true });
    writeFileSync(join(outDir, g.slug, 'index.html'), html);
    placed.push({ slug: g.slug, bytes: Buffer.byteLength(html), version: readVersion(html), notes: versionNotes(g, html) });
  }
  return placed;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const data = JSON.parse(readFileSync(join(root, 'data/games.json'), 'utf8'));
  if (args.includes('--list')) {
    for (const g of publishedGames(data)) console.log(g.slug);
  } else {
    const gamesDir = opt('--games');
    const outDir = opt('--out');
    if (!gamesDir || !outDir) { console.error('使い方：node tools/assemble.mjs --games <dir> --out <dir>（または --list）'); process.exit(2); }
    const placed = assemble({
      data,
      landing: readFileSync(join(root, 'dist/index.html'), 'utf8'),
      headers: readFileSync(join(root, 'deploy/_headers'), 'utf8'),
      gamesDir: resolve(gamesDir),
      outDir: resolve(outDir),
    });
    console.log(`${outDir} を組み立てた：/ と ${placed.map((p) => `/${p.slug}/（${p.bytes} バイト、版 ${p.version ?? 'なし'}）`).join('、')}`);
    // GitHub Actions では ::warning:: が実行の画面に黄色で出る（公開は止めない）
    for (const n of placed.flatMap((p) => p.notes)) console.log(`::warning title=版（G-09）::${n}`);
  }
}
