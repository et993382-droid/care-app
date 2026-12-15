/**
 * 주거안심케어 — 앱 로직
 * 의존성 없음. 데이터는 data/*.js가 window.JUGEOCARE에 담아 둔 전역 객체에서 읽습니다.
 * 내 주거 상태(계약 준비 / 거주·예방 / 피해·경매 / 1인가구 월세)와 날짜에서
 * 골든타임(남은 날)을 계산해 보여 줍니다.
 */
(function () {
  'use strict';

  var NS = window.JUGEOCARE || {};
  var META = NS.META;
  var POLICIES = NS.POLICIES || [];
  var CHECKLISTS = NS.CHECKLISTS || {};
  var QUARTERS = NS.QUARTERS || [];

  var $ = function (id) {
    return document.getElementById(id);
  };
  var qsa = function (sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel));
  };

  var ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ESC_MAP[ch];
    });
  }

  if (!META) {
    var mainEl = $('main');
    if (mainEl) {
      mainEl.innerHTML =
        '<div class="empty"><p>데이터를 불러오지 못했습니다.</p><span>index.html과 같은 폴더의 data/ 파일이 있는지 확인해 주세요.</span></div>';
    }
    return;
  }

  // ── 기준 시점 ────────────────────────────────────────────────
  var TODAY = new Date();
  var THIS_YEAR = TODAY.getFullYear();
  var CURRENT_MONTH = TODAY.getMonth() + 1;
  var CURRENT_QUARTER_KEY = 'Q' + Math.ceil(CURRENT_MONTH / 3);
  var CURRENT_QUARTER_ENTRY =
    QUARTERS.filter(function (q) {
      return q.status === 'current';
    })[0] ||
    QUARTERS[QUARTERS.length - 1];

  var STORAGE_KEY = 'jugeocare.v1';
  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];
  var STATUS_LABEL = {};
  META.statuses.forEach(function (s) {
    STATUS_LABEL[s.id] = s.label;
  });

  // ── 상태 ────────────────────────────────────────────────────
  var state = {
    tab: 'roadmap',
    status: '',
    stage: 'all',
    deposit: '1to2',
    youth: 'general',
    birthYear: '',
    income: 'all',
    region: 'seoul',
    search: '',
    moveIn: '',
    contractEndYear: '',
    contractEndMonth: '',
    auctionEnd: '',
    month: CURRENT_MONTH,
    quarter: CURRENT_QUARTER_ENTRY ? CURRENT_QUARTER_ENTRY.quarter : META.currentQuarter,
    saved: {},
    checks: {},
    docs: {},
    reports: []
  };

  function loadState() {
    var raw;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return;
    }
    if (!raw) return;
    try {
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;
      [
        'status',
        'stage',
        'deposit',
        'youth',
        'birthYear',
        'income',
        'region',
        'search',
        'moveIn',
        'contractEndYear',
        'contractEndMonth',
        'auctionEnd'
      ].forEach(function (key) {
        if (typeof saved[key] === 'string') state[key] = saved[key];
      });
      if (STATUS_LABEL[state.status] == null) state.status = '';
      if (state.stage !== 'all' && STATUS_LABEL[state.stage] == null) state.stage = 'all';
      if (typeof saved.month === 'number' && saved.month >= 1 && saved.month <= 12) state.month = saved.month;
      if (typeof saved.quarter === 'string') state.quarter = saved.quarter;
      if (saved.saved && typeof saved.saved === 'object') state.saved = saved.saved;
      if (saved.checks && typeof saved.checks === 'object') state.checks = saved.checks;
      if (saved.docs && typeof saved.docs === 'object') state.docs = saved.docs;
      if (Array.isArray(saved.reports)) state.reports = saved.reports;
    } catch (err) {
      /* 손상된 저장값은 무시 */
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          status: state.status,
          stage: state.stage,
          deposit: state.deposit,
          youth: state.youth,
          birthYear: state.birthYear,
          income: state.income,
          region: state.region,
          search: state.search,
          moveIn: state.moveIn,
          contractEndYear: state.contractEndYear,
          contractEndMonth: state.contractEndMonth,
          auctionEnd: state.auctionEnd,
          month: state.month,
          quarter: state.quarter,
          saved: state.saved,
          checks: state.checks,
          docs: state.docs,
          reports: state.reports
        })
      );
    } catch (err) {
      /* 저장 불가(사생활 보호 모드 등)여도 화면은 동작 */
    }
  }

  // ── 공통 유틸 ───────────────────────────────────────────────
  var toastTimer = null;
  function toast(message) {
    var el = $('toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.hidden = true;
    }, 2600);
  }

  function findPolicy(id) {
    for (var i = 0; i < POLICIES.length; i += 1) {
      if (POLICIES[i].id === id) return POLICIES[i];
    }
    return null;
  }

  function formatDate(iso) {
    if (!iso) return '-';
    var parts = String(iso).split('-');
    if (parts.length < 3) return String(iso);
    return parts[0] + '.' + parts[1] + '.' + parts[2];
  }

  /** 500000 → '50만 원', 20000000 → '2,000만 원' */
  function won(n) {
    var num = Number(n) || 0;
    if (num >= 100000000) {
      var eok = Math.floor(num / 100000000);
      var man = Math.round((num % 100000000) / 10000);
      if (man === 0) return eok + '억 원';
      return eok + '억 ' + man.toLocaleString('ko-KR') + '만 원';
    }
    if (num >= 10000) {
      var man = Math.floor(num / 10000);
      var rest = num % 10000;
      return man.toLocaleString('ko-KR') + '만' + (rest ? ' ' + rest.toLocaleString('ko-KR') + '원' : ' 원');
    }
    return num.toLocaleString('ko-KR') + '원';
  }

  function regionEntry(id) {
    for (var i = 0; i < META.regions.length; i += 1) {
      if (META.regions[i].id === id) return META.regions[i];
    }
    return META.regions[0];
  }

  function regionLabel() {
    return regionEntry(state.region).label;
  }

  function depositEntry(id) {
    for (var i = 0; i < META.depositBands.length; i += 1) {
      if (META.depositBands[i].id === id) return META.depositBands[i];
    }
    return META.depositBands[0];
  }

  function depositValue() {
    return depositEntry(state.deposit).value;
  }

  function youthLabel(id) {
    for (var i = 0; i < META.youthTypes.length; i += 1) {
      if (META.youthTypes[i].id === id) return META.youthTypes[i].label.split(' ')[0];
    }
    return '일반';
  }

  function incomeLabel(id) {
    if (!id || id === 'all') return '소득 미입력';
    for (var i = 0; i < META.incomeLevels.length; i += 1) {
      if (META.incomeLevels[i].id === id) return META.incomeLevels[i].label;
    }
    return id;
  }

  function statusLabel(id) {
    return STATUS_LABEL[id] || '상태 미설정';
  }

  function hasProfile() {
    return !!state.status;
  }

  function calcAge() {
    if (!state.birthYear) return null;
    var y = Number(state.birthYear);
    if (!y) return null;
    var age = THIS_YEAR - y;
    return age < 0 ? null : age;
  }

  function timingClass(type) {
    if (type === 'deadline') return 'timing-deadline';
    if (type === 'urgent') return 'timing-urgent';
    if (type === 'transition') return 'timing-transition';
    return 'timing-always';
  }

  // ── 날짜 계산 ───────────────────────────────────────────────
  function parseDate(str) {
    if (!str) return null;
    var parts = String(str).split('-');
    if (parts.length < 3) return null;
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    var day = Number(parts[2]);
    if (!(y >= 1900 && y <= 2100) || !(m >= 1 && m <= 12) || !(day >= 1 && day <= 31)) return null;
    var d = new Date(y, m - 1, day);
    return isNaN(d.getTime()) ? null : d;
  }

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function addMonths(date, months) {
    var y = date.getFullYear();
    var m = date.getMonth() + months;
    var lastDay = new Date(y, m + 1, 0).getDate();
    return new Date(y, m, Math.min(date.getDate(), lastDay));
  }

  /** 계약 만료 연월 기준, offset개월 뒤(음수면 앞) 그 달의 마지막 날 */
  function endOfMonthOffset(year, month, offset) {
    var idx = Number(year) * 12 + (Number(month) - 1) + Number(offset || 0);
    var y = Math.floor(idx / 12);
    var m = idx % 12;
    if (m < 0) {
      m += 12;
      y -= 1;
    }
    return new Date(y, m + 1, 0);
  }

  /** 로컬 날짜를 YYYY-MM-DD로 (toISOString은 UTC로 바뀌어 하루 밀릴 수 있음) */
  function ymd(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function daysUntil(target) {
    return Math.round((startOfDay(target) - startOfDay(TODAY)) / 86400000);
  }

  function ddayText(days) {
    if (days === 0) return 'D-DAY';
    if (days < 0) return 'D+' + Math.abs(days) + ' 지남';
    if (days > 60) {
      var months = Math.round(days / 30);
      return 'D-' + days + ' (약 ' + months + '개월)';
    }
    return 'D-' + days;
  }

  /** 계약 만료까지 남은 개월(대략) */
  function monthsToContractEnd() {
    if (!state.contractEndYear || !state.contractEndMonth) return null;
    var end = endOfMonthOffset(state.contractEndYear, state.contractEndMonth, 0);
    return Math.round(daysUntil(end) / 30);
  }

  // ── 필터 ────────────────────────────────────────────────────
  function haystack(p) {
    var parts = [
      p.name,
      p.summary,
      p.benefit,
      p.eligibility,
      p.timing,
      p.channel,
      (p.categories || []).join(' '),
      (p.highlights || []).join(' ')
    ];
    (p.docs || []).forEach(function (d) {
      parts.push(d.label, d.note || '');
    });
    (p.rules || []).forEach(function (r) {
      parts.push(r);
    });
    (p.overlap || []).forEach(function (t) {
      parts.push(t);
    });
    return parts.join(' ').toLowerCase();
  }

  function stageMatch(p) {
    return state.stage === 'all' || (p.stages || []).indexOf(state.stage) !== -1;
  }

  function regionMatch(p) {
    return !p.regionOnly || p.regionOnly === state.region;
  }

  function getFilteredPolicies() {
    var q = state.search.trim().toLowerCase();
    var list = POLICIES.filter(function (p) {
      if (!stageMatch(p)) return false;
      if (!regionMatch(p)) return false;
      if (q && haystack(p).indexOf(q) === -1) return false;
      return true;
    });
    // 상태를 설정하면 내 단계에 걸리는 정책을 먼저, 아니면 데이터 순서(계약→거주→피해)를 지킵니다.
    if (!hasProfile()) return list;
    return list
      .map(function (p, i) {
        var mine = (p.stages || []).indexOf(state.status) !== -1 ? 0 : 1;
        return { p: p, mine: mine, i: i };
      })
      .sort(function (a, b) {
        if (a.mine !== b.mine) return a.mine - b.mine;
        return a.i - b.i;
      })
      .map(function (x) {
        return x.p;
      });
  }

  // ── 최우선변제·예상 지원 ────────────────────────────────────
  function smallTenantInfo() {
    var zone = regionEntry(state.region).zone;
    var row = META.smallTenant[zone] || META.smallTenant.other;
    var deposit = depositValue();
    return {
      zone: zone,
      row: row,
      eligible: deposit <= row.depositMax,
      deposit: deposit
    };
  }

  function housingRentForRegion() {
    var zone = regionEntry(state.region).zone;
    var table = META.housingBenefit2026.rent[zone] || META.housingBenefit2026.rent.other;
    return table[1];
  }

  /** 요약 바에 올릴 '제도별 최대' 금액 (합산이 아님) */
  function expectedSupport() {
    var out = [];
    if (!hasProfile()) return out;
    var deposit = depositValue();

    var st = smallTenantInfo();
    out.push({
      label: st.eligible ? '최우선변제 최대 ' + won(st.row.priority) : '최우선변제 기준 초과',
      tone: st.eligible ? 'brand' : 'muted'
    });

    if (state.region === 'seoul') {
      if (deposit <= 300000000) {
        out.push({
          label: '보증료 지원 ' + (state.youth === 'general' ? '90%' : '전액') + ' · 최대 40만 원',
          tone: 'brand'
        });
      } else {
        out.push({ label: '보증료 지원 보증금 3억 초과', tone: 'muted' });
      }
    }

    if (deposit <= 700000000) {
      out.push({ label: '반환보증 가입 가능선(수도권 7억)', tone: 'muted' });
    }

    if (state.income === 'basic' || state.income === 'median48') {
      out.push({ label: '주거급여 월 최대 ' + won(housingRentForRegion()) + '(1인)', tone: 'brand' });
    }

    if (state.youth === 'youth' && deposit <= 50000000 && (state.status === 'single' || state.status === 'living')) {
      out.push({ label: '청년월세 월 20만 원 × 24개월', tone: 'brand' });
    }

    if (state.status === 'victim') {
      out.push({ label: '긴급주거 시세 30% · 최장 2년', tone: 'brand' });
    }

    if (state.status === 'prep' && deposit <= 400000000) {
      out.push({ label: '버팀목 대출 최대 2.5억(신혼)', tone: 'muted' });
    }

    return out;
  }

  // ── 골든타임 계산 ───────────────────────────────────────────
  function goldenTarget(g) {
    if (g.anchor === 'moveIn') {
      var d = parseDate(state.moveIn);
      if (!d) return null;
      if (g.offsetMonths) d = addMonths(d, g.offsetMonths);
      if (g.offsetDays) d = new Date(d.getTime() + g.offsetDays * 86400000);
      return d;
    }
    if (g.anchor === 'contractEnd') {
      if (!state.contractEndYear || !state.contractEndMonth) return null;
      return endOfMonthOffset(state.contractEndYear, state.contractEndMonth, g.offsetMonths || 0);
    }
    if (g.anchor === 'auctionEnd') {
      return parseDate(state.auctionEnd);
    }
    if (g.anchor === 'fixed') {
      return parseDate(g.fixedDate);
    }
    return null;
  }

  function goldenBasis(g, target) {
    if (g.anchor === 'moveIn') return '전입·잔금일 ' + formatDate(state.moveIn) + ' 기준';
    if (g.anchor === 'contractEnd') {
      if (!state.contractEndYear || !state.contractEndMonth) return '계약 만료 연월 미입력';
      return '계약 만료 ' + state.contractEndYear + '.' + ('0' + state.contractEndMonth).slice(-2) + ' 기준';
    }
    if (g.anchor === 'auctionEnd') return '배당요구 종기일 ' + formatDate(state.auctionEnd);
    if (g.anchor === 'fixed') return '법정 기한 ' + formatDate(g.fixedDate);
    if (target) return '기산일 ' + formatDate(ymd(target));
    return '날짜 없이 순서만';
  }

  function goldenList() {
    if (!hasProfile()) return [];
    var out = [];
    META.goldenTimes.forEach(function (g) {
      if (g.status !== state.status) return;
      var target = goldenTarget(g);
      var remaining = target ? daysUntil(target) : null;
      out.push({
        item: g,
        target: target,
        remaining: remaining,
        basis: goldenBasis(g, target),
        state: remaining == null ? 'info' : remaining < 0 ? 'over' : remaining <= 14 ? 'soon' : 'ok'
      });
    });
    out.sort(function (a, b) {
      var rankA = a.remaining == null ? 2 : a.remaining < 0 ? 1 : 0;
      var rankB = b.remaining == null ? 2 : b.remaining < 0 ? 1 : 0;
      if (rankA !== rankB) return rankA - rankB;
      if (rankA === 0) return a.remaining - b.remaining;
      if (rankA === 1) return b.remaining - a.remaining;
      return 0;
    });
    return out;
  }

  // ── 렌더: 요약 바 ──────────────────────────────────────────
  function renderSummary() {
    var list = getFilteredPolicies();
    $('summaryCount').innerHTML =
      (hasProfile() ? '맞춤 정책 ' : '정책 ') + '<strong>' + esc(String(list.length)) + '</strong>건';

    var items = checklistItems(state.month);
    var done = items.filter(function (it) {
      return !!state.checks[it.id];
    }).length;
    $('summaryProgress').textContent = state.month + '월 ' + done + '/' + items.length;

    var est = $('summaryEstimate');
    if (!hasProfile()) {
      est.className = 'summary-estimate muted';
      est.innerHTML = '내 주거 상태를 설정하면 최우선변제·보증료·주거급여 예상액과 남은 기한을 계산합니다.';
    } else {
      var chips = expectedSupport();
      var bits = chips
        .filter(function (c) {
          return c.tone === 'brand';
        })
        .map(function (c) {
          return esc(c.label);
        });
      est.className = 'summary-estimate' + (bits.length ? '' : ' muted');
      est.innerHTML = bits.length
        ? bits.join(' · ') + ' <span style="font-weight:600;color:var(--muted)">(제도별 최대)</span>'
        : '확인된 정책 ' + list.length + '건 · 금액은 카드에서 확인하세요.';
    }

    var chipList = [];
    if (hasProfile()) chipList.push(statusLabel(state.status));
    chipList.push(depositEntry(state.deposit).label);
    chipList.push(regionLabel());
    chipList.push(state.youth === 'general' ? '청년 아님' : youthLabel(state.youth));
    if (state.income !== 'all') chipList.push(incomeLabel(state.income));
    var st = smallTenantInfo();
    if (hasProfile()) chipList.push(st.eligible ? '최우선변제 대상' : '최우선변제 기준 초과');

    $('summaryChips').innerHTML = chipList
      .filter(function (c) {
        return !!c;
      })
      .map(function (c) {
        return '<span class="mini-chip">' + esc(c) + '</span>';
      })
      .join('');
  }

  // ── 렌더: 골든타임 ─────────────────────────────────────────
  function renderGolden() {
    var host = $('goldenBanner');
    if (!host) return;
    var list = goldenList();

    if (!hasProfile()) {
      host.innerHTML =
        '<div class="transition-banner"><div class="transition-head">내 주거 상태를 먼저 알려 주세요</div>' +
        '<p class="transition-title">계약 전인지, 살고 있는지, 피해를 입었는지에 따라 순서가 달라집니다</p>' +
        '<p class="transition-detail">상태와 날짜(전입일·계약 만료·배당요구 종기일)를 넣으면 남은 날을 세어 가장 급한 것부터 보여 드립니다.</p>' +
        '<div class="transition-links"><button type="button" class="link-chip" data-action="open-profile">내 상태 설정</button>' +
        '<button type="button" class="link-chip" data-action="detail" data-id="prevent-checkup">계약 전 점검 보기</button></div></div>';
      return;
    }

    if (!list.length) {
      host.innerHTML =
        '<div class="transition-banner"><div class="transition-head">' +
        esc(statusLabel(state.status)) +
        ' 단계</div><p class="transition-title">날짜를 넣으면 남은 기한을 계산합니다</p>' +
        '<p class="transition-detail">전입일·계약 만료 연월·배당요구 종기일 중 아는 것을 넣어 보세요. 날짜가 없어도 순서는 아래에 정리해 두었습니다.</p>' +
        '<div class="transition-links"><button type="button" class="link-chip" data-action="open-profile">날짜 넣기</button></div></div>';
      return;
    }

    var top = list[0];
    var g = top.item;
    var cls = 'transition-banner' + (top.state === 'soon' || top.state === 'over' ? ' now' : '');
    var head =
      top.state === 'over'
        ? '기한이 지났습니다'
        : top.state === 'soon'
          ? '지금이 마지막 구간'
          : top.state === 'info'
            ? '순서만 확인'
            : '골든타임';
    var html = '<div class="' + cls + '">';
    html += '<div class="transition-head-row"><div class="transition-head">' + esc(head + ' · ' + top.basis) + '</div>';
    if (top.remaining != null) {
      html +=
        '<span class="dday ' +
        (top.state === 'over' ? 'over' : top.state === 'soon' ? 'warn' : '') +
        '">' +
        esc(ddayText(top.remaining)) +
        '</span>';
    }
    html += '</div>';
    html += '<p class="transition-title">' + esc(g.title) + '</p>';
    html += '<p class="transition-detail">' + esc(g.detail) + '</p>';
    html += '<div class="transition-links">';
    (g.policyIds || []).forEach(function (id) {
      var p = findPolicy(id);
      if (p) {
        html += '<button type="button" class="link-chip" data-action="detail" data-id="' + esc(id) + '">' + esc(p.name) + '</button>';
      }
    });
    html += '</div></div>';

    var rest = list.slice(1, 4);
    if (rest.length) {
      html += '<div class="panel golden-rest" style="margin:10px 14px 0"><div class="panel-head"><div><h2>다음 기한</h2><p>앞으로 챙길 순서입니다.</p></div></div><ul class="update-list">';
      rest.forEach(function (entry) {
        html +=
          '<li>' +
          esc(entry.item.title) +
          ' — <b>' +
          esc(entry.remaining == null ? '상시·순서 확인' : ddayText(entry.remaining)) +
          '</b></li>';
      });
      html += '</ul></div>';
    }
    host.innerHTML = html;
  }

  // ── 렌더: 카드 ──────────────────────────────────────────────
  function iconBookmark(filled) {
    return (
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="' +
      (filled ? 'currentColor' : 'none') +
      '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/></svg>'
    );
  }

  function iconChevron() {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  }

  function shortAmount(p) {
    var s = p.support || {};
    if (s.text) return s.text;
    if (s.monthly && s.months) return '월 ' + won(s.monthly) + ' × ' + s.months + '개월';
    if (s.monthly) return '월 ' + won(s.monthly);
    if (s.once) return '최대 ' + won(s.once);
    return '';
  }

  function cardHTML(p, opts) {
    var options = opts || {};
    var savedEntry = state.saved[p.id];
    var isSaved = !!savedEntry;
    var docTotal = (p.docs || []).length;
    var docDone = 0;
    (p.docs || []).forEach(function (_, idx) {
      if (state.docs[p.id + ':' + idx]) docDone += 1;
    });

    var html = '';
    html += '<article class="card" aria-labelledby="card-title-' + esc(p.id) + '">';
    html += '<div class="card-top"><div class="badges">';
    html += '<span class="tag ' + timingClass(p.timingType) + '">' + esc(p.timing) + '</span>';
    html += '<span class="tag stage">' + esc(p.eligibility) + '</span>';
    if (p.regionOnly) html += '<span class="tag track">' + esc(regionLabel()) + ' 전용</span>';
    html += '</div>';
    html +=
      '<button type="button" class="save-btn" data-action="save" data-id="' +
      esc(p.id) +
      '" aria-pressed="' +
      (isSaved ? 'true' : 'false') +
      '" aria-label="' +
      esc(p.name) +
      ' 관심 정책 ' +
      (isSaved ? '해제' : '저장') +
      '">' +
      iconBookmark(isSaved) +
      '</button></div>';

    html += '<div><h3 id="card-title-' + esc(p.id) + '">' + esc(p.name) + '</h3>';
    html += '<p class="tagline">' + esc((p.categories || []).join(' · ')) + '</p></div>';
    html += '<p class="summary">' + esc(p.summary) + '</p>';

    var amount = shortAmount(p);
    if (amount) {
      html += '<div class="detail-amount"><span class="amount-chip"><b>' + esc(amount) + '</b>';
      if (p.depositMax) html += '<span>· 보증금 ' + esc(won(p.depositMax)) + ' 이하</span>';
      html += '</span></div>';
    }

    var note = personalNote(p);
    if (note) {
      html += '<p class="local-note"><b>내 조건</b>' + esc(note) + '</p>';
    }

    if (options.showStatus && isSaved) {
      html +=
        '<div class="status-line"><span class="status-badge status-' +
        esc(savedEntry.status || '준비중') +
        '">' +
        esc(savedEntry.status || '준비중') +
        '</span>';
      if (savedEntry.memo) html += '<span class="verified">메모 있음</span>';
      html += '</div>';
      html += '<div class="field" style="margin:0"><label for="status-' + esc(p.id) + '">내 진행 상태</label>';
      html += '<select id="status-' + esc(p.id) + '" data-status-id="' + esc(p.id) + '">';
      STATUSES.forEach(function (s) {
        html += '<option value="' + esc(s) + '"' + (s === (savedEntry.status || '준비중') ? ' selected' : '') + '>' + esc(s) + '</option>';
      });
      html += '</select></div>';
      html += '<div class="field" style="margin:0"><label for="memo-' + esc(p.id) + '">한 줄 메모</label>';
      html +=
        '<input id="memo-' +
        esc(p.id) +
        '" type="text" maxlength="80" data-memo-id="' +
        esc(p.id) +
        '" value="' +
        esc(savedEntry.memo || '') +
        '" placeholder="예: 1/12 구청 접수, 2월 심사" /></div>';
    }

    html += '<div class="card-foot"><span class="verified">' + esc(p.verifiedQuarter) + ' 검수';
    if (docTotal > 0) html += ' · 서류 ' + docDone + '/' + docTotal;
    html += '</span>';
    html +=
      '<button type="button" class="detail-btn" data-action="detail" data-id="' +
      esc(p.id) +
      '" aria-label="' +
      esc(p.name) +
      ' 상세와 서류 보기">상세·서류 보기' +
      iconChevron() +
      '</button></div>';
    html += '</article>';
    return html;
  }

  function renderRoadmap() {
    var list = getFilteredPolicies();
    var head = $('listHead');
    if (head) {
      head.textContent =
        (state.stage === 'all' ? '전체' : statusLabel(state.stage)) + ' 정책 ' + list.length + '건';
    }
    var grid = $('policyGrid');
    if (!list.length) {
      grid.innerHTML =
        '<div class="empty"><p>선택한 조건에 맞는 정책이 없습니다.</p><span>단계를 "전체"로 바꾸거나 검색어를 지워 보세요.</span></div>';
    } else {
      grid.innerHTML = list
        .map(function (p) {
          return cardHTML(p, {});
        })
        .join('');
    }
  }

  function renderStagePills() {
    var wrap = $('stagePills');
    var html = '';
    META.stages.forEach(function (s) {
      var count =
        s.id === 'all'
          ? POLICIES.length
          : POLICIES.filter(function (p) {
              return (p.stages || []).indexOf(s.id) !== -1;
            }).length;
      html +=
        '<button type="button" class="pill" data-action="stage" data-stage="' +
        esc(s.id) +
        '" aria-pressed="' +
        (state.stage === s.id) +
        '">' +
        esc(s.label) +
        (s.id === 'all' ? '' : '<span class="pill-sub">' + count + '</span>') +
        '</button>';
    });
    wrap.innerHTML = html;
  }

  function updateStagePills() {
    qsa('#stagePills .pill').forEach(function (pill) {
      pill.setAttribute('aria-pressed', pill.getAttribute('data-stage') === state.stage ? 'true' : 'false');
    });
  }

  function updateStatusButtons() {
    qsa('.track-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-status') === state.status ? 'true' : 'false');
    });
  }

  function updateChip() {
    $('regionChipText').textContent = hasProfile() ? statusLabel(state.status) : '내 상태 설정';
    $('regionChip').setAttribute(
      'aria-label',
      '내 주거 상태 열기. 현재 ' + statusLabel(state.status) + ', ' + regionLabel()
    );
    $('brandSub').textContent =
      (hasProfile() ? statusLabel(state.status) : '전세사기 예방 · 피해지원 · 1인가구') +
      ' · ' + regionLabel() + ' · ' + CURRENT_MONTH + '월';
  }

  // ── 렌더: 체크리스트 ────────────────────────────────────────
  function checklistItems(month) {
    var all = CHECKLISTS[month] || [];
    if (!hasProfile()) return all;
    return all.filter(function (it) {
      return (it.stages || []).indexOf(state.status) !== -1;
    });
  }

  function monthStats(month) {
    var items = checklistItems(month);
    var done = items.filter(function (it) {
      return !!state.checks[it.id];
    }).length;
    return { total: items.length, done: done, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
  }

  function renderChecklist() {
    var tabs = $('monthTabs');
    var html = '';
    for (var m = 1; m <= 12; m += 1) {
      var st = monthStats(m);
      html +=
        '<button type="button" class="month-btn" data-action="month" data-month="' +
        m +
        '" aria-pressed="' +
        (state.month === m) +
        '" aria-label="' +
        m +
        '월 체크리스트' +
        (m === CURRENT_MONTH ? ' (이번 달)' : '') +
        '">' +
        m +
        '월' +
        (st.done ? '<span class="dot done" aria-hidden="true"></span>' : m === CURRENT_MONTH ? '<span class="dot" aria-hidden="true"></span>' : '') +
        '</button>';
    }
    tabs.innerHTML = html;

    var stats = monthStats(state.month);
    $('monthProgressText').textContent = stats.pct + '%';
    $('monthProgressBar').style.width = stats.pct + '%';
    $('monthTitle').textContent = state.month + '월 체크리스트';
    $('monthSub').textContent =
      stats.total + '개 중 ' + stats.done + '개 완료' + (state.month === CURRENT_MONTH ? ' · 이번 달' : '') + ' · 완료한 항목은 기기에 저장됩니다.';
    $('checklistScope').textContent = hasProfile()
      ? statusLabel(state.status) + ' 단계에 맞는 항목만 보여 줍니다.'
      : '상태를 설정하면 내 단계 항목만 남습니다. 지금은 전체 항목입니다.';

    var items = checklistItems(state.month);
    var container = $('monthlyChecklistContainer');
    if (!items.length) {
      container.innerHTML = '<div class="empty"><p>이 달은 등록된 항목이 없습니다.</p><span>다른 달을 선택해 보세요.</span></div>';
      updateBadges();
      return;
    }
    container.innerHTML = items
      .map(function (item) {
        var checked = !!state.checks[item.id];
        var related = (item.policyIds || [])
          .map(function (id) {
            return findPolicy(id);
          })
          .filter(Boolean);
        var links = related
          .map(function (p) {
            return (
              '<button type="button" class="tag stage" data-action="detail" data-id="' +
              esc(p.id) +
              '" aria-label="' +
              esc(p.name) +
              ' 상세 보기">' +
              esc(p.name) +
              '</button>'
            );
          })
          .join('');
        return (
          '<label class="check-item' +
          (checked ? ' done' : '') +
          '"><input type="checkbox" data-check-id="' +
          esc(item.id) +
          '"' +
          (checked ? ' checked' : '') +
          ' aria-label="' +
          esc(item.text) +
          '" /><span><span class="check-text">' +
          esc(item.text) +
          '</span><span class="check-meta"><span class="type-badge type-' +
          esc(item.type) +
          '">' +
          esc(item.type) +
          '</span>' +
          links +
          '</span></span></label>'
        );
      })
      .join('');

    updateBadges();
  }

  function updateBadges() {
    var stats = monthStats(CURRENT_MONTH);
    var badge = $('checklistBadge');
    if (badge) {
      badge.textContent = stats.pct + '%';
      badge.classList.toggle('hidden', stats.total === 0 || stats.done === 0);
    }
    var savedBadge = $('savedBadge');
    if (savedBadge) {
      var n = Object.keys(state.saved).length;
      savedBadge.textContent = String(n);
      savedBadge.classList.toggle('hidden', n === 0);
    }
  }

  // ── 렌더: 분기 ──────────────────────────────────────────────
  function renderQuarterChips() {
    $('quarterChips').innerHTML = QUARTERS.map(function (q) {
      var pressed = state.quarter === q.quarter;
      return (
        '<button type="button" class="quarter-chip" data-action="quarter" data-quarter="' +
        esc(q.quarter) +
        '" aria-pressed="' +
        pressed +
        '">' +
        esc(q.quarter.split(' ')[1] || q.quarter) +
        '<span class="sub">' +
        esc(q.quarter.split(' ')[0]) +
        (q.status === 'next' ? ' 예정' : '') +
        '</span></button>'
      );
    }).join('');
  }

  function renderQuarterly() {
    $('lastReviewed').textContent = formatDate(META.lastReviewedAt);
    $('nextReview').textContent = formatDate(META.nextReviewAt);
    renderQuarterChips();

    var entry =
      QUARTERS.filter(function (q) {
        return q.quarter === state.quarter;
      })[0] || CURRENT_QUARTER_ENTRY;

    var host = $('quarterDetailContainer');
    if (!entry) {
      host.innerHTML = '';
      return;
    }

    var html = '';
    html += '<div class="panel">';
    html += '<div class="panel-head"><div><h2>' + esc(entry.label) + '</h2>';
    html += '<p>' + esc(entry.title) + '</p></div>';
    html +=
      '<span class="doc-count">' + (entry.status === 'current' ? '현재' : entry.status === 'next' ? '예정' : '지난 분기') + '</span></div>';
    if (entry.reviewedAt) {
      html += '<p class="hint" style="margin-top:8px">검수일 ' + esc(formatDate(entry.reviewedAt)) + '</p>';
    }
    html += '<ul class="update-list" style="margin-top:8px">';
    entry.updates.forEach(function (u) {
      html += '<li>' + esc(u.text);
      if (u.policyIds && u.policyIds.length) {
        html += ' ';
        u.policyIds.forEach(function (id) {
          var p = findPolicy(id);
          if (p) {
            html += '<button type="button" class="tag stage" data-action="detail" data-id="' + esc(id) + '">' + esc(p.name) + '</button>';
          }
        });
      }
      html += '</li>';
    });
    html += '</ul></div>';

    html += '<div class="panel"><div class="panel-head"><div><h2>발송 알림 미리보기</h2>';
    html += '<p>' + esc(entry.label) + '에 이렇게 알려드립니다.</p></div></div>';
    entry.pushes.forEach(function (push) {
      html += '<div class="push-card"><div class="push-head"><span class="push-target">' + esc(push.target) + '</span>';
      html += '<span class="push-app">주거안심케어 알림</span></div>';
      html += '<p class="push-title">' + esc(push.title) + '</p>';
      html += '<p class="push-body">' + esc(push.body) + '</p></div>';
    });
    html += '</div>';

    host.innerHTML = html;
    renderReports();
  }

  function renderReports() {
    var host = $('reportHistory');
    if (!host) return;
    $('reportCount').textContent = state.reports.length + '건';
    if (!state.reports.length) {
      host.innerHTML = '<div class="empty"><p>아직 제보한 내용이 없습니다.</p><span>바뀐 금액·일정을 알려주시면 다음 검수에 반영합니다.</span></div>';
      return;
    }
    host.innerHTML = state.reports
      .slice()
      .reverse()
      .map(function (r) {
        return (
          '<div class="report-item' +
          (r.acknowledged ? ' done' : '') +
          '"><div class="report-meta"><span>' +
          esc(r.at ? formatDate(String(r.at).slice(0, 10)) : '') +
          '</span><span>·</span><span>' +
          esc(r.region) +
          '</span></div>' +
          '<p class="report-title">' +
          esc(r.policy) +
          '</p><p class="report-body">' +
          esc(r.content) +
          '</p><div class="report-actions">' +
          '<button type="button" data-action="report-ack" data-report-id="' +
          esc(r.id) +
          '">' +
          (r.acknowledged ? '확인 취소' : '확인') +
          '</button>' +
          '<button type="button" class="danger" data-action="report-del" data-report-id="' +
          esc(r.id) +
          '">삭제</button></div></div>'
        );
      })
      .join('');
  }

  // ── 렌더: 저장 ──────────────────────────────────────────────
  function renderSaved() {
    var savedIds = Object.keys(state.saved);
    var grid = $('savedGrid');
    if (!savedIds.length) {
      grid.innerHTML =
        '<div class="empty"><p>저장한 관심 정책이 없습니다.</p><span>로드맵에서 북마크를 눌러 필요한 정책을 모아 보세요.</span></div>';
      updateBadges();
      return;
    }
    grid.innerHTML = savedIds
      .map(function (id) {
        return findPolicy(id);
      })
      .filter(Boolean)
      .map(function (p) {
        return cardHTML(p, { showStatus: true });
      })
      .join('');
    updateBadges();
  }

  // ── 프로필 시트 ────────────────────────────────────────────
  function fillSelect(select, options, selected, placeholder) {
    var html = '';
    if (placeholder != null) {
      html += '<option value="">' + esc(placeholder) + '</option>';
    }
    options.forEach(function (opt) {
      html +=
        '<option value="' +
        esc(opt.value) +
        '"' +
        (String(opt.value) === String(selected) ? ' selected' : '') +
        '>' +
        esc(opt.label) +
        '</option>';
    });
    select.innerHTML = html;
  }

  function initProfileSelects() {
    var months = [];
    for (var m = 1; m <= 12; m += 1) months.push({ value: m, label: m + '월' });

    fillSelect(
      $('depositSelect'),
      META.depositBands.map(function (b) {
        return { value: b.id, label: b.label };
      }),
      state.deposit
    );
    fillSelect(
      $('youthSelect'),
      META.youthTypes.map(function (y) {
        return { value: y.id, label: y.label };
      }),
      state.youth
    );
    var birthYears = [];
    for (var by = THIS_YEAR - 19; by >= 1940; by -= 1) birthYears.push({ value: by, label: by + '년' });
    fillSelect($('birthYear'), birthYears, state.birthYear, '선택 안 함');
    fillSelect(
      $('incomeSelect'),
      META.incomeLevels.map(function (l) {
        return { value: l.id, label: l.label };
      }),
      state.income,
      '선택 안 함'
    );
    fillSelect(
      $('regionSelect'),
      META.regions.map(function (r) {
        return { value: r.id, label: r.label };
      }),
      state.region
    );

    var endYears = [];
    for (var ey = THIS_YEAR; ey <= THIS_YEAR + 6; ey += 1) endYears.push({ value: ey, label: ey + '년' });
    fillSelect($('contractEndYear'), endYears, state.contractEndYear, '선택 안 함');
    fillSelect($('contractEndMonth'), months, state.contractEndMonth, '선택 안 함');

    $('moveInDate').value = state.moveIn || '';
    $('auctionEnd').value = state.auctionEnd || '';

    $('statusRadioPrep').checked = state.status === 'prep';
    $('statusRadioLiving').checked = state.status === 'living';
    $('statusRadioVictim').checked = state.status === 'victim';
    $('statusRadioSingle').checked = state.status === 'single';

    updateDepositHint();
    updateYouthHint();
    updateDateHints();
  }

  function updateDepositHint() {
    var st = smallTenantInfo();
    var label = META.smallTenant[st.zone].label;
    $('depositHint').textContent =
      label + ' 기준 보증금 ' + won(st.row.depositMax) + ' 이하이면 최우선변제 ' + won(st.row.priority) + ' 대상입니다.';
  }

  function updateYouthHint() {
    var age = calcAge();
    $('youthHint').textContent =
      (age != null ? '만 ' + age + '세 · ' : '') +
      '청년·신혼은 보증료 전액, 그 외는 90%(최대 40만 원) 지원입니다.';
  }

  function updateDateHints() {
    var mi = $('moveInHint');
    var mv = parseDate(state.moveIn);
    if (!mv) {
      mi.textContent = '이사 당일 전입신고·확정일자 기한을 계산합니다.';
    } else {
      var d = daysUntil(mv);
      mi.textContent =
        d < 0 ? '전입일로부터 ' + Math.abs(d) + '일 지났습니다. 확정일자를 받았는지 확인하세요.' : d === 0 ? '오늘입니다 — 전입신고와 확정일자를 오늘 처리하세요.' : 'D-' + d + '일 남았습니다.';
    }
    var ch = $('contractHint');
    if (!state.contractEndYear || !state.contractEndMonth) {
      ch.textContent = '만료 6개월·2개월 전 통지 기한을 계산합니다.';
    } else {
      var notice = endOfMonthOffset(state.contractEndYear, state.contractEndMonth, -2);
      var windowStart = endOfMonthOffset(state.contractEndYear, state.contractEndMonth, -6);
      ch.textContent =
        '갱신거절 통지 창 ' +
        formatDate(ymd(windowStart)) +
        '~' +
        formatDate(ymd(notice)) +
        ' · 마감까지 ' +
        (daysUntil(notice) >= 0 ? daysUntil(notice) + '일' : '지남');
    }
    var ah = $('auctionHint');
    if (!state.auctionEnd) {
      ah.textContent = '경매 통지서에 적힌 종기일을 넣으면 남은 날을 계산합니다.';
    } else {
      var ad = daysUntil(parseDate(state.auctionEnd));
      ah.textContent = ad < 0 ? '종기일이 ' + Math.abs(ad) + '일 지났습니다. 배당요구서를 냈는지 확인하세요.' : '종기일까지 ' + ad + '일 남았습니다.';
    }
  }

  function syncProfileFields() {
    var selected = document.querySelector('input[name="status"]:checked');
    if (!selected) return;
    updateDateHints();
  }

  function openProfile() {
    initProfileSelects();
    openSheet($('profileSheet'), '#statusRadioPrep');
  }

  function applyProfile() {
    var selected = document.querySelector('input[name="status"]:checked');
    state.status = selected ? selected.value : '';
    state.deposit = $('depositSelect').value;
    state.youth = $('youthSelect').value;
    state.birthYear = $('birthYear').value;
    state.income = $('incomeSelect').value || 'all';
    state.region = $('regionSelect').value;
    state.moveIn = $('moveInDate').value;
    state.contractEndYear = $('contractEndYear').value;
    state.contractEndMonth = $('contractEndMonth').value;
    state.auctionEnd = $('auctionEnd').value;
    state.stage = state.status || 'all';

    persist();
    closeSheet($('profileSheet'));
    renderAll();
    toast(hasProfile() ? '내 주거 상태로 다시 계산했습니다.' : '상태를 고르면 기한을 계산해 드립니다.');
  }

  function clearProfile() {
    state.status = '';
    state.stage = 'all';
    state.moveIn = '';
    state.contractEndYear = '';
    state.contractEndMonth = '';
    state.auctionEnd = '';
    state.birthYear = '';
    state.income = 'all';
    initProfileSelects();
    persist();
    renderAll();
    toast('프로필을 지웠습니다.');
  }

  // ── 시트 공통 ──────────────────────────────────────────────
  var lastFocus = null;

  function openSheet(el, focusSelector) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    var target = focusSelector ? el.querySelector(focusSelector) : null;
    if (target && typeof target.focus === 'function') {
      window.setTimeout(function () {
        target.focus();
      }, 30);
    }
  }

  function trapFocus(event) {
    if (event.key !== 'Tab') return;
    var sheet = event.currentTarget;
    var nodes = Array.prototype.slice
      .call(sheet.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
    if (!nodes.length) return;
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function closeSheet(el) {
    el.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
      lastFocus = null;
    }
  }

  // ── 개인 조건 문구 ─────────────────────────────────────────
  function personalNote(p) {
    if (!hasProfile()) return '';
    var deposit = depositValue();
    var st = smallTenantInfo();

    if (p.id === 'small-tenant-priority') {
      return st.eligible
        ? '내 지역(' + st.row.label + ') 기준 보증금 ' + won(st.row.depositMax) + ' 이하 → 최대 ' + won(st.row.priority) + ' 먼저 변제'
        : '내 보증금 구간(' + depositEntry(state.deposit).label + ')은 ' + st.row.label + ' 기준 ' + won(st.row.depositMax) + '을 넘습니다.';
    }
    if (p.id === 'guarantee-fee-support') {
      if (state.region !== 'seoul') return '서울 외 지역은 관할 시·군·구 공고로 한도가 다를 수 있습니다.';
      return deposit <= 300000000
        ? '내 보증금 구간 기준 대상 · ' + (state.youth === 'general' ? '90%' : '전액') + ' 최대 40만 원'
        : '내 보증금 구간은 3억 원을 넘어 지원 대상이 아닙니다.';
    }
    if (p.id === 'deposit-guarantee') {
      return deposit <= 700000000
        ? '내 보증금 구간은 수도권 7억 원 이하 — 다만 주택가격·선순위채권에 따라 한도가 달라집니다.'
        : '내 보증금 구간은 7억 원을 넘어 HUG·HF 가입이 어렵습니다.';
    }
    if (p.id === 'youth-monthly-rent') {
      if (deposit > 50000000) return '내 보증금 구간은 5천만 원을 넘어 청년월세 대상이 아닙니다.';
      if (state.youth === 'general') return '청년(만 19~34세)만 신청할 수 있습니다.';
      return '내 보증금 구간은 5천만 원 이하 — 월 20만 원 × 24개월 대상입니다.';
    }
    if (p.id === 'housing-benefit') {
      return '내 지역 1인 기준임대료는 월 ' + won(housingRentForRegion()) + '입니다.';
    }
    if (p.id === 'beotimmok') {
      return deposit <= 400000000
        ? '내 보증금 구간은 한도(수도권 3억·신혼 4억) 안입니다.'
        : '내 보증금 구간은 버팀목 보증금 상한을 넘습니다.';
    }
    if (p.id === 'seoul-youth-interest') {
      var age = calcAge();
      return '서울 소재·보증금 3억·월세 90만 원 이하' + (age != null ? ' · 만 ' + age + '세' : '') + ' 기준';
    }
    if (p.id === 'fraud-victim-decision' && state.auctionEnd) {
      return '배당요구 종기일까지 ' + daysUntil(parseDate(state.auctionEnd)) + '일 · 결정 신청은 2027-05-31까지';
    }
    if (p.id === 'lease-registration') {
      return '연말 면제 종료(2026-12-31)까지 ' + Math.max(0, daysUntil(parseDate('2026-12-31'))) + '일 남았습니다.';
    }
    if (p.id === 'contract-renewal' && state.contractEndYear) {
      var months = monthsToContractEnd();
      return months == null ? '' : '계약 만료까지 약 ' + months + '개월 — 2개월 전 통지 마감을 확인하세요.';
    }
    if (p.id === 'move-in-fixed-date' && state.moveIn) {
      return '전입일 ' + formatDate(state.moveIn) + ' · 확정일자 여부를 확인하세요.';
    }
    if (p.id === 'youth-housing-lh' && state.youth === 'general') {
      return '만 19~39세 무주택 미혼 청년만 신청할 수 있습니다.';
    }
    return '';
  }

  // ── 상세 시트 ──────────────────────────────────────────────
  function detailHTML(p) {
    var savedEntry = state.saved[p.id];
    var html = '';
    var note = personalNote(p);

    html += '<p class="detail-summary">' + esc(p.summary) + '</p>';

    var amount = shortAmount(p);
    if (amount) {
      html += '<div class="detail-amount"><span class="amount-chip"><b>' + esc(amount) + '</b>';
      if (p.depositMax) html += '<span>· 보증금 ' + esc(won(p.depositMax)) + ' 이하</span>';
      html += '</span></div>';
    }

    if (note) {
      html += '<div class="callout info"><b>내 조건 기준</b>' + esc(note) + '</div>';
    }

    if (p.highlights && p.highlights.length) {
      html += '<div class="detail-block"><h4>핵심 숫자</h4><div class="overlap-chips">';
      p.highlights.forEach(function (t) {
        html += '<span class="overlap-chip fact">' + esc(t) + '</span>';
      });
      html += '</div></div>';
    }

    html += '<div class="detail-block"><h4>지원 내용</h4><p>' + esc(p.benefit) + '</p></div>';

    if (p.table) {
      html += '<table class="data-table"><caption>' + esc(p.table.title) + '</caption><thead><tr>';
      p.table.head.forEach(function (h) {
        html += '<th scope="col">' + esc(h) + '</th>';
      });
      html += '</tr></thead><tbody>';
      p.table.rows.forEach(function (row) {
        html += '<tr>';
        row.forEach(function (cell, idx) {
          html += idx === 0 ? '<th scope="row">' + esc(cell) + '</th>' : '<td>' + esc(cell) + '</td>';
        });
        html += '</tr>';
      });
      html += '</tbody></table>';
    }

    html += '<div class="detail-block"><h4>대상·시기 한눈에</h4><dl class="kv-list">';
    html += '<div class="kv-row"><dt>대상</dt><dd>' + esc(p.eligibility) + '</dd></div>';
    html += '<div class="kv-row"><dt>신청 시기</dt><dd>' + esc(p.timing) + '</dd></div>';
    html += '<div class="kv-row"><dt>단계</dt><dd>' + esc((p.stages || []).map(statusLabel).join(' · ')) + '</dd></div>';
    html += '</dl></div>';

    var docs = p.docs || [];
    var done = docs.filter(function (_, idx) {
      return !!state.docs[p.id + ':' + idx];
    }).length;
    html += '<div class="detail-block"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px">';
    html += '<h4>준비 서류 체크리스트</h4><span class="doc-count" id="docCount">' + done + '/' + docs.length + '</span></div>';
    html += '<div class="doc-list">';
    docs.forEach(function (doc, idx) {
      var key = p.id + ':' + idx;
      var isDone = !!state.docs[key];
      var typeLabel = doc.type === 'required' ? '필수' : doc.type === 'conditional' ? '해당 시' : '확인';
      var typeClass = doc.type === 'required' ? 'req' : doc.type === 'conditional' ? 'cond' : 'chk';
      html +=
        '<label class="doc-item' +
        (isDone ? ' done' : '') +
        '"><input type="checkbox" data-doc-key="' +
        esc(key) +
        '"' +
        (isDone ? ' checked' : '') +
        ' aria-label="' +
        esc(doc.label) +
        ' 준비 완료" /><span>' +
        esc(doc.label) +
        '<span class="doc-type ' +
        typeClass +
        '">' +
        typeLabel +
        '</span>' +
        (doc.note ? '<span class="doc-note">' + esc(doc.note) + '</span>' : '') +
        '</span></label>';
    });
    html += '</div></div>';

    html += '<div class="detail-block"><h4>신청 경로</h4><p>' + esc(p.channel) + '</p></div>';
    if (p.officialUrl) {
      html +=
        '<a class="official-link" href="' +
        esc(p.officialUrl) +
        '" target="_blank" rel="noopener noreferrer"><span>' +
        esc(p.urlLabel || '공식 안내 열기') +
        '</span><span class="url">' +
        esc(p.officialUrl.replace(/^https?:\/\//, '')) +
        '</span></a>';
    }

    if (p.overlap && p.overlap.length) {
      html += '<div class="detail-block"><h4>중복·제한</h4><div class="overlap-chips">';
      p.overlap.forEach(function (t) {
        html += '<span class="overlap-chip">' + esc(t) + '</span>';
      });
      html += '</div></div>';
    }

    if (p.rules && p.rules.length) {
      html += '<div class="detail-block"><h4>자격·기간 규칙</h4><ul>';
      p.rules.forEach(function (r) {
        html += '<li>' + esc(r) + '</li>';
      });
      html += '</ul></div>';
    }

    html += '<div class="callout warn"><b>주의사항</b>' + esc(p.caution) + '</div>';
    if (p.regionOnly) {
      html += '<div class="callout local"><b>지역 전용</b>' + esc(regionLabel()) + ' 기준으로 표시되는 사업입니다. 다른 지역은 거주 지자체 공고를 확인하세요.</div>';
    } else {
      html += '<div class="callout info"><b>' + esc(regionLabel()) + ' 기준</b>전국 공통 제도이고, 신청 창구와 한도만 지역에 따라 다릅니다.</div>';
    }

    html += '<div class="detail-block"><h4>내 진행 상태</h4>';
    if (!savedEntry) {
      html += '<p class="hint" style="margin:0">관심 정책에 저장하면 상태(준비중·신청완료·대기중·수급중)와 메모를 남길 수 있어요.</p>';
      html += '<div style="margin-top:8px"><button type="button" class="btn-primary" data-action="save" data-id="' + esc(p.id) + '">관심 정책에 저장</button></div>';
    } else {
      html += '<div class="status-seg" role="group" aria-label="진행 상태 선택">';
      STATUSES.forEach(function (s) {
        html +=
          '<button type="button" data-action="status" data-status-id="' +
          esc(p.id) +
          '" data-status="' +
          esc(s) +
          '" aria-pressed="' +
          ((savedEntry.status || '준비중') === s) +
          '">' +
          esc(s) +
          '</button>';
      });
      html += '</div>';
      html += '<div class="field" style="margin-top:9px"><label for="detail-memo">한 줄 메모</label>';
      html +=
        '<input id="detail-memo" type="text" maxlength="80" data-memo-id="' +
        esc(p.id) +
        '" value="' +
        esc(savedEntry.memo || '') +
        '" placeholder="예: 1/12 구청 접수, 2월 심사" /></div>';
      html += '<div style="margin-top:8px"><button type="button" class="btn-ghost" data-action="unsave" data-id="' + esc(p.id) + '">관심 정책에서 빼기</button></div>';
    }
    html += '</div>';

    html += '<p class="hint" style="text-align:center">' + esc(p.verifiedQuarter) + ' 검수 · 다음 검수 ' + esc(formatDate(META.nextReviewAt)) + '</p>';
    return html;
  }

  function openDetail(id) {
    var p = findPolicy(id);
    if (!p) return;
    $('detailTitle').textContent = p.name;
    $('detailSub').textContent = p.eligibility + ' · ' + p.timing;
    $('detailBadges').innerHTML =
      '<span class="tag ' + timingClass(p.timingType) + '">' + esc(p.timing) + '</span>' +
      '<span class="tag stage">' + esc((p.categories || []).join(' · ')) + '</span>';
    $('detailBody').innerHTML = detailHTML(p);
    openSheet($('detailSheet'), '#closeDetailSheet');
  }

  function refreshDetailIfOpen(id) {
    var sheet = $('detailSheet');
    if (!sheet.hidden) {
      var p = findPolicy(id);
      if (p && $('detailTitle').textContent === p.name) $('detailBody').innerHTML = detailHTML(p);
    }
  }

  // ── 액션 ────────────────────────────────────────────────────
  function toggleSave(id) {
    var p = findPolicy(id);
    if (!p) return;
    if (state.saved[id]) {
      delete state.saved[id];
      toast('관심 정책에서 뺐습니다.');
    } else {
      state.saved[id] = { status: '준비중', memo: '', at: new Date().toISOString() };
      toast('관심 정책에 저장했습니다.');
    }
    persist();
    renderRoadmap();
    renderSaved();
    updateBadges();
    refreshDetailIfOpen(id);
  }

  function setSavedStatus(id, status) {
    if (!state.saved[id]) return;
    state.saved[id].status = status;
    persist();
    renderSaved();
    toast('진행 상태를 "' + status + '"(으)로 바꿨습니다.');
    refreshDetailIfOpen(id);
  }

  function setMemo(id, memo) {
    if (!state.saved[id]) return;
    state.saved[id].memo = memo.slice(0, 80);
    persist();
    toast('메모를 저장했습니다.');
  }

  function setStatus(status) {
    if (STATUS_LABEL[status] == null) return;
    state.status = status;
    state.stage = status;
    persist();
    updateStatusButtons();
    renderAll();
    toast(statusLabel(status) + ' 단계로 바꿨습니다.');
  }

  function setStage(stage) {
    state.stage = stage;
    persist();
    updateStagePills();
    renderRoadmap();
    renderSummary();
  }

  function switchTab(tab) {
    state.tab = tab;
    qsa('.tab').forEach(function (btn) {
      var isTarget = btn.getAttribute('data-tab') === tab;
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
      btn.tabIndex = isTarget ? 0 : -1;
    });
    ['roadmap', 'checklist', 'quarterly', 'saved'].forEach(function (view) {
      var section = $('view-' + view);
      if (section) section.hidden = view !== tab;
    });
    if (tab === 'roadmap') {
      renderRoadmap();
      renderSummary();
      renderGolden();
    } else if (tab === 'checklist') {
      renderChecklist();
    } else if (tab === 'quarterly') {
      renderQuarterly();
    } else if (tab === 'saved') {
      renderSaved();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function reportSubmit(event) {
    event.preventDefault();
    var region = $('reportRegion').value.trim();
    var policy = $('reportPolicy').value.trim();
    var content = $('reportContent').value.trim();
    if (!region || !policy || !content) {
      toast('지역·정책명·내용을 모두 적어 주세요.');
      return;
    }
    state.reports.push({
      id: 'r' + Date.now(),
      region: region.slice(0, 60),
      policy: policy.slice(0, 60),
      content: content.slice(0, 500),
      at: new Date().toISOString(),
      acknowledged: false
    });
    persist();
    $('reportForm').reset();
    closeSheet($('reportSheet'));
    if (state.tab !== 'quarterly') switchTab('quarterly');
    renderReports();
    toast('제보를 저장했습니다. 다음 분기 검수에 반영할 목록에 들어갑니다.');
  }

  function openReport() {
    $('reportRegion').value = '';
    $('reportPolicy').value = '';
    $('reportContent').value = '';
    openSheet($('reportSheet'), '#reportRegion');
  }

  // ── 이벤트 ──────────────────────────────────────────────────
  function bindEvents() {
    qsa('.tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
      btn.addEventListener('keydown', function (e) {
        var order = ['roadmap', 'checklist', 'quarterly', 'saved'];
        var idx = order.indexOf(btn.getAttribute('data-tab'));
        var nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % order.length;
        if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + order.length) % order.length;
        if (e.key === 'Home') nextIdx = 0;
        if (e.key === 'End') nextIdx = order.length - 1;
        if (nextIdx == null) return;
        e.preventDefault();
        var target = document.querySelector('.tab[data-tab="' + order[nextIdx] + '"]');
        if (target) {
          switchTab(order[nextIdx]);
          target.focus();
        }
      });
    });

    document.addEventListener('click', function (e) {
      var actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      var action = actionEl.getAttribute('data-action');
      if (action === 'detail') {
        openDetail(actionEl.getAttribute('data-id'));
      } else if (action === 'save') {
        toggleSave(actionEl.getAttribute('data-id'));
      } else if (action === 'unsave') {
        toggleSave(actionEl.getAttribute('data-id'));
        closeSheet($('detailSheet'));
      } else if (action === 'status' && actionEl.getAttribute('data-status-id')) {
        setSavedStatus(actionEl.getAttribute('data-status-id'), actionEl.getAttribute('data-status'));
      } else if (action === 'status') {
        setStatus(actionEl.getAttribute('data-status'));
      } else if (action === 'stage') {
        setStage(actionEl.getAttribute('data-stage'));
      } else if (action === 'month') {
        state.month = Number(actionEl.getAttribute('data-month'));
        persist();
        renderChecklist();
        renderSummary();
      } else if (action === 'quarter') {
        state.quarter = actionEl.getAttribute('data-quarter');
        persist();
        renderQuarterly();
      } else if (action === 'open-profile') {
        openProfile();
      } else if (action === 'report-ack') {
        var rid = actionEl.getAttribute('data-report-id');
        state.reports = state.reports.map(function (r) {
          if (r.id === rid) r.acknowledged = !r.acknowledged;
          return r;
        });
        persist();
        renderReports();
      } else if (action === 'report-del') {
        var did = actionEl.getAttribute('data-report-id');
        state.reports = state.reports.filter(function (r) {
          return r.id !== did;
        });
        persist();
        renderReports();
        toast('제보를 삭제했습니다.');
      }
    });

    document.addEventListener('change', function (e) {
      var check = e.target.closest('[data-check-id]');
      if (check) {
        state.checks[check.getAttribute('data-check-id')] = check.checked;
        persist();
        renderChecklist();
        renderSummary();
        return;
      }
      var doc = e.target.closest('[data-doc-key]');
      if (doc) {
        state.docs[doc.getAttribute('data-doc-key')] = doc.checked;
        persist();
        var label = doc.closest('.doc-item');
        if (label) label.classList.toggle('done', doc.checked);
        var counter = $('docCount');
        if (counter) {
          var pid = doc.getAttribute('data-doc-key').split(':')[0];
          var p = findPolicy(pid);
          if (p) {
            var done = p.docs.filter(function (_, idx) {
              return !!state.docs[p.id + ':' + idx];
            }).length;
            counter.textContent = done + '/' + p.docs.length;
          }
        }
        renderRoadmap();
        renderSaved();
        return;
      }
      var statusSel = e.target.closest('[data-status-id]');
      if (statusSel && statusSel.tagName === 'SELECT') {
        setSavedStatus(statusSel.getAttribute('data-status-id'), statusSel.value);
        return;
      }
      var memo = e.target.closest('[data-memo-id]');
      if (memo) {
        setMemo(memo.getAttribute('data-memo-id'), memo.value);
        return;
      }
      if (e.target.name === 'status') {
        updateDateHints();
      }
      if (['moveInDate', 'contractEndYear', 'contractEndMonth', 'auctionEnd', 'depositSelect'].indexOf(e.target.id) !== -1) {
        if (e.target.id === 'moveInDate') state.moveIn = e.target.value;
        if (e.target.id === 'contractEndYear') state.contractEndYear = e.target.value;
        if (e.target.id === 'contractEndMonth') state.contractEndMonth = e.target.value;
        if (e.target.id === 'auctionEnd') state.auctionEnd = e.target.value;
        if (e.target.id === 'depositSelect') state.deposit = e.target.value;
        updateDepositHint();
        updateDateHints();
      }
      if (e.target.id === 'youthSelect') {
        state.youth = e.target.value;
        updateYouthHint();
      }
      if (e.target.id === 'birthYear') {
        state.birthYear = e.target.value;
        updateYouthHint();
      }
    });

    $('searchInput').addEventListener('input', function (e) {
      state.search = e.target.value;
      renderRoadmap();
      renderSummary();
    });

    $('resetFiltersBtn').addEventListener('click', function () {
      state.stage = 'all';
      state.search = '';
      $('searchInput').value = '';
      updateStagePills();
      persist();
      renderRoadmap();
      renderSummary();
      toast('필터를 초기화했습니다.');
    });

    $('regionChip').addEventListener('click', openProfile);
    $('openFilterBtn').addEventListener('click', openProfile);
    $('closeProfileSheet').addEventListener('click', function () {
      closeSheet($('profileSheet'));
    });
    $('applyProfileBtn').addEventListener('click', applyProfile);
    $('clearProfileBtn').addEventListener('click', clearProfile);

    $('closeDetailSheet').addEventListener('click', function () {
      closeSheet($('detailSheet'));
    });
    $('openReportBtn').addEventListener('click', openReport);
    $('openReportBtn2').addEventListener('click', openReport);
    $('closeReportSheet').addEventListener('click', function () {
      closeSheet($('reportSheet'));
    });
    $('cancelReportBtn').addEventListener('click', function () {
      closeSheet($('reportSheet'));
    });
    $('reportForm').addEventListener('submit', reportSubmit);

    $('clearSavedBtn').addEventListener('click', function () {
      if (!Object.keys(state.saved).length) {
        toast('비울 관심 정책이 없습니다.');
        return;
      }
      if (!window.confirm('저장한 관심 정책과 상태·메모를 모두 지울까요? 되돌릴 수 없습니다.')) return;
      state.saved = {};
      persist();
      renderSaved();
      renderRoadmap();
      updateBadges();
      toast('관심 정책을 모두 비웠습니다.');
    });

    ['profileSheet', 'detailSheet', 'reportSheet'].forEach(function (id) {
      $(id).addEventListener('click', function (e) {
        if (e.target === $(id)) closeSheet($(id));
      });
      $(id).addEventListener('keydown', trapFocus);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      ['reportSheet', 'detailSheet', 'profileSheet'].forEach(function (id) {
        if (!$(id).hidden) closeSheet($(id));
      });
    });
  }

  // ── 전체 렌더 ───────────────────────────────────────────────
  function renderAll() {
    updateChip();
    updateStatusButtons();
    renderStagePills();
    renderRoadmap();
    renderSummary();
    renderGolden();
    renderChecklist();
    renderSaved();
    updateBadges();
  }

  function init() {
    loadState();
    $('quarterBadge').textContent = META.currentQuarter;
    var expectedQuarter = String(THIS_YEAR) + ' ' + CURRENT_QUARTER_KEY;
    if (expectedQuarter !== META.currentQuarter) {
      $('quarterBadge').textContent = META.currentQuarter + ' 갱신 필요';
      $('quarterBadge').setAttribute(
        'title',
        '오늘은 ' + expectedQuarter + '입니다. data/meta.js의 기준 분기를 갱신하세요.'
      );
    }
    $('lastReviewed').textContent = formatDate(META.lastReviewedAt);
    $('nextReview').textContent = formatDate(META.nextReviewAt);

    initProfileSelects();
    $('policyNames').innerHTML = POLICIES.map(function (p) {
      return '<option value="' + esc(p.name) + '"></option>';
    }).join('');

    renderAll();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // 헤드리스 검증에서 내부 상태를 읽을 수 있게 최소한만 노출합니다.
  window.__JUGEOCARE_APP__ = {
    state: state,
    list: getFilteredPolicies,
    golden: goldenList,
    smallTenant: smallTenantInfo,
    expected: expectedSupport
  };
})();
