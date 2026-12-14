---
name: cartenario--next-tactic-completion
description: Select and complete eligible Cartenario tactics using the shared next-tactic workflow.
---

## Context
- Scope: Cartenario
- Target system ID: C5189D3A-C3C3-4000-955A-02637CF044B0
- Workspace/repository: /Users/mhjaso/Developer/Projects/Cartenario
- Dedicated worktrees: /Users/mhjaso/.agents/worktrees/cartenario/

Follow /Users/mhjaso/.agents/commands/to-execute-next-open-tactic.md for the generic workflow and task-executor, ecelyo-methodology, and ecelyo-satellite skills.

## Cartenario-specific rules
- If this system has no systemversion, skip version matching and use priority ordering while preserving every other eligibility rule.
- Override the generic exclusion for project ID ECAF491A-328C-4C52-ABE0-92CC5D5EAF87; it is in scope when it otherwise qualifies.
- Specifications of record: specifications/v1/technical-specification.md and specifications/v1/design/interface-contract.md.
