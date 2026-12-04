# Endpoint Cheatsheet

Use this reference only when you need the exact endpoint or payload shape.

## Base URL

```text
$SATELLITE_BASE_URL
```

Resolve exactly one current Satellite service through Bonjour using `_ecelyo._tcp.local.` before
constructing this base URL. Keep the verified host and port only in the current shell; never use or
persist `ECELYO_SERVER_IP`.

## Authentication

Define this helper in the shell that will run the examples. Use it only against the verified
Satellite base URL. Pass curl options before or after the URL as shown below.

```sh
satellite_request() (
    set +x
    unset satellite_token
    satellite_token="$(rtk /usr/bin/security find-generic-password \
        -s com.ecelyo.local-server -a server-token -w)" || return
    if [ -z "$satellite_token" ]; then
        printf '%s\n' 'Ecelyo Satellite Keychain item is empty.' >&2
        return 1
    fi
    printf 'Authorization: Bearer %s\n' "$satellite_token" |
        rtk /usr/bin/curl -q --silent --show-error --noproxy '*' --max-time 30 --header @- "$@"
)
```

The helper passes the header through stdin and reads a fresh token for each request. Avoid curl
verbose or trace flags and redirect following. For JSON bodies, pass literal data as shown below
or use `--data-binary @file` so stdin remains available for the header.

## Satellite response model

`POST /mcp` and `DELETE /mcp` use Streamable HTTP synchronously. JSON-RPC requests return their
JSON-RPC response directly; `initialize` returns the session in the `Mcp-Session-Id` header.
JSON-RPC notifications and client responses receive HTTP `202` with no body. `DELETE /mcp` ends
the session with HTTP `204`. A slow MCP call returns HTTP `504` with JSON-RPC error `-32001`;
retry it with the same JSON-RPC `id`.

REST mutations (`POST`/`PATCH`/`DELETE` on non-MCP routes) remain asynchronous: HTTP `202` with
`data.state: "accepted"`, `data.mutationID`, and `data.statusURL`. Poll the `statusURL` using the
authenticated `satellite_request` helper until terminal. On `durable`, `data.httpResponse` is the
base64-encoded raw inner HTTP response; decode it in memory and inspect that response. `GET
/mutations/<id>` retrieves this REST transport result only; use MCP tools for Ecelyo entity reads
and writes.

The Bonjour service instance name is a service/host label, not necessarily an Ecelyo system name.
Its TXT `sys_id` identifies the announced system, which may differ from the requested target. Use
MCP `list_systems` and match the requested system by exact ID; treat the returned system name as
authoritative, and always pass the requested ID explicitly to system-scoped MCP tools.

For a verified same-Mac IPv6 listener, use the bracketed base URL. This read-only check discards
the response body and reports the status:

```sh
satellite_request --fail -o /dev/null -w 'HTTP %{http_code}\n' 'http://[::1]:8080/systems'
```

## Response Format

Responses use JSON by default. Clients may opt into Token-Oriented Object Notation (TOON) with `?format=toon` or the HTTP header `Accept: text/toon`. `?format=json` explicitly selects JSON, and the query parameter takes precedence over the header.

**TOON query example:**
```bash
satellite_request "$SATELLITE_BASE_URL/tasks?format=toon"
```

**TOON header example:**
```bash
satellite_request "$SATELLITE_BASE_URL/tasks" -H "Accept: text/toon"
```

---

## Connectivity

```bash
# Resolve exactly one advertised server before constructing the URL.
dns-sd -B _ecelyo._tcp local.
dns-sd -L "<advertised-instance-name>" _ecelyo._tcp local.
dns-sd -G v4 "<advertised-hostname>.local."
rtk /usr/bin/curl -q --silent --show-error --max-time 5 "http://<resolved-host>:8080/"
```

Expected success body:

```json
{"success":true,"data":{"message":"Ecelyo is ready","version":"1"}}
```

## Read Endpoints

### Systems

```bash
satellite_request "$SATELLITE_BASE_URL/systems"
```

Fields:
- `id`
- `name`
- `isActive`
- `isShared`

### Projects

```bash
satellite_request "$SATELLITE_BASE_URL/projects"
satellite_request "$SATELLITE_BASE_URL/projects?systemId=<system-id>"
```

Fields:
- `id`
- `title`
- `systemId`

### Tactics

```bash
satellite_request "$SATELLITE_BASE_URL/tactics"
satellite_request "$SATELLITE_BASE_URL/tactics?systemId=<system-id>"
satellite_request "$SATELLITE_BASE_URL/tactics?projectId=<project-id>"
```

Fields:
- `id`
- `title`
- `projectId`
- `systemId`

### Tasks

```bash
satellite_request "$SATELLITE_BASE_URL/tasks/priority"
satellite_request "$SATELLITE_BASE_URL/tasks"
satellite_request "$SATELLITE_BASE_URL/tasks?state=pending"
satellite_request "$SATELLITE_BASE_URL/tasks?systemId=<system-id>&state=pending"
satellite_request "$SATELLITE_BASE_URL/tasks/<task-id>"
```

Use `GET /tasks/priority` first when selecting the next task to execute. It returns the active queue grouped by project, excludes `finished` work, and preserves the server's priority ordering.

Fields:
- `id`
- `title`
- `description`
- `state`
- `priority`
- `branch`
- `deeplinkUrl` — **required before moving a task to `wip`.** The URL that
  reopens the live agent conversation/thread doing the work, e.g.
  `codex://threads/<thread-id>` or `claude://agents/<session-id>`. This is
  the agent's own conversation link, not an app-navigation URL. Empty string
  when unset. See "Set The Agent Conversation Deeplink" below.
- `parentIds` — direct parent task UUIDs in the same tactic.
- `childIds` — direct child task UUIDs in the same tactic.
- `projectId`
- `tacticId`
- `systemId`
- `createdAt`
- `updatedAt`

State values:
- `pending`
- `wip`
- `in_review`
- `blocked`
- `finished`
- `archived`

Priority values:
- `Trivial`
- `Medium`
- `High`
- `Blocker`

## Update Task State

### Start work

When taking a task, set `state` and `deeplinkUrl` together in the same
`PATCH` call:

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tasks/<task-id>" \
  -H 'Content-Type: application/json' \
  -d '{"state":"wip","deeplinkUrl":"codex://threads/<thread-id>"}'
```

`deeplinkUrl` must point back to the exact conversation/thread holding this
task, not a generic app URL. Example: opening the Codex app, starting a new
thread, and asking it to implement Feature A means that thread's own
`codex://threads/<thread-id>` link is the value to set — the same idea
applies to `claude://agents/<session-id>` in Claude. See "Set The Agent
Conversation Deeplink" below if you only need to attach or correct it
without changing state.

### Finish work

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tasks/<task-id>" \
  -H 'Content-Type: application/json' \
  -d '{"state":"finished"}'
```

### Block work

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tasks/<task-id>" \
  -H 'Content-Type: application/json' \
  -d '{"state":"blocked"}'
```

You may also update `title`, `description`, `branch`, `repositoryTaskId`,
`projectId`, or `tacticId` in the same payload.

### Set the agent conversation deeplink

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tasks/<task-id>" \
  -H 'Content-Type: application/json' \
  -d '{"deeplinkUrl":"claude://agents/<session-id>"}'
```

Every agent taking a task must set this — it is what lets a human (or
another agent) reopen the exact live conversation doing the work. Set it in
the same request as `{"state":"wip"}` when starting a task; use this
standalone form to attach or correct it afterward (for example, if the
conversation was resumed under a new session id). The app's task-editor UI
displays this as a read-only "Task Deeplink URL" field — it is API-set only,
not directly editable in the UI. It is unrelated to the app's own internal
`ecelyo://open/...` navigation links, which are computed separately and never
need to be set manually.

### Replace task relationships

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tasks/<task-id>" \
  -H 'Content-Type: application/json' \
  -d '{"parentIds":["<task-uuid>"],"childIds":["<task-uuid>"]}'
```

Supply either or both arrays. Omit a side to preserve it, or pass `[]` to
clear it. The server atomically updates inverse relationships and rejects
unknown IDs, cross-tactic links, duplicates, self-links, and cycles without
partially mutating the graph. Do not combine relationship replacement with
`appendParentId` or tactic reassignment in one request.

## Reassign A Task

Move a task to another tactic in its current project:

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tasks/<task-id>" \
  -H 'Content-Type: application/json' \
  -d '{"tacticId":"<tactic-id>"}'
```

Move a task to another project and tactic:

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tasks/<task-id>" \
  -H 'Content-Type: application/json' \
  -d '{"projectId":"<project-id>","tacticId":"<tactic-id>"}'
```

The server validates that referenced entities exist, belong to the task's
system, and that the tactic belongs to the resulting project. Send both IDs
when moving across projects so the combined reassignment is validated and
applied atomically. Invalid assignments return a 4xx response without a
partial mutation.

### Reassign project and/or tactic

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tasks/<task-id>" \
  -H 'Content-Type: application/json' \
  -d '{"projectId":"<project-id>","tacticId":"<tactic-id>"}'
```

`projectId` and `tacticId` can be sent together or individually:

- Send both to move a task to a different tactic in a different project (e.g. migrating a task from one project's tactic to another).
- Send `tacticId` alone to move a task to a different tactic within its current project.
- Send `projectId` alone only when the task's current tactic already belongs to that project (rare — usually you also need `tacticId`).

The change is atomic: it either fully applies or is fully rejected. The resolved target tactic (payload `tacticId`, or the task's current `tacticId` if omitted) must belong to the resolved target project (payload `projectId`, or the task's current `projectId` if omitted), otherwise the request is rejected. All other task fields (title, description, priority, state, branch, timestamps) are left untouched.

Error responses:
- `400` — `projectId` or `tacticId` is not a valid UUID
- `404` — the resolved `projectId` or `tacticId` does not exist
- `422` — the resolved tactic does not belong to the resolved project, the task is already assigned to that exact project/tactic, or the target project/tactic is archived (closed container)

## Update Or Delete A Tactic

### Rename a tactic or change its objective

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tactics/<tactic-id>" \
  -H 'Content-Type: application/json' \
  -d '{"title":"New name","objective":"Updated objective"}'
```

Send either or both fields. `title` cannot be empty after trimming.

### Mark a tactic accomplished

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tactics/<tactic-id>" \
  -H 'Content-Type: application/json' \
  -d '{"status":"accomplished"}'
```

`status` is deliberately narrow. `ready`, `in_progress`, and `finished` are
**derived** from the tactic's own task states and cannot be set directly —
the server rejects an attempt to write one of them with `422` unless the
tactic is currently `accomplished`, in which case that request is treated
as "restore this tactic" (see below) rather than an illegal direct write.
`accomplished` is the one status a caller can request outright. If the
tactic still has unresolved (non-finished, non-archived) tasks, the server
returns `422` with `resolutionRequired` rather than accomplishing it —
resolve those tasks in the app first (archive, move, or finish them); the
API does not choose a resolution on the caller's behalf.

`accomplished` is Ecelyo's canonical completed state. Do not archive a completed tactic; archiving
is reserved for the human owner.

### Restore an accomplished tactic

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tactics/<tactic-id>" \
  -H 'Content-Type: application/json' \
  -d '{"status":"ready"}'
```

Only meaningful when the tactic is currently `accomplished` — the server
reverts it to its task-derived status. Sending any non-`accomplished`
status value to a tactic that is *not* currently accomplished is rejected
with `422`, since that would be overriding a derived value rather than
requesting a restore.

### Delete a tactic

```bash
satellite_request -X DELETE "$SATELLITE_BASE_URL/tactics/<tactic-id>"
```

**Destructive and cascading.** Deleting a tactic deletes every task nested
under it. The response body includes `deletedTaskCount` so the caller
knows the blast radius rather than discovering it later:

```json
{"success":true,"data":{"deletedTaskCount":5}}
```

Confirm the tactic is genuinely orphaned or intentionally being retired
before calling this — there is no undo. Prefer the app's own delete
confirmation when a human is available to review it.

Error responses (PATCH and DELETE):
- `400` — invalid tactic ID, invalid/unknown `status` value, or empty `title`
- `404` — the tactic does not exist
- `422` — `status` would override a derived value, or `accomplished` was requested with unresolved tasks still present

## Create Endpoints

Only use these when the workflow explicitly needs app-side object creation.

### System

```bash
satellite_request -X POST "$SATELLITE_BASE_URL/systems" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Public Health System","isActive":false,"isShared":false}'
```

Fields:
- `name` (required, non-empty string)
- `isActive` (optional boolean; switches active selection to the new system when `true`)
- `isShared` (optional boolean)

### Project

```bash
satellite_request -X POST "$SATELLITE_BASE_URL/projects" \
  -H 'Content-Type: application/json' \
  -d '{"title":"New Project","systemId":"<system-id>"}'
```

### Tactic

```bash
satellite_request -X POST "$SATELLITE_BASE_URL/projects/<project-id>/tactics" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Core Development","objective":"Ship the v1 features"}'
```

Creating a tactic is a complete workflow contract, not only this container `POST`: persist a
non-empty Markdown objective/description and explicit priority, then create one initial parent
task, one final QA task, and any necessary middle tasks. The current endpoint example exposes only
`title` and `objective`; if the server cannot persist the required tactic priority, treat that as a
missing Ecelyo Satellite capability and record it under Ecelyo's `local server improvements` tactic instead
of silently omitting it.

### Task

```bash
satellite_request -X POST "$SATELLITE_BASE_URL/tasks" \
  -H 'Content-Type: application/json' \
  -d '{
    "title":"Fix login button",
    "projectId":"<project-id>",
    "tacticId":"<tactic-id>",
    "description":"",
    "branch":"",
    "priority":"Medium",
    "state":"pending"
  }'
```

`branch` is optional and defaults to `""`. Set it to the task's canonical
branch slug at creation time instead of a follow-up `PATCH` call — this sets
the same field `PATCH /tasks/{id}` can update later, and the created task's
response body echoes it back.

`agentRole`, `agentTechnology`, `deeplinkUrl`, and `gitWorktree` are optional at creation time. Passing `agentTechnology` and `deeplinkUrl` during `POST /tasks` (e.g., when creating a task directly into `wip` state) persists both fields atomically in the creation call without requiring a follow-up `PATCH /tasks/{id}` request.

## Mock Agent Shortcuts

Inside the Ecelyo repository:

```bash
swift run --package-path tools/mock-agent mock-agent list-projects
swift run --package-path tools/mock-agent mock-agent list-tactics --project <project-id>
swift run --package-path tools/mock-agent mock-agent list-tasks --state pending
swift run --package-path tools/mock-agent mock-agent update-task <task-id> --state wip
swift run --package-path tools/mock-agent mock-agent update-task <task-id> --parent-ids <id-1>,<id-2> --child-ids <id-3>
swift run --package-path tools/mock-agent mock-agent delete-task <task-id>
```

## Delete Endpoints

### Delete a task

```bash
satellite_request -X DELETE "$SATELLITE_BASE_URL/tasks/<task-id>"
```

Permanently removes the task and returns the deleted task in the response body.
Use this to revert mistaken task creation without leaving stale entries in the
active queue. The deletion is immediate and cannot be undone through the API.

**Response (200 OK):**
```json
{
  "success": true,
  "data": { /* deleted task DTO */ }
}
```

**Error responses:**
- `400` — task ID is not a valid UUID
- `404` — no task with that ID exists
- `405` — no task ID provided (bare `DELETE /tasks`)

### Create an acceptance criterion

```bash
satellite_request -X POST "$SATELLITE_BASE_URL/tasks/<task-id>/acceptance-criteria" \
  -H 'Content-Type: application/json' \
  -d '{"text": "Task builds correctly", "isCompleted": false}'
```

Accepts `text` or `title` keys and optional `isCompleted`. Also, `PATCH /tasks/<task-id>` accepts an `acceptanceCriteria` array of strings or objects (`[{"text": "Criterion 1", "isCompleted": true}, "Criterion 2"]`).

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "criterion": {
      "id": "<criterion-id>",
      "text": "Task builds correctly",
      "isCompleted": false
    },
    "criterionId": "<criterion-id>",
    "taskSummary": {
      "id": "<task-id>",
      "updatedAt": "2026-08-02T10:00:00Z"
    }
  }
}
```

### Update an acceptance criterion

```bash
satellite_request -X PATCH "$SATELLITE_BASE_URL/tasks/<task-id>/acceptance-criteria/<criterion-id>" \
  -H 'Content-Type: application/json' \
  -d '{"isCompleted": true, "text": "Updated text"}'
```

Toggles `isCompleted` and/or updates `text` for a single acceptance criterion.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "<criterion-id>",
    "text": "Updated text",
    "isCompleted": true
  }
}
```

**Error responses:**
- `400` — invalid JSON or payload missing both `isCompleted` and `text`
- `404` — task or criterion not found

### Delete an acceptance criterion

```bash
satellite_request -X DELETE "$SATELLITE_BASE_URL/tasks/<task-id>/acceptance-criteria/<criterion-id>"
```

Removes a single acceptance criterion from the task.

**Response (200 OK):**
```json
{
  "success": true
}
```

**Error responses:**
- `404` — task or criterion not found

## Important Limits

- There is no `/missions` endpoint.
- The server is macOS-only.
- The app server is the source of truth for Ecelyo task state; branches and pull requests remain repository concerns.
