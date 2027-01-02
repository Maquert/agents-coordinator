---
name: task-processor
description: "Capture raw requests as implementation-ready Ecelyo backlog tasks without implementing them. Use when a prompt starts with 'New task:' or when the user explicitly requests backlog intake."
---

# Task Processor

Use this skill for backlog intake only. Do not implement the captured work in the same turn unless
the user explicitly requests both intake and implementation.

When intake requires clarification or a human-facing report, also load `task-manager-assistant`.
Name the captured task by title and ID (never ID alone), include its project and tactic names and
IDs, document any assumptions or answers in the Ecelyo record, and provide a direct task link when
the server supplies one.

Ecelyo is the only task store. Read and write projects, tactics, tasks, and acceptance criteria
through the live Ecelyo Satellite. Do not create a parallel local task record or repository mirror.

## Official source retrieval contract

Before intake for a design or implementation task, identify its actual platform and framework, then
consult only the matching appendix in the [Platform RAG Appendixes](../platform-sources.md). These
appendixes are conditional references, not a requirement to load every platform's documentation.
Use the provided live documentation sources at intake time; do not treat the appendix as a
substitute for reading the linked source pages.

At intake:

1. Identify every target platform, framework, and capability in scope, including compatibility
   targets for shared or universal implementations.
2. Select the applicable official sources from the matching appendix and record a direct URL, the planned
   phase (`definition`, `design`, `implementation`, or `validation`), and the decision or question
   each source is expected to answer.
3. Add the source list under `## Technical details` as a `### Official sources` subsection. Include
   the platform HIG or official design system for UI work before implementation is considered
   ready. For a universal Apple view, include every supported platform HIG; for example, an iOS and
   macOS SwiftUI view requires both the iOS and macOS HIG plus SwiftUI and any exact UIKit/AppKit
   API documentation that implementation may use. For Android, select the Kotlin and Android
   sources that match whether the task uses Compose, Views, or another Android API. For React,
   select React plus the repository's actual framework/build tool, browser standards, and
   accessibility sources as applicable.
4. Add a numbered requirement and matching acceptance criterion that the definition/design phase
   consults the listed design sources and that implementation/validation consults the listed API,
   compatibility, accessibility, testing, or release sources as applicable. Record unresolved or
   contradictory source guidance as a human decision gate; never invent an API or claim a source
   was consulted when it was not.

The executor must preserve this source list, consult it in real time, and expand it with exact topic
pages when the implementation reveals a narrower API, platform behavior, compatibility condition,
or validation requirement. If the task targets a platform outside the available appendixes, ask the
human before registering or planning platform-specific implementation work.

## Definition, execution, review

Structure tactics around the DER cycle. The first task defines the bounded goal and removes
ambiguity, implementation tasks execute the agreed work, and the final main QA task coordinates
review of the integrated result.

- Definition tasks document requirements, expected behavior, specifications, design drafts or
  diagrams, acceptance criteria, and validation. Assign the appropriate Product Manager or Product
  Designer role. Definition agents may write documentation and create draft visuals. They do not
  implement product changes. Ask the human when a material decision is unclear. Once definition is
  complete, refine the implementation tasks with the decisions and evidence gathered.
- Execution tasks contain clear, testable work that can proceed autonomously. Assign code
  implementation to a senior technical role with the relevant platform and domain skills. Include an
  acceptance criterion to inspect the resulting code for obsolete, redundant, or unused code exposed
  by the change. Remove safe cleanup within scope and create a scoped follow-up task for worthwhile
  cleanup outside it, with a connection to the tactic goal.
- The main QA task reviews the full tactic and creates specialist review tasks for the areas actually
  affected. Include this coordination and the specialist responsibilities in its acceptance criteria.
  Assign each review to the relevant role and name the skills it must load. For example, use
  `Product Designer` for design and screenshot review, and a senior technical role with the relevant
  platform and domain skills for code review. If the work involves iCloud, name the applicable
  `icloud-persistence` or `icloud-sync` skill, or both when needed. Inspect available skills for other
  domains and include the relevant ones in each task's technical details.
- For visual review, require screenshots that clearly show the relevant screens, states, and details
  at useful sizes for comparison with the approved designs. The designer must request or produce
  improved screenshots when the evidence is inadequate and seek human approval of the final design.
  Give specialist tasks explicit acceptance criteria and `needsHumanReview` values for actual human
  decisions. Keep dependencies executable so specialist reviews can finish before the main QA closes.

## Ecelyo Satellite access

Never use a restricted sandbox to talk to Ecelyo Satellite. When the agent is sandboxed, every
Ecelyo operation must run through the approved host context or another explicitly authorized route
outside the sandbox, including Bonjour discovery, the initial `GET /` health check, MCP handshake and
calls, REST fallback calls, task reads, and task or acceptance-criteria mutations. Do not try the
request inside the sandbox first, interpret a sandbox network failure as evidence that Satellite is
offline, or use a cached IP, browser, second shell, or UI as a workaround. Follow `ecelyo-satellite`
runtime preflight to verify that the selected route reaches the Mac running Satellite. If the
authorized outside-sandbox route cannot be verified or is denied, stop intake and report the runtime
or permission gate; do not create local task records or continue with incomplete synchronization.

## Important message markers

Make important human-facing intake messages immediately scannable by placing a concise emoji marker
at the start of the message. Keep the marker separate from the task title and do not use it as a
replacement for Ecelyo task states or thread prefixes:

- Start with `⚠️❓` when no Ecelyo task has been registered yet and human confirmation is required
  before choosing the destination, target version, scope, or another intake decision. State plainly
  that the task is not registered and what confirmation is needed. Example: `⚠️❓ Task not
  registered — waiting for human confirmation of the target version.`
- Start with `⚠️` for an important intake warning, missing required capability, or genuine blocker.
- Start with `✅` when intake has been completed and the task record, acceptance criteria, and
  applicable attachments have been persisted and verified.
- Use `ℹ️` for important context that does not require a decision or action.

Do not claim that a task exists, is ready, or has been registered while using `⚠️❓` to wait for
confirmation. Once the task is registered, use its actual Ecelyo state and the required thread
prefix for any later review or question.

## New task prompt

When the first non-whitespace text is `New task:` (case-insensitive):

1. Remove only the prefix and treat the remainder as the raw task.
2. Normalize the request into a concise title.
3. Check Ecelyo for an equivalent existing task before creating a duplicate.
4. Resolve an eligible project and tactic. A project is eligible when it is not archived. A tactic
   may be active, completed, or archived when its persisted goal clearly matches the new requirement;
   follow the reopen/restore rules below before adding work. Determine the restored tactic's target
   version as part of this resolution; if it is not explicit or reliably inferable, ask the user
   what target version to use before restoring or attaching the task. Infer assignments only when
   the context makes them reliable; otherwise ask the user.
5. Create the task in Ecelyo with state `pending`, an explicit branch slug, an explicit priority, and
   an explicit `agentRole`, and an explicit boolean `needsHumanReview` value (shown as “needs
   review” in Ecelyo). Determine this value from the actual review or decision gate required by the
   task, independently of its priority; if the requirement is ambiguous, ask before creating it.
   Set a due date only when the source or project policy requires one; for a bug or `Critical` task
   without an explicit due date, use the current calendar date plus 2 calendar days.
6. Add every acceptance criterion through Ecelyo's acceptance-criteria endpoint.
7. Inventory any images attached to the source request, map each image to every created task it
   supports, and apply the attached-image rules below before reporting intake complete.
8. Stop after intake; do not begin execution.

## Direct intake

For any explicit backlog-intake request:

1. Verify Ecelyo connectivity with `GET /`.
2. Read systems, projects, tactics, and the relevant task queue before assigning work.
3. Check the destination project is not archived and the task fits the destination tactic's
   persisted goal. A derived `finished` tactic may be reused directly when it fits; an
   `accomplished` or archived tactic may be reused only after the reopen/restore rules below
   succeed. Resolve and verify the target version before attaching the task. Do not reject a tactic
   merely because its derived status is `finished`; adding pending work may make it `ready` again.
4. If the user requests a new project or tactic, create it in Ecelyo under the active system with a clear title and objective.
5. Preserve an explicit due date supplied by the source or required by project policy. For a bug or
   `Critical` task without an explicit due date, use the current calendar date plus 2 calendar days
   and store the result explicitly as an ISO-8601 `dueDate` value. Do not invent a due date for
   other tasks solely from their intake batch size. Determine and persist `needsHumanReview` from
   the task's actual human review or decision gate, independently of priority; do not infer it from
   `High` or `Critical` priority.
6. Write the task description as Markdown only, using these headings in this order:
   - `## Summary` — the goal, current behavior, desired behavior, and non-goals.
   - `## Requirements` — numbered, testable requirements; use the same numbered criteria stored in Ecelyo.
   - `## Technical details` — affected files, modules, APIs, UI surfaces, constraints, compatibility requirements, dependencies, and ordering.
   - `## Blockers` — known blockers, or `None identified.` when there are no blockers.
   - `## Validation` — the validation plan and test coverage expected.
   Do not write descriptions as unstructured prose or plain-text labels. Keep all formatting valid Markdown.
   - Treat `## Technical details` as an implementation contract, not a generic summary. Before
     finalizing it, use all relevant knowledge available from the request, repository instructions,
     existing source, specifications, established patterns, and applicable skills. Read the
     relevant files and load the relevant skills as needed; do not implement product changes during
     intake.
   - Make the technical contract actionable by documenting, when applicable:
     - the recommended and most correct approach, including the intended architecture, data/state
       flow, implementation order, and the existing abstractions or patterns to reuse;
     - the exact files, modules, types, APIs, endpoints, commands, platform surfaces, dependencies,
       and compatibility constraints that are known to be in scope;
     - allowed implementation choices and explicit boundaries, including what may be changed,
       added, migrated, mocked, or reused;
     - red flags and approaches to avoid, such as guessed APIs or endpoints, deprecated APIs,
       duplicated platform logic, secret exposure, live-data mutation, unsafe migrations, unbounded
       scope, or validation that cannot prove the requirement;
     - important edge cases, failure behavior, concurrency or persistence concerns, accessibility
       and localization requirements, and the evidence the executing agent must produce.
   - Prefer canonical repository APIs, services, components, scripts, and test helpers over new
     parallel mechanisms. Name the canonical API or pattern when it is known and explain why it is
     preferred when the choice is non-obvious.
   - Clearly distinguish verified facts from recommendations, assumptions, and open questions.
     Never fabricate a file, type, API, endpoint, capability, or compatibility claim. If a missing
     detail would materially change implementation or validation, record it as an open question in
     `## Blockers` or `## Technical details` and ask the human instead of guessing.
7. Create one Ecelyo acceptance-criteria record per numbered criterion with `POST /tasks/{taskId}/acceptance-criteria` and `{"text":"..."}`.
8. For the main QA task, require analysis of the tactic, its full dependency chain and all associated
   pull requests. Identify the affected areas and create specialist QA tasks with the roles, skills,
   evidence and acceptance criteria needed for each. Include functional tests and regression coverage
   where applicable. For bugs, require a regression test unless technical infeasibility is documented.
   Require the coordinator to collect review findings, create implementation
   follow-ups for actionable issues, and verify specialist results before closing the tactic.
   Specialist reviews and fixes must have completed predecessors so they can start before main QA
   finishes. Include links, priority, `needsHumanReview`, technical details and acceptance criteria
   on follow-ups. For missing or contradictory specifications, ask the human and use `in_review`
   while awaiting the decision.
9. Use `Trivial` when no priority is supplied and no stronger project rule applies.
10. Use an agent role that reflects the captured work, such as `Product Manager`, `Developer`, `QA`, `Localization Team`, or `Product Designer`.
11. Report the created project, tactic, task, priority, role, `needsHumanReview` value, branch slug,
   due date, acceptance-criteria count, official-source count with phase grouping, and attached-image
   count. Use `task-manager-assistant` to make the report actionable and to call out any human
   decision still needed.

### Attached images

- Treat an image attached to the source request, or explicitly identified as task context, as a
  task artifact rather than as disposable conversation context. Attach every applicable image to
  every created task it supports, including each relevant task in a complete tactic package.
- Before creating tasks, inventory the available images and determine which task or tasks each one
  supports. Use the image's purpose and any provided caption, annotation, filename, or description;
  do not attach unrelated images merely because they were present in the conversation.
- Create each task first, then persist each mapped image as a task-owned render attachment through
  Ecelyo's supported attachment route (`POST /render-attachments`) with `ownerKind: "task"` and the
  new task ID. Preserve the original image data and all available image description or metadata so
  agents can inspect the same screenshot or drawing while executing the task.
- After every attachment mutation, read the task or its attachment list and verify that the image
  is present under the intended task. Do not report intake complete until all applicable mappings
  have been verified.
- Do not create an attachment when no image applies to the task. If an applicable image cannot be
  persisted because the attachment capability is unavailable or fails, record the exact blocker in
  the task and report it with the affected image and task; never silently discard the image.

### Product Manager and Product Designer ambiguity gate

For any task with `agentRole: Product Manager` or `agentRole: Product Designer`:

- Include this explicit decision gate in the Markdown description, under `## Blockers` or `## Validation`: `If any requirement, product decision, visual detail, measurement, ownership, or acceptance detail is ambiguous or uncertain, ask the human what to do before proceeding and record the answer in Ecelyo.`
- Add a dedicated acceptance criterion with the same check: `Any ambiguity or doubt is raised to the human before proceeding and the answer is recorded in Ecelyo; if no human clarification is needed, mark this criterion completed.`
- Create that criterion with `isCompleted: true` when intake finds no ambiguity requiring human input. Otherwise create it with `isCompleted: false`, identify the open question in the task, and do not treat the task as ready for execution until the human answer is recorded.

### Product design specification gate

For any task that adds a product capability, introduces a new feature, changes layout, or changes
product functionality:

- Ensure the task plan includes Product Design work to update the existing product specification or
  create a new specification for the current task before implementation is considered complete.
- In the task's `## Technical details`, identify the specification to update or the new
  specification to create, its expected contents, and how implementation and QA will consume it.
- Add a dedicated acceptance criterion through Ecelyo with this meaning: `The current product
  specification is updated or a new specification is added for this task, covering the intended
  behavior and design details needed by implementation and QA.`
- Mark that criterion incomplete until the Product Designer's specification change is available.
  If the task has no product-design impact, do not add this criterion.

### Reopen or restore a matching tactic

During tactic resolution, search completed and archived tactics as well as active tactics. Reuse a
derived `finished`, `accomplished`, or archived tactic only when all of these conditions hold:

- its persisted Markdown objective clearly contains the new requirement and the work remains within
  the same system, project, and tactical arc;
- the owning project is not archived and the tactic is not permanently deleted or otherwise marked
  non-restorable;
- no active tactic is a better, more coherent destination; and
- reopening or restoring it will not mix unrelated work into the tactic;
- its target version is explicit or can be determined without guessing.

For a derived `finished` tactic, no lifecycle mutation is needed: reread it and verify that it still
accepts new tasks. For an `accomplished` or archived tactic, use Ecelyo's supported canonical reopen
or restore mutation for the exact tactic. If the new requirement belongs to a different target
version, it is acceptable to update the tactic's target-version metadata during this restoration.
Use the version field and mutation shape supported by Ecelyo; do not invent an endpoint or field
name, or simulate restoration by creating a duplicate tactic. If the target version is missing or
ambiguous, ask: `What target version should this restored tactic use?` before changing lifecycle
state. After any reopen, restore, or version update, reread the tactic and verify its active state,
target version, and acceptance of new tasks before creating or attaching any task. Report every
reopen, restore, and target-version change. If the server does not expose a required operation,
record the missing capability under `local server improvements` and stop or ask the human for the
supported lifecycle action; do not silently attach work to a completed or archived tactic. If the
lifecycle action is explicitly human-owned or ambiguous, use the human review gate instead of
assuming permission.

## Complete tactic requests

Start each user-facing tactic description with a `## Release notes` section before the objective.
Briefly describe the outcome from the user's perspective in plain language. Keep implementation
details in the sections below. Omit the section for purely technical tactics with no user-facing
outcome. Preserve or refresh it when the tactic's scope changes.

When a user refers to the Ecelyo app, Satellite, or methodology and asks to create a tactic, create the complete tactic package in Ecelyo: a non-empty Markdown description/objective, an explicit priority, one initial parent task, one final QA task, and only the necessary middle tasks. Give every task an explicit `agentRole`, acceptance criteria, and ordering/parent relationships that support the tactic goal. Do not report success after creating only the tactic record. If Ecelyo Satellite cannot persist tactic priority or another required field, record the missing capability under `local server improvements` instead of silently omitting it.

When the final QA task and all required work are finished, mark the tactic `accomplished`, Ecelyo's canonical completed status. Never archive it; archiving belongs to the human owner.

### Test-improvement tactic naming

When a tactic's primary goal is improving tests, test coverage, fixtures, snapshots, regression protection, test determinism, or test infrastructure, name the tactic with the exact `Test - <concise outcome>` prefix. For example: `Test - Add fixtures to task view`.

Use this prefix only when test improvement is the tactic's main focus. An implementation or UI tactic that merely includes validation work keeps its product-focused name.

### UI tactic design gate

For any tactic involving UI, visual design, layout, interaction design, screenshots, or renders:

1. Include a dedicated Design task with `agentRole: Product Designer` before every implementation task. Use the required initial parent task as this Design task when possible; if a separate coordination parent is necessary, place the Design task immediately after it and still before all implementation tasks.
2. Make the Design task document the new renders and the exact implementation specification, including the relevant states, dimensions, tokens, assets, copy, platform or device variants, and acceptance criteria. The renders and specification must be committed and merged before implementation begins.
3. Treat the merged design task as the implementation gate: implementation tasks must follow that one exact specification and must not start while the required renders or specification are unmerged.
4. Set `needsHumanReview: true` on the Design task by default and normally require a human to approve the merged renders/specification before implementation begins. Record the approval in the task; if human approval is explicitly waived for a simple case, record that waiver instead.
5. Implementation tasks may set `needsHumanReview: false` when human review is not needed for that implementation task. Do not infer this setting for the Design task or use it to bypass the design gate.

For a UI tactic, report the Design task, the merged renders/specification, the human approval or explicit waiver, and each implementation task's `needsHumanReview` setting as part of intake.

### Xcode worktree cleanup contract

When a task targets an Xcode project or workspace and execution is expected to use a dedicated
worktree, include the cleanup requirement in the task's `## Technical details` or `## Validation`:

- The executing agent must use or identify a worktree-specific Xcode Derived Data directory and
  delete that exact directory after validation and delivery, before removing the worktree or
  marking the task `finished`.
- The task must never instruct an agent to delete the global Xcode Derived Data directory or build
  data belonging to another worktree. If the exact path cannot be identified safely, the agent must
  report the cleanup blocker instead of claiming completion.

## Required task contract

Every task must have an eligible project and tactic, a non-empty goal, an explicit role, an explicit
`needsHumanReview` value, a canonical lowercase branch slug without an agent prefix,
and testable acceptance criteria. The review value is independent of priority. A due date is
required only when supplied by the source, required by project policy, or automatically applicable
to a bug or `Critical` task under the intake rule above. Use
`Unknown` or `TBD` only when the source genuinely does not provide the information. If a missing
detail would materially change implementation or validation, ask instead of guessing.

Build the branch slug as `<system>-<project>-<tactic>` using the exact Ecelyo names, such as
`ecelyo_app-mission_control-mission_control_redesign`. Lowercase each name, replace each run of
non-alphanumeric characters with one underscore, and trim leading and trailing underscores, then join
the three names with hyphens. Store this slug on the task. The executor names the branch
`<agent>/<slug>` and the worktree directory `<slug>`. If an unrelated branch or worktree already uses
it, the executor adds the same `_2`, `_3`, or subsequent available suffix to both names and keeps the
task's branch assignment aligned. Intake does not create worktrees.

Keep tactic structure coherent. Link task relationships only when they represent a real prerequisite
or ordering constraint, and keep one clear starting point and one clear completion point when the
tactic contains multiple tasks.

## Output

Report:

- Created project and tactic, including their Ecelyo IDs
- Created task title and Ecelyo ID
- Priority, role, branch slug, and acceptance-criteria count
- Official sources, grouped by definition/design, implementation, and validation phase
- Attached-image count, when applicable
- Image-to-task attachment mapping and verification result, when images are supplied
- Any skipped duplicate or blocker

Do not modify product code during intake.
