/**
 * 효도케어 — 앱 로직
 * 데이터: window.HYODOCARE (data/*.js 이 script 태그로 먼저 로드됨)
 * 빌드 도구·외부 CDN 없이 file:// 와 정적 호스팅 양쪽에서 동작합니다.
 */
(function () {
  'use strict';

  var DATA = window.HYODOCARE || {};
  var META = DATA.META;
  var POLICIES = DATA.POLICIES || [];
  var CHECKLISTS = DATA.CHECKLISTS || {};
  var QUARTERS = DATA.QUARTERS || [];

  if (!META || !POLICIES.length) {
    document.body.innerHTML = '<p style="padding:24px;font:14px sans-serif">데이터를 불러오지 못했습니다. data/ 폴더의 스크립트 경로를 확인하세요.</p>';
    return;
  }

  var STORE = {
    profile: 'hyodocare:v1:profile',
    saved: 'hyodocare:v1:saved',
    checks: 'hyodocare:v1:checks',
    reports: 'hyodocare:v1:reports'
  };

  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];

  var state = {
    tab: 'roadmap',
    stage: 'all',
    grade: 'all',
    income: 'all',
    age: null,
    showAllBanners: false,
    welfareRegion: 'seoul_dongjak',
    nhisRegion: 'nhis_seoul',
    search: '',
    month: new Date().getMonth() + 1,
    quarter: META.currentQuarter,
    saved: {},
    checks: {},
    reports: [],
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

  function gradeLabel(id) {
    var g = byId(META.gradeTypes, id);
    return g ? g.label : id;
  }

  function welfareRegion(id) {
    var r = byId(META.welfareRegions, id);
    return r || META.welfareRegions[META.welfareRegions.length - 1];
  }

  function nhisRegion(id) {
    var r = byId(META.nhisRegions, id);
    return r || META.nhisRegions[META.nhisRegions.length - 1];
  }

  function stageLabel(id) {
    var s = byId(META.stages, id);
    return s ? s.label : id;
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
      if (typeof profile.age === 'number') state.age = profile.age;
      if (profile.grade) state.grade = profile.grade;
      if (profile.income) state.income = profile.income;
      if (profile.welfareRegion) state.welfareRegion = profile.welfareRegion;
      if (profile.nhisRegion) state.nhisRegion = profile.nhisRegion;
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
      age: state.age,
      grade: state.grade,
      income: state.income,
      welfareRegion: state.welfareRegion,
      nhisRegion: state.nhisRegion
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

  /* ── 조건 · 전환 포인트 계산 ──────────────────────── */
  function currentQuarterFromDate(date) {
    return date.getFullYear() + ' Q' + (Math.floor(date.getMonth() / 3) + 1);
  }

  function stageForGrade(grade) {
    if (grade === 'severe') return 'stage3';
    if (grade === 'mild' || grade === 'cognitive') return 'stage2';
    if (grade === 'ungraded') return 'stage1';
    return 'all';
  }

  function homeLimitForGrade(grade) {
    var limits = META.ltc2026.homeMonthlyLimit;
    if (grade === 'severe') return limits.grade1;
    if (grade === 'mild') return limits.grade3;
    if (grade === 'cognitive') return limits.cognitive;
    return null;
  }

  function copayForIncome(income, place) {
    var key = place === 'facility' ? 'facility' : 'home';
    if (income === 'basic') return META.copay2026.medicalAid[key];
    if (income === 'discount') return META.copay2026.discount40[key];
    if (income === 'median140') return META.copay2026.normal[key];
    return META.copay2026.normal[key];
  }

  function transitionBanners() {
    var out = [];
    var age = state.age;
    var grade = state.grade;

    META.transitionPoints.forEach(function (point) {
      if (point.kind === 'age') {
        if (age == null) return;
        if (age > point.atAge + 1) return;
        var months = (point.atAge - age) * 12;
        var tone = 'banner__item';
        var when = point.label + ' 예정';
        if (age >= point.atAge) {
          tone = 'banner__item banner__item--urgent';
          when = '지금 챙기세요';
        } else if (months <= 24) {
          tone = 'banner__item banner__item--soon';
          when = months <= 1 ? '한 달 안' : '약 ' + (months >= 12 ? Math.round(months / 12) + '년' : months + '개월') + ' 뒤';
        }
        out.push({ tone: tone, when: when, point: point });
        return;
      }
      if (point.kind === 'grade') {
        if (grade === 'all') return;
        if (point.gradeIds.indexOf(grade) === -1) return;
        var isDeadline = point.id === 'gradeRenew';
        out.push({
          tone: 'banner__item' + (isDeadline ? ' banner__item--soon' : ''),
          when: isDeadline ? '기한 확인' : point.label,
          point: point
        });
      }
    });

    return out.slice(0, 3);
  }

  /* ── 렌더: 프로필 · 요약 ──────────────────────────── */
  function renderProfile() {
    var bits = [];
    if (state.age != null) bits.push('만 ' + state.age + '세');
    if (state.grade !== 'all') bits.push(gradeLabel(state.grade));
    bits.push(welfareRegion(state.welfareRegion).short);
    document.getElementById('profileSummary').textContent = bits.join(' · ');

    var banner = document.getElementById('transitionBanner');
    var all = transitionBanners();
    var items = state.showAllBanners ? all : all.slice(0, 2);
    if (!all.length) {
      banner.innerHTML =
        '<div class="banner__item"><div><p class="banner__title">어르신 만 나이를 넣으면 전환 포인트가 보여요</p>' +
        '<p class="banner__detail">만 60세(치매 검사비), 만 65세(기초연금), 등급 갱신 90일 전을 자동으로 계산합니다.</p>' +
        '<div class="banner__links"><button type="button" class="banner__link" data-open-condition="1">나이·등급 입력하기</button></div></div></div>';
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
    var limit = homeLimitForGrade(state.grade);
    var copay = copayForIncome(state.income, 'home');
    var limitLabel = '재가 월 한도';
    if (state.grade === 'severe') limitLabel = '재가 월 한도(1등급)';
    else if (state.grade === 'mild') limitLabel = '재가 월 한도(3등급)';
    else if (state.grade === 'cognitive') limitLabel = '재가 월 한도(인지지원)';
    document.getElementById('summaryBar').innerHTML =
      '<div class="summarybar__cell"><p class="summarybar__label">내 조건 해당</p><p class="summarybar__value">' + list.length + '건</p></div>' +
      '<div class="summarybar__cell"><p class="summarybar__label">' + limitLabel + '</p><p class="summarybar__value">' +
      (limit ? comma(limit) + '원' : '등급 입력') + '</p></div>' +
      '<div class="summarybar__cell"><p class="summarybar__label">재가 본인부담</p><p class="summarybar__value">' +
      (copay === 0 ? '면제' : copay + '%') + '</p></div>';
  }

  /* ── 렌더: 단계 필 · 정책 목록 ───────────────────── */
  function renderStagePills() {
    var html =
      '<button type="button" class="pill' + (state.stage === 'all' ? ' is-active' : '') + '" role="tab" aria-selected="' +
      (state.stage === 'all') + '" data-stage="all">전체</button>';
    html += META.stages
      .map(function (s) {
        var active = state.stage === s.id;
        return (
          '<button type="button" class="pill' + (active ? ' is-active' : '') + '" role="tab" aria-selected="' + active +
          '" data-stage="' + esc(s.id) + '">' + esc(s.label) + ' <small>' + esc(s.sub) + '</small></button>'
        );
      })
      .join('');
    document.getElementById('stagePills').innerHTML = html;
  }

  function filteredPolicies() {
    var q = state.search.trim().toLowerCase();
    return POLICIES.filter(function (p) {
      if (state.stage !== 'all' && p.stageIds.indexOf(state.stage) === -1) return false;
      if (state.grade !== 'all' && p.gradeTypes.indexOf(state.grade) === -1) return false;
      if (state.income !== 'all' && p.incomeTypes.indexOf(state.income) === -1) return false;
      if (q) {
        var hay = [p.name, p.summary, p.benefit, p.stageLabel, (p.categories || []).join(' '), (p.highlights || []).join(' ')]
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function localTextFor(policy) {
    var map = policy.localOverrides || {};
    if (policy.regionType === 'nhis') {
      return { text: map[state.nhisRegion] || map['nhis_other'] || map.default || '', label: nhisRegion(state.nhisRegion).short };
    }
    return { text: map[state.welfareRegion] || map.default || '', label: welfareRegion(state.welfareRegion).short };
  }

  function timingClass(type) {
    return 'tag tag--' + (type || 'always');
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
    return (
      '<article class="card">' +
      '<div class="card__head"><div class="card__tags">' +
      '<span class="' + timingClass(policy.timingType) + '">' + esc(policy.timing) + '</span>' +
      '<span class="tag tag--region">' + esc(policy.stageLabel) + '</span>' +
      '</div>' +
      '<button type="button" class="savebtn' + (saved ? ' is-saved' : '') + '" data-save-id="' + esc(policy.id) + '" aria-pressed="' + saved + '" aria-label="' + esc(policy.name) + ' 관심 정책 ' + (saved ? '해제' : '저장') + '">' +
      '<svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-bookmark" /></svg></button></div>' +
      '<h3 class="card__title"><button type="button" class="linkbtn" style="color:inherit;font-size:inherit;font-weight:inherit;text-align:left" data-detail-id="' + esc(policy.id) + '">' + esc(policy.name) + '</button></h3>' +
      '<p class="card__sub">' + esc((policy.categories || []).join(' · ')) + '</p>' +
      '<p class="card__summary">' + esc(policy.summary) + '</p>' +
      (chips ? '<div class="card__chips">' + chips + '</div>' : '') +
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
      : '<div class="empty"><p class="empty__title">조건에 맞는 정책이 없습니다</p><p class="empty__text">단계·등급·소득 필터를 ‘전체’로 바꿔 보세요.</p></div>';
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
      state.month === thisMonth ? '이번 달(' + thisMonth + '월)에 놓치기 쉬운 갱신·서류 일정입니다.' : state.month + '월에 챙길 일정입니다.';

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
        '<b>' + esc(qNum.replace('Q', '')) + '분기</b><small>' + esc(parts[0]) + (q.status === 'next' ? ' 예정' : '') + '</small></button>'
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
          '<span class="push__from">효도케어 알림</span></div>' +
          '<p class="push__title">' + esc(push.title) + '</p><p class="push__body">' + esc(push.body) + '</p></div>'
        );
      })
      .join('');

    document.getElementById('quarterDetail').innerHTML =
      '<div class="update"><h3 class="update__title">' + esc(data.title) + '</h3><ul class="update__list">' + updates + '</ul></div>' +
      '<p class="sectionlabel">가족에게 보낼 알림 미리보기</p>' +
      pushes;
  }

  /* ── 렌더: 관심정책 ─────────────────────────────── */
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
      ? ids.length + '개 정책을 저장했어요. 진행 상태와 메모를 남겨 두세요.'
      : '로드맵에서 북마크를 눌러 필요한 정책을 모아 보세요.';

    var listEl = document.getElementById('savedList');
    if (!ids.length) {
      listEl.innerHTML =
        '<div class="empty"><p class="empty__title">저장한 정책이 없습니다</p><p class="empty__text">카드 오른쪽 북마크 아이콘을 누르면 여기에 모입니다.</p></div>';
      return;
    }

    listEl.innerHTML = ids
      .map(function (id) {
        var p = policyById(id);
        if (!p) return '';
        var entry = state.saved[id] || {};
        var status = entry.status || '준비중';
        var buttons = STATUSES.map(function (s) {
          return '<button type="button" class="statusbtn' + (s === status ? ' is-active' : '') + '" data-status-id="' + esc(id) + '" data-status="' + esc(s) + '">' + esc(s) + '</button>';
        }).join('');
        return (
          '<div class="savedcard">' +
          '<div class="card__head"><div class="card__tags"><span class="' + timingClass(p.timingType) + '">' + esc(p.timing) + '</span>' +
          '<span class="tag tag--region">' + esc(p.stageLabel) + '</span></div>' +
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

    document.getElementById('detailTiming').textContent = policy.timing + ' · ' + policy.stageLabel;
    document.getElementById('detailTitle').textContent = policy.name;
    document.getElementById('detailBody').innerHTML =
      '<p class="dsec__box">' + esc(policy.summary) + '</p>' +
      '<div class="kpi"><div class="kpi__cell"><p class="kpi__label">검수 분기</p><p class="kpi__value">' + esc(policy.verifiedQuarter) + '</p></div>' +
      '<div class="kpi__cell"><p class="kpi__label">신청 시기</p><p class="kpi__value">' + esc(policy.timing) + '</p></div></div>' +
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
      '<button type="button" class="btn btn--outline" data-save-id="' + esc(policy.id) + '">' + (has(state.saved, policy.id) ? '관심 정책 해제' : '관심 정책 저장') + '</button>' +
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
    var grade = document.getElementById('gradeSelect');
    grade.innerHTML =
      '<option value="all">전체 등급</option>' +
      META.gradeTypes
        .map(function (g) {
          return '<option value="' + esc(g.id) + '">' + esc(g.label) + '</option>';
        })
        .join('');

    var income = document.getElementById('incomeSelect');
    income.innerHTML =
      '<option value="all">전체 소득 구간</option>' +
      META.incomeLevels
        .map(function (g) {
          return '<option value="' + esc(g.id) + '">' + esc(g.label) + '</option>';
        })
        .join('');

    var welfare = document.getElementById('welfareSelect');
    welfare.innerHTML = META.welfareRegions
      .map(function (r) {
        return '<option value="' + esc(r.id) + '">' + esc(r.label) + '</option>';
      })
      .join('');

    var nhis = document.getElementById('nhisSelect');
    nhis.innerHTML = META.nhisRegions
      .map(function (r) {
        return '<option value="' + esc(r.id) + '">' + esc(r.label) + '</option>';
      })
      .join('');
  }

  function syncConditionSheet() {
    document.getElementById('ageInput').value = state.age == null ? '' : String(state.age);
    document.getElementById('gradeSelect').value = state.grade;
    document.getElementById('incomeSelect').value = state.income;
    document.getElementById('welfareSelect').value = state.welfareRegion;
    document.getElementById('nhisSelect').value = state.nhisRegion;
    document.getElementById('conditionHint').textContent =
      '저장된 조건: ' + (state.age == null ? '나이 미입력' : '만 ' + state.age + '세') + ' · ' +
      (byId(META.gradeTypes, state.grade) ? gradeLabel(state.grade) : '전체 등급') + ' · ' +
      (byId(META.incomeLevels, state.income) ? byId(META.incomeLevels, state.income).label : '전체 소득') + ' · ' +
      welfareRegion(state.welfareRegion).label + ' · ' + nhisRegion(state.nhisRegion).label;
  }

  function applyCondition() {
    var ageRaw = document.getElementById('ageInput').value;
    if (ageRaw === '') {
      state.age = null;
    } else {
      var parsed = num(ageRaw);
      state.age = parsed == null ? null : Math.max(0, Math.min(120, Math.round(parsed)));
    }
    state.grade = document.getElementById('gradeSelect').value;
    state.income = document.getElementById('incomeSelect').value;
    state.welfareRegion = document.getElementById('welfareSelect').value;
    state.nhisRegion = document.getElementById('nhisSelect').value;
    if (state.stage === 'all' && state.grade !== 'all') {
      // 등급을 고르면 단계를 자동으로 맞춰 줍니다(사용자가 단계 필을 직접 고른 경우는 유지).
      var suggested = stageForGrade(state.grade);
      if (suggested !== 'all') state.stage = suggested;
    }
    saveProfile();
    renderAll();
    closeSheet('sheetCondition');
    toast('조건을 저장했습니다.');
  }

  /* ── 검색 · 필터 ───────────────────────────────── */
  function resetFilters() {
    // 필터만 되돌립니다. 나이·등급은 ‘어르신 상태’ 정보라 조건 시트에서만 바꿉니다.
    state.stage = 'all';
    state.income = 'all';
    state.search = '';
    document.getElementById('searchInput').value = '';
    renderAll();
    toast('필터를 초기화했습니다.');
  }

  /* ── 관심정책 · 체크 · 제보 ─────────────────────── */
  function toggleSave(id) {
    if (has(state.saved, id)) {
      delete state.saved[id];
      toast('관심 정책에서 뺐습니다.');
    } else {
      state.saved[id] = { status: '준비중', memo: '', savedAt: new Date().toISOString() };
      toast('관심 정책에 저장했습니다.');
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
    document.getElementById('headerRegion').textContent = welfareRegion(state.welfareRegion).short + ' · ' + nhisRegion(state.nhisRegion).short;
  }

  function renderAll() {
    renderHeader();
    renderProfile();
    renderStagePills();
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

    document.getElementById('editProfileBtn').addEventListener('click', function () {
      syncConditionSheet();
      openSheet('sheetCondition');
    });
    document.getElementById('openConditionBtn').addEventListener('click', function () {
      syncConditionSheet();
      openSheet('sheetCondition');
    });
    document.getElementById('openRegionBtn').addEventListener('click', function () {
      syncConditionSheet();
      openSheet('sheetCondition');
    });
    document.getElementById('openFilterBtn').addEventListener('click', function () {
      syncConditionSheet();
      openSheet('sheetCondition');
    });
    document.getElementById('applyConditionBtn').addEventListener('click', applyCondition);
    document.getElementById('clearAgeBtn').addEventListener('click', function () {
      document.getElementById('ageInput').value = '';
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
      toast('저장한 정책을 모두 비웠습니다.');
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
      var stageBtn = e.target.closest('[data-stage]');
      if (stageBtn) {
        state.stage = stageBtn.getAttribute('data-stage');
        renderStagePills();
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
        var open = document.querySelector('.sheet:not([hidden])');
        if (!open) return;
        var panel = open.querySelector('.sheet__panel');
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
    var thisQuarter = currentQuarterFromDate(now);
    state.quarter = QUARTERS.some(function (q) { return q.quarter === thisQuarter; }) ? thisQuarter : META.currentQuarter;
    if (state.grade !== 'all') {
      var suggested = stageForGrade(state.grade);
      if (suggested !== 'all') state.stage = suggested;
    }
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
