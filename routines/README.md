# Shared routines

`~/.agents/routines` is the canonical source of truth for routine content. Edit a routine here first; platform-specific locations must point to it rather than keep independent copies.

## Claude local scheduled tasks

Store Claude's local scheduled-task prompt files as real files under `~/.claude/scheduled-tasks/<task-name>/SKILL.md`. Name each task directory and its frontmatter `name` with the `<subject>---to-<action>` form. Do not symlink the scheduled-tasks directory or task folders. Routine names use `<subject>--<action-as-a-noun>`, such as `ecelyo--next-tactic-completion`. Scheduled-task and automation names use `<subject>---to-<action>`, such as `ecelyo---to-complete-next-tactic`. Keep these naming forms consistent while allowing the routine name and task name to describe their respective roles. Each task file contains Claude-specific frontmatter (`name` and `description`) and a short prompt that references the canonical routine under `~/.agents/routines/<slug>/SKILL.md`.

Example:

```markdown
---
name: ecelyo---to-complete-next-tactic
description: Completes eligible Ecelyo App tactics.
---

Read and follow ~/.agents/routines/ecelyo--next-tactic-completion/SKILL.md. Treat that shared routine as the source of truth for scope and behavior.
```

Claude's schedule, model, working folder, and enabled state are maintained by the local scheduler; do not encode or change those values in `SKILL.md` unless the scheduler format explicitly requires it. When editing a task prompt, keep the directory name and frontmatter `name` aligned with the scheduled-task naming form, and keep the prompt linked to the canonical routine. Verify that the scheduled-task root is a real directory, not a symlink, and that every prompt's routine reference exists.

## Antigravity local scheduled sidecars

Antigravity sidecar schedules are stored under `~/.gemini/config/sidecars/<sidecar-name>/sidecar.json`. Keep the reusable workflow in the canonical routine and make the sidecar prompt reference that routine. Preserve the existing schedule, restart policy, display name, and other sidecar settings. When a matching copy exists under `~/.agents/gemini/config/sidecars/`, keep its prompt aligned with the active Antigravity configuration. If the owner wants a workflow active only in Antigravity, do not create Claude or Codex scheduled tasks for it.

## Codex

Codex scheduling metadata lives in `~/.codex/automations/<automation-id>/automation.toml`. The directory name must match the stable TOML `id` field. Put the human-readable task name in the TOML `name` field using `<subject>---to-<action>`; never rename the ID directory. The active next-tactic completion routines are `cartenario--next-tactic-completion`, `ecelyo--next-tactic-completion`, and `papiplan--next-tactic-completion`; their task names are `cartenario---to-complete-next-tactic`, `ecelyo---to-complete-next-tactic`, and `papiplan---to-complete-next-tactic`. The Ecelyo and Cartenario Maintenance routines (`ecelyo--tactic-maintenance` and `cartenario--tactic-maintenance`) are active only through their existing Antigravity sidecars; do not create Claude or Codex tasks for them. Other routines and automations are legacy and must be preserved unless the owner approves their removal.

Each Codex automation must correspond to one canonical routine. Its prompt should be a short reference to the canonical routine path, for example:

```text
Read and follow ~/.agents/routines/<slug>/SKILL.md. This shared routine is the source of truth for scope and behavior. Follow the generic command and skills referenced there.
```

When updating an automation, preserve its ID, kind, schedule, status, target/project, model, reasoning effort, execution environment, working directories, and other metadata unless the user explicitly requests a change. Prefer the supported automation update operation and provide the complete existing configuration when required. Do not edit the automation file by hand to work around an automation record that the app cannot find; report the discrepancy and resolve the registration first.

## Create or update a routine

1. Put the complete, reusable or scope-specific routine in `~/.agents/routines/<slug>/SKILL.md`.
2. Keep the routine's `name` and description aligned with its directory. Keep exact project/system IDs, paths, and exceptions in that routine; put generic procedure in shared commands or skills.
3. Create or update each Claude scheduled task's local `SKILL.md` prompt under `~/.claude/scheduled-tasks/<task-name>/`, with Claude-specific name/description and a reference to the canonical routine. Keep this as a real file, not a symlink.
4. For each matching Codex automation, keep the directory named by its stable ID, set the visible `name` in the `<subject>---to-<action>` form, update its prompt to reference the canonical routine, and preserve its ID and schedule.
5. Verify the canonical routine file, Claude task file and routine reference, Codex prompt reference, and unchanged scheduler metadata.
6. If replacing or deleting existing routines, ask for approval first. List routines or automations without a matching counterpart at closeout.
