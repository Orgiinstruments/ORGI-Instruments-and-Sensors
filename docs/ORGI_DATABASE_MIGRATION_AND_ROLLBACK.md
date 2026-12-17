# ORGI DATABASE MIGRATION AND ROLLBACK
- All new Governance/Automation/AI models (`BusinessEvent`, `EmailDelivery`, `AutomationRule`, `AutomationExecution`, `ScheduledJob`, `AiProposal`) are additive.
- **Rollback:** Back up Supabase before `npx prisma db push`; restore from Supabase snapshot if needed. No destructive alterations were made to existing tables.
