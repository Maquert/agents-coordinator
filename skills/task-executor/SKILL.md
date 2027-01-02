---
name: task-executor
description: Execute implementation-ready Ecelyo tasks end-to-end with explicit validation, pull-request gates, cleanup, and live task-state synchronization.
---

# Task Executor

The canonical skill for executing Ecelyo tasks, alone or in closely related groups. Ecelyo is the
only task store: select, claim, update, and close work through the live server. Never create local
task records, lock files, or mirrored state.

Read these references only when they apply:

- [QA review](references/qa-review.md): the task has `agentRole: QA` or is a tactic's main QA task.
- [Tactics and batches](references/tactics.md): choosing among tasks, running a tactic or a batch,
  resuming stale work, or finishing a tactic.

## Phases

Infer the phase from the task's scope and dependencies.

- **Definition** sets the goal, requirements, specifications, design drafts, and acceptance
  criteria. It may produce documents, draft visuals, and diagrams, never product changes. Ask the
  human about material ambiguity, and refine downstream tasks with the decisions.
- **Execution** delivers clear requirements within scope. Afterwards, inspect the diff and the
  affected code for anything obsolete, redundant, or unused that the change exposed. Remove what is
  safe and in scope. Register worthwhile cleanup beyond it as a scoped Ecelyo follow-up tied to the
  tactic goal, with evidence and acceptance criteria.
- **Review** follows the QA reference.

## Official sources

Identify the task's real platform and framework. Start from the matching appendix in
[Platform RAG Appendixes](../platform-sources.md) and the task's `### Official sources` list, and load
no unrelated appendix.

1. Consult each source listed for the phase before making the decision it informs: the platform's
   HIG or design system for design, then its framework and API documentation for implementation.
   That means the Apple HIG with SwiftUI, UIKit, or AppKit; Kotlin, Android SDK, Compose/View, and
   Material for Android; React with the repository's framework and build tool, browser standards, and
   accessibility sources for React.
2. For shared Apple code, consult the HIG of every supported platform and check input, navigation,
   windowing, sizing, keyboard, pointer, accessibility, and presentation on each. Shared source does
   not prove equivalent behavior.
3. When the work reveals a narrower API, lifecycle, availability, migration, accessibility,
   performance, testing, or release question, add the exact official page before relying on it. Never
   use a guessed API or a search summary as evidence.
4. Keep a source ledger in the task evidence and in the pull request or closeout: URL, platform or
   capability, phase, access date, relevant rule or API, and the decision it informed.
5. If sources conflict, are unavailable, or leave a material decision open, record the conflict with
   its URLs and ask the human. Do not settle it from memory or third-party advice.
6. If no appendix covers the platform, ask the human before using an unregistered source family.

## Ecelyo connection

Load `ecelyo-satellite` and `ecelyo-methodology` before reading, selecting, or changing task state.
`ecelyo-satellite` owns discovery, transport, session, and authentication; the project's `AGENTS.md`
names the required transport and target system.

- Where MCP is required, use Ecelyo's MCP tools for every read and write, through a registered MCP
  client when one exists and `satellite_request` otherwise. MCP answers directly; only REST mutations
  return `202` and need `/mutations/<id>` polling.
- Resolve the system by exact ID with `list_systems` and pass that ID to every system-scoped tool.
  Bonjour's instance name and `sys_id` describe the service, not the requested system.
- **Never contact Satellite from a restricted sandbox**, not even to probe it. Discovery, health check,
  handshake, reads, and updates all go through the approved host context or another authorized route.
  A sandbox network failure says nothing about Satellite, and a cached IP, browser, second shell, or
  the UI is not a workaround. Verify the route with `ecelyo-satellite`'s preflight; an arbitrary
  elevated or cloud runtime is not enough. If the route is denied or unverifiable, stop and report the
  gate before claiming, editing, or updating.
- The user's confirmation that this session runs on Satellite's Mac is valid evidence until the
  session or route changes. Record it and do not ask again. Finding the service through Bonjour does
  not prove where the command ran.
- One service instance advertised on several interfaces is one instance. The same name resolving to
  different targets is several; determine the intended one before connecting.

## Talking to the human

Load `task-manager-assistant` for every clarification, progress, review, blocker, or closeout
message, and activate it as soon as a gate is or may become blocked. Each message identifies the task,
project, and tactic by name and ID, links the relevant artifacts, shows visuals when useful, and
states the decision or next action.

- Every question, permission requests included, carries a recommended answer and a short reason. The
  decision stays with the human.
- Ask the most consequential question first and wait if its answer could change the others. Ask
  several together only when they are independent and waiting would add delay; number them.
- While a required review is pending, begin every message with `🙋‍♂️` and recall which review and which
  decision are outstanding, with a link when available. Stop once it is completed or waived, and
  record the outcome.

### Permission requests

Before any action that exceeds what the user has granted, stop and ask in the task's thread, with the
`? ` prefix and the task `in_review`. In a no-task workflow, ask in the conversation.

```text
Permission: <exact capability, command, service, or path>
Why: <purpose and expected result>
Scope: <data/system affected and whether it is reversible>
Recommendation: <recommended choice and brief reason>
Decision: approve this scope, approve a narrower alternative, reroute to <suggested option>, or deny
```

Never broaden an approval, retry after a denial, or quietly substitute another privileged action. If
denied, offer the smallest viable alternative: read-only inspection, a narrower path or command, a step
the user runs, another supported tool, or stopping. Record the decision and the chosen route.

## Readiness

1. If the user explicitly asks for work without a task, such as a development build or a local fix,
   do not query Satellite, ask for task identification, or touch task state. The repository's branch,
   worktree, validation, and delivery rules still apply.
2. Verify connectivity and read the task with `get_task`. Its goal, non-goals, surfaces, constraints,
   dependencies, validation plan, and `acceptanceCriteria` are the contract.
3. If criteria are missing, propose a small set through `update_task` and tell the human. If anything
   is materially ambiguous, ask with a proposed default and continue safe, reversible investigation.
   Pause only for a real scope, permission, or irreversible-action gate.
4. Never claim, start, or set to `wip` a task in a project whose name contains `IceBox`
   (case-insensitive).
5. Confirm that the project is not archived, the tactic is neither archived nor `accomplished`, and the
   task fits its goal. A derived `finished` tactic accepts aligned work without being reopened.
6. Read every task in `parentIds`. All must be `finished`, except inside a joint-execution group. Check
   again immediately before claiming.
7. A `wip` task belongs to another agent unless the user reassigns it. Hold one task, or one
   joint-execution group, at a time.

### Joint execution of related tasks

Look at the task and its descendants, including those that become eligible as parents finish. Claim two
or more implementation tasks together when they form one coherent, practically all-or-nothing change,
such as related accessibility fixes, small QA follow-ups, or code cleanup. Tell the owner which tasks
and why before starting.

The group shares one worktree, one change, one pull request, and the validation runs that cover it.
Record the links and delivery evidence on every task, and check each task's criteria before closing
any. Parents outside the group must be finished; inside it, respect dependencies and parallelize
independent work. Keep definition, design, and pure QA tasks, including final QA, on their own. Never
group unrelated work or another agent's tasks. If the combination proves unsuitable, split it and
restore accurate states.

### Context table

Show this table as soon as you read this skill, with `Pending` for what setup has yet to establish:

| Field | Value |
| --- | --- |
| System name | Pending |
| Start time | `<local date and time with timezone, when this skill was first read>` |
| Model name and effort | Pending |
| System id | Pending |
| Ecelyo server IP | Pending |
| Branch | Pending |
| Worktree | Pending |
| Trigger | Pending |

Complete it before the task enters `wip` or work begins, and then leave it as a fixed snapshot. Use
verified values only: the exact system, the current numeric endpoint IP, the runtime's model and
effort, branch and worktree names that match, and what started the run. Otherwise write
`N/A — <reason>` or `Unavailable — <brief reason>`.

Right before starting work, identify the task:

| Field | Value |
| --- | --- |
| ID | Task ID |
| Name | Task title |
| Project | Project name and ID |
| Tactic | Tactic name and ID |

## Claiming

Claim with a single `update_task` call, then reread the task to confirm that it was stored:

```json
{
  "state": "wip",
  "deeplinkUrl": "<actual-live-conversation-url>",
  "agentTechnology": "GPT-6 Luna (High)",
  "description": "<existing task description plus the Agent model and effort section>"
}
```

- `deeplinkUrl` must reopen the live conversation doing the work, with the platform's own scheme and
  real identifier: `codex://threads/<thread-id>`, `claude://agents/<agent-id>`, or
  `antigravity://conversations/<conversation-id>`. Never send a placeholder, a guess, another
  conversation's link, an Ecelyo navigation or task link, a pull request, or a home page.
- Without a real, verifiable link, do not claim the task, create its worktree, or begin. If the stored
  link is missing or wrong, stop and report the synchronization problem.
- Record the full model name, version, and effort as the runtime reports them, both in
  `agentTechnology` and in a `## Agent model and effort` section that preserves the rest of the
  description. Mark unavailable parts as such; if nothing is known, omit `agentTechnology` and say so in
  the description. Labels and branch prefixes keep using the platform's name.

### Task states

- `in_review`: progress waits for a human answer, clarification, permission, approval, or review. State
  the exact decision needed.
- `blocked`: a concrete impediment outside your control, such as an external constraint, a code
  conflict, a contradictory requirement, or an unavailable dependency or access. Record the reason,
  evidence, and smallest resolution in a `## Blocker` section of the description, before or together
  with the state.

A question or permission request is never a blocker.

### Thread naming

Rename the thread once the execution unit is known, before any edit, worktree, or code, and whenever its
real status changes. Use the exact names stored in Ecelyo:

```text
> [Project name] (Tactic name) Current task name
> [Project name] (Tactic name)
```

The second form is for a whole tactic, or when no task is selected yet. Keep it for the entire run, with
no suffix, ID, or child-task name.

| Prefix | Meaning |
| --- | --- |
| `> ` | Work in progress: coding, thinking, or testing. |
| `= ` | Finished, with no pull request left to merge. |
| `~= ` | Almost finished: a tactic complete enough to close that may still receive improvements. |
| `X ` | Blocked by a genuine external impediment. |
| `@ ` | Investigation: analysing and planning, not implementing. |
| `@= ` | Investigation completed, with new tasks or tactics as its result. |
| `? ` | In review: waiting for a human answer, permission, or review. |
| `# ` | Ready, waiting for the user to start or authorize the task. |
| `__ ` | Nothing to do: no actionable work was found. |

Use no other prefix, combination, label, or ID. Apply `? ` as soon as you ask, even before the Ecelyo
state changes, and replace it as soon as the request is resolved. A finished tactic's thread takes `= `
before the final response.

Use the platform's title tool in Codex and Claude; in Antigravity, edit `title` in
`~/.gemini/antigravity/annotations/<conversation-id>.pbtxt`. If the title cannot be changed, say so
before starting. The title never replaces `deeplinkUrl`.

## Execution

### Worktree

1. Confirm the repository root, its `AGENTS.md`, the current branch and worktree, and the writable paths
   before inspecting or editing task files.
2. Work in a dedicated non-main worktree, never in the primary checkout. Honor the repository's location
   rules. If the required location is not writable, finish read-only discovery, then request
   access to that exact path, or offer a permitted location that is already writable. Never relocate
   work silently.
3. Name the branch `<agent>/<system>-<project>-<tactic>`, such as
   `claude/ecelyo_app-mission_control-mission_control_redesign`. Lowercase each Ecelyo name, turn every run
   of non-alphanumeric characters into one underscore, and trim underscores at its ends. The worktree
   directory takes the same name without the agent. If an unrelated branch or worktree holds the name, add
   `_2`, `_3`, and so on to both and leave the existing ones alone. Verify that they match, and store the
   full branch name in the task's `branch` field.
4. Read only the source, tests, scripts, and specifications the task needs. Stay in scope and preserve
   unrelated changes.
5. Keep build data inside the worktree, with an explicit Derived Data and results path for Xcode. Never
   delete or overwrite shared data or another task's.

### Validation

Verify every acceptance criterion with concrete evidence.

1. While working, run the narrowest tests that cover the change.
2. When the change is complete, run the project's full check once.
3. If something fails, fix it and repeat only the tests that failed and those that cover the files the fix
   touched. Everything that already passed still counts; the whole check does not have to pass again in
   one run.
4. Repeat the whole check only when the fix reaches shared code beyond what those tests cover.
5. In the pull request, state what the full check found, what was fixed, and what was repeated.

A focused pass never replaces the first full check.

**Changes without tests.** An authorized version-only change, or one limited to documentation,
specifications, release notes, or other non-executable text, can merge with tests skipped, unrun, or
failing. Classify it by the actual diff, not by file extension: any change to behavior, source, tests,
build or project settings, scripts, workflows, dependencies, or generated product assets needs the
normal check. Record which tests did not run or failed, and why. Diff review, metadata, Markdown, and
format checks, pull-request rules, `needsHumanReview`, branch protections, and task state still apply,
and a failing required check that is not a test still blocks.

### Tests and the locked Mac

Validation should run with the Mac locked and nobody at it.

- Prefer tests that work that way: simulator unit, snapshot, and UI tests, and app-hosted macOS tests,
  which are allowed wherever they run with the Mac locked. Ecelyo's full check does.
- Avoid whatever needs an unlocked session: UI automation of macOS apps, driving or capturing the
  desktop, and authorization dialogs. Such tests do not block a merge; report them as not run.
- Never ask the owner to unlock the Mac as a routine step, nor watch for an unlocked moment.
- If an acceptance criterion depends on an unlocked session, finish everything else, record the gap in
  Ecelyo, and ask the owner, with the task `in_review`, to approve that one run or accept the criterion
  without it. Explain what would run and why no alternative serves. An approval covers a single run.
- If a test hangs only while the Mac is locked, report it and register a follow-up. Do not disable or
  delete it.

### Running and inspecting apps

- Never inspect, launch, or interact with an app already running on the user's Mac.
  `/Applications/Ecelyo.app` is the owner's TestFlight installation, and any existing Ecelyo window or
  process counts as it, whatever version it shows.
- Verify UI with a build from the task's worktree that has its own bundle identifier and an isolated data
  container, and prefer a simulator. Never share or migrate TestFlight's container, preferences,
  documents, or synced data, and never write to live services or real data: use fixtures or a test
  account.
- If the host is locked, or safe isolation is impossible, do not interact with the running app. Record the
  blocker and the next step in Ecelyo.
- Before blaming the code for an iOS UI-test failure, check whether another Xcode or XCUITest process used
  the simulator, and whether the attachments show another app. Such a run is contaminated and justifies no
  code change.
- Never stop or signal another agent's Xcode or simulator process. Wait, or use another simulator that
  matches the project's configured device and runtime, and record which.
- After a rebase or source change, rebuild with a fresh, task-specific `-derivedDataPath`. Use
  `test-without-building` only with a runner built from the exact current source.

### Signing

- Never use an Apple Distribution identity unless the current task explicitly asks for it. Building,
  testing, validating, or preparing a change does not.
- Inspect wrappers for hidden signing steps first. Skip a phase that needs Apple Distribution without that
  request, run the unsigned checks, and report the gap. Never set an opt-in flag or call a lower-level
  command to get around it.
- Even in scope, a signing operation needs the separate private-key approval immediately before it.

### Version changes

- Never change a marketing or release version (`MARKETING_VERSION`, `CFBundleShortVersionString`, semantic
  release metadata, or user-facing copies) without the product owner's explicit written authorization in
  the current task or conversation. A request to build, fix, release, or prepare is not one.
- Put each authorized change in its own pull request, with only its coupled release metadata and release
  notes, and record the exact version and the authorization in the description. If either is missing, stop
  before committing.
- A build-number change is separate and never implies a version bump.

## Delivery

One focused commit and pull request per task, or one shared delivery per joint-execution group. Code or an
open pull request does not make a task finished.

1. Push the branch and open the pull request. Immediately store it on the task, or on every task of the
   group, and reread to confirm:

   ```json
   { "pullRequestUrl": "<canonical-pull-request-url>", "pullRequestState": "open" }
   ```

   If the server cannot store it, retry, then record that synchronization blocker in the description and
   set the appropriate state.
2. Read all review comments and address what is actionable.
3. Merge according to `needsHumanReview` and project policy, never by priority alone. Write a short merge
   subject that describes the user-facing change. Prefix it with a platform, as in
   `[iOS] Add two widgets`, only if the branch explicitly targets one; do not infer it from the files.
4. Remove the worktree and its branches where permitted, and verify it. For an Xcode worktree, first delete
   the exact Derived Data directory it used, and confirm that it is gone. Never delete
   `~/Library/Developer/Xcode/DerivedData` as a whole, or another task's data. If you cannot identify the
   path safely, keep the data, report the cleanup blocker, and do not mark the task finished.
5. Set `state: "finished"`. If only a human decision remains, use `in_review`; if something genuinely
   prevents completion, use `blocked` with its reason.

### Time and effort

- Record `Implementation started: YYYY-MM-DD HH:MM (CET, UTC+01:00)` right after claiming, before any
  edit, and never reset it after a pause.
- At closeout, record `Implementation ended: YYYY-MM-DD HH:MM (CET, UTC+01:00)` and
  `Elapsed implementation time: <duration>`. If it includes waiting for the human, call it wall-clock time.
- Rate effort by scope, uncertainty, coordination, and validation, not by duration, and give a short reason:
  - `Trivial`: isolated documentation or configuration, or a tiny change.
  - `Low`: a small, bounded change in one surface.
  - `Medium`: several files or surfaces, moderate integration, or non-trivial tests.
  - `High`: cross-cutting work, several validation gates, notable risk or coordination, or external review.
  - `Complex`: substantial uncertainty, difficult dependencies, several systems, or a fragile change.

### Stop handoff

Whenever work stops, for any reason, include this in the next message, one short sentence per field:

```text
Why: <short reason>
When: <right after or before what>
What: <minimum needed to continue>; options: <suggested option(s)>
```

For a finished task, write `What: Nothing required; options: continue with the next eligible task or stop.`
For a human gate, offer the smallest useful choices, such as `approve` or `request changes`.

### Closeout

Begin every work summary with `Summary created: YYYY-MM-DD (CET, UTC+01:00)`, using the date of writing.
Follow with start, end, elapsed time, effort and reason, evidence for the criteria, validation results, and
what remains with its owner and next action, or state that nothing remains. End with this
`Task Closeout` table, with exactly one column per claimed task:

| Task closeout field | Task 1 | Task 2 |
| --- | --- | --- |
| Project | <project name> (<project ID>) | <project name> (<project ID>) |
| Tactic | [<tactic name> (<tactic ID>)](<verified Ecelyo tactic deeplink>) | … |
| Task | [<task title> (<task ID>)](<verified Ecelyo task deeplink>) | … |
| Pull request | <URL> (<merged or open>), or `not created` and why | … |
| Branch | <branch name> (commit <SHA>), or `N/A` and why | … |
| Worktree | `removed/clean`, or the retained path and why | … |
| Task status | **FINISHED**, **IN REVIEW**, or **BLOCKED** | … |

- `**FINISHED**` requires every completion and cleanup gate. Use `**IN REVIEW**` when only human review
  remains, and `**BLOCKED**` only for a genuine blocker.
- The task and tactic links open Ecelyo and are not the conversation's `deeplinkUrl`. Take them from
  Ecelyo's record, API, or verified link generation, and never build one from an ID. Without one, write
  `Link unavailable` and why, report the gap, and do not call the closeout complete.
