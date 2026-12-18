#!/usr/bin/env node
/**
 * 늘품 13개 앱 — SEO 정적 프리렌더링·메타 생성기
 *
 * 하는 일
 *  1) 각 앱 index.html 의 <head> 에 검색어 중심 title/meta description · canonical ·
 *     Open Graph(og:type/title/description/url/image) · twitter:card 를 넣는다.
 *  2) 각 앱 data/policies.js 의 모든 정책을 <h2>/<h3>/<ul><li>/<p> 시맨틱 HTML 로
 *     {app}/index.html 의 초기 리스트(#policyList) 안에 정적으로 심는다.
 *     → JS를 실행하지 않는 검색로봇(네이버 Yeti 등)도 혜택명·금액·대상·설명을 읽는다.
 *     → 브라우저에서는 app.js 의 renderList() 가 #policyList.innerHTML 을 교체하므로
 *       화면에 두 번 나오지 않고 기존 인터랙티브 UI가 그대로 동작한다.
 *  3) 프리렌더 블록 스타일을 각 앱 styles.css 끝에 넣는다(마커 사이만 교체).
 *  4) 루트 sitemap.xml · robots.txt 를 다시 쓴다.
 *
 * 다시 실행할 때
 *    분기 데이터(data/policies.js, data/meta.js)를 고친 뒤 이 스크립트만 돌리면
 *    정적 HTML·사이트맵이 같은 규칙으로 다시 만들어진다.
 *
 *   node scripts/prerender-seo.mjs            # 생성
 *   node scripts/prerender-seo.mjs --check    # 생성 결과 검증만 (파일 수정 없음)
 *
 * 규칙
 *  - 프리렌더 HTML 은 `SEO-PRERENDER:BEGIN/END` 주석 사이만, head 는 `SEO-META:BEGIN/END`
 *    주석 사이만, CSS 는 `SEO-PRERENDER:BEGIN/END` 주석 사이만 건드린다. 그 밖의 마크업은 손대지 않는다.
 *  - 금액·대상·설명은 모두 data/*.js 에서만 가져온다(스크립트가 문구를 새로 만들지 않는다).
 *    다만 기관명·검수일이 들어간 안내 문장은 APPS 설정과 템플릿으로 만든다.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

/** 배포 기준 주소 (S3 + CloudFront) */
const BASE = 'https://d172syiy7pnzc5.cloudfront.net';
/** 사이트맵 lastmod — 콘텐츠를 다시 검수한 날 */
const LAST_MOD = '2026-12-16';

const CHECK_ONLY = process.argv.includes('--check');

/**
 * 앱별 SEO 문구. title 은 검색어를 앞에, 브랜드를 뒤에 둔다(예: `… 안내 | 늘품보물`).
 * description 은 80~160자 안에서 대표 제도명과 금액을 앞세운다.
 */
const APPS = [
  {
    key: 'bomul',
    name: '늘품보물',
    title: '장애아동 발달지원·발달재활서비스 안내 | 늘품보물',
    description:
      '발달재활서비스 월 18~26만 원, 장애아동수당, 장애인 활동지원, 청소년 방과후활동, 특수교육까지 — 발달장애 아이를 키우는 가정이 받을 수 있는 25가지 지원의 금액·대상·신청 시기를 2026년 4분기 기준으로 정리했습니다.',
    heading: '발달장애 아동·청소년이 받을 수 있는 지원 25가지',
    intro:
      '늘품보물이 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 나이와 장애 등록 여부, 사는 지역에 따라 받을 수 있는 지원과 금액이 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'aga',
    name: '늘품아가',
    title: '임신·출산 지원금·첫만남이용권·부모급여 안내 | 늘품아가',
    description:
      '난임 시술비, 임신·출산 진료비 바우처, 첫만남이용권, 부모급여, 산모·신생아 건강관리(산후도우미), 육아휴직급여까지 — 임신 준비부터 첫 돌까지 18가지 지원의 금액과 신청 시기를 2026년 4분기 기준으로 안내합니다.',
    heading: '임신·출산·영유아 가정이 챙길 지원 18가지',
    intro:
      '늘품아가가 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 소득 기준과 사는 지역에 따라 금액·신청 시기가 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'ai',
    name: '늘품아이',
    title: '아동수당·보육료·한부모·다자녀 지원 안내 | 늘품아이',
    description:
      '영유아보육료·가정양육수당, 아동수당, 아이돌봄서비스, 한부모 아동양육비, 다자녀 감면, 문화누리카드까지 — 아이 키우는 집이 챙길 20가지 지원을 금액·대상·신청처와 함께 2026년 4분기 기준으로 정리했습니다.',
    heading: '육아·아동·교육 지원 20가지',
    intro:
      '늘품아이가 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 가구 형태(한부모·다문화·다자녀)와 소득 기준에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'hyo',
    name: '늘품효',
    title: '노인장기요양·치매·기초연금 지원 안내 | 늘품효',
    description:
      '노인장기요양 등급신청과 재가·시설급여, 치매치료관리비, 치매 검사비, 기초연금, 노인맞춤돌봄, 재난적 의료비까지 — 부모님을 돌보는 가족이 챙길 19가지 지원을 상태별로 2026년 4분기 기준 안내합니다.',
    heading: '부모님 돌봄에 필요한 지원 19가지',
    intro:
      '늘품효가 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 장기요양 등급과 소득·재산 기준에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'geongang',
    name: '늘품건강',
    title: '암·희귀질환 의료비 지원·본인부담 경감 안내 | 늘품건강',
    description:
      '건강보험 산정특례(암 5%·희귀난치 7%), 재난적 의료비, 희귀질환자·성인 암·소아암 의료비, 본인부담상한제, 간병비 지원까지 — 큰 병 앞에서 챙길 18가지 의료비 지원을 2026년 4분기 기준으로 정리했습니다.',
    heading: '큰 병 앞에서 챙길 의료비 지원 18가지',
    intro:
      '늘품건강이 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 질환 등록 여부와 소득 구간에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'saegil',
    name: '늘품 새길',
    title: '자립준비청년 자립수당·은퇴 5060 지원 안내 | 늘품새길',
    description:
      '자립수당 월 50만 원, 자립정착금, 디딤씨앗통장, 청년미래적금, 국민취업지원제도, 중장년내일센터, 주택연금까지 — 자립준비청년과 은퇴전환 5060이 쓸 수 있는 18가지 지원을 시점 순서대로 안내합니다.',
    heading: '자립준비청년·은퇴전환 5060 지원 18가지',
    intro:
      '늘품 새길이 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 보호종료·퇴직 시점과 소득·재산 기준에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'sajangnim',
    name: '늘품 사장님',
    title: '소상공인 정책자금·긴급경영안정자금·폐업지원 안내 | 늘품사장님',
    description:
      '일반·혁신·긴급 경영안정자금, 소상공인 대환대출, 신용보증재단 보증, 노란우산공제, 두루누리, 희망리턴패키지 폐업지원까지 — 매출·고정비·위기·폐업 국면마다 쓸 수 있는 18가지 제도를 안내합니다.',
    heading: '소상공인·자영업자가 쓸 수 있는 지원 18가지',
    intro:
      '늘품 사장님이 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 매출 규모와 업종, 신청 시기에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'urijip',
    name: '늘품 우리집',
    title: '전세사기 피해지원·청년월세·주거급여 안내 | 늘품우리집',
    description:
      '계약 전 3종 확인, 전세보증금 반환보증, 버팀목 전세자금대출, 주거급여, 청년월세 지원, 전세사기피해자 결정신청까지 — 2026년 주거 제도 18가지를 계약 전·거주 중·피해 발생 순서대로 안내합니다.',
    heading: '전세·월세·주거비 지원 18가지',
    intro:
      '늘품 우리집이 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 보증금·소득·연령 기준과 사는 지역에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'nara',
    name: '늘품 나라',
    title: '장병내일준비적금·제대군인 전직지원·보훈급여 안내 | 늘품나라',
    description:
      '장병내일준비적금 정부 매칭 100%, 병 봉급, 복무 중 고정비 면제, 제대군인 전직지원금, 국민내일배움카드, 국가유공자 보훈급여금과 의료 감면까지 — 입영부터 전역·보훈까지 18가지를 모았습니다.',
    heading: '입영·복무·전역·보훈 지원 18가지',
    intro:
      '늘품 나라가 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 복무 형태와 기간, 보훈 등록 여부에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'ilteo',
    name: '늘품 일터',
    title: '실업급여·산재·임금체불 대지급금 안내 | 늘품일터',
    description:
      '실업급여(구직급여) 1일 66,048~68,100원, 국민취업지원제도, 산재 요양·휴업·장해급여, 임금체불 대지급금, 근로자 생활안정자금, 긴급복지까지 — 실직·산재·체불 상황에서 쓸 수 있는 18가지 지원을 안내합니다.',
    heading: '근로자·실직·산재 상황에서 쓸 수 있는 지원 18가지',
    intro:
      '늘품 일터가 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 가입 기간과 이직 사유, 소득 기준에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'baeum',
    name: '늘품배움',
    title: '국민내일배움카드·국가장학금·평생교육이용권 안내 | 늘품배움',
    description:
      '국민내일배움카드 5년 300~500만 원, K-디지털 트레이닝, 평생교육이용권, 국가장학금 Ⅰ·Ⅱ유형, 학자금대출, 국가기술자격 응시료 지원까지 — 배우고 싶을 때 받을 수 있는 20가지 지원을 정리했습니다.',
    heading: '배움과 훈련에 쓸 수 있는 지원 20가지',
    intro:
      '늘품배움이 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 나이와 소득·재학 상태에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'cheongchun',
    name: '늘품청춘',
    title: '청년 지원금 총정리 — 청년미래적금·청년월세·국민취업지원 | 늘품청춘',
    description:
      '청년미래적금, 청년내일저축계좌, 청년월세, 청년 주택드림 청약통장, 버팀목 전세자금대출, 국민취업지원제도, K-패스, 청년마음건강지원까지 — 만 19~34세 청년이 쓸 수 있는 20가지 지원을 조건별로 안내합니다.',
    heading: '만 19~34세 청년이 쓸 수 있는 지원 20가지',
    intro:
      '늘품청춘이 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 나이와 소득·자산·주거 형태에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  },
  {
    key: 'donghaeng',
    name: '늘품동행',
    title: '장애인연금·활동지원·요금 감면 안내 | 늘품동행',
    description:
      '장애인연금 월 최대 43만 9,700원, 장애수당, 장애인 활동지원서비스, 최중증 발달장애인 통합돌봄, 차량·통신·전기·교통 요금 감면까지 — 성인 장애인과 보호자를 위한 24가지 지원을 2026년 4분기 기준 안내합니다.',
    heading: '성인 장애인과 보호자가 챙길 지원 24가지',
    intro:
      '늘품동행이 2026년 4분기(2026-12-15 검수) 기준으로 정리한 목록입니다. 장애 정도와 소득·재산 기준, 사는 지역에 따라 달라지니 신청 전에 공식 안내를 확인하세요.'
  }
];

/* ── 데이터 → 문구 매핑 ──────────────────────────────────────────── */

/** 지원 형태 (app.js 의 KIND_LABEL 과 같은 값) */
const KIND_LABEL = {
  cash: '현금 지원',
  loan: '대출',
  voucher: '바우처',
  discount: '요금 감면',
  inkind: '현물·서비스'
};
/** 모집 상태 (app.js 의 RECRUIT_LABEL 과 같은 값) */
const RECRUIT_LABEL = {
  always: '상시 모집',
  open: '모집 중',
  upcoming: '모집 예정',
  closed: '모집 종료',
  check: '확인 필요'
};

const esc = (v) =>
  String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** 여러 줄·과도한 공백을 한 줄로 */
const tidy = (v) => String(v).replace(/\s+/g, ' ').trim();

/** 긴 설명에서 첫 문장만 (프리렌더 HTML 이 지나치게 길어지지 않게) */
function firstSentence(text, limit = 200) {
  const t = tidy(text);
  const m = t.match(/^(.*?[.!?])\s/);
  const s = m ? m[1] : t;
  return s.length > limit ? s.slice(0, limit - 1).trimEnd() + '…' : s;
}

function asText(v) {
  if (v == null) return '';
  if (typeof v === 'string') return tidy(v);
  if (typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map(asText).filter(Boolean).join(' · ');
  if (typeof v === 'object') return tidy(v.label || v.text || v.note || '');
  return '';
}

/** 지원 금액·내용 한 줄 */
function amountLine(p) {
  if (Array.isArray(p.highlights) && p.highlights.length) return p.highlights.map(tidy).join(' · ');
  if (typeof p.amount === 'string' && p.amount.trim()) return tidy(p.amount);
  if (p.support && typeof p.support === 'object' && p.support.text) return tidy(p.support.text);
  if (typeof p.benefit === 'string' && p.benefit.trim()) return firstSentence(p.benefit);
  return '';
}

/** 대상 한 줄 */
function targetLine(p) {
  for (const key of ['targetLine', 'stageLabel', 'eligibility', 'target', 'regionScope']) {
    const t = asText(p[key]);
    if (t) return t;
  }
  return '';
}

/* ── HTML 조각 만들기 ────────────────────────────────────────────── */

function headBlock(app) {
  const url = `${BASE}/${app.key}/`;
  const img = `${BASE}/og-image.jpg`;
  const t = esc(app.title);
  const d = esc(app.description);
  return [
    `<!-- SEO-META:BEGIN · scripts/prerender-seo.mjs 가 생성합니다. 직접 고치지 말고 스크립트를 고쳐 다시 생성하세요. -->`,
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="index,follow" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="늘품" />`,
    `<meta property="og:locale" content="ko_KR" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<!-- SEO-META:END -->`
  ];
}

/** 정책 1건 → <li> 블록 */
function policyItem(p, i) {
  const parts = [`${i}<li class="seo-prerender__item">`];
  parts.push(`${i}  <h3 class="seo-prerender__name">${esc(tidy(p.name))}</h3>`);

  const tags = [];
  const norm = (v) => String(v).replace(/\s+/g, '');
  const seen = new Set();
  const pushTag = (v) => {
    const t = tidy(v);
    if (!t || seen.has(norm(t))) return;
    seen.add(norm(t));
    tags.push(t);
  };
  pushTag(KIND_LABEL[p.supportType] || '');
  if (Array.isArray(p.categories)) p.categories.forEach(pushTag);
  pushTag(RECRUIT_LABEL[p.status] || '');
  if (tags.length) parts.push(`${i}  <p class="seo-prerender__tags">${esc(tags.join(' | '))}</p>`);

  const amount = amountLine(p);
  if (amount) parts.push(`${i}  <p class="seo-prerender__amount">지원 내용: ${esc(amount)}</p>`);

  const target = targetLine(p);
  if (target) parts.push(`${i}  <p class="seo-prerender__target">대상: ${esc(target)}</p>`);

  if (p.summary) parts.push(`${i}  <p class="seo-prerender__desc">${esc(tidy(p.summary))}</p>`);

  const when = [asText(p.timing), asText(p.channel)].filter(Boolean).join(' · ');
  if (when) parts.push(`${i}  <p class="seo-prerender__how">신청: ${esc(when)}</p>`);

  if (typeof p.officialUrl === 'string' && /^https?:\/\//.test(p.officialUrl)) {
    const label = asText(p.urlLabel) || '공식 안내';
    parts.push(
      `${i}  <p class="seo-prerender__link"><a href="${esc(p.officialUrl)}" rel="noopener">${esc(label)}</a></p>`
    );
  }

  parts.push(`${i}</li>`);
  return parts;
}

/** 앱 1개 → #policyList 안쪽 HTML (줄 배열, indent 는 ul 태그 들여쓰기) */
function prerenderBlock(app, policies, indent) {
  const i2 = indent + '  ';
  const i4 = i2 + '  ';
  const i6 = i4 + '  ';
  const i8 = i6 + '  ';
  const out = [];
  out.push(`${i2}<!-- SEO-PRERENDER:BEGIN · 검색로봇용 정적 목록. app.js renderList() 가 이 블록을 교체합니다. -->`);
  out.push(`${i2}<li class="seo-prerender">`);
  out.push(`${i4}<h2 class="seo-prerender__title">${esc(app.heading)}</h2>`);
  out.push(`${i4}<p class="seo-prerender__intro">${esc(app.intro)}</p>`);
  out.push(`${i4}<ul class="seo-prerender__list">`);
  for (const p of policies) out.push(...policyItem(p, i6));
  out.push(`${i4}</ul>`);
  out.push(`${i2}</li>`);
  out.push(`${i2}<!-- SEO-PRERENDER:END -->`);
  return out;
}

/** 각 앱 styles.css 끝에 넣는 스타일 */
const CSS_BLOCK = `/* ── SEO 정적 프리렌더 (scripts/prerender-seo.mjs 생성) ─────────────
   JS 실행 전·검색로봇이 읽는 정적 목록. 브라우저에서는 app.js 가 이 블록을
   통째로 교체하므로 실제 화면에는 나타나지 않습니다. */
.seo-prerender {
  padding: 4px 20px 20px;
}

.seo-prerender__title {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ink, #191f28);
}

.seo-prerender__intro {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--muted, #8b95a1);
}

.seo-prerender__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.seo-prerender__item {
  padding: 12px 0;
  border-top: 1px solid var(--line, #f0f2f5);
}

.seo-prerender__name {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ink, #191f28);
}

.seo-prerender__item p {
  margin: 0 0 3px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--muted, #8b95a1);
}

.seo-prerender__desc {
  color: var(--ink-2, #4e5968) !important;
}

.seo-prerender__link a {
  color: #1e6fd9;
  text-underline-offset: 2px;
}
/* ── SEO 정적 프리렌더 끝 ─────────────────────────────────────────── */`;

/* ── 파일 쓰기 ───────────────────────────────────────────────────── */

const markers = {
  metaBegin: '<!-- SEO-META:BEGIN',
  metaEnd: '<!-- SEO-META:END -->',
  preBegin: '<!-- SEO-PRERENDER:BEGIN',
  preEnd: '<!-- SEO-PRERENDER:END -->',
  cssBegin: '/* ── SEO 정적 프리렌더 (scripts/prerender-seo.mjs 생성)',
  cssEnd: '/* ── SEO 정적 프리렌더 끝 ─'
};

function stripBlock(text, beginNeedle, endNeedle, includeLine = true, toLineEnd = false) {
  const b = text.indexOf(beginNeedle);
  if (b < 0) return text;
  const e = text.indexOf(endNeedle, b);
  if (e < 0) return text;
  let start = b;
  let end = e + endNeedle.length;
  if (includeLine) {
    // 줄 앞 공백까지 지운다
    const lineStart = text.lastIndexOf('\n', b) + 1;
    if (text.slice(lineStart, b).trim() === '') start = lineStart;
    if (toLineEnd) {
      // 끝 마커가 줄 중간까지만 일치하는 경우(CSS 주석 줄) 그 줄의 나머지(──…*/)까지 지운다.
      const nl = text.indexOf('\n', end);
      end = nl < 0 ? text.length : nl + 1;
    } else {
      while (text[end] === ' ' || text[end] === '\t') end += 1;
      if (text[end] === '\n') end += 1;
    }
  }
  return text.slice(0, start) + text.slice(end);
}

/** head: 기존 SEO-META 블록·title·description 을 지우고 새 블록을 theme-color 뒤에 넣는다 */
function applyHead(html, app) {
  let out = stripBlock(html, markers.metaBegin, markers.metaEnd);
  out = out.replace(/[ \t]*<title>[\s\S]*?<\/title>\s*\n/, '');
  out = out.replace(/[ \t]*<meta\s+name="description"[\s\S]*?\/>\s*\n/, '');
  const block = headBlock(app)
    .map((line) => '    ' + line)
    .join('\n') + '\n';
  const anchor = /([ \t]*<meta name="theme-color"[^\n]*\/>\n)/;
  if (!anchor.test(out)) throw new Error(`${app.key}: theme-color meta 를 찾지 못했습니다`);
  out = out.replace(anchor, `$1${block}`);
  return out;
}

/** #policyList 안쪽을 프리렌더 블록으로 교체 */
function applyPrerender(html, app, policies) {
  const startTag = '<ul class="list" id="policyList">';
  const si = html.indexOf(startTag);
  if (si < 0) throw new Error(`${app.key}: #policyList 를 찾지 못했습니다`);
  const innerStart = si + startTag.length;
  const lineStart = html.lastIndexOf('\n', si) + 1;
  const indent = html.slice(lineStart, si).replace(/[^ ]/g, '');

  // 기존 블록(마커 포함)이 있으면 그 끝까지, 없으면 첫 </ul> 까지 지운다
  let removeTo;
  const preEnd = html.indexOf(markers.preEnd, innerStart);
  if (preEnd >= 0) {
    removeTo = html.indexOf('</ul>', preEnd);
  } else {
    removeTo = html.indexOf('</ul>', innerStart);
  }
  if (removeTo < 0) throw new Error(`${app.key}: #policyList 닫는 태그를 찾지 못했습니다`);

  const block = prerenderBlock(app, policies, indent).join('\n');
  return html.slice(0, innerStart) + '\n' + block + '\n' + indent + html.slice(removeTo);
}

function applyCss(css) {
  let out = stripBlock(css, markers.cssBegin, markers.cssEnd, true, true);
  // 이전 버전 생성기가 남긴 잔여 줄(──────… */ 만 있는 줄)을 한 번 정리한다. 짝 없는 */ 는 다음 규칙을 망가뜨릴 수 있다.
  out = out.replace(/^─{5,}[ ─]*\*\/[ \t]*\n/gm, '');
  out = out.replace(/\s*$/, '\n');
  return out + '\n' + CSS_BLOCK + '\n';
}

function buildSitemap() {
  const rows = [
    `  <url>\n    <loc>${BASE}/</loc>\n    <lastmod>${LAST_MOD}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    ...APPS.map(
      (a) =>
        `  <url>\n    <loc>${BASE}/${a.key}/</loc>\n    <lastmod>${LAST_MOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
    )
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}

const ROBOTS = ['User-agent: *', 'Allow: /', `Sitemap: ${BASE}/sitemap.xml`, ''].join('\n');

/* ── 검증 ────────────────────────────────────────────────────────── */

function checkApp(app, policies, html) {
  const problems = [];
  const need = (cond, msg) => {
    if (!cond) problems.push(msg);
  };

  need(html.includes(`<link rel="canonical" href="${BASE}/${app.key}/" />`), 'canonical 누락');
  for (const prop of ['og:type', 'og:title', 'og:description', 'og:url', 'og:image']) {
    need(new RegExp(`<meta property="${prop}" content="[^"]+"`).test(html), `${prop} 누락`);
  }
  need(/<meta name="twitter:card" content="summary_large_image"/.test(html), 'twitter:card 누락');
  need(html.includes(`<title>${esc(app.title)}</title>`), 'title 불일치');
  need(html.indexOf('<title>') === html.lastIndexOf('<title>'), 'title 중복');
  need(html.indexOf('name="description"') === html.lastIndexOf('name="description"'), 'description 중복');
  need(html.includes('SEO-PRERENDER:BEGIN'), '프리렌더 블록 없음');

  // 프리렌더 영역(마커 사이)만 잘라서 확인
  const b = html.indexOf('<!-- SEO-PRERENDER:BEGIN');
  const e = html.indexOf('<!-- SEO-PRERENDER:END -->');
  const block = b >= 0 && e > b ? html.slice(b, e) : '';

  const missingNames = [];
  const missingAmounts = [];
  for (const p of policies) {
    if (!block.includes(esc(tidy(p.name)))) missingNames.push(p.name);
    const amount = amountLine(p);
    if (amount) {
      // 금액 키워드: 숫자가 든 조각(예: "월 18~26만 원")이 그대로 들어 있어야 한다
      const token = amount.split(/[·,]/)[0].trim();
      if (token && !block.includes(esc(token))) missingAmounts.push(`${p.name} (${token})`);
    }
  }
  if (missingNames.length) problems.push(`정책명 누락 ${missingNames.length}건: ${missingNames.slice(0, 3).join(', ')}`);
  if (missingAmounts.length)
    problems.push(`금액 키워드 누락 ${missingAmounts.length}건: ${missingAmounts.slice(0, 3).join(', ')}`);
  const itemCount = (block.match(/class="seo-prerender__item"/g) || []).length;
  if (itemCount !== policies.length) problems.push(`프리렌더 항목 수 ${itemCount} ≠ 정책 수 ${policies.length}`);

  return { problems, itemCount };
}

/* ── 실행 ────────────────────────────────────────────────────────── */

let totalPolicies = 0;
const report = [];

for (const app of APPS) {
  const htmlPath = join(ROOT, app.key, 'index.html');
  const cssPath = join(ROOT, app.key, 'styles.css');
  if (!existsSync(htmlPath)) throw new Error(`${app.key}/index.html 이 없습니다`);

  const policies = require(join(ROOT, app.key, 'data', 'policies.js')).POLICIES;
  if (!Array.isArray(policies) || !policies.length) throw new Error(`${app.key}: POLICIES 를 읽지 못했습니다`);
  totalPolicies += policies.length;

  // 윈도우(core.autocrlf=true)의 작업 폴더는 CRLF 라서, 아래 마커·앵커 정규식(\n 기준)이 맞도록 LF 로 맞춰 읽는다.
  const before = readFileSync(htmlPath, 'utf8').replace(/\r\n/g, '\n');
  const after = applyPrerender(applyHead(before, app), app, policies);
  const css = applyCss(readFileSync(cssPath, 'utf8').replace(/\r\n/g, '\n'));

  const { problems, itemCount } = checkApp(app, policies, after);
  if (!CHECK_ONLY) {
    writeFileSync(htmlPath, after);
    writeFileSync(cssPath, css);
  }
  report.push({ app, policies: policies.length, itemCount, problems, bytes: Buffer.byteLength(after) });
}

// 루트 포털: canonical·robots 만 보강 (기존 OG 태그·og-image.jpg 는 그대로 둔다)
{
  const rootPath = join(ROOT, 'index.html');
  let html = readFileSync(rootPath, 'utf8').replace(/\r\n/g, '\n');
  if (!html.includes(`<link rel="canonical" href="${BASE}/" />`)) {
    html = html.replace(
      /([ \t]*<meta name="theme-color"[^\n]*\/>\n)/,
      `$1    <link rel="canonical" href="${BASE}/" />\n    <meta name="robots" content="index,follow" />\n`
    );
    if (!CHECK_ONLY) writeFileSync(rootPath, html);
  }
  const ok =
    html.includes(`<link rel="canonical" href="${BASE}/" />`) &&
    html.includes('og:image') &&
    APPS.every((a) => html.includes(`href="./${a.key}/index.html"`));
  report.push({ app: { key: '(root)' }, policies: null, itemCount: null, problems: ok ? [] : ['루트 canonical/링크 점검 필요'] });
}

// sitemap.xml · robots.txt
{
  const sitemapPath = join(ROOT, 'sitemap.xml');
  const robotsPath = join(ROOT, 'robots.txt');
  if (!CHECK_ONLY) {
    writeFileSync(sitemapPath, buildSitemap());
    writeFileSync(robotsPath, ROBOTS);
  }
  const sm = CHECK_ONLY && existsSync(sitemapPath) ? readFileSync(sitemapPath, 'utf8') : buildSitemap();
  const urls = (sm.match(/<loc>/g) || []).length;
  const problems = [];
  if (urls !== APPS.length + 1) problems.push(`사이트맵 URL ${urls}개 (기대 ${APPS.length + 1}개)`);
  for (const a of APPS) if (!sm.includes(`${BASE}/${a.key}/`)) problems.push(`사이트맵에 ${a.key} 없음`);
  if (!sm.includes(`<lastmod>${LAST_MOD}</lastmod>`)) problems.push('사이트맵 lastmod 누락');
  report.push({ app: { key: '(sitemap)' }, policies: null, itemCount: urls, problems });
}

/* ── 결과 출력 ───────────────────────────────────────────────────── */

let failed = 0;
for (const row of report) {
  const key = row.app.key.padEnd(10);
  const counts = row.policies != null ? `${String(row.policies).padStart(2)}개 정책 / ${row.itemCount}개 항목` : '';
  const ok = row.problems.length === 0;
  if (!ok) failed += 1;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${key} ${counts}${row.bytes ? ` · ${(row.bytes / 1024).toFixed(1)}KB` : ''}`);
  for (const p of row.problems) console.log(`       - ${p}`);
}
console.log(`\n${CHECK_ONLY ? '검증' : '생성'} 완료 — 앱 ${APPS.length}개 · 정책 ${totalPolicies}개 · 실패 ${failed}개`);
if (failed) process.exitCode = 1;
