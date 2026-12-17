import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMoney,
  subMoney,
  mulQtyPrice,
  calculateLineTotals,
  splitGst,
  isValidGstin,
  isJournalBalanced,
} from '../src/lib/erp/decimal.js';

test('decimal-safe arithmetic avoids float drift', () => {
  assert.equal(addMoney(0.1, 0.2), 0.3);
  assert.equal(subMoney(100.5, 0.25), 100.25);
  assert.equal(mulQtyPrice(3, 19.99), 59.97);
});

test('calculateLineTotals and splitGst', () => {
  const res = calculateLineTotals({ quantity: 2, unitPrice: 1000, discountPct: 10, gstRate: 18 });
  assert.equal(res.gross, 2000);
  assert.equal(res.discount, 200);
  assert.equal(res.taxable, 1800);
  assert.equal(res.tax, 324);
  assert.equal(res.total, 2124);

  const intra = splitGst(324, false);
  assert.deepEqual(intra, { cgst: 162, sgst: 162, igst: 0 });

  const inter = splitGst(324, true);
  assert.deepEqual(inter, { cgst: 0, sgst: 0, igst: 324 });
});

test('isValidGstin validates Indian GSTIN format', () => {
  assert.equal(isValidGstin('33AABCU9603R1ZM'), true);
  assert.equal(isValidGstin('INVALID-GST'), false);
});

test('isJournalBalanced enforces double-entry equality', () => {
  assert.equal(isJournalBalanced([
    { debit: 1000, credit: 0 },
    { debit: 0, credit: 1000 },
  ]), true);
  assert.equal(isJournalBalanced([
    { debit: 1000, credit: 0 },
    { debit: 0, credit: 999.99 },
  ]), false);
});
