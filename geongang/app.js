/**
 * 늘품 시리즈 — 화면 렌더링과 상호작용 (디자인 시스템 v0.4 · 플랫 리스트)
 * 데이터: data/meta.js, data/policies.js, data/checklists.js, data/quarterly.js (file:// 에서도 동작)
 * 네 앱(아가·아이·효·건강)이 같은 파일을 씁니다. 앱마다 다른 것은 data/meta.js의 설정뿐입니다.
 */
(function () {
  'use strict';

  var DATA = window.NEULPUM || {};
  var META = DATA.META || {};
  var POLICIES = DATA.POLICIES || [];
  var CHECKLISTS = DATA.CHECKLISTS || {};

  var STORE_KEY = META.storeKey || 'neulpum:v1';
  var DOC_TYPE_LABEL = { required: '필수', conditional: '해당 시', check: '기관 확인' };
  var STATUS_LIST = ['준비 중', '신청함', '완료'];

  var state = {
    profile: {},
    profileSet: false,
    query: '',
    saved: {},
    checks: {},
    docs: {},
    tab: 'home',
    month: new Date().getMonth() + 1
  };

  var lastFocus = null;
  var toastTimer = null;
  var nearest;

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
    var man = Math.round(won / 1000) / 10;
    var text = String(man).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return text + '만 원';
  }

  function fmtDate(iso) {
    if (!iso) return '-';
    return iso.replace(/-/g, '.');
  }

  function labelOf(list, id) {
    for (var i = 0; i < (list || []).length; i += 1) {
      if (list[i].id === id) return list[i].label;
    }
    return '';
  }

  function shortOf(list, id) {
    for (var i = 0; i < (list || []).length; i += 1) {
      if (list[i].id === id) return list[i].short || list[i].label;
    }
    return '';
  }

  function defaultProfile() {
    var base = { stage: 'all' };
    (META.profileFields || []).forEach(function (field) {
      if (field.kind === 'multi') base[field.key] = [];
      else if (field.kind === 'number') base[field.key] = null;
      else base[field.key] = field.defaultValue || 'all';
    });
    return base;
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved.profile && typeof saved.profile === 'object') {
        Object.keys(state.profile).forEach(function (key) {
          if (saved.profile[key] !== undefined) state.profile[key] = saved.profile[key];
        });
        state.profileSet = !!saved.profileSet;
      }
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
          profileSet: state.profileSet,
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

  function stageName(id) {
    return labelOf(META.stages, id) || '지금';
  }

  function regionShort() {
    return shortOf(META.regions, state.profile.region) || '전국';
  }

  function regionLabelOf(p) {
    return shortOf(META.regions, state.profile.region) || '전국';
  }

  function localText(p) {
    var overrides = p.localOverrides || {};
    return overrides[state.profile.region] || overrides['default'] || '';
  }

  function incomePct() {
    var list = META.incomeLevels || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === state.profile.income) return list[i].pct;
    }
    return null;
  }

  function passesIncome(p) {
    var mine = incomePct();
    if (mine == null) return true;
    var ceil = p.incomeCeil == null ? 999 : p.incomeCeil;
    return mine <= ceil;
  }

  function passesMatch(p) {
    var match = p.match || {};
    var keys = Object.keys(match);
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      var allowed = match[key] || [];
      var mine = state.profile[key];
      if (mine == null || mine === 'all' || (Array.isArray(mine) && !mine.length)) continue;
      var values = Array.isArray(mine) ? mine : [mine];
      var hit = false;
      for (var j = 0; j < values.length; j += 1) {
        if (allowed.indexOf(values[j]) !== -1) {
          hit = true;
          break;
        }
      }
      if (!hit) return false;
    }
    return true;
  }

  function searchText(p) {
    return [p.name, p.summary, p.stageLabel, p.channel, p.amount, p.lead]
      .concat(p.categories || [])
      .join(' ')
      .toLowerCase();
  }

  function matched(useQuery) {
    var q = useQuery ? state.query.trim().toLowerCase() : '';
    return POLICIES.filter(function (p) {
      if (state.profile.stage !== 'all' && (p.stages || []).indexOf(state.profile.stage) === -1) return false;
      if (state.profileSet && !passesIncome(p)) return false;
      if (state.profileSet && !passesMatch(p)) return false;
      if (q && searchText(p).indexOf(q) === -1) return false;
      return true;
    });
  }

  function moneyTotal(list) {
    var map = META.moneyByPolicy || {};
    return list.reduce(function (sum, p) {
      // 대출 한도는 받는 돈이 아니라 합계에서 뺍니다(QA-001).
      if (kindOf(p) === 'loan') return sum;
      return sum + (map[p.id] || 0);
    }, 0);
  }

  function conditionText() {
    var parts = [];
    if (state.profile.stage !== 'all') parts.push(stageName(state.profile.stage));
    (META.profileFields || []).forEach(function (field) {
      if (!field.inCondition) return;
      var value = state.profile[field.key];
      if (value == null || value === 'all') return;
      if (Array.isArray(value)) {
        var names = value.map(function (id) {
          return shortOf(field.options, id);
        });
        if (names.length) parts.push(names.join('·'));
        return;
      }
      if (field.kind === 'number') parts.push(field.unit === '세' ? '만 ' + value + '세' : value + (field.unit || ''));
      else parts.push(shortOf(field.options, value));
    });
    return parts.join(' · ');
  }

  /* ── 아이콘 (v0.4 듀오톤 면 아이콘 · 24 그리드) ───────── */
  var ICON_ART = {
    voucher:
      '<path d="M4.3 5.4h12.9v13.2H4.3a2.7 2.7 0 0 1-2.7-2.7V8.1a2.7 2.7 0 0 1 2.7-2.7Z"/><rect x="18.4" y="5.4" width="4" height="13.2" rx="2"/><rect x="6.4" y="8.2" width="5.6" height="1.9" rx=".95" fill-opacity=".42"/><rect x="6.4" y="13.9" width="5.6" height="1.9" rx=".95" fill-opacity=".42"/>',
    blocks:
      '<rect x="3.2" y="13.1" width="7.7" height="7.7" rx="2.1"/><rect x="8.2" y="4.1" width="7.7" height="7.7" rx="2.1"/><rect x="13.1" y="13.1" width="7.7" height="7.7" rx="2.1" fill-opacity=".42"/>',
    cash: '<path fill-rule="evenodd" d="M6.1 5.8h11.8a3.3 3.3 0 0 1 3.3 3.3v5.8a3.3 3.3 0 0 1-3.3 3.3H6.1a3.3 3.3 0 0 1-3.3-3.3V9.1a3.3 3.3 0 0 1 3.3-3.3Zm5.9 3.1a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Z"/><circle cx="6.4" cy="12" r="1.5" fill-opacity=".42"/><circle cx="17.6" cy="12" r="1.5" fill-opacity=".42"/>',
    medical: '<rect x="9.7" y="4.3" width="4.6" height="15.4" rx="2.2"/><rect x="4.3" y="9.7" width="15.4" height="4.6" rx="2.2"/>',
    counsel:
      '<path d="M12 4.1c4.9 0 8.9 3 8.9 6.9s-4 6.9-8.9 6.9c-1 0-1.9-.1-2.8-.4l-3.8 1.6a.9.9 0 0 1-1.2-1.1l.7-2.6a6.5 6.5 0 0 1-1.8-4.4c0-3.9 4-6.9 8.9-6.9Z"/><circle cx="8.3" cy="11" r="1.25" fill-opacity=".42"/><circle cx="12" cy="11" r="1.25" fill-opacity=".42"/><circle cx="15.7" cy="11" r="1.25" fill-opacity=".42"/>',
    transition:
      '<path d="M21.2 3.1a1.3 1.3 0 0 1 .5 1.5l-5.9 15.6a1.3 1.3 0 0 1-2.35.2l-3-5.1-5.1-3a1.3 1.3 0 0 1 .2-2.35L21.2 3.1Z"/><path d="M9.9 15.6 4.6 20.9a.9.9 0 0 1-1.5-.63v-3.4a1.3 1.3 0 0 1 .38-.92l4.9-4.9Z" fill-opacity=".42"/>',
    living:
      '<path d="M7.9 9.4a4.1 4.1 0 0 1 8.2 0h-2.2a1.9 1.9 0 0 0-3.8 0Z"/><path d="M3.4 9.4h17.2l-1.7 9.2a2.3 2.3 0 0 1-2.3 1.9H7.4a2.3 2.3 0 0 1-2.3-1.9Z"/><rect x="8.9" y="11.6" width="1.5" height="5.6" rx=".75" fill-opacity=".42"/><rect x="13.6" y="11.6" width="1.5" height="5.6" rx=".75" fill-opacity=".42"/>',
    device:
      '<path fill-rule="evenodd" d="M8.8 10.6a5.8 5.8 0 1 0 0 11.6 5.8 5.8 0 0 0 0-11.6Zm0 2.5a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6Z"/><circle cx="16.2" cy="4.4" r="2.1"/><rect x="15.1" y="6.9" width="2.5" height="7.4" rx="1.25"/><rect x="11.2" y="10.7" width="6.4" height="2.5" rx="1.25"/><rect x="11.2" y="12.9" width="2.3" height="3.2" rx="1.15"/>',
    care: '<path d="M12 20.6a1.6 1.6 0 0 1-1-.35C8.4 18.3 3.4 14.5 3.4 10.2A4.9 4.9 0 0 1 12 6.9a4.9 4.9 0 0 1 8.6 3.3c0 4.3-5 8.1-7.6 10.05a1.6 1.6 0 0 1-1 .35Z"/><path d="M12 9.1a2.7 2.7 0 0 1 4.8 1.8c0 2.3-2.7 4.6-4.8 6-1.4-1-3-2.3-3.8-3.7Z" fill-opacity=".42"/>',
    education:
      '<path d="M12 3.9 22.1 8.3a1 1 0 0 1 0 1.85L12 14.5 1.9 10.15a1 1 0 0 1 0-1.85Z"/><path d="M6.4 12.3v3.9c0 1.8 2.5 3.2 5.6 3.2s5.6-1.4 5.6-3.2v-3.9l-5.6 2.4Z" fill-opacity=".42"/>',
    discount:
      '<path fill-rule="evenodd" d="M7.9 4.4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z"/><path fill-rule="evenodd" d="M16.1 12.6a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z"/><rect x="10.6" y="3.2" width="3.4" height="17.6" rx="1.7" transform="rotate(45 12.3 12)"/>',
    family:
      '<circle cx="8.2" cy="7.5" r="3.1"/><path d="M2.9 19.9c0-3.4 2.4-5.6 5.3-5.6s5.3 2.2 5.3 5.6Z"/><circle cx="16.6" cy="11.6" r="2.4" fill-opacity=".42"/><path d="M13.3 19.9c0-2.6 1.5-4.5 3.3-4.5s3.3 1.9 3.3 4.5Z" fill-opacity=".42"/>',
    seedling:
      '<path d="M7.1 14.2h9.8l-1 4.9a2.2 2.2 0 0 1-2.2 1.75h-3.4a2.2 2.2 0 0 1-2.2-1.75Z"/><rect x="6.1" y="12" width="11.8" height="3.4" rx="1.7" fill-opacity=".42"/><path d="M11.9 11.6c0-1.7-.4-4-1.9-5.6-1-1-2.3-1.5-3.6-1.5.4 2.5 1.5 4.5 3 5.6 1 .7 1.9 1.1 2.5 1.5Z"/><path d="M12.2 11.6c0-1.9.5-4.5 2.2-6.2 1.1-1.1 2.6-1.7 4-1.7-.5 2.8-1.7 5-3.4 6.2-1.1.8-2.1 1.2-2.8 1.7Z" fill-opacity=".42"/>',
    baby: '<circle cx="12" cy="13.2" r="7.4" fill-opacity=".42"/><path d="M4.6 11.4c0-4.6 3.2-7.6 7.4-7.6s7.4 3 7.4 7.6c-2.5-1.7-4.6-2.6-7.4-2.6s-4.9.9-7.4 2.6Z"/><circle cx="9.5" cy="13" r="1.15"/><circle cx="14.5" cy="13" r="1.15"/><path d="M9.7 16.4h4.6a2.3 2.3 0 0 1-4.6 0Z"/>',
    receipt:
      '<path fill-rule="evenodd" d="M6.7 3.4h10.6a1.6 1.6 0 0 1 1.6 1.6v14.9a.7.7 0 0 1-1.1.58l-1.7-1.24-1.7 1.24a.7.7 0 0 1-.84 0L12 19.24l-1.66 1.24a.7.7 0 0 1-.84 0l-1.7-1.24-1.7 1.24a.7.7 0 0 1-1.1-.58V5a1.6 1.6 0 0 1 1.6-1.6Zm2.4 3.4a.9.9 0 0 0 0 1.8h5.8a.9.9 0 0 0 0-1.8Zm0 3.9a.9.9 0 0 0 0 1.8h5.8a.9.9 0 0 0 0-1.8Zm0 3.9a.9.9 0 0 0 0 1.8h3.2a.9.9 0 0 0 0-1.8Z"/>',
    house:
      '<path d="M12 3.9 20.6 10.5a1.2 1.2 0 0 1-.74 2.15H4.14A1.2 1.2 0 0 1 3.4 10.5Z"/><rect x="5.2" y="11.4" width="13.6" height="8.4" rx="2.2" fill-opacity=".42"/><path d="M10.1 19.8v-4.2a1.4 1.4 0 0 1 1.4-1.4h1a1.4 1.4 0 0 1 1.4 1.4v4.2Z"/>',
    shield:
      '<path fill-rule="evenodd" d="M11.3 3.5a2 2 0 0 1 1.4 0l6.3 2.4a1.7 1.7 0 0 1 1.1 1.6v4.4c0 4.4-3.3 8.2-7.6 9.7a1.6 1.6 0 0 1-.9 0C7.2 20 3.9 16.2 3.9 11.9V7.5a1.7 1.7 0 0 1 1.1-1.6ZM12 6.7l1.5 3 3.3.48-2.4 2.34.57 3.3L12 14.27l-2.97 1.55.57-3.3-2.4-2.34 3.3-.48Z"/>',
    briefcase:
      '<rect x="3.1" y="7.6" width="17.8" height="11.9" rx="2.6"/><path d="M8.8 8.3V6.4A2.3 2.3 0 0 1 11.1 4.1h1.8a2.3 2.3 0 0 1 2.3 2.3v1.9h-2.1V6.5a.3.3 0 0 0-.3-.3h-1.6a.3.3 0 0 0-.3.3v1.8Z"/><rect x="6.2" y="11.4" width="11.6" height="5" rx="1.8" fill-opacity=".42"/><rect x="10.3" y="11.9" width="3.4" height="3" rx="1"/>',
    sparkle:
      '<path d="M9.6 3.3c.7 3.5 2 4.8 5.5 5.5-3.5.7-4.8 2-5.5 5.5-.7-3.5-2-4.8-5.5-5.5 3.5-.7 4.8-2 5.5-5.5Z"/><path d="M17 12.4c.55 2.7 1.5 3.65 4.2 4.2-2.7.55-3.65 1.5-4.2 4.2-.55-2.7-1.5-3.65-4.2-4.2 2.7-.55 3.65-1.5 4.2-4.2Z" fill-opacity=".42"/><circle cx="5.2" cy="17.6" r="1.7" fill-opacity=".42"/>',
    two_people:
      '<circle cx="8.5" cy="8" r="3.1" fill-opacity=".42"/><path d="M3.2 19.8c0-3.3 2.4-5.4 5.3-5.4s5.3 2.1 5.3 5.4Z" fill-opacity=".42"/><circle cx="16.4" cy="9.4" r="2.6"/><path d="M13.3 19.8c0-2.9 1.7-4.9 3.9-4.9s3.9 2 3.9 4.9Z"/>',
    document:
      '<path fill-rule="evenodd" d="M5.6 3.6h8.2l4.6 4.6v11.2a1.8 1.8 0 0 1-1.8 1.8H5.6a1.8 1.8 0 0 1-1.8-1.8V5.4a1.8 1.8 0 0 1 1.8-1.8Zm1.9 7.1a1 1 0 0 0 0 2h6.4a1 1 0 0 0 0-2Zm0 3.9a1 1 0 0 0 0 2h4.2a1 1 0 0 0 0-2Z"/>',
    needle:
      '<path d="M20.4 3.9a2.6 2.6 0 0 1 0 3.7l-2.4 2.4-1.4-1.4-6.1 6.1-2.6.7-1.5 2.6-1.9.7.7-1.9 2.6-1.5.7-2.6 6.1-6.1-1.4-1.4 2.4-2.4a2.6 2.6 0 0 1 3.7 0Z"/><path d="m15.2 8.6 1.9 1.9-6.6 6.6-2.5.6.6-2.5Z" fill-opacity=".42"/>',
    cane:
      '<path d="M9.4 4.6a4.4 4.4 0 0 1 7.5 3.1h-2.6a1.8 1.8 0 0 0-3.1-1.3 1.9 1.9 0 0 0-.5 1.3v11.6a1.4 1.4 0 0 1-2.8 0V7.7a4.4 4.4 0 0 1 1.5-3.1Z"/><rect x="8.2" y="13.4" width="4.9" height="2.5" rx="1.25" fill-opacity=".42"/>'
  };

  var TONES = { butter: 'butter', peach: 'peach', mint: 'mint', sky: 'sky', lavender: 'lavender' };

  function policyLook(p) {
    if (p.icon) return [p.icon, p.tone || 'mint'];
    var map = META.catLook || {};
    var cats = p.categories || [];
    for (var i = 0; i < cats.length; i += 1) {
      if (map[cats[i]]) return map[cats[i]];
    }
    return META.defaultLook || ['voucher', 'mint'];
  }

  function policyIcon(p) {
    var look = policyLook(p);
    return (
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">' +
      (ICON_ART[look[0]] || ICON_ART.voucher) +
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
    var money = moneyTotal(list);
    var empty = !state.profileSet && state.profile.stage === 'all';

    $('#heroCondition').textContent = empty ? META.heroEmptyCondition || '조건을 넣어 주세요' : conditionText();
    $('#heroCount').textContent = String(list.length);
    $('#heroCap').textContent = empty ? '전체 지원' : '받을 수 있는 지원';
    $('#hero').classList.toggle('is-empty', empty);

    var valueEl = $('#heroMoneyValue');
    var noteEl = $('#heroNote');

    if (empty) {
      valueEl.textContent = META.heroEmptyValue || '조건을 넣어 주세요';
      noteEl.textContent = META.heroEmptyNote || '조건을 넣으면 지금 받을 수 있는 금액을 계산해요';
    } else if (money > 0) {
      valueEl.textContent = manWon(money);
      noteEl.textContent = META.heroNote || '각 지원의 최대 금액을 더한 참고값이에요';
    } else {
      valueEl.textContent = '—';
      noteEl.textContent = '이 조건에서는 정기 지원이 없어요';
    }
  }

  function nearestDeadline() {
    if (nearest !== undefined) return nearest;
    var list = META.deadlines || [];
    if (!list.length) {
      nearest = null;
      return nearest;
    }
    var today = new Date();
    var base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    nearest = null;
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
    var stages = [{ id: 'all', label: '전체' }].concat(
      (META.stages || []).map(function (s) {
        return { id: s.id, label: s.label };
      })
    );
    $('#stagePills').innerHTML = stages
      .map(function (s) {
        var on = state.profile.stage === s.id ? ' is-on' : '';
        return (
          '<button type="button" class="pill' +
          on +
          '" data-stage="' +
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
      esc(p.amount || '') +
      '</span>' +
      '<span class="prow__target">' +
      esc(p.targetLine || p.stageLabel || '') +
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
      box.innerHTML = '<li class="empty">조건에 맞는 지원이 없어요.<br />검색어를 지우거나 시기를 바꿔 보세요.</li>';
    } else {
      box.innerHTML = list.map(rowHTML).join('');
    }
    $('#listCount').textContent = list.length + '건';
    $('#listTitle').textContent =
      state.profile.stage === 'all' ? '지금 챙길 지원' : stageName(state.profile.stage) + '에 챙길 지원';
  }

  /* ── 상세 시트 ────────────────────────── */
  function tableHTML(table) {
    if (!table || !table.rows || !table.rows.length) return '';
    var head = table.head || [];
    var wide = head.length >= 4;
    var proseLast = (table.rows || []).some(function (row) {
      return String(row[row.length - 1] || '').length > 12;
    });
    var tableClass = 'dtable' + (wide ? ' dtable--wide' : '') + (wide && proseLast ? ' dtable--prose' : '');
    return (
      '<table class="' + tableClass + '"><caption>' +
      esc(table.title || '') +
      '</caption><thead><tr>' +
      (table.head || [])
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

  function linksHTML(p) {
    var links = p.links && p.links.length ? p.links : p.officialUrl ? [{ label: p.urlLabel || '공식 안내 보기', url: p.officialUrl }] : [];
    return links
      .map(function (link) {
        return (
          '<a class="linkrow" href="' +
          esc(link.url) +
          '" target="_blank" rel="noopener"><span>' +
          esc(link.label) +
          '</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.4 16.6 16.6 7.4M9.4 7.2h7.4v7.4" /></svg></a>'
        );
      })
      .join('');
  }

  function detailHTML(p) {
    var parts = [];

    parts.push(
      policyMetaHTML(p) +
        '<div class="dblock"><p class="dblock__label">받는 혜택</p>' +
        '<p class="dlead">' +
        esc(p.lead || p.amount || '') +
        '</p>' +
        '<p class="dtext">' +
        esc(p.benefit) +
        '</p>' +
        tableHTML(p.table) +
        tableHTML(p.table2) +
        '</div>'
    );

    if ((p.targetRules || []).length) {
      parts.push(
        '<div class="dblock"><p class="dblock__label">신청 대상</p><ul class="dlist">' +
          p.targetRules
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
          esc(regionLabelOf(p)) +
          ' 기준</p><div class="note-box note-box--butter">' +
          esc(local) +
          '</div></div>'
      );
    }

    if (p.caution) {
      parts.push(
        '<div class="dblock"><p class="dblock__label">놓치면 아쉬워요</p><div class="note-box">' + esc(p.caution) + '</div></div>'
      );
    }

    if ((p.overlapTags || []).length) {
      var longTag = p.overlapTags.some(function (tag) {
        return String(tag).length > 24;
      });
      var overlapBody = longTag
        ? '<ul class="dlist">' +
          p.overlapTags
            .map(function (tag) {
              return '<li>' + esc(tag) + '</li>';
            })
            .join('') +
          '</ul>'
        : '<div class="overlap">' +
          p.overlapTags
            .map(function (tag) {
              return '<span class="chip">' + esc(tag) + '</span>';
            })
            .join('') +
          '</div>';
      parts.push(
        '<div class="dblock"><p class="dblock__label">함께 받을 때 확인할 것</p>' + overlapBody + '</div>'
      );
    }

    parts.push(
      '<div class="dblock"><p class="dblock__label">신청 창구</p>' +
        '<p class="dtext">' +
        esc(p.channel) +
        '</p>' +
        (p.timing ? '<p class="dtext">' + esc(p.timing) + '</p>' : '') +
        (p.phone ? '<p class="dtext">문의 ' + esc(p.phone) + '</p>' : '') +
        linkRowHTML(p) +
        '<p class="dtext dtext--fine">' +
        esc(p.verifiedQuarter || '') +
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
    $('#detailSub').textContent = (p.targetLine || p.stageLabel ? (p.targetLine || p.stageLabel) + ' · ' : '') + (p.summary || '');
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

  function renderChecklist() {
    var items = monthItems(state.month);
    var done = checkedIds(state.month);
    var percent = items.length ? Math.round((done.length / items.length) * 100) : 0;

    $('#monthProgressText').textContent = percent + '%';
    $('#monthProgressBar').style.width = percent + '%';
    $('.progress__label').textContent = state.month + '월 진행률';
    $('#checklistSub').textContent = items.length
      ? items.length + '개 중 ' + done.length + '개를 챙겼어요. 체크한 내용은 이 기기에 저장됩니다.'
      : '이번 달에 챙길 일이 없어요. 다른 달을 눌러 보세요.';

    var months = [];
    for (var m = 1; m <= 12; m += 1) {
      var all = monthItems(m);
      var ok = checkedIds(m);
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
        '<p class="empty">아직 담은 지원이 없어요.<br />목록의 북마크를 누르면 여기에 모여요.</p>';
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
          esc(p.amount || p.lead || '') +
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
  function renderGuide() {
    $('#lastReviewed').textContent = fmtDate(META.lastReviewedAt);
    $('#nextReview').textContent = fmtDate(META.nextReviewAt);
    $('#quarterNote').textContent =
      (META.currentQuarterLabel || '') + ' 검수 · ' + ((META.reporting || {}).storageHint || '');

    var text = [];
    if (state.profileSet || state.profile.stage !== 'all') {
      (META.profileFields || []).forEach(function (field) {
        if (!field.inSummary) return;
        var value = state.profile[field.key];
        if (value == null || value === 'all') return;
        if (Array.isArray(value)) {
          if (value.length) text.push(value.map(function (id) { return shortOf(field.options, id); }).join('·'));
          return;
        }
        if (field.kind === 'number') text.push(field.unit === '세' ? '만 ' + value + '세' : value + (field.unit || ''));
        else text.push(shortOf(field.options, value));
      });
    }
    $('#profileSummaryText').textContent = text.length ? text.join(' · ') : '아직 설정하지 않았어요.';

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

  /* ── 조건 설정 (meta.profileFields 로 그립니다) ───────── */
  function fieldOptions(field) {
    if (field.key === 'stage') {
      return [{ id: 'all', label: META.stageAllLabel || '시기 전체' }].concat(
        (META.stages || []).map(function (s) {
          return { id: s.id, label: s.label + (s.sub ? ' · ' + s.sub : '') };
        })
      );
    }
    if (field.key === 'region' && (META.regions || []).length) return META.regions;
    return field.options || [];
  }

  function fieldHTML(field) {
    var id = 'field-' + field.key;
    var value = state.profile[field.key];
    var head = field.kind === 'select'
      ? '<label class="field__label" for="' + id + '">' + esc(field.label) + '</label>'
      : '<span class="field__label">' + esc(field.label) + '</span>';
    var body = '';

    if (field.kind === 'select') {
      body =
        '<select id="' +
        id +
        '" class="select" data-field="' +
        esc(field.key) +
        '">' +
        fieldOptions(field)
          .map(function (opt) {
            var on = (value == null ? '' : String(value)) === String(opt.id) ? ' selected' : '';
            return '<option value="' + esc(opt.id) + '"' + on + '>' + esc(opt.label) + '</option>';
          })
          .join('') +
        '</select>';
    } else if (field.kind === 'segment') {
      body =
        '<div class="seg" role="group" aria-label="' +
        esc(field.label) +
        '">' +
        (field.options || [])
          .map(function (opt) {
            var on = value === opt.id;
            return (
              '<button type="button" class="seg__btn' +
              (on ? ' is-on' : '') +
              '" data-seg="' +
              esc(field.key) +
              '" data-value="' +
              esc(opt.id) +
              '" aria-pressed="' +
              (on ? 'true' : 'false') +
              '">' +
              esc(opt.label) +
              '</button>'
            );
          })
          .join('') +
        '</div>';
    } else if (field.kind === 'multi') {
      var picked = Array.isArray(value) ? value : [];
      body =
        '<div class="seg seg--wrap" role="group" aria-label="' +
        esc(field.label) +
        '">' +
        (field.options || [])
          .map(function (opt) {
            var on = picked.indexOf(opt.id) !== -1;
            return (
              '<button type="button" class="seg__btn' +
              (on ? ' is-on' : '') +
              '" data-multi="' +
              esc(field.key) +
              '" data-value="' +
              esc(opt.id) +
              '" aria-pressed="' +
              (on ? 'true' : 'false') +
              '">' +
              esc(opt.label) +
              '</button>'
            );
          })
          .join('') +
        '</div>';
    } else if (field.kind === 'number') {
      body =
        '<div class="field__inline"><input id="' +
        id +
        '" type="number" inputmode="numeric" min="' +
        (field.min == null ? 0 : field.min) +
        '" max="' +
        (field.max == null ? 120 : field.max) +
        '" placeholder="' +
        esc(field.placeholder || '') +
        '" data-field="' +
        esc(field.key) +
        '" value="' +
        (value == null ? '' : esc(value)) +
        '" /><span class="field__unit">' +
        esc(field.unit || '') +
        '</span></div>';
    }

    return (
      '<div class="field">' +
      head +
      body +
      (field.hint ? '<p class="field__hint">' + esc(field.hint) + '</p>' : '') +
      '</div>'
    );
  }

  function renderProfileSheet() {
    var box = $('#profileBody');
    if (!box) return;
    box.innerHTML = (META.profileFields || []).map(fieldHTML).join('');
  }

  function readProfileSheet() {
    var next = {};
    (META.profileFields || []).forEach(function (field) {
      if (field.kind === 'multi') {
        next[field.key] = $$('[data-multi="' + field.key + '"].is-on').map(function (btn) {
          return btn.getAttribute('data-value');
        });
      } else if (field.kind === 'number') {
        var el = $('[data-field="' + field.key + '"]');
        var raw = el ? el.value.trim() : '';
        next[field.key] = raw === '' ? null : Number(raw);
      } else if (field.kind === 'segment') {
        var on = $('[data-seg="' + field.key + '"].is-on');
        next[field.key] = on ? on.getAttribute('data-value') : field.defaultValue || 'all';
      } else {
        var sel = $('[data-field="' + field.key + '"]');
        next[field.key] = sel ? sel.value : 'all';
      }
    });
    return next;
  }

  function applyProfile() {
    var next = readProfileSheet();
    var invalid = null;
    (META.profileFields || []).forEach(function (field) {
      if (field.kind === 'number' && next[field.key] != null) {
        var value = next[field.key];
        var min = field.min == null ? 0 : field.min;
        var max = field.max == null ? 120 : field.max;
        if (isNaN(value) || value < min || value > max) {
          invalid = { field: field, min: min, max: max };
        }
      }
    });
    // 범위를 벗어난 값은 조용히 지우지 않고, 무엇이 잘못됐는지 알려 줍니다(QA-006).
    if (invalid) {
      toast((invalid.field.label || '나이') + '는 ' + invalid.min + '~' + invalid.max + (invalid.field.unit || '') + ' 사이로 넣어 주세요');
      return;
    }
    state.profile = next;
    state.profileSet = true;
    persist();
    renderAll();
    renderProfileSheet();
    closeSheet('profile');
    toast('조건에 맞는 지원을 다시 골랐어요');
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

    var pill = target.closest('[data-stage]');
    if (pill) {
      state.profile.stage = pill.getAttribute('data-stage');
      persist();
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

    var seg = target.closest('[data-seg]');
    if (seg) {
      var key = seg.getAttribute('data-seg');
      $$('[data-seg="' + key + '"]').forEach(function (btn) {
        btn.classList.remove('is-on');
        btn.setAttribute('aria-pressed', 'false');
      });
      seg.classList.add('is-on');
      seg.setAttribute('aria-pressed', 'true');
      return;
    }

    var multi = target.closest('[data-multi]');
    if (multi) {
      multi.classList.toggle('is-on');
      multi.setAttribute('aria-pressed', multi.classList.contains('is-on') ? 'true' : 'false');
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
      renderProfileSheet();
      openSheet('profile');
      return;
    }

    if (target.closest('#applyProfile')) {
      applyProfile();
      return;
    }

    if (target.closest('#clearProfile')) {
      state.profile = defaultProfile();
      state.profileSet = false;
      persist();
      renderProfileSheet();
      renderAll();
      toast('조건을 지웠어요');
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

    Object.keys(state.saved).forEach(function (id) {
      if (!findPolicy(id)) delete state.saved[id];
    });

    bind();
    renderProfileSheet();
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
