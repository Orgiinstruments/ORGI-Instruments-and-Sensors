# Business Workspace

## Deployment

Back up the database before applying the additive SQL in a staging environment. The workspace uses the profile fields introduced earlier and four new business tables.

~~~powershell
rtk proxy npx prisma db execute --file prisma/changes/staff-profile.sql --schema prisma/schema.prisma
rtk proxy npx prisma db execute --file prisma/changes/business-workspace.sql --schema prisma/schema.prisma
rtk proxy npx prisma generate
~~~

Run the production build and verify the workflows against a staging database before deploying.

## Admin

- Business Workspace links appear in the Admin sidebar.
- Work Schedule shows orders, visits, follow-ups and checklist due dates. Assign staff and dates or add checklist steps from the planning panel.
- Customer Timeline combines inquiries, notes, follow-ups, quotations, orders, visits, reports and invoices.
- Document Centre registers document URLs and assigns them to staff, customers or work orders. The existing Document Vault remains available for uploads.
- Calibration Records tracks equipment, calibration dates, next due dates and certificate URLs.
- Stock Reconciliation records physical counts. Posting an adjustment checks the current quantity and creates an ERP stock movement.
- Supplier Performance summarizes purchase history and on-time receipts where expected dates exist.
- Management Reports provides monthly metrics and Excel, PDF and CSV exports.
- Approval History links pending items to the existing approval screens and displays recorded approval requests.

## Staff

- My Schedule includes assigned work, visits, follow-ups and checklist dates.
- Service Checklists shows steps, priorities, due dates and completion.
- Assigned Documents opens registered document links.
- Service reports accept image, PDF and Word attachments up to 700 KB total per submission. Larger files can be linked.
- Calibration Records covers equipment associated with the staff member's visits or reports.
- My Reports exports personal monthly work metrics.

## Staging checks

1. Assign an order and a checklist step, then confirm both appear in the staff workspace.
2. Complete the step and check the updated calendar and checklist.
3. Register a document link and confirm the assigned staff member can open it.
4. Record a calibration and inspect its due date and certificate link.
5. Record a physical count and review the variance before posting. Confirm the resulting stock movement.
6. Export a monthly report to Excel and PDF and compare the totals with the underlying records.
7. Review an approval and confirm its recorded history.
