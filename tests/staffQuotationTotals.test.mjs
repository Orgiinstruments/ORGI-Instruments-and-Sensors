import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDraftTotals } from '../src/lib/staff/quotationTotals.mjs';

test('calculates draft line totals, tax and discount', () => {
  const result = calculateDraftTotals([{ description: ' Sensor ', quantity: 2, unitPrice: 100 }, { description: 'Part', quantity: 1, unitPrice: 50 }], 18, 10);
  assert.equal(result.lines[0].description, 'Sensor');
  assert.equal(result.subtotal, 250);
  assert.equal(result.taxAmount, 45);
  assert.equal(result.grandTotal, 285);
});
test('rejects invalid lines and excessive discounts', () => {
  assert.throws(() => calculateDraftTotals([], 18, 0));
  assert.throws(() => calculateDraftTotals([{ description: 'Part', quantity: 0, unitPrice: 10 }], 18, 0));
  assert.throws(() => calculateDraftTotals([{ description: 'Part', quantity: 1, unitPrice: 10 }], 0, 11));
});
