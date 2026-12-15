/**
 * 아이봄케어 — 앱 로직
 * 데이터: window.IBOM (data/*.js 가 script 태그로 먼저 로드됨)
 * 빌드 도구·외부 CDN 없이 file:// 와 정적 호스팅 양쪽에서 동작합니다.
 */
(function () {
  'use strict';

  var DATA = window.IBOM || {};
  var META = DATA.META;
  var POLICIES = DATA.POLICIES || [];
  var CHECKLISTS = DATA.CHECKLISTS || {};
  var QUARTERS = DATA.QUARTERS || [];

  if (!META || !POLICIES.length) {
    document.body.innerHTML = '<p style="padding:24px;font:14px sans-serif">데이터를 불러오지 못했습니다. data/ 폴더의 스크립트 경로를 확인하세요.</p>';
    return;
  }

  var STORE = {
    profile: 'ibomcare:v1:profile',
    saved: 'ibomcare:v1:saved',
    checks: 'ibomcare:v1:checks',
    reports: 'ibomcare:v1:reports'
  };

  var STATUSES = ['준비중', '신청완료', '대기중', '수급중'];
  var DAY = 24 * 60 * 60 * 1000;

  var state = {
    tab: 'roadmap',
    stage: 'all',
    mode: null, // 'pregnant' | 'child'
    week: null,
    months: null,
    order: 1,
    work: 'dual',
    care: 'home',
    income: 'general',
    region: 'seoul',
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

  function won(number) {
    if (number == null || isNaN(number)) return '-';
    return comma(number) + '원';
  }

  function manwon(number) {
    if (number == null || isNaN(number)) return '-';
    var man = number / 10000;
    return (Number.isInteger(man) ? String(man) : man.toFixed(1)) + '만 원';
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

  function workLabel(id) {
    var w = byId(META.workTypes, id);
    return w ? w.label : id;
  }

  function careLabel(id) {
    var c = byId(META.careTypes, id);
    return c ? c.label : id;
  }

  function incomeLabel(id) {
    var i = byId(META.incomeLevels, id);
    return i ? i.label : id;
  }

  function regionOf(id) {
    var r = byId(META.regions, id);
    return r || META.regions[0];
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
      if (profile.mode === 'pregnant' || profile.mode === 'child') state.mode = profile.mode;
      if (typeof profile.week === 'number') state.week = profile.week;
      if (typeof profile.months === 'number') state.months = profile.months;
      if (typeof profile.order === 'number') state.order = profile.order;
      if (profile.work) state.work = profile.work;
      if (profile.care) state.care = profile.care;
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
      mode: state.mode,
      week: state.week,
      months: state.months,
      order: state.order,
      work: state.work,
      care: state.care,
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

  /* ── 날짜 계산 ────────────────────────────────────── */
  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  function addMonths(date, months) {
    var d = new Date(date.getFullYear(), date.getMonth() + months, date.getDate());
    return d;
  }

  function addYears(date, years) {
    return new Date(date.getFullYear() + years, date.getMonth(), date.getDate());
  }

  function daysBetween(from, to) {
    return Math.round((startOfDay(to) - startOfDay(from)) / DAY);
  }

  function fmtDate(date) {
    return (date.getMonth() + 1) + '월 ' + date.getDate() + '일';
  }

  function currentQuarterFromDate(date) {
    return date.getFullYear() + ' Q' + (Math.floor(date.getMonth() / 3) + 1);
  }

  function today() {
    return startOfDay(new Date());
  }

  // 임신 주차·아이 개월수로 출산(예정)일을 추정합니다.
  function context() {
    var todayDate = today();
    if (state.mode === 'pregnant' && state.week) {
      var due = addDays(todayDate, Math.max(0, (40 - state.week) * 7));
      return { mode: 'pregnant', today: todayDate, due: due, birth: due, week: state.week, months: null, estimated: true };
    }
    if (state.mode === 'child' && state.months != null) {
      var birth = addMonths(todayDate, -state.months);
      return { mode: 'child', today: todayDate, due: null, birth: birth, week: null, months: state.months, estimated: true };
    }
    return { mode: null, today: todayDate, due: null, birth: null, week: null, months: null, estimated: false };
  }

  function deadlineDate(rule, ctx) {
    if (!rule || !rule.when || !ctx) return null;
    var w = rule.when;
    if (w.type === 'week') {
      if (ctx.mode !== 'pregnant' || !ctx.week) return null;
      if (ctx.week >= w.value) return ctx.today; // 이미 도달한 구간
      return addDays(ctx.today, (w.value - ctx.week) * 7);
    }
    if (w.type === 'dueMinus') {
      if (!ctx.due) return null;
      return addDays(ctx.due, -w.value);
    }
    if (w.type === 'duePlus') {
      if (!ctx.birth) return null;
      return addDays(ctx.birth, w.value);
    }
    if (w.type === 'birthPlusMonths') {
      if (!ctx.birth) return null;
      return addMonths(ctx.birth, w.value);
    }
    if (w.type === 'childYears') {
      if (!ctx.birth) return null;
      return addYears(ctx.birth, w.value);
    }
    return null;
  }

  function applyDeadlines() {
    var ctx = context();
    if (!ctx.mode) return [];
    var out = [];
    META.deadlines.forEach(function (rule) {
      var needOk =
        rule.need === 'any' ||
        (rule.need === 'pregnancy' && ctx.mode === 'pregnant') ||
        (rule.need === 'child' && ctx.mode === 'child');
      if (!needOk) return;
      var date = deadlineDate(rule, ctx);
      if (!date) return;
      var diff = daysBetween(ctx.today, date);
      // 지난 규칙은 최근 7일만, 임신 주차 규칙은 이미 지난 구간을 반복하지 않습니다.
      if (rule.when.type === 'week') {
        if (diff < 0) return;
        if (ctx.week > rule.when.value + 1) return;
      } else if (diff < -7) {
        return;
      }
      out.push({
        rule: rule,
        date: date,
        diff: diff,
        overdue: diff < 0,
        label: diff === 0 ? 'D-DAY' : diff > 0 ? 'D-' + diff : '기한 ' + Math.abs(diff) + '일 지남',
        when: rule.when.type === 'week' && diff === 0 ? '지금' : fmtDate(date)
      });
    });
    out.sort(function (a, b) {
      return a.date - b.date;
    });
    return out;
  }

  function stageForProfile() {
    var ctx = context();
    if (ctx.mode === 'pregnant') return 'stage1';
    if (ctx.mode === 'child') {
      if (ctx.months < 2) return 'stage2';
      if (ctx.months < 24) return 'stage3';
      return 'stage4';
    }
    return 'all';
  }

  function stageLabel(id) {
    var s = byId(META.stages, id);
    return s ? s.label : id;
  }

  /* ── 예상 지원 계산 (요약 바) ─────────────────────── */
  function regionAllowanceExtra() {
    if (state.region === 'nonmetro') return META.caps.childAllowanceExtra.nonmetro;
    if (state.region === 'depop') return META.caps.childAllowanceExtra.depop;
    return 0;
  }

  function monthlyEstimate() {
    var ctx = context();
    var caps = META.caps;
    var items = [];
    if (!ctx.mode) return { total: 0, items: items, ctx: ctx };

    var months = ctx.mode === 'pregnant' ? 0 : ctx.months;
    var allowance = caps.childAllowance + regionAllowanceExtra();

    if (months < 24) {
      var age0 = months < 12;
      if (state.care === 'facility') {
        var fee = age0 ? caps.daycareFee.age0 : caps.daycareFee.age1;
        items.push({ label: '보육료', amount: fee });
        if (age0) {
          items.push({ label: '부모급여 차액', amount: caps.parentBenefitGap0 });
        }
      } else {
        items.push({ label: '부모급여', amount: age0 ? caps.parentBenefit.age0 : caps.parentBenefit.age1 });
      }
    } else if (months < 87) {
      if (state.care === 'facility') {
        var fee2 = months < 36 ? caps.daycareFee.age2 : caps.daycareFee.age35 + caps.nuriExtra;
        items.push({ label: months < 36 ? '2세반 보육료' : '3~5세 보육료·유아학비', amount: fee2 });
      } else {
        items.push({ label: '가정양육수당', amount: caps.homeCareAllowance });
      }
    }

    if (months < 108) {
      items.push({ label: '아동수당', amount: allowance });
    }

    var total = items.reduce(function (sum, item) {
      return sum + item.amount;
    }, 0);

    return { total: total, items: items, ctx: ctx };
  }

  /* ── 렌더: 헤더 ─────────────────────────────────── */
  function renderHeader() {
    var now = new Date();
    document.getElementById('quarterBadge').textContent = META.currentQuarter;
    document.getElementById('reviewMeta').textContent =
      META.currentQuarter + ' 검수 · 다음 검수 ' + META.nextReviewAt;
    document.getElementById('headerRegion').textContent =
      regionOf(state.region).short + ' · ' + (state.work === 'dual' ? '맞벌이' : '외벌이');
    var nowLabel = document.getElementById('nowLabel');
    if (nowLabel) {
      nowLabel.textContent = '오늘 ' + (now.getMonth() + 1) + '월 ' + now.getDate() + '일 · ' + currentQuarterFromDate(now);
    }
  }

  /* ── 렌더: 프로필 · D-Day ────────────────────────── */
  function renderProfile() {
    var ctx = context();
    var bits = [];
    if (ctx.mode === 'pregnant') bits.push('임신 ' + ctx.week + '주');
    if (ctx.mode === 'child') {
      var y = Math.floor(ctx.months / 12);
      var m = ctx.months % 12;
      bits.push((y > 0 ? y + '세 ' + (m > 0 ? m + '개월' : '') : ctx.months + '개월').trim());
    }
    if (ctx.mode) bits.push(state.order === 3 ? '셋째 이상' : state.order + '째');
    bits.push(state.work === 'dual' ? '맞벌이' : '외벌이');
    bits.push(careLabel(state.care));
    bits.push(regionOf(state.region).short);

    document.getElementById('profileSummary').textContent = bits.join(' · ');

    var banner = document.getElementById('deadlineBanner');
    var items = applyDeadlines();
    if (!items.length) {
      banner.innerHTML =
        '<div class="banner__item"><div><p class="banner__title">임신 주차나 아이 개월수를 넣으면 D-Day가 보여요</p>' +
        '<p class="banner__detail">출생 60일 소급, 출산 40일 전 산후도우미, 생후 18개월 6+6, 24개월 첫만남 소멸까지 자동으로 계산합니다.</p>' +
        '<div class="banner__links"><button type="button" class="banner__link" data-open-condition="1">우리 가족 상태 입력하기</button></div></div></div>';
      return;
    }
    banner.innerHTML = items
      .slice(0, 3)
      .map(function (item) {
        var tone = 'banner__item';
        if (item.overdue || item.diff <= 14) tone += ' banner__item--urgent';
        else if (item.diff <= 60) tone += ' banner__item--soon';
        var links = (item.rule.policyIds || [])
          .map(function (id) {
            var p = policyById(id);
            return p ? '<button type="button" class="banner__link" data-detail-id="' + esc(id) + '">' + esc(p.name) + '</button>' : '';
          })
          .join('');
        return (
          '<div class="' + tone + '">' +
          '<svg viewBox="0 0 24 24" class="icon icon--sm banner__icon" aria-hidden="true"><use href="#i-calendar" /></svg>' +
          '<div><p class="banner__title">' + esc(item.rule.title) + ' <span class="tag tag--deadline">' + esc(item.label) + '</span></p>' +
          '<p class="banner__detail">' + esc(item.when) + ' · ' + esc(item.rule.detail) + '</p>' +
          '<div class="banner__links">' + links + '</div></div></div>'
        );
      })
      .join('');
  }

  function renderSummary() {
    var list = filteredPolicies();
    var est = monthlyEstimate();
    var upcoming = applyDeadlines().filter(function (item) {
      return !item.overdue;
    })[0];
    var bar = document.getElementById('summaryBar');
    bar.innerHTML =
      '<div class="summarybar__cell"><p class="summarybar__label">내 조건 혜택</p><p class="summarybar__value">' + list.length + '건</p></div>' +
      '<div class="summarybar__cell"><p class="summarybar__label">' + (est.ctx.mode === 'pregnant' ? '출산 후 월 예상' : '이번 달 현금') + '</p><p class="summarybar__value">' +
      (est.total ? manwon(est.total) : '상태 입력') + '</p></div>' +
      '<div class="summarybar__cell"><p class="summarybar__label">다음 기한</p><p class="summarybar__value">' +
      (upcoming ? esc(upcoming.label) : '-') + '</p></div>';

    var breakEl = document.getElementById('estimateBreak');
    if (est.items.length) {
      breakEl.textContent =
        est.items.map(function (item) { return item.label + ' ' + manwon(item.amount); }).join(' + ') +
        ' · 보육료·바우처는 별도';
    } else {
      breakEl.textContent = '임신 주차나 아이 개월수를 입력하면 이번 달 예상 지원금을 계산해 드려요.';
    }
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

  // 소득 구간은 포함 관계입니다. 기초·차상위는 모든 혜택을, 중위 150%는 중위·일반 혜택을 봅니다.
  var INCOME_RANK = { basic: 1, median150: 2, general: 3 };

  function incomeMatches(policy) {
    var myRank = INCOME_RANK[state.income] || 3;
    var policyRank = 0;
    (policy.incomeTypes || []).forEach(function (id) {
      policyRank = Math.max(policyRank, INCOME_RANK[id] || 0);
    });
    return policyRank >= myRank;
  }

  function filteredPolicies() {
    var q = state.search.trim().toLowerCase();
    return POLICIES.filter(function (p) {
      // 검색 중에는 단계 필터를 풀어 전체 시기에서 찾습니다.
      if (!q && state.stage !== 'all' && p.stageIds.indexOf(state.stage) === -1) return false;
      if (p.workTypes.indexOf(state.work) === -1) return false;
      if (p.careTypes.indexOf(state.care) === -1) return false;
      if (!incomeMatches(p)) return false;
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
    return { text: map[state.region] || map.default || '', label: regionOf(state.region).short };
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
      '<button type="button" class="savebtn' + (saved ? ' is-saved' : '') + '" data-save-id="' + esc(policy.id) + '" aria-pressed="' + saved + '" aria-label="' + esc(policy.name) + ' 관심 혜택 ' + (saved ? '해제' : '저장') + '">' +
      '<svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-bookmark" /></svg></button></div>' +
      '<h3 class="card__title"><button type="button" class="linkbtn" style="color:inherit;font-size:inherit;font-weight:inherit;text-align:left;text-decoration:none" data-detail-id="' + esc(policy.id) + '">' + esc(policy.name) + '</button></h3>' +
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
      : '<div class="empty"><p class="empty__title">조건에 맞는 혜택이 없습니다</p><p class="empty__text">단계·소득 필터를 ‘전체’로 바꾸거나 검색어를 지워 보세요.</p></div>';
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
      state.month === thisMonth
        ? '이번 달(' + thisMonth + '월)에 놓치기 쉬운 신청·서류 일정입니다.'
        : state.month + '월에 챙길 일정입니다.';

    document.getElementById('monthTabs').innerHTML = Array.from({ length: 12 }, function (_, i) {
      var m = i + 1;
      var progress = monthProgress(m);
      var cls = 'monthbtn';
      if (m === state.month) cls += ' is-active';
      if (m === thisMonth) cls += ' is-today';
      if (progress.done > 0) cls += ' has-progress';
      return (
        '<button type="button" class="' + cls + '" role="tab" aria-selected="' + (m === state.month) + '" data-month="' + m + '" aria-label="' + m + '월 체크리스트">' +
        m + '월' + (progress.done > 0 ? '<br>' + progress.done + '/' + progress.total : '') + '</button>'
      );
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
            '<div class="ckitem__tags"><span class="tag tag--region">' + esc(item.type) + '</span>' + linked + '</div></div></div>'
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
          '<span class="push__from">아이봄케어 알림</span></div>' +
          '<p class="push__title">' + esc(push.title) + '</p><p class="push__body">' + esc(push.body) + '</p></div>'
        );
      })
      .join('');

    document.getElementById('quarterDetail').innerHTML =
      '<div class="update"><h3 class="update__title">' + esc(data.title) + '</h3><ul class="update__list">' + updates + '</ul></div>' +
      '<p class="sectionlabel">가족에게 보낼 알림 미리보기</p>' +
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
      : '로드맵에서 북마크를 눌러 필요한 혜택을 모아 보세요.';

    var listEl = document.getElementById('savedList');
    if (!ids.length) {
      listEl.innerHTML =
        '<div class="empty"><p class="empty__title">저장한 혜택이 없습니다</p><p class="empty__text">카드 오른쪽 북마크를 누르면 여기에 모입니다.</p></div>';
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
          '<span class="tag tag--region">' + esc(p.stageLabel) + '</span></div>' +
          '<button type="button" class="savebtn is-saved" data-save-id="' + esc(id) + '" aria-pressed="true" aria-label="' + esc(p.name) + ' 저장 해제">' +
          '<svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true"><use href="#i-bookmark" /></svg></button></div>' +
          '<h3 class="card__title"><button type="button" class="linkbtn" style="color:inherit;font-size:inherit;font-weight:inherit;text-align:left;text-decoration:none" data-detail-id="' + esc(id) + '">' + esc(p.name) + '</button></h3>' +
          '<p class="card__summary">' + esc(p.summary) + '</p>' +
          '<div class="statusrow" role="group" aria-label="' + esc(p.name) + ' 진행 상태">' + buttons + '</div>' +
          '<div class="memo"><input type="text" data-memo-id="' + esc(id) + '" maxlength="80" placeholder="한 줄 메모 (예: 12/20 주민센터 방문)" value="' + esc(entry.memo || '') + '" aria-label="' + esc(p.name) + ' 메모" /></div>' +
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
    var closer = sheet.querySelector('[data-close]');
    if (closer && typeof closer.blur === 'function') closer.blur();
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
    document.getElementById('orderSelect').innerHTML = META.birthOrders
      .map(function (o) {
        return '<option value="' + o.id + '">' + esc(o.label) + '</option>';
      })
      .join('');

    document.getElementById('workSelect').innerHTML = META.workTypes
      .map(function (w) {
        return '<option value="' + esc(w.id) + '">' + esc(w.label) + '</option>';
      })
      .join('');

    document.getElementById('careSelect').innerHTML = META.careTypes
      .map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.label) + '</option>';
      })
      .join('');

    document.getElementById('incomeSelect').innerHTML = META.incomeLevels
      .map(function (i) {
        return '<option value="' + esc(i.id) + '">' + esc(i.label) + '</option>';
      })
      .join('');

    document.getElementById('regionSelect').innerHTML = META.regions
      .map(function (r) {
        return '<option value="' + esc(r.id) + '">' + esc(r.label) + '</option>';
      })
      .join('');
  }

  function syncModeButtons() {
    document.querySelectorAll('#modeGroup [data-mode]').forEach(function (btn) {
      var on = btn.getAttribute('data-mode') === state.mode;
      btn.setAttribute('aria-checked', String(on));
    });
    document.getElementById('weekField').hidden = state.mode !== 'pregnant';
    document.getElementById('monthField').hidden = state.mode !== 'child';
  }

  function syncConditionSheet() {
    syncModeButtons();
    document.getElementById('weekInput').value = state.week == null ? '' : String(state.week);
    document.getElementById('monthInput').value = state.months == null ? '' : String(state.months);
    document.getElementById('orderSelect').value = String(state.order);
    document.getElementById('workSelect').value = state.work;
    document.getElementById('careSelect').value = state.care;
    document.getElementById('incomeSelect').value = state.income;
    document.getElementById('regionSelect').value = state.region;
    document.getElementById('conditionHint').textContent =
      '현재 조건: ' +
      (state.mode === 'pregnant'
        ? '임신 ' + (state.week || '?') + '주'
        : state.mode === 'child'
          ? '아이 ' + (state.months == null ? '?' : state.months) + '개월'
          : '상태 미입력') +
      ' · ' + (state.order === 3 ? '셋째 이상' : state.order + '째') +
      ' · ' + workLabel(state.work) + ' · ' + careLabel(state.care) + ' · ' + incomeLabel(state.income) +
      ' · ' + regionOf(state.region).label;
  }

  function applyCondition() {
    state.order = Number(document.getElementById('orderSelect').value) || 1;
    state.work = document.getElementById('workSelect').value;
    state.care = document.getElementById('careSelect').value;
    state.income = document.getElementById('incomeSelect').value;
    state.region = document.getElementById('regionSelect').value;

    var weekRaw = document.getElementById('weekInput').value;
    var monthRaw = document.getElementById('monthInput').value;
    if (weekRaw !== '') {
      var w = num(weekRaw);
      state.week = w == null ? null : Math.max(1, Math.min(42, Math.round(w)));
      if (!state.mode) state.mode = 'pregnant';
    }
    if (monthRaw !== '') {
      var m = num(monthRaw);
      state.months = m == null ? null : Math.max(0, Math.min(120, Math.round(m)));
    }
    if (state.mode === 'child' && monthRaw === '') state.months = state.months == null ? 6 : state.months;
    if (state.mode === 'pregnant' && !state.week) state.week = 8;

    var suggested = stageForProfile();
    if (state.stage === 'all' && suggested !== 'all') state.stage = suggested;

    saveProfile();
    renderAll();
    closeSheet('sheetCondition');
    toast('조건을 저장했습니다.');
  }

  /* ─ 검색 · 필터 ───────────────────────────────── */
  function resetFilters() {
    state.stage = 'all';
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

    function openCondition() {
      syncConditionSheet();
      openSheet('sheetCondition');
    }
    document.getElementById('editProfileBtn').addEventListener('click', openCondition);
    document.getElementById('openConditionBtn').addEventListener('click', openCondition);
    document.getElementById('openRegionBtn').addEventListener('click', openCondition);
    document.getElementById('openFilterBtn').addEventListener('click', openCondition);
    document.getElementById('applyConditionBtn').addEventListener('click', applyCondition);

    document.querySelectorAll('#modeGroup [data-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = btn.getAttribute('data-mode');
        syncModeButtons();
      });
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
        openCondition();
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
    var thisQuarter = currentQuarterFromDate(now);
    state.quarter = QUARTERS.some(function (q) { return q.quarter === thisQuarter; }) ? thisQuarter : META.currentQuarter;
    if (!INCOME_RANK[state.income]) state.income = 'general';
    if (!byId(META.workTypes, state.work)) state.work = 'dual';
    if (!byId(META.careTypes, state.care)) state.care = 'home';
    var suggested = stageForProfile();
    if (suggested !== 'all') state.stage = suggested;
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
