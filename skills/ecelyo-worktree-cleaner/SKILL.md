---
name: ecelyo-worktree-cleaner
description: Remove local Git worktrees belonging to completed Ecelyo tasks or tactics, scoped to one explicitly identified Ecelyo system. Use for cleanup of worktrees after task or tactic completion.
---

# Ecelyo Worktree Cleaner

Use `ecelyo-satellite` for live records and `ecelyo-methodology` for lifecycle meanings. Work on one system per run.

## Identify the system

1. Resolve the intended system from the user's request or the current agent's verified project context. Call `list_systems` and match its exact ID. Never use the active-system default or Bonjour's advertised system ID as the selector. If ambiguous, ask which system to use.
2. Read `list_tasks` and `list_tactics` with that `systemId`, including archived records where supported. Verify project ownership with `list_projects` as needed. Stop if Satellite is unavailable. Do not query or clean other systems.
3. Identify the repository belonging to this system from verified project context. Inventory it with `git worktree list --porcelain`. Do not scan unrelated repositories.

## Match and remove

- Match worktrees to tasks by exact recorded `gitWorktree` path or exact branch name (`branchSlug` or `branch`). Expand `~` and normalize paths. Check the task's tactic belongs to the selected system. A generic basename or a shared commit alone is insufficient evidence.
- A task explicitly marked `finished` qualifies. A tactic marked `finished`, `accomplished`, or `complete` qualifies when its associated tasks have no unfinished work. Archived alone does not establish completion. If a worktree is shared with any unfinished task, keep it.
- Before removal, verify the path is a linked worktree of the expected repository, is not the primary or current worktree, and contains no tracked or untracked changes. Protect worktrees used by active tasks, other systems, nested worktrees, or ongoing sessions. Skip ambiguous matches and unmerged work without a verified retained branch or merged PR.
- For confirmed candidates, recheck status and run `git worktree remove <path>` without force. Do not delete branches, remote refs, or task records. Do not globally prune worktrees. If removal fails, report the reason and continue with independent candidates.
- Verify with a fresh worktree list. Report removed paths and skipped candidates with reasons, including any unresolved ownership. Leave the primary worktree and unrelated changes untouched.

Apply the repository's cleanup rules where relevant. Never infer task completion from a branch name or a closed conversation.
