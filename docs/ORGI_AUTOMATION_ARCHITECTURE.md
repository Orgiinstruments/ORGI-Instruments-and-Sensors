# ORGI Notifications

Business events create in-app notifications and queue transactional email through `src/lib/automation/eventBus.js`. The email outbox worker runs on the existing cron schedule to retry pending deliveries. Business scheduling and AI assistance are not included.
