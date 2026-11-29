Use the `ecelyo-methodology` skill to analyse the supplied tactic and the `ecelyo-satellite` skill for authenticated, read-only access to its live records.

## Input

Require one Ecelyo tactic ID. If it is missing or malformed, ask the user for the ID and stop. Do not infer a tactic from the active project, task queue, or conversation context.

## Read-only analysis

1. Read the tactic by its supplied ID and follow its project/system relationship to confirm that it belongs to Ecelyo App. If it belongs to another system or project, stop and report that it is out of scope.
2. Read the tactic's complete task graph, including each task's state, parent/dependency relationships, owner, acceptance criteria, `needsHumanReview`, and available validation details. Use only supported Ecelyo Satellite reads; do not guess endpoints or fall back to a different task store.
3. Summarize the tactic objective and status, task sequence and state, dependency readiness, ownership or review gates, missing acceptance criteria, and concrete blockers. Separate observed record facts from analysis or assumptions. Do not modify any Ecelyo record.
4. Do not draft UI, create or edit product tasks, create files, create a branch or worktree, run product code, or perform implementation or validation. This command is for analysis only.
5. End with a concise readiness assessment and state that implementation has not started. Then stop and wait for the user to explicitly start implementation in a later message. Do not treat the analysis request or silence as authorization to proceed.

If Ecelyo Satellite is unavailable or a required read is unsupported, stop and report the exact blocking read. Do not use cached host/IP values, guessed endpoints, or local task files as a fallback.
