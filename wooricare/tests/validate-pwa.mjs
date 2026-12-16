/**
 * 우리가족케어 — 설치형 앱(PWA) 검증
 * 실행: node tests/validate-pwa.mjs
 * 매니페스트 필수값, 아이콘 파일·크기, 서비스워커 캐시 목록, 버전 일치, 접근성 메타를 확인합니다.
 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = (m) => errors.push(m);
const read = (p) => readFileSync(join(root, p), 'utf8');

function pngSize(p) {
  const b = readFileSync(join(root, p));
  if (b.length < 24 || b.toString('ascii', 1, 4) !== 'PNG') return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

/* manifest */
let manifest = {};
try { manifest = JSON.parse(read('manifest.webmanifest')); } catch (e) { fail('manifest.webmanifest 를 읽을 수 없습니다: ' + e.message); }
for (const k of ['name', 'short_name', 'start_url', 'scope', 'display', 'icons', 'theme_color', 'background_color', 'lang']) {
  if (!manifest[k]) fail('manifest 필수 값 없음: ' + k);
}
if (manifest.short_name && manifest.short_name.length > 12) fail('short_name 이 12자를 넘습니다.');
const purposes = new Set();
for (const icon of manifest.icons || []) {
  const [w, h] = String(icon.sizes).split('x').map(Number);
  if (!existsSync(join(root, icon.src))) { fail('아이콘 파일 없음: ' + icon.src); continue; }
  const s = pngSize(icon.src);
  if (!s || s.w !== w || s.h !== h) fail('아이콘 크기가 선언과 다름: ' + icon.src);
  purposes.add(icon.purpose);
}
if (!purposes.has('any')) fail('purpose=any 아이콘이 없습니다.');
if (!purposes.has('maskable')) fail('purpose=maskable 아이콘이 없습니다.');
const touch = pngSize('assets/apple-touch-icon.png');
if (!touch || touch.w !== 180 || touch.h !== 180) fail('assets/apple-touch-icon.png 는 180x180 PNG 여야 합니다.');

/* service worker */
const sw = read('sw.js');
const pkg = JSON.parse(read('package.json'));
const version = (sw.match(/var VERSION = '([^']+)'/) || [])[1] || '';
if (!version.endsWith('-' + pkg.version)) fail(`sw.js VERSION(${version})이 package.json 버전(${pkg.version})과 다릅니다. 배포 전에 맞추세요.`);
const shellSrc = (sw.match(/var SHELL = (\[[\s\S]*?\]);/) || [])[1];
let shell = [];
try { shell = JSON.parse(shellSrc); } catch (e) { fail('sw.js SHELL 목록을 읽을 수 없습니다.'); }
for (const p of shell) {
  if (p === './') continue;
  if (!existsSync(join(root, p))) fail('sw.js SHELL 에 있는 파일이 없습니다: ' + p);
}

/* index.html */
const html = read('index.html');
if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(html)) fail('viewport 가 확대를 막고 있습니다(접근성).');
for (const needle of ['rel="manifest"', 'rel="apple-touch-icon" href="assets/apple-touch-icon.png"', 'src/pwa.js', 'privacy.html', 'viewport-fit=cover']) {
  if (!html.includes(needle)) fail('index.html 에 없음: ' + needle);
}
for (const m of html.matchAll(/(?:src|href)="([^"#?:]+)"/g)) {
  const p = m[1];
  if (p === 'sw.js' || p.startsWith('http')) continue;
  if (/\.(js|css|svg|png|webmanifest|html)$/.test(p) && !shell.includes(p) && existsSync(join(root, p))) fail('index.html 이 쓰는 파일이 sw.js SHELL 에 없습니다(오프라인 실패): ' + p);
}
for (const p of shell) {
  if (/\.(js|css)$/.test(p) && p !== 'sw.js' && p !== 'src/pwa.js' && !html.includes(p)) fail('SHELL 에는 있으나 index.html 이 쓰지 않는 파일: ' + p);
}
if (!existsSync(join(root, 'privacy.html'))) fail('privacy.html 이 없습니다.');
if (/\[출시 전에 입력\]/.test(read('privacy.html'))) console.warn('⚠ privacy.html 의 운영자 연락처가 아직 비어 있습니다(출시 전 필수).');

if (errors.length) {
  console.error('\n✗ PWA 검증 실패');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log('✓ PWA 검증 통과 · 캐시 대상 ' + shell.length + '개 · ' + version);
