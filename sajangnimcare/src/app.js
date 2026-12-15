/**
 * 사장님케어 — 앱 로직
 * 의존성 없음. 데이터는 data/*.js가 window.SAJANGNIM에 담아 둔 전역 객체에서 읽습니다.
 * 네 단계(예비창업 / 영업중 / 경영위기 / 폐업·재기)를 한 화면에서 전환하며,
 * 오늘 날짜(new Date())에서 신청 창과 세무 기한의 D-day를 계산해 가장 급한 것부터 보여 줍니다.
 */
(function () {
  'use strict';

  var NS = window.SAJANGNIM || {};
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
  var TODAY_MIDNIGHT = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
  var THIS_YEAR = TODAY.getFullYear();
  var CURRENT_MONTH = TODAY.getMonth() + 1;
  var CURRENT_QUARTER_KEY = 'Q' + Math.ceil(CURRENT_MONTH / 3);
  var CURRENT_QUARTER_ENTRY =
    QUARTERS.filter(function (q) {
      return q.status === 'current';
    })[0] ||
    QUARTERS[QUARTERS.length - 1];

  var STORAGE_KEY = 'sajangnimcare.v1';
  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];
  var STAGE_LABEL = { pre: '예비창업', run: '영업중', crisis: '경영위기', close: '폐업·재기' };

  // ── 상태 ────────────────────────────────────────────────────
  var state = {
    tab: 'roadmap',
    stage: 'run',
    tenure: 'all',
    revenue: 'all',
    employees: 'all',
    region: 'seoul',
    category: 'all',
    search: '',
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
      ['stage', 'tenure', 'revenue', 'employees', 'region', 'category', 'search', 'quarter'].forEach(function (key) {
        if (typeof saved[key] === 'string') state[key] = saved[key];
      });
      if (!STAGE_LABEL[state.stage]) state.stage = 'run';
      if (typeof saved.month === 'number' && saved.month >= 1 && saved.month <= 12) state.month = saved.month;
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
          stage: state.stage,
          tenure: state.tenure,
          revenue: state.revenue,
          employees: state.employees,
          region: state.region,
          category: state.category,
          search: state.search,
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

  /** 250000 → '25만 원', 70000000 → '7,000만 원', 150000000 → '1.5억 원' */
  function won(n) {
    var num = Number(n) || 0;
    if (num >= 100000000) {
      var eok = Math.round((num / 100000000) * 10) / 10;
      return String(eok).replace(/\.0$/, '') + '억 원';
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
    return null;
  }

  function regionLabel() {
    var r = regionEntry(state.region);
    return r ? r.label : '내 지역';
  }

  function regionGroup() {
    var r = regionEntry(state.region);
    return r ? r.group : 'seoul';
  }

  function regionGroupLabel() {
    var g = regionGroup();
    for (var i = 0; i < META.regionGroups.length; i += 1) {
      if (META.regionGroups[i].id === g) return META.regionGroups[i].label;
    }
    return '내 지역';
  }

  function tenureBand(id) {
    for (var i = 0; i < META.tenureBands.length; i += 1) {
      if (META.tenureBands[i].id === id) return META.tenureBands[i];
    }
    return null;
  }

  function revenueBand(id) {
    for (var i = 0; i < META.revenueBands.length; i += 1) {
      if (META.revenueBands[i].id === id) return META.revenueBands[i];
    }
    return null;
  }

  function employeesLabel(id) {
    for (var i = 0; i < META.employeesOptions.length; i += 1) {
      if (META.employeesOptions[i].id === id) return META.employeesOptions[i].label;
    }
    return '근로자 미설정';
  }

  function stageLabel(id) {
    return STAGE_LABEL[id] || '영업중';
  }

  function timingClass(type) {
    if (type === 'deadline') return 'timing-deadline';
    if (type === 'urgent') return 'timing-urgent';
    if (type === 'transition') return 'timing-transition';
    return 'timing-always';
  }

  // ── 날짜 계산 ───────────────────────────────────────────────
  /** 주말이면 다음 월요일로 미룹니다(국세기본법 제5조와 같은 규칙). */
  function shiftWeekend(date) {
    var d = new Date(date.getTime());
    while (d.getDay() === 0 || d.getDay() === 6) {
      d.setDate(d.getDate() + 1);
    }
    return d;
  }

  /** 매년 반복되는 (월, 일)의 다음 회차 */
  function nextAnnual(month, day) {
    var candidate = shiftWeekend(new Date(THIS_YEAR, month - 1, day));
    if (candidate.getTime() < TODAY_MIDNIGHT.getTime()) {
      candidate = shiftWeekend(new Date(THIS_YEAR + 1, month - 1, day));
    }
    return candidate;
  }

  function parseDate(iso) {
    var parts = String(iso || '').split('-');
    if (parts.length < 3) return null;
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function daysBetween(target) {
    return Math.round((target.getTime() - TODAY_MIDNIGHT.getTime()) / 86400000);
  }

  function ddayText(days) {
    if (days == null) return '공고 대기';
    if (days === 0) return 'D-day';
    if (days > 0) return 'D-' + days;
    return 'D+' + Math.abs(days);
  }

  /** 신청 창 하나의 남은 일수. kind 'watch'는 null. */
  function deadlineDays(item) {
    if (item.kind === 'date') {
      var d = parseDate(item.date);
      return d ? daysBetween(d) : null;
    }
    if (item.kind === 'annual') {
      return daysBetween(nextAnnual(item.month, item.day));
    }
    return null;
  }

  function deadlineStatus(days) {
    if (days == null) return 'watch';
    if (days < 0) return 'over';
    if (days <= 14) return 'soon';
    return 'ok';
  }

  /** 내 단계에 해당하는 신청 창을 급한 순서로 */
  function deadlineList() {
    var out = [];
    META.deadlines.forEach(function (item) {
      if (!item.stages || item.stages.indexOf(state.stage) === -1) return;
      var days = deadlineDays(item);
      out.push({
        item: item,
        days: days,
        status: deadlineStatus(days),
        date: item.kind === 'date' ? parseDate(item.date) : item.kind === 'annual' ? nextAnnual(item.month, item.day) : null
      });
    });
    out.sort(function (a, b) {
      var rank = function (e) {
        return e.status === 'over' ? 2 : e.status === 'watch' ? 1 : 0;
      };
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      if (rank(a) === 1) return 0;
      if (rank(a) === 2) return b.days - a.days;
      return a.days - b.days;
    });
    return out;
  }

  /** 세무 일정 다음 회차 (모든 단계 공통으로 계산해 두고 화면에서 거릅니다) */
  function taxList() {
    return META.taxCalendar
      .filter(function (t) {
        return !t.stages || t.stages.indexOf(state.stage) !== -1;
      })
      .map(function (t) {
        var when = nextAnnual(t.month, t.day);
        return { item: t, date: when, days: daysBetween(when), status: deadlineStatus(daysBetween(when)) };
      })
      .sort(function (a, b) {
        return a.days - b.days;
      });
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
    if (p.regionNotes) {
      Object.keys(p.regionNotes).forEach(function (k) {
        parts.push(p.regionNotes[k]);
      });
    }
    return parts.join(' ').toLowerCase();
  }

  function matchesStage(p) {
    return (p.stages || []).indexOf(state.stage) !== -1;
  }

  function matchesTenure(p) {
    if (state.tenure === 'all') return true;
    var band = tenureBand(state.tenure);
    if (!band) return true;
    if (p.tenureMax != null && band.minYears >= p.tenureMax) return false;
    if (p.tenureMin != null && band.maxYears <= p.tenureMin) return false;
    return true;
  }

  function matchesRevenue(p) {
    if (state.revenue === 'all') return true;
    if (p.revenueMax == null) return true;
    var band = revenueBand(state.revenue);
    if (!band) return true;
    if (band.max == null) return false;
    return band.max <= p.revenueMax;
  }

  function matchesEmployees(p) {
    if (!p.employees || p.employees === 'any') return true;
    if (state.employees === 'all') return true;
    return p.employees === state.employees;
  }

  function matchesCategory(p) {
    if (state.category === 'all') return true;
    var filter = null;
    META.categoryFilters.forEach(function (f) {
      if (f.id === state.category) filter = f;
    });
    if (!filter) return true;
    var cats = p.categories || [];
    for (var i = 0; i < filter.match.length; i += 1) {
      if (cats.indexOf(filter.match[i]) !== -1) return true;
    }
    return false;
  }

  function getFilteredPolicies() {
    var q = state.search.trim().toLowerCase();
    return POLICIES.filter(function (p) {
      if (!matchesStage(p)) return false;
      if (!matchesTenure(p)) return false;
      if (!matchesRevenue(p)) return false;
      if (!matchesEmployees(p)) return false;
      if (!matchesCategory(p)) return false;
      if (q && searchHaystack(p).indexOf(q) === -1) return false;
      return true;
    });
  }

  // ── 금액 문구 ───────────────────────────────────────────────
  function shortAmount(p) {
    var s = p.support || {};
    var note = s.amountNote ? ' · ' + s.amountNote : '';
    if (s.kind === 'loan') {
      return '한도 ' + won(s.limit) + (s.rate ? ' · 연 ' + s.rate + '%' : note);
    }
    if (s.kind === 'monthly' && s.monthly) {
      return '월 ' + won(s.monthly) + (s.months ? ' × ' + s.months + '개월' : '') + note;
    }
    if (s.kind === 'relief') {
      return '채무 ' + won(s.limit) + '까지 조정' + note;
    }
    if (s.kind === 'deduction' || s.kind === 'service') {
      return won(s.once) + note;
    }
    if (s.kind === 'choice' || s.kind === 'once') {
      return '최대 ' + won(s.once) + note;
    }
    return '';
  }

  function amountValue(p) {
    var s = p.support || {};
    if (s.kind === 'loan') return 0;
    return Number(s.once) || (Number(s.monthly) || 0) * (Number(s.months) || 1);
  }

  function hasProfile() {
    return state.stage !== 'run' || state.tenure !== 'all' || state.revenue !== 'all' || state.employees !== 'all';
  }

  // ── 렌더: 요약 바 ──────────────────────────────────────────
  function renderSummary() {
    var list = getFilteredPolicies();
    var countEl = $('summaryCount');
    countEl.innerHTML = '맞춤 정책 <strong>' + esc(String(list.length)) + '</strong>건';
    countEl.setAttribute('aria-live', 'polite');

    var items = checklistItems(state.month);
    var done = items.filter(function (it) {
      return !!state.checks[it.id];
    }).length;
    $('summaryProgress').textContent = CURRENT_MONTH + '월 · ' + THIS_YEAR + ' Q' + Math.ceil(CURRENT_MONTH / 3);

    var maxMonthly = 0;
    var maxOnce = 0;
    var maxLoan = 0;
    list.forEach(function (p) {
      var s = p.support || {};
      if (s.kind === 'loan') {
        if ((s.limit || 0) > maxLoan) maxLoan = s.limit || 0;
        return;
      }
      if (s.monthly && s.monthly > maxMonthly) maxMonthly = s.monthly;
      if (s.once && s.once > maxOnce) maxOnce = s.once;
    });

    var estimateEl = $('summaryEstimate');
    if (!list.length) {
      estimateEl.className = 'summary-estimate muted';
      estimateEl.innerHTML = '이 조건에 맞는 정책이 없습니다. 조건을 넓히거나 다른 단계를 눌러 보세요.';
    } else if (!maxMonthly && !maxOnce && !maxLoan) {
      estimateEl.className = 'summary-estimate muted';
      estimateEl.innerHTML = '확인된 제도 ' + list.length + '건 · 금액은 카드에서 확인하세요.';
    } else {
      estimateEl.className = 'summary-estimate';
      var bits = [];
      if (maxMonthly) bits.push('월 최대 <span class="num">' + esc(won(maxMonthly)) + '</span>');
      if (maxOnce) bits.push('일시 최대 <span class="num">' + esc(won(maxOnce)) + '</span>');
      if (maxLoan) bits.push('대출 한도 <span class="num">' + esc(won(maxLoan)) + '</span>');
      estimateEl.innerHTML =
        bits.join(' · ') + ' <span style="font-weight:600;color:var(--muted)">(제도별 최대)</span>';
    }

    var chips = [];
    chips.push(stageLabel(state.stage) + ' · ' + regionLabel());
    var band = tenureBand(state.tenure);
    if (band) chips.push('업력 ' + band.label);
    var rev = revenueBand(state.revenue);
    if (rev) chips.push('연매출 ' + rev.short);
    if (state.employees !== 'all') chips.push(employeesLabel(state.employees));

    list
      .slice()
      .sort(function (a, b) {
        return amountValue(b) - amountValue(a);
      })
      .slice(0, 2)
      .forEach(function (p) {
        chips.push(p.name + ' ' + shortAmount(p).replace(/ · .*$/, ''));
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

  // ── 렌더: D-day 배너 ───────────────────────────────────────
  function policyLinks(ids) {
    var html = '';
    (ids || []).forEach(function (id) {
      var p = findPolicy(id);
      if (!p) return;
      html +=
        '<button type="button" class="link-chip" data-action="detail" data-id="' +
        esc(id) +
        '">' +
        esc(p.name) +
        '</button>';
    });
    return html;
  }

  function renderGolden() {
    var host = $('goldenBanner');
    var list = deadlineList();
    var taxes = taxList();
    var nextTax = taxes.length ? taxes[0] : null;

    var html = '';
    if (list.length) {
      var entry = list[0];
      var item = entry.item;
      var cls = 'transition-banner' + (entry.status === 'soon' || entry.status === 'over' ? ' now' : '');
      var head =
        entry.status === 'over'
          ? '기한이 지났습니다'
          : entry.status === 'soon'
            ? '지금이 마지막 구간'
            : entry.status === 'watch'
              ? '공고 대기'
              : '놓치면 안 되는 기한';
      html += '<div class="' + cls + '">';
      html +=
        '<div class="transition-head-row"><div class="transition-head">' +
        esc(head + ' · ' + stageLabel(state.stage) + (regionLabel() ? ' · ' + regionLabel() : '')) +
        '</div>';
      html +=
        '<span class="dday ' +
        (entry.status === 'over' ? 'over' : entry.status === 'soon' ? 'warn' : '') +
        '">' +
        esc(ddayText(entry.days)) +
        '</span></div>';
      html += '<p class="transition-title">' + esc(item.title) + '</p>';
      html += '<p class="transition-detail">' + esc(item.detail) + '</p>';
      if (entry.date) {
        html +=
          '<p class="transition-detail" style="font-weight:700">기한 ' +
          esc(formatDate(dateToIso(entry.date))) +
          (item.estimate ? ' (전년 일정 기준 예상)' : '') +
          '</p>';
      }
      html += '<div class="transition-links">' + policyLinks(item.policyIds);
      html += '<button type="button" class="link-chip" data-action="open-profile">내 조건 바꾸기</button></div>';
      html += '</div>';
    } else {
      html +=
        '<div class="transition-banner"><div class="transition-head">기한을 계산할 조건이 없습니다</div>' +
        '<p class="transition-title">단계를 고르면 신청 창과 세무 기한을 계산합니다</p>' +
        '<p class="transition-detail">예비창업·영업중·경영위기·폐업·재기 중 하나를 고르면 그 단계에서 놓치면 안 되는 날짜부터 보여 드립니다.</p>' +
        '<div class="transition-links"><button type="button" class="link-chip" data-action="open-profile">내 상태 설정</button></div></div>';
    }

    // 세무 일정은 배너 안에 한 줄로 붙입니다.
    if (nextTax) {
      html +=
        '<div class="tax-strip"><span class="tax-strip-label">세무</span>' +
        '<span class="tax-strip-date">' +
        esc(taxDateText(nextTax)) +
        '</span>' +
        '<span class="tax-strip-title">' +
        esc(nextTax.item.label) +
        '</span>' +
        '<span class="dday ' +
        (nextTax.status === 'soon' ? 'warn' : '') +
        '">' +
        esc(ddayText(nextTax.days)) +
        '</span></div>';
    }

    // 다음 기한 목록 (정책 2건 + 세무 2건까지)
    var rest = list.slice(1, 3);
    if (rest.length) {
      html +=
        '<div class="panel golden-rest" style="margin:10px 16px 0"><div class="panel-head"><div><h2>다음 기한</h2><p>앞으로 챙길 순서입니다.</p></div></div><ul class="update-list">';
      rest.forEach(function (e) {
        html += '<li>' + esc(e.item.title) + ' — <b>' + esc(ddayText(e.days)) + '</b></li>';
      });
      html += '</ul></div>';
    }

    host.innerHTML = html;
  }

  /** 주말 보정이 있었는지 */
  function isShifted(entry) {
    var unshifted = new Date(entry.date.getFullYear(), entry.item.month - 1, entry.item.day);
    return dateToIso(shiftWeekend(unshifted)) !== dateToIso(unshifted);
  }

  /** 목록에 쓰는 기한 문구 */
  function taxWhenText(entry) {
    var label = formatDate(dateToIso(entry.date)) + ' 마감';
    if (isShifted(entry)) {
      label += ' (원래 ' + entry.item.month + '월 ' + entry.item.day + '일이 주말·공휴일)';
    }
    return label;
  }

  function taxDateText(entry) {
    var m = entry.item.month;
    var d = entry.item.day;
    var y = entry.date.getFullYear();
    var unshifted = new Date(y, m - 1, d);
    var applied = shiftWeekend(unshifted);
    if (dateToIso(applied) === dateToIso(unshifted)) return m + '월 ' + d + '일';
    return m + '월 ' + d + '일 → ' + (applied.getMonth() + 1) + '.' + applied.getDate();
  }

  function dateToIso(d) {
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  // ── 렌더: 카드 ─────────────────────────────────────────────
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
    if ((p.stages || []).length > 1) {
      html +=
        '<span class="tag track">' +
        esc(
          p.stages
            .map(function (s) {
              return STAGE_LABEL[s];
            })
            .join(' · ')
        ) +
        '</span>';
    }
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
      html += '<div class="detail-amount"><span class="amount-chip"><b>' + esc(amount) + '</b></span></div>';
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

      html += '<div class="field" style="margin:0">';
      html += '<label for="status-' + esc(p.id) + '">내 진행 상태</label>';
      html += '<select id="status-' + esc(p.id) + '" data-status-id="' + esc(p.id) + '">';
      STATUSES.forEach(function (s) {
        html +=
          '<option value="' +
          esc(s) +
          '"' +
          (s === (savedEntry.status || '준비중') ? ' selected' : '') +
          '>' +
          esc(s) +
          '</option>';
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
        '" placeholder="예: 1/12 소진공 접수, 2월 심사" />';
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
    if (head) head.textContent = stageLabel(state.stage) + ' 정책 ' + list.length + '건';
    var grid = $('policyGrid');
    if (!list.length) {
      grid.innerHTML =
        '<div class="empty"><p>선택한 조건에 맞는 정책이 없습니다.</p><span>분야 필터를 넓히거나 다른 단계를 눌러 보세요.</span></div>';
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
    wrap.innerHTML = META.categoryFilters
      .map(function (f) {
        return (
          '<button type="button" class="pill" data-action="category" data-category="' +
          esc(f.id) +
          '" aria-pressed="' +
          (state.category === f.id) +
          '">' +
          esc(f.label) +
          '</button>'
        );
      })
      .join('');
  }

  function updateStageButtons() {
    qsa('.stage-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-stage') === state.stage ? 'true' : 'false');
    });
  }

  function updateRegionChip() {
    $('regionChipText').textContent = regionLabel();
    $('regionChip').setAttribute(
      'aria-label',
      '내 사장님 상태 열기. 현재 ' + stageLabel(state.stage) + ', ' + regionLabel()
    );
    $('brandSub').textContent = stageLabel(state.stage) + ' · ' + regionLabel();
  }

  // ── 렌더: 체크리스트 ────────────────────────────────────────
  function checklistItems(month) {
    var all = CHECKLISTS[month] || [];
    return all.filter(function (it) {
      return (it.stages || []).indexOf(state.stage) !== -1;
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
    $('checklistScope').textContent = stageLabel(state.stage) + ' 단계에 맞는 항목만 보여 줍니다.';

    var items = checklistItems(state.month);
    var container = $('monthlyChecklistContainer');
    if (!items.length) {
      container.innerHTML = '<div class="empty"><p>이 달은 등록된 항목이 없습니다.</p><span>다른 달을 선택해 보세요.</span></div>';
    } else {
      container.innerHTML = items
        .map(function (item) {
          var checked = !!state.checks[item.id];
          var links = (item.policyIds || [])
            .map(function (id) {
              return findPolicy(id);
            })
            .filter(Boolean)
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
    }

    renderTaxCalendar();
    updateBadges();
  }

  function renderTaxCalendar() {
    var host = $('taxCalendarList');
    if (!host) return;
    var list = taxList();
    host.innerHTML = list
      .map(function (e) {
        return (
          '<li><div class="tax-row"><b>' +
          esc(e.item.label) +
          '</b><span class="dday ' +
          (e.days <= 14 ? 'warn' : '') +
          '">' +
          esc(ddayText(e.days)) +
          '</span></div>' +
          '<span class="tax-when">' +
          esc(taxWhenText(e)) +
          '</span>' +
          '<span class="tax-detail">' +
          esc(e.item.detail) +
          '</span></li>'
        );
      })
      .join('');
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
      '<span class="doc-count">' +
      (entry.status === 'current' ? '현재' : entry.status === 'next' ? '예정' : '지난 분기') +
      '</span></div>';
    if (entry.reviewedAt) {
      html += '<p class="hint" style="margin-top:8px">검수일 ' + esc(formatDate(entry.reviewedAt)) + '</p>';
    }
    html += '<ul class="update-list" style="margin-top:8px">';
    entry.updates.forEach(function (u) {
      html += '<li>' + esc(u.text);
      if (u.policyIds && u.policyIds.length) {
        html += ' ' + policyLinks(u.policyIds);
      }
      html += '</li>';
    });
    html += '</ul></div>';

    html += '<div class="panel"><div class="panel-head"><div><h2>발송 알림 미리보기</h2>';
    html += '<p>' + esc(entry.label) + '에 이렇게 알려드립니다.</p></div></div>';
    entry.pushes.forEach(function (push) {
      html += '<div class="push-card"><div class="push-head"><span class="push-target">' + esc(push.target) + '</span>';
      html += '<span class="push-app">사장님케어 알림</span></div>';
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
    fillSelect(
      $('tenureSelect'),
      META.tenureBands.map(function (b) {
        return { value: b.id, label: b.label };
      }),
      state.tenure,
      '선택 안 함'
    );
    fillSelect(
      $('revenueSelect'),
      META.revenueBands.map(function (b) {
        return { value: b.id, label: b.label };
      }),
      state.revenue,
      '선택 안 함'
    );
    fillSelect(
      $('employeesSelect'),
      META.employeesOptions.map(function (o) {
        return { value: o.id, label: o.label };
      }),
      state.employees,
      '선택 안 함'
    );
    fillSelect(
      $('regionSelect'),
      META.regions.map(function (r) {
        return { value: r.id, label: r.label };
      }),
      state.region
    );

    $('stageRadioPre').checked = state.stage === 'pre';
    $('stageRadioRun').checked = state.stage === 'run';
    $('stageRadioCrisis').checked = state.stage === 'crisis';
    $('stageRadioClose').checked = state.stage === 'close';
  }

  function openProfile() {
    initProfileSelects();
    openSheet($('profileSheet'), '#stageRadioRun');
  }

  function applyProfile() {
    if ($('stageRadioPre').checked) state.stage = 'pre';
    else if ($('stageRadioCrisis').checked) state.stage = 'crisis';
    else if ($('stageRadioClose').checked) state.stage = 'close';
    else state.stage = 'run';
    state.tenure = $('tenureSelect').value || 'all';
    state.revenue = $('revenueSelect').value || 'all';
    state.employees = $('employeesSelect').value || 'all';
    state.region = $('regionSelect').value || 'seoul';
    state.category = 'all';

    persist();
    closeSheet($('profileSheet'));
    renderAll();
    toast(stageLabel(state.stage) + ' 단계로 다시 계산했습니다.');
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

  // ── 상세 ───────────────────────────────────────────────────
  /** 내 조건에서 계산되는 개인 문구 (없으면 '') */
  function personalNote(p) {
    if (p.id === 'voucher') {
      if (state.revenue === 'all') return '연매출 구간을 넣으면 대상 여부를 바로 확인할 수 있습니다(2025년 매출 1억 400만 원 미만).';
      var band = revenueBand(state.revenue);
      if (band && band.max != null && band.max <= 104000000) return '내 연매출 구간은 신청 대상입니다. 12월 31일 18시 전에 신청하세요.';
      return '내 연매출 구간은 1억 400만 원을 넘어 이 바우처 대상이 아닙니다.';
    }
    if (p.id === 'oneshot_close') {
      return '철거비는 면적이 한도를 정합니다. 전용면적 3.3㎡당 20만 원이므로 30평(약 99㎡) 이상이어야 최대 600만 원이 됩니다.';
    }
    if (p.id === 'policy_loan_general') {
      if (regionGroup() === 'noncap') return '비수도권 사업장이라 기준금리에서 0.2%p 우대가 붙습니다(4.72% → 4.52% 수준).';
      return '현재 사업장은 ' + regionGroupLabel() + '이라 지역 우대(비수도권 0.2%p)는 적용되지 않습니다.';
    }
    if (p.id === 'employment_insurance') {
      if (regionGroup() === 'seoul') return '서울은 시가 보험료의 20%를 더 돌려줘 1·2등급이면 실부담이 0원이 됩니다.';
      if (regionGroup() === 'gyeonggi') return '경기도는 1인 소상공인에게 20~30%를 분기별로 추가 지원합니다(경기도시장상권진흥원).';
      return '거주 시·군에 고용보험료 추가 지원 조례가 있는지 소상공인 부서에 확인해 보세요.';
    }
    if (p.id === 'credit_guarantee') {
      if (regionGroup() === 'seoul') return '서울은 서울신용보증재단에서 시 협약 특별자금(이차보전 1.8~2.5%p)을 함께 상담받을 수 있습니다.';
      if (regionGroup() === 'gyeonggi') return '경기·인천은 경기·인천신용보증재단의 도·시 협약 특례보증을 먼저 확인하세요.';
      return '비수도권은 시·군 특례보증(3,000만~5,000만 원)과 이차보전이 함께 나오는 경우가 많습니다.';
    }
    if (p.id === 'eitc') {
      return '장려금은 매출이 아니라 가구 합산 소득·재산으로 판정합니다. 배우자 소득과 재산(2억 4천만 원 미만)을 함께 확인하세요.';
    }
    if (p.id === 'newstart') {
      var e = null;
      deadlineList().forEach(function (d) {
        if (d.item.policyIds && d.item.policyIds.indexOf('newstart') !== -1) e = d;
      });
      if (e && e.days != null) return '신청 기한까지 ' + (e.days > 0 ? e.days + '일 남았습니다.' : '기한이 지났습니다. 콜센터(1660-1378)에 문의하세요.');
    }
    if (p.id === 'startup_support' && state.stage === 'pre') {
      return '사업자등록 전에 신청해야 합니다. 등록을 먼저 하면 이 사업 대상에서 빠집니다.';
    }
    if (p.tenureMax != null && state.tenure !== 'all') {
      var tb = tenureBand(state.tenure);
      if (tb) return '업력 ' + tb.label + ' 기준으로 대상 여부를 확인했습니다(업력 ' + p.tenureMax + '년 이내).';
    }
    return '';
  }

  function detailHTML(p) {
    var savedEntry = state.saved[p.id];
    var html = '';
    var note = personalNote(p);

    html += '<p class="detail-summary">' + esc(p.summary) + '</p>';

    var amount = shortAmount(p);
    if (amount) {
      html += '<div class="detail-amount"><span class="amount-chip"><b>' + esc(amount) + '</b></span></div>';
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
    html +=
      '<div class="kv-row"><dt>해당 단계</dt><dd>' +
      esc(
        (p.stages || [])
          .map(function (s) {
            return STAGE_LABEL[s];
          })
          .join(' · ')
      ) +
      '</dd></div>';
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

    var regionText = p.regionNotes ? p.regionNotes[regionGroup()] : '';
    if (regionText) {
      html +=
        '<div class="callout local"><b>' +
        esc(regionLabel() + '(' + regionGroupLabel() + ') 기준') +
        '</b>' +
        esc(regionText) +
        '</div>';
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
        '" placeholder="예: 1/12 소진공 접수, 2월 심사" /></div>';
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
    $('detailSub').textContent = p.eligibility;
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

  function setStage(stage) {
    if (!STAGE_LABEL[stage]) return;
    state.stage = stage;
    state.category = 'all';
    persist();
    updateStageButtons();
    renderAll();
    toast(stageLabel(stage) + ' 단계 로드맵으로 바꿨습니다.');
  }

  function setCategory(category) {
    state.category = category;
    persist();
    renderCategoryPills();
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
    var showTop = tab === 'roadmap';
    var summaryEl = document.querySelector('.summary-bar');
    if (summaryEl) summaryEl.classList.toggle('is-hidden', !showTop);
    var goldenEl = $('goldenBanner');
    if (goldenEl) goldenEl.classList.toggle('is-hidden', !showTop);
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
            var doneCount = p.docs.filter(function (_, idx) {
              return !!state.docs[p.id + ':' + idx];
            }).length;
            counter.textContent = doneCount + '/' + p.docs.length;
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
      }
      if (e.target.name === 'stage') {
        state.stage = e.target.value;
      }
    });

    $('searchInput').addEventListener('input', function (e) {
      state.search = e.target.value;
      renderRoadmap();
      renderSummary();
    });

    $('resetFiltersBtn').addEventListener('click', function () {
      state.category = 'all';
      state.tenure = 'all';
      state.revenue = 'all';
      state.employees = 'all';
      state.search = '';
      $('searchInput').value = '';
      renderCategoryPills();
      persist();
      renderRoadmap();
      renderSummary();
      renderGolden();
      toast('필터를 초기화했습니다.');
    });

    $('regionChip').addEventListener('click', openProfile);
    $('openFilterBtn').addEventListener('click', openProfile);
    $('closeProfileSheet').addEventListener('click', function () {
      closeSheet($('profileSheet'));
    });
    $('applyProfileBtn').addEventListener('click', applyProfile);
    $('clearProfileBtn').addEventListener('click', function () {
      state.tenure = 'all';
      state.revenue = 'all';
      state.employees = 'all';
      state.category = 'all';
      state.search = '';
      $('searchInput').value = '';
      initProfileSelects();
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
    updateStageButtons();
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
    // 데이터 분기와 실제 오늘이 다르면 배지로 알립니다.
    var expectedQuarter = String(THIS_YEAR) + ' ' + CURRENT_QUARTER_KEY;
    if (expectedQuarter !== META.currentQuarter) {
      $('quarterBadge').textContent = META.currentQuarter + ' 갱신 필요';
      $('quarterBadge').setAttribute('title', '오늘은 ' + expectedQuarter + '입니다. data/meta.js의 기준 분기를 갱신하세요.');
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
  window.__SAJANGNIM_APP__ = {
    state: state,
    list: getFilteredPolicies,
    deadlines: deadlineList,
    taxes: taxList
  };
})();
