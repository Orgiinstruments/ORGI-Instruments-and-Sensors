# ORGI AI ASSISTANT
- **Route:** `/admin/ai-assistant`
- **Data Integrity:** Queries live PostgreSQL tables (`ErpItem`, `WarehouseStock`, `PurchaseRequisition`, `PurchaseOrder`, `PaymentRequest`, `PurchaseInvoice`, `WorkOrder`, `AMC`, `User`) and reports exact `Asia/Kolkata` snapshot timestamps.
- **Governance:** AI never executes protected writes directly; it submits `AiProposal` records to `/admin/approvals`.
