# Routine naming and lifecycle

`~/.agents/routines` is the canonical source of truth for routine instructions.

## Naming

- Canonical routine directories and their `SKILL.md` names use `<subject>--<action-as-a-noun>`.
- The active next-tactic routines are:
  - `cartenario--next-tactic-completion`
  - `ecelyo--next-tactic-completion`
  - `papiplan--next-tactic-completion`
- The active Antigravity-only maintenance routines are `ecelyo--tactic-maintenance` and `cartenario--tactic-maintenance`.
- Scheduled-task and automation display names use `<subject>---<to-action>`, for example `ecelyo---to-complete-next-tactic`.
- Codex automation folders use the human-readable task name in the `<subject>---to-<action>` form. Preserve the stable automation ID in the `id` field inside `automation.toml`; do not use it as the folder name.
- Claude local scheduled-task prompt files live at `~/.claude/scheduled-tasks/<task-name>/SKILL.md`. Name the directory and frontmatter `name` with the scheduled-task naming form `<subject>---to-<action>`, for example `ecelyo---to-complete-next-tactic`.

## Routine authority

- Keep complete workflow instructions in the canonical routine. Claude task prompts and Codex automation prompts should reference the canonical `SKILL.md` instead of maintaining separate workflow copies.
- The three listed next-tactic routines are the active canonical next-tactic routines. `ecelyo--tactic-maintenance` is an additional canonical routine invoked only by the existing Antigravity sidecar.
- Every other routine or automation is legacy. Preserve legacy items unless the owner explicitly approves deletion or replacement. Do not select or execute a legacy routine as a substitute for one of the canonical next-tactic routines.
- Before replacing or deleting any existing routine or automation, ask the owner. When completing a replacement batch, list unmatched legacy routines and automations.

## Change checklist

1. Edit the canonical routine under `~/.agents/routines`.
2. Update the matching Claude prompt file to reference its canonical routine; keep it a real file, not a symlink.
3. Update the matching Codex automation prompt to reference its canonical routine, preserving its automation ID, schedule, status, target, model, and other metadata.
4. Verify all routine and prompt references resolve, and report any task display name that requires the Claude task manager to update.
