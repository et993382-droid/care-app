#!/usr/bin/env python3
"""늘품 254개 정책의 지원 형태(supportType)와 모집 상태(status)를 정리합니다.

- supportType: cash(현금 지원) | loan(대출 한도) | voucher(바우처) | discount(요금 감면) | inkind(현물·서비스)
- status     : always(상시 모집) | open(모집 중) | upcoming(모집 예정) | closed(모집 종료) | check(확인 필요)

규칙으로 뽑은 뒤, 사람이 확인한 예외(OVERRIDES)를 덮어씁니다.
결과는 qa/tools/policy_meta.json 에 남기고, apply_policy_meta.py 가 data/policies.js 에 씁니다.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
APPS = ['bomul', 'aga', 'baeum', 'cheongchun', 'geongang', 'hyo', 'ilteo',
        'nara', 'saegil', 'sajangnim', 'urijip', 'ai', 'donghaeng']

# ── 지원 형태: 정책 id별로 사람이 확인한 값 ────────────────────────────────
LOAN = {
    'baeum': ['general_loan', 'work_scholarship'],
    'cheongchun': ['jeonse_loan', 'housing_dream_account'],
    'ilteo': ['living_loan', 'unpaid_loan'],
    'urijip': ['beotimmok', 'deposit-guarantee', 'seoul-youth-interest', 'victim-finance'],
    'saegil': ['settlement_fund'],
    'sajangnim': ['policy_loan_general', 'policy_loan_growth', 'policy_loan_urgent', 'refinance'],
    'ai': ['single_parent_housing'],
    'bomul': [],
    'aga': [],
    'geongang': [],
    'hyo': [],
    'nara': [],
    'donghaeng': ['self_reliance_fund'],
}
VOUCHER = {
    'bomul': ['dev_rehab', 'assistive_device', 'incontinence_supplies'],
    'aga': ['maternity_voucher', 'diaper_formula', 'idolbom'],
    'baeum': ['naeil_card', 'kdt', 'kdc', 'lifelong_voucher', 'digital_baeumteo', 'seoulrun'],
    'cheongchun': ['kpass', 'culture_pass', 'housing_dream_account'],
    'geongang': ['medical_transport'],
    'hyo': ['welfare_equip'],
    'ilteo': ['naeil_card'],
    'nara': ['nara_card', 'veteran_baeum'],
    'saegil': ['tomorrow_card', 'didim_seed'],
    'sajangnim': ['voucher', 'digital_store'],
    'urijip': ['guarantee-fee-support', 'housing-benefit'],
    'ai': ['culture_energy', 'education_cost'],
    'donghaeng': ['device_allowance', 'device_insurance'],
}
DISCOUNT = {
    'bomul': ['special_edu_tax', 'utility_relief'],
    'aga': [],
    'baeum': ['cert_fee'],
    'cheongchun': ['sme_tax'],
    'geongang': ['special_copay', 'copay_ceiling', 'tax_relief', 'indemnity_insurance'],
    'hyo': ['ltc_home', 'ltc_facility', 'copay_cap', 'tax_relief'],
    'ilteo': [],
    'nara': ['soldier_costs'],
    'saegil': ['irp_tax'],
    'sajangnim': ['employment_insurance', 'durunuri'],
    'urijip': [],
    'ai': ['multi_car_tax', 'multi_transit', 'multi_utility', 'multi_scholarship_tax', 'childcare_fee'],
    'donghaeng': ['vehicle_excise', 'vehicle_local_tax', 'telecom_discount', 'utility_discount',
                  'highway_discount', 'rail_discount'],
}
INKIND = {
    'bomul': ['special_edu_placement', 'special_edu_services', 'lang_dev', 'dental_center',
              'dev_checkup', 'parent_counseling', 'parent_education', 'public_guardianship',
              'dev_diagnosis_cost', 'dev_support_center', 'adult_transition'],
    'aga': ['first_meeting', 'postpartum_care', 'premature', 'high_risk', 'preg_work', 'birth_leave',
            'parental_leave', 'work_reduction'],
    'baeum': ['ged', 'credit_bank', 'adult_literacy', 'work_study', 'national_training', 'saeil',
              'local_lifelong'],
    'cheongchun': ['youth_rent', 'youth_mind', 'youth_rental_house', 'youth_jeonse_rental',
                   'work_experience', 'startup_package', 'youth_hiring_incentive'],
    'geongang': ['catastrophic_med', 'emergency_welfare', 'hospice', 'integrated_nursing',
                 'caregiver_support', 'family_care_leave', 'disability_register', 'pediatric_homecare'],
    'hyo': ['ltc_apply', 'ltc_renew', 'family_vacation', 'family_caregiver', 'dementia_exam',
            'dementia_center', 'dementia_hospital', 'public_guardian', 'custom_care',
            'emergency_safety', 'dementia_family', 'catastrophic'],
    'ilteo': ['injury_leave', 'injury_nursing', 'injury_rehab', 'injury_medical', 'injury_disability',
              'unfair_dismissal', 'legal_aid', 'nhis_continue', 'pension_credit'],
    'nara': ['pre_enlist', 'soldier_selfdev', 'veteran_duty_job', 'veteran_edu', 'merit_register',
             'merit_medical', 'merit_family', 'merit_housing'],
    'saegil': ['lh_housing', 'senior_center', 'seoul_50plus', 'nps_timing', 'housing_pension'],
    'sajangnim': ['consulting', 'yellow_umbrella', 'credit_guarantee'],
    'urijip': ['prevent-checkup', 'move-in-fixed-date', 'contract-renewal', 'lease-dispute',
               'single-household-seoul', 'lease-registration', 'small-tenant-priority'],
    'ai': ['multicultural_visit_edu', 'multicultural_language', 'multicultural_translate',
           'multicultural_child_edu', 'single_parent_facility', 'neulbom', 'multi_housing'],
    'donghaeng': ['total_care', 'daytime_activity', 'developmental_emergency',
                  'emergency_care_service', 'health_doctor', 'housing_renovation',
                  'emergency_safety', 'family_youth_selfcare', 'disability_lifelong'],
}

# ── 모집 상태: 기한이 지났거나 아직 열리지 않은 것만 사람이 확정 ──────────────
STATUS_OVERRIDES = {
    # 2026년 접수가 끝났거나 다음 공고를 기다리는 사업
    ('cheongchun', 'youth_rent'): 'closed',
    ('cheongchun', 'culture_pass'): 'closed',
    ('cheongchun', 'hope_account'): 'closed',
    ('cheongchun', 'startup_package'): 'closed',
    ('cheongchun', 'youth_tomorrow_account'): 'closed',
    ('cheongchun', 'seoul_allowance'): 'closed',
    ('baeum', 'digital_baeumteo'): 'closed',
    ('sajangnim', 'startup_support'): 'closed',
    ('saegil', 'youth_future_savings'): 'closed',
    ('saegil', 'self_reliance_allowance'): 'always',
    # 다음 해 공고를 기다리는 사업
    ('sajangnim', 'digital_store'): 'upcoming',
    ('sajangnim', 'oneshot_close'): 'upcoming',
    ('sajangnim', 'hope_job'): 'upcoming',
    ('sajangnim', 'policy_loan_general'): 'upcoming',
    ('sajangnim', 'policy_loan_growth'): 'upcoming',
    ('sajangnim', 'rechallenge'): 'upcoming',
    # 제도 시행·개편이 확정되지 않아 확인이 필요한 사업
    ('geongang', 'caregiver_support'): 'check',
    ('bomul', 'public_guardianship'): 'check',
    ('donghaeng', 'disability_lifelong'): 'open',
    ('sajangnim', 'voucher'): 'open',
    # 신청 시점만 조건이고 창구는 늘 열려 있는 사업
    ('aga', 'birth_leave'): 'always',
    ('aga', 'childcare_fee'): 'always',
    ('ai', 'childcare_fee'): 'always',
    ('bomul', 'adult_transition'): 'always',
    ('bomul', 'disability_trust'): 'always',
    ('baeum', 'multi_child'): 'open',
    ('hyo', 'family_vacation'): 'always',
    ('hyo', 'basic_pension'): 'always',
    ('saegil', 'basic_pension'): 'always',
    ('saegil', 'nps_timing'): 'always',
    ('geongang', 'disability_register'): 'always',
    ('geongang', 'pediatric_homecare'): 'always',
    ('nara', 'soldier_costs'): 'always',
    ('saegil', 'settlement_fund'): 'always',
}

ALWAYS_WORDS = re.compile(r'상시|연중|수시|매월|매년|분기|학기|공고별|수시모집')
UPCOMING_WORDS = re.compile(r'접수 개시 예정|공고 대기|모집 공고 대기|모집 예정|출시 예정|시행 예정|접수 예정')
CLOSED_WORDS = re.compile(r'마감(?!\s*시)|종료|끝났|지났')


def classify_support(app, p):
    pid = p['id']
    if pid in LOAN.get(app, []):
        return 'loan'
    if pid in VOUCHER.get(app, []):
        return 'voucher'
    if pid in DISCOUNT.get(app, []):
        return 'discount'
    if pid in INKIND.get(app, []):
        return 'inkind'
    kind = (p.get('support') or {}).get('kind')
    if kind == 'loan':
        return 'loan'
    if kind == 'service':
        return 'inkind'
    text = ' '.join(str(p.get(k, '')) for k in ('name', 'summary', 'benefit', 'highlights'))
    if re.search(r'대출|융자|빌려|한도까지', text) and not re.search(r'대출이자|보증료', text):
        return 'loan'
    if '바우처' in text or '이용권' in text or '패스' in text:
        return 'voucher'
    if re.search(r'감면|공제|면제|할인', text):
        return 'discount'
    if re.search(r'돌봄|방문|상담|교육|훈련|서비스|물품|지원금이 아니라', text) and not re.search(
            r'현금|매월|지급|수당|급여', text):
        return 'inkind'
    return 'cash'


def classify_status(app, p):
    key = (app, p['id'])
    if key in STATUS_OVERRIDES:
        return STATUS_OVERRIDES[key]
    timing = str(p.get('timing', ''))
    # '예산 소진 시 마감'은 지금도 신청할 수 있다는 뜻이라 종료가 아닙니다.
    if CLOSED_WORDS.search(timing) and not re.search(r'소진 시|까지|조기 마감', timing):
        return 'closed'
    if UPCOMING_WORDS.search(timing) and not ALWAYS_WORDS.search(timing):
        return 'upcoming'
    if ALWAYS_WORDS.search(timing) or p.get('timingType') == 'always':
        return 'always'
    if p.get('timingType') in ('deadline', 'urgent'):
        return 'open'
    if re.search(r'[0-9]{1,2}\.[0-9]{1,2}\.|[0-9]{1,2}월', timing):
        return 'open'
    return 'check'


def load(app):
    src = ROOT / 'qa' / 'tools' / 'dump_data.mjs'
    raise SystemExit('use dump_data.mjs first')


def main():
    data = json.loads(Path(sys.argv[1]).read_text())
    out = {}
    for app in APPS:
        out[app] = {}
        for p in data[app]['POLICIES']:
            out[app][p['id']] = {
                'supportType': classify_support(app, p),
                'status': classify_status(app, p),
            }
    Path(__file__).with_name('policy_meta.json').write_text(
        json.dumps(out, ensure_ascii=False, indent=2) + '\n')
    from collections import Counter
    for app in APPS:
        c = Counter(v['supportType'] for v in out[app].values())
        s = Counter(v['status'] for v in out[app].values())
        print(f"{app:11} {dict(c)} {dict(s)}")


if __name__ == '__main__':
    main()
