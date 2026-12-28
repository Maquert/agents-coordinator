---
name: linkedin--saved-jobs-review
description: Review saved LinkedIn jobs, prepare tailored application documents, and verify confirmed applications.
---

## Context

- Scope: the owner's saved LinkedIn jobs at https://www.linkedin.com/jobs-tracker/
- Workspace: /Users/mhjaso/Library/Mobile Documents/com~apple~CloudDocs/Documents/Nuevo trabajo
- Company documents: Compañías/ in the workspace
- Root ATS baseline: CV/en/CV - Miguel Hernandez Jaso - ATS.md
- Google Sheet: [Seguimiento de empresas - CV](https://docs.google.com/spreadsheets/d/152XTjoWuw2kCU3NJikC4FrPgtzZaM88woNRKZME75Is/edit)
- Ecelyo target system ID: 5887F6E0-E8F3-4AEA-89A4-6FEC0D6A3EE9
- Follow the workspace AGENTS.md, ~/.agents/skills/job-match/SKILL.md, skills/cv-profile/SKILL.md and its references/profile-facts.md. Use ecelyo-satellite for the authenticated MCP connection.

## Review

1. Verify macOS and local workspace access. Read the current root ATS CV, verified profile, local company analyses and submission history. Keep root CVs and submitted documents read-only.
2. Use the signed-in embedded browser to open the job tracker. Verify access, inspect every saved page and read each complete job description. Report the exact authentication blocker and ask the owner to sign in if necessary.
3. Read the Google Sheet. Discover Satellite through Bonjour on every run, complete the MCP handshake and use list_systems to verify the exact target ID above. Pass that ID explicitly to scoped reads. Never infer the target from Bonjour's active system. Report unavailable sources and incomplete checks.
4. Research each role using its offer and official careers, product and company pages. Check prior analyses and application records. Exclude submitted applications and discarded offers from new preparation. Distinguish contact, CV sent and formal application. Identify previously reviewed opportunities still pending.
5. Score fit from zero to five stars using evidence and gaps. Prioritise Staff Engineer, Tech Lead, Product Engineer, iOS and agentic workflows. Require 100% remote work from Burgos, Spain. Distinguish confirmed eligibility from unknown or restricted policies. Reject a published maximum base salary below €75,000 gross annually. Mark missing salary and ambiguous total compensation explicitly. Flag consultancies in the report without reducing their fit score or excluding them. Avoid roles centred on backend, web or React Native. Never invent skills, salary or eligibility.

Language eligibility

The owner speaks Spanish and English. French, German, Russian and other languages are not spoken. Discard any offer that requires a language beyond Spanish or English. Record the required language as the reason and do not prepare documents. If another language is only preferred, note it without discarding the offer. If the offer accepts English or Spanish as alternatives, assess it normally.

## Documents

For each new qualifying role with four or five stars, reread the current root ATS CV. Compare offer and root CV fingerprints with prior analysis and reuse unchanged outputs. Preserve submitted versions.

Create an English ATS CV of at most two pages, a personalised British English cover letter and job-match.md under Compañías/<company>/<role>/. Use descriptive company, role and document type filenames. Create and update Markdown files only. Do not generate PDF, DOCX or other formats for CVs or cover letters. Preserve historical submissions.

Use only verified evidence. Emphasise relevant iOS architecture, technical leadership, releases, impact and product ownership. Check required and preferred terms against the verified profile and prior confirmations. Ask about plausible unverified skills in a concise checklist. Exclude unsupported claims and label drafts provisional while confirmation is outstanding. After answers, incorporate confirmed facts and refresh the analysis and documents.

Follow job-match's two-column Field and Value table in this order

- Position to apply
- Salary
- Sector
- Required
- Nice to have
- Profile match
- Current CV match
- Missing keywords between current CV and job offer
- Relevant

Use five filled or empty stars for ratings. If no company ATS exists, use a dash for its match and missing keywords until the tailored CV exists, then rerun the analysis against it. Include source links, remote and salary evidence, status and scoring rationale in Relevant. Compare the tailored CV with the root by headline, summary, skills and experience. Explain additions, removals and changed emphasis with supporting evidence and note unchanged sections. Save the comparison in job-match.md and summarise it in chat.

## Confirmed applications

When the owner explicitly says they applied, read existing records and verify the exact offer and system. Update the corresponding Google Sheet row and Ecelyo application records with confirmed status, date and channel where known. Update LinkedIn Job Tracker to Applied if needed and supported through the signed-in browser. Preserve historical submissions and avoid duplicate records or unrelated changes.

Verify each destination independently after updating. Report each as verified, unchanged, pending or blocked, with the reason for any incomplete check. A CV sent alone does not establish a formal application. Never submit applications or send messages.

## Criterion changes

Keep a fingerprint of the evaluation criteria and their source instructions in the automation memory. Compare it with the previous run. When any criterion changes, reassess all saved offers, including previously excluded offers, and always generate a fresh report even if the saved jobs are unchanged or none qualify. Explain the changed criteria and resulting changes to scores or eligibility. Prepare documents for newly qualifying offers under the Documents section. Save the new fingerprint and a concise outcome after each run.

## Report

Save the latest complete report as LinkedIn Saved Jobs Review.md at the workspace root on every report generation, replacing the previous report at that path. Include the run date, sorted results, document links, criterion changes and source limitations. Keep company analyses and historical submissions intact.

Return an English table sorted by fit with the company linked to the offer, sector, stars, strengths, gaps, remote eligibility, salary, and local CV and cover letter links. Mark previously reviewed pending opportunities. Show the complete job-match table for each qualifying role and the relevant skill questions. Report inaccessible sources and incomplete checks. If no new roles qualify, say so briefly.
