// カード（OGP、G-11）の画像 deploy/og/*.png を作り直す。node tools/og/shoot.mjs
// 画像を変えたいとき（作品が増えた、紹介文を変えた）だけ使う。サイトの組み立てと公開には要らない。
// クラウドの環境に入っている Chromium と Playwright を使う（npm で入れない。外へは通信しない）。
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadData, SITE_URL } from '../build.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const data = loadData();
const host = SITE_URL.replace(/^https:\/\//, '');
const listed = data.games.filter((g) => g.listed);
const cards = [
  { file: 'dopa-games', d: { hub: true, url: host, games: listed.map(({ kanji, color }) => ({ kanji, color })) } },
  ...listed.map((g, i) => ({
    file: g.slug,
    d: { ...g, playTime: g.playTime.split('。')[0], url: `${host}/${g.slug}/`, prev: listed[(i + listed.length - 1) % listed.length].kanji, next: listed[(i + 1) % listed.length].kanji },
  })),
];
// クラウドの環境では /opt/pw-browsers/chromium にある。なければ Playwright の既定の場所
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const { file, d } of cards) {
  await page.goto(`${pathToFileURL(join(root, 'tools/og/card.html'))}#${encodeURIComponent(JSON.stringify(d))}`);
  await page.reload();
  await page.screenshot({ path: join(root, 'deploy/og', `${file}.png`) });
  console.log(`deploy/og/${file}.png`);
}
await browser.close();
