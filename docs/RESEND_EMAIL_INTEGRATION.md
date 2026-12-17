# RESEND EMAIL INTEGRATION — ORGI INSTRUMENTS & SENSORS

## 1. Architecture
- **Provider Abstraction:** `src/lib/automation/emailProvider.js` (`RESEND_API_KEY` primary via `resend` SDK, optional Nodemailer SMTP fallback).
- **Durable Outbox:** `EmailDelivery` model in `prisma/schema.prisma` (`QUEUED`, `PROCESSING`, `SENT`, `RETRYING`, `FAILED`, plus `deliveryStatus`: `ACCEPTED`, `DELIVERED`, `BOUNCED`, `COMPLAINED`).
- **Worker:** `src/lib/automation/emailWorker.js` atomically claims jobs (`PROCESSING`), stores `providerMessageId`, and retries transient failures up to 5 attempts.
- **Webhooks:** `POST /api/webhooks/resend` verifies Svix HMAC-SHA256 signatures (`RESEND_WEBHOOK_SECRET`) and deduplicates via `lastWebhookEventId`.

## 2. Environment Variables
```env
RESEND_API_KEY=
EMAIL_FROM=
RESEND_WEBHOOK_SECRET=
EMAIL_PROVIDER=resend
```

## 3. Future Domain & DNS Verification
When the production ORGI `.com` domain is ready:
1. Add the domain in Resend Dashboard and configure **SPF**, **DKIM**, and **DMARC** DNS records.
2. Set `EMAIL_FROM="ORGI Instruments & Sensors <noreply@yourdomain.com>"`.
3. Configure an external cron scheduler to call `POST /api/cron/run` with `Authorization: Bearer <CRON_SECRET>`.
4. Point Resend Webhooks (`email.delivered`, `email.bounced`, `email.complained`) to `https://yourdomain.com/api/webhooks/resend`.

## 4. Rollback
Set `EMAIL_PROVIDER=smtp` (or remove `RESEND_API_KEY`) and configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` to fall back to Nodemailer.
