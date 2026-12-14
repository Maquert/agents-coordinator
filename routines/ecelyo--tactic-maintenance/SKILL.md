---
name: ecelyo--tactic-maintenance
description: Select and complete up to two eligible tasks from Ecelyo's Maintenance project, starting with the lowest tactic version.
---

## Context
- Scope: Ecelyo App, Maintenance project
- Target system ID: 991361ED-A983-44C0-A6A2-DDE6E9D06A91
- Maintenance project ID: 7052D534-0D70-45D1-BFB5-4A6C5B77E08D
- Workspace/repository: /Users/mhjaso/Developer/Projects/ecelyo_app
- Dedicated worktrees: /Users/mhjaso/.agents/worktrees/ecelyo_app/

Follow `/Users/mhjaso/.agents/commands/to-execute-next-open-tactic.md` for the generic workflow and its required skills. This routine supplies the scope and the selection rules below.

## Maintenance selection
- Work exclusively in the Maintenance project with the exact project ID above. Do not select or inspect tactics from another project.
- Retrieve the complete in-scope candidate set across versions; do not constrain it to the system version. Consider all otherwise eligible tactics, sort tactic versions in ascending semantic-version order, and choose the lowest-version tactic with executable pending work before considering any higher-version tactic.
- Within the selected tactic, choose the highest-priority executable, unowned task whose parent chain is finished. Preserve the command's remaining eligibility, ownership, WIP, and safety exclusions. The ascending-version rule takes precedence over the generic preference for a WIP tactic at a higher version.
- Complete no more than two tasks per scheduled run. Use a separate conversation/thread for each unrelated task; reuse a thread only for related work.
- If no tactic qualifies, follow the command's no-work behavior and report why. Do not claim or modify out-of-scope work.
