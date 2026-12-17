/**
 * Decimal-safe financial and quantity arithmetic utilities for ORGI Enterprise ERP.
 * Uses integer scaling (paise = 100, qty = 10000) to avoid IEEE-754 floating-point drift.
 */

export function toPaise(value) {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
}

export function fromPaise(paise) {
  return Number((paise / 100).toFixed(2));
}

export function round2(value) {
  return fromPaise(toPaise(value));
}

export function addMoney(...values) {
  return fromPaise(values.reduce((sum, v) => sum + toPaise(v), 0));
}

export function subMoney(a, b) {
  return fromPaise(toPaise(a) - toPaise(b));
}

export function mulQtyPrice(qty, unitPrice) {
  const q = Number(qty ?? 0);
  const p = toPaise(unitPrice);
  return fromPaise(Math.round(q * p));
}

export function calculateLineTotals({ quantity, unitPrice, discountPct = 0, gstRate = 18 }) {
  const gross = mulQtyPrice(quantity, unitPrice);
  const discount = fromPaise(Math.round(toPaise(gross) * (Number(discountPct) / 100)));
  const taxable = subMoney(gross, discount);
  const tax = fromPaise(Math.round(toPaise(taxable) * (Number(gstRate) / 100)));
  const total = addMoney(taxable, tax);
  return { gross, discount, taxable, tax, total };
}

export function splitGst(taxAmount, isInterState = false) {
  const totalPaise = toPaise(taxAmount);
  if (isInterState) {
    return { cgst: 0, sgst: 0, igst: fromPaise(totalPaise) };
  }
  const cgstPaise = Math.floor(totalPaise / 2);
  const sgstPaise = totalPaise - cgstPaise;
  return { cgst: fromPaise(cgstPaise), sgst: fromPaise(sgstPaise), igst: 0 };
}

export function isValidGstin(gstin) {
  if (!gstin) return true; // Optional
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin.trim().toUpperCase());
}

export function isJournalBalanced(lines = []) {
  if (!Array.isArray(lines) || lines.length < 2) return false;
  let totalDebit = 0;
  let totalCredit = 0;
  for (const line of lines) {
    totalDebit += toPaise(line.debit);
    totalCredit += toPaise(line.credit);
  }
  return totalDebit > 0 && totalDebit === totalCredit;
}
