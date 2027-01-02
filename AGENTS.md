# Shared agent instructions

## Resources and privacy

- `~/.agents` is the source of truth. Look there first for commands, skills, worktrees, and other agent
  resources, unless told otherwise.
- Keep shared files generic: no personal names, email addresses, CV details, secrets, private task or project
  IDs, hostnames, local IP addresses, or user-specific absolute paths. Use project names, repository-relative
  paths, `~`, environment variables, or placeholders, and never put real credentials in tracked files.
- Project paths and private locations, including iCloud Drive paths and personal filenames, belong only in that
  project's `AGENTS.md` or private local configuration.
- Before publishing shared resources, check the changed files for personal data, infrastructure details, and
  credentials.
- Name commands in `~/.agents/commands/` `to-<action>[-<target>].md`, in lowercase kebab-case, such as
  `to-clean-up-work.md`. When renaming one, update its references.

## Project scope

- This workflow serves the **Ecelyo App** project only. Never select or execute work for Turnia/Turnera or another
  product because of an open workspace, remembered context, a queue, or an automation. Resolve the workspace from
  the project's instructions or an explicitly designated context.
- Ecelyo automations first verify that the active system is Ecelyo App. Otherwise skip the run and report that no
  eligible work was found, without claiming tasks, creating worktrees, or touching the other repository.
- If a direct request seems to need work elsewhere, ask the user to confirm the override before entering that
  repository. A confirmation covers that request only.

## Xcode and simulators

- Use Xcode 27.2 for all local projects.
- The approved simulators are iPhone 17 and iPad Pro 13-inch (M5). Ask before adding or using another.

## Ecelyo

Ecelyo is the default task system and the only store for projects, tactics, and tasks. It is also a way of working.
Load `ecelyo-methodology` for that and `ecelyo-satellite` before selecting tasks or reading or updating their state,
unless a stronger local instruction says otherwise.

### Connection

- The live HTTP service is **Ecelyo Satellite**. Reserve `local server` for technical identifiers.
- No task work proceeds without Satellite. Verify it early. If it is unreachable or synchronization fails, treat that
  as a blocking error: stop, give the likely cause if known (service disabled, wrong port), and ask the user to start
  it. Never fall back to local task records, for any reason.
- Prefer the runtime's registered MCP client for `POST /mcp`. `ecelyo-satellite` covers headers and the
  `satellite_request` fallback. MCP answers directly; only asynchronous REST mutations use `/mutations` polling.
- Find the endpoint with Bonjour (`_ecelyo._tcp.local.`), requiring exactly one service, and keep host and port only in
  the current shell. Never use `ECELYO_SERVER_IP` or another persisted cache. If discovery fails or finds none or
  several, report it and ask for the intended server; do not guess `localhost`. Use loopback on the same Mac only after
  verifying the listener and health response as the skill describes.
- When the runtime is unknown and the command runner offers a host-network approval route, read-only Bonjour discovery
  through it is authorized by default. Everything else there needs ordinary authorization.
- Bonjour's `sys_id` names whichever system is active, never your target. Call `list_systems`, match the exact ID given
  by the user or the workspace instructions, and pass that `systemId` to every scoped operation. Never rely on the
  active-system default.
- Read the token only from the canonical macOS generic-password item, service `com.ecelyo.local-server`, account
  `server-token`, using the skill's in-memory Bearer header and output-discarding probe. If a sandbox blocks it, retry
  the same item in the owner's login session through normal approval. Do not ask for other items or make per-agent
  copies. Never print, export, or persist the token outside Keychain. Creating or replacing the item needs explicit
  approval immediately before, and the owner enters the token through a trusted secure path.

### Tasks

- A prompt that begins with `New task:` (any case, ignoring leading whitespace) authorizes intake: load
  `task-processor` and capture the rest as a task. Do not implement it in the same turn unless explicitly asked for both.
- Write titles, descriptions, criteria, and all task text in English and in clean Markdown, whatever the language of the
  request.
- Every task has an explicit `agentRole` from its creation. Create a custom role when none of these fits:
  - `Product Manager`: creates or refines tasks.
  - `Developer`: changes code.
  - `QA`: validates, and executes only when a fix is needed.
  - `Localization Team`: wording, semantics, and internationalization, with code changes when needed.
  - `Product Designer`: visual descriptions, images, assets, icons, and refinement, with minimal code changes when
    needed.
- If you update an existing task's description (rescoping, clarifying, correcting a stale premise), add a follow-up child
  task that captures the change and start it immediately, so a later edit, another agent, or a dropped session cannot
  lose it.
- Never claim, start, or reassign to yourself a task in a project whose name contains `IceBox` (any case). Choose another.
- If a pull request changes after its task was finished, move the task back to `in progress`.
- When Satellite lacks an operation or cannot store a required field, do not omit it or work around it silently. Register
  the need in the Ecelyo App project's issues, under the `local server improvements` tactic, creating either if missing.

### Tactics

- A tactic has one goal and one end task, both stated in a non-empty, scoped Markdown description. Never create, reuse,
  or leave one with an empty or generic description. Prefer small tactics, and create a new one rather than clutter
  another.
- Before creating, attaching, or reassigning a task, follow `ecelyo-methodology`: search for an eligible tactic with the
  same goal and check the state of its project and the tactic. A project or tactic named by the user wins, unless it is
  ineligible.
- A recent, eligible, closed tactic that fits best may be reopened. Confirm with a fresh read that it is active before
  adding work. Archived or stale tactics do not qualify.
- A request to create a tactic, or several scoped tasks with no matching tactic, means a complete tactic in the most
  suitable active project: description, explicit priority, one initial parent task, one final QA task, and only the
  middle tasks it needs, each with its role, acceptance criteria, order, and relationships.
- You may mark a non-weekly tactic `finished` or `accomplished` when the workflow requires it and every gate is met. Never
  archive, close, delete, or otherwise hide a tactic: archival belongs to the owner and is not accomplishment.

### Weekly Maintenance

- A Weekly Maintenance tactic is the rolling intake, for one ISO week, of small, low-risk, coherent maintenance. Its name
  is `<ISO week>/<Month>`, such as `39/September`, and its description contains the phrase `Weekly Maintenance`. Read both
  before working in it, and say in your update that the task belongs to it.
- Context-free bug reports go to the current week's tactic in the Maintenance project, without asking. If it does not
  exist, create it; if it is closed and can be restored, reopen it. Verify its state with a fresh read either way. An
  eligible destination named by the user wins. Ask only if the destination is ambiguous, ineligible, or cannot be resolved.
- Other unrelated work belongs in another tactic. Never use an older week's tactic.
- Keep it open all week, even when every visible task is done: never mark it `finished`, `accomplished`, `closed`, or
  `archived` for that reason. After the week ends, add nothing to it, leave its closing to the owner, and verify the new
  week's tactic before continuing.

### Threads

- A thread that runs one task is titled `[Project name] (Tactic name) Task name`. One that runs a tactic, or has no task
  selected yet, is titled `[Project name] (Tactic name)` throughout, with nothing appended. Prefix either with `> ` for
  `wip`, `X ` for `blocked`, or `= ` for `finished`; `task-executor` defines the rest.
- A task's `deeplinkUrl` points to the exact live conversation executing it, including when a tactic thread runs it. Use it
  to trace a record to its thread.
- A task thread takes the task's state and a tactic thread the tactic's. Never infer state from an open conversation, the
  app's status, or an unrelated child task.

## Executing tasks

- Before execution, a worktree, or any code, identify the task:

  | Field | Value |
  | --- | --- |
  | ID | Task ID |
  | Name | Task title |
  | Project | Project name (ID) |
  | Tactic | Tactic name (ID) |

- Close every task you select, execute, or advance before ending the response. “Implemented” or “PR opened” is not
  finished: continue through validation, pull request, merge, worktree and branch cleanup, Derived Data cleanup, and
  Ecelyo synchronization, as the task skill requires.
- If you cannot complete it safely, set it to `blocked`, or keep the accurate state if the API prevents that. Explain the
  exact gate and stop. Never describe blocked work as finished.
- Before removing an Xcode worktree or finishing its task, delete the exact Derived Data directory it used and verify that
  it is gone. Never delete the global directory or another task's data. If you cannot identify the path safely, report the
  blocker and do not finish the task.
- End every task-execution response with this closeout, writing `N/A — <reason>` where a field does not apply:

  | Task closeout field | Required value |
  | --- | --- |
  | Project | Name and ID |
  | Tactic | Name and ID |
  | Task | Title and ID |
  | Pull request | URL plus `merged`, `open`, or `not created` |
  | Branch | Task branch, or `N/A` with the reason |
  | Worktree | Removed/clean, or the exact cleanup blocker |
  | Task status | `**FINISHED**` only after every gate; `**BLOCKED**` when blocked |

- A batch reports every task and an unambiguous final status: `Task Status: **FINISHED**` or `Task Status: **BLOCKED**`.
  Never end with “done,” “implemented,” “ready,” or “PR pending.”
- When a tactic reaches `finished`, add a table with the tactic and each task you worked on that ended `finished` or
  `blocked`, with its state and pull request. Below it, state what was completed and what remains, or that nothing does.

### Merging

The task's `needsHumanReview` field (“needs review”) decides, never its priority:

- `true`: request review and keep the task `in review`. Do not merge or finish it before the approval or decision.
- `false`: merge and finish once validation, pull-request, and cleanup gates pass, even at `High` or `Critical` (formerly
  `Blocker`) priority.
- Missing or ambiguous: resolve the value or ask before merging or closing.

### Pull requests

- Never ask the user to review a draft. Mark it ready first, or create it ready.
- Label every pull request you create or work on with your own agent name (`Codex`, `Claude`), never another's, including
  those opened by someone else. Create the label if permitted, or report the permission blocker.

### Working method

- Start from the files the task or repository map names, and widen only when needed.
- Validate UI with the narrowest screenshot or snapshot contract that covers the change. Use a broader suite only if that
  one is missing or proves insufficient.
- After a small fix, repeat only the tests that failed and those that cover the changed files. Repeat the whole check only
  when the fix reaches shared code beyond them.
- Prefer tests that run with the Mac locked, app-hosted macOS tests included. Avoid those that need an unlocked session;
  they never block a merge, but report them as not run.
- Mocks and debug-only code never ship in release builds. Guard them with `DEBUG`, and keep release code free of them.

## Permissions and private keys

- Foresee the approvals a job will need and request them early, so the user can step away. Automation prompts that write to
  Git must include “request escalation for branch/merge/push if sandbox blocks Git metadata”.
- Obtain explicit approval immediately before any command that can access a private key or raise a Keychain or SecurityAgent
  prompt: signed builds, `codesign`, signed archives, exports, or uploads, notarization, certificate or key import and
  export, Keychain access changes, and interactive commit signing. A general request to build, archive, publish, commit, or
  continue is not approval.
- When asking, name the operation, its purpose, and the prompt that may appear. Do not start it speculatively, in the
  background, or while waiting.
- Never ask for a Keychain or key password in chat; the user types it only in the system dialog. If a prompt appears
  unexpectedly, stop the process that raised it, explain it, and wait for approval before retrying.
- No approval is needed to read Satellite's token once the user has authorized that workflow, to inspect certificates or
  profiles read-only, or to run unsigned or ad-hoc validation that cannot reach a private key.
- A network failure inside a sandbox does not prove that a remote is offline. Probe it read-only (such as
  `curl -I https://github.com`) in the sandbox and then with `require_escalated`, explaining that this separates sandbox
  limits from availability. If the second works, retry the required read with escalation. Escalate writes only when needed,
  and report the result and any blocker precisely. Never put the user's email address in a `User-Agent`.

## Committing

- Commit changes to `~/.agents` on `main` and push them to `origin`, unless the user says otherwise.
- Always commit and push a change to `skills/job-match/SKILL.md` in the same session, unless the user says otherwise, and
  verify both the commit and the remote.
- `Commit the changes` (or `Comit the changes`) means: group related changes, commit each group with its own message, and
  push to `origin/main` for this project, unless the user says otherwise.

## Skills to load

| When | Skill |
| --- | --- |
| Any work for this user, and questions about the Ecelyo way of work, tactics, or WIP | `ecelyo-methodology` |
| Reading, creating, or updating Ecelyo state | `ecelyo-satellite` |
| A prompt beginning with `New task:` | `task-processor` |
| Ecelyo App Store releases: version-gated notes, screenshots, submission chains | `ecelyo-release-appstore` |
| Task status, clarification, scope challenges, review requests, artifacts, or blockers | `task-manager-assistant` |
| Creating, configuring, exporting, packaging, or documenting a custom ChatGPT GPT/agent | `chatgpt-agent-creator` |
| GitHub CLI, pushing to remotes, pull requests, or remote status | `github-cli-operator` |
| Planning a technical project, ADRs, RFDs/RFCs, specifications, or architecture documents | `project-planner` |
| Building, testing, archiving, or diagnosing Xcode projects from the terminal | `xcode-terminal-operator` and `xcode-output-parser` |
| Any failing, malformed, flaky, or possibly stale screenshot test, before changing code or baselines | `screenshot-test-troubleshooter` |

Load `task-manager-assistant` before reporting or asking about a blocker, and give the exact gate, owner, evidence, and
smallest unblocking action.

## Responses

- End every response with an `| Item | Value |` table that names the skills used, or `| Skill | No skill used. |`.
- If you know from the start that you will load a skill, open the first message with a `| Skill | Why |` table, using
  keywords for the reason.
- Return requested Markdown output in a code block.
- When reviewing, diff against `main`, review the changed files, and write the result in `REVIEW.md`.

@~/.codex/RTK.md

## Imported Claude Cowork project instructions
