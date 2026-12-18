/**
 * 늘품 시리즈 — 공통 화면 엔진 (디자인 시스템 v0.4 · 플랫 리스트)
 * 데이터: data/meta.js(META + config), data/policies.js, data/checklists.js, data/quarterly.js
 * file:// 에서도 동작하도록 모든 데이터는 script 태그로 window.NEULPUM_APP 에 모입니다.
 */
(function () {
  'use strict';

  var DATA = window.NEULPUM_APP || {};
  var META = DATA.META || {};
  var CFG = META.config || {};
  var POLICIES = DATA.POLICIES || [];
  var CHECKLISTS = DATA.CHECKLISTS || {};
  var QUARTERS = DATA.QUARTERS || [];

  var STORE_KEY = CFG.storeKey || 'neulpum-app:v1';
  var DOC_TYPE_LABEL = { required: '필수', conditional: '해당 시', check: '기관 확인' };
  var STATUS_LIST = ['준비 중', '신청함', '완료'];

  var state = {
    pill: 'all',
    profile: {},
    query: '',
    saved: {},
    checks: {},
    docs: {},
    tab: 'home',
    month: new Date().getMonth() + 1
  };

  var lastFocus = null;
  var toastTimer = null;
  var nearest = null;

  /* ── 유틸 ─────────────────────────────── */
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function manWon(won) {
    var man = Math.floor(won / 10000);
    var rest = won % 10000;
    if (!man) return won.toLocaleString('ko-KR') + '원';
    if (!rest) return man.toLocaleString('ko-KR') + '만 원';
    return man.toLocaleString('ko-KR') + '만 ' + rest.toLocaleString('ko-KR') + '원';
  }

  function fmtDate(iso) {
    if (!iso) return '-';
    return iso.replace(/-/g, '.');
  }

  function defaultProfile() {
    var out = {};
    (CFG.fields || []).forEach(function (field) {
      out[field.key] = field.def !== undefined ? field.def : field.type === 'number' ? null : 'all';
    });
    return out;
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved.profile) {
        Object.keys(state.profile).forEach(function (key) {
          if (saved.profile[key] !== undefined) state.profile[key] = saved.profile[key];
        });
        Object.keys(saved.profile).forEach(function (key) {
          if (state.profile[key] === undefined) state.profile[key] = saved.profile[key];
        });
        // 2026.7.1 전남광주통합특별시 이전 저장값(광주·전남)을 통합 지역으로 이어 줍니다.
        var regionKey = CFG.regionKey || 'region';
        if (state.profile[regionKey] === 'gwangju' || state.profile[regionKey] === 'jeonnam') {
          state.profile[regionKey] = 'gwangju_jeonnam';
        }
      }
      if (saved.pill) state.pill = saved.pill;
      if (saved.saved && typeof saved.saved === 'object') state.saved = saved.saved;
      if (saved.checks && typeof saved.checks === 'object') state.checks = saved.checks;
      if (saved.docs && typeof saved.docs === 'object') state.docs = saved.docs;
      if (saved.month) state.month = Number(saved.month) || state.month;
    } catch (err) {
      /* 저장소를 못 쓰면 기본값으로 진행 */
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(
        STORE_KEY,
        JSON.stringify({
          profile: state.profile,
          pill: state.pill,
          saved: state.saved,
          checks: state.checks,
          docs: state.docs,
          month: state.month
        })
      );
    } catch (err) {
      /* 저장 실패는 화면을 막지 않음 */
    }
  }

  function toast(message) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-on');
      toastTimer = setTimeout(function () {
        el.hidden = true;
      }, 220);
    }, 1700);
  }

  /* ── 데이터 해석 ──────────────────────── */
  function findPolicy(id) {
    for (var i = 0; i < POLICIES.length; i += 1) {
      if (POLICIES[i].id === id) return POLICIES[i];
    }
    return null;
  }

  function searchText(p) {
    var parts = [p.name, p.summary, p.benefit, p.eligibility, p.timing, p.channel].concat(
      p.categories || [],
      p.highlights || [],
      p.rules || []
    );
    return parts.join(' ').toLowerCase();
  }

  function matched(useQuery) {
    var q = useQuery ? state.query.trim().toLowerCase() : '';
    return POLICIES.filter(function (p) {
      if (state.pill !== 'all' && !(CFG.matchPill ? CFG.matchPill(p, state.pill) : true)) return false;
      if (CFG.matchProfile && !CFG.matchProfile(p, state.profile)) return false;
      if (q && searchText(p).indexOf(q) === -1) return false;
      return true;
    });
  }

  // 행에 보이는 한 줄 — 금액이 있는 강조 문구를 먼저 고릅니다.
  function amountText(p) {
    var list = p.highlights || [];
    for (var i = 0; i < list.length; i += 1) {
      if (/[0-9][0-9,.]*\s*(만\s*)?원/.test(list[i])) return list[i];
    }
    return list[0] || '';
  }

  function targetText(p) {
    if (CFG.target) return CFG.target(p);
    return p.eligibility || p.timing || '';
  }

  function localText(p) {
    if (!CFG.local) return '';
    return CFG.local(p, state.profile) || '';
  }

  function conditionText() {
    if (CFG.condition) return CFG.condition(state.profile, state.pill);
    return state.pill === 'all' ? '내 조건 전체' : pillLabel(state.pill);
  }

  function pillLabel(id) {
    var stages = META.stages || [];
    for (var i = 0; i < stages.length; i += 1) {
      if (stages[i].id === id) return stages[i].label;
    }
    return '지금';
  }

  function regionShort() {
    var list = (CFG.regionOptions ? CFG.regionOptions() : META.regions) || [];
    var key = CFG.regionKey || 'region';
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === state.profile[key]) return list[i].short || list[i].label;
    }
    return list.length ? list[0].short || list[0].label : '전국';
  }

  /* ── 아이콘 (v0.4 듀오톤 면 아이콘 · 24 그리드) ───────── */
  var ICON_ART = {
    voucher:
      '<path d="M4.3 5.4h12.9v13.2H4.3a2.7 2.7 0 0 1-2.7-2.7V8.1a2.7 2.7 0 0 1 2.7-2.7Z"/><rect x="18.4" y="5.4" width="4" height="13.2" rx="2"/><rect x="6.4" y="8.2" width="5.6" height="1.9" rx=".95" fill-opacity=".42"/><rect x="6.4" y="13.9" width="5.6" height="1.9" rx=".95" fill-opacity=".42"/>',
    blocks:
      '<rect x="3.2" y="13.1" width="7.7" height="7.7" rx="2.1"/><rect x="8.2" y="4.1" width="7.7" height="7.7" rx="2.1"/><rect x="13.1" y="13.1" width="7.7" height="7.7" rx="2.1" fill-opacity=".42"/>',
    cash:
      '<path fill-rule="evenodd" d="M6.1 5.8h11.8a3.3 3.3 0 0 1 3.3 3.3v5.8a3.3 3.3 0 0 1-3.3 3.3H6.1a3.3 3.3 0 0 1-3.3-3.3V9.1a3.3 3.3 0 0 1 3.3-3.3Zm5.9 3.1a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Z"/><circle cx="6.4" cy="12" r="1.5" fill-opacity=".42"/><circle cx="17.6" cy="12" r="1.5" fill-opacity=".42"/>',
    medical:
      '<rect x="9.7" y="4.3" width="4.6" height="15.4" rx="2.2"/><rect x="4.3" y="9.7" width="15.4" height="4.6" rx="2.2"/>',
    counsel:
      '<path d="M12 4.1c4.9 0 8.9 3 8.9 6.9s-4 6.9-8.9 6.9c-1 0-1.9-.1-2.8-.4l-3.8 1.6a.9.9 0 0 1-1.2-1.1l.7-2.6a6.5 6.5 0 0 1-1.8-4.4c0-3.9 4-6.9 8.9-6.9Z"/><circle cx="8.3" cy="11" r="1.25" fill-opacity=".42"/><circle cx="12" cy="11" r="1.25" fill-opacity=".42"/><circle cx="15.7" cy="11" r="1.25" fill-opacity=".42"/>',
    transition:
      '<path d="M21.2 3.1a1.3 1.3 0 0 1 .5 1.5l-5.9 15.6a1.3 1.3 0 0 1-2.35.2l-3-5.1-5.1-3a1.3 1.3 0 0 1 .2-2.35L21.2 3.1Z"/><path d="M9.9 15.6 4.6 20.9a.9.9 0 0 1-1.5-.63v-3.4a1.3 1.3 0 0 1 .38-.92l4.9-4.9Z" fill-opacity=".42"/>',
    living:
      '<path d="M7.9 9.4a4.1 4.1 0 0 1 8.2 0h-2.2a1.9 1.9 0 0 0-3.8 0Z"/><path d="M3.4 9.4h17.2l-1.7 9.2a2.3 2.3 0 0 1-2.3 1.9H7.4a2.3 2.3 0 0 1-2.3-1.9Z"/><rect x="8.9" y="11.6" width="1.5" height="5.6" rx=".75" fill-opacity=".42"/><rect x="13.6" y="11.6" width="1.5" height="5.6" rx=".75" fill-opacity=".42"/>',
    device:
      '<path fill-rule="evenodd" d="M8.8 10.6a5.8 5.8 0 1 0 0 11.6 5.8 5.8 0 0 0 0-11.6Zm0 2.5a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6Z"/><circle cx="16.2" cy="4.4" r="2.1"/><rect x="15.1" y="6.9" width="2.5" height="7.4" rx="1.25"/><rect x="11.2" y="10.7" width="6.4" height="2.5" rx="1.25"/><rect x="11.2" y="12.9" width="2.3" height="3.2" rx="1.15"/>',
    care:
      '<path d="M12 20.6a1.6 1.6 0 0 1-1-.35C8.4 18.3 3.4 14.5 3.4 10.2A4.9 4.9 0 0 1 12 6.9a4.9 4.9 0 0 1 8.6 3.3c0 4.3-5 8.1-7.6 10.05a1.6 1.6 0 0 1-1 .35Z"/><path d="M12 9.1a2.7 2.7 0 0 1 4.8 1.8c0 2.3-2.7 4.6-4.8 6-1.4-1-3-2.3-3.8-3.7Z" fill-opacity=".42"/>',
    education:
      '<path d="M12 3.9 22.1 8.3a1 1 0 0 1 0 1.85L12 14.5 1.9 10.15a1 1 0 0 1 0-1.85Z"/><path d="M6.4 12.3v3.9c0 1.8 2.5 3.2 5.6 3.2s5.6-1.4 5.6-3.2v-3.9l-5.6 2.4Z" fill-opacity=".42"/>',
    discount:
      '<path fill-rule="evenodd" d="M7.9 4.4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z"/><path fill-rule="evenodd" d="M16.1 12.6a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z"/><rect x="10.6" y="3.2" width="3.4" height="17.6" rx="1.7" transform="rotate(45 12.3 12)"/>',
    family:
      '<circle cx="8.2" cy="7.5" r="3.1"/><path d="M2.9 19.9c0-3.4 2.4-5.6 5.3-5.6s5.3 2.2 5.3 5.6Z"/><circle cx="16.6" cy="11.6" r="2.4" fill-opacity=".42"/><path d="M13.3 19.9c0-2.6 1.5-4.5 3.3-4.5s3.3 1.9 3.3 4.5Z" fill-opacity=".42"/>',
    home:
      '<path d="M12 3.4 20.9 10.3a1.1 1.1 0 0 1-.68 1.97H3.78a1.1 1.1 0 0 1-.68-1.97Z"/><path d="M5.3 11.9h13.4v7.1a1.6 1.6 0 0 1-1.6 1.6h-2.9v-4.7h-4.4v4.7H6.9a1.6 1.6 0 0 1-1.6-1.6Z" fill-opacity=".42"/>',
    piggy:
      '<path d="M11.6 5.6c4.6 0 8.2 3 8.2 6.7 0 2-1.1 3.8-2.9 5v1.4a1.1 1.1 0 0 1-1.1 1.1h-1a1.1 1.1 0 0 1-1.1-1.1v-.5H10v.5a1.1 1.1 0 0 1-1.1 1.1h-1a1.1 1.1 0 0 1-1.1-1.1v-1.5a8.3 8.3 0 0 1-2.1-3.5H3.6a.9.9 0 0 1-.9-.9v-1.1a.9.9 0 0 1 .9-.9h1.2c.5-1.9 1.8-3.5 3.5-4.5l.3-1.6a.9.9 0 0 1 .9-.7h1.2a.9.9 0 0 1 .9.9Z"/><circle cx="16.6" cy="10.9" r="1.35" fill-opacity=".42"/><rect x="9.4" y="8.4" width="4.6" height="1.6" rx=".8" fill-opacity=".42"/>',
    briefcase:
      '<rect x="3.1" y="7.6" width="17.8" height="11.9" rx="2.6"/><path d="M8.8 8.3V6.4A2.3 2.3 0 0 1 11.1 4.1h1.8a2.3 2.3 0 0 1 2.3 2.3v1.9h-2.1V6.5a.3.3 0 0 0-.3-.3h-1.6a.3.3 0 0 0-.3.3v1.8Z"/><rect x="6.2" y="11.4" width="11.6" height="5" rx="1.8" fill-opacity=".42"/><rect x="10.3" y="11.9" width="3.4" height="3" rx="1"/>',
    receipt:
      '<path fill-rule="evenodd" d="M6.7 3.4h10.6a1.6 1.6 0 0 1 1.6 1.6v14.9a.7.7 0 0 1-1.1.58l-1.7-1.24-1.7 1.24a.7.7 0 0 1-.84 0L12 19.24l-1.66 1.24a.7.7 0 0 1-.84 0l-1.7-1.24-1.7 1.24a.7.7 0 0 1-1.1-.58V5a1.6 1.6 0 0 1 1.6-1.6Zm2.4 3.4a.9.9 0 0 0 0 1.8h5.8a.9.9 0 0 0 0-1.8Zm0 3.9a.9.9 0 0 0 0 1.8h5.8a.9.9 0 0 0 0-1.8Zm0 3.9a.9.9 0 0 0 0 1.8h3.2a.9.9 0 0 0 0-1.8Z"/>',
    shield:
      '<path fill-rule="evenodd" d="M11.3 3.5a2 2 0 0 1 1.4 0l6.3 2.4a1.7 1.7 0 0 1 1.1 1.6v4.4c0 4.4-3.3 8.2-7.6 9.7a1.6 1.6 0 0 1-.9 0C7.2 20 3.9 16.2 3.9 11.9V7.5a1.7 1.7 0 0 1 1.1-1.6Zm.7 3.2 1.5 3 3.3.48-2.4 2.34.57 3.3L12 14.27l-2.97 1.55.57-3.3-2.4-2.34 3.3-.48Z"/>',
    sprout:
      '<rect x="11.1" y="11.8" width="1.9" height="9.2" rx=".95"/><path d="M11.9 12.9c0-3.5 1.8-6.1 5.1-7.1-.4 3.9-2 6.1-5.1 7.1Z"/><path d="M12.1 16.3c0-2.6-1.6-4.5-4.1-5.3.3 2.9 1.6 4.6 4.1 5.3Z" fill-opacity=".42"/>',
    scale:
      '<rect x="11.2" y="4.4" width="1.7" height="14.2" rx=".85"/><rect x="4.6" y="7.2" width="14.8" height="1.7" rx=".85"/><path d="M8.4 19.2h7.2a1.2 1.2 0 0 1 0 2.4H8.4a1.2 1.2 0 0 1 0-2.4Z"/><path d="M4.5 9.6h5.3L7.15 13.6Z" fill-opacity=".42"/><path d="M14.2 9.6h5.3L16.85 13.6Z" fill-opacity=".42"/>',
    key:
      '<path fill-rule="evenodd" d="M8.2 3.9a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Zm0 2.3a2.9 2.9 0 1 1 0 5.8 2.9 2.9 0 0 1 0-5.8Z"/><rect x="12.1" y="8.2" width="8.4" height="2.1" rx="1.05"/><rect x="15.9" y="10" width="1.9" height="3.6" rx=".6"/><rect x="18.9" y="10" width="1.6" height="2.8" rx=".6"/>',
    chart:
      '<rect x="4.2" y="14.2" width="4" height="6.2" rx="1.3"/><rect x="10" y="10.2" width="4" height="10.2" rx="1.3"/><rect x="15.8" y="5.4" width="4" height="15" rx="1.3" fill-opacity=".42"/>'
  };

  function policyLook(p) {
    var cats = p.categories || [];
    var map = CFG.catLook || {};
    for (var i = 0; i < cats.length; i += 1) {
      if (map[cats[i]]) return map[cats[i]];
    }
    return CFG.catDefault || ['voucher', 'mint'];
  }

  function policyIcon(p) {
    var look = policyLook(p);
    var art = ICON_ART[look[0]] || ICON_ART.voucher;
    return (
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">' +
      art +
      '</svg>'
    );
  }

  function iconBookmark() {
    return (
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' +
      '<path d="M6.6 4h10.8a1.6 1.6 0 0 1 1.6 1.6v14.6a1.2 1.2 0 0 1-1.9 1L12 17.5l-5.1 3.7a1.2 1.2 0 0 1-1.9-1V5.6A1.6 1.6 0 0 1 6.6 4Z" /></svg>'
    );
  }

  function iconCheck() {
    return (
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.4 5 5L20 6.6" /></svg>'
    );
  }

  var CHEV =
    '<svg class="chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5.8 6.2 6.2L9 18.2" /></svg>';

  var CLOCK =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.4" />' +
    '<path d="M12 7.6V12l3 1.9" /></svg>';

  /* ── 홈 ──────────────────────────────── */
  function heroValue(list) {
    var amounts = CFG.heroAmounts || {};
    var vals = [];
    list.forEach(function (p) {
      // 대출 한도는 받는 돈이 아니라 합계에서 뺍니다(QA-001).
      if (kindOf(p) === 'loan') return;
      var amount = amounts[p.id] || 0;
      if (amount) vals.push(amount);
    });
    if (!vals.length) return 0;
    if (CFG.heroMode === 'sum') {
      return vals.reduce(function (sum, v) {
        return sum + v;
      }, 0);
    }
    return Math.max.apply(null, vals);
  }

  /* ── QA 공통: 지원 형태·모집 상태·출처 표시 (QA-001 · QA-003) ───────── */
  var KIND_LABEL = {
    cash: '현금 지원',
    loan: '대출 한도',
    voucher: '바우처',
    discount: '요금 감면',
    inkind: '현물·서비스'
  };
  var KIND_SHORT = { cash: '현금', loan: '대출', voucher: '바우처', discount: '감면', inkind: '서비스' };
  var KIND_NOTE = {
    cash: '신청하면 계좌로 받는 지원금이에요.',
    loan: '갚아야 하는 빌린 돈이에요. 받는 지원금이 아니라 빌릴 수 있는 한도예요.',
    voucher: '정해진 곳에서만 쓸 수 있는 이용권·카드예요. 현금으로 받는 것이 아니에요.',
    discount: '내는 돈을 깎아 주는 방식이라 통장에 들어오지 않아요.',
    inkind: '물건이나 서비스로 제공돼요. 현금으로 받는 것이 아니에요.'
  };
  var RECRUIT_LABEL = {
    always: '상시 모집',
    open: '모집 중',
    upcoming: '모집 예정',
    closed: '모집 종료',
    check: '확인 필요'
  };

  function kindOf(p) {
    return KIND_LABEL[p.supportType] ? p.supportType : 'cash';
  }

  function kindBadge(p, short) {
    var t = kindOf(p);
    var label = short ? KIND_SHORT[t] : KIND_LABEL[t];
    return '<span class="kind" data-kind="' + t + '">' + esc(label) + '</span>';
  }

  function recruitOf(p) {
    return RECRUIT_LABEL[p.status] ? p.status : 'check';
  }

  function regionBadge(p) {
    if (p.regionOnly === 'seoul' || p.regionScope === 'seoul') {
      return '<span class="kind kind--region">서울 전용</span>';
    }
    if (p.regionScope && p.regionScope !== 'all') return '<span class="kind kind--region">지역 한정</span>';
    return '';
  }

  function recruitBadge(p) {
    var s = recruitOf(p);
    return '<span class="rstat" data-rstat="' + s + '">' + esc(RECRUIT_LABEL[s]) + '</span>';
  }

  function sourceHost(p) {
    var m = /^https?:\/\/([^\/?#]+)/.exec((p.links && p.links[0] && p.links[0].url) || p.officialUrl || '');
    return m ? m[1].replace(/^www\./, '') : '';
  }

  // 금액·조건이 확정되지 않았다고 데이터에 표시한 정책만 '추정 포함'으로 보여 줍니다.
  function isEstimated(p) {
    return p.estimateAmount === true;
  }

  function metaLine(p) {
    var bits = [];
    var host = sourceHost(p);
    if (host) bits.push('출처 ' + host);
    bits.push('최종 검증 ' + fmtDate(META.lastReviewedAt));
    if (p.verifiedQuarter) bits.push(p.verifiedQuarter + ' 기준');
    return bits.join(' · ');
  }

  function policyMetaHTML(p) {
    return (
      '<div class="dblock dblock--meta">' +
      '<div class="kindrow">' +
      kindBadge(p) +
      recruitBadge(p) +
      (isEstimated(p)
        ? '<span class="kind kind--estimate">추정 포함</span>'
        : '<span class="kind kind--confirmed">확인된 금액</span>') +
      '</div>' +
      '<p class="kindnote">' +
      esc(KIND_NOTE[kindOf(p)]) +
      '</p>' +
      '<p class="metaline">' +
      esc(metaLine(p)) +
      '</p></div>'
    );
  }

  function usableUrl(url) {
    return typeof url === 'string' && /^https?:\/\/[^\s]+$/i.test(url);
  }

  function contactHTML(p) {
    return (
      '<div class="contactbox"><p class="contactbox__title">온라인 신청 페이지가 없어요</p>' +
      '<p class="contactbox__text">' +
      esc(p.channel || '') +
      '</p>' +
      (p.timing ? '<p class="contactbox__text">' + esc(p.timing) + '</p>' : '') +
      '<p class="contactbox__hint">전화·방문 접수만 받는 경우가 있어요. 위 창구에 먼저 문의해 주세요.</p></div>'
    );
  }

  function linkRowHTML(p) {
    var links = p.links && p.links.length ? p.links : p.officialUrl ? [{ label: p.urlLabel || '공식 안내 보기', url: p.officialUrl }] : [];
    var usable = links.filter(function (link) {
      return link && usableUrl(link.url);
    });
    if (!usable.length) return contactHTML(p);
    return usable
      .map(function (link) {
        return (
          '<a class="linkrow" href="' +
          esc(link.url) +
          '" target="_blank" rel="noopener"><span>' +
          esc(link.label || '공식 안내 보기') +
          '</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.4 16.6 16.6 7.4M9.4 7.2h7.4v7.4" /></svg></a>'
        );
      })
      .join('');
  }

  function heroKindSummary(list) {
    var order = ['cash', 'voucher', 'discount', 'inkind', 'loan'];
    var counts = {};
    list.forEach(function (p) {
      counts[kindOf(p)] = (counts[kindOf(p)] || 0) + 1;
    });
    var parts = [];
    order.forEach(function (t) {
      if (counts[t]) parts.push(KIND_SHORT[t] + ' ' + counts[t]);
    });
    if (!parts.length) return '';
    return parts.join(' · ') + (counts.loan ? ' · 대출 한도 제외' : '');
  }

  function renderHeroKinds(list) {
    var hero = $('#hero');
    if (!hero) return;
    var box = $('#heroKinds');
    if (!box) {
      box = document.createElement('p');
      box.id = 'heroKinds';
      box.className = 'hero__kinds';
      var note = $('#heroNote');
      if (note && note.parentNode) note.parentNode.insertBefore(box, note.nextSibling);
      else hero.appendChild(box);
    }
    var total = POLICIES.length;
    var scope = list.length === total ? '전체 ' + total + '건' : '전체 ' + total + '건 중 조건에 맞는 ' + list.length + '건';
    var kinds = heroKindSummary(list);
    box.textContent = scope + (kinds ? ' · ' + kinds : '');
  }

  function syncCta(p) {
    var cta = $('#detailCta');
    if (!cta) return;
    var first = (p.links && p.links[0]) || {};
    var url = usableUrl(first.url) ? first.url : p.officialUrl;
    if (usableUrl(url)) {
      cta.hidden = false;
      cta.removeAttribute('aria-disabled');
      cta.setAttribute('href', url);
      cta.setAttribute('target', '_blank');
      cta.setAttribute('rel', 'noopener');
      cta.textContent = (first.label && p.links && p.links.length ? first.label : '') || META.ctaLabel || '공식 페이지에서 확인하기';
    } else {
      cta.hidden = true;
      cta.removeAttribute('href');
      cta.setAttribute('aria-disabled', 'true');
    }
  }

  function resetCta() {
    var cta = $('#detailCta');
    if (!cta) return;
    cta.hidden = true;
    cta.removeAttribute('href');
    cta.setAttribute('aria-disabled', 'true');
  }

  // 화면 확인용(읽기 전용) 손잡이 — QA 자동 테스트가 정책을 열어 볼 때 씁니다.
  window.NEULPUM_DEBUG = {
    openDetail: function (id) {
      openDetail(id);
    },
    findPolicy: findPolicy,
    policies: POLICIES,
    meta: META
  };

  function renderHero() {
    var list = matched(false);
    renderHeroKinds(list);
    var money = heroValue(list);

    $('#heroCondition').textContent = conditionText();
    $('#heroCount').textContent = String(list.length);
    $('#heroCap').textContent = state.pill === 'all' && !hasProfile() ? '전체 혜택' : '받을 수 있는 혜택';

    var valueEl = $('#heroMoneyValue');
    var noteEl = $('#heroNote');
    if (money > 0) {
      valueEl.textContent = manWon(money);
    } else {
      valueEl.textContent = '—';
    }
    noteEl.textContent = money > 0 ? CFG.heroNote || '' : '이 조건에서는 금액이 확인된 지원이 없어요';
  }

  function hasProfile() {
    var base = defaultProfile();
    return Object.keys(base).some(function (key) {
      return state.profile[key] !== base[key];
    });
  }

  function nearestDeadline() {
    if (nearest !== null) return nearest;
    var list = META.deadlines || [];
    if (!list.length) return null;
    var today = new Date();
    var base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    list.forEach(function (item) {
      var bits = String(item.monthDay).split('-');
      var at = new Date(base.getFullYear(), Number(bits[0]) - 1, Number(bits[1]));
      if (at.getTime() < base.getTime()) {
        at = new Date(base.getFullYear() + 1, Number(bits[0]) - 1, Number(bits[1]));
      }
      var days = Math.round((at.getTime() - base.getTime()) / 86400000);
      if (!nearest || days < nearest.days) nearest = { item: item, at: at, days: days };
    });
    return nearest;
  }

  // 가까운 마감(30일 이내)이 이 혜택의 것이면 행에 그대로 표시합니다.
  function deadlineFlag(p) {
    var near = nearestDeadline();
    if (!near || near.item.policyId !== p.id || near.days > 30) return '';
    return near.days === 0 ? 'D-DAY' : 'D-' + near.days;
  }

  function ruleForPill() {
    var list = META.rules || [];
    if (!list.length) return null;
    for (var i = 0; i < list.length; i += 1) {
      if (state.pill !== 'all' && list[i].pill === state.pill) return list[i];
    }
    return list[0];
  }

  function renderDday() {
    var box = $('#ddayStrip');
    var rule = ruleForPill();

    // 날짜가 고정되지 않은 앱은 '기한' 안내 바로 대신합니다.
    if (rule && !(META.deadlines || []).length) {
      box.hidden = false;
      box.innerHTML =
        '<button type="button" class="notice"' +
        (rule.policyId ? ' data-open="' + esc(rule.policyId) + '"' : '') +
        '><span class="notice__badge">' +
        CLOCK +
        '기한</span><span class="notice__text">' +
        esc(rule.label) +
        '</span>' +
        CHEV +
        '</button>';
      return;
    }

    var best = nearestDeadline();
    if (!best) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    box.hidden = false;
    var badge = best.days === 0 ? 'D-DAY' : 'D-' + best.days;
    var date = best.at.getMonth() + 1 + '/' + best.at.getDate();
    var open = best.item.policyId && findPolicy(best.item.policyId) ? ' data-open="' + esc(best.item.policyId) + '"' : '';

    box.innerHTML =
      '<button type="button" class="notice"' +
      open +
      '><span class="notice__badge">' +
      CLOCK +
      esc(badge) +
      '</span><span class="notice__text">' +
      esc(best.item.label) +
      '</span><span class="notice__date">' +
      esc(date) +
      '</span>' +
      CHEV +
      '</button>';
  }

  function renderPills() {
    var pills = [{ id: 'all', label: CFG.allLabel || '전체' }].concat(
      (META.stages || []).map(function (s) {
        return { id: s.id, label: s.label };
      })
    );
    $('#stagePills').innerHTML = pills
      .map(function (s) {
        var on = state.pill === s.id;
        return (
          '<button type="button" class="pill' +
          (on ? ' is-on' : '') +
          '" data-pill="' +
          esc(s.id) +
          '" aria-pressed="' +
          (on ? 'true' : 'false') +
          '">' +
          esc(s.label) +
          '</button>'
        );
      })
      .join('');
  }

  function rowHTML(p) {
    var saved = !!state.saved[p.id];
    var look = policyLook(p);
    var flagText = deadlineFlag(p);
    var flag = flagText ? '<span class="prow__flag">' + esc(flagText) + '</span>' : '';
    return (
      '<li class="prow">' +
      '<button type="button" class="prow__main" data-open="' +
      esc(p.id) +
      '" aria-label="' +
      esc(p.name) +
      ' 자세히 보기">' +
      '<span class="prow__icon" data-tone="' +
      esc(look[1]) +
      '" aria-hidden="true">' +
      policyIcon(p) +
      '</span>' +
      '<span class="prow__body">' +
      '<span class="prow__title">' +
      esc(p.name) +
      '</span>' +
      '<span class="prow__tags">' +
      kindBadge(p, true) +
      recruitBadge(p) +
      regionBadge(p) +
      '</span>' +
      '<span class="prow__amount">' +
      flag +
      esc(amountText(p)) +
      '</span>' +
      '<span class="prow__target">' +
      esc(targetText(p)) +
      '</span>' +
      '</span>' +
      '</button>' +
      '<button type="button" class="prow__save' +
      (saved ? ' is-on' : '') +
      '" data-save="' +
      esc(p.id) +
      '" aria-pressed="' +
      (saved ? 'true' : 'false') +
      '" aria-label="' +
      esc(p.name) +
      ' 관심에 담기">' +
      iconBookmark() +
      '</button>' +
      '</li>'
    );
  }

  function listTitle() {
    if (state.pill === 'all') return CFG.listTitleAll || '지금 챙길 혜택';
    if (CFG.listTitle) return CFG.listTitle(pillLabel(state.pill));
    return pillLabel(state.pill) + '에 챙길 혜택';
  }

  function renderList() {
    var list = matched(true);
    var box = $('#policyList');
    if (!list.length) {
      box.innerHTML =
        '<li class="empty">조건에 맞는 혜택이 없어요.<br />검색어를 지우거나 조건을 바꿔 보세요.</li>';
    } else {
      box.innerHTML = list.map(rowHTML).join('');
    }
    $('#listCount').textContent = list.length + '건';
    $('#listTitle').textContent = listTitle();
  }

  /* ── 상세 시트 ────────────────────────── */
  function detailHTML(p) {
    var parts = [];

    parts.push(
      policyMetaHTML(p) +
        '<div class="dblock"><p class="dblock__label">받는 혜택</p>' +
        '<p class="dlead">' +
        esc((p.highlights || [])[0] || '') +
        '</p>' +
        '<p class="dtext">' +
        esc(p.benefit) +
        '</p>' +
        tableHTML(p.table) +
        '</div>'
    );

    if ((p.rules || []).length) {
      parts.push(
        '<div class="dblock"><p class="dblock__label">신청 대상</p><ul class="dlist">' +
          p.rules
            .map(function (rule) {
              return '<li>' + esc(rule) + '</li>';
            })
            .join('') +
          '</ul></div>'
      );
    }

    if ((p.docs || []).length) {
      var done = state.docs[p.id] || [];
      parts.push(
        '<div class="dblock"><p class="dblock__label">준비 서류 · 체크해 두세요</p><ul class="docs">' +
          p.docs
            .map(function (doc, index) {
              var on = done.indexOf(index) !== -1;
              return (
                '<li class="doc' +
                (on ? ' is-done' : '') +
                '" data-doc="' +
                esc(p.id) +
                '" data-doc-index="' +
                index +
                '" role="checkbox" aria-checked="' +
                (on ? 'true' : 'false') +
                '" tabindex="0">' +
                '<span class="doc__box">' +
                iconCheck() +
                '</span>' +
                '<span class="doc__body"><span class="doc__label">' +
                esc(doc.label) +
                '</span>' +
                (doc.note ? '<span class="doc__note">' + esc(doc.note) + '</span>' : '') +
                '</span>' +
                '<span class="doc__type" data-type="' +
                esc(doc.type) +
                '">' +
                esc(DOC_TYPE_LABEL[doc.type] || '') +
                '</span></li>'
              );
            })
            .join('') +
          '</ul></div>'
      );
    }

    var local = localText(p);
    if (local) {
      parts.push(
        '<div class="dblock"><p class="dblock__label">' +
          esc(regionShort()) +
          ' 기준</p><div class="note-box note-box--butter">' +
          esc(local) +
          '</div></div>'
      );
    }

    if (p.caution) {
      parts.push(
        '<div class="dblock"><p class="dblock__label">놓치면 아쉬워요</p><div class="note-box">' +
          esc(p.caution) +
          '</div></div>'
      );
    }

    var overlap = (p.overlapTags || p.overlap || []).slice(0, 4);
    if (overlap.length) {
      parts.push(
        '<div class="dblock"><p class="dblock__label">함께 받을 때 확인할 것</p><div class="overlap">' +
          overlap
            .map(function (tag) {
              return '<span class="chip">' + esc(tag) + '</span>';
            })
            .join('') +
          '</div></div>'
      );
    }

    parts.push(
      '<div class="dblock"><p class="dblock__label">신청 창구</p>' +
        '<p class="dtext">' +
        esc(p.channel) +
        '</p>' +
        (p.timing ? '<p class="dtext">' + esc(p.timing) + '</p>' : '') +
        linkRowHTML(p) +
        '<p class="dtext dtext--fine">' +
        esc(p.verifiedQuarter) +
        ' 기준 검수</p></div>'
    );

    return parts.join('');
  }

  function tableHTML(table) {
    if (!table) return '';
    return (
      '<table class="dtable"><caption>' +
      esc(table.title) +
      '</caption><thead><tr>' +
      table.head
        .map(function (h) {
          return '<th scope="col">' + esc(h) + '</th>';
        })
        .join('') +
      '</tr></thead><tbody>' +
      table.rows
        .map(function (row) {
          return (
            '<tr>' +
            row
              .map(function (cell) {
                return '<td>' + esc(cell) + '</td>';
              })
              .join('') +
            '</tr>'
          );
        })
        .join('') +
      '</tbody></table>'
    );
  }

  function catText(p) {
    var map = META.categories || [];
    var labels = (p.categories || []).map(function (code) {
      for (var i = 0; i < map.length; i += 1) {
        if (map[i].id === code) return map[i].label;
      }
      return code;
    });
    return labels.join(' · ');
  }

  function openDetail(id) {
    var p = findPolicy(id);
    if (!p) return;

    var flagText = deadlineFlag(p);
    $('#detailMeta').innerHTML =
      '<span class="detail__cat">' +
      esc(catText(p)) +
      '</span>' +
      (flagText ? '<span class="prow__flag">' + esc(flagText) + ' 마감</span>' : '');
    $('#detailTitle').textContent = p.name;
    $('#detailTitle').dataset.id = p.id;
    $('#detailSub').textContent = p.summary;
    $('#detailBody').innerHTML = detailHTML(p);
    $('#detailBody').scrollTop = 0;

    syncCta(p);
    syncDetailSave(p);

    openSheet('detail');
    track('view_policy', { policy_id: id });
  }

  function syncDetailSave(p) {
    var on = !!state.saved[p.id];
    var btn = $('#detailSave');
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    $('#detailSaveText').textContent = on ? '담았어요' : '담기';
  }

  function refreshDetail() {
    var id = $('#detailTitle').dataset.id;
    if (!id) return;
    var p = findPolicy(id);
    if (p) $('#detailBody').innerHTML = detailHTML(p);
  }

  /* ── 체크리스트 ───────────────────────── */
  function monthItems(month) {
    return CHECKLISTS[month] || CHECKLISTS[String(month)] || [];
  }

  function checkedIds(month) {
    return state.checks[month] || state.checks[String(month)] || [];
  }

  // 서울 전용 사업만 연결된 체크 항목은 다른 지역에서 숨깁니다(목록과 같은 기준).
  function itemAllowed(item) {
    var ids = item.policyIds || [];
    if (!ids.length || !CFG.regionKey) return true;
    var region = state.profile[CFG.regionKey];
    if (region === 'seoul' || region === 'national') return true;
    return ids.some(function (id) {
      var p = findPolicy(id);
      return !p || p.regionOnly !== 'seoul';
    });
  }

  function visibleDone(month, items) {
    var ids = items.map(function (item) {
      return item.id;
    });
    return checkedIds(month).filter(function (id) {
      return ids.indexOf(id) !== -1;
    });
  }

  function renderChecklist() {
    var items = monthItems(state.month).filter(itemAllowed);
    var done = visibleDone(state.month, items);
    var percent = items.length ? Math.min(100, Math.round((done.length / items.length) * 100)) : 0;

    $('#monthProgressText').textContent = percent + '%';
    $('#monthProgressBar').style.width = percent + '%';
    $('.progress__label').textContent = state.month + '월 진행률';
    $('#checklistSub').textContent = items.length
      ? items.length + '개 중 ' + done.length + '개를 챙겼어요. 체크한 내용은 이 기기에 저장됩니다.'
      : '이번 달에 챙길 일이 없어요. 다른 달을 눌러 보세요.';

    var months = [];
    for (var m = 1; m <= 12; m += 1) {
      var all = monthItems(m).filter(itemAllowed);
      var ok = visibleDone(m, all);
      var cls = 'month';
      if (m === state.month) cls += ' is-on';
      if (all.length && ok.length === all.length) cls += ' is-done';
      months.push(
        '<button type="button" class="' +
          cls +
          '" data-month="' +
          m +
          '" aria-pressed="' +
          (m === state.month ? 'true' : 'false') +
          '">' +
          m +
          '월</button>'
      );
    }
    $('#monthTabs').innerHTML = months.join('');

    var strip = $('#monthTabs');
    var activeMonth = strip.querySelector('.month.is-on');
    if (activeMonth) {
      var sr = strip.getBoundingClientRect();
      var ar = activeMonth.getBoundingClientRect();
      strip.scrollLeft += ar.left - sr.left - (strip.clientWidth - ar.width) / 2;
    }

    if (!items.length) {
      $('#checklistList').innerHTML = '<p class="empty">이번 달은 체크할 일정이 없어요.</p>';
      return;
    }

    $('#checklistList').innerHTML = items
      .map(function (item) {
        var on = done.indexOf(item.id) !== -1;
        return (
          '<div class="ckitem' +
          (on ? ' is-done' : '') +
          '" data-check="' +
          esc(item.id) +
          '" role="checkbox" aria-checked="' +
          (on ? 'true' : 'false') +
          '" tabindex="0">' +
          '<span class="ckitem__box">' +
          iconCheck() +
          '</span>' +
          '<span class="ckitem__body"><p class="ckitem__text">' +
          esc(item.text) +
          '</p><span class="ckitem__tag">' +
          esc(item.type) +
          '</span></span></div>'
        );
      })
      .join('');
  }

  function toggleCheck(id) {
    var key = String(state.month);
    var list = (state.checks[key] || []).slice();
    var at = list.indexOf(id);
    if (at === -1) list.push(id);
    else list.splice(at, 1);
    state.checks[key] = list;
    persist();
    renderChecklist();
  }

  /* ── 관심 ─────────────────────────────── */
  function renderSaved() {
    var ids = Object.keys(state.saved);
    if (!ids.length) {
      $('#savedList').innerHTML =
        '<p class="empty">아직 담은 혜택이 없어요.<br />혜택 목록의 북마크를 누르면 여기에 모여요.</p>';
      return;
    }
    ids.sort(function (a, b) {
      return (state.saved[b].at || 0) - (state.saved[a].at || 0);
    });
    $('#savedList').innerHTML = ids
      .map(function (id) {
        var p = findPolicy(id);
        if (!p) return '';
        var entry = state.saved[id];
        return (
          '<div class="savedrow">' +
          '<div class="savedrow__top"><div>' +
          '<h3 class="savedrow__title">' +
          esc(p.name) +
          '</h3>' +
          '<p class="savedrow__amount">' +
          esc(amountText(p)) +
          '</p></div>' +
          '<span class="savedrow__tools"><button type="button" class="savedrow__share" data-share="' +
          esc(id) +
          '">공유</button><button type="button" class="savedrow__remove" data-unsave="' +
          esc(id) +
          '">빼기</button></span></div>' +
          '<div class="statuses">' +
          STATUS_LIST.map(function (status) {
            var on = (entry.status || STATUS_LIST[0]) === status;
            return (
              '<button type="button" class="status' +
              (on ? ' is-on' : '') +
              '" data-status="' +
              esc(status) +
              '" data-status-id="' +
              esc(id) +
              '">' +
              esc(status) +
              '</button>'
            );
          }).join('') +
          '</div>' +
          '<input class="memo" type="text" maxlength="60" placeholder="메모 (예: 12/20 주민센터 방문)" value="' +
          esc(entry.memo || '') +
          '" data-memo="' +
          esc(id) +
          '" aria-label="메모" />' +
          '</div>'
        );
      })
      .join('');
  }

  /* ── 이용 통계 (window.neulpumTrack 은 ../analytics.js 가 만듭니다) ── */
  function track(name, params) {
    if (typeof window.neulpumTrack === 'function') window.neulpumTrack(name, params);
  }

  /* ── 공유 ─────────────────────────────── */
  function shareUrlFor(id) {
    var base = location.href.split('#')[0];
    return /^https?:/.test(base) ? base + '#p=' + encodeURIComponent(id) : '';
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return copyTextLegacy(text);
      });
    }
    return copyTextLegacy(text);
  }

  function copyTextLegacy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {
        ok = false;
      }
      document.body.removeChild(ta);
      if (ok) resolve();
      else reject(new Error('copy'));
    });
  }

  // 공유 내용: 정책 이름·한 줄 요약·링크만. 나이·소득·지역 같은 입력 정보는 담지 않습니다.
  function sharePolicy(id) {
    var p = findPolicy(id);
    if (!p) return;
    var url = shareUrlFor(id) || p.officialUrl || '';
    track('share_policy', { policy_id: id, method: navigator.share ? 'native' : 'copy' });
    var line = (p.highlights && p.highlights[0]) || p.summary || '';
    var text = p.name + (line ? ' · ' + line : '');
    var data = { title: (META.appName || '') + ' · ' + p.name, text: text };
    if (url) data.url = url;
    var fallback = function () {
      copyText(text + (url ? '\n' + url : '')).then(
        function () {
          toast('복사했어요. 붙여넣어 공유하세요');
        },
        function () {
          toast('이 환경에서는 공유할 수 없어요');
        }
      );
    };
    if (navigator.share) {
      navigator.share(data).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        fallback();
      });
      return;
    }
    fallback();
  }

  // 공유 링크(#p=정책id)로 들어오면 그 혜택 상세를 바로 엽니다.
  function openFromHash() {
    var m = /[#&]p=([^&]+)/.exec(location.hash || '');
    if (!m) return;
    var id;
    try {
      id = decodeURIComponent(m[1]);
    } catch (e) {
      return;
    }
    if (findPolicy(id)) openDetail(id);
  }

  function toggleSave(id) {
    track(state.saved[id] ? 'unsave_policy' : 'save_policy', { policy_id: id });
    if (state.saved[id]) {
      delete state.saved[id];
      toast('관심에서 뺐어요');
    } else {
      state.saved[id] = { status: STATUS_LIST[0], memo: '', at: Date.now() };
      toast('관심에 담았어요');
    }
    persist();
    renderList();
    renderSaved();
    var current = $('#detailTitle').dataset.id;
    if (current === id) {
      var p = findPolicy(id);
      if (p) syncDetailSave(p);
    }
  }

  /* ── 안내 ─────────────────────────────── */
  function currentQuarter() {
    for (var i = 0; i < QUARTERS.length; i += 1) {
      if (QUARTERS[i].status === 'current') return QUARTERS[i];
    }
    return QUARTERS[QUARTERS.length - 1] || null;
  }

  function renderGuide() {
    $('#lastReviewed').textContent = fmtDate(META.lastReviewedAt);
    $('#nextReview').textContent = fmtDate(META.nextReviewAt);
    $('#quarterNote').textContent =
      (META.currentQuarterLabel || '2026년 4분기') + ' 검수 · ' + ((META.reporting || {}).storageHint || '');

    $('#profileSummaryText').textContent = conditionText() + ' · ' + regionShort();
    $('#guideSub').textContent =
      (META.currentQuarterLabel || '2026년 4분기') + ' 기준으로 검수했어요.';

    var quarter = currentQuarter();
    var block = $('#quarterBlock');
    if (block) {
      if (quarter && (quarter.updates || []).length) {
        block.innerHTML =
          '<div class="sect"><p class="sect__label">' +
          esc(quarter.label || META.currentQuarterLabel || '이번 분기') +
          '에 바뀐 것</p>' +
          (quarter.title ? '<p class="sect__text">' + esc(quarter.title) + '</p>' : '') +
          '<ul class="dlist">' +
          quarter.updates
            .slice(0, 5)
            .map(function (u) {
              return '<li>' + esc(u.text) + '</li>';
            })
            .join('') +
          '</ul></div>';
      } else {
        block.innerHTML = '';
      }
    }

    $('#contactList').innerHTML = (META.contacts || [])
      .map(function (c) {
        return (
          '<li><span><span class="contacts__name">' +
          esc(c.name) +
          '</span><span class="contacts__note">' +
          esc(c.note) +
          '</span></span><a class="contacts__tel" href="tel:' +
          esc(String(c.phone).replace(/[^0-9]/g, '')) +
          '">' +
          esc(c.phone) +
          '</a></li>'
        );
      })
      .join('');
  }

  /* ── 탭 ──────────────────────────────── */
  function switchTab(tab) {
    track('view_tab', { tab: tab });
    state.tab = tab;
    $$('.tab').forEach(function (btn) {
      var on = btn.dataset.tab === tab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['home', 'checklist', 'saved', 'guide'].forEach(function (name) {
      var view = $('#view-' + name);
      if (view) view.hidden = name !== tab;
    });
    if (tab === 'checklist') renderChecklist();
    if (tab === 'saved') renderSaved();
    if (tab === 'guide') renderGuide();
    window.scrollTo(0, 0);
  }

  /* ── 시트 열고 닫기 ───────────────────── */
  // 안드로이드 뒤로가기(popstate)로 페이지를 떠나지 않고 시트만 닫히도록
  // 시트를 열 때 히스토리 엔트리를 1개 쌓고, UI로 닫을 때 그 엔트리를 되돌립니다.
  var openedSheets = {};
  var sheetHistoryBack = false; // UI에서 닫으며 부른 history.back()의 popstate를 구분합니다.

  function sheetHistoryKind() {
    return window.history.state && window.history.state.neulpumSheet;
  }

  function openSheet(name) {
    var sheet = name === 'detail' ? $('#detailSheet') : $('#profileSheet');
    if (!sheet) return;
    lastFocus = document.activeElement;
    sheet.hidden = false;
    openedSheets[name] = true;
    // 넓은 화면에서는 상세를 오른쪽 패널로 붙입니다(QA-007).
    if (name === 'detail') document.body.classList.add('has-detail');
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(function () {
      sheet.classList.add('is-open');
    });
    var focus = sheet.querySelector('.close');
    if (focus) focus.focus({ preventScroll: true });
    // 시트가 닫혀 있을 때만 엔트리를 새로 쌓고, 시트 전환 때는 중복으로 쌓지 않습니다.
    try {
      if (sheetHistoryKind()) window.history.replaceState({ neulpumSheet: name }, '', location.href);
      else window.history.pushState({ neulpumSheet: name }, '', location.href);
    } catch (e) {}
  }

  function closeSheet(name, fromHistory) {
    var sheet = name === 'detail' ? $('#detailSheet') : $('#profileSheet');
    if (!sheet) return;
    delete openedSheets[name];
    sheet.classList.remove('is-open');
    if (name === 'detail') document.body.classList.remove('has-detail');
    document.body.style.overflow = '';
    setTimeout(function () {
      sheet.hidden = true;
    }, 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
    // UI(X·배경·Esc)로 닫았을 때만 우리가 쌓은 엔트리를 되돌립니다.
    // popstate로 닫힐 때는 엔트리가 이미 빠졌으므로 history.back()을 다시 부르지 않습니다.
    if (!fromHistory && !sheetHistoryBack && sheetHistoryKind()) {
      sheetHistoryBack = true;
      window.history.back();
    }
  }

  // 뒤로가기(popstate): 페이지는 그대로 두고 열린 시트만 닫습니다.
  window.addEventListener('popstate', function () {
    if (sheetHistoryBack) {
      sheetHistoryBack = false;
      // history.back()이 끝나기 전에 다시 시트를 열었다면 엔트리를 다시 챙깁니다.
      var again = Object.keys(openedSheets);
      if (again.length && !sheetHistoryKind()) {
        try {
          window.history.pushState({ neulpumSheet: again[again.length - 1] }, '', location.href);
        } catch (e) {}
      }
      return;
    }
    Object.keys(openedSheets).forEach(function (name) {
      closeSheet(name, true);
    });
  });

  /* ── 조건 설정 (앱별 필드) ─────────────── */
  function fieldOptions(field) {
    if (field.options) return field.options;
    var list = [];
    if (field.metaKey === 'regions') list = (CFG.regionOptions ? CFG.regionOptions() : META.regions) || [];
    if (field.metaKey === 'stages') list = META.stages || [];
    return list.map(function (o) {
      return { v: o.id, l: o.label, short: o.short };
    });
  }

  function renderProfileFields() {
    var host = $('#profileFields');
    if (!host) return;
    host.innerHTML = (CFG.fields || [])
      .map(function (field) {
        var label = '<span class="field__label">' + esc(field.label) + '</span>';
        if (field.type === 'seg') {
          return (
            '<div class="field">' +
            label +
            '<div class="seg" data-seg="' +
            esc(field.key) +
            '" role="group" aria-label="' +
            esc(field.label) +
            '">' +
            fieldOptions(field)
              .map(function (o) {
                return '<button type="button" class="seg__btn" data-value="' + esc(o.v) + '">' + esc(o.l) + '</button>';
              })
              .join('') +
            '</div>' +
            (field.hint ? '<p class="field__hint">' + esc(field.hint) + '</p>' : '') +
            '</div>'
          );
        }
        if (field.type === 'number') {
          return (
            '<div class="field">' +
            '<label class="field__label" for="fld-' +
            esc(field.key) +
            '">' +
            esc(field.label) +
            '</label>' +
            '<div class="field__inline"><input id="fld-' +
            esc(field.key) +
            '" type="number" inputmode="numeric" min="' +
            (field.min == null ? 0 : field.min) +
            '" max="' +
            (field.max == null ? 999 : field.max) +
            '" placeholder="' +
            esc(field.placeholder || '') +
            '" /><span class="field__unit">' +
            esc(field.unit || '') +
            '</span></div>' +
            (field.hint ? '<p class="field__hint">' + esc(field.hint) + '</p>' : '') +
            '</div>'
          );
        }
        return (
          '<div class="field">' +
          '<label class="field__label" for="fld-' +
          esc(field.key) +
          '">' +
          esc(field.label) +
          '</label>' +
          '<select id="fld-' +
          esc(field.key) +
          '" class="select">' +
          fieldOptions(field)
            .map(function (o) {
              return '<option value="' + esc(o.v) + '">' + esc(o.l) + '</option>';
            })
            .join('') +
          '</select>' +
          (field.hint ? '<p class="field__hint">' + esc(field.hint) + '</p>' : '') +
          '</div>'
        );
      })
      .join('');
  }

  function syncProfileForm() {
    (CFG.fields || []).forEach(function (field) {
      var value = state.profile[field.key];
      if (field.type === 'seg') {
        $$('#profileFields [data-seg="' + field.key + '"] .seg__btn').forEach(function (btn) {
          btn.classList.toggle('is-on', btn.dataset.value === String(value));
        });
        return;
      }
      var el = $('#fld-' + field.key);
      if (!el) return;
      el.value = value == null ? '' : String(value);
    });
  }

  function applyProfile() {
    var next = {};
    var fields = CFG.fields || [];
    for (var i = 0; i < fields.length; i += 1) {
      var field = fields[i];
      if (field.type === 'seg') {
        var on = $('#profileFields [data-seg="' + field.key + '"] .seg__btn.is-on');
        next[field.key] = on ? on.dataset.value : defaultProfile()[field.key];
        continue;
      }
      var el = $('#fld-' + field.key);
      var raw = el ? String(el.value).trim() : '';
      if (field.type === 'number') {
        if (raw === '') {
          next[field.key] = null;
          continue;
        }
        var num = Number(raw);
        var min = field.min == null ? 0 : field.min;
        var max = field.max == null ? 999 : field.max;
        if (isNaN(num) || num < min || num > max) {
          toast(field.label + '은 ' + min + '~' + max + (field.unit || '') + ' 사이로 넣어 주세요');
          return;
        }
        next[field.key] = num;
        continue;
      }
      next[field.key] = raw || defaultProfile()[field.key];
    }
    state.profile = next;
    persist();
    renderAll();
    closeSheet('profile');
    toast('조건에 맞는 혜택을 다시 골랐어요');
  }

  /* ── 전체 렌더 ────────────────────────── */
  function renderAll() {
    renderHero();
    renderPills();
    renderList();
    var regionEl = $('#regionBtnText');
    if (regionEl) regionEl.textContent = regionShort();
    if (state.tab === 'checklist') renderChecklist();
    if (state.tab === 'saved') renderSaved();
    if (state.tab === 'guide') renderGuide();
    renderDday();
  }

  /* ── 이벤트 ──────────────────────────── */
  function onDocumentClick(event) {
    var target = event.target;

    var closeBtn = target.closest('[data-close]');
    if (closeBtn) {
      closeSheet(closeBtn.getAttribute('data-close'));
      return;
    }

    var saveBtn = target.closest('[data-save]');
    if (saveBtn) {
      event.stopPropagation();
      toggleSave(saveBtn.getAttribute('data-save'));
      return;
    }

    var openCard = target.closest('[data-open]');
    if (openCard) {
      openDetail(openCard.getAttribute('data-open'));
      return;
    }

    var pill = target.closest('[data-pill]');
    if (pill) {
      state.pill = pill.getAttribute('data-pill');
      persist();
      renderHero();
      renderPills();
      renderList();
      renderDday();
      return;
    }

    var doc = target.closest('[data-doc]');
    if (doc) {
      var id = doc.getAttribute('data-doc');
      var index = Number(doc.getAttribute('data-doc-index'));
      var list = (state.docs[id] || []).slice();
      var at = list.indexOf(index);
      if (at === -1) list.push(index);
      else list.splice(at, 1);
      state.docs[id] = list;
      persist();
      refreshDetail();
      return;
    }

    var check = target.closest('[data-check]');
    if (check) {
      toggleCheck(check.getAttribute('data-check'));
      return;
    }

    var month = target.closest('[data-month]');
    if (month) {
      state.month = Number(month.getAttribute('data-month'));
      persist();
      renderChecklist();
      return;
    }

    var status = target.closest('[data-status-id]');
    if (status) {
      var sid = status.getAttribute('data-status-id');
      if (state.saved[sid]) {
        state.saved[sid].status = status.getAttribute('data-status');
        persist();
        renderSaved();
      }
      return;
    }

    var unsave = target.closest('[data-unsave]');
    if (unsave) {
      toggleSave(unsave.getAttribute('data-unsave'));
      return;
    }

    var tab = target.closest('.tab');
    if (tab) {
      switchTab(tab.dataset.tab);
      return;
    }

    var shareBtn = target.closest('[data-share]');
    if (shareBtn) {
      sharePolicy(shareBtn.getAttribute('data-share'));
      return;
    }

    if (target.closest('#detailShare')) {
      var shareId = $('#detailTitle').dataset.id;
      if (shareId) sharePolicy(shareId);
      return;
    }

    if (target.closest('#detailSave')) {
      var currentId = $('#detailTitle').dataset.id;
      if (currentId) toggleSave(currentId);
      return;
    }

    if (target.closest('#heroEdit') || target.closest('#regionBtn') || target.closest('#guideProfileBtn')) {
      syncProfileForm();
      openSheet('profile');
      return;
    }

    if (target.closest('#applyProfile')) {
      applyProfile();
      return;
    }

    if (target.closest('#clearProfile')) {
      state.profile = defaultProfile();
      state.pill = 'all';
      persist();
      syncProfileForm();
      renderAll();
      toast('조건을 지웠어요');
      return;
    }

    var seg = target.closest('[data-seg] .seg__btn');
    if (seg) {
      $$('.seg__btn', seg.parentNode).forEach(function (btn) {
        btn.classList.remove('is-on');
      });
      seg.classList.add('is-on');
      return;
    }
  }

  function onDocumentKeydown(event) {
    // 시트가 열려 있으면 Tab 이 시트 안에서만 돌게 합니다(QA-005).
    if (event.key === 'Tab') {
      var opened = document.querySelector('.sheet.is-open');
      if (opened) {
        var focusable = Array.prototype.filter.call(
          opened.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'),
          function (el) {
            return el.offsetParent !== null || el === document.activeElement;
          }
        );
        if (focusable.length) {
          var firstEl = focusable[0];
          var lastEl = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === firstEl) {
            event.preventDefault();
            lastEl.focus();
          } else if (!event.shiftKey && document.activeElement === lastEl) {
            event.preventDefault();
            firstEl.focus();
          }
        }
      }
    }
    // 탭 막대는 좌우 화살표로도 옮길 수 있게 합니다(QA-005).
    if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && event.target.closest && event.target.closest('.tab')) {
      var tabs = $$('.tab');
      var at = tabs.indexOf(event.target.closest('.tab'));
      if (at !== -1) {
        event.preventDefault();
        var next = event.key === 'ArrowRight' ? (at + 1) % tabs.length : (at - 1 + tabs.length) % tabs.length;
        tabs[next].focus();
        switchTab(tabs[next].dataset.tab);
      }
    }
    if (event.key === 'Escape') {
      if ($('#detailSheet').classList.contains('is-open')) {
        closeSheet('detail');
        return;
      }
      if ($('#profileSheet').classList.contains('is-open')) {
        closeSheet('profile');
        return;
      }
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var card = event.target.closest && event.target.closest('[data-open]');
    if (card) {
      event.preventDefault();
      openDetail(card.getAttribute('data-open'));
      return;
    }
    var check = event.target.closest && event.target.closest('[data-check]');
    if (check) {
      event.preventDefault();
      toggleCheck(check.getAttribute('data-check'));
      return;
    }
    var docRow = event.target.closest && event.target.closest('[data-doc]');
    if (docRow) {
      event.preventDefault();
      docRow.click();
    }
  }

  function bind() {
    resetCta();
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onDocumentKeydown);

    var search = $('#searchInput');
    if (search) {
      search.addEventListener('input', function () {
        state.query = search.value;
        renderList();
      });
    }

    var savedList = $('#savedList');
    if (savedList) {
      savedList.addEventListener('change', function (event) {
        var memo = event.target.closest('[data-memo]');
        if (!memo) return;
        var id = memo.getAttribute('data-memo');
        if (state.saved[id]) {
          state.saved[id].memo = memo.value.slice(0, 60);
          persist();
        }
      });
    }
  }

  function init() {
    state.profile = defaultProfile();
    load();

    // 데이터에 없는 저장값은 버립니다.
    Object.keys(state.saved).forEach(function (id) {
      if (!findPolicy(id)) delete state.saved[id];
    });

    // 이전 버전에서 저장한 지역 id가 선택지에 없으면 기본 지역으로 되돌립니다.
    if (CFG.regionKey) {
      var regionList = (CFG.regionOptions ? CFG.regionOptions() : META.regions) || [];
      var knownRegion = regionList.some(function (r) {
        return r.id === state.profile[CFG.regionKey];
      });
      if (!knownRegion) state.profile[CFG.regionKey] = defaultProfile()[CFG.regionKey];
    }

    renderProfileFields();
    syncProfileForm();
    bind();
    renderDday();
    renderAll();

    switchTab('home');
    openFromHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
