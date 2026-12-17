# ORGI AUTOMATION RULES
- **Route:** `/admin/automation`
- **Models:** `AutomationRule`, `AutomationExecution`, `ScheduledJob`.
- **Safety:** Consequential actions route through `ApprovalRequest`; recursion guard prevents infinite trigger loops.
