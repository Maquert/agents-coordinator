# Summary

## Global Resource Routing
- The source of truth is under `~/.agents`.
- Commands, skills, worktrees, and any other agent resources must be checked under `~/.agents` first unless stated otherwise.

## Sensitive Data and Local Paths
- Keep shared instructions, commands, and skills generic. Do not add personal names, email addresses, CV details, secrets, private task or project IDs, machine hostnames, local IP addresses, or user-specific absolute paths.
- Put project-specific workspace paths and private working locations, including iCloud Drive paths and personal document filenames, only in that project's own `AGENTS.md` or its private local configuration. Do not copy them into `~/.agents` resources.
- Prefer project names, repository-relative paths, `~`, or environment variables when they preserve the needed meaning. Use placeholders in shared examples; never put real credentials in tracked files.
- Before publishing shared resources, check the changed files for personal data, local infrastructure details, and credentials.

## Shared Command Naming
- Name reusable command files in `~/.agents/commands/` as lowercase kebab-case Markdown files beginning with `to-`, using the pattern `to-<action>[-<target>].md`.
  Examples: `to-analyse-and-wait.md` and `to-clean-up-work.md`.
- When renaming a command, update references to its old filename.

## Project Scope
- This shared agent workflow is scoped to the Ecelyo App project. Work on Ecelyo App only; do not select or execute work for Turnia/Turnera or another product repository based on an open workspace, remembered context, task queue, or automation. Resolve its workspace from the project's own instructions or an explicitly designated project context.
- For Ecelyo-scoped automations, verify that the active Ecelyo system is Ecelyo App before selecting a tactic or task. If Satellite reports a different product system (including Turnera), skip the run and report that no eligible Ecelyo App work was found. Do not claim its tasks, create its worktrees, or inspect or modify its repository.
- If a direct user request appears to require work outside Ecelyo App, stop before entering that repository or changing files and ask the user to explicitly confirm the scope override. A confirmed one-off override applies only to that request; the default scope remains Ecelyo App.

## Local Xcode and Simulator Defaults
- Use Xcode 27.2 for all local projects.
- The approved simulator devices are iPhone 17 and iPad Pro 13-inch (M5).
- Ask the user before adding or using any additional simulator device.

## Default Task System
- The default task system for all agents is the Ecelyo system; task, project, and tactic records live there.
- The live Ecelyo HTTP service is called **Ecelyo Satellite** at the functional level. Keep
  `local server` only for technical identifiers such as API environment variables.
- A prompt whose first non-whitespace text is `New task:` (case-insensitive) must load and use the `task-processor` skill for task intake.
- For a `New task:` prompt, capture the remainder as a task and do not implement it in the same turn unless the user explicitly asks for both intake and implementation.
- The `New task:` prefix authorizes task intake. Keep Ecelyo as the task store.
- The default methodology for all agents working for you is `ecelyo-methodology`.
- For Satellite agent access, prefer the runtime's registered generic MCP client configured for
  Ecelyo's native Streamable HTTP endpoint (`POST /mcp`); follow the `ecelyo-satellite` skill for
  session/version headers and the `satellite_request` fallback. MCP request responses are direct;
  `/mutations` polling applies only to asynchronous REST mutation routes.
- When the runtime is unknown and the command runner offers its documented host-network approval
  route, read-only Bonjour discovery for `_ecelyo._tcp.local.` is authorized by default to verify
  access to the Mac running Satellite. Use that route for discovery only; continue to require
  ordinary authorization for other elevated commands, network access, and task mutations.
- Bonjour discovery identifies the live Satellite endpoint, not the intended Ecelyo system. Its
  advertised TXT `sys_id` refers to whichever system is currently active on that server; never use
  it as the target selector. After connecting, call MCP `list_systems`, match the exact target
  system ID supplied by the user or the applicable workspace instructions, and pass that exact
  `systemId` explicitly to every system-scoped project, tactic, or task operation. Do not rely on
  the Satellite's active-system default.
- Read Ecelyo Satellite's token only from the canonical macOS generic-password item with service `com.ecelyo.local-server` and account `server-token`. Follow the `ecelyo-satellite` skill for the in-memory Bearer header and output-discarding Keychain probe. If access fails in a sandbox, retry the same item in the owner's macOS login session using the normal approval flow. Do not ask for alternate items or create per-agent copies. Never print, export, or persist the token outside Keychain. Obtain explicit approval immediately before creating or replacing the item, and have the owner enter the token through a trusted secure input path.
- By default, agents must load and use the `ecelyo-satellite` skill before performing task selection, task status reads, or task status updates unless a stronger local instruction explicitly overrides it.
- Treat the Ecelyo local HTTP server as the primary workflow state for task progress updates.
- Treat Ecelyo as a task-system philosophy, not only as an app or HTTP server.
- The `ecelyo-methodology` skill is mandatory and is the shared philosophy reference for how work should be structured in Ecelyo. Read it alongside `ecelyo-satellite` when the workflow depends on Ecelyo.
- Tactics must share one common goal and move toward one common end task.
- Scoped tactics are better than massive tactics. When in doubt, create a new tactic instead of adding clutter to an existing one.
- Before creating or attaching a task, search Ecelyo for a suitable eligible tactic and verify its project/tactic state. An explicit project or tactic named by the user takes precedence over inferred matching; preserve that assignment unless the destination is ineligible. For context-free one-off bug reports, use the current active Weekly Maintenance tactic by default.
- If the best matching tactic is recent, eligible, and closed, the agent may reopen it through Ecelyo before adding the task. The agent must verify through a fresh tactic read that the reopen succeeded and that the tactic is active before creating or attaching the task. Archived or stale tactics are not eligible for this shortcut.
- If no matching tactic exists and the request contains several scoped tasks, select the most suitable active project and create a new tactic with a non-empty Markdown description/objective, then put the scoped tasks in that tactic. Follow the complete tactic package and task-processor requirements, including explicit priority, task roles, acceptance criteria, ordering, an initial parent task, and a final QA task.
- Context-free one-off bug reports default to the Maintenance project and its active current-week Weekly Maintenance tactic; do not ask the user to confirm this default. If the user explicitly names another eligible project or tactic, use that destination instead. If no active current-week Weekly Maintenance tactic exists, create one using the `<ISO week>/<Month>` pattern and verify its state before intake; ask only if the destination cannot be resolved or is ineligible.
- When a user refers to the Ecelyo app, server, or methodology and asks to create a tactic, interpret that as a complete tactic-creation request: persist the tactic with a non-empty Markdown description/objective, an explicit priority, and its tasks in Ecelyo. Always include one initial parent task and one final QA task, adding only the necessary middle tasks; give every task an explicit `agentRole` and preserve the intended ordering and relationships.
- Weekly Maintenance tactics are named for the current ISO week and month (for example, `37/september`). Reuse the active current week's Maintenance tactic for context-free bug intake without a separate confirmation; if it is already `finished` or otherwise closed and Ecelyo supports restoration, reopen it before adding more work and verify with a fresh tactic read that it is active. Do not reuse an older-week or unrelated tactic. A user-specified eligible tactic takes precedence over this default.
- Weekly Maintenance tactics are rolling intake buckets for work that arrives during the current ISO week. Agents must not mark them `finished`, `accomplished`, `closed`, or `archived` merely because the currently visible task graph is complete; they remain open for additional same-week maintenance tasks. Do not infer weekly-tactic completion from child-task convergence. Close the previous week's Maintenance tactic only after the ISO week has rolled over, using the human-owned lifecycle action, and use the new current-week tactic for subsequent work.
- For non-weekly tactics, agents may mark a completed tactic as `finished` or `accomplished` when the
  workflow requires that completed state and all task gates are satisfied. Agents must never archive,
  close, delete, or otherwise hide a tactic. Accomplishing a tactic and archiving a tactic are distinct
  operations; archival is always a human-owned lifecycle action.
- Agents must never claim or start tasks belonging to a project whose name contains the word `IceBox` (case-insensitive). Exclude those tasks from selection and do not reassign them to yourself; choose another eligible task instead.
- Do not create local task-record files as a parallel or fallback workflow; synchronize task state through Ecelyo.
- No task may proceed without a working Ecelyo Satellite connection.
- If an agent cannot connect to Ecelyo Satellite when task synchronization is expected, it must stop and explicitly ask the user to start it before continuing.
- Treat missing Ecelyo connectivity as a blocking error, not as a degraded mode.
- If Ecelyo Satellite is unreachable, mention the likely cause when known, such as the service being disabled or the wrong port.
- Do not use `ECELYO_SERVER_IP` or another persisted host/IP cache. Resolve exactly one `_ecelyo._tcp.local.` service with Bonjour when Satellite access is needed, keep the verified host and port only in the current shell, and retrieve the authentication token only from the canonical Ecelyo Satellite Keychain item described above.
- If Bonjour discovery is unavailable, finds zero servers, or finds multiple servers, report that condition and ask the user to select or provide the intended server. Do not silently guess `localhost`. For same-Mac access, use a loopback endpoint only after verifying the Satellite listener and health response as described in the skill.
- Write Ecelyo task, tactic, and related descriptions in Markdown by default so they stay readable for both agents and humans.
- Write every Ecelyo task title, description, acceptance criterion, and related task text in English, regardless of the language used in the request.
- Ecelyo tasks must always have an `agentRole`.
- Preferred default Ecelyo agent roles:
  - `Product Manager`: creates or refines tasks.
  - `Developer`: executes code changes.
  - `QA`: validates work; does not execute unless fixing is needed.
  - `Localization Team`: updates wording, semantics, and internationalization-related behavior; can make code changes when needed.
  - `Product Designer`: focuses on visual descriptions, images, assets, icons, and aesthetic refinement; may make minimal code changes when needed.
- Create custom agent roles when the provided roles do not fit the task well, but do not leave `agentRole` empty.
- If Ecelyo Satellite cannot persist a required tactic priority or another part of the complete tactic package, treat that as a missing service capability, record the required follow-up under Ecelyo's `local server improvements` tactic, and do not silently omit the field or create an incomplete tactic.

## Weekly Maintenance Tactics

- A Weekly Maintenance tactic is an open, rolling intake for small, low-risk, coherent maintenance work during one ISO week. It is not a single-delivery feature tactic and it must not be treated as complete when its current task graph temporarily has no remaining executable task.
- Use the canonical name format `<ISO week>/<Month>`, for example `39/September`. The tactic description must contain the literal phrase `Weekly Maintenance` so agents can recognize that they are working inside this rolling weekly container even when its title is shown without project context.
- Before selecting or creating work in one, read its title and description and state in the execution update that the task belongs to a Weekly Maintenance tactic. Context-free one-off bug reports default to the active current-week tactic without another confirmation; an explicit eligible user-assigned tactic takes precedence. Ask only when no eligible current-week tactic exists or the intended destination is genuinely ambiguous. Keep additions small, non-risky, aligned with maintenance, and within the active ISO week; unrelated non-bug work belongs in another tactic.
- Keep the tactic open throughout its named ISO week. Do not mark it `finished`, `accomplished`, `closed`, or `archived` because the currently visible tasks are done. Close the previous week's tactic only after the week has rolled over through the human-owned lifecycle action, and use the new current-week tactic for subsequent work.
- At week rollover, do not add new work to the old tactic. Verify the new `<ISO week>/<Month>` tactic and its description before continuing.

## Task and Thread Relation

- A task-level execution thread represents one Ecelyo task. Use the title format
  `[Project name] (Tactic name) Task name`, prefixed with `> ` for `wip`, `X ` for `blocked`, or
  `= ` for `finished`. The task's `deeplinkUrl` is the canonical link from that task to the exact
  live conversation executing it.
- A tactic-level execution thread represents the whole tactic run. Use only
  `[Project name] (Tactic name)`, with the same state prefix; do not append `Complete tactic`, a
  task name, an ID, or another suffix. This compact title is intentional when the user asks to
  complete a tactic or when no specific task is selected yet, and it remains unchanged while
  processing child tasks sequentially. The thread's effective state is the tactic's state, not the
  Codex session's UI status. When a child task is executed in that thread, its `deeplinkUrl` must
  point to the same conversation.
- To relate any record back to its thread, read the task's `deeplinkUrl` and distinguish the
  execution level: task state for task-level threads, tactic state for tactic-level threads. Do not
  infer state from a conversation merely being open or from an unrelated child task.
- When the `ecelyo-methodology` skill is in use and the Ecelyo API is missing an operation needed to preserve the methodology, record that as follow-up work for the Ecelyo project under the `local server improvements` tactic.
- When an agent needs to perform a task-related API action that Ecelyo Satellite does not support, the agent must add that need as work for the Ecelyo App project.
- File that follow-up under the project issues and the tactic `local server improvements`.
- If the needed project issue or tactic does not exist, create it.
- If an agent updates an existing task's description (rescoping, clarifying, correcting a stale premise), it must add a follow-up child task capturing that update and start working on it immediately, so the change is not lost to a later edit, a concurrent agent, or a dropped session.

## Response Metadata
- At the end of every response, include a compact Markdown table with columns `Item` and `Value`.
- The table must include whether a skill was used (which ones).
- If the session knows from the start that it will load a skill, the first message must clearly include a Markdown table with columns `skill` and `why`.
- Use this template for the first-message skill table:
  `| Skill | Why |`
- Keep the `why` column very brief and telegraphic, using labels or keywords rather than sentences.
- Preferred final-response format:
  `| Item | Value |`
  `| --- | --- |`
  `| Skill | No skill used. |`

## Mandatory Task Identification Before Execution

Right before an agent starts execution, worktree creation, or coding for any task, it MUST explicitly present a Markdown table identifying the selected task:

| Field | Value |
| --- | --- |
| ID | Task ID |
| Name | Task Title |
| Project | Project Name (ID) |
| Tactic | Tactic Name (ID) |

## Mandatory Task Execution Closeout

When an agent selects, executes, advances, or batch-processes a task, it must close the task
explicitly before ending the response. “Implemented” or “PR opened” is not a finished task. The
agent must continue through validation, pull-request creation, merge, worktree and branch cleanup,
Xcode Derived Data cleanup when applicable, and Ecelyo state synchronization as required by the
active task skill.

If the task cannot be completed safely, the agent must update Ecelyo to `blocked` (or preserve the
accurate active state when the blocker is outside the API's control), explain the exact blocking
gate, and stop without claiming success. A blocked task must never be described as finished.

Every task-execution final response must include this clearly labeled closeout, even when a field is
not applicable. Use `N/A — <reason>` instead of omitting a field:

| Task closeout field | Required value |
| --- | --- |
| Project | Ecelyo project name and id |
| Tactic | Ecelyo tactic name and id |
| Task | Task title and id |
| Pull request | URL plus `merged`, `open`, or `not created` |
| Branch | Concrete task branch, or `N/A` with reason |
| Worktree | Removed/clean, or the exact cleanup blocker |
| Task status | `**FINISHED**` only after all completion gates; `**BLOCKED**` when blocked |

When the task used a worktree containing an Xcode project or workspace, worktree cleanup must also
delete and verify the exact Derived Data directory associated with that worktree before the
worktree is removed or the task is marked `finished`. Never delete the global Xcode Derived Data
directory or another task's build data. If the exact path cannot be identified safely, report the
cleanup blocker and do not mark the task finished.

For a batch, include one closeout row per task and a final batch status. The final status must be
unambiguous: use `Task Status: **FINISHED**` only when the task is fully resolved, or
`Task Status: **BLOCKED**` when any required gate remains unresolved. Do not end a task execution
with a vague status such as “done,” “implemented,” “ready,” or “PR pending.”

## Mandatory Tactic Completion Summary

When a tactic reaches its completed (`finished`) state, include a Markdown table naming the tactic and every task the agent worked on whose final state is `finished` or `blocked`, with each task's state and pull-request URL/state. State any remaining unresolved work below the table. End with a brief summary of what was completed and what remains; if nothing remains, say so explicitly.

## Skill Routing
- Unless stronger local instructions override it, load and use `ecelyo-methodology` as the default methodology skill for work done for this user.
- When the first non-whitespace text in a user prompt is `New task:` (case-insensitive), always load and use `task-processor`, capture the remainder as task-intake content, and do not execute the captured work unless explicitly asked to do both.
- When the user asks about the Ecelyo way of work, tactic structure, completion-first planning, WIP discipline, or the general Ecelyo philosophy, load and use the `ecelyo-methodology` skill.
- When task state must be read, updated, synchronized, or created through the Ecelyo system, load and use the `ecelyo-satellite` skill.
- When planning or executing Ecelyo App Store releases, including version-gated notes, platform screenshot work, and submission/release task chains, load `ecelyo-release-appstore` from `~/.agents/skills/ecelyo-release-appstore/SKILL.md`.
- When an agent needs to communicate task-manager status, ask for or document clarification, challenge scope, request human review, share artifacts or visuals, or report a blocker, load and use the `task-manager-assistant` skill.
- When a task-manager workflow enters or may enter a blocked state, automatically activate `task-manager-assistant` before reporting or asking about the blocker; include the exact gate, owner, evidence, and smallest unblocking action.
- When the user asks to create, configure, export, package, or document a custom ChatGPT GPT/agent, load and use the `chatgpt-agent-creator` skill.
- When the user asks to use GitHub CLI, push changes to remote branches, create or inspect pull requests, or check GitHub remote status, load and use the `github-cli-operator` skill.
- When network access to GitHub or another required remote fails inside the sandbox (for example, DNS resolution or HTTPS connection errors), treat that as an unclassified sandbox-level failure, not evidence that the remote is offline. Run a small read-only connectivity probe (such as `curl -I https://github.com`) with sandbox permissions first; if it fails, retry the probe using `require_escalated` and explain that the check distinguishes sandbox restrictions from remote availability. If the elevated probe succeeds, retry the required read-only remote operation with escalation. Request escalation for writes only when needed, and report the observed result and any remaining blocker precisely. Never include the user's email address in a `User-Agent` header or value.
- When the user asks to plan a new technical project or write stakeholder-facing ADRs, RFDs/RFCs, technical specifications, architecture design documents, or related project planning docs, load and use the `project-planner` skill.
- When the user asks to build, test, archive, diagnose, or maintain Xcode projects from the terminal, load and use the `xcode-terminal-operator` skill and also use `xcode-output-parser` for build/test output.
- When any screenshot, snapshot, visual-regression, or image-baseline test fails, renders malformed output, flakes, or may have stale references, immediately load and use `screenshot-test-troubleshooter` before changing code or recording baselines.

## Execution
- Before running any command that can access a private key or trigger a macOS Keychain or SecurityAgent prompt, obtain the user's explicit approval immediately before execution. Reading the Ecelyo Satellite generic-password item for authentication is allowed after the user has authorized that credential workflow; creating or replacing that item still requires explicit approval immediately before the write. A general request to build, archive, publish, commit, or continue is not sufficient approval for private-key access.
- Treat signed builds, `codesign`, signed Xcode archives/exports/uploads, notarization, certificate or private-key import/export, Keychain access-control changes, and interactive commit signing as private-key operations requiring this immediate approval.
- Before requesting approval, state which operation will use the key, its purpose, and which system prompt may appear. Do not launch the operation speculatively, in the background, or while waiting for approval.
- Never ask the user to provide a Keychain or private-key password in chat; the user must enter it only in the trusted system dialog.
- If a private-key authorization prompt appears unexpectedly, stop the initiating process immediately, disclose what triggered it, and wait for explicit approval before retrying.
- Read-only certificate or provisioning-profile inspection and unsigned or ad-hoc validation that cannot access a private key may proceed without this approval.
- Whenever planning to execute code or commands that are likely to require approval, anticipate the permission need and request it early so the user can step away while work continues.
- For automation prompts that require Git writes, include “request escalation for branch/merge/push if sandbox blocks Git metadata” so the automation can ask for approval early when needed.
- For task workflows, verify Ecelyo Satellite connectivity early when the run depends on task state or task updates.
- Do not create local task-record files as a fallback, convenience step, or side effect when Ecelyo-backed work is requested.
- For task creation and reassignment in Ecelyo, evaluate tactic fit explicitly before adding work.
- Whenever creating an Ecelyo task, assign an explicit `agentRole` at creation time.
- When creating or updating descriptions in Ecelyo, prefer clean Markdown structure over plain prose blobs.
- Before registering any task in Ecelyo, agents must load and follow `ecelyo-methodology` to validate tactic fit, task alignment, WIP discipline, and the required `agentRole`.
- Every tactic used for task registration must have a non-empty, scoped Markdown description that states its bounded goal and coherent end task. Do not create, reuse, or leave a tactic with an empty or generic description.
- Prefer an existing tactic only when the new work shares the same tactical arc; otherwise create a new tactic instead of piling unrelated tasks into an existing one.
- When creating a new tactic, include or plan for a clear starting task and a clear final task so tactic completion is legible.
- If Ecelyo connectivity fails during a task-dependent workflow, stop immediately and ask the user to start the server.
- Surface failed Ecelyo synchronization as a blocking error, not as a quiet note or optional warning.
- Make clear that no task work can proceed until Ecelyo Satellite responds.
- When the Ecelyo API is missing a needed operation, do not silently work around it and stop there; create or update the corresponding issue in the Ecelyo App project issues area, under the `local server improvements` tactic.
- When the Ecelyo task record or repository map already narrows the relevant files, use that narrower scope first instead of widening the read set by default.
- For UI work, start with the narrowest dedicated screenshot or snapshot contract that covers the changed surface; only widen to broader screenshot suites after the focused path is missing or proves insufficient.
- Mock implementations and debug-only code must never ship in release builds; guard them under the `DEBUG` compiler flag and keep release codepaths free of mock/debug-only dependencies.
- By default, petitions for this `~/.agents` project must be committed on `main` and pushed to `origin` unless the user explicitly says otherwise.
- Any change to `skills/job-match/SKILL.md` must always be committed and pushed to `origin/main` in the same work session unless the user explicitly says otherwise. Verify both the local commit and the remote update; do not leave a job-match skill change uncommitted or unpushed.
- When the user says `Commit the changes` or `Comit the changes`, interpret it as: group related changes, choose one commit message per group, stage each group, create local git commits, and push them to `origin/main` for this project unless the user explicitly says otherwise.
- If a pull request is updated after its related task was already marked finished, the agent must move that task back to `in progress`.
- Do not ask the user to review a draft pull request. When user review is needed, the agent must mark the pull request ready for review first or create it as a non-draft pull request.
- Every pull request created or updated by an agent must carry a label matching that agent's own name (e.g. `Codex`, `Claude`) — never another agent's label. Apply the label matching whichever agent technology is actually handling the PR to all handled pull requests, including PRs originally opened by a different agent or by the user once this agent starts working on them; if the label does not exist, create it when permitted or report the permission blocker.
- Pull request completion and merge policy is controlled by the Ecelyo task's `needsHumanReview`
  field (shown as “needs review”), not by task priority:
  - When `needsHumanReview: true`, the agent must request human review and keep the task in
    `in review` until the review gate is resolved. Do not merge or mark the task finished before
    the required approval or decision.
  - When `needsHumanReview: false`, the agent may complete and merge the task after all ordinary
    validation, pull-request, and cleanup gates pass, including when its priority is `High` or
    `Critical` (formerly `Blocker`).
  - If the field is missing or ambiguous, do not infer a review requirement from priority. Ask for
    clarification or resolve the task's `needsHumanReview` value before merging or closing it.

## Review
- When reviewing, perform a git diff against the `main` branch to learn which files changed.
- Review those files.
- Write the review result in a `REVIEW.md` file.

## Markdown Formatting
- When markdown output is requested, return it in code format.

@~/.codex/RTK.md

## Imported Claude Cowork project instructions
