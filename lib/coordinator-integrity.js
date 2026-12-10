const FINANCIAL_KEYS = new Set(['financial_impact','financialImpact','financial_impact_czk','financialImpactCzk','amount','amountCzk']);
const DATE_KEYS = new Set(['deadline','due','dueAt','due_at','followUpAt','follow_up_at']);
const CLAIM_KEYS = ['claim','receivable','payout','refund','payment','profit','cost','expense','financial_impact'];

const text = value => String(value ?? '').trim();
const number = value => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};
const clone = value => {
  try { return structuredClone(value); } catch { return JSON.parse(JSON.stringify(value)); }
};

export function validateCoordinatorRow1215(row = {}) {
  const issues = [];
  const id = text(row.id || row.sourceId || row.source_id);
  if (!id) issues.push('MISSING_ID');
  const deadline = row.deadline ?? row.due ?? row.dueAt ?? row.due_at;
  if (deadline !== undefined && deadline !== null && deadline !== '' && !Number.isFinite(Date.parse(String(deadline)))) issues.push('INVALID_DEADLINE');
  for (const key of FINANCIAL_KEYS) {
    if (row[key] !== undefined && row[key] !== null && number(row[key]) === null) issues.push(`INVALID_FINANCIAL_VALUE:${key}`);
  }
  for (const key of DATE_KEYS) {
    if (key in row && FINANCIAL_KEYS.has(key)) issues.push(`FINANCIAL_VALUE_IN_DATE_FIELD:${key}`);
  }
  if (row.deadline !== undefined && number(row.deadline) !== null && !row.financial_impact && !row.financialImpact && !row.financial_impact_czk && !row.financialImpactCzk) issues.push('NUMERIC_DEADLINE_SUSPECTED');
  return { ok: issues.length === 0, id: id || null, issues, row };
}

export function coordinatorIntake1215(outputs = [], { processedIds = [], now = new Date().toISOString() } = {}) {
  const processed = new Set(processedIds.map(text).filter(Boolean));
  const accepted = [], invalid = [], skipped = [];
  for (const raw of Array.isArray(outputs) ? outputs : []) {
    const row = raw && typeof raw === 'object' ? raw : {};
    const id = text(row.id || row.sourceId || row.source_id);
    if (id && processed.has(id)) { skipped.push({ id, reason: 'ALREADY_PROCESSED' }); continue; }
    const checked = validateCoordinatorRow1215(row);
    if (!checked.ok) { invalid.push({ id: checked.id, issues: checked.issues, row: clone(row) }); continue; }
    const item = { ...clone(row), id: checked.id, processedAt: now, coordinatorVersion: '1215' };
    accepted.push(item);
    if (checked.id) processed.add(checked.id);
  }
  return { accepted, invalid, skipped, processedIds: [...processed], counts: { received: Array.isArray(outputs) ? outputs.length : 0, accepted: accepted.length, invalid: invalid.length, skipped: skipped.length } };
}

export function splitFinancialTypes1215(row = {}) {
  const out = { ...clone(row) };
  const numericDeadline = number(out.deadline);
  if (numericDeadline !== null && out.financial_impact == null && out.financialImpact == null && out.financial_impact_czk == null && out.financialImpactCzk == null) {
    out.financial_impact = numericDeadline;
    delete out.deadline;
  }
  if (out.financialImpactCzk != null && out.financial_impact_czk == null) out.financial_impact_czk = out.financialImpactCzk;
  return out;
}

export function coordinatorFinancialSummary1215(rows = []) {
  const summary = Object.fromEntries(CLAIM_KEYS.map(key => [key, 0]));
  for (const row of Array.isArray(rows) ? rows : []) {
    for (const key of CLAIM_KEYS) {
      const value = number(row?.[key] ?? row?.[`${key}Czk`] ?? row?.[`${key}_czk`]);
      if (value !== null) summary[key] += value;
    }
  }
  return summary;
}
