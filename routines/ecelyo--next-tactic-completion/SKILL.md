---
name: ecelyo--next-tactic-completion
description: Select and complete eligible Ecelyo App tactics using the shared next-tactic workflow.
---

## Context
- Scope: Ecelyo App
- Target system ID: 991361ED-A983-44C0-A6A2-DDE6E9D06A91
- Exclude every project whose title contains `Release` (case-insensitive, including
  `Releases`). These projects are reserved for human-triggered workflows. Filter them out
  before ranking tactics and recheck the project title before every task claim. Never
  select, claim, or execute their tasks, even when they are the only eligible work.
- Workspace/repository: /Users/mhjaso/Developer/Projects/ecelyo_app
- Dedicated worktrees: /Users/mhjaso/.agents/worktrees/ecelyo_app/

Follow /Users/mhjaso/.agents/commands/to-execute-next-open-tactic.md for the generic workflow and task-executor, ecelyo-methodology, and ecelyo-satellite skills.
