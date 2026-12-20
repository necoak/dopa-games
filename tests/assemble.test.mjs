// Cloudflare に出すサイトの組み立て（tools/assemble.mjs）の検査。外への通信はしない（見本のゲームで組む）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble, publishedGames, readVersion, versionNotes, injectOgp, checkHtml } from '../tools/assemble.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const data = JSON.parse(read('data/games.json'));
const landing = read('dist/index.html');
const headers = read('deploy/_headers');
const ogDir = join(root, 'deploy/og');

function fixture(htmlFor = () => '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>game</body></html>') {
  const dir = mkdtempSync(join(tmpdir(), 'dopa-assemble-'));
  for (const g of publishedGames(data)) {
    mkdirSync(join(dir, 'games', g.slug, 'dist'), { recursive: true });
    writeFileSync(join(dir, 'games', g.slug, 'dist', 'index.html'), htmlFor(g));
  }
  return dir;
}

test('組み立て：直下にランディングページと _headers、公開中のゲームは /<slug>/index.html', () => {
  const dir = fixture();
  const out = join(dir, 'site');
  assemble({ data, landing, headers, ogDir, gamesDir: join(dir, 'games'), outDir: out });
  assert.equal(readFileSync(join(out, 'index.html'), 'utf8'), landing);
  assert.equal(readFileSync(join(out, '_headers'), 'utf8'), headers);
  const pub = publishedGames(data).map((g) => g.slug).sort();
  assert.deepEqual(readdirSync(out, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== 'og').map((e) => e.name).sort(), pub, '公開中のゲームだけが置かれる（og はカードの画像）');
  for (const s of pub) assert.ok(existsSync(join(out, s, 'index.html')));
  for (const s of ['dopa-games', ...pub]) assert.ok(existsSync(join(out, 'og', `${s}.png`)), `/og/${s}.png がない`);
  rmSync(dir, { recursive: true, force: true });
});

test('組み立て：ゲームに外部参照があれば止める', () => {
  const bad = publishedGames(data)[0].slug;
  const dir = fixture((g) => `<!DOCTYPE html><html><body>${g.slug === bad ? '<img src="https://example.invalid/a.png">' : 'ok'}</body></html>`);
  assert.throws(() => assemble({ data, landing, headers, ogDir, gamesDir: join(dir, 'games'), outDir: join(dir, 'site') }), new RegExp(bad));
  rmSync(dir, { recursive: true, force: true });
});

test('組み立て：公開中のゲームが取れていなければ止める', () => {
  const dir = fixture();
  const miss = publishedGames(data)[0].slug;
  rmSync(join(dir, 'games', miss), { recursive: true });
  assert.throws(() => assemble({ data, landing, headers, ogDir, gamesDir: join(dir, 'games'), outDir: join(dir, 'site') }), new RegExp(miss));
  rmSync(dir, { recursive: true, force: true });
});

test('組み立て：ゲームの中のリポジトリへのリンクは許さない（例外はランディングページだけ）', () => {
  const bad = publishedGames(data)[0].slug;
  const dir = fixture((g) => `<!DOCTYPE html><html><body>${g.slug === bad ? `<a href="https://github.com/necoak/${g.slug}">x</a>` : 'ok'}</body></html>`);
  assert.throws(() => assemble({ data, landing, headers, ogDir, gamesDir: join(dir, 'games'), outDir: join(dir, 'site') }), new RegExp(bad));
  rmSync(dir, { recursive: true, force: true });
});

test('組み立て：ランディングページに、リポジトリ以外の外部リンクがあれば止める', () => {
  const dir = fixture();
  const evil = landing.replace('</footer>', '<a href="https://example.invalid/">x</a></footer>');
  assert.throws(() => assemble({ data, landing: evil, headers, ogDir, gamesDir: join(dir, 'games'), outDir: join(dir, 'site') }), /ランディングページ/);
  rmSync(dir, { recursive: true, force: true });
});

test("_headers：全ページに CSP（default-src 'none'、通信先の許可なし）", () => {
  const lines = headers.split('\n').filter((l) => !l.startsWith('#'));
  assert.equal(lines[0], '/*');
  const csp = lines.find((l) => l.trim().startsWith('Content-Security-Policy:'));
  assert.ok(csp, 'CSP の行がない');
  assert.match(csp, /default-src 'none'/);
  assert.doesNotMatch(csp, /connect-src|https?:|\*/, '通信先を許していない');
  assert.match(csp, /frame-ancestors 'none'/);
});

test('版の目印（G-09）：読む・一覧と比べる', () => {
  const g = { slug: 'dopa-x', version: '0.1.1' };
  assert.equal(readVersion('<!DOCTYPE html><head><meta charset="utf-8"><meta name="dopa-version" content="0.1.1"></head>'), '0.1.1');
  assert.equal(readVersion('<meta content="0.2" name="dopa-version">'), '0.2', '属性の順は問わない');
  assert.equal(readVersion('<meta name="description" content="x">'), null);
  assert.deepEqual(versionNotes(g, '<meta name="dopa-version" content="0.1.1">'), []);
  assert.match(versionNotes(g, '<meta name="dopa-version" content="0.1.2">')[0], /0\.1\.2.*0\.1\.1/);
  assert.match(versionNotes(g, '<p>ver 0.1.1</p>')[0], /目印.*ない/);
});

test('組み立て：版のずれは止めずに知らせる', () => {
  const dir = fixture((g) => `<!DOCTYPE html><html><head><meta name="dopa-version" content="9.9"></head><body>${g.slug}</body></html>`);
  const placed = assemble({ data, landing, headers, ogDir, gamesDir: join(dir, 'games'), outDir: join(dir, 'site') });
  for (const p of placed) {
    assert.equal(p.version, '9.9');
    assert.equal(p.notes.length, 1);
  }
  rmSync(dir, { recursive: true, force: true });
});

test('カード（G-11）：ゲームのページに、そのゲームのカードを差し込んで配る', () => {
  const dir = fixture((g) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${g.slug}</title></head><body>ok</body></html>`);
  const out = join(dir, 'site');
  assemble({ data, landing, headers, ogDir, gamesDir: join(dir, 'games'), outDir: out });
  for (const g of publishedGames(data)) {
    const html = readFileSync(join(out, g.slug, 'index.html'), 'utf8');
    assert.ok(html.includes(`<meta property="og:url" content="https://dopa-games.pages.dev/${g.slug}/">`));
    assert.ok(html.includes(`<meta property="og:image" content="https://dopa-games.pages.dev/og/${g.slug}.png">`));
    assert.ok(html.indexOf('og:image') < html.indexOf('</head>'), '<head> の中に入る');
  }
  rmSync(dir, { recursive: true, force: true });
});

test('カード（G-11）：ゲームが自分の og: を持っていれば差し込まない。<meta> 以外の公開先の URL は止める', () => {
  const g = publishedGames(data)[0];
  const own = '<!DOCTYPE html><html><head><meta property="og:title" content="x"></head></html>';
  assert.equal(injectOgp(g, own), own);
  assert.throws(() => checkHtml('x', '<!DOCTYPE html><img src="https://dopa-games.pages.dev/og/a.png">', { allowOgp: true }));
  assert.throws(() => checkHtml('x', '<!DOCTYPE html><meta property="og:image" content="https://example.invalid/a.png">', { allowOgp: true }));
  assert.doesNotThrow(() => checkHtml('x', '<!DOCTYPE html><meta property="og:image" content="https://dopa-games.pages.dev/og/a.png">', { allowOgp: true }));
});
