---
name: release-metadata-processor
description: Review, organize, and validate a project's versioned App Store release-metadata packages, including platform-specific texts, product-page assets, screenshots, and upload manifests. Use when a release section needs to be structured or audited; do not use it as a substitute for the project's release-note writing contract.
---

# Release Metadata Processor

Organize release metadata as a reviewable, version-scoped handoff for the project's store listings. Preserve the repository's existing release contract and platform rules; do not invent a second metadata layout or silently upload anything to a store.

## First inspection

Before changing files, read the repository's release-metadata index and the applicable release or store contracts. In Ecelyo, the starting points are:

- `release-metadata/README.md`
- `release-metadata/versions/<latest-complete-version>/README.md`
- `specifications/v1/release-notes-creation-contract.md`
- `specifications/v1/app-store-screenshot-refresh-workflow.md` when screenshots or product-page images are involved

Inspect the actual version tree, supported-locale configuration, localized files, binary assets, screenshot manifests, and the project's marketing-version source of truth. Treat the current repository as authoritative when historical packages differ from the current structure. OS metadata such as `.DS_Store` is not a release asset and must not be used to infer the hierarchy.

Read [references/structure.md](references/structure.md) for the canonical Ecelyo package shape and ownership rules.

## Canonical package model

- A prepared release is `release-metadata/versions/<marketing-version>/`.
- The version directory is split into independent `iOS/` and `macOS/` platform packages. Never combine their notes, localized copy, product-page documents, screenshots, or manifests.
- Each platform owns its public notes, localized store fields, English TestFlight copy, product-page material, screenshots, and upload manifest.
- A preliminary or build-only version may be incomplete. Do not scaffold product-page or screenshot assets merely because a future marketing version exists; complete the package when release preparation actually begins.
- The root holds the index `README.md` and, optionally, `app/` for version-independent app-level documents (see [references/structure.md](references/structure.md) "Details kept outside versions"). Everything release-specific goes under `versions/<version>/<platform>/`; start a new version by copying the latest complete package.
- Keep product-page files under the matching platform/version. Do not recreate legacy root-level `release-metadata/product-page/` or shared version-root screenshot directories.

## Process a release section

For App Store release notes, use Ecelyo tactic descriptions as the primary source. Resolve the
release system and target version, list its matching tactics, and read their descriptions. Use the
`## Release notes` sections for user-facing outcomes, checking that the work is included in the
release and applies to the platform. Combine related outcomes and adapt them to the supported
locales. Omit purely technical tactics and sections without a user-facing outcome. Use repository
changes to verify delivery. If a relevant tactic lacks release notes, ask for clarification when
its outcome cannot be established reliably; do not invent copy.

1. Determine the target marketing version from the repository's source of truth. Do not bump it as part of metadata processing unless the user and the repository's version workflow explicitly authorize that separate change.
2. Compare the target package with the latest complete package. Preserve the current hierarchy, then add or remove only files required by the target release and its platform capabilities.
3. Discover the project's supported App Store locales before creating language directories. `en-US` is always required; every additional locale must come from the project's supported-language/store-locale matrix. Do not hard-code `es-ES`, copy a locale from this skill's examples, or create empty language folders for unsupported locales. Keep the same supported-locale set in parity across the platform files that the project actually ships.
4. Keep text destinations distinct:
   - `RELEASE_NOTES.md` is the repository-readable public handoff for that platform.
   - `<locale>/release-notes.md` is plain copy ready for the platform's store listing.
   - `<locale>/app-description.md`, `promotional-text.md`, and `keywords.md` are store fields, not release notes.
   - `TestFlight/WhatToTest.en-US.txt` is tester guidance and must not be treated as public store copy.
5. Keep iOS and macOS text independent. If a change applies to both, express it separately in each platform file using the appropriate platform vocabulary.
6. Keep product-page assets distinct from screenshots. For Ecelyo, place new iOS product-page assets in `iOS/ProductPage/` and preserve historical `product-page/` packages. The iOS package may contain the header, search-results canvas, source artwork, manifests, and shared App Store Connect evidence. For macOS, keep Mac-specific product-page evidence and link to shared evidence rather than duplicating it; do not create an iOS-style header/search-results asset where the store does not support one.
7. Keep screenshot inputs and outputs paired. Store captured source images in `raw/`, promotional compositions in `marketing/`, preserve the same filename/order between them, and update `<locale>/screenshots/upload-manifest.json` whenever the selected files or order changes. Keep each localized capture under its own platform and language directory. Resolve manifest paths relative to that locale's screenshot directory.
8. Validate the hierarchy and content before handoff: no misplaced root assets, no platform mixing, no stale legacy destinations, no missing manifest entries, and no asset referenced by a manifest that is absent. Use the repository's metadata, screenshot, image, and whitespace validators when available.
9. Report the resulting package tree, supported locale set, changed text destinations, changed binary assets, validation results, and any owner-only upload or submission steps. Repository preparation does not authorize App Store Connect, TestFlight, Apple Developer, or CloudKit actions.

## Content boundaries

- Follow the repository's release-note contract for language, audience, locale, version ranges, and eligible changes. This skill describes where content belongs; it does not override how notes are written.
- Keep customer-facing notes free of code identifiers and implementation details. Do not move internal QA, contracts, specifications, or workflow notes into store-facing files.
- In Ecelyo, do not create or restore in-app release-note payloads or catalog entries; the native tester handoff is `TestFlight/WhatToTest.en-US.txt`.
- Do not upload assets, submit a build, manage testers, or deploy a schema as part of processing a release section. Stop at the repository handoff and state the owner-controlled next action.

## Completion checklist

- [ ] Target version and package completeness are confirmed.
- [ ] iOS and macOS trees are separate and internally consistent.
- [ ] Public notes, localized store fields, and TestFlight copy are in their distinct destinations.
- [ ] Product-page assets are separated from screenshot assets.
- [ ] Raw/marketing screenshot pairs and upload manifests agree.
- [ ] No root-level or legacy metadata folders were introduced.
- [ ] Validators and `git diff --check` pass.
- [ ] All intended changes are committed through the repository's required branch/PR workflow.
