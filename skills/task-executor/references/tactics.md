# Tactics and batches

## Choosing work

- Ask `list_tasks` for the intended system, then apply Ecelyo's priority order and completion-first tactic
  selection.
- Identify the tactic's explicit chain, parent relationships, and review gates first. The chain outranks every
  other heuristic: never skip or reorder it because a later task looks easier.
- Before claiming, check that the tactic still fits the project's scope, direction, specifications, and active
  work. Its goal and the first task that defines the work are enough; trace other tasks only when those reveal a
  concrete ambiguity or conflict. If the tactic no longer fits, stop, show the evidence, and settle the scope
  with the human or choose another coherent tactic.
- Among the tasks the chain allows now, take first those likely to finish without human help. Leave those that
  are hard or need clarification or approval accurately pending or `in_review`, without claiming or forcing
  them. If one of them is next in the chain, follow the chain and apply its gate.

## Stale work

A tactic or task is stale when it is neither finished nor closed (`finished`, `accomplished`, `archived`, or
`closed`) and was last updated (`updatedAt`, or `createdAt` if never updated) two or more days ago.

- Decide whether a stale tactic should be resumed, rescoped, or marked `finished`. If archival seems right,
  record it for the owner.
- Before claiming or building on stale work, including an abandoned `wip`, verify its premises, prerequisites,
  criteria, and target code against the latest `main`.

## Batches

Run a requested batch sequentially, in chain order, except for joint-execution groups. Refresh Ecelyo after each
completion and claim only the assessed group. Stop when a task is unavailable, blocked, fails validation, or
cannot pass its delivery and cleanup gates.

## Finishing a tactic

- When every task is resolved, you may set the tactic to `finished` with `update_tactic`, or to `accomplished`
  when the workflow explicitly requires it. Never archive, close, delete, or otherwise hide a tactic: archival
  belongs to the owner and differs from accomplishment.
- The current week's Maintenance tactic may be reopened or reused when more work arrives that week.
- Add a clearly labeled tactic completion summary in the closeout format, with one column per task claimed during
  the run.
