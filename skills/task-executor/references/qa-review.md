# QA review

For tasks with `agentRole: QA` and for a tactic's main QA task, which closes only after its reviews and
fixes are complete.

## Organizing the review

Analyze the tactic and decide which areas need expert review. Create a specialist task in Ecelyo for each,
with an explicit role, the skills to load, links to designs and pull requests, and testable acceptance
criteria. Give every review and fix a completed predecessor, make it a prerequisite of main QA, and verify
that the graph can be executed. Collect the results and confirm fixes and required approvals before closing.

- **Design:** a `Product Designer` compares the implementation with the approved designs through screenshots
  that clearly show the relevant screens, states, and details at a useful size. Replace inadequate
  screenshots, request changes where the result differs, and ask the human for final design approval.
  Record the decision.
- **Code:** a senior technical role suited to the platform and domain applies the checks below. Name the
  skills it needs, such as `icloud-persistence` or `icloud-sync` for iCloud work.

## Checks

1. Follow the dependency chain from the QA task to its root. Review each ancestor's goal, requirements,
   criteria, technical details, evidence, state, and relationships. Never review the QA task in isolation.
2. For each pull request in the chain, read the diff, description, checks, review decisions, and all
   comments. Collect existing concerns, and leave new ones as concise, actionable comments with evidence and
   severity. If a task has no pull request, record why that is acceptable.
3. Look beyond whether the code runs: the full behavior and its criteria, clarity, specifications,
   architecture, error handling, persistence and compatibility, accessibility, localization, security, and
   observability. Confirm that it uses the consulted official APIs, follows the platform's guidance on every
   supported platform, and has source-backed validation of accessibility, compatibility, testing, and release
   constraints.
4. Review performance explicitly: a blocked main thread, freezes, repeated work, bottlenecks, memory or
   resource leaks, poor cancellation, and missing concurrency. Do not add concurrency where work must stay
   serialized or main-actor isolated.
5. If a specification is missing, stale, or contradictory, ask the human to confirm the intended rule, with the
   task `in_review`. Then update the specification or create the follow-up, and link the evidence.
6. Create one follow-up task per actionable finding, in the same project and tactic unless the human approves
   otherwise. Include the pull request and comment, evidence, recommended approach, red flags, role, priority,
   `needsHumanReview`, technical details, and acceptance criteria.
7. Keep the graph executable. A follow-up must not be a child of the active QA task if that would stop it from
   starting. Make it a prerequisite of QA, with the right existing predecessor as its parent, keep the graph
   acyclic, and reread it to verify the order.
8. Do not finish QA while findings, follow-ups, or specification decisions remain open. When none do, record the
   chain reviewed, the pull requests checked, the quality areas assessed, and the evidence.
