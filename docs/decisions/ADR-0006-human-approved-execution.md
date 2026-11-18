# ADR-0006: Human-approved action execution

**Status**: accepted

Every mutating operation (Jira issue creation, customer update) is a two-step
proposal: `propose` → human `approve` → `execute`. Approver identity comes
from Forge context, never from agent input. Each step writes an audit event.

Rationale: agents must not act on the business's behalf without accountability;
also required for the "AI colleague, not autopilot" product positioning.
