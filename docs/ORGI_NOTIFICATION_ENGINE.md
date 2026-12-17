# ORGI NOTIFICATION ENGINE
- **In-App & Email Outbox:** `/admin/notifications` displays `Notification`, `EmailDelivery` (`QUEUED`, `SENT`, `FAILED`, `RETRYING`), and `BusinessEvent` records.
- **Resilience:** `publishBusinessEvent()` catches errors non-fatally so failed SMTP delivery never rolls back committed financial or inventory transactions.
