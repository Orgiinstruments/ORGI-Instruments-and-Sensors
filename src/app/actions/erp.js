'use server';

import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { revalidatePath } from 'next/cache';
import { addMoney, calculateLineTotals, splitGst, isValidGstin, isJournalBalanced } from '@/lib/erp/decimal';
import { publishBusinessEvent } from '@/lib/automation/eventBus';

async function requireErpSession(requireAdmin = false) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['ADMIN', 'STAFF'].includes(session.user.role)) {
    throw new Error('Unauthorized: ERP access requires an approved ADMIN or STAFF account.');
  }
  if (requireAdmin && session.user.role !== 'ADMIN') {
    throw new Error('Forbidden: This action requires ADMIN privileges.');
  }
  return session.user;
}

// ── 1. SUPPLIERS ─────────────────────────────────────────────────────────────
export async function createSupplier(formData) {
  const user = await requireErpSession(true);
  const name = formData.get('name')?.toString().trim();
  const code = formData.get('code')?.toString().trim().toUpperCase();
  const gstin = formData.get('gstin')?.toString().trim().toUpperCase() || null;

  if (!name || !code) throw new Error('Supplier name and code are required.');
  if (gstin && !isValidGstin(gstin)) throw new Error('Invalid GSTIN format.');

  const supplier = await db.supplier.create({
    data: {
      code,
      name,
      contactPerson: formData.get('contactPerson')?.toString().trim() || null,
      email: formData.get('email')?.toString().trim() || null,
      phone: formData.get('phone')?.toString().trim() || null,
      address: formData.get('address')?.toString().trim() || null,
      state: formData.get('state')?.toString().trim() || null,
      gstin,
      paymentTerms: formData.get('paymentTerms')?.toString().trim() || 'Net 30',
      creditDays: Number(formData.get('creditDays') || 30),
    },
  });

  await db.activityLog.create({
    data: { userId: user.id, action: 'CREATE_SUPPLIER', details: `Created supplier ${code} (${name})` },
  }).catch(() => {});

  revalidatePath('/admin/erp/suppliers');
  return { success: true, supplier };
}

// ── 2. ITEM MASTER & WAREHOUSES ──────────────────────────────────────────────
export async function createErpItem(formData) {
  await requireErpSession(true);
  const code = formData.get('code')?.toString().trim().toUpperCase();
  const name = formData.get('name')?.toString().trim();
  const category = formData.get('category')?.toString().trim() || 'INSTRUMENT';

  if (!code || !name) throw new Error('Item code and name are required.');

  const item = await db.erpItem.create({
    data: {
      code,
      name,
      category,
      uom: formData.get('uom')?.toString().trim() || 'NOS',
      hsnSac: formData.get('hsnSac')?.toString().trim() || null,
      gstRate: Number(formData.get('gstRate') || 18),
      minStock: Number(formData.get('minStock') || 0),
      reorderLevel: Number(formData.get('reorderLevel') || 0),
      purchasePrice: Number(formData.get('purchasePrice') || 0),
    },
  });

  revalidatePath('/admin/erp/inventory');
  return { success: true, item };
}

export async function createWarehouse(formData) {
  await requireErpSession(true);
  const code = formData.get('code')?.toString().trim().toUpperCase();
  const name = formData.get('name')?.toString().trim();
  if (!code || !name) throw new Error('Warehouse code and name are required.');

  const warehouse = await db.warehouse.create({
    data: {
      code,
      name,
      address: formData.get('address')?.toString().trim() || null,
    },
  });

  revalidatePath('/admin/erp/warehouses');
  return { success: true, warehouse };
}

// ── 3. PURCHASE REQUISITIONS ─────────────────────────────────────────────────
export async function createRequisition(formData) {
  const user = await requireErpSession(false);
  const rawItems = formData.get('items');
  const lines = rawItems ? JSON.parse(String(rawItems)) : [{
    itemId: formData.get('itemId')?.toString(),
    quantity: Number(formData.get('quantity') || 0),
    estimatedPrice: Number(formData.get('estimatedPrice') || 0),
  }];
  if (!Array.isArray(lines) || !lines.length || lines.length > 100) throw new Error('Add between 1 and 100 items.');
  const items = [];
  for (const line of lines) {
    const quantity = Number(line.quantity);
    const estimatedPrice = Number(line.estimatedPrice);
    if (!line.itemId || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(estimatedPrice) || estimatedPrice < 0) throw new Error('Enter valid item quantities and prices.');
    const item = await db.erpItem.findUnique({ where: { id: String(line.itemId) } });
    if (!item) throw new Error('Selected item not found.');
    items.push({ itemId: item.id, quantity, uom: item.uom, estimatedPrice });
  }

  const prNumber = `PR-${Date.now().toString().slice(-6)}`;
  const totalEstimated = Math.round(items.reduce((sum, item) => sum + calculateLineTotals({ quantity: item.quantity, unitPrice: item.estimatedPrice, gstRate: 0 }).gross, 0) * 100) / 100;

  const pr = await db.purchaseRequisition.create({
    data: {
      prNumber,
      requestedById: user.id,
      department: formData.get('department')?.toString().trim() || 'Operations',
      priority: formData.get('priority')?.toString() || 'NORMAL',
      justification: formData.get('justification')?.toString().trim() || null,
      status: 'PENDING_APPROVAL',
      totalEstimated,
      items: {
        create: items,
      },
    },
  });

  await publishBusinessEvent({
    eventName: 'REQUISITION_SUBMITTED',
    module: 'PROCUREMENT',
    actorId: user.id,
    entityType: 'PurchaseRequisition',
    entityId: pr.id,
    summary: `Requisition ${prNumber} submitted for Admin approval (Est. ₹${totalEstimated}).`,
  });

  revalidatePath('/admin/erp/requisitions');
  return { success: true, pr };
}

export async function decideRequisition(formData) {
  const user = await requireErpSession(true);
  const id = formData.get('id')?.toString();
  const decision = formData.get('decision')?.toString(); // APPROVED | REJECTED
  if (!id || !['APPROVED', 'REJECTED'].includes(decision)) throw new Error('Invalid decision.');

  const pr = await db.purchaseRequisition.findUnique({ where: { id } });
  if (!pr) throw new Error('Requisition not found.');
  if (pr.requestedById === user.id) throw new Error('Self-approval is not permitted.');

  const updated = await db.purchaseRequisition.updateMany({
    where: { id, status: 'PENDING_APPROVAL' },
    data: { status: decision, rejectionReason: decision === 'REJECTED' ? String(formData.get('reason') || '').trim().slice(0, 2000) || null : null },
  });
  if (updated.count !== 1) throw new Error('Requisition is no longer awaiting approval.');

  await publishBusinessEvent({
    eventName: `REQUISITION_${decision}`,
    module: 'PROCUREMENT',
    actorId: user.id,
    entityType: 'PurchaseRequisition',
    entityId: id,
    summary: `Requisition ${pr.prNumber} was ${decision} by Admin.`,
  });

  revalidatePath('/admin/erp/requisitions');
  return { success: true };
}

// ── 4. PURCHASE ORDERS ───────────────────────────────────────────────────────
export async function createPurchaseOrder(formData) {
  const user = await requireErpSession(false);
  const supplierId = formData.get('supplierId')?.toString();
  const itemId = formData.get('itemId')?.toString();
  const quantity = Number(formData.get('quantity') || 0);
  const unitPrice = Number(formData.get('unitPrice') || 0);
  const gstRate = Number(formData.get('gstRate') || 18);

  if (!supplierId || !itemId || quantity <= 0) throw new Error('Supplier, item, and positive quantity are required.');

  const totals = calculateLineTotals({ quantity, unitPrice, gstRate });
  const poNumber = `PO-${Date.now().toString().slice(-6)}`;

  const po = await db.purchaseOrder.create({
    data: {
      poNumber,
      supplierId,
      status: 'PENDING_APPROVAL',
      subtotal: totals.taxable,
      taxTotal: totals.tax,
      grandTotal: totals.total,
      createdById: user.id,
      items: {
        create: [{
          itemId,
          quantity,
          unitPrice,
          gstRate,
          taxAmount: totals.tax,
          lineTotal: totals.total,
        }],
      },
    },
  });

  await publishBusinessEvent({
    eventName: 'PURCHASE_ORDER_SUBMITTED',
    module: 'PROCUREMENT',
    actorId: user.id,
    entityType: 'PurchaseOrder',
    entityId: po.id,
    summary: `Purchase Order ${poNumber} submitted for Admin approval (Total ₹${totals.total}).`,
  });

  revalidatePath('/admin/erp/purchase-orders');
  return { success: true, po };
}

export async function decidePurchaseOrder(formData) {
  const user = await requireErpSession(true);
  const id = formData.get('id')?.toString();
  const decision = formData.get('decision')?.toString(); // APPROVED | REJECTED
  if (!id || !['APPROVED', 'REJECTED'].includes(decision)) throw new Error('Invalid decision.');

  const po = await db.purchaseOrder.findUnique({ where: { id } });
  if (!po) throw new Error('Purchase order not found.');
  if (po.createdById === user.id) throw new Error('Self-approval is not permitted.');

  const updated = await db.purchaseOrder.updateMany({
    where: { id, status: 'PENDING_APPROVAL' },
    data: {
      status: decision,
      approvedById: decision === 'APPROVED' ? user.id : null,
      approvedAt: decision === 'APPROVED' ? new Date() : null,
    },
  });
  if (updated.count !== 1) throw new Error('Purchase order is no longer awaiting approval.');

  await publishBusinessEvent({
    eventName: `PURCHASE_ORDER_${decision}`,
    module: 'PROCUREMENT',
    actorId: user.id,
    entityType: 'PurchaseOrder',
    entityId: id,
    summary: `Purchase Order ${po.poNumber} was ${decision} by Admin.`,
  });

  revalidatePath('/admin/erp/purchase-orders');
  return { success: true };
}

// ── 5. GOODS RECEIPT NOTES (GRN) + ATOMIC STOCK UPDATE ───────────────────────
export async function createGoodsReceipt(formData) {
  const user = await requireErpSession(false);
  const purchaseOrderId = formData.get('purchaseOrderId')?.toString();
  const warehouseId = formData.get('warehouseId')?.toString();
  const acceptedQty = Number(formData.get('acceptedQty') || 0);

  if (!purchaseOrderId || !warehouseId || acceptedQty <= 0) {
    throw new Error('Purchase order, warehouse, and positive accepted quantity are required.');
  }

  const po = await db.purchaseOrder.findUnique({
    where: { id: purchaseOrderId },
    include: { items: true },
  });
  if (!po || !['APPROVED', 'SENT', 'PARTIALLY_RECEIVED'].includes(po.status)) {
    throw new Error('Purchase order must be APPROVED before receiving goods.');
  }
  const poItem = po.items[0];
  if (!poItem) throw new Error('Purchase order has no items.');

  const grnNumber = `GRN-${Date.now().toString().slice(-6)}`;

  await db.$transaction(async (tx) => {
    await tx.goodsReceipt.create({
      data: {
        grnNumber,
        purchaseOrderId: po.id,
        supplierId: po.supplierId,
        warehouseId,
        inspectionStatus: 'PASSED',
        receivedById: user.id,
        items: {
          create: [{
            itemId: poItem.itemId,
            orderedQty: poItem.quantity,
            receivedQty: acceptedQty,
            acceptedQty,
            rejectedQty: 0,
          }],
        },
      },
    });

    await tx.warehouseStock.upsert({
      where: { warehouseId_itemId: { warehouseId, itemId: poItem.itemId } },
      update: { quantity: { increment: acceptedQty } },
      create: { warehouseId, itemId: poItem.itemId, quantity: acceptedQty, avgCost: poItem.unitPrice },
    });

    await tx.erpStockMovement.create({
      data: {
        warehouseId,
        itemId: poItem.itemId,
        type: 'GRN_RECEIPT',
        quantity: acceptedQty,
        unitCost: poItem.unitPrice,
        referenceType: 'GRN',
        referenceId: grnNumber,
        createdById: user.id,
      },
    });

    const newReceived = Number(poItem.receivedQty) + acceptedQty;
    await tx.purchaseOrderItem.update({
      where: { id: poItem.id },
      data: { receivedQty: newReceived },
    });

    await tx.purchaseOrder.update({
      where: { id: po.id },
      data: { status: newReceived >= Number(poItem.quantity) ? 'FULLY_RECEIVED' : 'PARTIALLY_RECEIVED' },
    });
  });

  await publishBusinessEvent({
    eventName: 'GRN_RECORDED',
    module: 'INVENTORY',
    actorId: user.id,
    entityType: 'GoodsReceipt',
    entityId: grnNumber,
    summary: `GRN ${grnNumber} recorded (${acceptedQty} accepted into warehouse stock).`,
  });

  revalidatePath('/admin/erp/grn');
  revalidatePath('/admin/erp/inventory');
  return { success: true };
}

// ── 6. PURCHASE INVOICES & GST ───────────────────────────────────────────────
export async function createPurchaseInvoice(formData) {
  const user = await requireErpSession(false);
  const supplierId = formData.get('supplierId')?.toString();
  const supplierInvoiceNo = formData.get('supplierInvoiceNo')?.toString().trim();
  const taxableValue = Number(formData.get('taxableValue') || 0);
  const gstRate = Number(formData.get('gstRate') || 18);
  const isInterState = formData.get('isInterState') === 'true';

  if (!supplierId || !supplierInvoiceNo || taxableValue <= 0) {
    throw new Error('Supplier, invoice number, and positive taxable value are required.');
  }

  const taxAmount = calculateLineTotals({ quantity: 1, unitPrice: taxableValue, gstRate }).tax;
  const gst = splitGst(taxAmount, isInterState);
  const grandTotal = addMoney(taxableValue, taxAmount);
  const internalNumber = `PINV-${Date.now().toString().slice(-6)}`;

  const invoice = await db.purchaseInvoice.create({
    data: {
      internalNumber,
      supplierInvoiceNo,
      supplierId,
      invoiceDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 86400000),
      subtotal: taxableValue,
      taxableValue,
      cgstAmount: gst.cgst,
      sgstAmount: gst.sgst,
      igstAmount: gst.igst,
      grandTotal,
      outstandingAmount: 0,
      status: 'PENDING_APPROVAL',
      createdById: user.id,
    },
  });

  await publishBusinessEvent({
    eventName: 'PURCHASE_INVOICE_RECORDED',
    module: 'FINANCE',
    actorId: user.id,
    entityType: 'PurchaseInvoice',
    entityId: invoice.id,
    summary: `Supplier Invoice ${internalNumber} (${supplierInvoiceNo}) submitted for approval. Total: ₹${grandTotal}.`,
  });

  revalidatePath('/admin/erp/invoices');
  revalidatePath('/admin/approvals');
  return { success: true, invoice };
}

export async function decidePurchaseInvoice(formData) {
  const user = await requireErpSession(true);
  const id = formData.get('id')?.toString();
  const decision = formData.get('decision')?.toString();
  if (!id || !['VERIFIED', 'REJECTED'].includes(decision)) throw new Error('Invalid decision.');

  const invoice = await db.purchaseInvoice.findUnique({ where: { id } });
  if (!invoice || invoice.status !== 'PENDING_APPROVAL') throw new Error('Invoice is not awaiting approval.');
  if (invoice.createdById === user.id) throw new Error('Self-approval is not permitted.');

  const updated = await db.purchaseInvoice.updateMany({
    where: { id, status: 'PENDING_APPROVAL' },
    data: { status: decision, outstandingAmount: decision === 'VERIFIED' ? invoice.grandTotal : 0 },
  });
  if (updated.count !== 1) throw new Error('Invoice has already been decided.');

  await publishBusinessEvent({
    eventName: `PURCHASE_INVOICE_${decision}`,
    module: 'FINANCE',
    actorId: user.id,
    entityType: 'PurchaseInvoice',
    entityId: id,
    summary: `Supplier invoice ${invoice.internalNumber} was ${decision}.`,
  });
  revalidatePath('/admin/erp/invoices');
  revalidatePath('/admin/approvals');
  return { success: true };
}

export async function decideCustomerInvoice(formData) {
  const user = await requireErpSession(true);
  const id = formData.get('id')?.toString();
  const decision = formData.get('decision')?.toString();
  if (!id || !['ISSUED', 'CANCELLED'].includes(decision)) throw new Error('Invalid decision.');
  const invoice = await db.invoice.findUnique({ where: { id } });
  if (!invoice || invoice.status !== 'PENDING_APPROVAL') throw new Error('Invoice is not awaiting approval.');
  const now = new Date();
  const term = invoice.dueDate && invoice.issueDate ? invoice.dueDate.getTime() - invoice.issueDate.getTime() : null;
  const updated = await db.invoice.updateMany({
    where: { id, status: 'PENDING_APPROVAL' },
    data: decision === 'ISSUED' ? {
      status: decision, issueDate: now, ...(term !== null ? { dueDate: new Date(now.getTime() + term) } : {}),
    } : { status: decision },
  });
  if (updated.count !== 1) throw new Error('Invoice has already been decided.');
  await publishBusinessEvent({
    eventName: `CUSTOMER_INVOICE_${decision}`, module: 'FINANCE', actorId: user.id,
    entityType: 'INVOICE', entityId: id, summary: `Customer invoice ${invoice.invoiceNumber} was ${decision}.`,
  });
  revalidatePath('/admin/billing');
  revalidatePath(`/admin/billing/${id}`);
  revalidatePath('/admin/approvals');
  revalidatePath('/portal');
  revalidatePath('/portal/billing');
  revalidatePath('/portal/invoices');
  return { success: true };
}

// ── 7. PAYMENT REQUESTS & SUPPLIER PAYMENTS (INDEPENDENT APPROVAL) ───────────
export async function createPaymentRequest(formData) {
  const user = await requireErpSession(false);
  const supplierId = formData.get('supplierId')?.toString();
  const amount = Number(formData.get('amount') || 0);
  const paymentMethod = formData.get('paymentMethod')?.toString() || 'NEFT';

  if (!supplierId || amount <= 0) throw new Error('Supplier and positive amount are required.');

  const requestNumber = `PAYREQ-${Date.now().toString().slice(-6)}`;
  const req = await db.paymentRequest.create({
    data: {
      requestNumber,
      supplierId,
      amount,
      paymentMethod,
      notes: formData.get('notes')?.toString().trim() || null,
      status: 'PENDING_APPROVAL',
      requestedById: user.id,
    },
  });

  await publishBusinessEvent({
    eventName: 'PAYMENT_REQUEST_SUBMITTED',
    module: 'FINANCE',
    actorId: user.id,
    entityType: 'PaymentRequest',
    entityId: req.id,
    summary: `Payment Request ${requestNumber} submitted for Admin approval (₹${amount}).`,
  });

  revalidatePath('/admin/erp/payments');
  return { success: true, req };
}

export async function decidePaymentRequest(formData) {
  const user = await requireErpSession(true);
  const id = formData.get('id')?.toString();
  const decision = formData.get('decision')?.toString(); // APPROVED | REJECTED
  if (!id || !['APPROVED', 'REJECTED'].includes(decision)) throw new Error('Invalid decision.');

  const req = await db.paymentRequest.findUnique({ where: { id } });
  if (!req) throw new Error('Payment request not found.');
  if (req.requestedById === user.id) throw new Error('Self-approval is not permitted.');

  const updated = await db.paymentRequest.updateMany({
    where: { id, status: 'PENDING_APPROVAL' },
    data: {
      status: decision,
      approvedById: decision === 'APPROVED' ? user.id : null,
      approvedAt: decision === 'APPROVED' ? new Date() : null,
    },
  });
  if (updated.count !== 1) throw new Error('Payment request is no longer awaiting approval.');

  await publishBusinessEvent({
    eventName: `PAYMENT_REQUEST_${decision}`,
    module: 'FINANCE',
    actorId: user.id,
    entityType: 'PaymentRequest',
    entityId: id,
    summary: `Payment Request ${req.requestNumber} was ${decision} by Admin.`,
  });

  revalidatePath('/admin/erp/payments');
  return { success: true };
}

export async function recordSupplierPayment(formData) {
  const user = await requireErpSession(true);
  const paymentRequestId = formData.get('paymentRequestId')?.toString();
  const referenceNumber = formData.get('referenceNumber')?.toString().trim() || null;

  if (!paymentRequestId) throw new Error('Payment request ID is required.');

  const req = await db.paymentRequest.findUnique({ where: { id: paymentRequestId } });
  if (!req || req.status !== 'APPROVED') {
    throw new Error('Payment request must be APPROVED before recording payment.');
  }

  const paymentNumber = `PAY-${Date.now().toString().slice(-6)}`;
  await db.$transaction(async (tx) => {
    const claimed = await tx.paymentRequest.updateMany({
      where: { id: req.id, status: 'APPROVED' },
      data: { status: 'PAID' },
    });
    if (claimed.count !== 1) throw new Error('Payment request has already been recorded.');
    await tx.supplierPayment.create({
      data: {
        paymentNumber,
        paymentRequestId: req.id,
        supplierId: req.supplierId,
        amount: req.amount,
        method: req.paymentMethod,
        referenceNumber,
        status: 'COMPLETED',
        recordedById: user.id,
      },
    });
  });

  await publishBusinessEvent({
    eventName: 'SUPPLIER_PAYMENT_RECORDED',
    module: 'FINANCE',
    actorId: user.id,
    entityType: 'SupplierPayment',
    entityId: paymentNumber,
    summary: `Supplier Payment ${paymentNumber} recorded (₹${req.amount}, Ref: ${referenceNumber || 'N/A'}).`,
  });

  revalidatePath('/admin/erp/payments');
  return { success: true };
}

// ── 9. RFQ & SUPPLIER QUOTATION COMPARISON (ADMIN SELECTION ONLY) ────────────
export async function createRfqAction(formData) {
  const user = await requireErpSession(false);
  const title = formData.get('title')?.toString().trim();
  const requisitionId = formData.get('requisitionId')?.toString() || null;
  if (!title) throw new Error('RFQ title is required.');

  const rfqNumber = `RFQ-${Date.now().toString().slice(-6)}`;
  const rfq = await db.rfq.create({
    data: {
      rfqNumber,
      title,
      requisitionId,
      notes: formData.get('notes')?.toString().trim() || null,
      status: 'OPEN',
      createdById: user.id,
    },
  });

  await publishBusinessEvent({
    eventName: 'RFQ_CREATED',
    module: 'PROCUREMENT',
    actorId: user.id,
    entityType: 'Rfq',
    entityId: rfq.id,
    summary: `RFQ ${rfqNumber} (${title}) created and ready for supplier quotes.`,
  });

  revalidatePath('/admin/erp/rfq');
  return { success: true, rfq };
}

export async function recordSupplierQuotationAction(formData) {
  const user = await requireErpSession(false);
  const rfqId = formData.get('rfqId')?.toString();
  const supplierId = formData.get('supplierId')?.toString();
  const quotationNumber = formData.get('quotationNumber')?.toString().trim();
  const subtotal = Number(formData.get('subtotal') || 0);
  const taxAmount = Number(formData.get('taxAmount') || 0);
  const freightCharges = Number(formData.get('freightCharges') || 0);
  const deliveryDays = Number(formData.get('deliveryDays') || 7);

  if (!rfqId || !supplierId || !quotationNumber || subtotal <= 0) {
    throw new Error('RFQ, supplier, quotation number, and positive subtotal are required.');
  }

  const grandTotal = addMoney(subtotal, taxAmount, freightCharges);
  const quote = await db.supplierQuotation.create({
    data: {
      rfqId,
      supplierId,
      quotationNumber,
      deliveryDays,
      paymentTerms: formData.get('paymentTerms')?.toString().trim() || 'Net 30',
      warranty: formData.get('warranty')?.toString().trim() || null,
      freightCharges,
      subtotal,
      taxAmount,
      grandTotal,
      isSelected: false,
    },
  });

  await publishBusinessEvent({
    eventName: 'SUPPLIER_QUOTATION_RECORDED',
    module: 'PROCUREMENT',
    actorId: user.id,
    entityType: 'SupplierQuotation',
    entityId: quote.id,
    summary: `Supplier Quotation ${quotationNumber} recorded (Landed Total: ₹${grandTotal}, Delivery: ${deliveryDays}d).`,
  });

  revalidatePath('/admin/erp/rfq');
  return { success: true, quote };
}

export async function selectWinningQuotationAction(formData) {
  const admin = await requireErpSession(true);
  const quoteId = formData.get('quoteId')?.toString();
  const rfqId = formData.get('rfqId')?.toString();
  const selectionNotes = formData.get('selectionNotes')?.toString().trim() || 'Approved by Admin after comparison';
  if (!quoteId || !rfqId) throw new Error('Quotation and RFQ IDs are required.');

  await db.$transaction(async (tx) => {
    await tx.supplierQuotation.updateMany({ where: { rfqId }, data: { isSelected: false } });
    await tx.supplierQuotation.update({
      where: { id: quoteId },
      data: { isSelected: true, selectionNotes },
    });
    await tx.rfq.update({ where: { id: rfqId }, data: { status: 'AWARDED' } });
  });

  await publishBusinessEvent({
    eventName: 'SUPPLIER_QUOTATION_AWARDED',
    module: 'PROCUREMENT',
    actorId: admin.id,
    entityType: 'Rfq',
    entityId: rfqId,
    summary: `Admin approved & awarded Supplier Quotation ${quoteId} for RFQ ${rfqId}.`,
  });

  revalidatePath('/admin/erp/rfq');
  return { success: true };
}

// ── 8. DOUBLE-ENTRY JOURNAL ENTRIES ──────────────────────────────────────────
export async function createJournalEntry({ narration, lines }) {
  const user = await requireErpSession(true);
  if (!narration || !isJournalBalanced(lines)) {
    throw new Error('Journal entry must balance (Total Debit = Total Credit > 0).');
  }

  const entryNumber = `JE-${Date.now().toString().slice(-6)}`;
  const entry = await db.journalEntry.create({
    data: {
      entryNumber,
      narration,
      sourceType: 'MANUAL',
      status: 'POSTED',
      createdById: user.id,
      postedById: user.id,
      lines: {
        create: lines.map((l) => ({
          accountId: l.accountId,
          debit: Number(l.debit || 0),
          credit: Number(l.credit || 0),
          description: l.description || null,
        })),
      },
    },
  });

  revalidatePath('/admin/erp/accounting');
  return { success: true, entry };
}
