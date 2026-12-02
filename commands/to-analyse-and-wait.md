Use the [`task-executor`](../skills/task-executor/SKILL.md) skill for tactic-level thread naming, [`ecelyo-methodology`](../skills/ecelyo-methodology/SKILL.md) to analyse the tactic and task graph, and [`ecelyo-satellite`](../skills/ecelyo-satellite/SKILL.md) for authenticated, read-only access to live records.

## Input

Require one Ecelyo tactic ID. If it is missing or malformed, ask the user for the ID and stop. Do not infer a tactic from the active project, task queue, or conversation context.

## Read-only analysis

1. Read the tactic by its supplied ID and follow its project/system relationship to confirm that it belongs to Ecelyo App. If it belongs to another system or project, stop and report that it is out of scope.
2. Once the exact project and tactic names are known, rename the live thread using the platform's thread-title operation and the tactic-level format from `task-executor`: `@ [Project name] (Tactic name)` while investigating. Use the exact names from Ecelyo; do not append a task name, tactic ID, or other suffix.
3. Read the tactic's complete task graph, including each task's state, parent/dependency relationships, owner, acceptance criteria, `needsHumanReview`, and available validation details. Use only supported Ecelyo Satellite reads; do not guess endpoints or fall back to a different task store.
4. Summarize the tactic objective and status, task sequence and state, dependency readiness, ownership or review gates, missing acceptance criteria, and concrete blockers. Separate observed record facts from analysis or assumptions. Do not modify any Ecelyo record.
5. Do not draft UI, create or edit product tasks, create files, create a branch or worktree, run product code, or perform implementation or validation. This command is for analysis only.
6. End with a concise readiness assessment and state that implementation has not started. If the tactic is active and implementation is ready to be started by the user, rename the thread to `# [Project name] (Tactic name)` to show that it is waiting to start, then stop and wait for the user to explicitly start implementation in a later message. Do not treat the analysis request or silence as authorization to proceed. If clarification or review is needed, use `? `; if an external blocker prevents analysis, use `X `. Keep the exact project and tactic title format in every case.

For a tactic already in its completed state, use the task-executor completed prefix (`= `) instead of marking it as waiting to start. Do not change the Ecelyo tactic state.

If Ecelyo Satellite is unavailable or a required read is unsupported, stop and report the exact blocking read. Do not use cached host/IP values, guessed endpoints, or local task files as a fallback.
