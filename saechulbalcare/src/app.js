/**
 * 새출발케어 — 앱 로직
 * 의존성 없음. 데이터는 data/*.js가 window.SAECHULBAL에 담아 둔 전역 객체에서 읽습니다.
 * 두 트랙(자립준비청년 / 은퇴전환 5060)을 한 화면에서 전환하며, 보호종료·퇴직 시점에서
 * 골든타임(남은 개월)을 계산해 보여 줍니다.
 */
(function () {
  'use strict';

  var NS = window.SAECHULBAL || {};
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

  var STORAGE_KEY = 'saechulbalcare.v1';
  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];
  var TRACK_LABEL = { youth: '자립준비청년', senior: '은퇴전환 5060', both: '공통' };

  // ── 상태 ────────────────────────────────────────────────────
  var state = {
    tab: 'roadmap',
    track: 'youth',
    phase: 'all',
    income: 'all',
    region: 'seoul',
    search: '',
    exitYear: '',
    exitMonth: '',
    retireStatus: 'working',
    retireYear: '',
    retireMonth: '',
    youthBirthYear: '',
    youthBirthMonth: '',
    birthYear: '',
    birthMonth: '',
    homeOwner: 'no',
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
      ['track', 'phase', 'income', 'region', 'search', 'exitYear', 'exitMonth', 'retireStatus', 'retireYear', 'retireMonth', 'youthBirthYear', 'youthBirthMonth', 'birthYear', 'birthMonth', 'homeOwner'].forEach(
        function (key) {
          if (typeof saved[key] === 'string') state[key] = saved[key];
        }
      );
      if (state.track !== 'youth' && state.track !== 'senior') state.track = 'youth';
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
          track: state.track,
          phase: state.phase,
          income: state.income,
          region: state.region,
          search: state.search,
          exitYear: state.exitYear,
          exitMonth: state.exitMonth,
          retireStatus: state.retireStatus,
          retireYear: state.retireYear,
          retireMonth: state.retireMonth,
          youthBirthYear: state.youthBirthYear,
          youthBirthMonth: state.youthBirthMonth,
          birthYear: state.birthYear,
          birthMonth: state.birthMonth,
          homeOwner: state.homeOwner,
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

  /** 500000 → '50만 원', 20000000 → '2,000만 원', 68100 → '6만 8,100원' */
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

  function incomeLabel(id) {
    if (!id || id === 'all') return '소득 전체';
    for (var i = 0; i < META.incomeLevels.length; i += 1) {
      if (META.incomeLevels[i].id === id) return META.incomeLevels[i].label;
    }
    return id;
  }

  function trackLabel(id) {
    return TRACK_LABEL[id] || '공통';
  }

  function phaseList() {
    return state.track === 'youth' ? META.youthPhases : META.seniorPhases;
  }

  function phaseLabelById(id) {
    var list = phaseList();
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i].label;
    }
    return '';
  }

  function timingClass(type) {
    if (type === 'deadline') return 'timing-deadline';
    if (type === 'urgent') return 'timing-urgent';
    if (type === 'transition') return 'timing-transition';
    return 'timing-always';
  }

  // ── 시점 계산 ───────────────────────────────────────────────
  function monthIndex(year, month) {
    return Number(year) * 12 + (Number(month) - 1);
  }

  /** 보호종료 후 경과 개월 수 (모르면 null) */
  function monthsSinceExit() {
    if (!state.exitYear || !state.exitMonth) return null;
    return monthIndex(TODAY.getFullYear(), TODAY.getMonth() + 1) - monthIndex(state.exitYear, state.exitMonth);
  }

  /** 퇴직 후 경과 개월 수 (모르면 null) */
  function monthsSinceRetire() {
    if (state.retireStatus !== 'retired' || !state.retireYear || !state.retireMonth) return null;
    return monthIndex(TODAY.getFullYear(), TODAY.getMonth() + 1) - monthIndex(state.retireYear, state.retireMonth);
  }

  /** 트랙별 생년월일 (자립준비청년과 은퇴전환은 서로 다른 사람 기준입니다) */
  function activeBirth() {
    return state.track === 'youth'
      ? { year: state.youthBirthYear, month: state.youthBirthMonth }
      : { year: state.birthYear, month: state.birthMonth };
  }

  function calcAge() {
    var birth = activeBirth();
    if (!birth.year) return null;
    var y = Number(birth.year);
    var m = Number(birth.month) || 1;
    var age = THIS_YEAR - y;
    if (CURRENT_MONTH < m) age -= 1;
    return age < 0 ? 0 : age;
  }

  /** 생일 기준 목표 나이까지 남은 개월(이미 지났으면 음수) */
  function monthsUntilAge(targetAge) {
    var birth = activeBirth();
    if (!birth.year) return null;
    var m = Number(birth.month) || 1;
    return monthIndex(Number(birth.year) + targetAge, m) - monthIndex(THIS_YEAR, CURRENT_MONTH);
  }

  function phaseFor(months) {
    if (months == null) return null;
    var list = phaseList();
    for (var i = 0; i < list.length; i += 1) {
      if (months >= list[i].min && months <= list[i].max) return list[i];
    }
    return null;
  }

  function currentPhase() {
    if (state.track === 'youth') return phaseFor(monthsSinceExit());
    if (state.retireStatus === 'working') return phaseList()[0];
    return phaseFor(monthsSinceRetire());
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

  function inTrack(p) {
    return p.track === state.track || p.track === 'both';
  }

  function matchesWindow(p) {
    var exitMonths = monthsSinceExit();
    if (state.track === 'youth' && p.exitMax != null && exitMonths != null && exitMonths > p.exitMax) return false;
    var retireMonths = monthsSinceRetire();
    if (state.track === 'senior' && p.retireMax != null && retireMonths != null && retireMonths > p.retireMax) return false;
    return true;
  }

  function matchesAge(p) {
    var age = calcAge();
    if (age == null) return true;
    return age >= p.ageMin && age <= p.ageMax;
  }

  function matchesIncome(p) {
    if (state.income === 'all') return true;
    if (!p.incomeTypes || !p.incomeTypes.length) return true;
    return p.incomeTypes.indexOf(state.income) !== -1;
  }

  function matchesPhase(p) {
    if (state.phase === 'all') return true;
    var months = state.track === 'youth' ? monthsSinceExit() : state.retireStatus === 'working' ? -1 : monthsSinceRetire();
    if (months == null) {
      // 시점을 모르면 필터를 적용하지 않습니다(정책을 숨기지 않는 쪽이 안전).
      return true;
    }
    var phase = phaseFor(months);
    return !!phase && phase.id === state.phase;
  }

  function getFilteredPolicies() {
    var q = state.search.trim().toLowerCase();
    return POLICIES.filter(function (p) {
      if (!inTrack(p)) return false;
      if (p.regionOnly && p.regionOnly !== state.region) return false;
      if (!matchesWindow(p)) return false;
      if (!matchesAge(p)) return false;
      if (!matchesIncome(p)) return false;
      if (!matchesPhase(p)) return false;
      if (q && searchHaystack(p).indexOf(q) === -1) return false;
      return true;
    });
  }

  /** 지역별로 금액이 갈리는 정책(자립정착금)의 이 지역 금액 */
  function regionAmount(p) {
    if (!p.support || !p.support.usesRegionFund) return null;
    var r = regionEntry(state.region);
    return r ? r.settleFund : null;
  }

  // ── 골든타임 계산 ───────────────────────────────────────────
  /**
   * 각 골든타임의 남은 개월을 계산합니다.
   *  - exit/retire: (한도 - 경과)
   *  - ageN: 목표 나이 생일까지 남은 개월
   * 남은 개월이 음수면 '지남(over)'. 계산에 필요한 값이 없으면 목록에서 뺍니다.
   */
  function goldenList() {
    var out = [];
    META.goldenTimes.forEach(function (g) {
      if (g.track !== state.track) return;
      var remaining = null;
      var basis = '';
      if (g.anchor === 'exit') {
        var exitMonths = monthsSinceExit();
        if (exitMonths == null) return;
        remaining = g.limit - exitMonths;
        basis = '보호종료 ' + exitMonths + '개월 경과';
      } else if (g.anchor === 'retire') {
        var retireMonths = monthsSinceRetire();
        if (retireMonths == null) return;
        remaining = g.limit - retireMonths;
        basis = '퇴직 ' + retireMonths + '개월 경과';
      } else if (g.anchor === 'age60') {
        remaining = monthsUntilAge(60);
        if (remaining == null) return;
        basis = '만 ' + calcAge() + '세';
      } else if (g.anchor === 'age65') {
        remaining = monthsUntilAge(65);
        if (remaining == null) return;
        basis = '만 ' + calcAge() + '세';
      }
      out.push({
        item: g,
        remaining: remaining,
        basis: basis,
        status: remaining < 0 ? 'over' : remaining <= 2 ? 'soon' : 'ok'
      });
    });
    // 같은 기한(예: 보호종료 5년 창)은 한 항목으로 묶고 정책 링크만 합칩니다.
    var grouped = [];
    var index = {};
    out.forEach(function (entry) {
      var key = entry.item.anchor + ':' + entry.remaining;
      if (index[key] == null) {
        index[key] = grouped.length;
        grouped.push({
          item: entry.item,
          remaining: entry.remaining,
          basis: entry.basis,
          status: entry.status,
          policyIds: (entry.item.policyIds || []).slice(),
          extraTitles: []
        });
      } else {
        var target = grouped[index[key]];
        (entry.item.policyIds || []).forEach(function (id) {
          if (target.policyIds.indexOf(id) === -1) target.policyIds.push(id);
        });
        if (target.item.title !== entry.item.title) target.extraTitles.push(entry.item.title);
      }
    });

    // 살아 있는 기한을 먼저, 이미 지난 기한은 뒤로 보냅니다.
    grouped.sort(function (a, b) {
      var rankA = a.remaining < 0 ? 1 : 0;
      var rankB = b.remaining < 0 ? 1 : 0;
      if (rankA !== rankB) return rankA - rankB;
      if (rankA === 1) return b.remaining - a.remaining; // 지난 기한은 최근 것부터
      return a.remaining - b.remaining;
    });
    return grouped;
  }

  function ddayText(entry) {
    var r = entry.remaining;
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
    if (s.usesRegionFund) {
      var amt = regionAmount(p);
      return '일시 ' + won(amt || 10000000) + '(' + regionLabel() + ')';
    }
    if (s.monthly) return '월 ' + won(s.monthly) + (s.months ? ' × ' + s.months + '개월' : '');
    if (s.once) return '일시 ' + won(s.once);
    if (s.months) return s.months + '개월 지원';
    return '지원 내용 확인';
  }

  /** 카드·상세에서 쓰는 짧은 금액 문구 */
  function shortAmount(p) {
    var s = p.support || {};
    if (s.usesRegionFund) return '일시 ' + won(regionAmount(p) || 0);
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

    // 제도별 최대 금액(합산이 아님을 문구로 분명히 합니다)
    var maxMonthly = 0;
    var maxOnce = 0;
    list.forEach(function (p) {
      var s = p.support || {};
      if (s.monthly && s.monthly > maxMonthly) maxMonthly = s.monthly;
      var once = s.usesRegionFund ? regionAmount(p) || 0 : s.once || 0;
      if (once > maxOnce) maxOnce = once;
    });

    var estimateEl = $('summaryEstimate');
    if (!hasProfile()) {
      estimateEl.className = 'summary-estimate muted';
      estimateEl.innerHTML = '내 상태(트랙·시점)를 넣으면 받을 수 있는 지원과 남은 기한을 계산합니다.';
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

    var chips = [];
    chips.push(TRACK_LABEL[state.track]);
    var phase = currentPhase();
    if (phase) chips.push(phase.label);
    chips.push(regionLabel());
    list
      .slice()
      .sort(function (a, b) {
        var sa = a.support || {};
        var sb = b.support || {};
        var amtA = (sa.monthly || 0) * (sa.months || 1) + (sa.once || (sa.usesRegionFund ? regionAmount(a) || 0 : 0));
        var amtB = (sb.monthly || 0) * (sb.months || 1) + (sb.once || (sb.usesRegionFund ? regionAmount(b) || 0 : 0));
        return amtB - amtA;
      })
      .slice(0, 3)
      .forEach(function (p) {
        chips.push(p.name + ' ' + shortAmount(p));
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

  function hasProfile() {
    if (state.track === 'youth') return !!(state.exitYear && state.exitMonth);
    return state.retireStatus === 'working' ? !!state.birthYear : !!(state.retireYear || state.birthYear);
  }

  // ── 렌더: 골든타임 ─────────────────────────────────────────
  function renderGolden() {
    var host = $('goldenBanner');
    var list = goldenList();

    if (!list.length) {
      var fallback =
        state.track === 'youth'
          ? {
              head: '보호종료 시점을 넣으면 남은 기한을 계산합니다',
              title: '자립수당·자립정착금·주거·의료비는 모두 5년 창 안에',
              detail:
                '보호가 끝난 연월을 넣으면 자립수당 60회차, LH 주거 신청 자격, 의료비 60개월까지 남은 개월을 세어 가장 급한 것부터 보여 드립니다.',
              id: 'self_reliance_allowance'
            }
          : {
              head: '퇴직 시점과 출생연도를 넣으면 남은 기한을 계산합니다',
              title: '실업급여 12개월 · 건보 임의계속가입 2개월 · 국민연금 60세',
              detail:
                '퇴직한 달과 출생연도를 넣으면 실업급여 수급 기한, 건보 임의계속가입 신청기한, 국민연금·기초연금 시점을 함께 계산합니다.',
              id: 'unemployment'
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

    var html = '';
    list.slice(0, 1).forEach(function (entry, idx) {
      var g = entry.item;
      var cls = 'transition-banner' + (entry.status === 'soon' || entry.status === 'over' ? ' now' : '');
      var head = entry.status === 'over' ? '기한이 지났습니다' : entry.status === 'soon' ? '지금이 마지막 구간' : '골든타임';
      html += '<div class="' + cls + '">';
      html += '<div class="transition-head-row"><div class="transition-head">' + esc(head + ' · ' + entry.basis) + '</div>';
      html += '<span class="dday ' + (entry.status === 'over' ? 'over' : entry.status === 'soon' ? 'warn' : '') + '">' + esc(ddayText(entry)) + '</span></div>';
      html += '<p class="transition-title">' + esc(g.title) + '</p>';
      html += '<p class="transition-detail">' + esc(g.detail) + '</p>';
      if (entry.extraTitles && entry.extraTitles.length) {
        html += '<p class="transition-detail" style="font-weight:700">같은 기한: ' + esc(entry.extraTitles.join(' · ')) + '</p>';
      }
      if (idx === 0) {
        html += '<div class="transition-links">';
        (entry.policyIds || g.policyIds || []).forEach(function (id) {
          var p = findPolicy(id);
          if (p) {
            html += '<button type="button" class="link-chip" data-action="detail" data-id="' + esc(id) + '">' + esc(p.name) + '</button>';
          }
        });
        html += '</div>';
      }
      html += '</div>';
    });

    var rest = list.slice(1);
    if (rest.length) {
      html += '<div class="panel golden-rest" style="margin:10px 16px 0"><div class="panel-head"><div><h2>다음 기한</h2><p>앞으로 챙길 순서입니다.</p></div></div><ul class="update-list">';
      rest.forEach(function (entry) {
        html += '<li>' + esc(entry.item.title) + ' — <b>' + esc(ddayText(entry)) + '</b></li>';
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
    if (p.track === 'both') html += '<span class="tag track">' + esc(trackLabel(p.track)) + '</span>';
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
      if (p.support && p.support.months && p.support.monthly) html += '<span>· ' + esc(p.support.months + '개월') + '</span>';
      if (p.support && p.support.usesRegionFund) html += '<span>· ' + esc(regionLabel()) + '</span>';
      html += '</span></div>';
    }

    if (options.showStatus && isSaved) {
      html += '<div class="status-line"><span class="status-badge status-' + esc(savedEntry.status || '준비중') + '">' + esc(savedEntry.status || '준비중') + '</span>';
      if (savedEntry.memo) html += '<span class="verified">메모 있음</span>';
      html += '</div>';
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
    if (head) head.textContent = TRACK_LABEL[state.track] + ' 정책 ' + list.length + '건';
    var grid = $('policyGrid');
    if (!list.length) {
      grid.innerHTML =
        '<div class="empty"><p>선택한 조건에 맞는 정책이 없습니다.</p><span>경과 기간·소득 필터를 넓히거나 다른 트랙을 눌러 보세요.</span></div>';
    } else {
      grid.innerHTML = list
        .map(function (p) {
          return cardHTML(p, {});
        })
        .join('');
    }
  }

  function renderPhasePills() {
    var wrap = $('phasePills');
    var html = '<button type="button" class="pill" data-action="phase" data-phase="all" aria-pressed="' + (state.phase === 'all') + '">전체</button>';
    phaseList().forEach(function (s) {
      html +=
        '<button type="button" class="pill" data-action="phase" data-phase="' +
        esc(s.id) +
        '" aria-pressed="' +
        (state.phase === s.id) +
        '">' +
        esc(s.label) +
        '<span class="pill-sub">' +
        esc(s.sub) +
        '</span></button>';
    });
    wrap.innerHTML = html;
  }

  function updatePhasePillState() {
    qsa('#phasePills .pill').forEach(function (pill) {
      pill.setAttribute('aria-pressed', pill.getAttribute('data-phase') === state.phase ? 'true' : 'false');
    });
  }

  function updateTrackButtons() {
    qsa('.track-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-track') === state.track ? 'true' : 'false');
    });
  }

  function updateRegionChip() {
    $('regionChipText').textContent = regionLabel();
    $('regionChip').setAttribute(
      'aria-label',
      '내 전환 상태 열기. 현재 ' + TRACK_LABEL[state.track] + ', ' + regionLabel()
    );
    $('brandSub').textContent = TRACK_LABEL[state.track] + ' · ' + regionLabel();
  }

  // ── 렌더: 체크리스트 ────────────────────────────────────────
  function checklistItems(month) {
    var all = CHECKLISTS[month] || [];
    return all.filter(function (it) {
      return it.track === 'both' || it.track === state.track;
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
    $('checklistScope').textContent = TRACK_LABEL[state.track] + '에 맞는 항목만 보여 줍니다.';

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
      html += '<span class="push-app">새출발케어 알림</span></div>';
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

    var exitYears = [];
    for (var ey = THIS_YEAR; ey >= 2018; ey -= 1) exitYears.push({ value: ey, label: ey + '년' });
    fillSelect($('exitYear'), exitYears, state.exitYear, '선택 안 함');
    fillSelect($('exitMonth'), months, state.exitMonth, '선택 안 함');

    var retireYears = [];
    for (var ry = THIS_YEAR + 1; ry >= THIS_YEAR - 25; ry -= 1) retireYears.push({ value: ry, label: ry + '년' });
    fillSelect($('retireYear'), retireYears, state.retireYear, '선택 안 함');
    fillSelect($('retireMonth'), months, state.retireMonth, '선택 안 함');
    $('retireStatus').value = state.retireStatus;

    var birthYears = [];
    for (var by = THIS_YEAR - 18; by >= 1940; by -= 1) birthYears.push({ value: by, label: by + '년' });
    fillSelect($('birthYearYouth'), birthYears, state.youthBirthYear, '선택 안 함');
    fillSelect($('birthYearSenior'), birthYears, state.birthYear, '선택 안 함');
    fillSelect($('birthMonthSenior'), months, state.birthMonth, '선택 안 함');

    fillSelect(
      $('regionSelect'),
      META.regions.map(function (r) {
        return { value: r.id, label: r.label };
      }),
      state.region
    );
    fillSelect(
      $('incomeSelect'),
      META.incomeLevels.map(function (l) {
        return { value: l.id, label: l.label };
      }),
      state.income,
      '선택 안 함'
    );
    $('homeOwner').value = state.homeOwner;

    $('trackRadioYouth').checked = state.track === 'youth';
    $('trackRadioSenior').checked = state.track === 'senior';
    syncProfileFields();
    updateExitHint();
    updateRetireHint();
  }

  function syncProfileFields() {
    var youth = state.track === 'youth';
    $('youthFields').hidden = !youth;
    $('seniorFields').hidden = youth;
    $('retireDateRow').hidden = state.retireStatus !== 'retired';
  }

  function updateExitHint() {
    var hint = $('exitHint');
    var months = monthsSinceExit();
    if (months == null) {
      hint.textContent = '자립수당 60회차·LH 주거·의료비 60개월은 모두 이 날짜에서 계산합니다.';
      return;
    }
    if (months < 0) {
      hint.textContent = '보호종료 예정일이 미래로 잡혀 있습니다. 예정일이면 그대로 두어도 됩니다.';
      return;
    }
    var left = 60 - months;
    hint.textContent =
      '보호종료 ' + months + '개월 경과 · 자립수당 ' + (left > 0 ? '최대 ' + left + '회차 남음' : '지급 기간 종료') + (months >= 60 ? ' (5년 창 종료)' : '');
  }

  function updateRetireHint() {
    var hint = $('retireHint');
    if (state.retireStatus !== 'retired') {
      hint.textContent = '퇴직하면 실업급여 12개월·건보 임의계속가입 신청기한이 이 날짜에서 시작됩니다.';
      return;
    }
    var months = monthsSinceRetire();
    if (months == null) {
      hint.textContent = '퇴직 연월을 넣으면 남은 기한을 계산합니다.';
      return;
    }
    var left = 12 - months;
    hint.textContent =
      '퇴직 ' + months + '개월 경과 · 실업급여 ' + (left > 0 ? '수급 기한 ' + left + '개월 남음' : '수급 기한 지남') +
      ' · 건보 임의계속가입 ' + (months <= 4 ? '신청 가능 구간' : '신청 기한 지남');
  }

  function openProfile() {
    initProfileSelects();
    openSheet($('profileSheet'), '#trackRadioYouth');
  }

  function applyProfile() {
    state.track = $('trackRadioSenior').checked ? 'senior' : 'youth';
    state.exitYear = $('exitYear').value;
    state.exitMonth = $('exitMonth').value;
    state.retireStatus = $('retireStatus').value;
    state.retireYear = $('retireYear').value;
    state.retireMonth = $('retireMonth').value;
    state.youthBirthYear = $('birthYearYouth').value;
    state.birthYear = $('birthYearSenior').value;
    state.birthMonth = $('birthMonthSenior').value;
    state.region = $('regionSelect').value;
    state.income = $('incomeSelect').value || 'all';
    state.homeOwner = $('homeOwner').value;
    state.phase = 'all';

    persist();
    closeSheet($('profileSheet'));
    renderAll();
    toast(hasProfile() ? '내 조건으로 다시 계산했습니다.' : '트랙과 시점을 넣으면 기한을 계산해 드립니다.');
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

  /** 내 조건에서 계산되는 개인 문구 (없으면 '') */
  function personalNote(p) {
    if (p.support && p.support.usesRegionFund) {
      var r = regionEntry(state.region);
      if (r) return '내 지역(' + r.label + ') 기준 ' + won(r.settleFund) + '입니다.';
    }
    if (p.id === 'self_reliance_allowance') {
      var exitMonths = monthsSinceExit();
      if (exitMonths != null && exitMonths >= 0) {
        var left = 60 - exitMonths;
        return left > 0
          ? '보호종료 ' + exitMonths + '개월 경과 → 받을 수 있는 회차 최대 ' + left + '회(약 ' + won(left * 500000) + ')'
          : '보호종료 ' + exitMonths + '개월 경과 → 60회차가 끝나 신규 지급 대상이 아닙니다.';
      }
    }
    if (p.id === 'unemployment') {
      var retireMonths = monthsSinceRetire();
      if (retireMonths != null) {
        var remain = 12 - retireMonths;
        return remain > 0
          ? '퇴직 ' + retireMonths + '개월 경과 → 수급 기한 ' + remain + '개월 남음'
          : '퇴직 ' + retireMonths + '개월 경과 → 수급 기한(12개월)이 지났습니다.';
      }
    }
    if (p.id === 'nhis_continue') {
      var rm = monthsSinceRetire();
      if (rm != null) {
        return rm <= 4 ? '퇴직 ' + rm + '개월 경과 → 지금이 신청 구간입니다.' : '퇴직 ' + rm + '개월 경과 → 신청 기한이 지났을 수 있습니다. 공단(1577-1000)에 확인하세요.';
      }
    }
    if (p.id === 'basic_pension' && state.birthYear) {
      var toAge = monthsUntilAge(65);
      if (toAge != null) {
        return toAge > 0 ? '만 65세까지 ' + toAge + '개월 남았습니다. 생일 한 달 전부터 신청할 수 있습니다.' : '만 65세가 지났습니다. 아직 신청하지 않았다면 지금 신청하세요.';
      }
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
      html += '<div class="detail-amount"><span class="amount-chip"><b>' + esc(amount) + '</b><span>· ' + esc((p.support && p.support.months ? p.support.months + '개월' : '지원 내용')) + '</span></span></div>';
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

    // 대상·기간 요약
    html += '<div class="detail-block"><h4>대상·기간 한눈에</h4><dl class="kv-list">';
    html += '<div class="kv-row"><dt>대상</dt><dd>' + esc(p.eligibility) + '</dd></div>';
    html += '<div class="kv-row"><dt>신청 시기</dt><dd>' + esc(p.timing) + '</dd></div>';
    html += '<div class="kv-row"><dt>트랙</dt><dd>' + esc(trackLabel(p.track)) + '</dd></div>';
    html += '</dl></div>';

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
      html += '<div class="callout local"><b>지역 전용</b>' + esc(regionLabel()) + ' 기준으로만 표시되는 사업입니다. 다른 지역은 거주 지자체 공고를 확인하세요.</div>';
    } else {
      html += '<div class="callout info"><b>' + esc(regionLabel()) + ' 기준</b>전국 공통 제도이고, 신청 창구만 지역에 따라 다릅니다.</div>';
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
    $('detailSub').textContent = p.eligibility + ' · ' + p.timing;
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

  function setTrack(track) {
    if (track !== 'youth' && track !== 'senior') return;
    state.track = track;
    state.phase = 'all';
    persist();
    updateTrackButtons();
    renderPhasePills();
    renderAll();
    toast(track === 'youth' ? '자립준비청년 트랙으로 바꿨습니다.' : '은퇴전환 5060 트랙으로 바꿨습니다.');
  }

  function setPhase(phase) {
    state.phase = phase;
    persist();
    updatePhasePillState();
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
      } else if (action === 'phase') {
        setPhase(actionEl.getAttribute('data-phase'));
      } else if (action === 'track') {
        setTrack(actionEl.getAttribute('data-track'));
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
      }
      // 프로필 시트 안의 선택은 즉시 힌트만 갱신
      if (e.target.id === 'exitYear' || e.target.id === 'exitMonth') {
        state.exitYear = $('exitYear').value;
        state.exitMonth = $('exitMonth').value;
        updateExitHint();
      }
      if (e.target.id === 'retireStatus') {
        state.retireStatus = $('retireStatus').value;
        syncProfileFields();
        updateRetireHint();
      }
      if (e.target.id === 'retireYear' || e.target.id === 'retireMonth') {
        state.retireYear = $('retireYear').value;
        state.retireMonth = $('retireMonth').value;
        updateRetireHint();
      }
      if (e.target.name === 'track') {
        state.track = e.target.value;
        syncProfileFields();
      }
    });

    $('searchInput').addEventListener('input', function (e) {
      state.search = e.target.value;
      renderRoadmap();
      renderSummary();
    });

    $('resetFiltersBtn').addEventListener('click', function () {
      state.phase = 'all';
      state.income = 'all';
      state.search = '';
      $('searchInput').value = '';
      $('incomeSelect').value = '';
      updatePhasePillState();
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
      state.exitYear = '';
      state.exitMonth = '';
      state.retireYear = '';
      state.retireMonth = '';
      state.birthYear = '';
      state.birthMonth = '';
      state.youthBirthYear = '';
      state.youthBirthMonth = '';
      state.retireStatus = 'working';
      state.homeOwner = 'no';
      state.income = 'all';
      state.phase = 'all';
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
    updateTrackButtons();
    renderPhasePills();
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
  window.__SAECHULBAL_APP__ = {
    state: state,
    list: getFilteredPolicies,
    golden: goldenList
  };
})();
