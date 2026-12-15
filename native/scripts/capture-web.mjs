/**
 * 웹 빌드(dist-web)를 브라우저로 열어 화면을 캡처하고 상호작용을 확인합니다.
 * 사용법: node scripts/capture-web.mjs <dist-web 경로> <앱키> <출력 폴더> [나이]
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
// puppeteer 는 선택 도구입니다. 로컬에 설치돼 있으면 그대로, 없으면 PUPPETEER_MODULE 경로를 씁니다.
const puppeteerModule = process.env.PUPPETEER_MODULE || 'puppeteer';
const puppeteer = (await import(puppeteerModule)).default;

const root = resolve(process.argv[2] || 'apps/bomul/dist-web');
const app = process.argv[3] || 'bomul';
const outDir = resolve(process.argv[4] || 'screens');
const age = process.argv[5] || '';
mkdirSync(outDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.css': 'text/css'
};

const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    let file = join(root, url === '/' ? 'index.html' : url);
    if (!existsSync(file)) file = join(root, 'index.html');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch (error) {
    res.writeHead(404);
    res.end(String(error));
  }
});

await new Promise((ok) => server.listen(8123, '127.0.0.1', ok));

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  headless: 'shell',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none']
});

const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const errors = [];
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});
page.on('pageerror', (error) => errors.push(String(error)));

await page.goto('http://127.0.0.1:8123/', { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const shot = (name) => page.screenshot({ path: join(outDir, `${app}-${name}.png`) });
const wait = (ms = 800) => new Promise((r) => setTimeout(r, ms));

async function clickTab(label) {
  const handle = await page.evaluateHandle(
    (text) => [...document.querySelectorAll('[role="tab"]')].find((node) => (node.textContent || '').trim() === text),
    label
  );
  const element = handle.asElement();
  if (!element) return false;
  await element.click();
  await wait();
  return true;
}

async function clickLabel(label) {
  const handle = await page.evaluateHandle(
    (text) => [...document.querySelectorAll('button, [role="button"]')].reverse().find((node) => node.getAttribute('aria-label') === text),
    label
  );
  const element = handle.asElement();
  if (!element) return false;
  await element.click();
  await wait();
  return true;
}

async function clickExact(text) {
  const handles = await page.$$('div[role="button"], button, [tabindex="0"], a[role="link"]');
  for (const handle of handles) {
    const label = await handle.evaluate((node) => (node.textContent || '').trim());
    if (label === text) {
      await handle.click();
      await wait();
      return true;
    }
  }
  return false;
}

async function clickText(text, index = 0) {
  const handles = await page.$$('div[role="button"], button, [tabindex="0"], a[role="link"]');
  const hits = [];
  for (const handle of handles) {
    const label = await handle.evaluate(
      (node) => `${(node.textContent || '').trim()}|${node.getAttribute('aria-label') || ''}`
    );
    if (label.includes(text)) hits.push(handle);
  }
  if (!hits[index]) return false;
  await hits[index].click();
  await wait();
  return true;
}

await shot('01-home');

// 조건 시트 → 나이 입력 → 적용
if ((await clickText('변경')) || (await clickText('조건 넣기'))) {
  await shot('02-profile');
  if (age) {
    const input =
      (await page.$('input[placeholder="예: 7"]')) ||
      (await page.$('input[placeholder="예: 0"]')) ||
      (await page.$('input[inputmode="numeric"]'));
    if (input) {
      await input.click();
      await input.type(age, { delay: 40 });
      await wait(400);
      await shot('03-profile-filled');
    }
    if (await clickText('이 조건으로 보기')) {
      await wait(1200);
      await shot('04-home-condition');
    }
  } else {
    await clickLabel('닫기');
  }
}

// 첫 정책 상세 → 담기
if (await clickText('자세히 보기')) {
  await shot('05-detail');
  if (await clickExact('담기')) await wait(600);
  await shot('06-detail-saved');
  await clickLabel('닫기');
}

// 체크 탭: 첫 항목 체크
if (await clickTab('체크')) {
  await shot('07-checklist');
  const boxes = await page.$$('div[role="checkbox"]');
  if (boxes[0]) {
    await boxes[0].click();
    await wait(500);
    await shot('08-checklist-checked');
  }
}

// 관심 탭
if (await clickTab('관심')) await shot('09-saved');

// 안내 탭
if (await clickTab('안내')) await shot('10-info');

console.log(JSON.stringify({ app, errors }, null, 2));
await browser.close();
server.close();
