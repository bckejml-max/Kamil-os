import assert from 'node:assert/strict';
import { coordinatorIntake1215, coordinatorFinancialSummary1215, splitFinancialTypes1215, validateCoordinatorRow1215 } from './lib/coordinator-integrity1215.js';

const valid = { id: 'viagogo-661085944', deadline: '2026-12-16', financial_impact_czk: 6150 };
assert.equal(validateCoordinatorRow1215(valid).ok, true);
assert.equal(validateCoordinatorRow1215({ id: 'espeon', deadline: 0.11 }).ok, false);

const intake = coordinatorIntake1215([valid, { id: 'espeon', deadline: 0.11 }, valid], { processedIds: ['already'] });
assert.deepEqual(intake.counts, { received: 3, accepted: 1, invalid: 1, skipped: 1 });
assert.equal(intake.accepted[0].coordinatorVersion, '1215');
assert.deepEqual(splitFinancialTypes1215({ id: 'espeon', deadline: 0.11 }), { id: 'espeon', financial_impact: 0.11 });
assert.deepEqual(coordinatorFinancialSummary1215([{ payoutCzk: 6150 }, { refund: 100 }]), { claim: 0, receivable: 0, payout: 6150, refund: 100, payment: 0, profit: 0, cost: 0, expense: 0, financial_impact: 0 });
console.log('coordinator integrity 1215: ok');
