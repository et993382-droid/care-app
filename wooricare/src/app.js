/**
 * 우리가족케어 — 앱 로직
 * 데이터: window.WOORICARE (data/*.js 가 script 태그로 먼저 로드됨)
 * 빌드 도구·외부 CDN 없이 file:// 와 정적 호스팅 양쪽에서 동작합니다.
 */
(function () {
  'use strict';

  var DATA = window.WOORICARE || {};
  var META = DATA.META;
  var POLICIES = DATA.POLICIES || [];
  var CHECKLISTS = DATA.CHECKLISTS || {};
  var QUARTERS = DATA.QUARTERS || [];

  if (!META || !POLICIES.length) {
    document.body.innerHTML = '<p style="padding:24px;font:14px sans-serif">데이터를 불러오지 못했습니다. data/ 폴더의 스크립트 경로를 확인하세요.</p>';
    return;
  }

  var STORE = {
    profile: 'wooricare:v1:profile',
    saved: 'wooricare:v1:saved',
    checks: 'wooricare:v1:checks',
    reports: 'wooricare:v1:reports'
  };

  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];

  var state = {
    tab: 'roadmap',
    typeFilter: 'all',
    familyTypes: [],
    childCount: 'none',
    childAge: 'none',
    parentAge: null,
    income: 'all',
    region: 'seoul_dongjak',
    search: '',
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

  function familyType(id) {
    return byId(META.familyTypes, id);
  }

  function familyTypeLabel(id) {
    var t = familyType(id);
    return t ? t.label : id;
  }

  function regionById(id) {
    return byId(META.regions, id) || META.regions[0];
  }

  function regionKey(id) {
    var region = regionById(id);
    return region.group === 'seoul' ? 'seoul' : region.group;
  }

  function incomePct() {
    var level = byId(META.incomeLevels, state.income);
    return level && level.pct != null ? level.pct : null;
  }

  function incomeLabel() {
    var level = byId(META.incomeLevels, state.income);
    return level ? level.short : '소득 무관';
  }

  function childAgeBand() {
    return byId(META.childAges, state.childAge);
  }

  function childCountNumber() {
    var c = byId(META.childCounts, state.childCount);
    return c ? c.n : null;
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
      if (Array.isArray(profile.familyTypes)) {
        state.familyTypes = profile.familyTypes.filter(function (id) {
          return !!familyType(id);
        });
      }
      if (profile.childCount) state.childCount = profile.childCount;
      if (profile.childAge) state.childAge = profile.childAge;
      if (typeof profile.parentAge === 'number') state.parentAge = profile.parentAge;
      if (profile.income) state.income = profile.income;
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
      familyTypes: state.familyTypes,
      childCount: state.childCount,
      childAge: state.childAge,
      parentAge: state.parentAge,
      income: state.income,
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

  /* ── 조건 계산 ────────────────────────────────────── */
  function currentQuarterFromDate(date) {
    return date.getFullYear() + ' Q' + (Math.floor(date.getMonth() / 3) + 1);
  }

  function matchesProfile(policy) {
    if (state.typeFilter === 'all' && state.familyTypes.length) {
      var hit = policy.familyTypes.some(function (id) {
        return state.familyTypes.indexOf(id) !== -1;
      });
      if (!hit) return false;
    }
    var pct = incomePct();
    if (pct != null) {
      if (policy.incomeMax != null && pct > policy.incomeMax) return false;
      if (policy.incomeMin != null && pct <= policy.incomeMin) return false;
    }
    var count = childCountNumber();
    if (count != null && policy.childCountMin && count < policy.childCountMin) return false;
    var band = childAgeBand();
    if (band && band.id !== 'none' && policy.childAgeMax != null && band.min > policy.childAgeMax) return false;
    if (state.parentAge != null && policy.parentAgeMax != null && state.parentAge > policy.parentAgeMax) return false;
    return true;
  }

  function filteredPolicies() {
    var q = state.search.trim().toLowerCase();
    return POLICIES.filter(function (p) {
      if (state.typeFilter !== 'all') {
        if (state.typeFilter === 'single_parent') {
          if (p.familyTypes.indexOf('single_parent') === -1 && p.familyTypes.indexOf('grandparent') === -1) return false;
        } else if (p.familyTypes.indexOf(state.typeFilter) === -1) {
          return false;
        }
      }
      if (!matchesProfile(p)) return false;
      if (q) {
        var hay = [p.name, p.summary, p.benefit, p.categories.join(' '), p.highlights.join(' '), p.timing]
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function estimateFor(policy) {
    var est = policy.estimate || { unit: 'none' };
    var count = childCountNumber() || 1;
    var pct = incomePct();
    var zero = { monthly: 0, annual: 0, once: 0 };
    if (est.unit === 'none') return zero;
    if (est.maxIncome != null && pct != null && pct > est.maxIncome) return zero;
    if (est.minChildCount != null && count < est.minChildCount) return zero;
    if (est.unit === 'perChildMonthly') return { monthly: est.amount * count, annual: est.amount * count * 12, once: 0 };
    if (est.unit === 'fixedMonthly') return { monthly: est.amount, annual: est.amount * 12, once: 0 };
    if (est.unit === 'perChildAnnual') return { monthly: 0, annual: est.amount * count, once: 0 };
    if (est.unit === 'fixedAnnual') return { monthly: 0, annual: est.amount, once: 0 };
    if (est.unit === 'once') return { monthly: 0, annual: 0, once: est.amount };
    return zero;
  }

  function isConditional(policy) {
    if (policy.estimate && policy.estimate.conditional) return true;
    if (policy.parentAgeMax != null && state.parentAge == null) return true;
    var band = childAgeBand();
    if (band && band.id === 'adult' && policy.childAgeMax != null) return true;
    return false;
  }

  function summaryTotals(list) {
    var totals = { monthly: 0, annual: 0, once: 0, condMonthly: 0, condAnnual: 0 };
    list.forEach(function (p) {
      var e = estimateFor(p);
      if (isConditional(p)) {
        totals.condMonthly += e.monthly;
        totals.condAnnual += e.annual;
        return;
      }
      totals.monthly += e.monthly;
      totals.annual += e.annual;
      totals.once += e.once;
    });
    return totals;
  }

  function transitionBanners() {
    var out = [];
    var band = childAgeBand();
    var bandId = band ? band.id : 'none';
    var parentAge = state.parentAge;

    META.transitionPoints.forEach(function (point) {
      if (point.kind === 'childAge') {
        if (!band || bandId === 'none') return;
        if (point.bandIds && point.bandIds.indexOf(bandId) === -1) return;
        if (point.maxChildAge != null && band.min > point.maxChildAge) return;
        var urgent = point.id === 'age18' || point.id === 'age12';
        out.push({
          tone: 'banner__item' + (urgent ? ' banner__item--soon' : ''),
          when: point.label + ' 전후',
          point: point
        });
        return;
      }
      if (point.kind === 'parentAge') {
        if (parentAge == null) return;
        if (parentAge < point.atAge - 2) return;
        var isNow = parentAge >= point.atAge;
        out.push({
          tone: 'banner__item' + (isNow ? ' banner__item--urgent' : ' banner__item--soon'),
          when: isNow ? '지금 확인' : '만 ' + point.atAge + '세 예정',
          point: point
        });
      }
    });

    if (!out.length) {
      META.transitionPoints.forEach(function (point) {
        if (point.kind !== 'always') return;
        out.push({ tone: 'banner__item', when: point.label, point: point });
      });
    }
    return out.slice(0, 3);
  }

  /* ── 렌더: 프로필 · 요약 ──────────────────────────── */
  function renderProfile() {
    var bits = [];
    if (state.familyTypes.length) {
      bits.push(
        state.familyTypes
          .map(function (id) {
            return familyType(id).short;
          })
          .join('·')
      );
    } else {
      bits.push('가족 유형 미설정');
    }
    var count = byId(META.childCounts, state.childCount);
    if (count && state.childCount !== 'none') bits.push('자녀 ' + count.label);
    var band = childAgeBand();
    if (band && band.id !== 'none') bits.push('막내 ' + band.label);
    if (state.parentAge != null) bits.push('부모 만 ' + state.parentAge + '세');
    bits.push(incomeLabel());
    bits.push(regionById(state.region).short);
    document.getElementById('profileSummary').textContent = bits.join(' · ');

    var banner = document.getElementById('transitionBanner');
    var all = transitionBanners();
    var items = state.showAllBanners ? all : all.slice(0, 2);
    if (!all.length) {
      banner.innerHTML =
        '<div class="banner__item"><div><p class="banner__title">가족 유형을 고르면 지금 챙길 것이 먼저 보여요</p>' +
        '<p class="banner__detail">한부모·조손·다문화·다자녀와 자녀 나이를 넣으면 신청 시기와 전환 포인트를 자동으로 계산합니다.</p>' +
        '<div class="banner__links"><button type="button" class="banner__link" data-open-condition="1">가족 조건 입력하기</button></div></div></div>';
      return;
    }
    banner.innerHTML = items
      .map(function (item) {
        var links = (item.point.policyIds || [])
          .map(function (id) {
            var p = policyById(id);
            if (!p) return '';
            return '<button type="button" class="banner__link" data-detail-id="' + esc(id) + '">' + esc(p.name) + '</button>';
          })
          .join('');
        return (
          '<div class="' + item.tone + '">' +
          '<svg viewBox="0 0 24 24" class="icon icon--sm banner__icon" aria-hidden="true"><use href="#i-calendar" /></svg>' +
          '<div><p class="banner__title">' + esc(item.point.title) + '</p>' +
          '<p class="banner__detail">' + esc(item.when) + ' · ' + esc(item.point.detail) + '</p>' +
          '<div class="banner__links">' + links + '</div></div></div>'
        );
      })
      .join('');

    if (!state.showAllBanners && all.length > items.length) {
      banner.innerHTML +=
        '<button type="button" class="banner__more" data-toggle-banners="1">전환 포인트 ' + (all.length - items.length) + '개 더 보기</button>';
    }
  }

  function renderSummary() {
    var list = filteredPolicies();
    var totals = summaryTotals(list);
    if (!state.familyTypes.length) {
      document.getElementById('summaryBar').innerHTML =
        '<div class="summarybar__cell"><p class="summarybar__label">해당 혜택</p><p class="summarybar__value">' + list.length + '건</p></div>' +
        '<div class="summarybar__cell"><p class="summarybar__label">월 예상</p><p class="summarybar__value">—</p></div>' +
        '<div class="summarybar__cell"><p class="summarybar__label">연 예상</p><p class="summarybar__value">—</p></div>' +
        '<p class="summarynote">가족 유형을 설정하면 우리 집 기준 예상 지원을 계산해 드려요.</p>';
      return;
    }
    document.getElementById('summaryBar').innerHTML =
      '<div class="summarybar__cell"><p class="summarybar__label">해당 혜택</p><p class="summarybar__value">' + list.length + '건</p></div>' +
      '<div class="summarybar__cell"><p class="summarybar__label">월 예상</p><p class="summarybar__value">' + manwon(totals.monthly) + '</p></div>' +
      '<div class="summarybar__cell"><p class="summarybar__label">연 예상</p><p class="summarybar__value">' + manwon(totals.annual) + '</p></div>' +
      '<p class="summarynote">현금성 지원만 단순 합산한 추정치예요' +
      (totals.condMonthly ? ' · 해당 시 +월 ' + manwon(totals.condMonthly) : '') +
      (totals.once ? ' · 1회성 감면 최대 ' + manwon(totals.once) : '') +
      ' · 실제 금액은 소득·자녀 수에 따라 달라져요.</p>';
  }

  /* ── 렌더: 유형 필 · 정책 목록 ───────────────────── */
  function renderTypePills() {
    var items = [{ id: 'all', label: '전체' }].concat(
      META.familyTypes.map(function (t) {
        return { id: t.id === 'grandparent' ? 'single_parent' : t.id, label: t.id === 'single_parent' ? '한부모·조손' : t.label.replace('가구', '').replace('가족', '') };
      })
    );
    var seen = {};
    var html = items
      .filter(function (item) {
        if (seen[item.id]) return false;
        seen[item.id] = true;
        return true;
      })
      .map(function (item) {
        var active = state.typeFilter === item.id;
        return (
          '<button type="button" class="pill' + (active ? ' is-active' : '') + '" role="tab" aria-selected="' + active +
          '" data-type="' + esc(item.id) + '">' + esc(item.label) + '</button>'
        );
      })
      .join('');
    document.getElementById('stagePills').innerHTML = html;
  }

  function localTextFor(policy) {
    var map = policy.localOverrides || {};
    var key = regionKey(state.region);
    return { text: map[key] || map.default || '', label: regionById(state.region).short };
  }

  function timingClass(type) {
    return 'tag tag--' + (type || 'always');
  }

  function typeTags(policy) {
    return policy.familyTypes
      .slice(0, 3)
      .map(function (id) {
        return '<span class="tag tag--region">' + esc(familyType(id) ? familyType(id).short : id) + '</span>';
      })
      .join('');
  }

  function estimateChip(policy) {
    var est = policy.estimate || { unit: 'none' };
    if (est.unit === 'none') return '';
    var e = estimateFor(policy);
    var label = '';
    if (est.unit === 'perChildMonthly' || est.unit === 'fixedMonthly') label = '월 ' + manwon(e.monthly);
    else if (est.unit === 'perChildAnnual' || est.unit === 'fixedAnnual') label = '연 ' + manwon(e.annual);
    else if (est.unit === 'once') label = '1회 최대 ' + manwon(e.once);
    if (label && isConditional(policy)) label += ' (해당 시)';
    return label ? '<span class="card__chip card__chip--money"><svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-won" /></svg>' + esc(label) + '</span>' : '';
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
      typeTags(policy) +
      '</div>' +
      '<button type="button" class="savebtn' + (saved ? ' is-saved' : '') + '" data-save-id="' + esc(policy.id) + '" aria-pressed="' + saved + '" aria-label="' + esc(policy.name) + ' 관심 혜택 ' + (saved ? '해제' : '저장') + '">' +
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
      : '<div class="empty"><p class="empty__title">조건에 맞는 혜택이 없습니다</p><p class="empty__text">가족 유형·소득·자녀 나이를 바꾸거나 필터를 ‘전체’로 돌려 보세요.</p></div>';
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
    document.getElementById('monthHint').textContent =
      state.month === thisMonth ? '이번 달(' + thisMonth + '월)에 놓치기 쉬운 신청·갱신 일정입니다.' : state.month + '월에 챙길 일정입니다.';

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
          '<span class="push__from">우리가족케어 알림</span></div>' +
          '<p class="push__title">' + esc(push.title) + '</p><p class="push__body">' + esc(push.body) + '</p></div>'
        );
      })
      .join('');

    document.getElementById('quarterDetail').innerHTML =
      '<div class="update"><h3 class="update__title">' + esc(data.title) + '</h3><ul class="update__list">' + updates + '</ul></div>' +
      '<p class="sectionlabel">가구에 보낼 알림 미리보기</p>' +
      pushes;
  }

  /* ── 렌더: 관심혜택 ─────────────────────────────── */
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
      ? ids.length + '개 혜택을 저장했어요. 진행 상태와 메모를 남겨 두세요.'
      : '맞춤혜택에서 북마크를 눌러 필요한 혜택을 모아 보세요.';

    var listEl = document.getElementById('savedList');
    if (!ids.length) {
      listEl.innerHTML =
        '<div class="empty"><p class="empty__title">저장한 혜택이 없습니다</p><p class="empty__text">카드 오른쪽 북마크 아이콘을 누르면 여기에 모입니다.</p></div>';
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
          typeTags(p) + '</div>' +
          '<button type="button" class="savebtn is-saved" data-save-id="' + esc(id) + '" aria-pressed="true" aria-label="' + esc(p.name) + ' 저장 해제">' +
          '<svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-bookmark" /></svg></button></div>' +
          '<h3 class="card__title"><button type="button" class="linkbtn" style="color:inherit;font-size:inherit;font-weight:inherit;text-align:left" data-detail-id="' + esc(id) + '">' + esc(p.name) + '</button></h3>' +
          '<p class="card__summary">' + esc(p.summary) + '</p>' +
          '<div class="statusrow" role="group" aria-label="' + esc(p.name) + ' 진행 상태">' + buttons + '</div>' +
          '<div class="memo"><input type="text" data-memo-id="' + esc(id) + '" maxlength="80" placeholder="한 줄 메모 (예: 12월 20일 센터 방문)" value="' + esc(entry.memo || '') + '" aria-label="' + esc(p.name) + ' 메모" /></div>' +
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
      '<button type="button" class="btn btn--outline" data-save-id="' + esc(policy.id) + '">' + (has(state.saved, policy.id) ? '관심 혜택 해제' : '관심 혜택 저장') + '</button>' +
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

  /* ── 조건 시트 ─────────────────────────────────── */
  function fillSelects() {
    var count = document.getElementById('childCountSelect');
    count.innerHTML =
      '<option value="none">선택 안 함</option>' +
      META.childCounts
        .map(function (c) {
          return '<option value="' + esc(c.id) + '">' + esc(c.label) + '</option>';
        })
        .join('');

    var age = document.getElementById('childAgeSelect');
    age.innerHTML = META.childAges
      .map(function (a) {
        return '<option value="' + esc(a.id) + '">' + esc(a.label) + '</option>';
      })
      .join('');

    var income = document.getElementById('incomeSelect');
    income.innerHTML = META.incomeLevels
      .map(function (g) {
        return '<option value="' + esc(g.id) + '">' + esc(g.label) + '</option>';
      })
      .join('');

    var region = document.getElementById('regionSelect');
    region.innerHTML = META.regions
      .map(function (r) {
        return '<option value="' + esc(r.id) + '">' + esc(r.label) + '</option>';
      })
      .join('');
  }

  function renderFamilyTypeChips() {
    document.getElementById('familyTypeChips').innerHTML = META.familyTypes
      .map(function (t) {
        var on = state.familyTypes.indexOf(t.id) !== -1;
        return (
          '<button type="button" class="typechip' + (on ? ' is-on' : '') + '" data-family-type="' + esc(t.id) + '" aria-pressed="' + on + '">' +
          '<b>' + esc(t.label) + '</b><small>' + esc(t.desc) + '</small></button>'
        );
      })
      .join('');
  }

  function syncConditionSheet() {
    renderFamilyTypeChips();
    document.getElementById('childCountSelect').value = state.childCount;
    document.getElementById('childAgeSelect').value = state.childAge;
    document.getElementById('parentAgeInput').value = state.parentAge == null ? '' : String(state.parentAge);
    document.getElementById('incomeSelect').value = state.income;
    document.getElementById('regionSelect').value = state.region;
    var types = state.familyTypes.length
      ? state.familyTypes.map(familyTypeLabel).join('·')
      : '가족 유형 미설정';
    var count = byId(META.childCounts, state.childCount);
    var band = childAgeBand();
    document.getElementById('conditionHint').textContent =
      '저장된 조건: ' + types +
      ' · ' + (count ? '자녀 ' + count.label : '자녀 수 미입력') +
      ' · ' + (band ? band.label : '나이 미입력') +
      ' · ' + incomeLabel() + ' · ' + regionById(state.region).label;
  }

  function applyCondition() {
    var ageRaw = document.getElementById('parentAgeInput').value;
    if (ageRaw === '') {
      state.parentAge = null;
    } else {
      var parsed = num(ageRaw);
      state.parentAge = parsed == null ? null : Math.max(0, Math.min(100, Math.round(parsed)));
    }
    state.childCount = document.getElementById('childCountSelect').value;
    state.childAge = document.getElementById('childAgeSelect').value;
    state.income = document.getElementById('incomeSelect').value;
    state.region = document.getElementById('regionSelect').value;
    saveProfile();
    renderAll();
    closeSheet('sheetCondition');
    toast('가족 조건을 저장했습니다.');
  }

  /* ── 검색 · 필터 ───────────────────────────────── */
  function resetFilters() {
    // 필터만 되돌립니다. 가족 유형·나이·소득은 ‘우리 가족 조건’이라 조건 시트에서만 바꿉니다.
    state.typeFilter = 'all';
    state.search = '';
    document.getElementById('searchInput').value = '';
    renderAll();
    toast('필터를 초기화했습니다.');
  }

  /* ── 관심혜택 · 체크 · 제보 ─────────────────────── */
  function toggleSave(id) {
    if (has(state.saved, id)) {
      delete state.saved[id];
      toast('관심 혜택에서 뺐습니다.');
    } else {
      state.saved[id] = { status: '준비중', memo: '', savedAt: new Date().toISOString() };
      toast('관심 혜택에 저장했습니다.');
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
      listEl.innerHTML = '<div class="empty"><p class="empty__title">제보 내역이 없습니다</p><p class="empty__text">지역 기준이 달라졌다면 알려 주세요. 다음 검수에 반영합니다.</p></div>';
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
    renderTypePills();
    renderRoadmap();
    renderChecklist();
    renderQuarterly();
    renderSaved();
    renderReports();
    syncConditionSheet();
  }

  /* ── 이벤트 ─────────────────────────────────────── */
  function bind() {
    document.querySelectorAll('.tabbar__btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    ['openConditionBtn', 'editProfileBtn', 'openRegionBtn', 'openFilterBtn'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', function () {
        syncConditionSheet();
        openSheet('sheetCondition');
      });
    });

    document.getElementById('applyConditionBtn').addEventListener('click', applyCondition);
    document.getElementById('clearParentAgeBtn').addEventListener('click', function () {
      document.getElementById('parentAgeInput').value = '';
    });

    document.getElementById('familyTypeChips').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-family-type]');
      if (!chip) return;
      var id = chip.getAttribute('data-family-type');
      var index = state.familyTypes.indexOf(id);
      if (index === -1) state.familyTypes.push(id);
      else state.familyTypes.splice(index, 1);
      renderFamilyTypeChips();
    });

    document.getElementById('searchInput').addEventListener('input', function (e) {
      state.search = e.target.value;
      renderRoadmap();
    });

    document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
    document.getElementById('clearSavedBtn').addEventListener('click', function () {
      state.saved = {};
      writeJSON(STORE.saved, state.saved);
      renderAll();
      toast('저장한 혜택을 모두 비웠습니다.');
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
      var opener = e.target.closest('[data-open-condition]');
      if (opener) {
        syncConditionSheet();
        openSheet('sheetCondition');
        return;
      }
      var moreBanners = e.target.closest('[data-toggle-banners]');
      if (moreBanners) {
        state.showAllBanners = !state.showAllBanners;
        renderProfile();
        return;
      }
      var typeBtn = e.target.closest('[data-type]');
      if (typeBtn) {
        state.typeFilter = typeBtn.getAttribute('data-type');
        renderTypePills();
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
    state.quarter = QUARTERS.some(function (q) { return q.quarter === state.autoQuarter; })
      ? state.autoQuarter
      : META.currentQuarter;
    fillSelects();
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
