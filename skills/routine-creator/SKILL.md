---
name: routine-creator
description: Create or simplify scheduled routines by separating reusable workflow from system-specific context and rules.
---

# Routine Creator

Use this skill when creating a routine or improving an existing routine and its shared command/skill references.

## Procedure

1. Read the routine, every referenced command/skill/`AGENTS.md` section, and relevant project or system specifications. Preserve user authorization and existing decisions.
2. Verify that the routine begins with a concise **Context** section naming the scope, exact target system ID, and required workspace/repository paths. Put this context at the very beginning. Keep those identifiers and paths in the routine; do not repeat them in generic command text.
3. Classify each instruction:
   - **Routine:** exact system/project names and IDs, workspace paths, project-specific exclusions, domain rules, and exceptions.
   - **Command:** reusable ordered workflow, selection/execution policy, access preflight, generic placeholders, reporting and failure behavior.
   - **Skill:** reusable specialist knowledge, domain procedures, tool details, and lasting operational techniques.
   - **AGENTS.md:** durable repository/team-wide constraints that apply across tasks in that repository.
4. Challenge the placement: identify instructions that seem better suited to a skill, `AGENTS.md`, or command and explain the practical reason. Ask the user when placement would change authority or behavior ambiguously. Otherwise make a reasonable placement and document meaningful changes.
5. Create or update the routine with only the minimum specifics needed to bind it to its scope. Generic resources must use terms such as system ID, project name, workspace, worktree, and target system, not a particular product's values.
6. Update commands and skills with the provided reusable workflow. Avoid duplicate competing rules; make precedence and handoff explicit. Preserve safety, access, validation, ownership, and closeout requirements.
7. Verify the resulting routine starts with Context, contains the necessary specifics, and has no misplaced generic workflow. Verify the command and skill contain no leaked product-specific IDs or paths. Report files changed and any unresolved placement decision.

## Output quality

- Keep routines short and specific.
- Keep commands product-agnostic and actionable.
- Skills explain repeatable expertise rather than one automation's configuration.
- `AGENTS.md` holds repository-wide rules, not schedule-only behavior.
- Never fabricate IDs, paths, or system configuration; read them from authoritative context.
