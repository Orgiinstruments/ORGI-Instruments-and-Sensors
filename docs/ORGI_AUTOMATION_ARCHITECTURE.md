# ORGI AUTOMATION ARCHITECTURE
- **Event Bus:** `src/lib/automation/eventBus.js` (`publishBusinessEvent`) logs `BusinessEvent`, creates Admin `Notification`, and queues `EmailDelivery` idempotently.
- **Rule & Job Engine:** `src/lib/automation/ruleEngine.js` (`evaluateAutomationRules`, `runScheduledJob`) with recursion guard (`depth > 1`) and `Asia/Kolkata` scheduled jobs.
- **AI Assistant:** `src/lib/automation/aiAssistant.js` (`answerBusinessQuery`) queries real PostgreSQL data and submits `AiProposal` records to `/admin/approvals`.
