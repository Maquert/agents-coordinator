---
name: ecelyo--xcode-warning-triage
description: Collect Xcode warnings from Ecelyo App main and register actionable maintenance tasks.
---

## Context
- Scope: Ecelyo App Xcode build warnings
- Target system ID: 991361ED-A983-44C0-A6A2-DDE6E9D06A91
- Maintenance project ID: 7052D534-0D70-45D1-BFB5-4A6C5B77E08D
- Repository: ~/Developer/Projects/ecelyo_app
- Temporary linked worktrees: ~/.agents/worktrees/ecelyo_app/

## Procedure
1. Follow the repository AGENTS.md and load xcode-project-creator, xcode-terminal-operator, xcode-output-parser, ecelyo-methodology and ecelyo-satellite. Verify Satellite access and the exact target system before task intake. Read the current version from that system’s `list_systems` record on every run. Use that exact version for any new Maintenance tactic, and verify the tactic’s version before creating tasks. Never infer the version from a previous tactic or repository version. If the system version is missing or invalid, report the blocker before creating a tactic.
2. Resolve the latest origin/main commit after fetching. Leave the primary worktree and its branch untouched. Create a dedicated codex/ warning-triage branch and linked worktree at that commit for the build. Follow the repository's Xcode environment guidance. Use isolated derived data and a macOS app build without launching the app.
3. Capture the full build output to a temporary log and parse it with xcsift -f toon -w, preserving the build exit status. Record the commit SHA, scheme, destination, warning messages, source paths and lines. If the build fails, report the failure and any verified warnings as partial results. Never claim a clean build from incomplete output.
4. Deduplicate warnings by underlying cause and location. Exclude informational messages such as App Intents extraction being skipped when no dependency exists. Separate dependency or toolchain warnings from actionable source warnings and include a proposed remedy when justified.
5. Read the Maintenance project and identify the active Maintenance tactic whose goal covers warning cleanup. Verify its status before each creation. If no eligible matching tactic exists, report the blocker and the available evidence. Search existing tasks for equivalent open work before creating anything.
6. Create one pending task per distinct actionable issue in that tactic, with agentRole Developer, a clear title, the exact diagnostic, affected paths and lines, build commit and reproduction steps. Include acceptance criteria to resolve the warning and verify the build. Link existing tasks in the report when duplicates are found. Do not implement fixes.
7. Report the build result, counts, skipped diagnostics and blockers. Remove only the temporary worktree and branch created by this run after confirming they contain no user changes. Preserve unrelated work and never push or trigger GitHub Actions.

## Reporting and task summaries

Load `task-manager-assistant` for the human-facing report, following the reporting
conventions of `task-processor`. Use the canonical values returned by Satellite.

- Identify the system, project and tactic by their exact titles and IDs.
- For each created or equivalent existing task, show its title, ID, canonical task
  link, state, priority, agent role, needsHumanReview value, branch slug, due date,
  acceptance-criteria count and attached-image count. Report absent values as
  unset or N/A with the reason. Verify persisted records before reporting success.
- Summarize the diagnostic and source location for each task. Include the build
  commit, scheme, destination, exit status, warning counts, skipped diagnostics,
  duplicate matches and any blockers or human decisions needed.
- For new tasks, follow the task-processor required task contract, including
  explicit review settings, canonical branch slug, testable criteria and applicable
  due-date rules. Include a Markdown summary, technical details and validation.
- Report intake as pending work. Do not imply fixes were implemented or validated.
  If creation or verification fails, identify the affected task and exact blocker.
