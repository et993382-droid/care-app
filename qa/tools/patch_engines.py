#!/usr/bin/env python3
"""13개 앱 공통 화면 엔진(app.js)에 1차 QA 수정을 넣습니다.

- QA-001: 지원 형태 배지·설명, 히어로 합계에서 대출 제외
- QA-002: 공식 링크가 없거나 쓸 수 없을 때 문의처 안내로 대체, 초기 CTA의 '#' 제거
- QA-003: 모집 상태·공식 출처·최종 검증일·추정 여부 표시
- QA-005: 인라인 11px 회색 문구를 클래스로 빼서 대비·크기 조정(styles.css 에서 처리)

여러 번 실행해도 같은 결과가 나오도록 이미 반영된 부분은 건너뜁니다.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
APPS = ['bomul', 'aga', 'baeum', 'cheongchun', 'geongang', 'hyo', 'ilteo',
        'nara', 'saegil', 'sajangnim', 'urijip', 'ai', 'donghaeng']

HELPERS = r"""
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

  function recruitBadge(p) {
    var s = recruitOf(p);
    return '<span class="rstat" data-rstat="' + s + '">' + esc(RECRUIT_LABEL[s]) + '</span>';
  }

  function sourceHost(p) {
    var m = /^https?:\/\/([^\/?#]+)/.exec((p.links && p.links[0] && p.links[0].url) || p.officialUrl || '');
    return m ? m[1].replace(/^www\./, '') : '';
  }

  function isEstimated(p) {
    if (p.estimate) return true;
    var text = [p.benefit, p.summary, (p.highlights || []).join(' ')].join(' ');
    return /추정|예상|전망|내외/.test(text);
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
      if (counts[t]) parts.push(KIND_LABEL[t] + ' ' + counts[t] + '건');
    });
    if (!parts.length) return '';
    var text = parts.join(' · ');
    if (counts.loan) text += ' · 대출 한도는 받는 돈이 아니에요';
    return text;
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
    box.textContent = heroKindSummary(list);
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
"""

ROW_OLD = """      '<span class="prow__title">' +
      esc(p.name) +
      '</span>' +"""
ROW_NEW = """      '<span class="prow__title">' +
      esc(p.name) +
      '</span>' +
      '<span class="prow__tags">' +
      kindBadge(p, true) +
      recruitBadge(p) +
      '</span>' +"""

DETAIL_OLD = """    parts.push(
      '<div class="dblock"><p class="dblock__label">받는 혜택</p>' +"""
DETAIL_NEW = """    parts.push(
      policyMetaHTML(p) +
        '<div class="dblock"><p class="dblock__label">받는 혜택</p>' +"""

LINK_OLD = """        '<a class="linkrow" href="' +
        esc(p.officialUrl) +
        '" target="_blank" rel="noopener"><span>' +
        esc(p.urlLabel || '공식 안내 보기') +
        '</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.4 16.6 16.6 7.4M9.4 7.2h7.4v7.4" /></svg></a>' +"""
LINK_NEW = """        linkRowHTML(p) +"""

FINE_OLD = """'<p class="dtext" style="font-size:11px;color:#8B95A1;margin-top:10px">'"""
FINE_NEW = """'<p class="dtext dtext--fine">'"""

FINE2_OLD = """'<p class="dtext" style="font-size:11px;color:#8B95A1;margin-top:8px">120%·180% 기준은 위 금액에 비율을 곱해 계산해요. 실제 판정은 소득인정액 기준입니다.</p>'"""
FINE2_NEW = """'<p class="dtext dtext--fine">120%·180% 기준은 위 금액에 비율을 곱해 계산해요. 실제 판정은 소득인정액 기준입니다.</p>'"""



A11Y_SHEET_OLD = """    sheet.hidden = false;
    document.body.style.overflow = 'hidden';"""
A11Y_SHEET_NEW = """    sheet.hidden = false;
    // 넓은 화면에서는 상세를 오른쪽 패널로 붙입니다(QA-007).
    if (name === 'detail') document.body.classList.add('has-detail');
    document.body.style.overflow = 'hidden';"""

CLOSE_OLD = """    sheet.classList.remove('is-open');
    document.body.style.overflow = '';"""
CLOSE_NEW = """    sheet.classList.remove('is-open');
    if (name === 'detail') document.body.classList.remove('has-detail');
    document.body.style.overflow = '';"""

KEY_OLD = """  function onDocumentKeydown(event) {
    if (event.key === 'Escape') {"""
KEY_NEW = """  function onDocumentKeydown(event) {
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
    if (event.key === 'Escape') {"""

TOTAL_OLD = "    box.textContent = heroKindSummary(list);"
TOTAL_NEW = """    var total = POLICIES.length;
    var scope = list.length === total ? '전체 ' + total + '건' : '조건에 맞는 ' + list.length + '건 / 전체 ' + total + '건';
    var kinds = heroKindSummary(list);
    box.textContent = scope + (kinds ? ' · ' + kinds : '');"""

AGA_APPLY_OLD = """  function applyProfile() {
    var next = readProfileSheet();
    (META.profileFields || []).forEach(function (field) {
      if (field.kind === 'number' && next[field.key] != null) {
        var value = next[field.key];
        if (isNaN(value) || value < (field.min == null ? 0 : field.min) || value > (field.max == null ? 120 : field.max)) {
          next[field.key] = null;
        }
      }
    });"""
AGA_APPLY_NEW = """  function applyProfile() {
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
    }"""


def patch(app):
    path = ROOT / app / 'app.js'
    src = path.read_text()
    out = src
    notes = []

    if 'NEULPUM_DEBUG' not in out:
        anchor = '  function renderHero() {'
        idx = out.index(anchor)
        out = out[:idx] + HELPERS.strip('\n') + '\n\n' + out[idx:]
        notes.append('helpers')

    if 'prow__tags' not in out:
        out = out.replace(ROW_OLD, ROW_NEW, 1)
        notes.append('row badge')

    if 'policyMetaHTML(p) +' not in out:
        out = out.replace(DETAIL_OLD, DETAIL_NEW, 1)
        notes.append('detail meta')

    if 'linkRowHTML(p) +' not in out:
        if LINK_OLD in out:
            out = out.replace(LINK_OLD, LINK_NEW, 1)
            notes.append('link fallback')
        elif 'linksHTML(p) +' in out:
            out = out.replace('linksHTML(p) +', 'linkRowHTML(p) +', 1)
            notes.append('link fallback (linksHTML)')
        else:
            notes.append('!! link row not found')

    out = out.replace(FINE2_OLD, FINE2_NEW)
    out = out.replace(FINE_OLD, FINE_NEW)

    # 히어로: 지원 형태 요약 줄
    if 'renderHeroKinds(list)' not in out:
        out = out.replace('    var list = matched(false);', '    var list = matched(false);\n    renderHeroKinds(list);', 1)
        notes.append('hero kinds')

    # 합계에서 대출 한도 제외
    if 'kindOf(p) === \'loan\'' not in out:
        sums = [
            ("    return list.reduce(function (sum, p) {\n      return sum + (map[p.id] || 0);\n    }, 0);",
             "    return list.reduce(function (sum, p) {\n      // 대출 한도는 받는 돈이 아니라 합계에서 뺍니다(QA-001).\n      if (kindOf(p) === 'loan') return sum;\n      return sum + (map[p.id] || 0);\n    }, 0);"),
            ("    list.forEach(function (p) {\n      var amount = amounts[p.id] || 0;\n      if (amount) vals.push(amount);\n    });",
             "    list.forEach(function (p) {\n      // 대출 한도는 받는 돈이 아니라 합계에서 뺍니다(QA-001).\n      if (kindOf(p) === 'loan') return;\n      var amount = amounts[p.id] || 0;\n      if (amount) vals.push(amount);\n    });"),
        ]
        hit = False
        for old, new in sums:
            if old in out:
                out = out.replace(old, new, 1)
                hit = True
                break
        notes.append('sum skip loan' if hit else 'sum pattern none')

    # 대표 혜택(가장 큰 혜택)도 대출을 앞세우지 않습니다.
    if 'function biggest(list)' in out and "kindOf(p) === 'loan'" not in out.split('function biggest')[1][:400]:
        old_big = "  function biggest(list) {\n    var top = null;\n    list.forEach(function (p) {\n      if (!top || (p.amountWon || 0) > (top.amountWon || 0)) top = p;\n    });\n    return top;\n  }"
        new_big = "  function biggest(list) {\n    var top = null;\n    list.forEach(function (p) {\n      // 대출은 '받는 혜택'이 아니므로 대표 혜택에서 뒤로 미룹니다(QA-001).\n      if (kindOf(p) === 'loan') return;\n      if (!top || (p.amountWon || 0) > (top.amountWon || 0)) top = p;\n    });\n    if (!top) {\n      list.forEach(function (p) {\n        if (!top) top = p;\n      });\n    }\n    return top;\n  }"
        if old_big in out:
            out = out.replace(old_big, new_big, 1)
            notes.append('biggest skip loan')

    # CTA: 열기 전에는 링크를 만들지 않고, 정책을 열 때 실제 주소로 바꿉니다.
    body_start = out.index('  function openDetail(id) {')
    head, tail = out[:body_start], out[body_start:]
    if "cta.href = p.officialUrl;" in tail:
        tail = tail.replace(
            "    var cta = $('#detailCta');\n    cta.href = p.officialUrl;\n", '    syncCta(p);\n', 1)
        notes.append('cta sync')
    elif "var first = (p.links && p.links[0])" in tail:
        start = tail.index("    var cta = $('#detailCta');")
        end = tail.index('    syncDetailSave(p);', start)
        tail = tail[:start] + '    syncCta(p);\n\n' + tail[end:]
        notes.append('cta sync (links)')
    out = head + tail

    if 'resetCta();' not in out:
        out = out.replace('  function bind() {', '  function bind() {\n    resetCta();', 1)
        notes.append('reset cta')

    # QA-005·007: 넓은 화면 상세 패널, 포커스 트랩, 탭 화살표 이동
    if 'has-detail' not in out:
        out = out.replace(A11Y_SHEET_OLD, A11Y_SHEET_NEW, 1)
        out = out.replace(CLOSE_OLD, CLOSE_NEW, 1)
        notes.append('has-detail class')
    if '시트가 열려 있으면 Tab' not in out:
        out = out.replace(KEY_OLD, KEY_NEW, 1)
        notes.append('focus trap + arrow tabs')

    # QA-006: 전체 정책 수와 조건에 맞는 수를 함께 보여 줍니다.
    if TOTAL_OLD in out:
        out = out.replace(TOTAL_OLD, TOTAL_NEW, 1)
        notes.append('hero totals')

    # QA-006: 범위를 벗어난 나이 입력은 안내 후 시트를 닫지 않습니다.
    if AGA_APPLY_OLD in out:
        out = out.replace(AGA_APPLY_OLD, AGA_APPLY_NEW, 1)
        notes.append('age validation')

    path.write_text(out)
    return notes


def main():
    for app in APPS:
        print(f'{app:11}', ', '.join(patch(app)))


if __name__ == '__main__':
    main()
