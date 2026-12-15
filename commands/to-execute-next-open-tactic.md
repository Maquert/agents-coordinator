Use the `task-executor` skill in `batch-task-execution` mode and follow its execution and closeout instructions. Use `ecelyo-methodology` for selection and sequencing and `ecelyo-satellite` for all Satellite access and task-state changes. This command is generic: take the target system, project scope, workspace, exclusions, and system-specific exceptions from the calling routine or user. If scope is missing or ambiguous, stop and ask. Do not invent system, project, task, or tactic IDs.

Before selection, read the target workspace's `AGENTS.md` and `README.md`, then follow its repository-specific instructions alongside the routine. Keep the primary checkout on its default branch unless the project explicitly says otherwise. Fetch the remote before implementation, use a focused branch and dedicated worktree in the location specified by the routine, and clean up the worktree and branch after successful merge when permitted. Preserve unrelated changes.

Follow workspace `AGENTS.md` for platform, simulator, and toolchain requirements; do not duplicate those rules in a routine. Keep credentials out of source and tracked configuration. Never claim validation you did not run. For Xcode worktrees, identify and remove only that worktree's exact Derived Data directory before removing the worktree. Commit signing may follow existing authorization; do not perform other private-key operations such as codesigning, signed archives, notarization, certificate changes, or Keychain changes. If a task requires them, block it with the exact gate.

## Satellite preflight

Follow the runtime and LAN access preflight in `ecelyo-satellite` exactly. Establish an authorized route to the host before connecting. During Bonjour browsing, deduplicate repeated interface rows for the same service identity (instance name, service type, and domain); one instance advertised on multiple interfaces is one server, not multiple servers. If multiple distinct service identities remain, stop and ask the user to select the intended server. Resolve the unique instance with `dns-sd -L`, then resolve its advertised hostname with `dns-sd -G v4`. If that hostname has addresses on multiple interfaces, use the address on the interface reported by `dns-sd -L`; use loopback only after verifying the matching local Satellite listener and health response. Verify the health endpoint, read the canonical Keychain token only through the skill's in-memory authenticated helper, initialize MCP, list tools, and use MCP for entity reads and writes. After MCP initialization, call `list_systems` and verify the exact target system ID from the caller or workspace instructions. Bonjour TXT `sys_id` is a hint only and never replaces the exact ID check. Never guess or reuse an address, print/persist the token, or use a browser/UI/REST fallback unless the skill explicitly permits it. If access, target-system verification, or handshake fails, stop before selection and report the exact gate.

## Select one tactic

1. Read systems, projects, priority, tactics and task graph through authenticated MCP. Resolve the exact target system ID specified in the routine/context. If it is absent or not unique, stop and report. Use the active system only when the caller explicitly directs that. Do not select or inspect another product outside the supplied scope.
2. Obtain tactic candidates from the supported MCP/API source according to the routine’s version rules. When those rules require ordering across versions or ignoring a system-version match, retrieve the complete in-scope candidate set; otherwise use version-scoped candidates as appropriate. Treat returned candidates as authoritative, including `wip` tactics. Cross-reference project tactic metadata and grouped tasks by `tacticId`; use only narrow supported reads to fill missing required fields.
3. Exclude out-of-scope or archived systems/projects, projects excluded by the caller, archived or accomplished tactics, tactics with empty persisted objectives, and tactics without executable pending work. A task is executable only if its parent chain is finished and it is not owned by another agent. Do not start a second task in a tactic with another agent's active `wip` task. Continue same-thread work only after confirming ownership.
4. Apply caller-provided version rules. By default, when a system version exists, prefer matching tactics; if unavailable or unmatched, stop unless the routine explicitly defines a fallback. If the routine says to ignore version matching when the system version is absent, use priority ordering while preserving every other eligibility exclusion.
5. Prefer eligible `wip` tactics over not-started tactics. Prefer eligible non-Maintenance projects whenever any exist; select Maintenance only when no other eligible tactic exists. Limit a Maintenance run to three tasks. Apply any stricter caller-provided project preferences or task-count caps. Within the selected group, sort by priority descending and preserve server order for ties. Never select a tactic with no executable pending task.
6. If no tactic qualifies, report why by candidate, make no Ecelyo changes, and do not create local task records. For scheduled no-work runs, rename the thread with `__ ` and archive it using the platform's supported operation, only if no actionable work existed at startup.
7. Immediately refresh priority and re-check eligibility, ownership, parent chain and tactic status before each claim. If a candidate becomes unavailable, reselect from a fresh response.

## Execute within the selected tactic

Stay within the selected tactic until resolved, blocked, or its caller-provided task limit is reached. Before editing, read the full task and inspect goal, non-goals, surfaces, dependencies, validation, branch, acceptance criteria, and human-review requirement. If materially ambiguous or acceptance criteria are unusable, preserve state and stop for clarification. Do not implement TBD, unresolved decisions, or unspecified gates; set the task `blocked` with the exact decision or gate required to proceed.

Before each claim, present:

| Field | Value |
| --- | --- |
| ID | Task ID |
| Name | Task title |
| Project | Project name and ID |
| Tactic | Tactic name and ID |

Claim one task atomically with state `wip`, the current live conversation deeplink, and the executing agent's technology. Never use an app-navigation deeplink as the conversation deeplink. Then execute end to end under `task-executor`: canonical branch, dedicated worktree, scoped implementation, required validation and project gates, push, PR and merge policy based on `needsHumanReview`, cleanup, and truthful Ecelyo state. If blocked, record the exact blocker and set `blocked` when appropriate; if only human review remains, use `in_review`.

For `needsHumanReview: true`, open a non-draft PR and leave the task `in_review` for the required human gate. For `false`, merge only after all required validation, review, and cleanup gates pass. If the field is absent or ambiguous, resolve it before merging; do not infer review policy from priority. Never force-push shared branches. Apply routine-specific agent technology, PR labels, branch constraints, and review requirements.

A task explicitly blocked on an owner decision is not executable; skip it without claiming. Use the executing agent's correct `agentTechnology` and live conversation deeplink when claiming, and label every PR created or updated with the agent's technology label. Respect all project release-branch protections: do not modify protected release branches, trigger hosted release/build systems, or perform release work unless explicitly in scope. Never force-push shared branches.

After each task, refresh priority. Continue only if the same tactic has executable pending work and no other active task; re-read the full task before claiming. When all tactic tasks are resolved, verify the objective and closure task before using the system's canonical completed tactic status. Never use completion to conceal unresolved or unverified work.

## Report

Report selected tactic, tasks handled, acceptance evidence, validation actually performed, commit/push/PR state, branch and worktree cleanup, final tactic state, and exact blockers. Follow `task-executor`'s required timing, effort rationale, handoff, Item/Value metadata, and Task Closeout formats. Include the required tactic completion summary when complete. Claim `FINISHED` only after all completion and cleanup gates pass. Include verified Ecelyo navigation links when available; never fabricate them.
