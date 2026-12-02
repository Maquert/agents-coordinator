Clean up all workspace artifacts created by the current thread and then archive the current thread.

## Scope and safety rules

- Clean up only worktrees, branches, Derived Data, and temporary artifacts created for or owned by this thread.
- Never modify, remove, or check out a task branch in the primary worktree; leave the primary worktree clean on `main` (fast-forwarded from `origin/main` when safe).
- Protect `main`, `release/*`, `hotfix/*`, branches with open pull requests, and branches or worktrees owned by active Ecelyo tasks or other active agent sessions.
- Never force-remove a dirty worktree or discard uncommitted user or in-scope work without explicit authorization; stop and report the blocker instead.
- Never delete the global `~/Library/Developer/Xcode/DerivedData` directory wholesale or another task's Derived Data. Delete only the exact Derived Data directory associated with the thread's worktree(s).
- Never rely solely on `git branch --merged` or `git merge-base --is-ancestor` to judge whether a branch is merged; squash merges and rebases change commit ancestry. Verify merge state with GitHub (`gh pr list --state merged --head <branch>`) when needed.

## Steps

1. **Identify thread artifacts:** List all linked worktrees (`git worktree list --porcelain`), local branches, remote branches, and worktree-local Derived Data paths (such as `<worktree>/.derivedData`) created or used by this thread.
2. **Verify safety before deletion:**
   - Check `git status --short --branch` in each thread worktree. If uncommitted changes exist, stop and report instead of discarding them.
   - Verify any thread branch to be deleted has no open PR and is merged (or explicitly authorized for discard).
3. **Clean Derived Data:** For every thread worktree containing an Xcode project or workspace, delete only that worktree's exact Derived Data directory (e.g., `rm -rf <worktree>/.derivedData`) and verify it no longer exists (`test ! -e <path>`).
4. **Remove thread worktrees:** Navigate out of each thread worktree, remove it with `git worktree remove <absolute-path>`, verify the directory is gone, and run `git worktree prune`.
5. **Delete local and remote branches:**
   - Delete each cleaned thread branch locally (`git branch -d <branch>`, or `-D` after confirming a squash/rebase merge).
   - Delete each corresponding remote branch if it still exists (`git push origin --delete <branch>`) and refresh refs (`git fetch --prune origin`).
6. **Verify primary worktree:** Confirm the primary worktree is clean and on `main` (`git status -sb`).
7. **Archive the current thread:** Once all cleanup checks pass, archive the current conversation using the active agent platform's thread-archive operation:
   - **Antigravity:** call `POST http://$ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/UpdateConversation` with `{"conversationId": "$ANTIGRAVITY_CONVERSATION_ID", "annotations": {"archived": true}}` (using the `conversations` skill headers).
   - **Codex:** call `set_thread_archived`.
   - **Other runtimes:** use the platform's equivalent archive action, or report clearly if thread archival is unavailable.

## Output format

Report a compact summary before ending:
- **Worktrees removed:** `<paths or none (already clean)>`
- **Local branches deleted:** `<branches or none>`
- **Remote branches deleted:** `<branches or none>`
- **Derived Data cleaned:** `<paths verified absent or none>`
- **Primary worktree:** `<branch and clean status>`
- **Thread archived:** `<yes (verified) or blocker>`
