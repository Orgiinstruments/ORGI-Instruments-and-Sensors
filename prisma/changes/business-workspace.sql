-- Additive tables for scheduling checklists, documents, calibration and stock counts.
CREATE TABLE IF NOT EXISTS "WorkspaceDocument" (
  "id" TEXT PRIMARY KEY, "title" TEXT NOT NULL, "url" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT 'GENERAL', "assignedToId" TEXT,
  "customerId" TEXT, "workOrderId" TEXT, "createdById" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "WorkspaceDocument_assignedToId_idx" ON "WorkspaceDocument"("assignedToId");
CREATE INDEX IF NOT EXISTS "WorkspaceDocument_customerId_idx" ON "WorkspaceDocument"("customerId");
CREATE TABLE IF NOT EXISTS "CalibrationRecord" (
  "id" TEXT PRIMARY KEY, "equipmentId" TEXT NOT NULL,
  "performedAt" TIMESTAMP(3) NOT NULL, "dueAt" TIMESTAMP(3) NOT NULL,
  "certificateUrl" TEXT, "notes" TEXT, "recordedById" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "CalibrationRecord_equipmentId_idx" ON "CalibrationRecord"("equipmentId");
CREATE INDEX IF NOT EXISTS "CalibrationRecord_dueAt_idx" ON "CalibrationRecord"("dueAt");
CREATE TABLE IF NOT EXISTS "WorkChecklistItem" (
  "id" TEXT PRIMARY KEY, "workOrderId" TEXT NOT NULL, "title" TEXT NOT NULL,
  "priority" TEXT NOT NULL DEFAULT 'NORMAL', "dueAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3), "completedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "WorkChecklistItem_workOrderId_idx" ON "WorkChecklistItem"("workOrderId");
CREATE TABLE IF NOT EXISTS "StockCount" (
  "id" TEXT PRIMARY KEY, "itemId" TEXT NOT NULL, "warehouseId" TEXT NOT NULL,
  "expectedQty" DECIMAL(14,4) NOT NULL, "countedQty" DECIMAL(14,4) NOT NULL,
  "notes" TEXT, "status" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
  "recordedById" TEXT NOT NULL, "postedById" TEXT, "postedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "StockCount_status_idx" ON "StockCount"("status");
CREATE INDEX IF NOT EXISTS "StockCount_itemId_warehouseId_idx" ON "StockCount"("itemId", "warehouseId");

-- Enable Row-Level Security on new tables (default-deny for public/anon PostgREST)
ALTER TABLE "CalibrationRecord" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StockCount" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WorkChecklistItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WorkspaceDocument" ENABLE ROW LEVEL SECURITY;
