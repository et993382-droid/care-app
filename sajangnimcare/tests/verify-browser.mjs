/**
 * 사장님케어 — 헤드리스 Chrome 검증
 * 실행: node tests/verify-browser.mjs
 *   환경변수 CHROME_PATH(Chrome 실행 파일), SHOT_DIR(스크린샷 저장 위치)를 지정할 수 있습니다.
 *
 * 확인하는 것
 *  1) file:// 로 열어도 스크립트가 모두 실행되고 콘솔 에러·페이지 에러·요청 실패가 0건인지
 *  2) 단계 전환·검색·필터·상세 시트·서류 체크·관심정책 저장·localStorage 유지
 *  3) D-day 계산 결과(오늘 기준)와 세무 캘린더 렌더
 *  4) 스크린샷 2장 저장
 *  5) http:// 로 열었을 때도 같은 결과인지
 */
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME =
  process.env.CHROME_PATH || '/workspace/.cache/puppeteer/chrome/linux-131.0.6778.204/chrome-linux64/chrome';
const SHOT_DIR = process.env.SHOT_DIR || join(ROOT, 'docs/screenshots');
const DOC_SHOT_DIR = join(ROOT, 'docs/screenshots');

mkdirSync(SHOT_DIR, { recursive: true });
mkdirSync(DOC_SHOT_DIR, { recursive: true });

const problems = [];
const notes = [];

function log(...args) {
  console.log(...args);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none']
});

async function openPage(url) {
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console: ' + m.text());
  });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => {
    const u = r.url();
    if (u.startsWith('data:')) return;
    errors.push('requestfailed: ' + u + ' ' + (r.failure() || {}).errorText);
  });
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await page.waitForFunction('window.__SAJANGNIM_APP__ && document.querySelectorAll("#policyGrid .card").length > 0', {
    timeout: 10000
  });
  return { page, errors };
}

// ── 1) file:// 검증 ─────────────────────────────────────────────
const fileUrl = 'file://' + join(ROOT, 'index.html');
let { page, errors } = await openPage(fileUrl);

const fileState = await page.evaluate(() => {
  const app = window.__SAJANGNIM_APP__;
  return {
    stage: app.state.stage,
    cards: document.querySelectorAll('#policyGrid .card').length,
    deadlines: app.deadlines().map((d) => ({ title: d.item.title, days: d.days, status: d.status })),
    taxes: app.taxes().slice(0, 3).map((t) => ({ label: t.item.label, days: t.days })),
    quarterBadge: document.getElementById('quarterBadge').textContent,
    summary: document.getElementById('summaryEstimate').textContent.trim(),
    banner: document.getElementById('goldenBanner').textContent.replace(/\s+/g, ' ').slice(0, 220)
  };
});
log('file:// 초기 화면');
log('  단계', fileState.stage, '· 카드', fileState.cards, '건 · 분기 배지', fileState.quarterBadge);
log('  D-day', JSON.stringify(fileState.deadlines));
log('  세무', JSON.stringify(fileState.taxes));
log('  배너', fileState.banner);
if (fileState.cards < 5) problems.push('file:// 카드 수가 5건 미만입니다: ' + fileState.cards);
if (!fileState.deadlines.length) problems.push('file:// 기한 목록이 비었습니다.');

// 스크린샷 1: 로드맵 (D-day 배너 + 단계 전환 + 정책 카드)
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise((r) => setTimeout(r, 250));
await page.screenshot({ path: join(SHOT_DIR, 'sajangnimcare-roadmap.png'), captureBeyondViewport: false });

// ── 단계 전환 · 필터 ─────────────────────────────────────────────
async function countAfterStage(stage) {
  await page.click(`.stage-btn[data-stage="${stage}"]`);
  await new Promise((r) => setTimeout(r, 180));
  return page.evaluate(() => ({
    cards: document.querySelectorAll('#policyGrid .card').length,
    head: document.getElementById('listHead').textContent,
    banner: document.querySelector('#goldenBanner .transition-title')?.textContent || ''
  }));
}
const preCount = await countAfterStage('pre');
const crisisCount = await countAfterStage('crisis');
const closeCount = await countAfterStage('close');
log('단계 전환', JSON.stringify({ pre: preCount, crisis: crisisCount, close: closeCount }));
if (preCount.cards < 2) problems.push('예비창업 단계 카드가 2건 미만입니다.');
if (closeCount.cards < 3) problems.push('폐업·재기 단계 카드가 3건 미만입니다.');

// 영업중으로 되돌리고 분야 필터·검색
await page.click('.stage-btn[data-stage="run"]');
await new Promise((r) => setTimeout(r, 150));
await page.evaluate(() => document.querySelector('.pill[data-category="cost"]').click());
await new Promise((r) => setTimeout(r, 200));
const costCount = await page.evaluate(() => ({
  cards: document.querySelectorAll('#policyGrid .card').length,
  category: window.__SAJANGNIM_APP__.state.category
}));
await page.evaluate(() => document.querySelector('.pill[data-category="all"]').click());
await page.type('#searchInput', '바우처');
await new Promise((r) => setTimeout(r, 250));
const searchCount = await page.evaluate(() => ({
  cards: document.querySelectorAll('#policyGrid .card').length,
  titles: [...document.querySelectorAll('#policyGrid .card h3')].map((h) => h.textContent)
}));
log('필터', JSON.stringify({ cost: costCount, search: searchCount }));
if (costCount.category !== 'cost') problems.push('분야 필터가 적용되지 않았습니다: ' + costCount.category);
if (costCount.cards >= 11) problems.push('고정비 필터가 결과를 좁히지 못했습니다: ' + costCount.cards + '건');
if (searchCount.cards < 1) problems.push('"바우처" 검색 결과가 없습니다.');

// 검색 지우고 상세 열기(바우처)
await page.click('#resetFiltersBtn');
await new Promise((r) => setTimeout(r, 200));
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('#policyGrid [data-action="detail"]')].find((b) =>
    b.getAttribute('data-id') === 'voucher'
  );
  if (btn) btn.click();
});
await page.waitForFunction('!document.getElementById("detailSheet").hidden', { timeout: 5000 });
const detail = await page.evaluate(() => ({
  title: document.getElementById('detailTitle').textContent,
  docs: document.querySelectorAll('#detailBody .doc-item').length,
  region: document.querySelector('#detailBody .callout.local')?.textContent.trim().slice(0, 80) || '',
  table: document.querySelectorAll('#detailBody .data-table').length
}));
log('상세 시트', JSON.stringify(detail));
if (detail.docs < 3) problems.push('상세 서류 항목이 3개 미만입니다.');
if (!detail.table) problems.push('상세 표가 렌더되지 않았습니다.');
if (!detail.region) problems.push('지역별 안내가 렌더되지 않았습니다.');

// 서류 체크 + 관심정책 저장 + 상태 변경
await page.evaluate(() => {
  const first = document.querySelector('#detailBody [data-doc-key]');
  first.click();
  const saveBtn = document.querySelector('#detailBody [data-action="save"]');
  if (saveBtn) saveBtn.click();
});
await new Promise((r) => setTimeout(r, 250));
await page.click('#detailBody [data-action="status"][data-status="신청완료"]');
await new Promise((r) => setTimeout(r, 200));
await page.type('#detail-memo', '12/31까지 신청');
await page.evaluate(() => document.querySelector('#detail-memo').blur());
await new Promise((r) => setTimeout(r, 200));
const savedState = await page.evaluate(() => {
  const app = window.__SAJANGNIM_APP__;
  const raw = JSON.parse(localStorage.getItem('sajangnimcare.v1') || '{}');
  return {
    saved: Object.keys(app.state.saved),
    status: app.state.saved.voucher && app.state.saved.voucher.status,
    memo: app.state.saved.voucher && app.state.saved.voucher.memo,
    docs: Object.keys(raw.docs || {}).length,
    badge: document.getElementById('savedBadge').textContent
  };
});
log('저장 상태', JSON.stringify(savedState));
if (!savedState.saved.includes('voucher')) problems.push('관심정책 저장이 되지 않았습니다.');
if (savedState.status !== '신청완료') problems.push('진행 상태 변경이 저장되지 않았습니다.');
if (savedState.memo !== '12/31까지 신청') problems.push('메모가 저장되지 않았습니다.');
if (!savedState.docs) problems.push('서류 체크가 저장되지 않았습니다.');

// 스크린샷 2: 상세 시트 — 입력이 끝난 뒤 다시 열어 서류·신청 경로·주의사항이 보이게
await page.keyboard.press('Escape');
await new Promise((r) => setTimeout(r, 200));
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('#policyGrid [data-action="detail"]')].find((b) =>
    b.getAttribute('data-id') === 'voucher'
  );
  if (btn) btn.click();
});
await page.waitForFunction('!document.getElementById("detailSheet").hidden');
await new Promise((r) => setTimeout(r, 250));
await page.waitForFunction(
  '[...document.querySelectorAll("#detailBody h4")].some((h) => h.textContent.indexOf("준비 서류") !== -1)',
  { timeout: 5000 }
);
// 상세 시트는 스크롤 컨테이너 안에 있으므로, 내용 전체가 한 장에 담기도록 높이를 풀고 요소를 캡처합니다.
const shotInfo = await page.evaluate(() => {
  const toast = document.getElementById('toast');
  if (toast) toast.hidden = true;
  const inner = document.querySelector('#detailSheet .sheet-inner');
  inner.style.maxHeight = 'none';
  inner.style.height = 'auto';
  return { height: inner.scrollHeight };
});
await new Promise((r) => setTimeout(r, 250));
const sheetEl = await page.$('#detailSheet .sheet-inner');
await sheetEl.screenshot({ path: join(SHOT_DIR, 'sajangnimcare-detail.png') });
log('상세 캡처', JSON.stringify(shotInfo));
await page.evaluate(() => {
  const inner = document.querySelector('#detailSheet .sheet-inner');
  inner.style.maxHeight = '';
  inner.style.height = '';
});

// Esc 닫기 확인
await page.keyboard.press('Escape');
await new Promise((r) => setTimeout(r, 200));
const closed = await page.evaluate(() => document.getElementById('detailSheet').hidden);
if (!closed) problems.push('Esc로 상세 시트가 닫히지 않았습니다.');

// 탭 이동 + 세무 캘린더
await page.click('.tab[data-tab="checklist"]');
await new Promise((r) => setTimeout(r, 200));
const checklist = await page.evaluate(() => ({
  items: document.querySelectorAll('#monthlyChecklistContainer .check-item').length,
  tax: document.querySelectorAll('#taxCalendarList li').length,
  title: document.getElementById('monthTitle').textContent
}));
log('체크리스트', JSON.stringify(checklist));
if (!checklist.items) problems.push('월별 체크리스트가 비었습니다.');
if (checklist.tax < 6) problems.push('세무 캘린더 항목이 6개 미만입니다.');

// 분기 탭
await page.click('.tab[data-tab="quarterly"]');
await new Promise((r) => setTimeout(r, 200));
const quarterly = await page.evaluate(() => ({
  updates: document.querySelectorAll('#quarterDetailContainer .update-list li').length,
  pushes: document.querySelectorAll('#quarterDetailContainer .push-card').length,
  chips: document.querySelectorAll('#quarterChips .quarter-chip').length
}));
log('분기', JSON.stringify(quarterly));
if (quarterly.updates < 2) problems.push('분기 업데이트가 2건 미만입니다.');
if (quarterly.chips < 4) problems.push('분기 칩이 4개 미만입니다.');

// 프로필 시트 열어 조건 적용
await page.click('.tab[data-tab="roadmap"]');
await page.click('#regionChip');
await page.waitForFunction('!document.getElementById("profileSheet").hidden');
await page.select('#revenueSelect', 'lt1040');
await page.select('#regionSelect', 'busan');
await page.click('#applyProfileBtn');
await new Promise((r) => setTimeout(r, 250));
const applied = await page.evaluate(() => ({
  region: window.__SAJANGNIM_APP__.state.region,
  revenue: window.__SAJANGNIM_APP__.state.revenue,
  cards: document.querySelectorAll('#policyGrid .card').length,
  sub: document.getElementById('brandSub').textContent
}));
log('프로필 적용', JSON.stringify(applied));
if (applied.region !== 'busan') problems.push('지역 변경이 적용되지 않았습니다.');

if (errors.length) problems.push('file:// 콘솔/페이지 에러: ' + errors.join(' | '));
await page.close();

// ── 2) http:// 검증 ────────────────────────────────────────────
const PORT = 8700 + Math.floor(Math.random() * 90);
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
server.on('error', (e) => problems.push('http 서버 실행 실패: ' + e.message));
await new Promise((r) => setTimeout(r, 1200));
try {
  const httpOpen = await openPage('http://127.0.0.1:' + PORT + '/index.html');
  const httpState = await httpOpen.page.evaluate(() => ({
    cards: document.querySelectorAll('#policyGrid .card').length,
    taxes: document.querySelectorAll('#taxCalendarList li').length,
    stage: window.__SAJANGNIM_APP__.state.stage,
    closeStage: window.__SAJANGNIM_APP__.list().length
  }));
  log('http:// 화면', JSON.stringify(httpState));
  if (httpState.cards !== fileState.cards) {
    notes.push(`file://(${fileState.cards}건)와 http://(${httpState.cards}건)의 카드 수가 다릅니다(저장된 프로필 차이일 수 있음).`);
  }
  if (httpOpen.errors.length) problems.push('http:// 콘솔/페이지 에러: ' + httpOpen.errors.join(' | '));
  await httpOpen.page.close();
} finally {
  server.kill('SIGTERM');
}

await browser.close();

// 스크린샷을 저장소 docs에도 복사
const { copyFileSync } = await import('node:fs');
if (SHOT_DIR !== DOC_SHOT_DIR) {
  copyFileSync(join(SHOT_DIR, 'sajangnimcare-roadmap.png'), join(DOC_SHOT_DIR, 'sajangnimcare-roadmap.png'));
  copyFileSync(join(SHOT_DIR, 'sajangnimcare-detail.png'), join(DOC_SHOT_DIR, 'sajangnimcare-detail.png'));
}

log('\n결과');
if (notes.length) {
  log('  참고: ' + notes.join(' / '));
}
if (problems.length) {
  problems.forEach((p) => log('  ✗ ' + p));
  process.exit(1);
}
log('  통과: 콘솔 에러 0건, 단계 전환·상세·저장·세무 캘린더 모두 정상');
