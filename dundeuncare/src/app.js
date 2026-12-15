/**
 * 든든케어 — 앱 로직
 * 의존성 없음. 데이터는 data/*.js가 window.DUNDEUNCARE에 담아 둔 전역 객체에서 읽습니다.
 */
(function () {
  'use strict';

  var NS = window.DUNDEUNCARE || {};
  var META = NS.META;
  var POLICIES = NS.POLICIES || [];
  var CHECKLISTS = NS.CHECKLISTS || {};
  var QUARTERS = NS.QUARTERS || [];

  var $ = function (id) {
    return document.getElementById(id);
  };

  var ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ESC_MAP[ch];
    });
  }

  if (!META) {
    var mainEl = document.getElementById('main');
    if (mainEl) {
      mainEl.innerHTML =
        '<div class="empty"><p>데이터를 불러오지 못했습니다.</p><span>index.html과 같은 폴더의 data/ 파일이 있는지 확인해 주세요.</span></div>';
    }
    return;
  }

  // ── 기준 시점 ────────────────────────────────────────────────
  var TODAY = new Date();
  var CURRENT_MONTH = TODAY.getMonth() + 1;
  var CURRENT_QUARTER_KEY = 'Q' + Math.ceil(CURRENT_MONTH / 3);
  var CURRENT_QUARTER_ENTRY =
    QUARTERS.filter(function (q) {
      return q.status === 'current';
    })[0] || QUARTERS[QUARTERS.length - 1];

  var STORAGE_KEY = 'dundeuncare.v1';
  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];

  // ── 상태 ────────────────────────────────────────────────────
  var state = {
    tab: 'roadmap',
    stage: 'all',
    reg: 'all',
    income: 'all',
    welfareRegion: 'seoul_dongjak',
    eduRegion: 'dongjak_gwanak',
    search: '',
    age: null,
    birthYear: '',
    birthMonth: '',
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
      ['reg', 'income', 'welfareRegion', 'eduRegion', 'search', 'stage', 'birthYear', 'birthMonth'].forEach(function (key) {
        if (typeof saved[key] === 'string') state[key] = saved[key];
      });
      if (typeof saved.age === 'number' || saved.age === null) state.age = saved.age;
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
          stage: state.stage,
          reg: state.reg,
          income: state.income,
          welfareRegion: state.welfareRegion,
          eduRegion: state.eduRegion,
          search: state.search,
          age: state.age,
          birthYear: state.birthYear,
          birthMonth: state.birthMonth,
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

  // 'national' 정책도 지역별 신청 창구가 달라 시·군·구 기준 문구를 함께 보여 줍니다.
  function regionListFor(regionType) {
    if (regionType === 'edu') return META.eduRegions;
    return META.welfareRegions;
  }

  function selectedRegionId(regionType) {
    if (regionType === 'edu') return state.eduRegion;
    return state.welfareRegion;
  }

  function regionLabel(p) {
    var list = regionListFor(p.regionType);
    var id = selectedRegionId(p.regionType);
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i].short || list[i].label;
    }
    return '내 지역';
  }

  function localText(p) {
    if (!p.localOverrides) return '';
    var id = selectedRegionId(p.regionType);
    return p.localOverrides[id] || p.localOverrides['default'] || '';
  }

  function stageForAge(age) {
    for (var i = 0; i < META.stages.length; i += 1) {
      if (age >= META.stages[i].min && age <= META.stages[i].max) return META.stages[i];
    }
    return null;
  }

  function stageLabelById(id) {
    for (var i = 0; i < META.stages.length; i += 1) {
      if (META.stages[i].id === id) return META.stages[i].label + '(' + META.stages[i].sub + ')';
    }
    return id;
  }

  function incomeLabel(id) {
    if (id === 'all') return '전체 소득';
    for (var i = 0; i < META.incomeLevels.length; i += 1) {
      if (META.incomeLevels[i].id === id) return META.incomeLevels[i].label;
    }
    return id;
  }

  function formatDate(iso) {
    if (!iso) return '-';
    var parts = String(iso).split('-');
    if (parts.length < 3) return String(iso);
    return parts[0] + '.' + parts[1] + '.' + parts[2];
  }

  function timingClass(type) {
    if (type === 'deadline') return 'timing-deadline';
    if (type === 'urgent') return 'timing-urgent';
    if (type === 'transition') return 'timing-transition';
    return 'timing-always';
  }

  function calcAge(year, month) {
    if (!year) return null;
    var y = Number(year);
    var m = Number(month) || 1;
    var age = TODAY.getFullYear() - y;
    if (TODAY.getMonth() + 1 < m) age -= 1;
    return age < 0 ? 0 : age;
  }

  function birthSummary() {
    if (!state.birthYear) return '';
    var age = calcAge(state.birthYear, state.birthMonth);
    var month = Number(state.birthMonth) || 1;
    var nextYear = TODAY.getFullYear();
    if (TODAY.getMonth() + 1 > month) nextYear += 1;
    var mm = month < 10 ? '0' + month : String(month);
    return '만 ' + age + '세 · 다음 생일 ' + nextYear + '-' + mm + '-01';
  }

  // ── 필터 ────────────────────────────────────────────────────
  function searchHaystack(p) {
    var parts = [p.name, p.summary, p.benefit, p.stageLabel, p.channel, p.timing, (p.categories || []).join(' ')];
    (p.docs || []).forEach(function (d) {
      parts.push(d.label, d.note || '');
    });
    (p.overlapTags || []).forEach(function (t) {
      parts.push(t);
    });
    parts.push(localText(p));
    return parts.join(' ').toLowerCase();
  }

  function getFilteredPolicies() {
    var q = state.search.trim().toLowerCase();
    var age = state.age;
    return POLICIES.filter(function (p) {
      if (state.stage !== 'all' && p.stages.indexOf(state.stage) === -1) return false;
      if (state.reg !== 'all' && p.regTypes.indexOf(state.reg) === -1) return false;
      if (state.income !== 'all' && p.incomeTypes.indexOf(state.income) === -1) return false;
      if (age != null && (age < p.ageMin || age > p.ageMax)) return false;
      if (q && searchHaystack(p).indexOf(q) === -1) return false;
      return true;
    });
  }

  function matchesAge(p) {
    return state.age == null || (state.age >= p.ageMin && state.age <= p.ageMax);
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
    var local = localText(p);
    var docTotal = (p.docs || []).length;
    var docDone = 0;
    (p.docs || []).forEach(function (_, idx) {
      if (state.docs[p.id + ':' + idx]) docDone += 1;
    });

    var html = '';
    html += '<article class="card" aria-labelledby="card-title-' + esc(p.id) + '">';
    html += '<div class="card-top"><div class="badges">';
    html += '<span class="tag ' + timingClass(p.timingType) + '">' + esc(p.timing) + '</span>';
    html += '<span class="tag stage">' + esc(p.stageLabel) + '</span>';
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

    if (options.showStatus && isSaved) {
      html += '<div class="status-line"><span class="status-badge status-' + esc(savedEntry.status || '준비중') + '">' + esc(savedEntry.status || '준비중') + '</span>';
      if (savedEntry.memo) html += '<span class="verified">메모 있음</span>';
      html += '</div>';
    }

    if (local) {
      html += '<div class="local-note"><b>[' + esc(regionLabel(p)) + ']</b>' + esc(local) + '</div>';
    }

    if (options.showStatus && isSaved) {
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
        '" placeholder="예: 1/12 주민센터 접수, 2월 심사" />';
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
    if (head) head.textContent = '정책 카드 ' + list.length + '건';
    var grid = $('policyGrid');
    if (!list.length) {
      grid.innerHTML =
        '<div class="empty"><p>선택한 조건에 맞는 정책이 없습니다.</p><span>아이 나이·등록 여부·소득 필터를 넓혀 보세요.</span></div>';
    } else {
      grid.innerHTML = list.map(function (p) {
        return cardHTML(p, {});
      }).join('');
    }
  }

  function renderStagePills() {
    var wrap = $('stagePills');
    var html = '<button type="button" class="pill" data-action="stage" data-stage="all" aria-pressed="' + (state.stage === 'all') + '">전체</button>';
    META.stages.forEach(function (s) {
      html +=
        '<button type="button" class="pill" data-action="stage" data-stage="' +
        esc(s.id) +
        '" aria-pressed="' +
        (state.stage === s.id) +
        '">' +
        esc(s.label) +
        '<span class="pill-sub">' +
        esc(s.sub.replace('만 ', '')) +
        '</span></button>';
    });
    wrap.innerHTML = html;
  }

  // 필터 클릭 시 pill 노드를 새로 만들지 않고 눌림 상태만 갱신(포커스 유지)
  function updateStagePillState() {
    document.querySelectorAll('#stagePills .pill').forEach(function (pill) {
      pill.setAttribute('aria-pressed', pill.getAttribute('data-stage') === state.stage ? 'true' : 'false');
    });
  }

  function renderSummary() {
    var list = getFilteredPolicies();
    var countEl = $('summaryCount');
    countEl.innerHTML = '맞춤 정책 <strong>' + esc(String(list.length)) + '</strong>건';
    countEl.setAttribute('aria-live', 'polite');

    var items = CHECKLISTS[state.month] || [];
    var done = items.filter(function (it) {
      return !!state.checks[it.id];
    }).length;
    $('summaryProgress').textContent = state.month + '월 ' + done + '/' + items.length;

    var chips = [];
    if (state.age != null) chips.push('만 ' + state.age + '세');
    var stage = state.stage === 'all' ? null : stageForAgeId(state.stage);
    // 나이를 넣으면 단계는 이미 나이에서 나오므로 칩을 겹쳐 보여주지 않는다.
    if (stage && state.age == null) chips.push(stage.label + ' ' + stage.sub.replace('만 ', ''));
    chips.push(regionLabel({ regionType: 'welfare' }));
    var highlights = [];
    list.forEach(function (p) {
      (p.highlights || []).forEach(function (h) {
        if (highlights.indexOf(h) === -1 && highlights.length < 2) highlights.push(h);
      });
    });
    chips = chips.concat(highlights);

    $('summaryChips').innerHTML = chips
      .map(function (c) {
        return '<span class="mini-chip">' + esc(c) + '</span>';
      })
      .join('');
  }

  function stageForAgeId(id) {
    for (var i = 0; i < META.stages.length; i += 1) {
      if (META.stages[i].id === id) return META.stages[i];
    }
    return null;
  }

  function renderTransition() {
    var host = $('transitionBanner');
    if (state.age == null) {
      host.innerHTML =
        '<div class="transition-banner"><div class="transition-head">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 2"/></svg>' +
        ' 아이 나이를 넣으면 전환 시점을 알려드려요</div>' +
        '<p class="transition-detail">만 나이를 고르면 지금 도래한 전환 포인트와 곧 끝나는 지원을 함께 표시합니다.</p>' +
        '<div class="transition-links"><button type="button" class="link-chip" data-action="open-filter">아이 프로필 설정</button></div></div>';
      return;
    }

    var age = state.age;
    var upcoming = META.ageTransitions.filter(function (t) {
      return t.age >= age;
    });
    var current = upcoming.filter(function (t) {
      return t.age === age;
    })[0];
    var next = upcoming.filter(function (t) {
      return t.age > age;
    })[0];
    var primary = current || next;

    if (!primary) {
      host.innerHTML =
        '<div class="transition-banner"><div class="transition-head">만 ' +
        esc(String(age)) +
        '세 · 아동기 지원은 모두 지나갔어요</div>' +
        '<p class="transition-detail">성인 서비스(주간활동·장애인연금·공공후견)를 확인하세요. 시설·거주 지원은 지역 발달장애인지원센터(1800-5921)에서 안내합니다.</p>' +
        '<div class="transition-links"><button type="button" class="link-chip" data-action="detail" data-id="adult_transition">성인 전환 보기</button></div></div>';
      return;
    }

    var head = current ? '지금 도래한 전환 포인트 · ' + primary.label : '곧 도래하는 전환 포인트 · ' + primary.label;
    var html = '<div class="transition-banner' + (current ? ' now' : '') + '">';
    html += '<div class="transition-head">' + esc(head) + '</div>';
    html += '<p class="transition-title">' + esc(primary.title) + '</p>';
    html += '<p class="transition-detail">' + esc(primary.detail) + '</p>';
    if (state.birthYear) {
      html += '<p class="transition-detail" style="margin-top:4px;font-weight:700">' + esc(birthSummary()) + '</p>';
    }
    html += '<div class="transition-links">';
    (primary.policyIds || []).forEach(function (id) {
      var p = findPolicy(id);
      if (p) {
        html += '<button type="button" class="link-chip" data-action="detail" data-id="' + esc(id) + '">' + esc(p.name) + '</button>';
      }
    });
    if (next && current) {
      html += '<span class="link-chip" style="background:transparent">다음: ' + esc(next.label) + '</span>';
    }
    html += '</div></div>';
    host.innerHTML = html;
  }

  // ── 렌더: 체크리스트 ────────────────────────────────────────
  function monthStats(month) {
    var items = CHECKLISTS[month] || [];
    var done = items.filter(function (it) {
      return !!state.checks[it.id];
    }).length;
    return { total: items.length, done: done, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
  }

  function renderChecklist() {
    var tabs = $('monthTabs');
    var html = '';
    for (var m = 1; m <= 12; m += 1) {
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
        (m === CURRENT_MONTH ? '<span class="dot" aria-hidden="true"></span>' : '') +
        '</button>';
    }
    tabs.innerHTML = html;

    var stats = monthStats(state.month);
    $('monthProgressText').textContent = stats.pct + '%';
    $('monthProgressBar').style.width = stats.pct + '%';
    $('monthTitle').textContent = state.month + '월 체크리스트';
    $('monthSub').textContent =
      stats.total +
      '개 중 ' +
      stats.done +
      '개 완료' +
      (state.month === CURRENT_MONTH ? ' · 이번 달' : '') +
      ' · 완료한 항목은 기기에 저장됩니다.';

    var items = CHECKLISTS[state.month] || [];
    var container = $('monthlyChecklistContainer');
    if (!items.length) {
      container.innerHTML = '<div class="empty"><p>이 달은 등록된 항목이 없습니다.</p><span>다른 달을 선택해 보세요.</span></div>';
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
            return '<button type="button" class="tag stage" data-action="detail" data-id="' + esc(p.id) + '" aria-label="' + esc(p.name) + ' 상세 보기">' + esc(p.name) + '</button>';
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
          '" />' +
          '<span><span class="check-text">' +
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

    // 탭·요약 배지
    updateBadges();
  }

  function updateBadges() {
    var stats = monthStats(CURRENT_MONTH);
    var badge = $('checklistBadge');
    if (badge) {
      badge.textContent = stats.pct + '%';
      badge.classList.toggle('hidden', stats.total === 0);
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
      html += '<span class="push-app">든든케어 알림</span></div>';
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
    var html = savedIds
      .map(function (id) {
        return findPolicy(id);
      })
      .filter(Boolean)
      .map(function (p) {
        return cardHTML(p, { showStatus: true });
      })
      .join('');
    grid.innerHTML = html;
    updateBadges();
  }

  // ── 렌더: 필터 시트 ────────────────────────────────────────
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

  function initFilterSheet() {
    var ages = [];
    for (var a = 0; a <= 18; a += 1) ages.push({ value: a, label: '만 ' + a + '세' });
    fillSelect($('ageSelect'), ages, state.age == null ? '' : state.age, '선택 안 함');

    var years = [];
    for (var y = TODAY.getFullYear(); y >= TODAY.getFullYear() - 20; y -= 1) {
      years.push({ value: y, label: y + '년' });
    }
    fillSelect($('birthYear'), years, state.birthYear, '선택 안 함');

    var months = [];
    for (var m = 1; m <= 12; m += 1) months.push({ value: m, label: m + '월' });
    fillSelect($('birthMonth'), months, state.birthMonth, '선택 안 함');

    fillSelect(
      $('welfareRegion'),
      META.welfareRegions.map(function (r) {
        return { value: r.id, label: r.label };
      }),
      state.welfareRegion
    );
    fillSelect(
      $('eduRegion'),
      META.eduRegions.map(function (r) {
        return { value: r.id, label: r.label };
      }),
      state.eduRegion
    );
    $('regFilter').value = state.reg;
    $('incomeFilter').value = state.income;
    updateAgeHint();
  }

  function updateAgeHint() {
    var hint = $('ageHint');
    if (state.age == null && !state.birthYear) {
      hint.textContent = '만 나이를 고르면 해당 단계가 자동으로 선택됩니다.';
      return;
    }
    var stage = state.age != null ? stageForAge(state.age) : null;
    var text = state.age != null ? '만 ' + state.age + '세' : '';
    if (stage) text += ' · ' + stage.label + ' 단계';
    if (state.birthYear) text += ' · ' + birthSummary();
    hint.textContent = text || '만 나이를 고르면 해당 단계가 자동으로 선택됩니다.';
  }

  // ── 상세 시트 ──────────────────────────────────────────────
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

  // 열린 시트 안에서 Tab이 도는 기본 포커스 트랩
  function trapFocus(event) {
    if (event.key !== 'Tab') return;
    var sheet = event.currentTarget;
    var nodes = Array.prototype.slice.call(
      sheet.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) {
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

  function detailHTML(p) {
    var savedEntry = state.saved[p.id];
    var local = localText(p);
    var html = '';

    html += '<p class="detail-summary">' + esc(p.summary) + '</p>';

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

    // 준비 서류 체크리스트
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

    if (p.overlapTags && p.overlapTags.length) {
      html += '<div class="detail-block"><h4>중복·제한</h4><div class="overlap-chips">';
      p.overlapTags.forEach(function (t) {
        html += '<span class="overlap-chip">' + esc(t) + '</span>';
      });
      html += '</div></div>';
    }

    if (p.ageRules && p.ageRules.length) {
      html += '<div class="detail-block"><h4>나이·전환 규칙</h4><ul>';
      p.ageRules.forEach(function (r) {
        html += '<li>' + esc(r) + '</li>';
      });
      html += '</ul></div>';
    }

    html += '<div class="callout warn"><b>주의사항</b>' + esc(p.caution) + '</div>';
    if (local) {
      html += '<div class="callout local"><b>[' + esc(regionLabel(p)) + '] 적용 기준</b>' + esc(local) + '</div>';
    }
    if (p.regionType === 'national') {
      html += '<div class="callout info"><b>전국 공통</b>이 정책은 전국 기준이 같고, 신청 창구(주민센터·보건소·공단)만 지역에 따라 다릅니다.</div>';
    }

    // 내 진행 상태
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
        '" placeholder="예: 1/12 주민센터 접수, 2월 심사" /></div>';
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
    $('detailSub').textContent = p.timing + ' · ' + p.stageLabel;
    $('detailBadges').innerHTML =
      '<span class="tag ' + timingClass(p.timingType) + '">' + esc(p.timing) + '</span>' +
      '<span class="tag stage">' + esc((p.categories || []).join(' · ')) + '</span>';
    $('detailBody').innerHTML = detailHTML(p);
    openSheet($('detailSheet'), '#closeDetailSheet');
  }

  function refreshDetailIfOpen(id) {
    var sheet = $('detailSheet');
    if (!sheet.hidden && $('detailTitle').textContent === (findPolicy(id) || {}).name) {
      var p = findPolicy(id);
      if (p) $('detailBody').innerHTML = detailHTML(p);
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
    state.stage = stage;
    if (stage !== 'all' && state.age != null) {
      var s = stageForAge(state.age);
      if (!s || s.id !== stage) {
        // 단계를 직접 바꾸면 나이 필터와 충돌하므로 나이를 해제
        state.age = null;
        state.birthYear = '';
        state.birthMonth = '';
      }
    }
    persist();
    updateStagePillState();
    renderRoadmap();
    renderSummary();
  }

  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.tab').forEach(function (btn) {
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
    } else if (tab === 'checklist') {
      renderChecklist();
    } else if (tab === 'quarterly') {
      renderQuarterly();
    } else if (tab === 'saved') {
      renderSaved();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function applyFilters() {
    state.reg = $('regFilter').value;
    state.income = $('incomeFilter').value;
    state.welfareRegion = $('welfareRegion').value;
    state.eduRegion = $('eduRegion').value;
    persist();
    closeSheet($('filterSheet'));
    updateRegionChip();
    renderRoadmap();
    renderSummary();
    renderTransition();
    toast('조건을 적용했습니다.');
  }

  function updateRegionChip() {
    var w = META.welfareRegions.filter(function (r) {
      return r.id === state.welfareRegion;
    })[0];
    var e = META.eduRegions.filter(function (r) {
      return r.id === state.eduRegion;
    })[0];
    $('regionChipText').textContent = (w ? w.short : '지역') + ' · ' + (e ? e.short : '교육청');
    $('regionChip').setAttribute(
      'aria-label',
      '지역 설정 열기. 현재 ' + (w ? w.label : '') + ', ' + (e ? e.label : '')
    );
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
    renderReports();
    toast('제보를 저장했습니다. 다음 분기 검수에 반영할 목록에 들어갑니다.');
  }

  // ── 이벤트 ──────────────────────────────────────────────────
  function bindEvents() {
    document.querySelectorAll('.tab').forEach(function (btn) {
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
      } else if (action === 'open-filter') {
        openFilter();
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
          var parts = doc.getAttribute('data-doc-key').split(':')[0];
          var p = findPolicy(parts);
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
      }
    });

    $('searchInput').addEventListener('input', function (e) {
      state.search = e.target.value;
      renderRoadmap();
      renderSummary();
    });

    $('resetFiltersBtn').addEventListener('click', function () {
      state.stage = 'all';
      state.reg = 'all';
      state.income = 'all';
      state.search = '';
      state.age = null;
      state.birthYear = '';
      state.birthMonth = '';
      $('searchInput').value = '';
      $('regFilter').value = 'all';
      $('incomeFilter').value = 'all';
      $('ageSelect').value = '';
      $('birthYear').value = '';
      $('birthMonth').value = '';
      updateAgeHint();
      persist();
      updateStagePillState();
      renderRoadmap();
      renderSummary();
      renderTransition();
      toast('필터를 초기화했습니다.');
    });

    $('regionChip').addEventListener('click', openFilter);
    $('openFilterBtn').addEventListener('click', openFilter);
    $('closeFilterSheet').addEventListener('click', function () {
      closeSheet($('filterSheet'));
    });
    $('applyFilterBtn').addEventListener('click', applyFilters);
    $('clearProfileBtn').addEventListener('click', function () {
      state.age = null;
      state.birthYear = '';
      state.birthMonth = '';
      state.stage = 'all';
      $('ageSelect').value = '';
      $('birthYear').value = '';
      $('birthMonth').value = '';
      $('ageSelect').value = '';
      updateAgeHint();
      persist();
      updateStagePillState();
      renderRoadmap();
      renderSummary();
      renderTransition();
      toast('아이 프로필을 지웠습니다.');
    });

    $('ageSelect').addEventListener('change', function (e) {
      state.age = e.target.value === '' ? null : Number(e.target.value);
      if (state.age != null) {
        var stage = stageForAge(state.age);
        if (stage) state.stage = stage.id;
        state.birthYear = '';
        state.birthMonth = '';
        $('birthYear').value = '';
        $('birthMonth').value = '';
      }
      updateAgeHint();
      persist();
      updateStagePillState();
      renderRoadmap();
      renderSummary();
      renderTransition();
    });

    ['birthYear', 'birthMonth'].forEach(function (id) {
      $(id).addEventListener('change', function () {
        state.birthYear = $('birthYear').value;
        state.birthMonth = $('birthMonth').value;
        if (state.birthYear) {
          state.age = calcAge(state.birthYear, state.birthMonth);
          var stage = stageForAge(state.age);
          if (stage) state.stage = stage.id;
          $('ageSelect').value = String(state.age);
        }
        updateAgeHint();
        persist();
        updateStagePillState();
        renderRoadmap();
        renderSummary();
        renderTransition();
      });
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

    // 시트 바깥 클릭·ESC 닫기·포커스 트랩
    ['filterSheet', 'detailSheet', 'reportSheet'].forEach(function (id) {
      $(id).addEventListener('click', function (e) {
        if (e.target === $(id)) closeSheet($(id));
      });
      $(id).addEventListener('keydown', trapFocus);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      ['reportSheet', 'detailSheet', 'filterSheet'].forEach(function (id) {
        if (!$(id).hidden) closeSheet($(id));
      });
    });
  }

  function openFilter() {
    $('ageSelect').value = state.age == null ? '' : String(state.age);
    $('birthYear').value = state.birthYear || '';
    $('birthMonth').value = state.birthMonth || '';
    $('regFilter').value = state.reg;
    $('incomeFilter').value = state.income;
    $('welfareRegion').value = state.welfareRegion;
    $('eduRegion').value = state.eduRegion;
    updateAgeHint();
    openSheet($('filterSheet'), '#ageSelect');
  }

  function openReport() {
    var w = META.welfareRegions.filter(function (r) {
      return r.id === state.welfareRegion;
    })[0];
    $('reportRegion').value = w ? w.label.replace(' (전국 공통)', '') : '';
    $('reportPolicy').value = '';
    $('reportContent').value = '';
    openSheet($('reportSheet'), '#reportRegion');
  }

  // ── 초기화 ──────────────────────────────────────────────────
  function init() {
    loadState();
    updateRegionChip();
    $('quarterBadge').textContent = META.currentQuarter;
    $('lastReviewed').textContent = formatDate(META.lastReviewedAt);
    $('nextReview').textContent = formatDate(META.nextReviewAt);
    initFilterSheet();
    $('policyNames').innerHTML = POLICIES.map(function (p) {
      return '<option value="' + esc(p.name) + '"></option>';
    }).join('');

    renderStagePills();
    renderRoadmap();
    renderSummary();
    renderTransition();
    renderChecklist();
    renderQuarterly();
    renderSaved();
    updateBadges();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
