/**
 * 늘품 시리즈 공통 화면 엔진 (v0.4 디자인 시스템)
 * 데이터: data/meta.js, data/policies.js, data/checklists.js, data/quarterly.js (file:// 에서도 동작)
 * 세 앱(배움·청춘·동행)은 이 파일을 그대로 쓰고, 화면 문구와 데이터만 data/ 에서 바꿉니다.
 */
(function () {
  'use strict';

  var DATA = window.NEULPUM_APP || {};
  var META = DATA.META || {};
  var POLICIES = DATA.POLICIES || [];
  var CHECKLISTS = DATA.CHECKLISTS || {};

  var STORE_KEY = 'neulpum-' + (META.appKey || 'app') + ':v1';
  var STATUS_LIST = ['준비 중', '신청함', '완료'];
  var DOC_TYPE_LABEL = { required: '필수', conditional: '해당 시', check: '기관 확인' };

  var state = {
    profile: {
      age: null,
      status: 'all',
      income: 'all',
      region: (META.regions && META.regions[0] && META.regions[0].id) || 'all'
    },
    topic: 'all',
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

  function fmtDate(iso) {
    if (!iso) return '-';
    return iso.replace(/-/g, '.');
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
      }
      if (saved.topic) state.topic = saved.topic;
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
          topic: state.topic,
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

  function regionOf(id) {
    var list = META.regions || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return list.length ? list[0] : { id: 'national', label: '전국 공통', short: '전국 공통', scope: 'national' };
  }

  function regionShort() {
    return regionOf(state.profile.region).short;
  }

  function localText(p) {
    var overrides = p.localOverrides || {};
    var key = state.profile.region;
    if (overrides[key]) return overrides[key];
    return overrides['default'] || '';
  }

  function statusLabel(id) {
    var list = META.statuses || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i].label;
    }
    return '전체';
  }

  function topicName(id) {
    var list = META.stages || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i].label;
    }
    return '지금';
  }

  function searchText(p) {
    return [p.name, p.summary, p.stageLabel, p.channel].concat(p.categories || []).join(' ').toLowerCase();
  }

  function ageFits(p) {
    if (state.profile.age == null) return true;
    if (p.ageMin == null && p.ageMax == null) return true;
    var min = p.ageMin == null ? 0 : p.ageMin;
    var max = p.ageMax == null ? 120 : p.ageMax;
    return state.profile.age >= min && state.profile.age <= max;
  }

  // 전국 공통을 고르면 지역 제한 없이 모두 보여 주고(서울 전용은 '서울 전용' 표시),
  // 시·도를 고르면 그 지역 사업만 남깁니다.
  function regionFits(p) {
    if (!p.regionScope || p.regionScope === 'all') return true;
    var scope = regionOf(state.profile.region).scope;
    if (scope === 'national') return true;
    return p.regionScope === scope;
  }

  function isSeoulOnly(p) {
    return !!p.regionScope && p.regionScope !== 'all';
  }

  function matched(useQuery) {
    var q = useQuery ? state.query.trim().toLowerCase() : '';
    return POLICIES.filter(function (p) {
      if (state.topic !== 'all' && (p.stages || []).indexOf(state.topic) === -1) return false;
      if (state.profile.status !== 'all' && (p.statusTypes || []).indexOf(state.profile.status) === -1) {
        return false;
      }
      if (state.profile.income !== 'all' && (p.incomeTypes || []).indexOf(state.profile.income) === -1) {
        return false;
      }
      if (!ageFits(p)) return false;
      if (!regionFits(p)) return false;
      if (q && searchText(p).indexOf(q) === -1) return false;
      return true;
    });
  }

  function biggest(list) {
    var top = null;
    list.forEach(function (p) {
      // 대출은 '받는 혜택'이 아니므로 대표 혜택에서 뒤로 미룹니다(QA-001).
      if (kindOf(p) === 'loan') return;
      if (!top || (p.amountWon || 0) > (top.amountWon || 0)) top = p;
    });
    if (!top) {
      list.forEach(function (p) {
        if (!top) top = p;
      });
    }
    return top;
  }

  function profileConditionText() {
    var parts = [];
    parts.push(state.profile.age == null ? '나이 미설정' : '만 ' + state.profile.age + '세');
    if (state.profile.status !== 'all') parts.push(statusLabel(state.profile.status));
    return parts.join(' · ');
  }

  /* ── 아이콘 (v0.4 듀오톤 면 아이콘 · 24 그리드) ───────── */
  var ICON_ART = {
    training: '<path d="M4.6 15.4 12 11l7.4 4.4-7.4 4.4Z" fill-opacity=".42"/><path d="M3.2 8.4 12 4l8.8 4.4-8.8 4.4Z"/><rect x="4.4" y="11.2" width="2.4" height="5.4" rx="1.2"/><rect x="17.2" y="11.2" width="2.4" height="5.4" rx="1.2"/>',
    card: '<rect x="2.8" y="5.6" width="18.4" height="12.8" rx="3"/><rect x="2.8" y="8.8" width="18.4" height="2.6" fill-opacity=".42"/><rect x="5.4" y="13.8" width="5.2" height="2.1" rx="1.05"/>',
    cert: '<circle cx="12" cy="9.2" r="5.4"/><path d="M8.6 13.6 7.4 21l4.6-2.4 4.6 2.4-1.2-7.4Z" fill-opacity=".42"/><circle cx="12" cy="9.2" r="2" fill-opacity=".42"/>',
    graduation: '<path d="M12 3.9 22.1 8.3a1 1 0 0 1 0 1.85L12 14.5 1.9 10.15a1 1 0 0 1 0-1.85Z"/><path d="M6.4 12.3v3.9c0 1.8 2.5 3.2 5.6 3.2s5.6-1.4 5.6-3.2v-3.9l-5.6 2.4Z" fill-opacity=".42"/>',
    loan: '<path fill-rule="evenodd" d="M7.4 3.8h9.2a3 3 0 0 1 3 3v10.4a3 3 0 0 1-3 3H7.4a3 3 0 0 1-3-3V6.8a3 3 0 0 1 3-3Zm4.6 3.1a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z"/><path d="M8.4 17h7.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>',
    book: '<path d="M3.4 5.2a1.6 1.6 0 0 1 1.6-1.6h5.2a1.8 1.8 0 0 1 1.8 1.8v14a1.8 1.8 0 0 0-1.8-1.8H5a1.6 1.6 0 0 0-1.6 1.6Z"/><path d="M20.6 5.2A1.6 1.6 0 0 0 19 3.6h-5.2A1.8 1.8 0 0 0 12 5.4v14a1.8 1.8 0 0 1 1.8-1.8H19a1.6 1.6 0 0 1 1.6 1.6Z" fill-opacity=".42"/>',
    laptop: '<rect x="4.4" y="4.6" width="15.2" height="10.4" rx="1.8"/><rect x="6.6" y="6.8" width="10.8" height="6" rx="1" fill-opacity=".42"/><rect x="2.4" y="17" width="19.2" height="2.6" rx="1.3"/>',
    sprout: '<path d="M12 21.4v-7.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M12 14.4c0-4 2.6-6.6 7-7.2 0 4.8-2.8 7.2-7 7.2Z"/><path d="M12 12.4C12 8.8 9.6 6.4 5.6 5.8c0 4.2 2.4 6.6 6.4 6.6Z" fill-opacity=".42"/>',
    exam: '<rect x="4.6" y="3.6" width="14.8" height="16.8" rx="2.6"/><rect x="7.4" y="7" width="9.2" height="1.9" rx=".95" fill-opacity=".42"/><rect x="7.4" y="10.6" width="9.2" height="1.9" rx=".95" fill-opacity=".42"/><path d="M7.4 15.6 9.8 18l4.6-4.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    work: '<rect x="3.2" y="7.4" width="17.6" height="12.4" rx="2.8"/><path d="M9 7.4V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.4" stroke="currentColor" stroke-width="2.2" fill="none"/><rect x="6.2" y="11" width="4.4" height="1.9" rx=".95" fill-opacity=".42"/><rect x="6.2" y="14.6" width="7" height="1.9" rx=".95" fill-opacity=".42"/>',
    home: '<path d="M12 3.4 20.9 10.3a1.1 1.1 0 0 1-.68 1.97H3.78a1.1 1.1 0 0 1-.68-1.97Z"/><path d="M5.3 11.9h13.4v7.1a1.6 1.6 0 0 1-1.6 1.6h-2.9v-4.7h-4.4v4.7H6.9a1.6 1.6 0 0 1-1.6-1.6Z" fill-opacity=".42"/>',
    piggy: '<path d="M4.4 12.6c0-3.4 3.3-5.8 7.6-5.8s7.6 2.4 7.6 5.8c0 2.1-1.2 3.8-3.2 4.8v1.5a1.2 1.2 0 0 1-2.4 0v-.6h-4v.6a1.2 1.2 0 0 1-2.4 0v-1.5c-2-.98-3.2-2.7-3.2-4.8Z"/><circle cx="15.9" cy="11.5" r="1.2" fill-opacity=".42"/><path d="M5.2 10.4C3.9 10.6 3 11.4 3 12.4c0 1 .8 1.8 2 2Z" fill-opacity=".42"/>',
    bus: '<rect x="3.6" y="4.2" width="16.8" height="13.2" rx="3"/><rect x="5.8" y="6.6" width="12.4" height="5" rx="1.2" fill-opacity=".42"/><circle cx="7.6" cy="19.2" r="1.9"/><circle cx="16.4" cy="19.2" r="1.9"/>',
    ticket: '<path d="M3.4 8.2a2 2 0 0 1 2-2h13.2a2 2 0 0 1 2 2v1.1a2.6 2.6 0 0 0 0 5.4v1.1a2 2 0 0 1-2 2H5.4a2 2 0 0 1-2-2v-1.1a2.6 2.6 0 0 0 0-5.4Z"/><path d="M12 8.2v7.6" stroke="currentColor" stroke-width="2" stroke-dasharray="2 2.4" fill="none"/>',
    heart: '<path d="M12 20.6a1.6 1.6 0 0 1-1-.35C8.4 18.3 3.4 14.5 3.4 10.2A4.9 4.9 0 0 1 12 6.9a4.9 4.9 0 0 1 8.6 3.3c0 4.3-5 8.1-7.6 10.05a1.6 1.6 0 0 1-1 .35Z"/><path d="M12 9.1a2.7 2.7 0 0 1 4.8 1.8c0 2.3-2.7 4.6-4.8 6-1.4-1-3-2.3-3.8-3.7Z" fill-opacity=".42"/>',
    rocket: '<path d="M21.2 3.1a1.3 1.3 0 0 1 .5 1.5l-5.9 15.6a1.3 1.3 0 0 1-2.35.2l-3-5.1-5.1-3a1.3 1.3 0 0 1 .2-2.35L21.2 3.1Z"/><path d="M9.9 15.6 4.6 20.9a.9.9 0 0 1-1.5-.63v-3.4a1.3 1.3 0 0 1 .38-.92l4.9-4.9Z" fill-opacity=".42"/>',
    percent: '<path fill-rule="evenodd" d="M7.9 4.4a3.5 3.5 0 1 0 0 7.0 3.5 3.5 0 0 0 0-7.0Zm0 2a1.5 1.5 0 1 1 0 3.0 1.5 1.5 0 0 1 0-3.0Z"/><path fill-rule="evenodd" d="M16.1 12.6a3.5 3.5 0 1 0 0 7.0 3.5 3.5 0 0 0 0-7.0Zm0 2a1.5 1.5 0 1 1 0 3.0 1.5 1.5 0 0 1 0-3.0Z"/><rect x="10.6" y="3.2" width="3.4" height="17.6" rx="1.7" transform="rotate(45 12.3 12)"/>',
    cash: '<path fill-rule="evenodd" d="M5.4 6.2h13.2a2.8 2.8 0 0 1 2.8 2.8v6a2.8 2.8 0 0 1-2.8 2.8H5.4a2.8 2.8 0 0 1-2.8-2.8V9a2.8 2.8 0 0 1 2.8-2.8Zm6.6 3.4a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z"/><rect x="4.4" y="7.8" width="2.2" height="1.5" rx=".75" fill-opacity=".42"/><rect x="17.4" y="14.7" width="2.2" height="1.5" rx=".75" fill-opacity=".42"/>',
    coin: '<ellipse cx="12" cy="7" rx="6.8" ry="2.9"/><path d="M5.2 7v3.4c0 1.6 3 2.9 6.8 2.9s6.8-1.3 6.8-2.9V7c0 1.6-3 2.9-6.8 2.9S5.2 8.6 5.2 7Z" fill-opacity=".42"/><path d="M5.2 11.8v3.4c0 1.6 3 2.9 6.8 2.9s6.8-1.3 6.8-2.9v-3.4c0 1.6-3 2.9-6.8 2.9s-6.8-1.3-6.8-2.9Z"/>',
    hands: '<path d="M3.2 13.2h17.6c0 4.3-3.5 7.8-7.8 7.8h-2c-4.3 0-7.8-3.5-7.8-7.8Z"/><path d="M8.6 7.6c0-1.6 1.3-2.9 2.9-2.9.5 0 1 .1 1.4.4.4-.3.9-.4 1.4-.4 1.6 0 2.9 1.3 2.9 2.9 0 2.6-3.5 4.6-4.9 5.7-.3.2-.7.2-1 0-1.4-1.1-4.9-3.1-4.9-5.7Z" fill-opacity=".42"/>',
    key: '<circle cx="7.8" cy="7.8" r="4.4" fill-opacity=".42"/><path d="M10.9 10.9 20.2 20.2l-2.1 2.1-1.5-1.5-1.4 1.4-2-2 1.4-1.4-1.5-1.5-1.4 1.4-2-2 1.4-1.4-2.1-2.1Z"/>',
    sun: '<circle cx="12" cy="12" r="4.4"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" stroke-opacity=".42"><path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4M5.4 5.4 7 7M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"/></g>',
    alarm: '<path fill-rule="evenodd" d="M12 3.4a7.6 7.6 0 0 1 7.6 7.6v3.4l1.5 3.2a1.2 1.2 0 0 1-1.1 1.7H4a1.2 1.2 0 0 1-1.1-1.7l1.5-3.2V11A7.6 7.6 0 0 1 12 3.4Zm0 17.8a2.6 2.6 0 0 1-2.5-2h5a2.6 2.6 0 0 1-2.5 2Z"/>',
    device: '<path fill-rule="evenodd" d="M8.8 10.6a5.8 5.8 0 1 0 0 11.6 5.8 5.8 0 0 0 0-11.6Zm0 2.5a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6Z"/><circle cx="16.2" cy="4.4" r="2.1"/><rect x="15.1" y="6.9" width="2.5" height="7.4" rx="1.25"/><rect x="11.2" y="10.7" width="6.4" height="2.5" rx="1.25"/><rect x="11.2" y="12.9" width="2.3" height="3.2" rx="1.15"/>',
    car: '<path d="M4.2 13.4 6 8.2a2.4 2.4 0 0 1 2.3-1.6h7.4A2.4 2.4 0 0 1 18 8.2l1.8 5.2v4.2a1.4 1.4 0 0 1-1.4 1.4H3.6a1.4 1.4 0 0 1-1.4-1.4Z"/><rect x="6" y="13.6" width="5" height="2.2" rx="1.1" fill-opacity=".42"/><rect x="13" y="13.6" width="5" height="2.2" rx="1.1" fill-opacity=".42"/>',
    train: '<rect x="5" y="3.6" width="14" height="13" rx="3.4"/><rect x="7.4" y="6.4" width="9.2" height="4.4" rx="1.4" fill-opacity=".42"/><path d="M7 20.4 9 17M17 20.4 15 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
    calendar: '<rect x="3.2" y="5.4" width="17.6" height="15" rx="3"/><rect x="3.2" y="5.4" width="17.6" height="4.4" rx="2.2" fill-opacity=".42"/><rect x="7" y="12.2" width="4" height="2" rx="1"/><rect x="13" y="12.2" width="4" height="2" rx="1"/><rect x="7" y="16" width="4" height="2" rx="1"/>',
    bank: '<path d="M12 3.2 21.4 8a1 1 0 0 1-.46 1.9H3.06A1 1 0 0 1 2.6 8Z"/><rect x="5" y="10.4" width="2.6" height="7.2" rx="1.1" fill-opacity=".42"/><rect x="10.7" y="10.4" width="2.6" height="7.2" rx="1.1" fill-opacity=".42"/><rect x="16.4" y="10.4" width="2.6" height="7.2" rx="1.1" fill-opacity=".42"/><rect x="3.2" y="18.6" width="17.6" height="2.4" rx="1.2"/>',
    medical: '<rect x="9.7" y="4.3" width="4.6" height="15.4" rx="2.2"/><rect x="4.3" y="9.7" width="15.4" height="4.6" rx="2.2"/>',
    tools: '<path d="M14.2 3.4a5.6 5.6 0 0 1 5.8 7.4l-3-3-1.8 1.8 3 3a5.6 5.6 0 0 1-7.4-5.8Z"/><path d="M11.2 9.4 3.6 17a2.4 2.4 0 0 0 3.4 3.4l7.6-7.6Z" fill-opacity=".42"/>',
    shield: '<path fill-rule="evenodd" d="M12 2.8 20 6v6.2c0 4.4-3.3 8.1-8 9-4.7-.9-8-4.6-8-9V6Zm0 3.1L6.6 8v4.2c0 3 2.2 5.6 5.4 6.4 3.2-.8 5.4-3.4 5.4-6.4V8Z"/><path d="m12 9 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3Z" fill-opacity=".42"/>',
    family: '<circle cx="8.2" cy="7.5" r="3.1"/><path d="M2.9 19.9c0-3.4 2.4-5.6 5.3-5.6s5.3 2.2 5.3 5.6Z"/><circle cx="16.6" cy="11.6" r="2.4" fill-opacity=".42"/><path d="M13.3 19.9c0-2.6 1.5-4.5 3.3-4.5s3.3 1.9 3.3 4.5Z" fill-opacity=".42"/>',
    voucher: '<path d="M4.3 5.4h12.9v13.2H4.3a2.7 2.7 0 0 1-2.7-2.7V8.1a2.7 2.7 0 0 1 2.7-2.7Z"/><rect x="18.4" y="5.4" width="4" height="13.2" rx="2"/><rect x="6.4" y="8.2" width="5.6" height="1.9" rx=".95" fill-opacity=".42"/><rect x="6.4" y="13.9" width="5.6" height="1.9" rx=".95" fill-opacity=".42"/>'
  };

  function look(p) {
    if (p.icon && ICON_ART[p.icon]) return [p.icon, p.tone || 'mint'];
    var map = META.catLook || {};
    var cats = p.categories || [];
    for (var i = 0; i < cats.length; i += 1) {
      if (map[cats[i]] && ICON_ART[map[cats[i]][0]]) return map[cats[i]];
    }
    return ['voucher', 'mint'];
  }

  function policyIcon(p) {
    var l = look(p);
    return (
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">' +
      ICON_ART[l[0]] +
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
    var top = biggest(list);
    var empty = state.profile.age == null && state.profile.status === 'all';

    $('#heroCondition').textContent = empty ? '조건 넣기' : profileConditionText();
    $('#heroCount').textContent = String(list.length);
    $('#heroCap').textContent = empty ? '전체 혜택' : '받을 수 있는 혜택';
    $('#hero').classList.toggle('is-empty', empty);

    var amountEl = $('#heroTopAmount');
    var nameEl = $('#heroTopName');
    var noteEl = $('#heroNote');

    if (!list.length) {
      nameEl.textContent = '조건을 바꿔 보세요';
      amountEl.textContent = '—';
      noteEl.textContent = '나이·상황·지역을 바꾸면 받을 수 있는 지원을 다시 골라 드려요';
    } else if (top) {
      nameEl.textContent = top.name;
      amountEl.textContent = (top.highlights || [])[0] || '';
      noteEl.textContent = '가장 큰 혜택부터 보여 드려요. 조건과 소득에 따라 금액은 달라집니다';
    } else {
      nameEl.textContent = '지금은 조건에 맞는 혜택이 없어요';
      amountEl.textContent = '—';
      noteEl.textContent = '';
    }
  }

  function nearestDeadline() {
    if (nearest) return nearest;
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

  function deadlineFlag(p) {
    var near = nearestDeadline();
    if (!near || near.item.policyId !== p.id || near.days > 30) return '';
    return near.days === 0 ? 'D-DAY' : 'D-' + near.days;
  }

  function renderDday() {
    var box = $('#ddayStrip');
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
    var topics = [{ id: 'all', label: '전체' }].concat(
      (META.stages || []).map(function (s) {
        return { id: s.id, label: s.label };
      })
    );
    $('#stagePills').innerHTML = topics
      .map(function (s) {
        var on = state.topic === s.id ? ' is-on' : '';
        return (
          '<button type="button" class="pill' +
          on +
          '" data-topic="' +
          s.id +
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
    var l = look(p);
    var flagText = deadlineFlag(p);
    var flag = flagText ? '<span class="prow__flag">' + esc(flagText) + '</span>' : '';
    if (isSeoulOnly(p) && regionOf(state.profile.region).scope !== 'seoul') {
      flag += '<span class="prow__flag">서울 전용</span>';
    }
    return (
      '<li class="prow">' +
      '<button type="button" class="prow__main" data-open="' +
      esc(p.id) +
      '" aria-label="' +
      esc(p.name) +
      ' 자세히 보기">' +
      '<span class="prow__icon" data-tone="' +
      esc(l[1]) +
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
      esc((p.highlights || [])[0] || '') +
      '</span>' +
      '<span class="prow__target">' +
      esc(p.stageLabel || '') +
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

  function renderList() {
    var list = matched(true);
    var box = $('#policyList');
    if (!list.length) {
      box.innerHTML = '<li class="empty">조건에 맞는 혜택이 없어요.<br />검색어를 지우거나 조건을 바꿔 보세요.</li>';
    } else {
      box.innerHTML = list.map(rowHTML).join('');
    }
    $('#listCount').textContent = list.length + '건';
    $('#listTitle').textContent = state.topic === 'all' ? '지금 챙길 혜택' : topicName(state.topic) + ' 혜택';
  }

  /* ── 상세 시트 ────────────────────────── */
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

  function incomeBlock(p) {
    var levels = META.incomeLevels || [];
    var types = p.incomeTypes || [];
    var parts = [];
    var labels = [];
    levels.forEach(function (level) {
      if (types.indexOf(level.id) !== -1 && level.id !== 'none') labels.push(level.label);
    });
    if (!labels.length) {
      parts.push('<p class="dtext">소득 기준 없이 신청할 수 있어요.</p>');
    } else {
      parts.push(
        '<p class="dtext">가구 소득이 ' +
          esc(labels.join(' 또는 ')) +
          '일 때 신청할 수 있어요.</p>'
      );
    }
    var households = (META.medianIncome2026 || {}).households || {};
    var rows = Object.keys(households)
      .slice(0, 4)
      .map(function (key) {
        return [key + '인', Math.round(households[key] / 10000).toLocaleString('ko-KR') + '만 원'];
      });
    if (rows.length) {
      parts.push(
        tableHTML({
          title: '2026년 기준중위소득 100% (월)',
          head: ['가구원 수', '금액'],
          rows: rows
        })
      );
      parts.push('<p class="dtext dtext--fine">120%·180% 기준은 위 금액에 비율을 곱해 계산해요. 실제 판정은 소득인정액 기준입니다.</p>');
    }
    return parts.join('');
  }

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

    if ((p.ageRules || []).length) {
      parts.push(
        '<div class="dblock"><p class="dblock__label">신청 대상 · 조건</p><ul class="dlist">' +
          p.ageRules
            .map(function (rule) {
              return '<li>' + esc(rule) + '</li>';
            })
            .join('') +
          '</ul></div>'
      );
    }

    parts.push('<div class="dblock"><p class="dblock__label">소득 기준</p>' + incomeBlock(p) + '</div>');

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
          ' 안내</p><div class="note-box note-box--butter">' +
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

    if ((p.overlapTags || []).length) {
      parts.push(
        '<div class="dblock"><p class="dblock__label">함께 받을 때 확인할 것</p><div class="overlap">' +
          p.overlapTags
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
        '<p class="dtext">' +
        esc(p.timing) +
        '</p>' +
        linkRowHTML(p) +
        '<p class="dtext dtext--fine">' +
        esc(p.verifiedQuarter) +
        ' 기준 검수</p></div>'
    );

    return parts.join('');
  }

  function openDetail(id) {
    var p = findPolicy(id);
    if (!p) return;

    var flagText = deadlineFlag(p);
    $('#detailMeta').innerHTML =
      '<span class="detail__cat">' +
      esc((p.categories || []).join(' · ')) +
      '</span>' +
      (flagText ? '<span class="prow__flag">' + esc(flagText) + ' 마감</span>' : '');
    $('#detailTitle').textContent = p.name;
    $('#detailTitle').dataset.id = p.id;
    $('#detailSub').textContent = p.stageLabel + ' · ' + p.summary;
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
    if (!ids.length) return true;
    var scope = regionOf(state.profile.region).scope;
    if (scope === 'seoul' || scope === 'national') return true;
    return ids.some(function (id) {
      var p = findPolicy(id);
      return !p || !isSeoulOnly(p);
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
          esc((p.highlights || [])[0] || '') +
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
  // 사는 곳을 고를 때마다 그 지역 대표 창구와, 목록에서 빠지는 서울 전용 사업을 알려 줍니다.
  function renderRegionGuide() {
    var el = $('#regionGuideText');
    if (!el) return;
    var region = regionOf(state.profile.region);
    var lines = [];
    if (region.guide) lines.push(region.guide);
    var hidden = POLICIES.filter(isSeoulOnly).length;
    if (hidden && region.scope !== 'seoul' && region.scope !== 'national' && META.regionOnlyNotice) {
      lines.push(META.regionOnlyNotice);
    }
    el.textContent = lines.join(' ');
  }

  function renderGuide() {
    $('#lastReviewed').textContent = fmtDate(META.lastReviewedAt);
    $('#nextReview').textContent = fmtDate(META.nextReviewAt);
    $('#quarterNote').textContent =
      (META.currentQuarterLabel || '') + ' 검수 · ' + ((META.reporting || {}).storageHint || '');

    var text = [];
    text.push(state.profile.age == null ? '나이 미설정' : '만 ' + state.profile.age + '세');
    text.push(state.profile.status === 'all' ? '상황 전체' : statusLabel(state.profile.status));
    text.push(regionShort());
    $('#profileSummaryText').textContent = text.join(' · ');

    renderRegionGuide();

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
    var panel = sheet.querySelector('.sheet__panel');
    if (panel) {
      panel.setAttribute('tabindex', '-1');
      panel.focus({ preventScroll: true });
    }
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

  /* ── 조건 설정 ────────────────────────── */
  function fillSelects() {
    var income = $('#incomeSelect');
    income.innerHTML =
      '<option value="all">전체 소득 구간</option>' +
      (META.incomeLevels || [])
        .map(function (level) {
          return '<option value="' + esc(level.id) + '">' + esc(level.label) + '</option>';
        })
        .join('');

    var region = $('#regionSelect');
    region.innerHTML = (META.regions || [])
      .map(function (r) {
        return '<option value="' + esc(r.id) + '">' + esc(r.label) + '</option>';
      })
      .join('');

    var seg = $('#statusSeg');
    if (seg) {
      seg.innerHTML = [{ id: 'all', label: '전체' }]
        .concat(META.statuses || [])
        .map(function (s) {
          return '<button type="button" class="seg__btn" data-status="' + esc(s.id) + '">' + esc(s.label) + '</button>';
        })
        .join('');
    }
  }

  function syncProfileForm() {
    $('#ageInput').value = state.profile.age == null ? '' : String(state.profile.age);
    $('#incomeSelect').value = state.profile.income;
    $('#regionSelect').value = state.profile.region;
    $$('#statusSeg .seg__btn').forEach(function (btn) {
      btn.classList.toggle('is-on', btn.dataset.status === state.profile.status);
    });
    updateAgeHint();
  }

  function updateAgeHint() {
    var value = $('#ageInput').value.trim();
    var hint = $('#ageHint');
    var range = META.ageRange || { min: 0, max: 120, hint: '' };
    if (!value) {
      hint.textContent = range.hint || '만 나이는 생일이 지난 기준이에요.';
      return;
    }
    var age = Number(value);
    if (isNaN(age) || age < range.min || age > range.max) {
      hint.textContent = range.min + '~' + range.max + '세 사이로 넣어 주세요.';
      return;
    }
    hint.textContent = '만 ' + age + '세로 골라 드려요. ' + (range.hint || '');
  }

  function applyProfile() {
    var value = $('#ageInput').value.trim();
    var age = value === '' ? null : Number(value);
    var range = META.ageRange || { min: 0, max: 120 };
    if (age != null && (isNaN(age) || age < range.min || age > range.max)) {
      toast(range.min + '~' + range.max + '세로 넣어 주세요');
      return;
    }
    var statusOn = $('#statusSeg .seg__btn.is-on');
    state.profile.age = age;
    state.profile.status = statusOn ? statusOn.dataset.status : 'all';
    state.profile.income = $('#incomeSelect').value;
    state.profile.region = $('#regionSelect').value;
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
    $('#regionBtnText').textContent = regionShort();
    if (state.tab === 'checklist') renderChecklist();
    if (state.tab === 'saved') renderSaved();
    if (state.tab === 'guide') renderGuide();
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

    var pill = target.closest('[data-topic]');
    if (pill) {
      state.topic = pill.getAttribute('data-topic');
      renderHero();
      renderPills();
      renderList();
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
      state.profile = {
        age: null,
        status: 'all',
        income: 'all',
        region: (META.regions && META.regions[0] && META.regions[0].id) || 'all'
      };
      state.topic = 'all';
      persist();
      syncProfileForm();
      renderAll();
      toast('조건을 지웠어요');
      return;
    }

    var seg = target.closest('[data-status]');
    if (seg) {
      $$('#statusSeg .seg__btn').forEach(function (btn) {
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

    var age = $('#ageInput');
    if (age) age.addEventListener('input', updateAgeHint);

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
    load();

    Object.keys(state.saved).forEach(function (id) {
      if (!findPolicy(id)) delete state.saved[id];
    });
    var knownRegion = (META.regions || []).some(function (r) {
      return r.id === state.profile.region;
    });
    if (!knownRegion) {
      state.profile.region = (META.regions && META.regions[0] && META.regions[0].id) || 'national';
    }

    fillSelects();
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
