/**
 * 나라사랑케어 — 앱 로직
 * 의존성 없음. 데이터는 data/*.js가 window.NARASARANG에 담아 둔 전역 객체에서 읽습니다.
 * 네 구분(입영예정 / 현역 / 전역·제대군인 / 국가보훈 대상·가족)을 한 화면에서 전환하며,
 * 입영일·전역일·출생연도에서 남은 기한(D-day)을 계산해 보여 줍니다.
 */
(function () {
  'use strict';

  var NS = window.NARASARANG || {};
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

  var STORAGE_KEY = 'narasarangcare.v1';
  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];
  var TYPE_LABEL = {};
  META.types.forEach(function (t) {
    TYPE_LABEL[t.id] = t.label;
  });

  // ── 상태 ────────────────────────────────────────────────────
  var state = {
    tab: 'roadmap',
    type: 'serving',
    category: 'all',
    region: 'seoul',
    search: '',
    enlistDate: '',
    corpsEnlist: 'army',
    servingEnlistDate: '',
    servingDischargeDate: '',
    corpsServing: 'army',
    dischargeDate: '',
    serviceType: 'duty',
    meritType: 'veteran_self',
    birthYearMerit: '',
    birthMonthMerit: '',
    month: CURRENT_MONTH,
    quarter: CURRENT_QUARTER_ENTRY ? CURRENT_QUARTER_ENTRY.quarter : META.currentQuarter,
    saved: {},
    checks: {},
    docs: {},
    reports: []
  };

  var STRING_KEYS = [
    'type',
    'category',
    'region',
    'search',
    'enlistDate',
    'corpsEnlist',
    'servingEnlistDate',
    'servingDischargeDate',
    'corpsServing',
    'dischargeDate',
    'serviceType',
    'meritType',
    'birthYearMerit',
    'birthMonthMerit'
  ];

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
      STRING_KEYS.forEach(function (key) {
        if (typeof saved[key] === 'string') state[key] = saved[key];
      });
      var typeIds = META.types.map(function (t) {
        return t.id;
      });
      if (typeIds.indexOf(state.type) === -1) state.type = 'serving';
      var regionIds = META.regions.map(function (r) {
        return r.id;
      });
      if (regionIds.indexOf(state.region) === -1) state.region = 'seoul';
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
    var payload = {
      type: state.type,
      category: state.category,
      region: state.region,
      search: state.search,
      enlistDate: state.enlistDate,
      corpsEnlist: state.corpsEnlist,
      servingEnlistDate: state.servingEnlistDate,
      servingDischargeDate: state.servingDischargeDate,
      corpsServing: state.corpsServing,
      dischargeDate: state.dischargeDate,
      serviceType: state.serviceType,
      meritType: state.meritType,
      birthYearMerit: state.birthYearMerit,
      birthMonthMerit: state.birthMonthMerit,
      month: state.month,
      quarter: state.quarter,
      saved: state.saved,
      checks: state.checks,
      docs: state.docs,
      reports: state.reports
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      /* 저장 실패는 조용히 무시(사생활 모드) */
    }
  }

  var toastTimer = null;
  function toast(message) {
    var el = $('toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.hidden = true;
    }, 2400);
  }

  // ── 공통 헬퍼 ───────────────────────────────────────────────
  function findPolicy(id) {
    for (var i = 0; i < POLICIES.length; i += 1) {
      if (POLICIES[i].id === id) return POLICIES[i];
    }
    return null;
  }

  function formatDate(iso) {
    if (!iso) return '';
    return String(iso).slice(0, 10).replace(/-/g, '.');
  }

  function won(n) {
    if (n == null || isNaN(n)) return '';
    var num = Math.round(Number(n));
    if (num >= 100000000) {
      var eok = num / 100000000;
      return (eok % 1 === 0 ? eok : eok.toFixed(1)) + '억 원';
    }
    if (num >= 10000) {
      var man = Math.round(num / 10000);
      return man.toLocaleString('ko-KR') + '만 원';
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
    var r = regionEntry(state.region);
    return r ? r.label : '전국';
  }

  function typeLabel(id) {
    return TYPE_LABEL[id] || '공통';
  }

  function serviceTypeEntry(id) {
    for (var i = 0; i < META.serviceTypes.length; i += 1) {
      if (META.serviceTypes[i].id === id) return META.serviceTypes[i];
    }
    return META.serviceTypes[0];
  }

  function meritTypeEntry(id) {
    for (var i = 0; i < META.meritTypes.length; i += 1) {
      if (META.meritTypes[i].id === id) return META.meritTypes[i];
    }
    return META.meritTypes[0];
  }

  function corpsEntry(id) {
    for (var i = 0; i < META.serviceCorps.length; i += 1) {
      if (META.serviceCorps[i].id === id) return META.serviceCorps[i];
    }
    return META.serviceCorps[0];
  }

  function timingClass(type) {
    if (type === 'deadline') return 'timing-deadline';
    if (type === 'urgent') return 'timing-urgent';
    if (type === 'transition') return 'timing-transition';
    return 'timing-always';
  }

  // ── 날짜 계산 ───────────────────────────────────────────────
  function parseISO(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ''));
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  function todayStart() {
    return new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
  }

  function daysBetween(from, to) {
    return Math.round((to.getTime() - from.getTime()) / 86400000);
  }

  function monthIndex(year, month) {
    return Number(year) * 12 + (Number(month) - 1);
  }

  function addMonths(date, months) {
    var d = new Date(date.getFullYear(), date.getMonth() + months, date.getDate());
    return d;
  }

  function monthsSince(date) {
    if (!date) return null;
    return monthIndex(TODAY.getFullYear(), CURRENT_MONTH) - monthIndex(date.getFullYear(), date.getMonth() + 1);
  }

  function daysUntilEnlist() {
    var d = parseISO(state.enlistDate);
    if (!d) return null;
    return daysBetween(todayStart(), d);
  }

  function dischargeDateInput() {
    if (state.type === 'serving') return parseISO(state.servingDischargeDate);
    if (state.type === 'discharged') return parseISO(state.dischargeDate);
    return null;
  }

  function daysUntilDischarge() {
    var d = dischargeDateInput();
    if (!d) return null;
    return daysBetween(todayStart(), d);
  }

  function expectedDischargeDate() {
    var d = parseISO(state.enlistDate);
    if (!d) return null;
    var corps = corpsEntry(state.corpsEnlist);
    return addMonths(d, corps.months);
  }

  function monthsSinceDischarge() {
    return monthsSince(dischargeDateInput());
  }

  function myServiceYears() {
    if (state.type === 'discharged' || state.type === 'serving') return serviceTypeEntry(state.serviceType).minYears;
    return 0;
  }

  function monthsUntilAge(target) {
    if (!state.birthYearMerit) return null;
    var y = Number(state.birthYearMerit);
    var m = Number(state.birthMonthMerit) || 1;
    return monthIndex(y + target, m) - monthIndex(THIS_YEAR, CURRENT_MONTH);
  }

  function calcAge() {
    if (!state.birthYearMerit) return null;
    var y = Number(state.birthYearMerit);
    var m = Number(state.birthMonthMerit) || 1;
    var age = THIS_YEAR - y;
    if (CURRENT_MONTH < m) age -= 1;
    return age < 0 ? 0 : age;
  }

  /** 상단 요약에 쓰는 내 단계 문구 */
  function phaseLabel() {
    if (state.type === 'enlist') {
      var d = daysUntilEnlist();
      return d == null ? '입영일 미입력' : d >= 0 ? '입영 D-' + d : '입영일 지남';
    }
    if (state.type === 'serving') {
      var dd = daysUntilDischarge();
      return dd == null ? '전역일 미입력' : dd >= 0 ? '전역 D-' + dd : '전역일 지남';
    }
    if (state.type === 'discharged') {
      var m = monthsSinceDischarge();
      if (m == null) return '전역일 미입력';
      return m >= 0 ? '전역 ' + m + '개월' : '전역 예정';
    }
    return meritTypeEntry(state.meritType).label;
  }

  function hasProfile() {
    if (state.type === 'enlist') return !!state.enlistDate;
    if (state.type === 'serving') return !!state.servingDischargeDate;
    if (state.type === 'discharged') return !!state.dischargeDate;
    return true;
  }

  // ── 필터 ────────────────────────────────────────────────────
  function searchHaystack(p) {
    var parts = [p.name, p.summary, p.benefit, p.eligibility, p.channel, p.timing, (p.categories || []).join(' ')];
    (p.docs || []).forEach(function (d) {
      parts.push(d.label, d.note || '');
    });
    (p.overlap || []).forEach(function (t) {
      parts.push(t);
    });
    (p.rules || []).forEach(function (r) {
      parts.push(r);
    });
    return parts.join(' ').toLowerCase();
  }

  function matchesService(p) {
    if (p.minServiceYears == null) return true;
    if (state.type !== 'discharged' && state.type !== 'serving') return true;
    var mine = myServiceYears();
    if (p.pensionExcluded && mine >= 20) return false;
    return mine >= p.minServiceYears;
  }

  function getFilteredPolicies() {
    var q = state.search.trim().toLowerCase();
    return POLICIES.filter(function (p) {
      if ((p.stages || []).indexOf(state.type) === -1) return false;
      if (!matchesService(p)) return false;
      if (state.category !== 'all' && (p.categories || []).indexOf(state.category) === -1) return false;
      if (q && searchHaystack(p).indexOf(q) === -1) return false;
      return true;
    });
  }

  // ── 기한 계산 ───────────────────────────────────────────────
  function goldenList() {
    var out = [];
    var svc = myServiceYears();
    META.goldenTimes.forEach(function (g) {
      if ((g.types || []).indexOf(state.type) === -1) return;
      if (g.minServiceYears != null && svc < g.minServiceYears) return;
      var remaining = null;
      var unit = 'months';
      var basis = '';
      if (g.anchor === 'enlist') {
        remaining = daysUntilEnlist();
        unit = 'days';
        if (remaining == null) return;
        basis = '입영일 ' + formatDate(state.enlistDate);
      } else if (g.anchor === 'discharge') {
        remaining = daysUntilDischarge();
        unit = 'days';
        if (remaining == null) return;
        basis = '전역일 ' + formatDate(state.type === 'serving' ? state.servingDischargeDate : state.dischargeDate);
      } else if (g.anchor === 'sinceDischarge') {
        remaining = monthsSinceDischarge();
        if (remaining == null) return;
        remaining = g.limit - remaining;
        basis = '전역 ' + Math.max(0, g.limit - remaining) + '개월 경과';
      } else if (g.anchor === 'age') {
        remaining = monthsUntilAge(g.target);
        if (remaining == null) return;
        basis = '만 ' + (calcAge() == null ? '?' : calcAge()) + '세';
      } else {
        basis = '상시';
      }
      var warn = unit === 'days' ? g.warnDays || 14 : 2;
      out.push({
        item: g,
        remaining: remaining,
        unit: unit,
        basis: basis,
        status: remaining == null ? 'info' : remaining < 0 ? 'over' : remaining <= warn ? 'soon' : 'ok'
      });
    });

    out.sort(function (a, b) {
      var rank = function (e) {
        return e.status === 'info' ? 2 : e.status === 'over' ? 1 : 0;
      };
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      if (a.status === 'info') return 0;
      if (a.status === 'over') return b.remaining - a.remaining;
      return a.remaining - b.remaining;
    });
    return out;
  }

  function ddayText(entry) {
    var r = entry.remaining;
    if (r == null) return '상시';
    if (entry.unit === 'days') {
      if (r < 0) return '지남';
      if (r === 0) return 'D-day';
      return 'D-' + r;
    }
    if (r < 0) return '지남';
    if (r === 0) return '이번 달';
    if (r >= 12) {
      var y = Math.floor(r / 12);
      var m = r % 12;
      return y + '년' + (m ? ' ' + m + '개월' : '') + ' 남음';
    }
    return 'D-' + r + '개월';
  }

  // ── 렌더: 요약 바 ──────────────────────────────────────────
  function policyAmountText(p) {
    var s = p.support || {};
    if (s.monthly) return '월 ' + won(s.monthly) + (s.months ? ' × ' + s.months + '개월' : '');
    if (s.once) return '일시 ' + won(s.once);
    if (s.label) return s.label;
    return '지원 내용 확인';
  }

  function shortName(name) {
    var base = String(name || '').split('(')[0].trim();
    return base.length > 16 ? base.slice(0, 15) + '…' : base;
  }

  function shortAmount(p) {
    var s = p.support || {};
    if (s.monthly) return '월 ' + won(s.monthly);
    if (s.once) return '일시 ' + won(s.once);
    return '';
  }

  function renderSummary() {
    var list = getFilteredPolicies();
    var countEl = $('summaryCount');
    countEl.innerHTML = '맞춤 정책 <strong>' + esc(String(list.length)) + '</strong>건';
    countEl.setAttribute('aria-live', 'polite');

    var items = checklistItems(state.month);
    var done = items.filter(function (it) {
      return !!state.checks[it.id];
    }).length;
    $('summaryProgress').textContent = state.month + '월 ' + done + '/' + items.length;

    var maxMonthly = 0;
    var maxOnce = 0;
    list.forEach(function (p) {
      var s = p.support || {};
      if (s.monthly && s.monthly > maxMonthly) maxMonthly = s.monthly;
      if (s.once && s.once > maxOnce) maxOnce = s.once;
    });

    var estimateEl = $('summaryEstimate');
    if (!hasProfile()) {
      estimateEl.className = 'summary-estimate muted';
      estimateEl.innerHTML = '내 ' + (state.type === 'merit' ? '보훈 유형' : '시점') + '을 넣으면 남은 기한과 받을 지원을 계산합니다.';
    } else if (!maxMonthly && !maxOnce) {
      estimateEl.className = 'summary-estimate muted';
      estimateEl.innerHTML = '확인된 정책 ' + list.length + '건 · 금액은 카드에서 확인하세요.';
    } else {
      estimateEl.className = 'summary-estimate';
      var bits = [];
      if (maxMonthly) bits.push('월 최대 <span class="num">' + esc(won(maxMonthly)) + '</span>');
      if (maxOnce) bits.push('일시 최대 <span class="num">' + esc(won(maxOnce)) + '</span>');
      estimateEl.innerHTML = bits.join(' · ') + ' <span style="font-weight:600;color:var(--muted)">(제도별 최대)</span>';
    }

    var chips = [typeLabel(state.type), phaseLabel(), regionLabel()];
    list
      .slice()
      .sort(function (a, b) {
        var sa = a.support || {};
        var sb = b.support || {};
        var amtA = (sa.monthly || 0) * (sa.months || 1) + (sa.once || 0);
        var amtB = (sb.monthly || 0) * (sb.months || 1) + (sb.once || 0);
        return amtB - amtA;
      })
      .slice(0, 3)
      .forEach(function (p) {
        var amt = shortAmount(p) || (p.support && p.support.label) || '';
        chips.push(shortName(p.name) + (amt ? ' ' + amt : ''));
      });

    $('summaryChips').innerHTML = chips
      .filter(function (c) {
        return !!c;
      })
      .map(function (c) {
        return '<span class="mini-chip">' + esc(c) + '</span>';
      })
      .join('');
  }

  // ── 렌더: 기한 배너 ────────────────────────────────────────
  function renderGolden() {
    var host = $('goldenBanner');
    var list = goldenList();

    if (!list.length) {
      var fallback = {
        enlist: {
          head: '입영일을 넣으면 남은 날을 계산합니다',
          title: '입영 전 3종 세팅 · 적금은 입영 직후 가입',
          detail: '급여은행·나라사랑카드·적금 가입자격확인서를 입영 전에 준비하면 훈련소 첫 주에 할 일이 줄어듭니다.',
          id: 'pre_enlist'
        },
        serving: {
          head: '전역일을 넣으면 남은 복무와 기한을 계산합니다',
          title: '전역일 = 적금 만기일 · 전역 후 6개월이 승부처',
          detail: '전역일을 넣으면 적금 만기, 학자금 이자면제 종료, 5년 이상 복무자의 전직지원금 기한을 함께 계산합니다.',
          id: 'soldier_savings'
        },
        discharged: {
          head: '전역일과 복무 형태를 넣으면 남은 기한을 계산합니다',
          title: '전직지원금 6개월 · 교육비 3년 · 예비군 1년차',
          detail: '전역일을 넣으면 전직지원금(6개월), 직업능력개발 교육비(3년), 예비군 1년차, 배움카드 5년을 함께 계산합니다.',
          id: 'veteran_job_fund'
        },
        merit: {
          head: '보훈 대상 유형을 넣으면 맞는 지원을 추립니다',
          title: '등록은 신청한 달부터 · 배우자 생계지원금 신설',
          detail: '국가유공자·참전유공자 등록, 보훈급여금, 의료 감면, 교육·취업·주거 지원을 한 번에 확인하세요.',
          id: 'merit_register'
        }
      }[state.type] || {
        head: '내 상태를 넣으면 기한을 계산합니다',
        title: '구분과 시점을 넣어 주세요',
        detail: '입영일·전역일·보훈 유형을 넣으면 지금 챙길 정책과 남은 기한을 계산합니다.',
        id: 'soldier_savings'
      };
      host.innerHTML =
        '<div class="transition-banner"><div class="transition-head">' +
        esc(fallback.head) +
        '</div><p class="transition-title">' +
        esc(fallback.title) +
        '</p><p class="transition-detail">' +
        esc(fallback.detail) +
        '</p><div class="transition-links"><button type="button" class="link-chip" data-action="open-profile">내 상태 설정</button>' +
        '<button type="button" class="link-chip" data-action="detail" data-id="' +
        esc(fallback.id) +
        '">기준 보기</button></div></div>';
      return;
    }

    var first = list[0];
    var g = first.item;
    var cls = 'transition-banner' + (first.status === 'soon' || first.status === 'over' ? ' now' : '');
    var head =
      first.status === 'over' ? '기한이 지났습니다' : first.status === 'soon' ? '지금이 마지막 구간' : first.status === 'info' ? '상시 챙길 일' : '놓치면 안 되는 기한';
    var html = '';
    html += '<div class="' + cls + '">';
    html += '<div class="transition-head-row"><div class="transition-head">' + esc(head + ' · ' + first.basis) + '</div>';
    html += '<span class="dday ' + (first.status === 'over' ? 'over' : first.status === 'soon' ? 'warn' : '') + '">' + esc(ddayText(first)) + '</span></div>';
    html += '<p class="transition-title">' + esc(g.title) + '</p>';
    html += '<p class="transition-detail">' + esc(g.detail) + '</p>';
    html += '<div class="transition-links">';
    (g.policyIds || []).forEach(function (id) {
      var p = findPolicy(id);
      if (p) {
        html += '<button type="button" class="link-chip" data-action="detail" data-id="' + esc(id) + '">' + esc(p.name) + '</button>';
      }
    });
    html += '<button type="button" class="link-chip" data-action="open-profile">내 상태 수정</button>';
    html += '</div></div>';

    var rest = list.slice(1);
    if (rest.length) {
      html += '<div class="panel golden-rest" style="margin:10px 16px 0"><div class="panel-head"><div><h2>다음 기한</h2><p>앞으로 챙길 순서입니다.</p></div></div><ul class="update-list">';
      rest.forEach(function (entry) {
        html += '<li>' + esc(entry.item.title) + ' — <b>' + esc(ddayText(entry)) + '</b>' + (entry.basis ? ' <span class="verified">' + esc(entry.basis) + '</span>' : '') + '</li>';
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
    var cats = (p.categories || [])
      .map(function (id) {
        for (var i = 0; i < META.categories.length; i += 1) {
          if (META.categories[i].id === id) return META.categories[i].label;
        }
        return id;
      })
      .join(' · ');
    html += '<p class="tagline">' + esc(cats) + '</p></div>';
    html += '<p class="summary">' + esc(p.summary) + '</p>';

    var amount = shortAmount(p);
    if (amount) {
      html += '<div class="detail-amount"><span class="amount-chip"><b>' + esc(amount) + '</b>';
      if (p.support && p.support.months && p.support.monthly) html += '<span>· ' + esc(p.support.months + '개월') + '</span>';
      html += '</span></div>';
    }

    if (options.showStatus && isSaved) {
      html += '<div class="status-line"><span class="status-badge status-' + esc(savedEntry.status || '준비중') + '">' + esc(savedEntry.status || '준비중') + '</span>';
      if (savedEntry.memo) html += '<span class="verified">메모 있음</span>';
      html += '</div>';
      html += '<div class="field" style="margin:0">';
      html += '<label for="status-' + esc(p.id) + '">내 진행 상태</label>';
      html += '<select id="status-' + esc(p.id) + '" data-status-id="' + esc(p.id) + '">';
      STATUSES.forEach(function (s) {
        html += '<option value="' + esc(s) + '"' + (s === (savedEntry.status || '준비중') ? ' selected' : '') + '>' + esc(s) + '</option>';
      });
      html += '</select></div>';
      html += '<div class="field" style="margin:0">';
      html += '<label for="memo-' + esc(p.id) + '">한 줄 메모</label>';
      html +=
        '<input id="memo-' +
        esc(p.id) +
        '" type="text" maxlength="80" data-memo-id="' +
        esc(p.id) +
        '" value="' +
        esc(savedEntry.memo || '') +
        '" placeholder="예: 1/12 보훈청 접수, 2월 심사" />';
      html += '</div>';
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
    if (head) head.textContent = typeLabel(state.type) + ' 정책 ' + list.length + '건';
    var grid = $('policyGrid');
    if (!list.length) {
      grid.innerHTML =
        '<div class="empty"><p>선택한 조건에 맞는 정책이 없습니다.</p><span>분야 필터를 넓히거나 다른 구분을 눌러 보세요.</span></div>';
    } else {
      grid.innerHTML = list
        .map(function (p) {
          return cardHTML(p, {});
        })
        .join('');
    }
  }

  function renderCategoryPills() {
    var wrap = $('categoryPills');
    var html =
      '<button type="button" class="pill" data-action="category" data-category="all" aria-pressed="' +
      (state.category === 'all') +
      '">전체</button>';
    META.categories.forEach(function (c) {
      html +=
        '<button type="button" class="pill" data-action="category" data-category="' +
        esc(c.id) +
        '" aria-pressed="' +
        (state.category === c.id) +
        '">' +
        esc(c.label) +
        '</button>';
    });
    wrap.innerHTML = html;
  }

  function updateCategoryPillState() {
    qsa('#categoryPills .pill').forEach(function (pill) {
      pill.setAttribute('aria-pressed', pill.getAttribute('data-category') === state.category ? 'true' : 'false');
    });
  }

  function updateTypeButtons() {
    qsa('.track-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-type') === state.type ? 'true' : 'false');
    });
  }

  function updateRegionChip() {
    $('regionChipText').textContent = regionLabel();
    $('regionChip').setAttribute('aria-label', '내 상태 열기. 현재 ' + typeLabel(state.type) + ', ' + regionLabel());
    $('brandSub').textContent = typeLabel(state.type) + ' · ' + regionLabel();
  }

  // ── 렌더: 체크리스트 ────────────────────────────────────────
  function checklistItems(month) {
    var all = CHECKLISTS[month] || [];
    return all.filter(function (it) {
      return (it.stages || []).indexOf('all') !== -1 || (it.stages || []).indexOf(state.type) !== -1;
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
    $('checklistScope').textContent = typeLabel(state.type) + '에 맞는 항목만 보여 줍니다.';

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
      html += '<span class="push-app">나라사랑케어 알림</span></div>';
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
  var lastFocus = null;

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

  function initProfileFields() {
    var months = [];
    for (var m = 1; m <= 12; m += 1) months.push({ value: m, label: m + '월' });

    fillSelect(
      $('corpsEnlist'),
      META.serviceCorps.map(function (c) {
        return { value: c.id, label: c.label + '(' + c.months + '개월)' };
      }),
      state.corpsEnlist
    );
    fillSelect(
      $('corpsServing'),
      META.serviceCorps.map(function (c) {
        return { value: c.id, label: c.label + '(' + c.months + '개월)' };
      }),
      state.corpsServing
    );
    fillSelect(
      $('serviceType'),
      META.serviceTypes.map(function (s) {
        return { value: s.id, label: s.label };
      }),
      state.serviceType
    );
    fillSelect(
      $('meritType'),
      META.meritTypes.map(function (t) {
        return { value: t.id, label: t.label + ' · ' + t.note };
      }),
      state.meritType
    );
    fillSelect(
      $('regionSelect'),
      META.regions.map(function (r) {
        return { value: r.id, label: r.label };
      }),
      state.region
    );

    var birthYears = [];
    for (var by = THIS_YEAR - 10; by >= 1930; by -= 1) birthYears.push({ value: by, label: by + '년' });
    fillSelect($('birthYearMerit'), birthYears, state.birthYearMerit, '선택 안 함');
    fillSelect($('birthMonthMerit'), months, state.birthMonthMerit, '선택 안 함');

    $('enlistDate').value = state.enlistDate;
    $('servingEnlistDate').value = state.servingEnlistDate;
    $('servingDischargeDate').value = state.servingDischargeDate;
    $('dischargeDate').value = state.dischargeDate;

    $('typeRadioEnlist').checked = state.type === 'enlist';
    $('typeRadioServing').checked = state.type === 'serving';
    $('typeRadioDischarged').checked = state.type === 'discharged';
    $('typeRadioMerit').checked = state.type === 'merit';
    syncProfileFields();
    updateHints();
  }

  function syncProfileFields() {
    $('enlistFields').hidden = state.type !== 'enlist';
    $('servingFields').hidden = state.type !== 'serving';
    $('dischargedFields').hidden = state.type !== 'discharged';
    $('meritFields').hidden = state.type !== 'merit';
  }

  function updateHints() {
    var enlistHint = $('enlistHint');
    var d = daysUntilEnlist();
    var expect = expectedDischargeDate();
    if (d == null) {
      enlistHint.textContent = '입영일을 넣으면 입영까지 남은 날과 적금 가입 시점을 계산합니다.';
    } else if (d >= 0) {
      enlistHint.textContent =
        '입영까지 D-' + d + (expect ? ' · 예상 전역일 ' + formatDate(toISO(expect)) : '') + ' · 적금 만기는 예상 전역일로 고정됩니다.';
    } else {
      enlistHint.textContent = '입영일이 지났습니다. 현역 복무 중 구분으로 바꾸면 전역일 기준으로 계산합니다.';
    }

    var servingHint = $('servingHint');
    var dd = daysUntilDischarge();
    if (dd == null) {
      servingHint.textContent = '전역일을 넣으면 적금 만기·전역 후 6개월 기한을 계산합니다.';
    } else if (dd >= 0) {
      servingHint.textContent = '전역까지 D-' + dd + ' · 적금 만기일이 이 날입니다. 전역 후 6개월 안에 전직지원금 신청(5년 이상).';
    } else {
      servingHint.textContent = '전역일이 지났습니다. 전역·제대군인 구분으로 바꾸면 전역 후 기한을 계산합니다.';
    }

    var dischargeHint = $('dischargeHint');
    var ms = monthsSinceDischarge();
    if (ms == null) {
      dischargeHint.textContent = '전역일을 넣으면 전역 후 6개월·3년 기한을 계산합니다.';
    } else if (ms >= 0) {
      dischargeHint.textContent =
        '전역 ' + ms + '개월 경과 · 전직지원금(6개월) ' + (ms <= 6 ? '신청 가능 구간' : '기한 지남') + ' · 교육비(3년) ' + (ms <= 36 ? '신청 가능' : '기한 지남');
    } else {
      dischargeHint.textContent = '전역 예정일이 미래로 잡혀 있습니다. 예정일이면 그대로 두어도 됩니다.';
    }
  }

  function toISO(date) {
    var mm = String(date.getMonth() + 1).padStart(2, '0');
    var dd = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + mm + '-' + dd;
  }

  function openProfile() {
    initProfileFields();
    openSheet($('profileSheet'), '#typeRadioEnlist');
  }

  function applyProfile() {
    if ($('typeRadioEnlist').checked) state.type = 'enlist';
    else if ($('typeRadioServing').checked) state.type = 'serving';
    else if ($('typeRadioDischarged').checked) state.type = 'discharged';
    else state.type = 'merit';

    state.enlistDate = $('enlistDate').value;
    state.corpsEnlist = $('corpsEnlist').value;
    state.servingEnlistDate = $('servingEnlistDate').value;
    state.servingDischargeDate = $('servingDischargeDate').value;
    state.corpsServing = $('corpsServing').value;
    state.dischargeDate = $('dischargeDate').value;
    state.serviceType = $('serviceType').value;
    state.meritType = $('meritType').value;
    state.birthYearMerit = $('birthYearMerit').value;
    state.birthMonthMerit = $('birthMonthMerit').value;
    state.region = $('regionSelect').value;
    state.category = 'all';

    persist();
    closeSheet($('profileSheet'));
    renderAll();
    toast(hasProfile() ? '내 조건으로 기한을 다시 계산했습니다.' : '시점을 넣으면 기한을 계산해 드립니다.');
  }

  // ── 시트 공통 ──────────────────────────────────────────────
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

  // ── 상세 ────────────────────────────────────────────────────
  function personalNote(p) {
    if (p.id === 'pre_enlist') {
      var de = daysUntilEnlist();
      if (de != null) return de >= 0 ? '내 입영일까지 ' + de + '일 남았습니다.' : '입영일이 지났습니다. 현역 구분으로 바꿔 보세요.';
    }
    if (p.id === 'soldier_savings') {
      var corps = corpsEntry(state.type === 'serving' ? state.corpsServing : state.corpsEnlist);
      var start = state.type === 'serving' ? parseISO(state.servingEnlistDate) : parseISO(state.enlistDate);
      if (start) {
        var end = state.type === 'serving' ? parseISO(state.servingDischargeDate) : expectFrom(start, corps);
        if (end) {
          var total = 550000 * 2 * corps.months;
          return (
            corps.label + ' ' + corps.months + '개월 · 월 55만 원을 채우면 원금 ' + won(550000 * corps.months) + ' + 매칭 ' + won(550000 * corps.months) +
            ' = 약 ' + won(total) + ' (이자 별도). 만기일은 ' + formatDate(toISO(end)) + '입니다.'
          );
        }
      }
      var dd2 = daysUntilDischarge();
      if (dd2 != null && dd2 >= 0) return '내 전역일까지 D-' + dd2 + ' — 그날이 적금 만기일입니다.';
    }
    if (p.id === 'soldier_costs') {
      var st = parseISO(state.servingEnlistDate || state.enlistDate);
      if (st) {
        var ms = monthsSince(st);
        if (ms != null && ms >= 0) return '입영 ' + ms + '개월 경과 — 복무기간 이자·건보료가 면제되고 있습니다. 반영은 입영 후 1~2개월 걸릴 수 있습니다.';
      }
    }
    if (p.id === 'veteran_job_fund' || p.id === 'veteran_edu') {
      var m = monthsSinceDischarge();
      if (m != null && m >= 0) {
        if (p.id === 'veteran_job_fund') {
          var left = 6 - m;
          return left > 0 ? '전역 ' + m + '개월 경과 — 신청 기한 ' + left + '개월 남았습니다.' : '전역 ' + m + '개월 경과 — 신청 기한(6개월)이 지났습니다.';
        }
        var left3 = 36 - m;
        return left3 > 0 ? '전역 ' + m + '개월 경과 — 교육비 지원 기한 ' + left3 + '개월 남았습니다.' : '전역 후 3년이 지나 교육비 지원 대상이 아닙니다(위탁교육은 별도).';
      }
    }
    if (p.id === 'veteran_baeum') {
      var m2 = monthsSinceDischarge();
      if (m2 != null && m2 >= 0) return '전역 ' + m2 + '개월 경과 — 지금 발급받으면 ' + (60 - m2 > 0 ? 60 - m2 : 0) + '개월 뒤까지 쓸 수 있습니다(발급일 기준 5년).';
    }
    if (p.id === 'veteran_reserve') {
      var m3 = monthsSinceDischarge();
      if (m3 != null && m3 >= 0) return '전역 ' + m3 + '개월 경과 — ' + (m3 < 12 ? '내년이 예비군 1년차입니다.' : Math.floor(m3 / 12) + '년차 예비군입니다.');
    }
    if (p.id === 'merit_medical') {
      var toAge = monthsUntilAge(75);
      if (toAge != null) return toAge > 0 ? '만 75세까지 ' + toAge + '개월 남았습니다. 그 전까지는 보훈병원 감면(대상별 30~90%)을 이용하세요.' : '만 75세 이상 — 지정 위탁병원 감면(60~90%) 대상입니다.';
    }
    if (p.id === 'merit_housing') {
      var metro = ['seoul', 'busan', 'daegu', 'gwangju', 'daejeon', 'gyeonggi'].indexOf(state.region) !== -1;
      return '내 지역(' + regionLabel() + ') 기준 주택구입 한도는 ' + (metro ? '8,000만 원(특별시·광역시)' : '5,500만 원 이하(시·군)') + '입니다.';
    }
    if (p.id === 'merit_allowance' && state.meritType === 'war_veteran') {
      return '참전유공자 본인 — 참전명예수당 월 49만 원이 매월 15일에 지급됩니다.';
    }
    return '';
  }

  function expectFrom(start, corps) {
    return addMonths(start, corps.months);
  }

  function detailHTML(p) {
    var savedEntry = state.saved[p.id];
    var html = '';
    var note = personalNote(p);
    var region = regionEntry(state.region);

    html += '<p class="detail-summary">' + esc(p.summary) + '</p>';

    var amount = shortAmount(p);
    if (amount) {
      html += '<div class="detail-amount"><span class="amount-chip"><b>' + esc(amount) + '</b><span>· ' + esc((p.support && p.support.months ? p.support.months + '개월' : (p.support && p.support.label) || '지원 내용')) + '</span></span></div>';
    }

    if (note) {
      html += '<div class="callout info"><b>내 조건 기준</b>' + esc(note) + '</div>';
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

    html += '<div class="detail-block"><h4>대상·기간 한눈에</h4><dl class="kv-list">';
    html += '<div class="kv-row"><dt>대상</dt><dd>' + esc(p.eligibility) + '</dd></div>';
    html += '<div class="kv-row"><dt>신청 시기</dt><dd>' + esc(p.timing) + '</dd></div>';
    html += '<div class="kv-row"><dt>내 구분</dt><dd>' + esc((p.stages || []).map(typeLabel).join(' · ')) + '</dd></div>';
    if (p.minServiceYears != null) {
      html += '<div class="kv-row"><dt>복무 요건</dt><dd>' + esc(p.minServiceYears + '년 이상 복무') + '</dd></div>';
    }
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
      var typeLabelText = doc.type === 'required' ? '필수' : doc.type === 'conditional' ? '해당 시' : '확인';
      var typeCls = doc.type === 'required' ? 'req' : doc.type === 'conditional' ? 'cond' : 'chk';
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
        typeCls +
        '">' +
        typeLabelText +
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

    // 지역·보훈청 안내
    if (region) {
      html += '<div class="callout local"><b>' + esc(region.label) + ' 기준 안내</b>';
      html += '관할 보훈청: ' + esc(region.office) + ' · 보훈 의료: ' + esc(region.hospital) + ' · 제대군인지원센터: ' + esc(region.center) + '. ' + esc(region.note) + '</div>';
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
        '" placeholder="예: 1/12 보훈청 접수, 2월 심사" /></div>';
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
      '<span class="tag stage">' + esc((p.stages || []).map(typeLabel).join(' · ')) + '</span>';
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

  function setStatus(id, status) {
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

  function setType(type) {
    var ids = META.types.map(function (t) {
      return t.id;
    });
    if (ids.indexOf(type) === -1) return;
    state.type = type;
    state.category = 'all';
    persist();
    updateTypeButtons();
    renderCategoryPills();
    renderAll();
    toast(typeLabel(type) + ' 기준으로 바꿨습니다.');
  }

  function setCategory(category) {
    state.category = category;
    persist();
    updateCategoryPillState();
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
      } else if (action === 'status') {
        setStatus(actionEl.getAttribute('data-status-id'), actionEl.getAttribute('data-status'));
      } else if (action === 'category') {
        setCategory(actionEl.getAttribute('data-category'));
      } else if (action === 'type') {
        setType(actionEl.getAttribute('data-type'));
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
        setStatus(statusSel.getAttribute('data-status-id'), statusSel.value);
        return;
      }
      var memo = e.target.closest('[data-memo-id]');
      if (memo) {
        setMemo(memo.getAttribute('data-memo-id'), memo.value);
        return;
      }

      // 프로필 시트 안의 입력은 즉시 힌트만 갱신
      if (e.target.id === 'enlistDate') {
        state.enlistDate = e.target.value;
        updateHints();
      } else if (e.target.id === 'corpsEnlist') {
        state.corpsEnlist = e.target.value;
        updateHints();
      } else if (e.target.id === 'servingEnlistDate' || e.target.id === 'servingDischargeDate') {
        state.servingEnlistDate = $('servingEnlistDate').value;
        state.servingDischargeDate = $('servingDischargeDate').value;
        updateHints();
      } else if (e.target.id === 'corpsServing') {
        state.corpsServing = e.target.value;
        updateHints();
      } else if (e.target.id === 'dischargeDate' || e.target.id === 'serviceType') {
        state.dischargeDate = $('dischargeDate').value;
        state.serviceType = $('serviceType').value;
        updateHints();
      } else if (e.target.id === 'birthYearMerit' || e.target.id === 'birthMonthMerit') {
        state.birthYearMerit = $('birthYearMerit').value;
        state.birthMonthMerit = $('birthMonthMerit').value;
      } else if (e.target.name === 'ptype') {
        state.type = e.target.value;
        syncProfileFields();
        updateHints();
      }
    });

    // 메모는 입력 중에도 잃지 않도록 잠깐 멈추면 저장합니다(blur 시엔 change가 즉시 저장).
    var memoTimer = null;
    document.addEventListener('input', function (e) {
      var memoInput = e.target.closest('[data-memo-id]');
      if (!memoInput) return;
      var id = memoInput.getAttribute('data-memo-id');
      var value = memoInput.value;
      window.clearTimeout(memoTimer);
      memoTimer = window.setTimeout(function () {
        setMemo(id, value);
      }, 500);
    });

    $('searchInput').addEventListener('input', function (e) {
      state.search = e.target.value;
      renderRoadmap();
      renderSummary();
    });

    $('resetFiltersBtn').addEventListener('click', function () {
      state.category = 'all';
      state.search = '';
      $('searchInput').value = '';
      updateCategoryPillState();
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
    $('clearProfileBtn').addEventListener('click', function () {
      state.enlistDate = '';
      state.servingEnlistDate = '';
      state.servingDischargeDate = '';
      state.dischargeDate = '';
      state.birthYearMerit = '';
      state.birthMonthMerit = '';
      state.serviceType = 'duty';
      state.meritType = 'veteran_self';
      state.corpsEnlist = 'army';
      state.corpsServing = 'army';
      state.category = 'all';
      initProfileFields();
      persist();
      renderAll();
      toast('프로필을 지웠습니다.');
    });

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
    updateRegionChip();
    updateTypeButtons();
    renderCategoryPills();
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
      $('quarterBadge').setAttribute('title', '오늘은 ' + expectedQuarter + '입니다. data/meta.js의 기준 분기를 갱신하세요.');
    }
    $('lastReviewed').textContent = formatDate(META.lastReviewedAt);
    $('nextReview').textContent = formatDate(META.nextReviewAt);

    initProfileFields();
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
  window.__NARASARANG_APP__ = {
    state: state,
    list: getFilteredPolicies,
    golden: goldenList
  };
})();
