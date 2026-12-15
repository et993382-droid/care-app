/**
 * 근로안심케어 — 앱 로직
 * 데이터: window.GEUNROCARE (data/*.js 가 script 태그로 먼저 로드됨)
 * 빌드 도구·외부 CDN 없이 file:// 와 정적 호스팅 양쪽에서 동작합니다.
 */
(function () {
  'use strict';

  var DATA = window.GEUNROCARE || {};
  var META = DATA.META;
  var POLICIES = DATA.POLICIES || [];
  var CHECKLISTS = DATA.CHECKLISTS || {};
  var QUARTERS = DATA.QUARTERS || [];
  var NUM = (META && META.numbers2026) || {};

  if (!META || !POLICIES.length) {
    document.body.innerHTML = '<p style="padding:24px;font:14px sans-serif">데이터를 불러오지 못했습니다. data/ 폴더의 스크립트 경로를 확인하세요.</p>';
    return;
  }

  var STORE = {
    profile: 'geunrocare:v1:profile',
    saved: 'geunrocare:v1:saved',
    checks: 'geunrocare:v1:checks',
    reports: 'geunrocare:v1:reports'
  };

  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];

  var state = {
    tab: 'roadmap',
    situationFilter: 'all',
    situations: [],
    baseDate: '',
    ageBand: 'unknown',
    household: '1',
    region: 'seoul_dongjak',
    search: '',
    onlyUrgent: false,
    month: new Date().getMonth() + 1,
    quarter: META.currentQuarter,
    autoQuarter: META.currentQuarter,
    saved: {},
    checks: {},
    reports: [],
    showAllBanners: false,
    lastSheetOpener: null
  };

  /* ── 유틸 ─────────────────────────────────────────── */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function comma(number) {
    if (number == null || isNaN(number)) return '-';
    return String(Math.round(number)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function manwon(number) {
    if (number == null || isNaN(number) || number === 0) return '0원';
    if (number >= 10000) {
      var man = number / 10000;
      var rounded = man >= 100 ? Math.round(man) : Math.round(man * 10) / 10;
      return comma(rounded) + '만원';
    }
    return comma(number) + '원';
  }

  function num(value) {
    var n = Number(value);
    return isFinite(n) ? n : null;
  }

  function has(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function byId(list, id) {
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function policyById(id) {
    return byId(POLICIES, id);
  }

  function situationById(id) {
    return byId(META.situations, id);
  }

  function situationLabel(id) {
    var s = situationById(id);
    return s ? s.label : id;
  }

  function regionById(id) {
    return byId(META.regions, id) || META.regions[0];
  }

  function regionKey(id) {
    var region = regionById(id);
    return region.group === 'seoul' ? 'seoul' : region.group;
  }

  function ageBandById(id) {
    return byId(META.ageBands, id) || META.ageBands[META.ageBands.length - 1];
  }

  function householdNumber() {
    var h = byId(META.householdSizes, state.household);
    return h ? h.n : 1;
  }

  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function load() {
    var profile = readJSON(STORE.profile, null);
    if (profile && typeof profile === 'object') {
      if (Array.isArray(profile.situations)) {
        state.situations = profile.situations.filter(function (id) {
          return !!situationById(id);
        });
      }
      if (typeof profile.baseDate === 'string') state.baseDate = profile.baseDate;
      if (profile.ageBand) state.ageBand = profile.ageBand;
      if (profile.household) state.household = profile.household;
      if (profile.region) state.region = profile.region;
    }
    var saved = readJSON(STORE.saved, null);
    if (saved && typeof saved === 'object') state.saved = saved;
    var checks = readJSON(STORE.checks, null);
    if (checks && typeof checks === 'object') state.checks = checks;
    var reports = readJSON(STORE.reports, null);
    if (Array.isArray(reports)) state.reports = reports;
  }

  function saveProfile() {
    writeJSON(STORE.profile, {
      situations: state.situations,
      baseDate: state.baseDate,
      ageBand: state.ageBand,
      household: state.household,
      region: state.region
    });
  }

  var toastTimer = null;
  function toast(message) {
    var el = document.getElementById('toast');
    el.textContent = message;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.hidden = true;
    }, 2400);
  }

  /* ── 날짜 · D-day ─────────────────────────────────── */
  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function toISO(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function parseISO(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    var parts = iso.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return isNaN(d.getTime()) ? null : d;
  }

  function addMonths(iso, months) {
    var d = parseISO(iso);
    if (!d) return null;
    var day = d.getDate();
    var target = new Date(d.getFullYear(), d.getMonth() + months, 1);
    var lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(day, lastDay));
    return target;
  }

  function addDays(iso, days) {
    var d = parseISO(iso);
    if (!d) return null;
    d.setDate(d.getDate() + days);
    return d;
  }

  function todayDate() {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function diffDays(target) {
    var t = new Date(target.getFullYear(), target.getMonth(), target.getDate());
    return Math.round((t.getTime() - todayDate().getTime()) / 86400000);
  }

  function ddayLabel(days) {
    if (days === 0) return 'D-DAY';
    if (days > 0) return 'D-' + days;
    return 'D+' + Math.abs(days);
  }

  function currentQuarterFromDate(date) {
    return date.getFullYear() + ' Q' + (Math.floor(date.getMonth() / 3) + 1);
  }

  function formatKoreanDate(date) {
    if (!date) return '';
    return date.getFullYear() + '.' + pad(date.getMonth() + 1) + '.' + pad(date.getDate());
  }

  /* ── 골든타임 계산 ─────────────────────────────────── */
  function goldenTimesForState() {
    var out = [];
    var base = state.baseDate;
    if (!base) return out;
    META.goldenTimes.forEach(function (rule) {
      if (state.situations.indexOf(rule.situation) === -1) return;
      var target = rule.kind === 'months' ? addMonths(base, rule.offset) : addDays(base, rule.offset);
      if (!target) return;
      var days = diffDays(target);
      var now = rule.kind === 'days' && rule.offset === 0;
      out.push({
        rule: rule,
        target: target,
        days: days,
        order: now ? 0 : days,
        tone: rule.tone,
        now: now
      });
    });
    // 가까운 기한을 먼저, 이미 지난 기한은 뒤로 모읍니다.
    out.sort(function (a, b) {
      var pa = a.order < 0 ? 1 : 0;
      var pb = b.order < 0 ? 1 : 0;
      if (pa !== pb) return pa - pb;
      if (pa === 1) return b.order - a.order;
      return a.order - b.order;
    });
    return out;
  }

  function bannerToneClass(item) {
    if (item.days < 0) return 'banner__item banner__item--past';
    if (item.days <= 14) return 'banner__item banner__item--urgent';
    if (item.days <= 60) return 'banner__item banner__item--soon';
    return 'banner__item';
  }

  /* ── 예상 지원 계산 ───────────────────────────────── */
  function estimateFor(policy) {
    var est = policy.estimate || { unit: 'none' };
    var out = { monthly: 0, monthlyMax: 0, once: 0, loan: 0, voucher: 0, note: '' };
    var household = householdNumber();
    if (est.unit === 'dailyRange') {
      out.monthly = est.min * 30;
      out.monthlyMax = est.max * 30;
    } else if (est.unit === 'fixedMonthly') {
      out.monthly = est.amount;
      if (est.extraPerFamily) {
        var extra = Math.min((est.extraCap || 0), Math.max(0, household - 1) * est.extraPerFamily);
        out.monthly += extra;
      }
      out.monthlyMax = out.monthly;
    } else if (est.unit === 'householdMonthly') {
      var table = est.table || {};
      out.monthly = table[household] || table[1] || 0;
      out.monthlyMax = out.monthly;
    } else if (est.unit === 'once') {
      out.once = est.amount;
    } else if (est.unit === 'loan') {
      out.loan = est.amount;
    } else if (est.unit === 'voucher') {
      out.voucher = est.amount;
    }
    return out;
  }

  function estimateChip(policy) {
    var est = policy.estimate || { unit: 'none' };
    var e = estimateFor(policy);
    var label = '';
    if (est.unit === 'dailyRange') {
      label = '월 ' + manwon(e.monthly) + '~' + manwon(e.monthlyMax);
    } else if (est.unit === 'fixedMonthly') {
      label = '월 ' + manwon(e.monthly);
    } else if (est.unit === 'householdMonthly') {
      label = householdNumber() + '인 월 ' + manwon(e.monthly);
    } else if (est.unit === 'once') {
      label = '1회 최대 ' + manwon(e.once);
    } else if (est.unit === 'loan') {
      label = '융자 최대 ' + manwon(e.loan);
    } else if (est.unit === 'voucher') {
      label = '훈련비 최대 ' + manwon(e.voucher);
    }
    return label
      ? '<span class="card__chip card__chip--money"><svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-won" /></svg>' + esc(label) + '</span>'
      : '';
  }

  function summaryTotals(list) {
    var totals = { monthly: 0, monthlyMax: 0, once: 0, loan: 0, voucher: 0, condMonthly: 0, condMonthlyMax: 0 };
    var groups = {};
    var ungrouped = 0;
    var ungroupedMax = 0;
    list.forEach(function (p) {
      var e = estimateFor(p);
      var est = p.estimate || {};
      if (p.estimate && p.estimate.conditional) {
        // 소득·재산·재직 요건을 함께 봐야 하는 제도는 합계와 따로 보여 줍니다.
        totals.condMonthly += e.monthly;
        totals.condMonthlyMax += e.monthlyMax || e.monthly;
        return;
      }
      totals.once += e.once;
      totals.loan += e.loan;
      totals.voucher += e.voucher;
      if (!e.monthly) return;
      if (est.exclusiveGroup) {
        // 같은 사건으로 동시에 받을 수 없는 제도(예: 실업급여와 구직촉진수당)는 큰 금액 하나만 합산합니다.
        var g = groups[est.exclusiveGroup] || { monthly: 0, monthlyMax: 0 };
        g.monthly = Math.max(g.monthly, e.monthly);
        g.monthlyMax = Math.max(g.monthlyMax, e.monthlyMax || e.monthly);
        groups[est.exclusiveGroup] = g;
      } else {
        ungrouped += e.monthly;
        ungroupedMax += e.monthlyMax || e.monthly;
      }
    });
    totals.monthly = ungrouped;
    totals.monthlyMax = ungroupedMax;
    Object.keys(groups).forEach(function (k) {
      totals.monthly += groups[k].monthly;
      totals.monthlyMax += groups[k].monthlyMax;
    });
    return totals;
  }

  function contextPolicies(list) {
    // 합계는 ‘내 상황’에 해당하는 제도만 계산합니다. 목록 자체는 전체를 보여 줍니다.
    if (!state.situations.length) return list;
    var hit = list.filter(function (p) {
      return p.situations.some(function (s) {
        return state.situations.indexOf(s) !== -1;
      });
    });
    return hit.length ? hit : list;
  }

  /* ── 필터 ─────────────────────────────────────────── */
  function matchesSituation(policy) {
    // 상황 필터는 ‘보기’ 기준입니다. 내 상황에 맞는 제도를 위로 올리는 정렬은 filteredPolicies에서 합니다.
    if (state.situationFilter === 'all') return true;
    return policy.situations.indexOf(state.situationFilter) !== -1;
  }

  function filteredPolicies() {
    var q = state.search.trim().toLowerCase();
    var list = POLICIES.filter(function (p) {
      if (!matchesSituation(p)) return false;
      if (state.onlyUrgent && p.timingType !== 'urgent' && p.timingType !== 'deadline') return false;
      if (q) {
        var hay = [p.name, p.summary, p.benefit, p.categories.join(' '), p.highlights.join(' '), p.timing]
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    if (state.situations.length && state.situationFilter === 'all' && !q) {
      list.sort(function (a, b) {
        var am = a.situations.some(function (s) {
          return state.situations.indexOf(s) !== -1;
        })
          ? 0
          : 1;
        var bm = b.situations.some(function (s) {
          return state.situations.indexOf(s) !== -1;
        })
          ? 0
          : 1;
        if (am !== bm) return am - bm;
        return 0;
      });
    }
    return list;
  }

  /* ── 렌더: 프로필 · 골든타임 ───────────────────────── */
  function renderProfile() {
    var summary = document.getElementById('profileSummary');
    var bits = [];
    if (state.situations.length) {
      bits.push(
        state.situations
          .map(function (id) {
            return situationById(id).short;
          })
          .join('·')
      );
    } else {
      bits.push('내 상황 미설정');
    }
    var base = parseISO(state.baseDate);
    if (base) {
      var label = state.situations.length === 1 ? situationById(state.situations[0]).dateLabel : '기준일';
      bits.push(label + ' ' + formatKoreanDate(base));
    }
    var age = ageBandById(state.ageBand);
    if (state.ageBand !== 'unknown') bits.push(age.label.replace(/\s*\(.*\)/, ''));
    bits.push(householdNumber() + '인 가구');
    bits.push(regionById(state.region).short);
    summary.textContent = bits.join(' · ');

    var banner = document.getElementById('transitionBanner');
    var all = goldenTimesForState();

    if (!state.situations.length) {
      banner.innerHTML =
        '<div class="banner__item"><div><p class="banner__title">내 상황을 고르면 놓치면 안 되는 기한부터 보여요</p>' +
        '<p class="banner__detail">실직·산재·임금체불·생계위기 중 해당하는 상황과 기준일(퇴직일·재해일)을 넣으면 실업급여 12개월 창, 부당해고 3개월, 산재 시효를 자동으로 계산합니다.</p>' +
        '<div class="banner__links"><button type="button" class="banner__link" data-open-situation="1">내 상황 입력하기</button></div></div></div>';
      return;
    }

    if (!all.length) {
      var first = situationById(state.situations[0]);
      banner.innerHTML =
        '<div class="banner__item banner__item--soon"><div><p class="banner__title">' + esc(first.dateLabel) + '을 넣으면 D-day를 계산해 드려요</p>' +
        '<p class="banner__detail">' + esc(first.dateHint) + '</p>' +
        '<div class="banner__links"><button type="button" class="banner__link" data-open-situation="1">' + esc(first.dateLabel) + ' 입력하기</button></div></div></div>';
      return;
    }

    var items = state.showAllBanners ? all : all.slice(0, 3);
    banner.innerHTML = items
      .map(function (item) {
        var links = (item.rule.policyIds || [])
          .map(function (id) {
            var p = policyById(id);
            if (!p) return '';
            return '<button type="button" class="banner__link" data-detail-id="' + esc(id) + '">' + esc(p.name) + '</button>';
          })
          .join('');
        return (
          '<div class="' + bannerToneClass(item) + '">' +
          '<div class="banner__dday" aria-hidden="true">' + esc(item.now ? '지금' : ddayLabel(item.days)) + '</div>' +
          '<div><p class="banner__title">' + esc(item.rule.title) + '</p>' +
          '<p class="banner__detail">' + esc(item.now ? '지금 바로' : formatKoreanDate(item.target) + '까지') + ' · ' + esc(item.rule.detail) + '</p>' +
          '<div class="banner__links">' + links + '</div></div></div>'
        );
      })
      .join('');

    if (!state.showAllBanners && all.length > items.length) {
      var rest = all.slice(items.length);
      banner.innerHTML +=
        '<p class="banner__rest">그 밖에 ' +
        rest
          .slice(0, 3)
          .map(function (item) {
            return esc(item.rule.title) + ' (' + esc(item.now ? '지금' : ddayLabel(item.days)) + ')';
          })
          .join(' · ') +
        (rest.length > 3 ? ' 외 ' + (rest.length - 3) + '개' : '') +
        '</p>' +
        '<button type="button" class="banner__more" data-toggle-banners="1">기한 ' + rest.length + '개 더 보기</button>';
    }
  }

  function ageNote() {
    var age = ageBandById(state.ageBand);
    if (age.id === 'senior50' || age.id === 'senior60' || age.id === 'over70') {
      return '만 50세 이상(장애인 포함)은 소정급여일수가 최대 270일(가입 10년 이상)까지 늘어납니다.';
    }
    if (age.id === 'youth') {
      return '만 34세 이하 청년은 국민취업지원Ⅰ유형 청년특례(중위 120%·재산 5억원)로 넓게 신청할 수 있어요.';
    }
    return '';
  }

  function renderSummary() {
    var list = filteredPolicies();
    var totals = summaryTotals(contextPolicies(list));
    var bar = document.getElementById('summaryBar');
    var monthlyText = '—';
    if (totals.monthly) {
      monthlyText =
        totals.monthlyMax > totals.monthly
          ? manwon(totals.monthly) + '~' + manwon(totals.monthlyMax)
          : manwon(totals.monthly);
    }
    bar.innerHTML =
      '<div class="summarybar__cell"><p class="summarybar__label">해당 지원</p><p class="summarybar__value">' + list.length + '건</p></div>' +
      '<div class="summarybar__cell"><p class="summarybar__label">월 예상 현금</p><p class="summarybar__value">' + esc(monthlyText) + '</p></div>' +
      '<div class="summarybar__cell"><p class="summarybar__label">1회·훈련 한도</p><p class="summarybar__value">' + esc(manwon(totals.once + totals.voucher)) + '</p></div>' +
      '<p class="summarynote">내 상황에 해당하는 제도만 현금성 지원을 단순 합산한 추정치예요' +
      (totals.condMonthly ? ' · 소득·재산 요건을 채우면 해당 시 +월 ' + manwon(totals.condMonthly) : '') +
      (totals.loan ? ' · 융자 가능 최대 ' + manwon(totals.loan) + '(갚아야 하는 돈)' : '') +
      ' · 실업급여와 구직촉진수당처럼 동시에 받을 수 없는 제도는 큰 금액 하나만 넣었어요' +
      ' · 실제 금액은 소득·재산·가입기간에 따라 달라집니다.' +
      (ageNote() ? ' <b>' + esc(ageNote()) + '</b>' : '') +
      '</p>';
  }

  /* ── 렌더: 상황 필 · 카드 ─────────────────────────── */
  function renderSituationPills() {
    var items = [{ id: 'all', label: '전체' }].concat(
      META.situations.map(function (s) {
        return { id: s.id, label: s.short };
      })
    );
    document.getElementById('stagePills').innerHTML = items
      .map(function (item) {
        var active = state.situationFilter === item.id;
        return (
          '<button type="button" class="pill' + (active ? ' is-active' : '') + '" role="tab" aria-selected="' + active +
          '" data-situation="' + esc(item.id) + '">' + esc(item.label) + '</button>'
        );
      })
      .join('');
  }

  function localTextFor(policy) {
    var map = policy.localOverrides || {};
    var key = regionKey(state.region);
    return { text: map[key] || map.default || '', label: regionById(state.region).short };
  }

  function timingClass(type) {
    return 'tag tag--' + (type || 'always');
  }

  function situationTags(policy) {
    return policy.situations
      .slice(0, 3)
      .map(function (id) {
        var s = situationById(id);
        return '<span class="tag tag--region">' + esc(s ? s.short : id) + '</span>';
      })
      .join('');
  }

  function cardHTML(policy) {
    var saved = has(state.saved, policy.id);
    var local = localTextFor(policy);
    var chips = (policy.highlights || [])
      .slice(0, 3)
      .map(function (h) {
        return '<span class="card__chip">' + esc(h) + '</span>';
      })
      .join('');
    var money = estimateChip(policy);
    return (
      '<article class="card">' +
      '<div class="card__head"><div class="card__tags">' +
      '<span class="' + timingClass(policy.timingType) + '">' + esc(policy.timing) + '</span>' +
      situationTags(policy) +
      '</div>' +
      '<button type="button" class="savebtn' + (saved ? ' is-saved' : '') + '" data-save-id="' + esc(policy.id) + '" aria-pressed="' + saved + '" aria-label="' + esc(policy.name) + ' 관심 지원 ' + (saved ? '해제' : '저장') + '">' +
      '<svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-bookmark" /></svg></button></div>' +
      '<h3 class="card__title"><button type="button" class="linkbtn" style="color:inherit;font-size:inherit;font-weight:inherit;text-align:left" data-detail-id="' + esc(policy.id) + '">' + esc(policy.name) + '</button></h3>' +
      '<p class="card__sub">' + esc(policy.categories.join(' · ')) + '</p>' +
      '<p class="card__summary">' + esc(policy.summary) + '</p>' +
      (chips || money ? '<div class="card__chips">' + chips + money + '</div>' : '') +
      '<div class="card__local"><b>' + esc(local.label) + '</b> ' + esc(local.text) + '</div>' +
      '<div class="card__foot"><span class="card__meta">' + esc(policy.verifiedQuarter) + ' 검수</span>' +
      '<button type="button" class="card__open" data-detail-id="' + esc(policy.id) + '">상세·서류 보기' +
      '<svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-chevron" /></svg></button></div>' +
      '</article>'
    );
  }

  function renderRoadmap() {
    var list = filteredPolicies();
    document.getElementById('policyCount').textContent = String(list.length);
    var grid = document.getElementById('policyGrid');
    grid.innerHTML = list.length
      ? list.map(cardHTML).join('')
      : '<div class="empty"><p class="empty__title">조건에 맞는 지원이 없습니다</p><p class="empty__text">상황 필터를 ‘전체’로 바꾸거나 검색어를 지워 보세요.</p></div>';
    renderSummary();
  }

  /* ── 렌더: 체크리스트 ────────────────────────────── */
  function monthItems(month) {
    return CHECKLISTS[month] || CHECKLISTS[String(month)] || [];
  }

  function checkedKey(month, id) {
    return month + ':' + id;
  }

  function monthProgress(month) {
    var items = monthItems(month);
    var done = items.filter(function (it) {
      return state.checks[checkedKey(month, it.id)] === true;
    }).length;
    return { done: done, total: items.length, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
  }

  function renderChecklist() {
    var thisMonth = new Date().getMonth() + 1;
    document.getElementById('checklistTitle').textContent = thisMonth + '월 근로안심 체크리스트';
    document.getElementById('monthHint').textContent =
      state.month === thisMonth
        ? '이번 달(' + thisMonth + '월)에 놓치기 쉬운 신청·갱신 일정입니다.'
        : state.month + '월에 챙길 일정입니다.';

    document.getElementById('monthTabs').innerHTML = Array.from({ length: 12 }, function (_, i) {
      var m = i + 1;
      var progress = monthProgress(m);
      var cls = 'monthbtn';
      if (m === state.month) cls += ' is-active';
      if (m === thisMonth) cls += ' is-today';
      if (progress.done > 0) cls += ' has-progress';
      var label = m + '월' + (progress.done > 0 ? ' ' + progress.done + '/' + progress.total : '');
      return '<button type="button" class="' + cls + '" role="tab" aria-selected="' + (m === state.month) + '" data-month="' + m + '">' + label + '</button>';
    }).join('');

    var items = monthItems(state.month);
    var listEl = document.getElementById('checklistList');
    if (!items.length) {
      listEl.innerHTML = '<div class="empty"><p class="empty__title">이 달은 등록된 항목이 없습니다</p><p class="empty__text">다른 달을 선택해 보세요.</p></div>';
    } else {
      listEl.innerHTML = items
        .map(function (item) {
          var key = checkedKey(state.month, item.id);
          var done = state.checks[key] === true;
          var linked = (item.policyIds || [])
            .map(function (id) {
              var p = policyById(id);
              return p ? '<button type="button" class="ckitem__policy" data-detail-id="' + esc(id) + '">' + esc(p.name) + '</button>' : '';
            })
            .join('');
          return (
            '<div class="ckitem' + (done ? ' is-done' : '') + '">' +
            '<button type="button" class="ckitem__box" data-check="' + esc(key) + '" role="checkbox" aria-checked="' + done + '" aria-label="' + esc(item.text) + ' 체크">' +
            '<svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-check" /></svg></button>' +
            '<div class="ckitem__body"><p class="ckitem__text">' + esc(item.text) + '</p>' +
            '<div class="ckitem__tags"><span class="tag">' + esc(item.type) + '</span>' + linked + '</div></div></div>'
          );
        })
        .join('');
    }

    var progress = monthProgress(state.month);
    document.getElementById('monthProgressText').textContent = progress.pct + '%';
    document.getElementById('monthProgressBar').style.width = progress.pct + '%';
    document.getElementById('monthDonut').style.setProperty('--p', String(progress.pct));

    var thisMonthProgress = monthProgress(thisMonth);
    var badge = document.getElementById('checklistBadge');
    var left = thisMonthProgress.total - thisMonthProgress.done;
    if (left > 0) {
      badge.hidden = false;
      badge.textContent = String(left);
    } else {
      badge.hidden = true;
    }
  }

  /* ── 렌더: 분기 ─────────────────────────────────── */
  function quarterByCode(code) {
    for (var i = 0; i < QUARTERS.length; i += 1) {
      if (QUARTERS[i].quarter === code) return QUARTERS[i];
    }
    return QUARTERS[QUARTERS.length - 1];
  }

  function renderQuarterly() {
    document.getElementById('quarterTabs').innerHTML = QUARTERS.map(function (q) {
      var cls = 'qbtn';
      if (q.quarter === state.quarter) cls += ' is-active';
      if (q.status === 'current') cls += ' is-current';
      var parts = q.quarter.split(' ');
      var qNum = parts[1] || '';
      return (
        '<button type="button" class="' + cls + '" role="tab" aria-selected="' + (q.quarter === state.quarter) + '" data-quarter="' + esc(q.quarter) + '">' +
        '<b>' + esc(qNum.replace('Q', '')) + '분기</b><small>' + esc(parts[0]) + '</small></button>'
      );
    }).join('');

    var data = quarterByCode(state.quarter);
    document.getElementById('quarterMeta').textContent = data.reviewedAt
      ? data.reviewedAt + ' 검수 · 다음 검수 ' + META.nextReviewAt
      : '검수 예정 ' + META.nextReviewAt;

    var updates = (data.updates || [])
      .map(function (u) {
        var linked = (u.policyIds || [])
          .map(function (id) {
            var p = policyById(id);
            return p ? ' <button type="button" class="ckitem__policy" data-detail-id="' + esc(id) + '">' + esc(p.name) + '</button>' : '';
          })
          .join('');
        return '<li>' + esc(u.text) + linked + '</li>';
      })
      .join('');

    var pushes = (data.pushes || [])
      .map(function (push) {
        return (
          '<div class="push"><div class="push__top"><span class="push__target">' + esc(push.target) + '</span>' +
          '<span class="push__from">근로안심케어 알림</span></div>' +
          '<p class="push__title">' + esc(push.title) + '</p><p class="push__body">' + esc(push.body) + '</p></div>'
        );
      })
      .join('');

    document.getElementById('quarterDetail').innerHTML =
      '<div class="update"><h3 class="update__title">' + esc(data.title) + '</h3><ul class="update__list">' + updates + '</ul></div>' +
      '<p class="sectionlabel">근로자에게 보낼 알림 미리보기</p>' +
      pushes +
      '<div class="contacts"><h3 class="update__title">바로 전화할 곳</h3><div class="contacts__grid">' +
      META.contacts
        .map(function (c) {
          return (
            '<a class="contact" href="tel:' + esc(c.phone.replace(/[^0-9]/g, '')) + '">' +
            '<b>' + esc(c.name) + '</b><span>' + esc(c.phone) + '</span><small>' + esc(c.note) + '</small></a>'
          );
        })
        .join('') +
      '</div></div>';
  }

  /* ── 렌더: 관심지원 ─────────────────────────────── */
  function renderSaved() {
    var ids = Object.keys(state.saved);
    var badge = document.getElementById('savedBadge');
    if (ids.length) {
      badge.hidden = false;
      badge.textContent = String(ids.length);
    } else {
      badge.hidden = true;
    }
    document.getElementById('savedSub').textContent = ids.length
      ? ids.length + '개 지원을 저장했어요. 진행 상태와 메모를 남겨 두면 상담 때 그대로 쓸 수 있어요.'
      : '맞춤지원에서 북마크를 눌러 필요한 제도를 모아 보세요.';

    var listEl = document.getElementById('savedList');
    if (!ids.length) {
      listEl.innerHTML =
        '<div class="empty"><p class="empty__title">저장한 지원이 없습니다</p><p class="empty__text">카드 오른쪽 북마크 아이콘을 누르면 여기에 모입니다.</p></div>';
      return;
    }

    listEl.innerHTML = ids
      .map(function (id) {
        var p = policyById(id);
        if (!p) return '';
        var entry = state.saved[id] || {};
        var status = entry.status || '준비중';
        var buttons = STATUSES.map(function (s) {
          return '<button type="button" class="statusbtn' + (s === status ? ' is-active' : '') + '" data-status-id="' + esc(id) + '" data-status="' + esc(s) + '" aria-pressed="' + (s === status) + '">' + esc(s) + '</button>';
        }).join('');
        return (
          '<div class="savedcard">' +
          '<div class="card__head"><div class="card__tags"><span class="' + timingClass(p.timingType) + '">' + esc(p.timing) + '</span>' +
          situationTags(p) + '</div>' +
          '<button type="button" class="savebtn is-saved" data-save-id="' + esc(id) + '" aria-pressed="true" aria-label="' + esc(p.name) + ' 저장 해제">' +
          '<svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-bookmark" /></svg></button></div>' +
          '<h3 class="card__title"><button type="button" class="linkbtn" style="color:inherit;font-size:inherit;font-weight:inherit;text-align:left" data-detail-id="' + esc(id) + '">' + esc(p.name) + '</button></h3>' +
          '<p class="card__summary">' + esc(p.summary) + '</p>' +
          '<div class="statusrow" role="group" aria-label="' + esc(p.name) + ' 진행 상태">' + buttons + '</div>' +
          '<div class="memo"><input type="text" data-memo-id="' + esc(id) + '" maxlength="80" placeholder="한 줄 메모 (예: 12/20 고용센터 방문)" value="' + esc(entry.memo || '') + '" aria-label="' + esc(p.name) + ' 메모" /></div>' +
          '</div>'
        );
      })
      .join('');
  }

  /* ── 상세 시트 ─────────────────────────────────── */
  function docTag(type) {
    if (type === 'required') return '<span class="docs__tag docs__tag--required">필수</span>';
    if (type === 'conditional') return '<span class="docs__tag docs__tag--conditional">해당 시</span>';
    return '<span class="docs__tag docs__tag--check">확인</span>';
  }

  function renderDetail(policy) {
    var local = localTextFor(policy);
    var docs = (policy.docs || [])
      .map(function (d) {
        return (
          '<li>' + docTag(d.type) + '<span>' + esc(d.label) +
          (d.note ? '<span class="docs__note">' + esc(d.note) + '</span>' : '') + '</span></li>'
        );
      })
      .join('');

    var table = '';
    if (policy.table && policy.table.rows) {
      var head = policy.table.head
        .map(function (h) {
          return '<th scope="col">' + esc(h) + '</th>';
        })
        .join('');
      var rows = policy.table.rows
        .map(function (row) {
          return '<tr>' + row.map(function (cell) { return '<td>' + esc(cell) + '</td>'; }).join('') + '</tr>';
        })
        .join('');
      table =
        '<div class="dsec"><table class="dtable"><caption>' + esc(policy.table.title) + '</caption>' +
        '<thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    }

    var overlaps = (policy.overlapTags || []).length
      ? '<div class="dsec"><h4 class="dsec__title"><svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-alert" /></svg>중복·제한</h4><div class="overlap">' +
        policy.overlapTags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div></div>'
      : '';

    var est = estimateChip(policy);

    document.getElementById('detailTiming').textContent = policy.timing;
    document.getElementById('detailTitle').textContent = policy.name;
    document.getElementById('detailBody').innerHTML =
      '<p class="dsec__box">' + esc(policy.summary) + '</p>' +
      '<div class="kpi"><div class="kpi__cell"><p class="kpi__label">검수 분기</p><p class="kpi__value">' + esc(policy.verifiedQuarter) + '</p></div>' +
      '<div class="kpi__cell"><p class="kpi__label">예상 지원</p><p class="kpi__value">' + esc(est ? est.replace(/<[^>]*>/g, '') : '현금 환산 어려움') + '</p></div></div>' +
      '<div class="dsec"><h4 class="dsec__title">지원 내용</h4><p class="dsec__body">' + esc(policy.benefit) + '</p></div>' +
      '<div class="dsec"><h4 class="dsec__title">신청 경로</h4><p class="dsec__body">' + esc(policy.channel) + '</p>' +
      '<a class="linkout" href="' + esc(policy.officialUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(policy.urlLabel) +
      '<svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-external" /></svg></a></div>' +
      '<div class="dsec"><h4 class="dsec__title"><svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-file" /></svg>준비 서류</h4><ul class="docs">' + docs + '</ul></div>' +
      table +
      '<div class="dsec"><h4 class="dsec__title"><svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-alert" /></svg>주의사항</h4><div class="dsec__box dsec__box--warn">' + esc(policy.caution) + '</div></div>' +
      '<div class="dsec"><h4 class="dsec__title"><svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-pin" /></svg>' + esc(local.label) + ' 적용 기준</h4><div class="dsec__box dsec__box--local">' + esc(local.text) + '</div></div>' +
      overlaps +
      '<div class="detailfoot">' +
      '<button type="button" class="btn btn--outline" data-save-id="' + esc(policy.id) + '">' + (has(state.saved, policy.id) ? '관심 지원 해제' : '관심 지원 저장') + '</button>' +
      '<button type="button" class="btn btn--primary" data-close="sheetDetail">닫기</button></div>';
  }

  function openDetail(id) {
    var policy = policyById(id);
    if (!policy) return;
    renderDetail(policy);
    openSheet('sheetDetail');
  }

  /* ── 시트 제어 ─────────────────────────────────── */
  function focusables(panel) {
    return Array.prototype.slice
      .call(panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
  }

  function openSheet(id) {
    var sheet = document.getElementById(id);
    if (!sheet) return;
    state.lastSheetOpener = document.activeElement;
    sheet.hidden = false;
    document.body.classList.add('is-locked');
    var panel = sheet.querySelector('.sheet__panel');
    var list = focusables(panel);
    if (list.length) list[0].focus();
  }

  function closeSheet(id) {
    var sheet = document.getElementById(id);
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    if (!document.querySelector('.sheet:not([hidden])')) {
      document.body.classList.remove('is-locked');
    }
    if (state.lastSheetOpener && typeof state.lastSheetOpener.focus === 'function') {
      state.lastSheetOpener.focus();
    }
  }

  /* ── 내 상황 시트 ───────────────────────────────── */
  function renderSituationChips() {
    document.getElementById('situationChips').innerHTML = META.situations
      .map(function (s) {
        var on = state.situations.indexOf(s.id) !== -1;
        return (
          '<button type="button" class="typechip' + (on ? ' is-on' : '') + '" data-situation-type="' + esc(s.id) + '" aria-pressed="' + on + '">' +
          '<b>' + esc(s.label) + '</b><small>' + esc(s.desc) + '</small></button>'
        );
      })
      .join('');
  }

  function baseDateLabel() {
    if (state.situations.length === 1) return situationById(state.situations[0]).dateLabel;
    var labels = state.situations.map(function (id) {
      return situationById(id).dateLabel;
    });
    return labels.length ? labels.join('·') : '퇴직일·재해일';
  }

  function syncSituationSheet() {
    renderSituationChips();
    document.getElementById('baseDateLabel').textContent = baseDateLabel();
    document.getElementById('baseDateInput').value = state.baseDate || '';
    document.getElementById('ageBandSelect').value = state.ageBand;
    document.getElementById('householdSelect').value = state.household;
    document.getElementById('regionSelect').value = state.region;
    var base = parseISO(state.baseDate);
    var hint = [];
    hint.push(
      state.situations.length
        ? '저장된 상황: ' + state.situations.map(situationLabel).join(' · ')
        : '저장된 상황: 미설정'
    );
    if (base) hint.push('기준일 ' + formatKoreanDate(base));
    hint.push(householdNumber() + '인 가구');
    hint.push(regionById(state.region).label);
    document.getElementById('situationHint').textContent = hint.join(' · ');
  }

  function applySituation() {
    var raw = document.getElementById('baseDateInput').value;
    state.baseDate = raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : '';
    state.ageBand = document.getElementById('ageBandSelect').value;
    state.household = document.getElementById('householdSelect').value;
    state.region = document.getElementById('regionSelect').value;
    saveProfile();
    renderAll();
    closeSheet('sheetSituation');
    toast('내 상황을 저장했습니다.');
  }

  /* ── 관심지원 · 체크 · 제보 ─────────────────────── */
  function toggleSave(id) {
    if (has(state.saved, id)) {
      delete state.saved[id];
      toast('관심 지원에서 뺐습니다.');
    } else {
      state.saved[id] = { status: '준비중', memo: '', savedAt: new Date().toISOString() };
      toast('관심 지원에 저장했습니다.');
    }
    writeJSON(STORE.saved, state.saved);
    renderRoadmap();
    renderSaved();
    if (!document.getElementById('sheetDetail').hidden) {
      var policy = policyById(id);
      if (policy) renderDetail(policy);
    }
  }

  function setStatus(id, status) {
    if (!state.saved[id]) state.saved[id] = { status: status, memo: '', savedAt: new Date().toISOString() };
    state.saved[id].status = status;
    writeJSON(STORE.saved, state.saved);
    renderSaved();
    toast('진행 상태를 ‘' + status + '’로 바꿨습니다.');
  }

  function setMemo(id, memo) {
    if (!state.saved[id]) state.saved[id] = { status: '준비중', memo: memo, savedAt: new Date().toISOString() };
    state.saved[id].memo = memo;
    writeJSON(STORE.saved, state.saved);
    toast('메모를 저장했습니다.');
  }

  function toggleCheck(key) {
    if (state.checks[key]) delete state.checks[key];
    else state.checks[key] = true;
    writeJSON(STORE.checks, state.checks);
    renderChecklist();
  }

  function renderReports() {
    var listEl = document.getElementById('reportList');
    document.getElementById('reportListHint').textContent = META.reporting.storageHint;
    if (!state.reports.length) {
      listEl.innerHTML = '<div class="empty"><p class="empty__title">제보 내역이 없습니다</p><p class="empty__text">금액·기한이 달라졌다면 알려 주세요. 다음 검수에 반영합니다.</p></div>';
      return;
    }
    listEl.innerHTML = state.reports
      .slice()
      .reverse()
      .map(function (r) {
        var when = r.at ? r.at.slice(0, 10) : '';
        return (
          '<div class="push"><div class="push__top"><span class="push__target">' + esc(r.region) + '</span><span class="push__from">' + esc(when) + '</span></div>' +
          '<p class="push__title">' + esc(r.policy) + '</p><p class="push__body">' + esc(r.body) + '</p></div>'
        );
      })
      .join('');
  }

  /* ── 탭 ─────────────────────────────────────────── */
  function switchTab(tab) {
    state.tab = tab;
    ['roadmap', 'checklist', 'quarterly', 'saved'].forEach(function (name) {
      var view = document.getElementById('view-' + name);
      if (view) view.hidden = name !== tab;
      var btn = document.getElementById('tab-' + name);
      if (btn) {
        var active = name === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    });
    if (tab === 'roadmap') renderRoadmap();
    if (tab === 'checklist') renderChecklist();
    if (tab === 'quarterly') renderQuarterly();
    if (tab === 'saved') renderSaved();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderHeader() {
    document.getElementById('quarterBadge').textContent = META.currentQuarter;
    document.getElementById('reviewMeta').textContent = META.currentQuarter + ' 검수 · 다음 검수 ' + META.nextReviewAt;
    document.getElementById('headerRegion').textContent = regionById(state.region).short;
  }

  function renderAll() {
    renderHeader();
    renderProfile();
    renderSituationPills();
    renderRoadmap();
    renderChecklist();
    renderQuarterly();
    renderSaved();
    renderReports();
    syncSituationSheet();
  }

  /* ── 이벤트 ─────────────────────────────────────── */
  function bind() {
    document.querySelectorAll('.tabbar__btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    ['openSituationBtn', 'editProfileBtn', 'openRegionBtn', 'openFilterBtn'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', function () {
        syncSituationSheet();
        openSheet('sheetSituation');
      });
    });

    document.getElementById('applySituationBtn').addEventListener('click', applySituation);
    document.getElementById('todayBtn').addEventListener('click', function () {
      document.getElementById('baseDateInput').value = toISO(new Date());
    });
    document.getElementById('clearBaseDateBtn').addEventListener('click', function () {
      document.getElementById('baseDateInput').value = '';
    });

    document.getElementById('situationChips').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-situation-type]');
      if (!chip) return;
      var id = chip.getAttribute('data-situation-type');
      var index = state.situations.indexOf(id);
      if (index === -1) state.situations.push(id);
      else state.situations.splice(index, 1);
      renderSituationChips();
      document.getElementById('baseDateLabel').textContent = baseDateLabel();
    });

    document.getElementById('searchInput').addEventListener('input', function (e) {
      state.search = e.target.value;
      renderRoadmap();
    });

    document.getElementById('resetFiltersBtn').addEventListener('click', function () {
      state.situationFilter = 'all';
      state.search = '';
      state.onlyUrgent = false;
      document.getElementById('searchInput').value = '';
      renderAll();
      toast('필터를 초기화했습니다.');
    });

    document.getElementById('clearSavedBtn').addEventListener('click', function () {
      state.saved = {};
      writeJSON(STORE.saved, state.saved);
      renderAll();
      toast('저장한 지원을 모두 비웠습니다.');
    });
    document.getElementById('clearReportsBtn').addEventListener('click', function () {
      state.reports = [];
      writeJSON(STORE.reports, state.reports);
      renderReports();
      toast('제보 내역을 지웠습니다.');
    });

    document.getElementById('openReportBtn').addEventListener('click', function () {
      openSheet('sheetReport');
    });
    document.getElementById('openReportListBtn').addEventListener('click', function () {
      renderReports();
      openSheet('sheetReportList');
    });

    document.getElementById('reportForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var region = document.getElementById('reportRegion').value.trim();
      var policy = document.getElementById('reportPolicy').value.trim();
      var body = document.getElementById('reportBody').value.trim();
      if (!region || !policy || !body) return;
      state.reports.push({ region: region, policy: policy, body: body, at: new Date().toISOString() });
      writeJSON(STORE.reports, state.reports);
      e.target.reset();
      closeSheet('sheetReport');
      renderReports();
      toast('제보를 저장했습니다. 다음 분기 검수에 반영할게요.');
    });

    // 닫기 버튼·배경 클릭
    document.addEventListener('click', function (e) {
      var closer = e.target.closest('[data-close]');
      if (closer) {
        closeSheet(closer.getAttribute('data-close'));
        return;
      }
      if (e.target.classList && e.target.classList.contains('sheet')) {
        closeSheet(e.target.id);
        return;
      }
      var opener = e.target.closest('[data-open-situation]');
      if (opener) {
        syncSituationSheet();
        openSheet('sheetSituation');
        return;
      }
      var moreBanners = e.target.closest('[data-toggle-banners]');
      if (moreBanners) {
        state.showAllBanners = !state.showAllBanners;
        renderProfile();
        return;
      }
      var situationBtn = e.target.closest('[data-situation]');
      if (situationBtn) {
        state.situationFilter = situationBtn.getAttribute('data-situation');
        renderSituationPills();
        renderRoadmap();
        return;
      }
      var monthBtn = e.target.closest('[data-month]');
      if (monthBtn) {
        state.month = Number(monthBtn.getAttribute('data-month'));
        renderChecklist();
        return;
      }
      var quarterBtn = e.target.closest('[data-quarter]');
      if (quarterBtn) {
        state.quarter = quarterBtn.getAttribute('data-quarter');
        renderQuarterly();
        return;
      }
      var saveBtn = e.target.closest('[data-save-id]');
      if (saveBtn) {
        toggleSave(saveBtn.getAttribute('data-save-id'));
        return;
      }
      var detailBtn = e.target.closest('[data-detail-id]');
      if (detailBtn) {
        openDetail(detailBtn.getAttribute('data-detail-id'));
        return;
      }
      var checkBtn = e.target.closest('[data-check]');
      if (checkBtn) {
        toggleCheck(checkBtn.getAttribute('data-check'));
        return;
      }
      var statusBtn = e.target.closest('[data-status-id]');
      if (statusBtn) {
        setStatus(statusBtn.getAttribute('data-status-id'), statusBtn.getAttribute('data-status'));
      }
    });

    document.addEventListener('change', function (e) {
      var memo = e.target.closest('[data-memo-id]');
      if (memo) setMemo(memo.getAttribute('data-memo-id'), memo.value.trim());
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var open = document.querySelector('.sheet:not([hidden])');
        if (open) closeSheet(open.id);
        return;
      }
      if (e.key === 'Enter') {
        var memo = document.activeElement && document.activeElement.closest ? document.activeElement.closest('[data-memo-id]') : null;
        if (memo) {
          e.preventDefault();
          memo.blur();
        }
        return;
      }
      if (e.key === 'Tab') {
        var sheet = document.querySelector('.sheet:not([hidden])');
        if (!sheet) return;
        var panel = sheet.querySelector('.sheet__panel');
        var list = focusables(panel);
        if (!list.length) return;
        var first = list[0];
        var last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ── 시작 ───────────────────────────────────────── */
  function init() {
    load();
    var now = new Date();
    state.month = now.getMonth() + 1;
    state.autoQuarter = currentQuarterFromDate(now);
    state.quarter = QUARTERS.some(function (q) {
      return q.quarter === state.autoQuarter;
    })
      ? state.autoQuarter
      : META.currentQuarter;
    bind();
    renderAll();
    switchTab('roadmap');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
