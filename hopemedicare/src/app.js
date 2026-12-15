/**
 * 희망메디케어 — 앱 로직
 * 의존성 없음. data/*.js 가 window.HOPEMEDICARE 에 담아 둔 전역 객체를 읽습니다.
 */
(function () {
  'use strict';

  var NS = window.HOPEMEDICARE || {};
  var META = NS.META;
  var POLICIES = NS.POLICIES || [];
  var CHECKLISTS = NS.CHECKLISTS || {};
  var QUARTERS = NS.QUARTERS || [];
  var REVIEW_LOG = NS.REVIEW_LOG || [];
  var NEXT_CANDIDATES = NS.NEXT_CANDIDATES || [];

  var $ = function (id) {
    return document.getElementById(id);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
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
        '<div class="empty"><p>데이터를 불러오지 못했습니다.</p><span>index.html과 같은 위치에 data/ 폴더가 있는지 확인해 주세요.</span></div>';
    }
    return;
  }

  // ── 기준 시점 ────────────────────────────────────────────────
  var TODAY = new Date();
  var TODAY_MIDNIGHT = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
  var CURRENT_MONTH = TODAY.getMonth() + 1;
  var CURRENT_YEAR = TODAY.getFullYear();
  var CURRENT_QUARTER_KEY = CURRENT_YEAR + ' Q' + Math.ceil(CURRENT_MONTH / 3);

  var STORAGE_KEY = 'hopemedicare.v1';
  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];
  var POLICY_BY_ID = {};
  POLICIES.forEach(function (p) {
    POLICY_BY_ID[p.id] = p;
  });

  // ── 상태 ────────────────────────────────────────────────────
  function defaultQuarterKey() {
    var match = QUARTERS.filter(function (q) {
      return q.quarter === CURRENT_QUARTER_KEY;
    })[0];
    if (match) return match.quarter;
    var current = QUARTERS.filter(function (q) {
      return q.status === 'current';
    })[0];
    return current ? current.quarter : META.currentQuarter;
  }

  var state = {
    tab: 'roadmap',
    stage: 'all',
    disease: 'all',
    income: 'all',
    region: 'seoul',
    household: 3,
    diagnosisDate: '',
    dischargeDate: '',
    search: '',
    month: CURRENT_MONTH,
    quarter: defaultQuarterKey(),
    saved: {},
    checks: {},
    reports: [],
    savedFilter: 'all'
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
      ['stage', 'disease', 'income', 'region', 'search', 'diagnosisDate', 'dischargeDate', 'quarter', 'savedFilter'].forEach(function (key) {
        if (typeof saved[key] === 'string') state[key] = saved[key];
      });
      if (typeof saved.household === 'number' && saved.household >= 1 && saved.household <= 7) state.household = saved.household;
      if (typeof saved.month === 'number' && saved.month >= 1 && saved.month <= 12) state.month = saved.month;
      if (saved.saved && typeof saved.saved === 'object') state.saved = saved.saved;
      if (saved.checks && typeof saved.checks === 'object') state.checks = saved.checks;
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
          disease: state.disease,
          income: state.income,
          region: state.region,
          household: state.household,
          diagnosisDate: state.diagnosisDate,
          dischargeDate: state.dischargeDate,
          search: state.search,
          month: state.month,
          quarter: state.quarter,
          saved: state.saved,
          checks: state.checks,
          reports: state.reports,
          savedFilter: state.savedFilter
        })
      );
    } catch (err) {
      /* 저장 실패(사생활 보호 모드 등)는 조용히 무시 */
    }
  }

  // ── 표시 도우미 ─────────────────────────────────────────────
  function labelOf(list, id) {
    var found = list.filter(function (item) {
      return item.id === id;
    })[0];
    return found ? found.label : '';
  }

  function shortOf(list, id) {
    var found = list.filter(function (item) {
      return item.id === id;
    })[0];
    return found ? found.short || found.label : '';
  }

  function fmtWon(amount) {
    if (!amount) return '0원';
    if (amount >= 100000000) {
      var eok = amount / 100000000;
      return (Math.round(eok * 10) / 10) + '억 원';
    }
    if (amount >= 10000) {
      var man = Math.round(amount / 10000);
      return man.toLocaleString('ko-KR') + '만 원';
    }
    return amount.toLocaleString('ko-KR') + '원';
  }

  function fmtDate(date) {
    if (!date || isNaN(date.getTime())) return '';
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }
  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }
  function parseDate(value) {
    if (!value || typeof value !== 'string') return null;
    var parts = value.split('-');
    if (parts.length !== 3) return null;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return isNaN(d.getTime()) ? null : d;
  }
  function daysBetween(from, to) {
    return Math.round((to.getTime() - from.getTime()) / 86400000);
  }
  function truncate(text, max) {
    var t = String(text || '');
    if (t.length <= max) return t;
    return t.slice(0, max - 1).trim() + '…';
  }

  var ICON = {
    bookmark:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>',
    bookmarkFilled:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>',
    chevron:
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    clock:
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    link:
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'
  };

  function timingBadgeClass(type) {
    if (type === 'deadline') return 'badge badge--deadline';
    if (type === 'urgent') return 'badge badge--urgent';
    if (type === 'transition') return 'badge badge--transition';
    return 'badge badge--always';
  }

  function showToast(message) {
    var toast = $('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      toast.hidden = true;
    }, 2400);
  }

  // ── 필터링 ──────────────────────────────────────────────────
  function matchesProfile(policy, includeSearch) {
    if (state.stage !== 'all' && policy.stages.indexOf(state.stage) === -1) return false;
    if (state.disease !== 'all' && policy.diseaseTypes.indexOf(state.disease) === -1) return false;
    if (state.income !== 'all' && policy.incomeTypes.indexOf(state.income) === -1) return false;
    if (includeSearch && state.search.trim()) {
      var q = state.search.trim().toLowerCase();
      var hay = [policy.name, policy.summary, policy.benefit, policy.filterTag, policy.categories.join(' ')].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }

  function filteredPolicies() {
    return POLICIES.filter(function (p) {
      return matchesProfile(p, true);
    });
  }

  // ── 요약 바 ─────────────────────────────────────────────────
  function renderSummary() {
    var list = filteredPolicies();
    var cash = 0;
    var rateCount = 0;
    var serviceCount = 0;
    list.forEach(function (p) {
      var est = p.estimate || {};
      if (est.kind === 'cash') cash += Number(est.max) || 0;
      else if (est.kind === 'rate') rateCount += 1;
      else if (est.kind === 'service') serviceCount += 1;
    });

    $('summaryCount').innerHTML = '맞춤 지원 <strong>' + list.length + '</strong>건';
    $('summaryCash').textContent = fmtWon(cash);
    $('summaryRate').textContent = rateCount + '건' + (serviceCount ? ' · 서비스 ' + serviceCount + '건' : '');
    $('summaryMeta').textContent = CURRENT_YEAR + '년 ' + CURRENT_MONTH + '월 · ' + META.currentQuarter + ' 검수';

    var chips = [];
    chips.push(
      '<span class="mini-chip">' +
        esc(shortOf(META.diseaseTypes, state.disease) || '전체 질환') +
        '</span>'
    );
    chips.push('<span class="mini-chip">' + esc(state.stage === 'all' ? '단계 전체' : labelOf(META.stages, state.stage)) + '</span>');
    chips.push('<span class="mini-chip">' + esc(labelOf(META.incomeLevels, state.income) || '소득 전체') + '</span>');
    chips.push('<span class="mini-chip">' + esc(labelOf(META.regions, state.region)) + '</span>');
    chips.push('<span class="mini-chip is-muted">' + state.household + '인 가구</span>');
    $('summaryChips').innerHTML = chips.join('');

    var chipText = [labelOf(META.regions, state.region), shortOf(META.diseaseTypes, state.disease) || '전체질환'].join(' · ');
    $('profileChipText').textContent = chipText;
    $('profileChip').setAttribute(
      'aria-label',
      '환자·가족 상태 설정 열기 (현재 ' + chipText + ', ' + (state.stage === 'all' ? '단계 전체' : labelOf(META.stages, state.stage)) + ')'
    );
    $('brandSub').textContent = '희귀·난치·암 가족 길잡이';
  }

  // ── 기한 배너 ───────────────────────────────────────────────
  function computeDeadlines() {
    var items = [];
    META.deadlineRules.forEach(function (rule) {
      var linked = POLICY_BY_ID[rule.policyId];
      // 프로필과 맞지 않는 제도의 기한은 배너에서 뺍니다(예: 희귀질환 가족에게 암환자 의료비 기한).
      if (linked) {
        if (state.disease !== 'all' && linked.diseaseTypes.indexOf(state.disease) === -1) return;
        if (state.income !== 'all' && linked.incomeTypes.indexOf(state.income) === -1) return;
      }
      var baseValue = rule.base === 'diagnosis' ? state.diagnosisDate : state.dischargeDate;
      var baseDate = parseDate(baseValue);
      if (!baseDate) return;
      var due = new Date(baseDate.getTime());
      due.setDate(due.getDate() + rule.days);
      var remaining = daysBetween(TODAY_MIDNIGHT, due);
      items.push({
        ruleId: rule.id,
        policyId: rule.policyId,
        label: rule.label,
        due: due,
        baseLabel: rule.baseLabel,
        days: rule.days,
        remaining: remaining,
        okText: rule.okText,
        missText: rule.missText
      });
    });
    items.sort(function (a, b) {
      return a.remaining - b.remaining;
    });
    return items;
  }

  function ddayLabel(remaining) {
    if (remaining === 0) return 'D-DAY';
    if (remaining < 0) return 'D+' + Math.abs(remaining) + ' 지남';
    return 'D-' + remaining;
  }

  function ddayClass(remaining) {
    if (remaining < 0) return 'dday is-over';
    if (remaining <= 7) return 'dday is-urgent';
    if (remaining <= 30) return 'dday is-warn';
    return 'dday';
  }

  function renderDeadlineBanner() {
    var wrap = $('deadlineBanner');
    var items = computeDeadlines();
    if (!items.length) {
      var reminder = META.stageReminders[state.stage] || {
        title: '확진일·퇴원일을 넣으면 기한을 계산해 드려요',
        body: '산정특례는 확진일부터 30일, 재난적 의료비는 퇴원일부터 180일이 기준이에요. 조건 설정에서 날짜를 넣으면 남은 날짜를 세어 드립니다.'
      };
      wrap.innerHTML =
        '<div class="deadline-card">' +
        '<p class="deadline-head">' +
        ICON.clock +
        ' 지금 놓치면 안 되는 기한</p>' +
        '<p class="deadline-text" style="margin-top:6px"><strong>' +
        esc(reminder.title) +
        '</strong><span>' +
        esc(reminder.body) +
        '</span></p>' +
        '<button type="button" class="link-btn" data-action="open-profile" style="padding:6px 0 0;color:#0284c7">날짜 넣고 마감일 계산하기</button>' +
        '</div>';
      return;
    }

    var soonest = items[0];
    var cardClass = 'deadline-card';
    if (soonest.remaining <= 7) cardClass += ' is-urgent';
    else if (soonest.remaining <= 30) cardClass += ' is-warn';

    var rows = items
      .slice(0, 3)
      .map(function (item) {
        return (
          '<li class="deadline-item">' +
          '<span class="' +
          ddayClass(item.remaining) +
          '">' +
          esc(ddayLabel(item.remaining)) +
          '</span>' +
          '<span class="deadline-text">' +
          '<strong>' +
          esc(item.label) +
          ' · ' +
          esc(fmtDate(item.due)) +
          '까지</strong>' +
          '<span>' +
          esc(item.baseLabel + ' +' + item.days + '일 · ') +
          esc(item.remaining < 0 ? item.missText : item.okText) +
          '</span>' +
          '</span>' +
          '</li>'
        );
      })
      .join('');

    wrap.innerHTML =
      '<div class="' +
      cardClass +
      '">' +
      '<p class="deadline-head">' +
      ICON.clock +
      ' 지금 놓치면 안 되는 기한</p>' +
      '<ul class="deadline-list">' +
      rows +
      '</ul>' +
      '<p class="deadline-tip">기한은 입력한 날짜로 계산한 값이에요. 실제 접수 가능일은 기관에 확인하세요.</p>' +
      '</div>';
  }

  // ── 정책 카드 ───────────────────────────────────────────────
  function statusOf(id) {
    var entry = state.saved[id];
    return entry && entry.status ? entry.status : '';
  }
  function memoOf(id) {
    var entry = state.saved[id];
    return entry && entry.memo ? entry.memo : '';
  }
  function isSaved(id) {
    return Object.prototype.hasOwnProperty.call(state.saved, id);
  }

  function statusChipsHTML(policy) {
    var current = statusOf(policy.id);
    var chips = STATUSES.map(function (status) {
      var on = current === status;
      return (
        '<button type="button" class="status-chip' +
        (on ? ' is-on' : '') +
        '" data-action="status" data-id="' +
        esc(policy.id) +
        '" data-status="' +
        esc(status) +
        '" aria-pressed="' +
        (on ? 'true' : 'false') +
        '">' +
        esc(status) +
        '</button>'
      );
    }).join('');
    return '<div class="status-row"><span class="label">진행</span>' + chips + '</div>';
  }

  function policyCardHTML(policy, options) {
    var opts = options || {};
    var saved = isSaved(policy.id);
    var localText = policy.localOverrides[state.region] || '';
    var memo = memoOf(policy.id);
    return (
      '<article class="policy-card" aria-labelledby="card-title-' +
      esc(policy.id) +
      '">' +
      '<div class="card-top">' +
      '<div class="badges">' +
      '<span class="' +
      timingBadgeClass(policy.timingType) +
      '">' +
      esc(policy.timing) +
      '</span>' +
      '<span class="badge badge--stage">' +
      esc(policy.stageLabel) +
      '</span>' +
      '</div>' +
      '<button type="button" class="save-btn' +
      (saved ? ' is-saved' : '') +
      '" data-action="save" data-id="' +
      esc(policy.id) +
      '" aria-pressed="' +
      (saved ? 'true' : 'false') +
      '" aria-label="' +
      esc(policy.name) +
      ' 관심 지원 ' +
      (saved ? '빼기' : '담기') +
      '">' +
      (saved ? ICON.bookmarkFilled : ICON.bookmark) +
      '</button>' +
      '</div>' +
      '<div>' +
      '<h3 class="card-title" id="card-title-' +
      esc(policy.id) +
      '">' +
      esc(policy.name) +
      '</h3>' +
      '<p class="card-tag">' +
      esc(policy.filterTag) +
      '</p>' +
      '</div>' +
      '<p class="card-summary">' +
      esc(policy.summary) +
      '</p>' +
      '<div class="card-benefit"><strong>지원</strong><span>' +
      esc(truncate(policy.benefit, 118)) +
      '</span></div>' +
      '<div class="card-local"><strong>' +
      esc(labelOf(META.regions, state.region)) +
      '</strong> · ' +
      esc(localText) +
      '</div>' +
      statusChipsHTML(policy) +
      (memo ? '<p class="memo-line">메모 · ' + esc(memo) + '</p>' : '') +
      '<div class="card-actions">' +
      '<span class="card-verified">' +
      esc(policy.verifiedQuarter) +
      ' 검수</span>' +
      '<button type="button" class="card-open" data-action="open" data-id="' +
      esc(policy.id) +
      '">상세·서류 보기 ' +
      ICON.chevron +
      '</button>' +
      '</div>' +
      '</article>'
    );
  }

  function renderRoadmap() {
    var list = filteredPolicies();
    $('policyCount').textContent = String(list.length);
    var grid = $('policyGrid');
    if (!list.length) {
      grid.innerHTML =
        '<div class="empty"><p>조건에 맞는 제도가 없습니다.</p><span>질환·소득·단계 필터를 “전체”로 바꾸거나 검색어를 지워 보세요.</span></div>';
      return;
    }
    grid.innerHTML = list.map(function (p) {
      return policyCardHTML(p);
    }).join('');
  }

  // ── 관심 지원 ───────────────────────────────────────────────
  function savedList() {
    return POLICIES.filter(function (p) {
      return isSaved(p.id);
    });
  }

  function renderSaved() {
    var list = savedList();
    var badge = $('savedBadge');
    badge.textContent = String(list.length);
    badge.classList.toggle('is-shown', list.length > 0);

    var counts = {};
    STATUSES.forEach(function (s) {
      counts[s] = 0;
    });
    list.forEach(function (p) {
      var st = statusOf(p.id);
      if (st && counts[st] != null) counts[st] += 1;
    });
    $('statusSummary').innerHTML =
      STATUSES.map(function (s) {
        return '<div class="status-cell"><strong>' + counts[s] + '</strong><span>' + esc(s) + '</span></div>';
      }).join('');

    var filterChips = [{ id: 'all', label: '전체' }].concat(
      STATUSES.map(function (s) {
        return { id: s, label: s };
      })
    );
    $('statusFilter').innerHTML = filterChips
      .map(function (f) {
        return (
          '<button type="button" class="status-chip' +
          (state.savedFilter === f.id ? ' is-on' : '') +
          '" data-action="saved-filter" data-filter="' +
          esc(f.id) +
          '" aria-pressed="' +
          (state.savedFilter === f.id ? 'true' : 'false') +
          '">' +
          esc(f.label) +
          '</button>'
        );
      })
      .join('');

    var filtered = list.filter(function (p) {
      if (state.savedFilter === 'all') return true;
      return statusOf(p.id) === state.savedFilter;
    });

    var grid = $('savedGrid');
    if (!list.length) {
      grid.innerHTML =
        '<div class="empty"><p>아직 담은 제도가 없습니다.</p><span>로드맵에서 북마크를 누르면 여기에 모여요. 진행 상태와 메모도 함께 남길 수 있습니다.</span></div>';
      return;
    }
    if (!filtered.length) {
      grid.innerHTML =
        '<div class="empty"><p>이 상태의 제도가 없습니다.</p><span>다른 상태를 골라 보세요.</span></div>';
      return;
    }
    grid.innerHTML = filtered.map(function (p) {
      return policyCardHTML(p);
    }).join('');
  }

  // ── 체크리스트 ─────────────────────────────────────────────
  function renderChecklist() {
    $('monthTabs').innerHTML = Array.from({ length: 12 }, function (_, idx) {
      var m = idx + 1;
      var cls = 'month-btn';
      if (m === state.month) cls += ' is-active';
      else if (m === CURRENT_MONTH) cls += ' is-today';
      return (
        '<button type="button" class="' +
        cls +
        '" data-action="month" data-month="' +
        m +
        '" aria-pressed="' +
        (m === state.month ? 'true' : 'false') +
        '">' +
        m +
        '월</button>'
      );
    }).join('');

    var items = CHECKLISTS[state.month] || [];
    var done = 0;
    var html = items
      .map(function (item, idx) {
        var key = state.month + '_' + idx;
        var checked = !!state.checks[key];
        if (checked) done += 1;
        var policy = POLICY_BY_ID[item.policyId];
        return (
          '<label class="check-item' +
          (checked ? ' is-done' : '') +
          '">' +
          '<input type="checkbox" data-check-key="' +
          esc(key) +
          '" ' +
          (checked ? 'checked' : '') +
          ' aria-label="' +
          esc(item.text) +
          '" />' +
          '<span class="check-body">' +
          '<span class="check-text">' +
          esc(item.text) +
          '</span>' +
          '<span class="check-meta">' +
          '<span class="check-type">' +
          esc(item.type) +
          '</span>' +
          (policy
            ? '<button type="button" class="check-link" data-action="open" data-id="' +
              esc(policy.id) +
              '">' +
              esc(policy.name) +
              ' 보기</button>'
            : '') +
          '</span>' +
          '</span>' +
          '</label>'
        );
      })
      .join('');

    $('checklistItems').innerHTML = html || '<div class="empty"><p>이 달의 항목이 없습니다.</p><span>다른 달을 선택해 보세요.</span></div>';

    var pct = items.length ? Math.round((done / items.length) * 100) : 0;
    $('monthProgressText').textContent = pct + '%';
    $('monthProgressFill').style.width = pct + '%';
    var bar = $('monthProgressBar');
    bar.setAttribute('aria-valuenow', String(pct));
    bar.setAttribute('aria-valuetext', state.month + '월 체크리스트 ' + pct + '% 완료');
    $('checklistSub').textContent =
      state.month + '월 · ' + done + '/' + items.length + ' 완료 · 기한과 갱신 일정을 확인하세요.';
  }

  // ── 분기 알림 ──────────────────────────────────────────────
  function renderQuarterly() {
    $('quarterTabs').innerHTML = QUARTERS.map(function (q) {
      var cls = 'quarter-btn';
      if (q.quarter === state.quarter) cls += ' is-active';
      if (q.status === 'current') cls += ' is-current';
      var code = q.quarter.split(' ')[1];
      return (
        '<button type="button" class="' +
        cls +
        '" data-action="quarter" data-quarter="' +
        esc(q.quarter) +
        '" aria-pressed="' +
        (q.quarter === state.quarter ? 'true' : 'false') +
        '">' +
        '<strong>' +
        esc(code) +
        '</strong><span>' +
        esc(q.period) +
        '</span></button>'
      );
    }).join('');

    var entry =
      QUARTERS.filter(function (q) {
        return q.quarter === state.quarter;
      })[0] || QUARTERS[QUARTERS.length - 1];

    $('quarterSummary').textContent =
      '앱 데이터는 ' + META.currentQuarter + ' 검수본 · 다음 검수 ' + META.nextReviewAt + '.';

    var stale = CURRENT_QUARTER_KEY !== META.currentQuarter;
    var staleHTML = stale
      ? '<div class="detail-callout detail-callout--warn"><h3>' +
        esc(CURRENT_QUARTER_KEY + ' 최신 검수 전입니다') +
        '</h3>이 화면은 ' +
        esc(META.currentQuarter) +
        ' 기준이에요. 제도 변경이 반영되지 않았을 수 있으니 신청 전 공식 안내를 확인하세요.</div>'
      : '';

    var pushesHTML = (entry.pushes || [])
      .map(function (push) {
        return (
          '<div class="push-card">' +
          '<div class="push-head"><span class="push-target">' +
          esc(push.target) +
          '</span><span class="push-src">알림 미리보기</span></div>' +
          '<p class="push-title">' +
          esc(push.title) +
          '</p>' +
          '<p class="push-body">' +
          esc(push.body) +
          '</p>' +
          '</div>'
        );
      })
      .join('');

    var logHTML = REVIEW_LOG.map(function (log) {
      return (
        '<div class="log-item"><span class="log-date">' +
        esc(log.date) +
        '</span><span class="log-body"><strong>' +
        esc(log.version + ' · ' + log.scope) +
        '</strong>' +
        esc(log.note) +
        '</span></div>'
      );
    }).join('');

    var candidatesHTML = NEXT_CANDIDATES.map(function (c) {
      return (
        '<li><strong style="color:#0f172a">' +
        esc(c.name) +
        '</strong> — ' +
        esc(c.reason) +
        '</li>'
      );
    }).join('');

    $('quarterDetail').innerHTML =
      staleHTML +
      '<div class="panel" style="margin:0">' +
      '<h2 class="panel-title">' +
      esc(entry.title) +
      '</h2>' +
      '<ul class="update-list">' +
      (entry.updates || [])
        .map(function (u) {
          return '<li>' + esc(u) + '</li>';
        })
        .join('') +
      '</ul>' +
      '</div>' +
      '<div class="panel" style="margin:0">' +
      '<h2 class="panel-title">푸시 알림 미리보기</h2>' +
      '<p class="panel-sub">분기마다 이 문구로 알림을 보낼 수 있어요.</p>' +
      '<div class="card-list" style="margin-top:10px">' +
      pushesHTML +
      '</div>' +
      '</div>' +
      '<div class="panel" style="margin:0">' +
      '<h2 class="panel-title">검수 이력</h2>' +
      '<div style="margin-top:8px">' +
      logHTML +
      '</div>' +
      '</div>' +
      (candidatesHTML
        ? '<div class="panel" style="margin:0"><h2 class="panel-title">다음 검수 후보</h2>' +
          '<p class="panel-sub">제도는 있지만 지역 제한·확정 전이라 본문에서 뺀 항목이에요.</p>' +
          '<ul class="update-list">' +
          candidatesHTML +
          '</ul></div>'
        : '');
  }

  // ── 제보 내역 ──────────────────────────────────────────────
  function renderReports() {
    var list = state.reports.slice().sort(function (a, b) {
      return String(b.at).localeCompare(String(a.at));
    });
    if (!list.length) {
      $('reportList').innerHTML =
        '<div class="empty"><p>아직 제보한 내역이 없습니다.</p><span>기관에서 안내받은 기준이 앱과 다르면 알려 주세요. 다음 분기 검수에 반영할게요.</span></div>';
      return;
    }
    $('reportList').innerHTML = list
      .map(function (report) {
        return (
          '<article class="report-card">' +
          '<div class="report-head"><span class="report-policy">' +
          esc(report.policy) +
          '</span><span class="report-date">' +
          esc(String(report.at).slice(0, 10)) +
          '</span></div>' +
          '<p class="report-region">' +
          esc(report.region) +
          '</p>' +
          '<p class="report-content">' +
          esc(report.content) +
          '</p>' +
          '<div class="report-foot">' +
          '<span class="report-state">' +
          esc(report.state || '다음 분기 검수 대기') +
          '</span>' +
          '<button type="button" class="link-btn danger" data-action="delete-report" data-report="' +
          esc(report.id) +
          '">삭제</button>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  // ── 탭 전환 ────────────────────────────────────────────────
  function switchTab(tab) {
    state.tab = tab;
    ['roadmap', 'checklist', 'quarterly', 'saved', 'reports'].forEach(function (name) {
      var view = $('view-' + name);
      if (view) view.classList.toggle('is-hidden', name !== tab);
      var btn = $('tab-' + name);
      if (btn) {
        btn.classList.toggle('is-active', name === tab);
        if (name === tab) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      }
    });
    if (tab === 'roadmap') renderRoadmap();
    if (tab === 'checklist') renderChecklist();
    if (tab === 'quarterly') renderQuarterly();
    if (tab === 'saved') renderSaved();
    if (tab === 'reports') renderReports();
  }

  function renderAll() {
    renderSummary();
    renderDeadlineBanner();
    renderRoadmap();
    if (state.tab === 'checklist') renderChecklist();
    if (state.tab === 'quarterly') renderQuarterly();
    renderSaved();
    if (state.tab === 'reports') renderReports();
  }

  // ── 시트(모달) 관리 ────────────────────────────────────────
  var lastFocused = null;
  var openSheetEl = null;

  function focusables(sheet) {
    return $$(
      'a[href], button:not([disabled]), select, input, textarea, [tabindex]:not([tabindex="-1"])',
      sheet
    ).filter(function (el) {
      return el.offsetParent !== null;
    });
  }

  function openSheet(sheet, opener, focusSelector) {
    if (!sheet) return;
    lastFocused = opener || document.activeElement;
    openSheetEl = sheet;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    var items = focusables(sheet);
    var target = focusSelector ? sheet.querySelector(focusSelector) : null;
    if (!target) {
      target = items.filter(function (el) {
        return el.tagName === 'SELECT' || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA';
      })[0] || items[0];
    }
    if (target) target.focus();
  }

  function closeSheet(sheet) {
    if (!sheet) return;
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (openSheetEl === sheet) openSheetEl = null;
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  function closeActiveSheet() {
    if (openSheetEl) closeSheet(openSheetEl);
  }

  document.addEventListener('keydown', function (event) {
    if (!openSheetEl) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeActiveSheet();
      return;
    }
    if (event.key !== 'Tab') return;
    var items = focusables(openSheetEl);
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    // 포커스가 시트 밖에 있으면 먼저 시트 안으로 되돌립니다.
    if (!openSheetEl.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // ── 프로필 시트 ────────────────────────────────────────────
  function fillProfileOptions() {
    $('diseaseSelect').innerHTML =
      '<option value="all">전체 질환 (모르면 이대로)</option>' +
      META.diseaseTypes
        .map(function (d) {
          return '<option value="' + esc(d.id) + '">' + esc(d.label + (d.sub ? ' · ' + d.sub : '')) + '</option>';
        })
        .join('');
    $('stageSelect').innerHTML =
      '<option value="all">단계 전체</option>' +
      META.stages
        .map(function (s) {
          return '<option value="' + esc(s.id) + '">' + esc(s.label + ' · ' + s.sub) + '</option>';
        })
        .join('');
    $('incomeSelect').innerHTML = META.incomeLevels
      .map(function (i) {
        return '<option value="' + esc(i.id) + '">' + esc(i.label + (i.sub ? ' (' + i.sub + ')' : '')) + '</option>';
      })
      .join('');
    $('householdSelect').innerHTML = Object.keys(META.medianIncome2026)
      .map(function (n) {
        return '<option value="' + esc(n) + '">' + esc(n + '인 가구') + '</option>';
      })
      .join('');
    $('regionSelect').innerHTML = META.regions
      .map(function (r) {
        return '<option value="' + esc(r.id) + '">' + esc(r.label) + '</option>';
      })
      .join('');
  }

  var INCOME_RATIO = {
    medical_aid: 0.5,
    cha_sangwi: 0.5,
    median50: 0.5,
    median75: 0.75,
    median100: 1,
    median140: 1.4,
    median200: 2,
    general: null
  };

  function renderIncomeCard() {
    var household = Number($('householdSelect').value) || state.household;
    var income = $('incomeSelect').value;
    var base = META.medianIncome2026[household] || 0;
    var ratio = INCOME_RATIO[income];
    var rows = [
      '<div class="income-row"><span>기준중위소득 100%</span><b>' + fmtWon(base) + '/월</b></div>'
    ];
    if (ratio) {
      rows.push(
        '<div class="income-row"><span>내 구간 기준(' + Math.round(ratio * 100) + '%)</span><b>' +
          fmtWon(Math.round(base * ratio)) +
          '/월</b></div>'
      );
      if (income === 'median140') {
        rows.push('<div class="income-row"><span>희귀질환 의료비 기준</span><b>이 금액 미만</b></div>');
      }
      if (income === 'median100' || income === 'median200') {
        rows.push('<div class="income-row"><span>재난적 의료비</span><b>' + (income === 'median100' ? '이 금액 이하' : '개별심사') + '</b></div>');
      }
    } else {
      rows.push('<div class="income-row"><span>소득 기준</span><b>제도별 별도 확인</b></div>');
    }
    $('incomeCard').innerHTML =
      '<strong>' +
      household +
      '인 가구 기준 금액</strong>' +
      rows.join('') +
      '<div class="income-row" style="margin-top:2px;color:#0369a1"><span>건강보험료 기준은 공단 조회가 정확해요</span><b>1577-1000</b></div>';
  }

  function syncProfileSheet() {
    $('diseaseSelect').value = state.disease;
    $('stageSelect').value = state.stage;
    $('incomeSelect').value = state.income;
    $('householdSelect').value = String(state.household);
    $('regionSelect').value = state.region;
    $('diagnosisDate').value = state.diagnosisDate || '';
    $('dischargeDate').value = state.dischargeDate || '';
    renderIncomeCard();
  }

  function openProfile(opener) {
    syncProfileSheet();
    openSheet($('profileSheet'), opener);
  }

  function applyProfile() {
    state.disease = $('diseaseSelect').value;
    state.stage = $('stageSelect').value;
    state.income = $('incomeSelect').value;
    state.household = Number($('householdSelect').value) || 3;
    state.region = $('regionSelect').value;
    state.diagnosisDate = $('diagnosisDate').value || '';
    state.dischargeDate = $('dischargeDate').value || '';

    // 단계를 골랐으면 상단 필터 pill도 함께 맞춰 줍니다.
    syncStagePills();
    persist();
    renderAll();
    closeSheet($('profileSheet'));
    showToast('조건을 적용했습니다. 기한과 지원 내역을 다시 계산했어요.');
  }

  function syncStagePills() {
    $$('.pill', $('stagePills')).forEach(function (pill) {
      var active = pill.getAttribute('data-stage') === state.stage;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  // ── 정책 상세 ──────────────────────────────────────────────
  function docsHTML(policy) {
    var label = { required: '필수', conditional: '해당 시', check: '확인' };
    return (
      '<ul class="docs-list">' +
      policy.docs
        .map(function (doc) {
          return (
            '<li><span class="doc-type doc-type--' +
            esc(doc.type) +
            '">' +
            esc(label[doc.type] || doc.type) +
            '</span><span>' +
            esc(doc.text) +
            '</span></li>'
          );
        })
        .join('') +
      '</ul>'
    );
  }

  function tableHTML(table) {
    if (!table) return '';
    var head = table.head
      .map(function (h) {
        return '<th scope="col">' + esc(h) + '</th>';
      })
      .join('');
    var rows = table.rows
      .map(function (row) {
        return (
          '<tr>' +
          row
            .map(function (cell, idx) {
              return idx === 0
                ? '<th scope="row" style="background:#fff;color:#1e293b">' + esc(cell) + '</th>'
                : '<td>' + esc(cell) + '</td>';
            })
            .join('') +
          '</tr>'
        );
      })
      .join('');
    return (
      '<div class="table-scroll"><table class="detail-table"><caption>' +
      esc(table.title) +
      '</caption><thead><tr>' +
      head +
      '</tr></thead><tbody>' +
      rows +
      '</tbody></table></div>'
    );
  }

  function openDetail(policyId) {
    var policy = POLICY_BY_ID[policyId];
    if (!policy) return;
    var badge = $('detailBadge');
    badge.textContent = policy.timing;
    badge.className = timingBadgeClass(policy.timingType);
    $('detailTitle').textContent = policy.name;
    $('detailSub').textContent = [policy.stageLabel, policy.categories.join(' · ')].join(' · ');

    var est = policy.estimate || {};
    var estLine =
      est.kind === 'cash'
        ? fmtWon(est.max) + ' (' + esc(est.unit) + ')'
        : est.kind === 'refund'
        ? '개인차 있음 · ' + esc(est.unit)
        : est.kind === 'rate'
        ? esc(est.unit)
        : esc(est.unit);

    $('detailBody').innerHTML =
      '<p class="detail-summary">' +
      esc(policy.summary) +
      '</p>' +
      '<div class="detail-block"><h3>지원 내용</h3><p>' +
      esc(policy.benefit) +
      '</p></div>' +
      '<div class="detail-callout detail-callout--sky"><h3>예상 규모</h3>' +
      estLine +
      (est.note ? ' · ' + esc(est.note) : '') +
      '</div>' +
      (policy.table ? tableHTML(policy.table) : '') +
      (policy.table2 ? tableHTML(policy.table2) : '') +
      '<div class="detail-block"><h3>신청 경로</h3><p>' +
      esc(policy.channel) +
      (policy.phone ? ' · 문의 ' + esc(policy.phone) : '') +
      '</p></div>' +
      '<div class="detail-block"><h3>준비 서류</h3>' +
      docsHTML(policy) +
      '</div>' +
      '<div class="detail-callout detail-callout--warn"><h3>기한·주의사항</h3>' +
      esc(policy.caution) +
      '</div>' +
      '<div class="detail-callout detail-callout--sky"><h3>중복 수혜 주의</h3>' +
      esc(policy.overlap) +
      '</div>' +
      '<div class="detail-callout detail-callout--sky"><h3>' +
      esc(labelOf(META.regions, state.region)) +
      ' 기준</h3>' +
      esc(policy.localOverrides[state.region] || '') +
      '</div>' +
      '<div class="detail-block"><h3>공식 안내</h3><div class="detail-links">' +
      policy.links
        .map(function (link) {
          return (
            '<a class="detail-link" href="' +
            esc(link.url) +
            '" target="_blank" rel="noopener noreferrer"><span>' +
            esc(link.label) +
            '</span>' +
            ICON.link +
            '</a>'
          );
        })
        .join('') +
      '</div></div>' +
      '<div class="detail-block"><h3>내 진행 상태</h3>' +
      statusChipsHTML(policy) +
      '<div class="memo-field" style="margin-top:8px">' +
      '<label class="sr-only" for="detailMemo">메모</label>' +
      '<input id="detailMemo" class="input" type="text" maxlength="80" placeholder="한 줄 메모 (예: 3/2 보건소 접수)" value="' +
      esc(memoOf(policy.id)) +
      '" />' +
      '<button type="button" data-action="memo-save" data-id="' +
      esc(policy.id) +
      '">저장</button>' +
      '</div></div>' +
      '<div class="sheet-foot" style="padding:0;border:none;margin-top:2px">' +
      '<button type="button" class="btn-primary" data-action="save" data-id="' +
      esc(policy.id) +
      '">' +
      (isSaved(policy.id) ? '관심 지원에서 빼기' : '관심 지원에 담기') +
      '</button></div>' +
      '<p class="card-verified" style="text-align:right">' +
      esc(policy.verifiedQuarter) +
      ' 검수 · 최근 검수일 ' +
      esc(META.lastReviewedAt) +
      '</p>' +
      '<p class="field-hint">' +
      esc(META.disclaimer) +
      '</p>';

    openSheet($('detailSheet'), document.activeElement, '#closeDetailSheet');
  }

  // ── 이벤트 ────────────────────────────────────────────────
  function toggleSave(id) {
    if (isSaved(id)) {
      delete state.saved[id];
      showToast('관심 지원에서 뺐습니다.');
    } else {
      state.saved[id] = { status: '준비중', memo: '', at: new Date().toISOString() };
      showToast('관심 지원에 담았습니다. 진행 상태를 표시해 두세요.');
    }
    persist();
    renderSaved();
    if (state.tab === 'roadmap') renderRoadmap();
    if (state.tab === 'saved') renderSaved();
    if (openSheetEl === $('detailSheet')) {
      var btn = $('detailBody').querySelector('[data-action="save"]');
      if (btn) btn.textContent = isSaved(id) ? '관심 지원에서 빼기' : '관심 지원에 담기';
    }
  }

  function setStatus(id, status) {
    if (!isSaved(id)) {
      state.saved[id] = { status: status, memo: '', at: new Date().toISOString() };
    } else {
      state.saved[id].status = state.saved[id].status === status ? '' : status;
    }
    persist();
    if (state.tab === 'roadmap') renderRoadmap();
    renderSaved();
    if (openSheetEl === $('detailSheet')) {
      var body = $('detailBody');
      var policy = POLICY_BY_ID[id];
      if (policy && body) {
        var holder = body.querySelector('.status-row');
        if (holder) holder.outerHTML = statusChipsHTML(policy);
      }
    }
    showToast(statusOf(id) ? '상태를 “' + statusOf(id) + '”로 표시했습니다.' : '상태 표시를 해제했습니다.');
  }

  function saveMemo(id) {
    var input = $('detailMemo');
    if (!input) return;
    var text = input.value.trim();
    if (!isSaved(id)) {
      state.saved[id] = { status: '준비중', memo: text, at: new Date().toISOString() };
    } else {
      state.saved[id].memo = text;
    }
    persist();
    renderSaved();
    if (state.tab === 'roadmap') renderRoadmap();
    showToast(text ? '메모를 저장했습니다.' : '메모를 지웠습니다.');
  }

  function addReport(event) {
    event.preventDefault();
    var region = $('reportRegion').value.trim();
    var policy = $('reportPolicy').value.trim();
    var content = $('reportContent').value.trim();
    var errorEl = $('reportError');
    if (region.length < 2 || policy.length < 2 || content.length < 5) {
      errorEl.textContent = '기관·지역, 제도명, 바뀐 내용(5자 이상)을 모두 적어 주세요.';
      errorEl.hidden = false;
      return;
    }
    errorEl.hidden = true;
    state.reports.push({
      id: 'r' + Date.now(),
      at: new Date().toISOString(),
      region: region,
      policy: policy,
      content: content,
      state: '다음 분기 검수 대기'
    });
    persist();
    $('reportForm').reset();
    $('reportCount').textContent = '0 / 500자';
    closeSheet($('reportSheet'));
    renderReports();
    switchTab('reports');
    showToast('제보를 저장했습니다. 다음 분기 검수에 반영할게요.');
  }

  function deleteReport(id) {
    state.reports = state.reports.filter(function (r) {
      return r.id !== id;
    });
    persist();
    renderReports();
    showToast('제보를 삭제했습니다.');
  }

  function bindEvents() {
    $$('.tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    $('stagePills').addEventListener('click', function (event) {
      var pill = event.target.closest('.pill');
      if (!pill) return;
      state.stage = pill.getAttribute('data-stage');
      syncStagePills();
      persist();
      renderRoadmap();
      renderSummary();
      renderDeadlineBanner();
    });

    var searchTimer = null;
    $('searchInput').addEventListener('input', function (event) {
      state.search = event.target.value;
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(function () {
        renderRoadmap();
        renderSummary();
        persist();
      }, 120);
    });

    $('resetFiltersBtn').addEventListener('click', function () {
      state.stage = 'all';
      state.disease = 'all';
      state.income = 'all';
      state.search = '';
      $('searchInput').value = '';
      syncStagePills();
      persist();
      renderSummary();
      renderDeadlineBanner();
      renderRoadmap();
      showToast('필터를 초기화했습니다.');
    });

    ['profileChip', 'openProfileBtn2'].forEach(function (id) {
      $(id).addEventListener('click', function () {
        openProfile($(id));
      });
    });
    $('closeProfileSheet').addEventListener('click', function () {
      closeSheet($('profileSheet'));
    });
    $('applyProfileBtn').addEventListener('click', applyProfile);
    $('resetProfileBtn').addEventListener('click', function () {
      state.disease = 'all';
      state.stage = 'all';
      state.income = 'general';
      state.household = 3;
      state.diagnosisDate = '';
      state.dischargeDate = '';
      syncProfileSheet();
      showToast('입력값을 초기화했습니다. 적용을 눌러 저장하세요.');
    });
    ['householdSelect', 'incomeSelect'].forEach(function (id) {
      $(id).addEventListener('change', renderIncomeCard);
    });
    $('profileSheet').addEventListener('click', function (event) {
      if (event.target === $('profileSheet')) closeSheet($('profileSheet'));
    });

    $('closeDetailSheet').addEventListener('click', function () {
      closeSheet($('detailSheet'));
    });
    $('detailSheet').addEventListener('click', function (event) {
      if (event.target === $('detailSheet')) closeSheet($('detailSheet'));
    });

    ['openReportBtn', 'openReportBtn2'].forEach(function (id) {
      $(id).addEventListener('click', function () {
        openSheet($('reportSheet'), $(id));
      });
    });
    $('closeReportSheet').addEventListener('click', function () {
      closeSheet($('reportSheet'));
    });
    $('cancelReportBtn').addEventListener('click', function () {
      closeSheet($('reportSheet'));
    });
    $('reportSheet').addEventListener('click', function (event) {
      if (event.target === $('reportSheet')) closeSheet($('reportSheet'));
    });
    $('reportContent').addEventListener('input', function (event) {
      $('reportCount').textContent = event.target.value.length + ' / 500자';
    });
    $('reportForm').addEventListener('submit', addReport);

    $('clearSavedBtn').addEventListener('click', function () {
      if (!Object.keys(state.saved).length) {
        showToast('비울 관심 지원이 없습니다.');
        return;
      }
      if (window.confirm('관심 지원과 진행 상태·메모를 모두 지울까요? 되돌릴 수 없습니다.')) {
        state.saved = {};
        persist();
        renderSaved();
        renderRoadmap();
        showToast('관심 지원을 모두 비웠습니다.');
      }
    });

    $('checklistItems').addEventListener('change', function (event) {
      var box = event.target.closest('input[type="checkbox"]');
      if (!box) return;
      var key = box.getAttribute('data-check-key');
      state.checks[key] = box.checked;
      persist();
      renderChecklist();
    });

    // 공통 클릭 위임
    document.addEventListener('click', function (event) {
      var target = event.target.closest('[data-action]');
      if (!target) return;
      var action = target.getAttribute('data-action');
      var id = target.getAttribute('data-id');
      if (action === 'save') {
        event.preventDefault();
        toggleSave(id);
      } else if (action === 'status') {
        event.preventDefault();
        setStatus(id, target.getAttribute('data-status'));
      } else if (action === 'open') {
        event.preventDefault();
        event.stopPropagation();
        openDetail(id);
      } else if (action === 'memo-save') {
        event.preventDefault();
        saveMemo(id);
      } else if (action === 'open-profile') {
        event.preventDefault();
        openProfile(target);
      } else if (action === 'saved-filter') {
        event.preventDefault();
        state.savedFilter = target.getAttribute('data-filter');
        persist();
        renderSaved();
      } else if (action === 'month') {
        event.preventDefault();
        state.month = Number(target.getAttribute('data-month'));
        persist();
        renderChecklist();
      } else if (action === 'quarter') {
        event.preventDefault();
        state.quarter = target.getAttribute('data-quarter');
        persist();
        renderQuarterly();
      } else if (action === 'delete-report') {
        event.preventDefault();
        deleteReport(target.getAttribute('data-report'));
      }
    });

    // 체크리스트의 "제도 보기"는 label 안에 있어 체크가 함께 토글되지 않도록 막습니다.
    $('checklistItems').addEventListener('click', function (event) {
      var link = event.target.closest('.check-link');
      if (link) event.preventDefault();
    });
  }

  // ── 시작 ──────────────────────────────────────────────────
  loadState();
  if (!parseDate(state.diagnosisDate)) state.diagnosisDate = '';
  if (!parseDate(state.dischargeDate)) state.dischargeDate = '';
  if (STATUSES.indexOf(state.savedFilter) === -1) state.savedFilter = 'all';
  fillProfileOptions();
  syncProfileSheet();
  $('quarterBadge').textContent = META.currentQuarter;
  $('searchInput').value = state.search;
  syncStagePills();
  bindEvents();
  renderSummary();
  renderDeadlineBanner();
  switchTab('roadmap');
  renderSaved();
  renderReports();
})();
