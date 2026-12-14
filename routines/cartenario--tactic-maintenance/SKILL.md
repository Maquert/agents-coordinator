---
name: cartenario--tactic-maintenance
description: Select and complete up to two eligible tasks from Cartenario's Maintenance project, starting with the lowest tactic version.
---

## Context
- Scope: Cartenario, Maintenance project
- Target system ID: C5189D3A-C3C3-4000-955A-02637CF044B0
- Maintenance project: resolve the unique project named `Maintenance` within the target system for each run
- Workspace/repository: /Users/mhjaso/Developer/Projects/Cartenario (Antigravity supplies the selected Cartenario workspace as `repo_dir`)
- Dedicated worktrees: /Users/mhjaso/.agents/worktrees/cartenario/

Follow `/Users/mhjaso/.agents/commands/to-execute-next-open-tactic.md` for the generic workflow and its required skills. This routine supplies the scope and the selection rules below.

## Maintenance selection
- Work exclusively in the unique `Maintenance` project within the exact Cartenario system above. If the project is absent or not unique, skip and report. Never substitute Ecelyo App's Maintenance project ID `7052D534-0D70-45D1-BFB5-4A6C5B77E08D`, and do not select or inspect another project or system.
- Retrieve the complete in-scope candidate set across versions. Sort tactics by semantic version ascending and choose the lowest-version tactic with executable pending work before considering any higher-version tactic. If all candidates lack version metadata, use priority ordering instead. If version metadata is mixed or invalid and prevents reliable ordering, stop and report the ambiguity.
- Within the selected tactic, choose the highest-priority executable, unowned task whose parent chain is finished. Preserve the command's remaining eligibility, ownership, WIP, and safety exclusions. The ascending-version rule takes precedence over the generic preference for a WIP tactic at a higher version.
- Complete no more than two tasks per scheduled run. Use a separate conversation/thread for each unrelated task; reuse a thread only for related work.
- If no tactic qualifies, follow the command's no-work behavior and report why. Do not claim or modify out-of-scope work.
