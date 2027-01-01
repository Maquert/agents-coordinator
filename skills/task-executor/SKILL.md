---
name: task-executor
description: Execute implementation-ready Ecelyo tasks end-to-end with explicit validation, pull-request gates, cleanup, and live task-state synchronization.
---

# Task Executor

This is the canonical execution skill for Ecelyo tasks, including closely related task groups. Ecelyo is the only task store:
select, claim, update, and close work through the live server. Do not create local task records,
lock files, or mirrored workflow state.

## Definition, execution and review

Identify the phase from the task's scope and dependencies. Definition tasks establish the bounded
goal, requirements, specifications, design drafts and acceptance criteria. Ask the human about
material ambiguity. Definition agents may write documentation and create draft visuals or diagrams.
They must not implement product changes. Refine downstream tasks with the decisions before execution.

Execute tasks with clear requirements within their scope. After each implementation, inspect the
diff and affected code for obsolete paths, redundant logic, unused code and other cleanup exposed
by the change. Remove safe cleanup within scope. For worthwhile cleanup outside the task, create a
scoped Ecelyo follow-up tied to the tactic goal, with evidence and acceptance criteria.

## Official source retrieval and RAG expansion

Before implementation, identify the task's actual platform and framework, consult only the matching
appendix in the [Platform RAG Appendixes](../platform-sources.md), and read the task's `### Official
sources` list under `## Technical details`. Treat the selected appendix and task list as the initial
retrieval set for the task, not as optional background reading. Do not load unrelated platform
appendixes.

1. Consult every source listed for the current phase before making the related design or code
   decision. Use the official platform HIG or design system during definition/design work, then use
   the official framework and API documentation during implementation. For iOS or iPadOS UI, this
   includes the Apple HIG plus the exact SwiftUI or UIKit documentation. For macOS UI, it includes
   the macOS HIG plus the exact SwiftUI or AppKit documentation. For Android, use the matching
   Kotlin, Android SDK, Compose/View, and Material sources. For React, use React plus the actual
   framework/build tool, browser standards, and accessibility sources in the repository.
2. For a universal or shared Apple implementation, consult the HIG for every supported platform
   and re-check platform-specific input, navigation, windowing, sizing, keyboard, pointer,
   accessibility, and presentation guidance while implementing the shared code. Do not infer
   cross-platform equivalence from a shared source file.
3. Expand the retrieval set when implementation reveals a narrower symbol, modifier, protocol,
   lifecycle rule, availability condition, migration note, accessibility requirement, performance
   constraint, testing API, or release rule. Add the exact official topic page to the task's source
   ledger before relying on it; never use a guessed API or a search-result summary as evidence.
4. Maintain a source ledger in the task's available evidence/notes and in the pull-request or
   closeout summary. For each source, record the direct URL, platform/capability, phase, access
   date, relevant rule or API, and the implementation or validation decision it informed.
5. If official sources conflict, are unavailable, or leave a material decision unresolved, stop
   that decision at the human review gate, record the conflict and URLs, and ask the human. Do not
   silently choose based on memory or a third-party recommendation.
6. During QA, verify that the implementation uses the consulted official APIs, respects the listed
   design guidance for every supported platform, and includes source-backed validation for
   accessibility, compatibility, testing, and release constraints that apply to the task. If the
   task targets a platform outside the available appendixes, stop and ask the human before using
   an unregistered source family.

## Execution context table

Immediately after reading this skill, display this two-column context table. Fill in values already
known and use `Pending` for values that require the normal setup and verification steps below:

| Field | Value |
| --- | --- |
| System name | Pending |
| Start time | `<local date and time with timezone, recorded when this skill is first read>` |
| Model name and effort | Pending |
| System id | Pending |
| Ecelyo server IP | Pending |
| Branch | Pending |
| Worktree | Pending |
| Trigger | Pending |

Record `Start time` immediately, using the local date and time when the skill was first read. Fill
each other remaining value as it becomes available during pre-execution setup. Use the exact target
system name and ID verified for this work, the numeric IP of the currently verified Satellite
endpoint, the model and effort reported by the runtime, and the initiating source (such as a user
prompt, automation, scheduled task, or resumed thread). Include the planned branch and worktree
names during setup. They must match exactly, using the worktree directory basename. Verify the
names against the assigned branch and existing worktrees before claiming. Use `N/A — <reason>` when
no branch or worktree is needed. Never infer an unavailable value; use
`Unavailable — <brief reason>` if setup cannot establish it. Complete the table before the task first
enters `wip` or any implementation begins, whichever happens first. From that point onward, treat it
as a fixed context snapshot: do not update or repost it during task execution, even if later
information changes. Use current verified information for subsequent decisions and operations. Keep
this separate from task identification, progress, and closeout tables.

## Ecelyo connection and transport

Load `ecelyo-satellite` and `ecelyo-methodology` before reading, selecting, or changing task state.
Follow the current project's `AGENTS.md` for the required transport and target system. When MCP is
required, use Ecelyo MCP tools for every entity read and write; do not substitute direct REST routes.
Resolve the intended system by exact ID with `list_systems` and pass that ID explicitly to
system-scoped tools. Bonjour's service instance name and advertised `sys_id` describe the discovered
service/announced system; they do not select the requested system.

Prefer a registered generic MCP client configured for Ecelyo's Streamable HTTP endpoint at
`$SATELLITE_BASE_URL/mcp`. JSON-RPC requests return their response directly, `initialize` returns
the session in `Mcp-Session-Id`, and notifications return HTTP `202` with no body. Send the session
ID and negotiated protocol version on subsequent requests, then delete the session with
`DELETE /mcp` (HTTP `204`) when finished.
Use the authenticated `satellite_request` helper only when the runtime has no compatible MCP
client. Asynchronous `202` mutation envelopes and `/mutations/<id>` polling apply only to REST
mutation routes, not MCP requests.

**Sandbox warning:** A sandboxed agent must not try to reach the Ecelyo Satellite/local server from
inside the restricted sandbox. Before any Ecelyo request, run it through the approved host context or
another explicitly authorized route outside the sandbox. This applies to Bonjour discovery, the
initial health check, MCP handshake, task reads, and every task-state update. Do not first probe the
local Satellite from the restricted sandbox, infer that Satellite is offline from a sandbox network
failure, or switch to a cached IP, browser, second shell, or UI workaround. Follow
`ecelyo-satellite`'s runtime preflight to verify that the selected route can reach the Mac running
Satellite; an arbitrary elevated or cloud runtime is not sufficient. If the authorized host route
cannot be verified or is denied, stop and report the runtime or permission gate before claiming,
editing, or updating the task.

A user's explicit confirmation that the current session is attached to the Mac running Satellite
is valid route evidence for that session. Record that confirmation as the evidence source and do not
ask for host-runtime proof again unless the session or route changes. A Satellite service found by
Bonjour does not by itself prove where the browse command ran.

When Bonjour reports the same service instance on multiple interface indices, count it as one
instance and report the indices as separate advertisements. Do not call the discovery ambiguous
solely because those rows repeat the same instance name. If resolution shows the same name pointing
to distinct service targets, treat those as distinct instances and resolve which Satellite is
intended before connecting.

Whenever communicating with the human during execution—including clarification, progress, review,
blocker, or closeout messages—also load and use `task-manager-assistant`. Every such message must
identify the task by title and ID plus its project and tactic names and IDs, include direct artifact
links and inline visuals when relevant, and make the requested decision or next action explicit.
If any required gate enters or may enter a blocked state, activate `task-manager-assistant`
immediately, before reporting the blocker or requesting a decision.

## Readiness

Before editing, verify Satellite connectivity through `ecelyo-satellite` and read the task with MCP
`get_task`. Use the task's goal, non-goals, affected surfaces, constraints, dependencies, validation
plan, and `acceptanceCriteria` as the execution contract. If criteria are missing, analyze the task
and create a small set of agent-proposed criteria through MCP `update_task`, then tell the human
what was added. If criteria or other details are materially ambiguous, ask a targeted question with
a proposed default while continuing safe, reversible investigation; pause only when the ambiguity
is a real scope, permission, or irreversible-action gate.

### Questions for the human

Whenever asking the human to choose, clarify, approve, or provide information, state the recommended
answer or option and give a brief reason. If asking more than one question, number them in order.
Prefer asking the highest-impact question first and wait for its answer before asking the next when
that answer could resolve, change, or make a later question unnecessary. Ask multiple questions in
one message only when their answers are independent and asking sequentially would add avoidable
delay; number each question and include a recommendation for each. Keep recommendations explicit,
including for permission requests, while leaving the decision with the human.

## Parent-task prerequisite

Before claiming or starting a task, inspect its `parentIds` and read each parent through MCP `get_task`. Every parent must be `finished` before the child may start, except for the explicitly assessed joint-execution case below. Recheck this gate immediately before claiming.

### Joint execution of related tasks

Analyze the current task and its descendant tasks, including children that would become eligible as
their parents finish. Inspect their requirements, dependencies, affected code, and validation needs.
The agent may decide case by case to claim two or more closely related implementation tasks together
when they form one coherent, effectively all-or-nothing change. Inform the owner of the selected
tasks and rationale before execution. Use one worktree, change, and pull request for the group,
record the actual task links and shared delivery evidence on each task, and validate every task's
acceptance criteria before closing any affected task.

Parents outside the group must be finished. Within the group, respect dependency ordering where
needed while parallelizing independent work and sharing validation runs when they cover all criteria.
Examples include related accessibility fixes, small QA follow-up fixes, and code reduction or cleanup.
Keep definition and design tasks and pure QA tasks, including final QA, in isolation. Do not group
unrelated work or claim tasks owned by another agent. If the combined change proves unsuitable, split
the work and restore accurate task states.

Right before starting work, present:

| Field | Value |
| --- | --- |
| ID | Task ID |
| Name | Task title |
| Project | Project name and ID |
| Tactic | Tactic name and ID |

## Task Deeplink Contract

Every task claimed or moved to `wip` must have a compulsory, real `deeplinkUrl` pointing to the
live agent conversation that is executing that task. The URL must use the active agent platform's
conversation scheme and the actual identifier for this conversation, such as
`codex://threads/<actual-thread-id>` or `claude://agents/<actual-agent-id>`.

- Obtain the conversation identifier from the active agent platform before claiming the task. Do
  not invent IDs, use placeholders, guess a URL, reuse another conversation's link, or substitute
  an Ecelyo app-navigation URL, task URL, pull-request URL, or generic home page.
- Set the real `deeplinkUrl` in the same Ecelyo MCP `update_task` call that moves the task to
  `wip`, together with `agentTechnology` when runtime model details are available. Never set `wip`
  first and attach an unverified link later.
- Record the full active model name, version, and reasoning effort in both `agentTechnology`
  and the task description when claiming a task. Add or update a Markdown section named
  `## Agent model and effort` in the description, preserving its other content. For example,
  record `GPT-6 Luna (High)` in both places when that is the active model and effort. Do not
  shorten a model variant to its family name or omit a known reasoning effort.
- Use runtime-reported values. Include only components the runtime exposes, and explicitly mark
  unavailable components as unavailable in the description. If no model details are available,
  omit `agentTechnology` and record that the model and effort are unavailable in the description.
  Continue using the agent's platform name for GitHub labels and branch prefixes according to
  their existing rules.
- Immediately reread the task through MCP `get_task` and verify that the persisted `deeplinkUrl` exactly matches
  the current conversation's real URL. If it is missing, malformed, or points elsewhere, stop
  before editing or executing the task and report the synchronization problem.
- If the active platform cannot provide or verify a real conversation URL, do not claim the task,
  move it to `wip`, create its worktree, or begin implementation. Leave it available for a later
  run with a valid conversation deeplink; never make up a URL to satisfy the field.

## Ecelyo task and tactic navigation links

Every human-facing work summary and closeout must include two separate, real Ecelyo navigation
deeplinks:

- `Ecelyo task`: a verified link that opens the current task in Ecelyo.
- `Ecelyo tactic`: a verified link that opens the current tactic in Ecelyo.

These are app-navigation links, distinct from the task's `deeplinkUrl`, which must continue to point
to the live agent conversation. Obtain both links from Ecelyo's canonical record, supported MCP/API
response, or verified app-navigation link generation. Do not invent a URL from an ID, substitute the
conversation deeplink, task or tactic web URL, pull-request URL, or generic Ecelyo home page. If
either navigation link cannot be obtained and verified, report that synchronization gap and do not
claim the summary or closeout is complete.

## Selection and ownership

When the user asks for the next task, use MCP `list_tasks` scoped to the intended system and apply
Ecelyo's priority order and completion-first tactic selection to the returned records. A `wip` task
belongs to another agent unless the user explicitly reassigns it. Keep one task or one related
joint-execution group in progress per agent.

## Tactic and task-series prioritization

When a tactic or series of tasks is presented, first identify its explicit chain order, parent
relationships, and human-review gates. The order of an explicit chain takes precedence over every
other selection heuristic: do not skip a prerequisite or reorder chained tasks merely because a
later task looks easier.

Before claiming or starting work in the current project, validate that the selected tactic and its
pending work still fit that project's present scope and do not conflict with its current direction,
specifications, or active work. Read the tactic goal and inspect the first task in its dependency
chain that defines or establishes the work; use that task's description and acceptance criteria as
the representative scope for this check. Reviewing that definition task is sufficient: do not
individually re-evaluate every pending task unless it reveals a concrete ambiguity, mismatch, or
conflict that requires tracing a specific dependent task. If the definition task or tactic conflicts
with current project scope, stop before claiming or coding, describe the evidence, and resolve the
scope with the human or select a coherent eligible tactic.

Among tasks that are eligible at the current position in the chain, prefer completing tasks that
are likely to resolve without human intervention. Whenever possible, leave challenging tasks or
tasks likely to require clarification, approval, or human review until the independently resolvable
work has been completed. Keep those tasks accurately pending or `in review`, and use the `? ` thread
prefix when requesting input or review, rather than claiming them or forcing progress without the
required human input. If the chain makes the
challenging task the next required task, follow the chain and apply its appropriate review or
information gate.

## QA excellence guardian

For the main QA task, first analyze the tactic and identify the responsibilities that need expert
review. Create specialist review tasks in Ecelyo with an explicit role, the relevant skills to load,
links to designs and pull requests, and testable acceptance criteria. Give each review and fix a
completed predecessor and make it a prerequisite of main QA. Verify the graph is executable. Collect
the results and verify fixes and required approvals before closing main QA.

- For design, assign `Product Designer` to compare the implementation with approved designs using
  screenshots. Screenshots must clearly show the relevant screens, states and details at a useful
  size. Replace inadequate screenshots and request implementation changes where the design differs.
  Ask the human for final design approval and record the decision.
- For code, assign a senior technical role suited to the platform and domain. Name the relevant
  skills in the review task, such as `icloud-persistence` or `icloud-sync` for iCloud work. Apply the
  quality checks below within that specialist's scope.

When the selected task has `agentRole: QA`, use the following checks to guide the main review and
specialist assignments. The main QA task closes after the required reviews and fixes are complete:

1. Reconstruct the dependency chain from the QA task upward: read the QA task, each direct parent,
   and every ancestor until the root task. Review their goals, requirements, acceptance criteria,
   technical details, validation evidence, states, and task relationships. Do not review the QA
   task in isolation.
2. For every task in that chain with a pull request, inspect the complete pull request: diff,
   description, checks, review decisions, inline comments, and discussion comments. Gather all
   existing concerns and, when new issues are found, leave concise actionable review comments on
   the relevant pull request with evidence and severity. If a chain task has no expected pull
   request, record why that is acceptable; never infer that no review is needed from a missing URL.
3. Evaluate more than whether the code runs. Check the complete behavior and acceptance contract,
   code clarity and maintainability, project specifications, architecture, error handling,
   persistence and compatibility, accessibility, localization, security, and observability as
   applicable. Confirm that the implementation uses the platform's native APIs and follows the
   selected platform guidance (Apple HIG, Android/Material guidance, or React/web standards from
   the selected appendix).
4. Review performance and responsiveness explicitly: look for main-thread blocking, UI freezes,
   unnecessary repeated work, bottlenecks, memory or resource leaks, poor cancellation, and
   missing concurrency where concurrency is appropriate. Do not add concurrency mechanically when
   the operation must remain serialized or main-actor isolated.
5. If a required project specification is missing, stale, or contradictory, identify the gap and
   ask the human to confirm the intended rule before treating the implementation as excellent. Use
   `in_review` for that human decision, not `blocked`; after confirmation, write or update the
   specification or create the required follow-up task and link the evidence.
6. For every actionable finding, create a separate follow-up task in Ecelyo. Include the source
   pull request and review comment, evidence, recommended approach, red flags, explicit role,
   priority, `needsHumanReview`, technical details, and acceptance criteria. Keep follow-ups in
   the same project and tactic unless the human explicitly approves a different scope.
7. Preserve an executable dependency graph when adding follow-ups. Do not make a follow-up a child
   of the active QA task if the parent-task gate would prevent it from starting before QA finishes.
   Instead, place it as a prerequisite of QA with the appropriate existing predecessor as its
   parent, keep the graph acyclic, reread the graph, and verify the new ordering through Ecelyo.
8. Do not mark QA finished while actionable follow-ups, unresolved specification decisions, or
   review findings remain. If no findings remain, record the chain reviewed, pull requests checked,
   quality gates assessed, and concrete validation evidence in the QA closeout.

## Project and task-state gates

- Never claim or start a task belonging to a project whose name contains the word `IceBox` (case-insensitive). Exclude those tasks from selection and do not set them to `wip`.
- Use `blocked` only when the agent genuinely cannot proceed because of a concrete execution blocker, such as an inconvenient external constraint, a source-code conflict, an impossible or contradictory requirement, an unavailable dependency or access requirement, or another condition that requires resolution outside the agent's current control.
- When a task is genuinely blocked, update its Ecelyo description with a clear Markdown `## Blocker` section before or together with the state update. Record the concrete reason, relevant evidence, and the smallest required resolution; do not only write the reason in a progress message.
- Questions and permission requests are review gates, not blockers. Whenever progress is waiting for the human to answer a question, clarify scope, grant permission, or review/approve work, set the Ecelyo task state to `in review` and describe the exact question or requested decision. Do not set the task to `blocked` for any of these reasons.
- Reserve `blocked` for a concrete external impediment that prevents the task from moving forward and requires resolution outside the agent's control. Record the reason, evidence, and smallest required resolution in the task's `## Blocker` section.

## Stale tactics and tasks

A tactic or task is **stale** when:
1. It is not finished or closed (i.e. not in `finished`, `accomplished`, `archived`, or `closed` status/state); and
2. Its last update timestamp (`updatedAt`, or `createdAt` if never updated) was **2 days ago or more** relative to current time.

### Handling stale items

- **Stale tactics**: Unfinished tactics with no updates for 2 days or more indicate stalled initiatives, stranded worktrees, or obsolete goals. When auditing or selecting tactics, inspect stale tactics to verify whether they should be resumed, rescoped, or marked `finished`; if archival appears appropriate, record that as a human-owner follow-up and never archive the tactic yourself.
- **Stale tasks**: Unfinished tasks with no activity for 2 days or more (e.g. abandoned `wip` or `pending` tasks without active agent sessions) should be reviewed for stale premises before execution.
- **Verification before resumption**: Before claiming, resuming, or building upon a stale tactic or task, verify that its prerequisites, acceptance criteria, and target code remain valid against the latest `main` branch.


## Thread naming

Rename the live agent thread as soon as the execution unit is resolved and before beginning any
editing, worktree creation, or code execution. Use the exact project, tactic, and current task names
stored in Ecelyo. The base title format is:

```text
[Project name] (Tactic name) Current task name
```

Prefix the base title with the execution state. Apply the corresponding title immediately when the
thread's real status changes:

| Prefix | Meaning |
| --- | --- |
| `> ` | Work in progress: coding, thinking, running tests, or otherwise actively executing the task. |
| `= ` | Finished: the task or tactic is complete and there are no pending pull requests to be merged. |
| `~= ` | Almost finished: an exceptional tactic-level state where the work is complete enough to close but additional improvement tasks may still be added. |
| `X ` | Blocked: the agent cannot continue the task on its own because of a genuine external blocker. |
| `@ ` | Investigation: the agent is analysing and planning, not executing implementation work. |
| `@= ` | Investigation completed: the investigation produced a new set of tasks or tactics. |
| `? ` | In review: the thread is waiting for a human question, permission, clarification, approval, or review. |
| `# ` | Waiting to start: the agent is ready but is waiting for the user to start or authorize the task; it is neither blocked nor requesting information or review. |
| `__ ` | Nothing to do: the agent was asked to complete a task, but there was no actionable work. |

These are the complete supported prefixes. `@=` is the only defined composite prefix; do not invent
other prefixes or combine them. Update the prefix as soon as the thread's real status changes.

Apply `? ` immediately when the agent asks the human for information or requests review, even if
the Ecelyo state has not changed yet. Remove it as soon as the request is resolved by applying the
next accurate prefix. Use `@ ` or `@= ` for investigation work rather than `> ` when no
implementation is being executed.

At the start of work, once the task is claimed, use the active form:

```text
> [Project name] (Tactic name) Current task name
```

For a tactic-level execution thread, use only the project and tactic names. When the instruction is
to complete an entire tactic, or when no specific task has been selected yet, use this compact title
and keep it for the whole tactic run while processing child tasks sequentially:

```text
> [Project name] (Tactic name)
```

Do not append `Complete tactic`, a child-task name, an ID, or another suffix to a tactic-level title.
Task-level threads continue to use the current task name after the tactic name.

When the tactic reaches its completed state, rename the tactic-level thread immediately to the same
compact title with the finished prefix, for example `= [Project name] (Tactic name)`. Do this as part
of tactic closeout, before the final response; the tactic thread must not retain its active (`> `)
title after the tactic is finished.

When requesting information, clarification, permission, approval, or review from the human, use the
`? ` thread prefix and set the task state to `in review` while waiting. A request for a human decision
does not make the task `blocked`; reserve `X ` and `blocked` for a genuine external impediment.

While a required review is pending, start every human-facing message with `🙋‍♂️` and briefly remind
the reader which review is outstanding and what decision is needed. Include the relevant task or
pull-request link when available. Repeat the reminder in progress updates and closeouts until the
review is completed or explicitly waived. Once resolved, record the outcome and stop the reminder.

Do not add agent prefixes, IDs, or additional status labels. Use the active agent platform's
thread-title operation:
- In **Codex**: use Codex's thread-title tool.
- In **Antigravity**: update the `title` field in `~/.gemini/antigravity/annotations/<conversation-id>.pbtxt`.
- In **Claude**: update the session title via platform tooling when available.

This display title is separate from the Ecelyo `deeplinkUrl`, which must still point to the live
conversation in the task's `wip` update (e.g. `antigravity://conversations/<conversation-id>`,
`codex://threads/<thread-id>`, or `claude://agents/<agent-id>`). If the title cannot be changed,
report that limitation before execution rather than silently using a misleading title.

Examples:

```text
> [Papiplan] (Test-Host Crash Regression Fix) Fix PapiplanApp compile break and test-host persistence crash
X [Papiplan] (Test-Host Crash Regression Fix) Fix PapiplanApp compile break and test-host persistence crash
? [Papiplan] (Test-Host Crash Regression Fix) Fix PapiplanApp compile break and test-host persistence crash
= [Papiplan] (Test-Host Crash Regression Fix) Fix PapiplanApp compile break and test-host persistence crash
```

Before editing, update the selected task in one request using the real conversation URL:

```json
{
  "state": "wip",
  "deeplinkUrl": "<actual-live-conversation-url>",
  "agentTechnology": "GPT-6 Luna (High)",
  "description": "<existing task description plus the Agent model and effort section>"
}
```

`<actual-live-conversation-url>` is documentation notation only and must never be sent literally.
Use the actual model details and conversation URL obtained from the active platform. Never
substitute an app-navigation URL or another made-up value.

## Execution

### Permissions and worktree

- First classify whether the user asked to execute an Ecelyo task or explicitly asked for work without one. For an explicit no-task request (for example, a development-only build or local fix), do not query Satellite, require task identification, or create/update task state. Follow the repository's branch, worktree, validation, and delivery rules anyway. When an Ecelyo task is in scope, use its live record as the execution contract and synchronize state as required below.
- Before task-scoped file inspection or edits, confirm the repository root, its `AGENTS.md` instructions, the current branch/worktree, and the paths the environment allows you to write. Honor repository-specific worktree locations and branch naming. Where the repository requires isolation, create or reuse a dedicated non-main worktree and verify its path and branch before proceeding; never work around that rule by editing the primary checkout.
- Choose a worktree location that satisfies both repository instructions and the environment's writable-path rules. If the required location is outside writable paths, complete safe read-only discovery first, then request the narrow access needed for that exact path and operation. Do not silently substitute the primary worktree or relocate work into an unrelated directory. If the repository permits another location that is already writable, offer that as a narrower route.
- Keep generated build data isolated to the task worktree where practical, using an explicit worktree-specific Derived Data/results path for Xcode. Do not delete or overwrite shared/global build data or another task's worktree artifacts.

#### Permission escalation and rerouting

Before any action that needs new or higher permissions than the user has granted, stop and
explain the request before running or retrying the action. If an Ecelyo task exists, ask in its task
thread, use the `? ` prefix, and set `in_review` while waiting. For an explicit no-task workflow,
ask in the conversation and do not create task state just to record the permission gate. Keep the
request short but explicit:

```text
Permission: <exact capability, command, service, or path>
Why: <purpose and expected result>
Scope: <data/system affected and whether it is reversible>
Recommendation: <recommended choice and brief reason>
Decision: approve this scope, approve a narrower alternative, reroute to <suggested option>, or deny
```

The human must be able to accept or deny the exact permission and choose a safe reroute within the
same task. Do not broaden an approval, retry after denial, or substitute a different privileged
action silently. If denied, offer the smallest viable alternatives—read-only inspection, a narrower
path or command, a user-run step, another supported tool, or stopping the task—and record the
decision and selected route in the task. A permission decision is a review gate, not a blocker.

### Apple Distribution signing gate

- Never use an Apple Distribution identity during task execution unless the current task explicitly asks for Apple Distribution signing. A general request to build, test, validate, or prepare a change is not enough.
- Inspect wrappers for hidden signing steps before invoking them. If a required phase uses Apple Distribution and the task does not explicitly request it, skip that phase and report the exact validation gap; do not set an opt-in flag or invoke a lower-level signing command to bypass the gate.
- When a task explicitly requires Apple Distribution, the separate private-key approval rules still apply immediately before the signing operation. Task-level scope is not itself approval to access a private key or trigger a Keychain/SecurityAgent prompt.

### UI and device verification

- Never inspect, launch, click, or otherwise interact with the app that is already running on the
  user's Mac. In the Ecelyo environment, `/Applications/Ecelyo.app` is the user's TestFlight
  installation; treat any pre-existing Ecelyo window or process as that installation. It is never
  a task-verification target, even when its visible version appears relevant.
- Verify UI changes using a build produced from the task's own worktree. Keep that build isolated
  from TestFlight by using a distinct task-specific bundle identifier and an isolated app data
  container. Do not share or migrate the TestFlight app's container, preferences, documents, or
  synced data into the verification build. Prefer simulator-based verification where the task's
  platform and interaction allow it.
- Do not use verification to write to live external services or the user's real/synced data. Use
  isolated fixtures or a test account/environment when interaction requires persistence.
- If the host is locked, or a distinct build and isolated data environment cannot be established,
  stop before interacting with the running app. Record the concrete blocker and required next step
  in Ecelyo; resume only when safe isolated verification is available.

### Shared simulator and retry isolation

- Before attributing an iOS UI-test failure to app code, check whether another Xcode or XCUITest process is using the same simulator and inspect result attachments for a different app or session. Treat a run as contaminated when another runner is active or its captures show another app; do not change product code from that evidence alone.
- Never stop or signal another agent’s Xcode or simulator process. Wait for it to finish naturally, or use a separate available simulator matching the project’s configured device type and runtime. Record the selected simulator and keep the retry isolated from the shared destination.
- After a rebase or source change, use a fresh task-specific `-derivedDataPath` and rebuild with `test` or `build-for-testing` before retesting. Use `test-without-building` only when its runner was built from the exact current source revision.
- Inspect validation wrappers for signing side effects before invoking them. If the owner forbids Apple Distribution signing, do not invoke a helper that uses that identity or accesses its private keys. Run authorized no-sign checks when possible and record full-gate steps that remain unverified; a focused pass does not establish that the full gate passed.

### No execution that needs an unlocked Mac

The owner does not want runs that depend on an unlocked, interactive Mac session. By default every
validation and delivery step must work while the screen is locked and nobody is at the machine.

- Do not run anything that needs a live GUI session: macOS app-hosted tests (the test host is a GUI
  app and hangs while the screen is locked), macOS UI tests and XCUITest automation mode, anything
  that drives or screenshots the desktop, and anything that raises an authorization dialog.
- Prefer lock-safe alternatives: iPhone 17 and iPad Pro 13-inch (M5) simulator unit, snapshot, and
  UI tests; `build` or `build-for-testing` for macOS (compile-only); pure-logic unit tests; and
  code review. State plainly which macOS runtime checks were not run.
- Do not check the lock state in order to proceed opportunistically. Plan the work so it never
  needs it, and never ask the owner to unlock the Mac as a routine step.
- An exception is allowed only when the requirement is exceptional and no lock-safe alternative can
  satisfy it (for example, a macOS-only baseline that an acceptance criterion requires). Before
  running it, explain to the human why it is exceptional, what exactly will run, and what lock-safe
  options were rejected; set the task to `in_review` and use the `? ` thread prefix until the human
  agrees. Never treat an earlier approval as covering a later run.
- If a task's acceptance criteria can only be met with an unlocked-Mac execution, do not run it
  silently: record the gap in Ecelyo, finish everything else, and ask the human to either approve
  the exception or accept the criterion without that check.

## Product version-change gate

- Never change a product marketing or release version, including `MARKETING_VERSION`, `CFBundleShortVersionString`, semantic release metadata, or copied user-facing version references, without explicit written authorization from the product owner in the current task or conversation. The existence of an implementation task, or a request to build, release, fix, or prepare, is not authorization to change the product version.
- Every authorized version change must be isolated in a dedicated pull request whose purpose is the version bump and its directly coupled release metadata. Do not combine a version bump with feature implementation, bug fixes, refactors, or unrelated repository changes. Release notes may accompany the bump only when they belong to that dedicated versioned-release PR.
- Before editing a version, record the exact target version and the product owner's authorization in the PR description. If either the authorization or the dedicated PR is missing, leave the version unchanged and stop before committing or pushing version changes.
- Build-number changes are separate from product-version changes and must never be treated as implicit authorization for a version bump.

### Test requirement exceptions

Before merging, classify the actual diff rather than relying only on file extensions:

- An authorized version-only change is limited to the version metadata covered by the Product
  version-change gate, including an explicitly authorized build-number bump. A project or release
  metadata file changed only for that version value remains version-only.
- A documentation-only change contains only documentation, specifications, release notes, or other
  non-executable written content and does not change source code, tests, build behavior, project
  settings beyond the version-only exception, scripts, workflows, dependencies, or generated
  product assets.
- For an authorized version-only or documentation-only change, passing tests are not a prerequisite
  for merging. Tests may be skipped or left unrun, and a test failure alone does not block the merge.
  Record the skipped, unrun, or failed tests and the reason in the task and pull-request closeout.
- This exception does not waive diff review, applicable non-test validation (such as metadata,
  Markdown, or formatting checks), pull-request requirements, `needsHumanReview`, branch
  protections, or task-state synchronization. A failing required check that is not a test still
  blocks delivery.
- If the diff includes any behavior change, executable source, test change, runtime-affecting build
  or project setting, script, workflow, dependency, or generated product asset outside the narrow
  version-only exception, apply the normal project test gate before merging.

1. Confirm the destination project is not archived, the tactic is neither archived nor `accomplished`, and the task fits the tactic goal. A derived `finished` tactic is eligible for aligned new work and does not need manual reopening.
2. Resolve the assigned canonical branch slug and use a dedicated non-main worktree. The canonical
   name is `<system>_<project>_<tactic>`: lowercase each Ecelyo name, replace every run of
   non-alphanumeric characters with a single underscore, trim leading and trailing underscores, and
   join the three normalized names with underscores. Use the same name for the branch and the
   worktree directory basename. Inspect existing branches and worktrees during setup. If either
   name collides with an unrelated branch or worktree, append `_2`, then `_3`, and so on to both
   names until they are available. Leave existing worktrees and branches untouched. Rename only
   the dedicated worktree and its task branch if needed, and verify that the checked-out branch
   matches the directory basename before implementation. If the name changed, update the task's
   `branch` field in Ecelyo and read it back to verify the assignment.
3. Read only the named source, tests, scripts, and specifications needed for the task.
4. Implement within scope and preserve unrelated user changes.
5. Run the narrowest sufficient validation first, then the required project gate.
6. Verify every acceptance criterion with concrete evidence.

## Timing and effort tracking

Track timing and effort at the task level so completed work can be compared with similar tasks:

- Immediately after the task passes its readiness gates and is moved to `wip`, record the
  implementation start as `Implementation started: YYYY-MM-DD HH:MM (CET, UTC+01:00)`, before
  editing, worktree operations, or code execution. Do not use the task creation time or a later
  status-update time as the implementation start.
- At closeout, record `Implementation ended: YYYY-MM-DD HH:MM (CET, UTC+01:00)` and calculate
  `Elapsed implementation time: <human-readable duration>` from the recorded start and end. The
  end timestamp includes the end date and must be captured when the final summary is written.
- Preserve the original start time when work is paused and resumed. If the duration includes time
  waiting for human input or review, label it as wall-clock elapsed time; do not reset the start
  time or imply that waiting was active implementation time.
- Classify effort independently from elapsed time using one stable scale: `Trivial`, `Low`,
  `Medium`, `High`, or `Complex`:
  - `Trivial`: isolated documentation or configuration, or a tiny change with minimal validation.
  - `Low`: a small, well-bounded change in one surface with straightforward validation.
  - `Medium`: several files or surfaces, moderate integration, or non-trivial tests.
  - `High`: cross-cutting work, multiple validation gates, significant coordination or risk, or
    external review.
  - `Complex`: substantial uncertainty, difficult dependencies, multiple systems, or a broad or
    fragile change.
- Choose the effort level from scope, uncertainty, coordination, and validation needs rather than
  duration alone. Include a brief rationale after the effort level in every final task summary.

## Pull request and closeout

Default delivery is one focused commit and one pull request per task, or one shared delivery for a
joint-execution group. Push the task branch, inspect
all review comments, address actionable feedback, and merge according to the task's Ecelyo
`needsHumanReview` field and project policy, never priority alone.
Do not mark a task finished merely because code or a pull request exists.

When merging, use a concise, human-readable merge commit subject that describes the user-facing
change. If the branch is explicitly aimed at one platform, prefix the subject with that platform
in square brackets; otherwise do not add a platform prefix. For example, use `Enable paid
features` for a platform-agnostic branch and `[iOS] Add two widgets` for an iOS-specific branch.
Do not infer a platform from changed files when the branch has no explicit platform target.

Immediately after the pull request is opened and its canonical URL is available, register it on the
same Ecelyo task before inspecting review comments, requesting human review, or doing other
follow-up work. Use the MCP `update_task` tool with the task ID and these fields:

```json
{
  "pullRequestUrl": "<canonical-pull-request-url>",
  "pullRequestState": "open"
}
```

Then read the task through MCP `get_task` and verify that both pull-request fields were persisted. If registration
fails, do not continue as though the task were synchronized: retry the supported task update, and if
the server still rejects or cannot persist the PR, record that exact synchronization blocker in the
task description and use the appropriate task state.

After merge, remove the dedicated worktree and associated branches when permitted, verify cleanup,
then update Ecelyo with MCP `update_task` and `state: "finished"`. Before removing an Xcode
worktree, apply the Xcode Derived Data cleanup rule below. If a genuine execution blocker prevents
completion, update the task description with the blocker reason and set its state to `blocked`; do
not claim completion. If only human inspection, approval, or a decision remains, set the state to
`in review` instead of `blocked`.

### Stop handoff

Whenever active work stops—because it is finished, blocked, in review, waiting, or has no
actionable work—include this compact handoff in the next human-facing update:

```text
Why: <short reason>
When: <right after or before what>
What: <minimum needed to continue>; options: <suggested option(s)>
```

Keep each field to one short sentence. State the exact transition or adjacent action in `When`.
For a finished task, write `What: Nothing required; options: continue with the next eligible task
or stop.` For a gate that needs human action, give the smallest useful alternatives, such as
`approve` or `request changes`, or `provide access` or `change scope`.

### Xcode worktree cleanup

- If the dedicated worktree contains an Xcode project or workspace (`.xcodeproj` or `.xcworkspace`),
  identify the exact Derived Data directory used by that worktree and delete it at closeout, before
  removing the worktree or marking the task `finished`. Prefer running Xcode commands with an
  explicit worktree-specific `-derivedDataPath` so the path is unambiguous and safe to remove.
- Delete only the verified Derived Data directory associated with the current worktree. Never delete
  the global `~/Library/Developer/Xcode/DerivedData` directory wholesale, and never remove data
  belonging to another worktree or task.
- Verify that the exact path no longer exists and report the cleanup evidence in the closeout. If no
  Derived Data was produced, verify that it is absent and report the cleanup as clean. If the path
  cannot be identified safely, preserve the data, record the exact cleanup blocker, and do not mark
  the task `finished`.

Every task execution summary must end with one `Task Closeout` Markdown table using this exact
row order and these row titles:

| Task closeout field | Task 1 | Task 2 |
| --- | --- | --- |
| Project | <project name> (<project ID>) | <project name> (<project ID>) |
| Tactic | <tactic name> (<tactic ID>) | <tactic name> (<tactic ID>) |
| Task | <exact task title> (<task ID>) | <exact task title> (<task ID>) |
| Pull request | <URL> (<merged, open, or not created; reason if not created)> | <URL> (<merged, open, or not created; reason if not created)> |
| Branch | <branch name> (commit <full or short SHA>) | <branch name> (commit <full or short SHA>) |
| Worktree | <removed/clean, or retained path and exact reason> | <removed/clean, or retained path and exact reason> |
| Task status | **FINISHED**, **IN REVIEW**, or **BLOCKED** | **FINISHED**, **IN REVIEW**, or **BLOCKED** |

Use exactly one task column for each task claimed in the run. For a single task, show one task
column; for multiple claimed tasks, show one column per task, with all tasks in the same table.
Never use a generic batch column or omit a claimed task. Omit unused task columns from the rendered
table. Put verified Ecelyo task and tactic navigation deeplinks in their respective `Task` and
`Tactic` cells, as Markdown links on the title/name; these are app-navigation links, not the live
conversation `deeplinkUrl`. Never fabricate them. If a link is unavailable, state `Link unavailable`
and the reason in that cell.

The `Pull request` cell must state the canonical URL and exact state. If none was created, write
`not created` with the reason. The `Branch` cell must include a concrete branch and commit SHA, or
`N/A` with the reason if no branch was created. The `Worktree` cell must say `removed/clean` or give
the retained path and exact cleanup reason. Use `**BLOCKED**` only for a genuine execution blocker;
when human review is the only remaining gate, use `**IN REVIEW**`. `**FINISHED**` is valid only after
all completion and cleanup gates pass.

Keep the summary date, implementation start and end timestamps, elapsed duration, effort and brief
rationale, acceptance-criteria evidence, validation results, and remaining gates immediately before
the table. Tactic completion summaries must also end with this same table format, with one column
for each task claimed during the tactic run. Use `task-manager-assistant` to make the explanation
human-readable, add relevant artifact links and visuals when useful, and name the owner and next
action for any unresolved execution blocker.

Every summary of work done, including the final task closeout and any tactic completion summary,
must include the date on which the summary was created in CET. Start the summary with exactly:
`Summary created: YYYY-MM-DD (CET, UTC+01:00)`. Use the current date at the moment the summary is
written, not a task, commit, or status-update date and not the agent's local timezone.
The final task summary and any tactic completion summary must also include the implementation
start timestamp, implementation end timestamp, elapsed implementation time, effort with its brief
rationale, and the verified Ecelyo task and tactic navigation deeplinks, using the formats defined
in `Timing and effort tracking`.

When a tactic reaches its completed (`finished`) state, also include a clearly labeled tactic
completion summary. Agents may mark a completed tactic as `finished` using MCP `update_tactic`
with `status: "finished"` or use `accomplished` when the active workflow
explicitly requires that completed state and all tasks are resolved. Agents are explicitly forbidden
from archiving, closing, deleting, or otherwise hiding tactics. Accomplishing a tactic and archiving
it are distinct operations; archival remains a human-owned lifecycle action. A finished current-week
Maintenance tactic may be reopened or reused when additional work arrives during the same week.
The summary must contain the same `Task Closeout` table defined above, with one column for each task
claimed during the tactic run. Keep timing, effort, validation, acceptance-criteria evidence, and
remaining work in the text immediately before the table.

Use this shape:

| Task closeout field | Task 1 | Task 2 |
| --- | --- | --- |
| Project | <project name> (<project ID>) | <project name> (<project ID>) |
| Tactic | <tactic name> (<tactic ID>) | <tactic name> (<tactic ID>) |
| Task | [<task title> (<task ID>)](<verified Ecelyo task deeplink>) | [<task title> (<task ID>)](<verified Ecelyo task deeplink>) |
| Pull request | <URL> (<merged, open, or not created; reason if not created)> | <URL> (<merged, open, or not created; reason if not created)> |
| Branch | <branch name> (commit <SHA>) | <branch name> (commit <SHA>) |
| Worktree | <removed/clean, or retained path and exact reason> | <removed/clean, or retained path and exact reason> |
| Task status | **FINISHED**, **IN REVIEW**, or **BLOCKED** | **FINISHED**, **IN REVIEW**, or **BLOCKED** |

Before the table, identify any remaining unresolved tasks or gates and give a brief summary of what
was completed and what remains; explicitly say when nothing remains. The `Task Closeout` table is
the final element of the summary.

## Batch mode

For an explicitly requested batch, execute tasks sequentially unless the joint-execution rule applies.
Preserve the presented chain order for independent groups;
within the currently eligible tasks, resolve the tasks least likely to require human intervention
first and leave likely review or decision tasks for later whenever the chain permits it. Refresh
Ecelyo after each completion, claim only the assessed group, and stop when a task is unavailable,
blocked, fails validation, or cannot complete its delivery and cleanup gates.
