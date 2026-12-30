---
name: job-match
description: Match a web job offer against the user's company-folder ATS CV and tailor that CV and cover letter for the offer.
metadata:
  aliases: job_match
---

# job_match

Use this skill when the user provides a job offer through the web and asks to evaluate the fit, update a CV, tailor a cover letter, or do all three.

## Root CV protection and company comparisons

- Treat all root CVs, including ATS, complete, translated and PDF versions, as read-only baselines. Never edit, rename, regenerate or overwrite them as part of tailoring. If the user requests changes to the root CV, explain the proposed differences in chat and leave the root files unchanged.
- Create or update only the relevant unsent company CV from the root ATS baseline. Preserve submitted company CVs as historical records.
- For every proposed company CV, compare it with the root ATS CV used as the baseline. Report the differences to the user in the conversation and save them in the company analysis. Identify changes to the headline, summary, skills and experience, including additions, removals and changed emphasis. Explain why each meaningful change matches the offer and cite the supporting experience. State when a section is unchanged.
- For iOS roles, foreground iOS engineering while retaining relevant product ownership, architecture and Staff-level leadership. For non-mobile roles, reduce repeated mobile wording and lead with transferable product and technical scope. Include peripheral tools only when the offer names them and experience is confirmed. Keep the tailored ATS CV within two pages.

## Scope and source of truth

- The job offer is the primary input. Use the supplied URL or open web page; if it is not supplied, ask for it.
- Research the company and role using authoritative sources where possible: the offer page, the company's careers page, product/about pages, and official culture or values pages. Do not invent salary, remote policy, benefits, tools, or company facts.
- Use the company's folder as the working location for all offer-specific data. If the user names a folder, use it. Otherwise use the existing company folder under:
  `/Users/mhjaso/Library/Mobile Documents/com~apple~CloudDocs/Documents/Nuevo trabajo/Compañías/<Company-slug>`.
- Read the nearest `AGENTS.md` before writing. Preserve existing files and conventions.
- If the company folder does not exist, create it only when the company can be identified unambiguously. If several folders or CVs could be the target, ask before editing.

## Salary cutoff

- Before creating a company folder, CV, or cover letter, check the offer's published salary ceiling. The user's minimum threshold is **€75,000 gross per year**. If the published maximum annual base salary is below this threshold, record the company, role, source URL, salary ceiling, and discard reason in the existing candidate-tracking records, then mark the opportunity as discarded. Do not create a local company folder, company-specific CV, or cover letter for that offer.
- If salary is undisclosed, described only as flexible, or has no stated maximum, do not assume it is below the threshold and do not auto-discard it; record salary as unknown and continue the normal offer review.
- Normalize non-annual or non-euro amounts to gross annual euros using a reliable current exchange rate when needed. If the published figure does not make clear whether it is base salary or total compensation, state the ambiguity and ask before discarding.
- Use the existing Google Sheets tracker through its web interface and the correct Ecelyo system-of-record record for tracking updates. Do not create local offer files as a substitute.

## Current CV rule

“Current CV” means the ATS CV already stored in the selected company folder, never the generic CV in the central `CV` folder. Find the ATS Markdown CV first, using filenames containing `ATS` or the folder's company-specific ATS convention.

If the company folder has no identifiable current ATS CV, or has only a PDF when the ATS Markdown source is required:

- Do not use the generic CV as a substitute and do not invent a CV match score.
- Put `-` in **Current CV match**.
- Put `-` in **Missing keywords between current CV and job offer**, because there is no valid CV baseline to compare.
- Continue the company and offer analysis and calculate the profile match when the user's background supports it.
- Ask the user whether they want the current ATS CV created in that company folder.
- If the user agrees, create the company-specific ATS CV from the generic ATS source in the central `CV` folder:
  `/Users/mhjaso/Library/Mobile Documents/com~apple~CloudDocs/Documents/Nuevo trabajo/CV/CV - Miguel Hernández Jaso - ATS.md`.
  Use the equivalent Spanish ATS source when the application is in Spanish. Tailor that copy to the offer and save it in the company folder using a company-specific filename that begins with the company name: `<Company> CV ATS - Miguel Hernandez Jaso.md` for English or `<Company> CV ATS ES - Miguel Hernandez Jaso.md` for Spanish. For example: `Wizeline CV ATS - Miguel Hernandez Jaso.md`. Then run `job_match` again so the table and CV-based changes are regenerated from the new current CV.

Do not treat an absent CV keyword as evidence that the user lacks the skill. After every comparison, actively review every missing required skill and every missing nice-to-have for possible inclusion. Check prior user statements and source CVs first so you do not ask again about skills already confirmed.

## CV baseline and relevance filter

- **Core skills** define the candidate's professional profile across roles. Include a skill as core only when it is central to the candidate's target identity, supported by sustained or repeated production experience, and transferable across the kinds of roles being pursued. For Miguel's current profile, this generally means Staff-level technical leadership, iOS/mobile engineering, Swift, mobile/software architecture, mobile testing including automated UI testing, and the delivery, quality, and platform practices repeatedly demonstrated at Eventbrite. A skill does not become core merely because it is common, impressive, or present in one past project.
- **Peripheral/accessory skills** are narrower tools, libraries, integrations, domain knowledge, or secondary capabilities that are real but do not define the candidate's general profile. Firebase and React Native are examples: actual experience is factual, but neither belongs in every ATS keyword list by default. Keep concrete, high-value historical achievements in the complete CV when they are useful evidence; do not turn every technology in those achievements into a generic core skill.
- Snapshot Testing is the transferable capability; a named implementation such as Point-Free `SnapshotTesting` is peripheral. Use the generic capability in the CV when supported and relevant. Name a specific library only when the offer explicitly requires that library; otherwise do not imply that changing libraries is a gap.
- Treat the generic ATS CV in the central `CV` folder as the concise baseline: core skills plus a small set of representative achievements. Do not use it as an inventory of every confirmed skill.
- Build each company ATS CV from that baseline and preserve its core profile. Add a peripheral skill only when the offer explicitly lists it as a requirement or a nice-to-have, and only to the extent the user's experience supports the claim. General usefulness or relevance to a responsibility is not enough if the offer does not name it.
- Product-process terms such as user stories and acceptance criteria are not default core skills. Include them in a tailored CV only when the offer explicitly lists them as required or preferred; otherwise keep the baseline focused on concise requirements analysis and product/engineering collaboration.
- Do not carry the full tool inventory from the complete CV or another company's CV into a new version. Omit peripheral technologies the offer does not mention, even when the user has used them. Example: do not list Firebase for an offer that says nothing about Firebase. If the offer names Firebase Test Lab, do not imply experience with that product unless confirmed; describe only the Firebase experience the user actually has.
- Keep keyword sections short and role-focused. Prefer grouping closely related fundamentals and placing a tool in the experience bullet where it was used, rather than adding a long undifferentiated skills string. Do not add buzzwords or duplicate the same capability across the summary, skills, and experience.
- Preserve factual, high-value achievements from the baseline when they support the role. Tailoring means selecting and emphasizing relevant evidence, not inventing experience or deleting a truthful achievement that is central to the candidate's profile.

**Candidate confirmation is a gate before creating or replacing a candidate-ready ATS CV.** First prepare the comparison and an itemized review of every plausible missing required and nice-to-have skill. Ask the user which items are accurate and may be included; make the priority of nice-to-haves clear. Ask before writing the final offer-specific CV, even when the user has asked for a tailored CV. Do not send, submit, or describe a CV as final/ready while these confirmations are unanswered. If the user explicitly asks to see a draft before answering, save it separately and label it clearly as provisional and not ready to send.

Use a concise checklist that makes each uncertain item easy to confirm or decline. After the user answers, add only confirmed skills, record the confirmation in the change summary, and rerun the match analysis. Treat unanswered items as unverified and leave them out. Never silently discard a potentially useful missing skill or infer it merely because the job description requests it.

By default, update Markdown sources only. Do not modify or regenerate PDFs unless the user explicitly asks for PDF changes.

## Required workflow

1. Extract the company, position, location/remote terms, salary, sector, required skills, nice-to-have skills, seniority, responsibilities, and any distinctive product or culture detail from the offer. Mark unknown fields as `Not stated` rather than guessing.
2. Read the selected company's company-specific ATS CV and existing `cover-letter.md` when they exist. Prefer the company-prefixed naming convention `<Company> CV ATS - Miguel Hernandez Jaso.md` or its Spanish equivalent. The CV match score must be based on that exact file, including its wording and keywords. If the ATS CV does not exist, follow the no-CV rule above instead of stopping the analysis.
3. Compare the offer with two different perspectives:
   - **Profile match:** how well the user's known experience, mobile specialisation, Staff-level scope, product interests, location constraints, and other verified personal strengths fit the role, regardless of whether the CV currently says so.
   - **Current CV match:** how convincingly the selected ATS CV already demonstrates the offer's requirements through explicit or close-equivalent wording. Do not give credit merely because a skill is plausible.
4. Identify missing keywords between the offer and the current ATS CV. Include exact terms and close equivalents that would materially improve screening. If there is no current ATS CV, use `-` for this field. Separate “missing from the CV” from “not verified in the user's background”; never turn an unverified requirement into a CV claim. Create an itemized candidate-additions review covering every plausible missing required and nice-to-have item.
5. **Before writing or replacing the candidate-ready ATS CV, ask the user about every plausible unverified item.** Review requirements first and nice-to-haves second. Terms already supported by the current CV, generic CV, verified project material, or prior user confirmation can be identified as supported and do not need another question. Ask concise, explicit yes/no questions for each remaining item, grouped by priority. If the user has not answered, stop at the analysis and provisional draft stage; do not call the CV final or ready to send. Only create a separate provisional draft when the user explicitly asks to see one before answering. If no ATS CV exists, ask whether the user wants it created from the generic ATS source and collect the same skill confirmations before creating its final version.
6. After the user answers, add only confirmed skills and supported terminology to the ATS CV, record user confirmations in the change summary, and rerun the match analysis and scores. Then tailor the existing cover letter in the same company folder. Keep it concise and human. It should lead with the role sought, explain why this company and product are relevant, connect the user's actual experience to the offer, acknowledge when there may be no current Staff opening if appropriate, and state the fully remote requirement from Burgos when relevant. Do not flatter excessively or copy the job description.
7. Save the analysis in the company folder as `job-match.md`, alongside the updated ATS CV and cover letter. Include source links and a short change summary. If `company-data.md` exists, add useful verified offer/contact details there only when they do not duplicate or contradict the analysis.
8. Validate that the table, CV, and cover letter agree with one another and that no unsupported keyword was introduced. Also confirm that all safely supported offer terms were considered for the CV and that any remaining uncertain terms are explicitly listed for user confirmation.

## Required analysis table

The analysis must use a transposed table with exactly two columns, in this order: `Field` and `Value`. Identify the company in the heading or immediately above the table. Each original analysis field must be a separate row, in the order below. Do not add a Company row or any other field. For a single offer, put the complete analysis in the `Value` cell; if several offers are being compared, use a separate transposed table for each company or offer.

| Field | Value |
| --- | --- |
| Position to apply | … |
| Salary | … |
| Sector | … |
| Required | … |
| Nice to have | … |
| Profile match | … |
| Current CV match | … |
| Missing keywords between current CV and job offer | … |
| Relevant | … |

Use `Not stated` for missing salary or sector information. Use `-` only for CV-dependent fields when the current ATS CV does not exist. Display both match fields with App Store-style ratings from zero to five stars, using filled stars (`★`) and empty stars (`☆`), for example `★★★★☆`. In `Relevant`, include the scoring rationale, remote/location constraints, offer status, company-specific details, source links, and any caution that does not deserve a new row. Do not put numeric scores in the match fields or their labels.

## Conversation output and application status

- Show the complete analysis table directly in the conversation as a normally rendered Markdown table. Do not leave it only in `job-match.md`, Google Sheets, or a canvas.
- Save the same analysis in the company folder as `job-match.md` as required above. Do not create a spreadsheet, Google Sheets tab, or canvas for the analysis table unless the user specifically asks for that format. If the user separately asks to update the candidate tracker, update its existing company row; do not add a second copy of the full analysis table there.
- Ask the candidate-additions questions in the same response as the visible table. Until the user answers, label the ATS CV and any tailored letter as provisional; do not imply that they are ready to send.
- Record application status using the user's exact statement. “CV sent” does not by itself prove a formal application was submitted; distinguish CV sent, contacted, and formally applied, and ask only when the destination field requires a distinction the user has not provided.

## Ecelyo application lifecycle

- Verify the intended Ecelyo system and project by ID through the live Satellite MCP before reading or writing tactics or tasks. Follow the `ecelyo-satellite` discovery and authentication workflow.
- When the user discards an offer, record the reason and complete the tactic. Close obsolete pending tasks with the discard outcome documented; do not record an application unless one was actually submitted. Restore a completed tactic only when the user needs to resume that same goal. For a distinct new offer, use a separate tactic.
- When the user confirms an application, record the submission date and complete the submission task. Create or reuse a task titled exactly `Waiting for screening interview` and set it to `wip`. Keep the tactic open while waiting for the employer. Avoid duplicate waiting tasks.
- On an employer response, record the response and date when known, then finish the waiting task. If the process advances, track the next interview or decision in a new task and keep the tactic open. Complete the tactic only after a final outcome, withdrawal or explicit discard.
- Synchronise the candidate tracker through its web interface. Mark `Esperando respuesta` only while a response is pending, and record `Descartada` and the submission date according to confirmed facts. Never infer submission from a job link alone.

## Scoring guidance

- Evaluate Product Engineer and technical leadership roles through the actual outcomes and daily responsibilities. Give substantial weight to proven software delivery, architecture, debugging, ownership, platform work and technical leadership across domains.
- Treat mobile and platform achievements as evidence of transferable engineering judgement. Include verified greenfield enterprise cloud work when relevant. Do not frame mobile as the default destination for a generalist product candidate.
- Distinguish learnable framework or vendor differences from specialist responsibilities that require demonstrated production depth. Avoid counting every missing technology as a separate gap. Assess whether coding agents, existing fundamentals and team support make the transition realistic, including the ability to review and operate the result.
- Preserve the exact scope of confirmed experience. Do not infer backend, web, cloud services or years of expertise beyond the evidence. Keep remote eligibility, base compensation and mandatory languages as independent constraints.

- A profile rating of five stars requires strong evidence of the role's core scope and a realistic work-model fit; a compelling mission alone is not enough.
- A CV rating of five stars requires that the ATS CV explicitly covers most required skills, responsibilities, and level signals. A strong real-world profile with weak CV wording should produce a higher profile rating than CV rating. If no current ATS CV exists, use `-` rather than estimating the CV rating.
- Required skills matter more than nice-to-have skills. Missing keywords lower the CV score only when they are genuinely absent; do not penalise the CV for optional terms that are irrelevant to the user's target.
- State uncertainty in `Relevant` instead of hiding it inside a score.

## Completion checklist

- [ ] Offer and company were researched from web sources.
- [ ] Correct company folder was selected and its company-prefixed ATS CV was used for the CV score, or the score is `-` because no current ATS CV exists.
- [ ] Required table is transposed, has exactly the `Field` and `Value` columns, and contains one row for each required analysis field in the specified order.
- [ ] Profile match and current CV match use App Store-style star ratings, or `-` for the current CV match when no current ATS CV exists.
- [ ] Missing keywords are concrete and do not invent experience, or the field is `-` because no current ATS CV exists.
- [ ] Every plausible missing required or nice-to-have skill was proactively presented to the user for confirmation before being added or left out.
- [ ] The user was asked about each plausible unverified skill before a candidate-ready CV was created or replaced; unanswered items remain provisional and excluded.
- [ ] The complete table is visible in the conversation; no Sheet or extra tab was created for it unless the user specifically requested that format.
- [ ] CV-sent and formal-application statuses are recorded distinctly and only from explicit user statements.
- [ ] ATS Markdown CV was updated only with truthful, relevant wording.
- [ ] Cover letter is tailored, concise, and consistent with the CV.
- [ ] `job-match.md` and source links were saved in the company folder.
- [ ] If the current ATS CV was absent, the user was asked whether to create it and rerun the analysis.
- [ ] PDFs were left unchanged unless the user explicitly requested PDF updates.
