export function calculateDraftTotals(items, taxInput, discountInput) {
  if (!Array.isArray(items) || !items.length || items.length > 100) throw new Error('Add valid quotation items.');
  const lines = items.map(item => {
    const quantity = Number(item.quantity), unitPrice = Number(item.unitPrice);
    if (!String(item.description || '').trim() || !Number.isInteger(quantity) || quantity < 1 || !Number.isFinite(unitPrice) || unitPrice <= 0) throw new Error('Enter valid quotation items.');
    return { description: String(item.description).trim(), quantity, unitPrice, totalPrice: Math.round(quantity * unitPrice * 100) / 100 };
  });
  const taxRate = Number(taxInput), discount = Number(discountInput);
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100 || !Number.isFinite(discount) || discount < 0) throw new Error('Enter valid tax and discount values.');
  const subtotal = Math.round(lines.reduce((sum, line) => sum + line.totalPrice, 0) * 100) / 100;
  const taxAmount = Math.round(subtotal * taxRate) / 100;
  const grandTotal = Math.round((subtotal + taxAmount - discount) * 100) / 100;
  if (grandTotal < 0) throw new Error('Discount exceeds the total.');
  return { lines, subtotal, taxRate, taxAmount, discount, grandTotal };
}
