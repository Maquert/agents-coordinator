---
name: ecelyo-methodology
description: Apply the Ecelyo way of work as a task-system philosophy. Use when agents or humans need guidance on how to select work, structure tactics, prioritize completion, limit work in progress, keep archived projects and accomplished tactics closed to new work, and coordinate execution through Ecelyo. Ecelyo is the sole system of record. Use together with `ecelyo-satellite` when actual task state must be read or updated.
---

# Ecelyo Methodology

Use this skill when the task is not only about calling Ecelyo Satellite, but about following the Ecelyo way of work.

This skill defines the working philosophy.
The companion skill `ecelyo-satellite` defines how to connect to Ecelyo Satellite and update live task state.

If the workflow requires reading or mutating task state, load `ecelyo-satellite` as well.

## Core Idea

Ecelyo is a completion-first task system.

The point is not to accumulate tasks in progress.
The point is to keep tactics coherent, move work visibly, and finish things.

## Foundational Model

Ecelyo organises work as:

```text
System → Project → Tactic → Task
```

- A **system** represents the deliverable or product being built.
- A **project** represents a responsibility domain within that system. It may align with a team, but it is not defined by team membership.
- A **tactic** represents one bounded strategy with one explicit, persisted goal and one coherent end task.
- A **task** represents an executable action within a tactic.

Every element has exactly one parent: a task belongs to one tactic, a tactic to one project, and a project to one system. This restriction is intentional. Ecelyo prefers explicit structure over unlimited flexibility because a narrower model reduces cognitive load, ambiguity, and coordination cost.

Ideas may originate anywhere and be captured at any time, but capture and execution are different processes. Execution is completion-first: existing work should be finished before new work is opened unless an explicit priority decision changes the plan.

Execution should emerge from the workflow rather than repeated decisions during execution. Tactics should remain small enough to reach closure and renew the system's capacity to absorb new work. Tasks form a directed flow: sequential execution is the default, while parallelism appears only when the task graph explicitly branches into independent child tasks.

## Mandatory Rules

1. Ecelyo, meaning the Ecelyo system and its board wherever it is surfaced, is the **sole** source of truth for tracked work. Do not create local task-record files as a parallel or backup record. If repository instructions describe another task store, treat them as stale and flag the conflict to the user rather than following them.
2. No task work may proceed without a working Ecelyo Satellite connection. If the service is down, stop and ask the user to start it — do not use local files as a substitute.
3. Every tactic must have one explicit, non-empty goal persisted as a tactic property. All tasks assigned to the tactic must align with that goal and contribute to the tactic's coherent end task; if that alignment cannot be explained, create or refine a different tactic instead of assigning the task.
4. Tactics are not buckets. When work does not share that goal or end task, create a new tactic instead of adding clutter.
5. Scoped tactics are better than massive tactics. When in doubt, create a new tactic.
6. Completion beats parallelism. Agents should prefer finishing work over opening more work.
7. An agent must not hold two tasks in progress at the same time as a normal working state.
8. If an agent already has more than one task in progress, its main priority is to find the simplest and quickest one to finish, finish it, and only then continue with another one.
9. When choosing between several valid next steps, prefer the one that reduces WIP and increases clarity.
10. Task state must be updated promptly when reality changes so the system stays trustworthy.
11. Every Ecelyo task must have an explicit `agentRole`; do not leave task ownership semantics implicit.
12. Archived projects and `accomplished` tactics must never receive new tasks. A tactic with derived status `finished` is not closed: it remains eligible for new work when the task fits its persisted goal, and the new pending task may make the tactic `ready` again. Before creating or reassigning a task, verify that the project is not archived and the tactic is neither archived nor accomplished. Never silently restore an accomplished tactic.
13. Right before beginning execution, worktree creation, or coding for any task, the agent MUST explicitly present a Markdown table identifying the task (ID, Name/Title, Project Name/ID, Tactic Name/ID) to the user.
14. When a task adds a product capability, introduces a new feature, changes layout, or changes
    product functionality, Product Design must update the existing specification or add a new
    specification for that task. The agent creating the task must add a dedicated, testable
    acceptance criterion requiring that specification update or addition before the task is
    considered complete.

## Complete Tactic Creation

When a user refers to the Ecelyo app, server, or methodology and asks to create a tactic, treat it as a request for the complete tactic package, not an empty tactic record. Create or persist:

- a non-empty Markdown description/objective;
- an explicit tactic priority;
- one initial parent task;
- one final QA task; and
- only the necessary middle tasks, each with an explicit `agentRole`, acceptance criteria, and relationships/order that support the tactic goal.

The initial parent task establishes the tactic's scope and the final QA task verifies the delivered outcome and closes the tactical arc. Do not report the tactic as created until its required tasks exist. If Ecelyo Satellite cannot persist tactic priority or another required part of this package, treat that as a missing service capability and record the follow-up under Ecelyo's `local server improvements` tactic rather than silently omitting it.

When all required work and final QA are complete, mark the tactic with Ecelyo's canonical completed status, `accomplished`. Never archive the tactic after completion; archiving is reserved for the human owner.

At tactic closeout, give the human a compact visibility report: a Markdown table with the tactic
name, every task the agent worked on that ended `finished` or `blocked`, and each task's pull-request
URL/state. Follow it with any remaining unresolved work and a brief summary of what is done and left.

## Work Selection

When selecting work:

- prefer work in this order:
  1. critical-priority tasks
  2. blocked tasks: either finish the blocking task or create a new task to unblock it and make that new task the parent task
  3. in-progress tasks not currently claimed by anyone
  4. pending tasks by priority
  5. trivial tasks or maintenance work
- check whether the agent already owns a `wip` task before starting a new one
- if more than one task is already `wip` for the same agent, stop selecting new work and finish the quickest one first
- do not start a second task merely because it looks interesting or important if another task can be finished now
- when creating tasks, choose an `agentRole` that reflects the kind of work the task is for, not just who happened to create it
- before creating or reassigning a task, read the destination project and tactic status; reject the assignment if either one is archived

Preferred role defaults:

- `Product Manager`: create or refine tasks
- `Developer`: code execution
- `QA`: validation and verification, with fixes only when needed
- `Localization Team`: wording, semantics, and internationalization-related work
- `Product Designer`: visual descriptions, assets, icons, and aesthetic refinement

Create a custom role when these do not fit, but never leave `agentRole` empty.

## Tactic Design

A good tactic should have:

- a clear beginning
- a coherent middle
- a visible end
- an explicit, non-empty goal stored on the tactic record

Typical tactic shape:

- first task: the initial parent task that defines scope, establishes the base, or removes the main blocker
- middle tasks: execute the coherent body of work
- last task: the final QA task that verifies, integrates, or explicitly closes the tactic

Create a new tactic when:

- the new task does not share the same goal
- the new task does not contribute to the same end task
- the only reason to keep it in the current tactic would be convenience
- the current tactic would become bloated or harder to finish coherently

### Task Alignment

Before a task is created or assigned, state how it contributes to the tactic's persisted goal and
coherent end task. A task that serves a different goal must be assigned to another eligible tactic,
or a new tactic must be created when no suitable active tactic exists. Do not rely on proximity,
convenience, or a shared project as evidence of alignment.

### Product Design Specification Gate

For any task whose scope includes a product addition, new feature, layout change, or functionality
change, the Product Designer must update the current product specification or create the missing
specification for the task. The specification must describe the intended behavior and design details
that the implementation and QA agents need; it is part of the task deliverable, not optional
documentation. The agent that creates the task must add a dedicated acceptance criterion stating
that the specification was updated or added and is available to the implementation and QA agents.
If the task has no product-design impact, this gate does not apply.

### Closed Project And Tactic Guard

Treat archived projects and `accomplished` tactics as closed historical records. A derived `finished`
tactic is not a closed record and may receive new tasks when its goal still fits.

- Never create a task in an archived project or an archived or `accomplished` tactic.
- Never reassign an existing task into an archived project or an archived or `accomplished` tactic.
- Verify both destination statuses immediately before task creation or reassignment; do not rely on stale context.
- If the intended destination is archived or accomplished, select another eligible destination only when it shares the same goal and tactical arc.
- A `finished` tactic does not need to be reopened before receiving aligned work; let its derived status update from the new task graph.
- Do not restore an accomplished tactic unless the user explicitly requests restoration as a separate action.

## Agent Behavior

Agents following Ecelyo should:

- optimize for fewer open loops
- keep task state honest
- avoid speculative WIP
- make progress legible through tactic structure
- stop immediately when Ecelyo connectivity is unavailable

Agents should not:

- keep multiple tasks open just to feel busy
- turn tactics into miscellaneous holding areas
- hide blockers by leaving stale `wip` tasks behind
- continue task work after Ecelyo synchronization fails

## Relationship To `ecelyo-satellite`

Use `ecelyo-methodology` to decide:

- what kind of work to start
- whether to reuse or create a tactic
- whether WIP should be reduced before anything else
- how to prioritize completion
- whether the destination project and tactic are active and eligible to receive work

Use `ecelyo-satellite` to:

- verify connectivity
- read systems, projects, tactics, and tasks
- inspect the active priority queue
- update task state and assignment

## Initial Rule Draft

Use this draft as the starting point for refining the Ecelyo methodology with the user:

1. Ecelyo, meaning the Ecelyo system and its board, is the sole source of truth for important tracked work. Do not create local task-record files as a substitute or mirror.
2. No Ecelyo connection, no task work — and no local-file fallback.
3. Completion is more important than new starts, and work should be prioritized in this order: critical tasks, blocked-task resolution, unclaimed in-progress tasks, pending tasks by priority, then trivial or maintenance work.
4. One agent should normally own only one `wip` task at a time.
5. Tactics must stay coherent.
6. New tactics are better than messy tactics.
7. Every tactic should have one explicit persisted goal and one end task; every child task must align with both.
8. Task state must be updated immediately when reality changes.
9. Scoped tactics are better than massive tactics.
10. Every task needs an explicit `agentRole`.
11. Archived projects and accomplished tactics are closed records: never create or reassign tasks into them, while finished tactics remain reusable for aligned work without manual reopening.
