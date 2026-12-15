import type { AppData, ChecklistItem, Policy } from '../types';
import { SCHEMA_VERSION } from '../types';
import { contentHashOf } from './hash';

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
}

const DOC_TYPES = ['required', 'conditional', 'check'];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 앱 JSON 하나를 검사합니다. 원격에서 받은 데이터를 캐시에 넣기 전,
 * 그리고 테스트에서 13개 파일 전수 검사에 씁니다.
 */
export function validateAppData(value: unknown, expectedApp?: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!isObject(value)) return { ok: false, errors: ['최상위가 객체가 아닙니다'], warnings };

  if (value.schemaVersion !== SCHEMA_VERSION) {
    errors.push(`schemaVersion 이 ${SCHEMA_VERSION} 이 아닙니다 (${String(value.schemaVersion)})`);
  }
  if (typeof value.app !== 'string' || !value.app) errors.push('app 이 없습니다');
  if (expectedApp && value.app !== expectedApp) errors.push(`app 이 ${expectedApp} 가 아닙니다 (${String(value.app)})`);
  if (typeof value.appName !== 'string' || !value.appName) errors.push('appName 이 없습니다');
  if (typeof value.version !== 'string' || !value.version) errors.push('version 이 없습니다');

  const policies = value.policies;
  const checklists = value.checklists;
  if (!Array.isArray(policies)) errors.push('policies 가 배열이 아닙니다');
  if (!isObject(checklists)) errors.push('checklists 가 객체가 아닙니다');

  const policyIds = new Set<string>();
  if (Array.isArray(policies)) {
    policies.forEach((raw, index) => {
      const at = `policies[${index}]`;
      if (!isObject(raw)) {
        errors.push(`${at}: 객체가 아닙니다`);
        return;
      }
      const policy = raw as unknown as Policy;
      if (!policy.id || typeof policy.id !== 'string') errors.push(`${at}: id 가 없습니다`);
      else if (policyIds.has(policy.id)) errors.push(`${at}: id 중복 ${policy.id}`);
      else policyIds.add(policy.id);

      if (typeof policy.name !== 'string' || !policy.name) errors.push(`${at}(${policy.id}): name 이 없습니다`);
      if (typeof policy.summary !== 'string' || !policy.summary) errors.push(`${at}(${policy.id}): summary 가 없습니다`);
      if (typeof policy.benefit !== 'string' || !policy.benefit) errors.push(`${at}(${policy.id}): benefit 이 없습니다`);
      if (typeof policy.channel !== 'string' || !policy.channel) errors.push(`${at}(${policy.id}): channel 이 없습니다`);
      if (typeof policy.stageLabel !== 'string' || !policy.stageLabel) {
        errors.push(`${at}(${policy.id}): stageLabel 이 없습니다`);
      }
      if (!Array.isArray(policy.stages)) errors.push(`${at}(${policy.id}): stages 가 배열이 아닙니다`);
      if (!Array.isArray(policy.categories)) errors.push(`${at}(${policy.id}): categories 가 배열이 아닙니다`);
      if (typeof policy.officialUrl !== 'string' || !/^https?:\/\//.test(policy.officialUrl)) {
        errors.push(`${at}(${policy.id}): officialUrl 이 올바른 URL 이 아닙니다`);
      }
      if (policy.guideUrl != null && (typeof policy.guideUrl !== 'string' || !/^https?:\/\//.test(policy.guideUrl))) {
        errors.push(`${at}(${policy.id}): guideUrl 이 올바른 URL 이 아닙니다`);
      }
      if (policy.ageMin != null && typeof policy.ageMin !== 'number') errors.push(`${at}(${policy.id}): ageMin 이 숫자가 아닙니다`);
      if (policy.ageMax != null && typeof policy.ageMax !== 'number') errors.push(`${at}(${policy.id}): ageMax 가 숫자가 아닙니다`);
      if (policy.incomeCeil != null && typeof policy.incomeCeil !== 'number') {
        errors.push(`${at}(${policy.id}): incomeCeil 이 숫자가 아닙니다`);
      }
      if (policy.match != null) {
        if (!isObject(policy.match)) errors.push(`${at}(${policy.id}): match 가 객체가 아닙니다`);
        else {
          Object.entries(policy.match).forEach(([key, allowed]) => {
            if (!Array.isArray(allowed) || !allowed.length) errors.push(`${at}(${policy.id}): match.${key} 가 비었습니다`);
          });
        }
      }
      if (policy.docs != null) {
        if (!Array.isArray(policy.docs)) errors.push(`${at}(${policy.id}): docs 가 배열이 아닙니다`);
        else {
          policy.docs.forEach((doc, docIndex) => {
            if (!doc || typeof doc.label !== 'string' || !doc.label) {
              errors.push(`${at}(${policy.id}).docs[${docIndex}]: label 이 없습니다`);
            }
            if (!doc || !DOC_TYPES.includes(doc.type)) {
              errors.push(`${at}(${policy.id}).docs[${docIndex}]: type 이 올바르지 않습니다`);
            }
          });
        }
      }
      if (policy.table != null) {
        const table = policy.table;
        if (!Array.isArray(table.head) || !Array.isArray(table.rows)) {
          errors.push(`${at}(${policy.id}): table.head/rows 가 배열이 아닙니다`);
        } else if (table.rows.some((row) => !Array.isArray(row))) {
          errors.push(`${at}(${policy.id}): table.rows 안에 배열이 아닌 행이 있습니다`);
        }
      }
      if (policy.localOverrides != null && !isObject(policy.localOverrides)) {
        errors.push(`${at}(${policy.id}): localOverrides 가 객체가 아닙니다`);
      }
    });
  }

  let checklistItems = 0;
  if (isObject(checklists)) {
    const months = Object.keys(checklists);
    if (months.length !== 12) warnings.push(`checklists 가 12개월이 아닙니다 (${months.length})`);
    months.forEach((month) => {
      if (!/^(1[0-2]|[1-9])$/.test(month)) errors.push(`checklists: 월 키가 올바르지 않습니다 (${month})`);
      const items = checklists[month];
      if (!Array.isArray(items)) {
        errors.push(`checklists[${month}]: 배열이 아닙니다`);
        return;
      }
      items.forEach((item: ChecklistItem, index: number) => {
        const at = `checklists[${month}][${index}]`;
        checklistItems += 1;
        if (!item || typeof item.id !== 'string' || !item.id) errors.push(`${at}: id 가 없습니다`);
        if (!item || typeof item.text !== 'string' || !item.text) errors.push(`${at}: text 가 없습니다`);
        if (!item || !Array.isArray(item.policyIds)) errors.push(`${at}: policyIds 가 배열이 아닙니다`);
        else {
          item.policyIds.forEach((id) => {
            if (!policyIds.has(id)) errors.push(`${at}: 없는 정책을 가리킵니다 (${id})`);
          });
        }
      });
    });
  }

  if (Array.isArray(value.profileFields) && value.profileFields.length) {
    const keys = new Set<string>();
    (value.profileFields as { key?: string; kind?: string }[]).forEach((field, index) => {
      if (!field.key) errors.push(`profileFields[${index}]: key 가 없습니다`);
      else if (keys.has(field.key)) errors.push(`profileFields[${index}]: key 중복 ${field.key}`);
      else keys.add(field.key);
      if (!field.kind || !['number', 'segment', 'select', 'multi'].includes(field.kind)) {
        errors.push(`profileFields[${index}](${field.key}): kind 가 올바르지 않습니다`);
      }
    });
  } else {
    errors.push('profileFields 가 비었습니다');
  }

  if (isObject(value.meta)) {
    if (!Array.isArray(value.meta.stages) || !value.meta.stages.length) errors.push('meta.stages 가 비었습니다');
  } else {
    errors.push('meta 가 없습니다');
  }

  if (typeof value.hash === 'string' && value.hash) {
    const computed = contentHashOf(value as unknown as AppData);
    if (computed !== value.hash) errors.push(`hash 가 콘텐츠와 다릅니다 (${value.hash} ≠ ${computed})`);
  } else {
    warnings.push('hash 가 없습니다');
  }

  if (value.counts && isObject(value.counts)) {
    const counts = value.counts as { policies?: number; checklistItems?: number };
    if (typeof counts.policies === 'number' && Array.isArray(policies) && counts.policies !== policies.length) {
      errors.push(`counts.policies(${counts.policies}) 가 실제(${policies.length})와 다릅니다`);
    }
    if (typeof counts.checklistItems === 'number' && counts.checklistItems !== checklistItems) {
      errors.push(`counts.checklistItems(${counts.checklistItems}) 가 실제(${checklistItems})와 다릅니다`);
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}
