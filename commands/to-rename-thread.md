Use the [`task-executor`](../skills/task-executor/SKILL.md) skill's "Thread naming" section as the source of truth and rename the live thread to match its current Ecelyo state. This command only renames the thread; it never changes Ecelyo records, files, branches, or worktrees.

## Input

Optionally accept a task or tactic ID. Without one, resolve the unit from the current thread: the task whose `deeplinkUrl` points to this conversation, or the tactic being executed. If it cannot be resolved unambiguously, ask the user and stop. Do not guess from the active project or queue.

## Steps

1. **Read the live record:** Follow `ecelyo-satellite` (read-only) to read the task or tactic and its project, and use the exact names stored in Ecelyo. If Satellite is unreachable, stop and report the blocking read; do not infer the state from memory or local files.
2. **Pick the level:**
   - Task thread (executing one task): `[Project name] (Tactic name) Task name`.
   - Tactic thread (completing a whole tactic, or no task selected yet): `[Project name] (Tactic name)`, with no task name, ID, `Complete tactic`, or other suffix.
3. **Pick the prefix from the real status** (task state for task threads, tactic state for tactic threads; never from the conversation merely being open):

   | Prefix | Use when |
   | --- | --- |
   | `> ` | Work in progress (`wip`): coding, testing, or actively executing. |
   | `= ` | Finished: complete, with no pull request still waiting to be merged. |
   | `~= ` | Tactic-level only: almost finished, improvement tasks may still be added. |
   | `X ` | Blocked by a genuine external impediment. |
   | `@ ` | Investigating or planning; no implementation running. |
   | `@= ` | Investigation completed and produced new tasks or tactics. |
   | `? ` | Waiting for a human question, permission, clarification, approval, or review (`in_review`). |
   | `# ` | Ready, but waiting for the user to start or authorize. |
   | `__ ` | Nothing to do: no actionable work. |

   Use only these prefixes. `@=` is the only composite; do not invent or combine others. Add no agent names, IDs, or extra status labels.
4. **Rename:** Use the platform's thread-title operation:
   - **Claude:** `mcp__ccd_session_mgmt__set_session_title` with `session_id` `self`.
   - **Codex:** the thread-title tool.
   - **Antigravity:** update `title` in `~/.gemini/antigravity/annotations/<conversation-id>.pbtxt`.
   - If the title cannot be changed, report that limitation instead of leaving a misleading title.
5. **Verify:** Confirm the platform reported the new title (for Claude, read it back with `get_session`).

## Output format

Report one line: `Renamed to: <title>` plus the Ecelyo state it reflects, for example `wip → "> "`.
