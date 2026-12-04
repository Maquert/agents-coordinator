---
name: task-model-selector
description: Select priority-ordered AI model recommendations for a software or backlog task by matching its work to installed skills and their `models:` metadata. Use when a user asks which model best fits a task, when filling Ecelyo Suggested AI Models, or when reviewing model preferences for task intake, planning, implementation, validation, or documentation work.
---

# Task Model Selector

Use this skill to make an advisory, explainable model recommendation. It does not assign a live agent, change `agentTechnology`, or launch a model.

## Workflow

1. Read the task title, goal, affected technology, risk, and validation needs.
2. Identify the installed skills whose trigger descriptions genuinely match the work. Prefer the most specific skills over broad workflow helpers.
3. Read the `models:` frontmatter from those matching skills. In each list, left-to-right order is priority order.
4. Order the matching skills by task relevance, then merge their model lists from left to right. Remove duplicates while keeping the first occurrence.
5. Return the result as a comma-separated list. The first model is the recommendation; later models are fallbacks.

## Selection Rules

- Treat `models:` metadata as advisory and local. Do not claim that it is a current vendor catalog or a benchmark result.
- Before recommending or writing `suggestedAIModels`, compare candidates with the current model catalog exposed by this Codex runtime or the task system. Runtime availability is authoritative for whether a model can be selected; skill metadata only explains which models the skill author associated with the work.
- Do not invent model identifiers or infer capabilities from names. Never recommend an unavailable ID as a selectable model. If skill metadata is stale or no matching skill declares a currently available model, use a suitable model from the current catalog and label that fallback as catalog-based rather than skill-derived.
- Leave the recommendation empty only when no applicable model is available in the current catalog. Explain the mismatch instead of copying a stale identifier into Ecelyo.
- Consider the task's primary work before secondary work. For example, select a SwiftUI specialist before a general validation skill for a SwiftUI feature; use the validation model as a fallback only when its guidance is also relevant.
- Keep recommendations separate from the task's actual agent role, technology, assignee, and deeplink.
- Preserve stored order exactly. In Ecelyo, the Suggested AI Models value is an ordered preference list, not a set.
- Validate every final recommendation against the active model catalog. If a skill's model is absent, report the stale ID and select a suitable available model when one exists.

## Current Codex Model Catalog

Use the live catalog exposed by the current Codex runtime when available; the list below records the current options observed on 2026-12-04 and is a fallback reference, not a promise that every account or task can select every model:

- `gpt-6.2-astra` — most capable option for complex coding and professional work.
- `gpt-6.2-sol` — current general-purpose coding and everyday work model.
- `gpt-6.1-terra` — efficient option for visual understanding and computer use.
- `gpt-6.1-sol` — previous-generation coding and everyday work option.
- `gpt-6-astra` — previous-generation option for complex coding and professional work.
- `gpt-6-sol` — legacy coding and everyday work option.
- `gpt-6-luna` — fast, lower-cost option for simpler work.
- `gpt-5.6-luna` — legacy fast option for simpler work.

Prefer the live catalog over this dated snapshot. Models from external vendors (for example GLM, Kimi, or DeepSeek) are selectable only when the current runtime or task catalog explicitly includes their canonical IDs.

## Ecelyo Task Intake

When creating or refining an Ecelyo task that supports `suggestedAIModels`:

1. Apply the workflow above after the task's technical scope is clear.
2. Store the merged list in `suggestedAIModels` in the same order, or leave it empty when there is no applicable guidance.
3. In a task editor, present and accept the value as a comma-separated list of canonical model identifiers.
4. If the field is not yet available in the server or UI, return the recommendation to the requester but do not invent unsupported API fields or encode it into unrelated metadata.

## Response Shape

Use this compact shape unless the user asks for more detail:

```text
Suggested AI Models: <model 1>, <model 2>
Basis: <matching skill names; primary skill first>
Confidence: <high | medium | low>
```

For an empty result:

```text
Suggested AI Models: —
Basis: No applicable installed skill declares a model preference.
Confidence: low
```

## Maintaining the Mapping

- Keep each skill's `models:` list in priority order and use canonical identifiers consistently.
- Add or remove a model only with a concrete reason tied to that skill's work. Do not bulk-update lists merely because a vendor releases a new model.
- Audit model metadata and the Ecelyo catalog together when either changes, then preserve compatibility for existing task values.

## User-Configured Routing Preferences

Apply an explicit model choice from the user to that task when its canonical ID is available in the active runtime. Otherwise use these current-runtime defaults, then append compatible skill-derived models in priority order:

- Prefer `gpt-6.2-astra` for complex implementation, analysis, investigation, or high-risk review.
- Prefer `gpt-6.2-sol` for ordinary software implementation and general execution.
- Prefer `gpt-6.1-terra` when visual understanding or computer use is central.
- Prefer `gpt-6-luna` for simple, bounded, or fast-turnaround work, or whenever the user explicitly selects Luna for a task.
- These defaults do not override a task system's explicit allowed-model restriction. If the task catalog rejects the selected model, report the exact mismatch and wait for an eligible model or an authorized task-catalog update; do not claim the task with another model silently.
