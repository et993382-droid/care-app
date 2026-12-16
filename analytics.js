/**
 * 늘품 공통 이용 통계 (Google Analytics 4)
 *
 * - 측정 ID(MEASUREMENT_ID)가 비어 있으면 아무것도 불러오거나 보내지 않습니다.
 * - 보내는 것: 방문(page_view)과 화면 이용 이벤트(앱 이름, 탭 이름, 혜택 id, 공유 방식)뿐입니다.
 *   나이·소득·지역·관심 목록·메모 같은 입력 정보는 어떤 경우에도 보내지 않습니다.
 * - 브라우저의 '추적 안 함(Do Not Track)'·전역 개인정보 보호(GPC)가 켜져 있으면 보내지 않습니다.
 * - 구글 신호·광고 개인화는 끕니다.
 * - file:// 로 열었을 때는 보내지 않습니다(http/https 에서만 동작).
 * - 각 앱에서는 window.neulpumTrack(이름, {…}) 로 이벤트를 보냅니다. 설정은 docs/analytics.md.
 *
 * 2026-12-16 QA-008: 이벤트 이름과 파라미터를 화이트리스트로 막았습니다.
 *   목록에 없는 이름·값은 보내지 않고, 나이·소득·지역·검색어·메모처럼 민감한 키는
 *   이름에 들어오기만 해도 버립니다. 앱 코드가 실수로 넘겨도 여기서 한 번 더 걸러집니다.
 */
(function () {
  'use strict';

  // GA4 측정 ID를 여기에만 넣으세요. 'G-' 로 시작합니다. 예: 'G-ABC123DEF4'
  // (GA4 관리 → 데이터 스트림 → 웹 스트림에서 확인. 숫자만 있는 '속성 ID'가 아닙니다.)
  var MEASUREMENT_ID = 'G-1M5M0Z7CKQ';

  var APPS = ['aga', 'ai', 'baeum', 'bomul', 'cheongchun', 'donghaeng', 'geongang', 'hyo', 'ilteo', 'nara', 'saegil', 'sajangnim', 'urijip'];

  // 허용하는 이벤트와, 그 이벤트가 가질 수 있는 파라미터
  var EVENTS = {
    view_policy: ['policy_id'],
    save_policy: ['policy_id'],
    unsave_policy: ['policy_id'],
    share_policy: ['policy_id', 'method'],
    view_tab: ['tab'],
    view_screen: ['screen']
  };

  // 값으로 나갈 수 있는 것: 정책 id·탭 이름 같은 짧은 식별자만
  var SAFE_VALUE = /^[a-z0-9][a-z0-9_-]{0,38}$/i;

  // 이름에 이런 단어가 들어간 파라미터는 이름 자체를 버립니다(방어선).
  var PRIVATE_KEY = /(age|birth|year|income|salary|wage|region|dong|city|gu\b|zip|address|memo|note|query|keyword|search|disab|health|disease|benefit_level|질환|나이|소득|지역|검색|메모)/i;

  function appNameFromPath() {
    var segs = location.pathname.split('/').filter(Boolean);
    if (segs.length && /\.html?$/.test(segs[segs.length - 1])) segs.pop();
    var last = segs.length ? segs[segs.length - 1] : '';
    return APPS.indexOf(last) >= 0 ? last : 'portal';
  }

  function optedOut() {
    var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    return dnt === '1' || dnt === 'yes' || navigator.globalPrivacyControl === true;
  }

  function clean(name, params) {
    var allowed = EVENTS[name];
    if (!allowed) return null;
    var data = { app: appNameFromPath() };
    if (params) {
      Object.keys(params).forEach(function (key) {
        if (allowed.indexOf(key) === -1) return;
        if (PRIVATE_KEY.test(key)) return;
        var value = params[key];
        if (typeof value === 'number' && isFinite(value)) {
          data[key] = value;
          return;
        }
        if (typeof value === 'string' && SAFE_VALUE.test(value)) data[key] = value;
      });
    }
    return data;
  }

  var enabled = /^G-[A-Z0-9]{6,}$/.test(MEASUREMENT_ID) && /^https?:$/.test(location.protocol) && !optedOut();
  var appName = appNameFromPath();

  window.neulpumTrack = function (name, params) {
    if (!enabled || typeof window.gtag !== 'function') return;
    var data = clean(name, params);
    if (!data) return;
    try {
      window.gtag('event', name, data);
    } catch (e) {
      /* 통계 오류가 앱 동작에 영향을 주지 않게 합니다. */
    }
  };

  // 테스트에서 화이트리스트 규칙을 그대로 확인할 수 있게 열어 둡니다(개인정보 없음).
  window.neulpumAnalyticsRules = { events: EVENTS, clean: clean };

  if (!enabled) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    app: appName
  });

  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
  document.head.appendChild(script);

  // 통계를 수집 중일 때만 안내 문구를 보여 줍니다.
  var note = document.getElementById('analyticsNote');
  if (note) note.hidden = false;
})();
