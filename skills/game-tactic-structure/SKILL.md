---
name: game-tactic-structure
description: Build and maintain Ecelyo game-tracking tactics by organizing a game into chronological segments and listing every chapter, episode, mission, and subsegment in Acceptance Criteria.
---

# Game Tactic Structure

Use for Ecelyo tactics dedicated to tracking progress through a video game.

## Mapping

- Tactic = one game.
- Task = an important game segment or sequence, such as an act, route, season, or chapter arc.
- Acceptance Criteria = the chapters and subsegments inside that task, including named episodes, missions, and objectives.

Do not turn this game tracker into a software delivery plan. Do not add administrative or QA tasks unless requested.

## Tactic description

Include the game title, genre, original release year, and a concise, spoiler-light plot summary. Verify missing facts using reliable sources. Distinguish the original release year from a remaster, port, or regional release when relevant.

## Task structure

- Create only meaningful segments; avoid duplicate tasks.
- Order tasks by in-game chronology, not creation date.
- Encode that order in task relationships: each segment has the immediately preceding segment in the same sequence as its parent. The first segment has the appropriate shared introduction or no segment parent.
- For parallel routes, start each as an independent branch, then parent each later task to the previous task in that same route. Never make one route depend on another. Join branches only where the story actually converges.
- Retain sequence numbers and official titles where available; remove mission-count wording.
- Preserve route identity in task titles.
- When protagonist routes can be switched between or played in parallel, keep them as independent branches or siblings. Do not impose a sequence between routes unless the game does.
- A task marked finished still needs its description and criteria. Never skip content because of state, change progress state just to fill content, or mark criteria done based only on task state.

## Descriptions

Describe the segment's place in the story, its central events or conflict, and route-specific context useful for recognizing it. Avoid generic filler and FAQ references unless requested. Keep spoilers limited unless the user asks for them.

## Acceptance Criteria

Use Acceptance Criteria as the player's progress checklist.

- List every known chapter, episode, named main mission, and relevant subsegment belonging to the task. Use one criterion per distinct progress step.
- For missions with multiple stages, phases, objectives, or endings, list each separately when it represents a meaningful step.
- Include in-scope optional, route-specific, or missable missions; label them clearly.
- Use the mission name and a concise objective. Do not append “complete” or “completed”; completion is implicit in a checked criterion.
- Do not replace a mission list with a broad item such as “finish the chapter.”
- Keep criteria free of FAQ references.
- When a full list cannot be verified, include confirmed entries only and state the uncertainty; never invent names or objectives.

## Ecelyo workflow

For live changes, load and follow ecelyo-methodology and ecelyo-satellite. Read the system, project, tactic, and every existing task before editing, including finished tasks. Verify the destination is eligible. Keep the system of record in Ecelyo Satellite; do not make local task-record files. Give every new task an explicit agentRole. Preserve existing states, relationships, and user progress unless asked to change them. Reread the records after editing and check chronology, parallel routes, descriptions, and mission criteria.

Write Ecelyo titles and descriptions in English unless the user or applicable shared instructions specify another language.
