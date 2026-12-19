// The same arithmetic as compute_evidence_score in Care for You's citation_validator.py,
// for passages that do not mention a dose or a treatment.
export const WEIGHT = { supports: 1, not_supported: 0, contradicts: -1.5 };
const CAP = { 1: 0.95, 2: 0.98 };

export const LIMIT = 0.4;

export function score(verdicts) {
  if (!verdicts.length) return { value: 0, raw: 0, earned: 0, answers: false };
  const earned = verdicts.reduce((sum, verdict) => sum + WEIGHT[verdict], 0);
  const raw = earned / verdicts.length;
  const value = Math.round(Math.min(Math.max(raw, 0), CAP[verdicts.length] ?? 1) * 100) / 100;
  return { value, raw, earned, answers: value >= LIMIT };
}

// Same limits as get_confidence_label.
export const confidence = (value) => (value >= 0.85 ? 'high' : 'medium');
