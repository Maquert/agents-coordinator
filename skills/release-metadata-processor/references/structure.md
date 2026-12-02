# Ecelyo release-metadata structure

This reference records the current Ecelyo layout observed in the versioned release packages. Use it with the repository's `release-metadata/README.md`, which remains the project-level source of truth if the layout evolves.

## Complete version package

The current complete package shape is:

```text
release-metadata/
├── README.md
└── versions/
    └── <version>/
        ├── README.md
        ├── iOS/
        │   ├── RELEASE_NOTES.md
        │   ├── <locale>/
        │   │   ├── app-description.md
        │   │   ├── keywords.md
        │   │   ├── promotional-text.md
        │   │   └── release-notes.md
        │   │   └── … one directory for each supported store locale
        │   ├── TestFlight/
        │   │   └── WhatToTest.en-US.txt
        │   ├── product-page/
        │   │   ├── README.md
        │   │   ├── header.png
        │   │   ├── search-results-ios-en-US.png
        │   │   ├── hero-source/
        │   │   └── *.md
        │   └── screenshots/
        │       ├── iPhone/{raw,marketing}/*.png
        │       ├── iPhoneDuo/{raw,marketing}/*.png
        │       ├── iPad/{raw,marketing}/*.png
        │       └── upload-manifest.json
        └── macOS/
            ├── RELEASE_NOTES.md
            ├── <locale>/
            │   ├── app-description.md
            │   ├── keywords.md
            │   ├── promotional-text.md
            │   └── release-notes.md
            │   └── … one directory for each supported store locale
            ├── TestFlight/
            │   └── WhatToTest.en-US.txt
            ├── product-page/
            │   ├── README.md
            │   └── *.md
            └── screenshots/
                ├── macOS/{raw,marketing}/*.png
                └── upload-manifest.json
```

The `<locale>/` entries are dynamic. `en-US` is always required; replace `<locale>` with every additional language/locale supported by the project and its App Store listing. The current Ecelyo package happens to include `en-US` and `es-ES`, but those are examples of the current data, not a universal language set. The `*.md` entries are named documents, not a requirement to create empty placeholders. Add only fields and evidence required by the current release and store surface.

## Details kept outside versions

Everything that changes with a release lives under `versions/<version>/<platform>/`. A few details do not, and the project's `release-metadata/README.md` says which:

- `release-metadata/README.md` — the index: layout, locale coverage and gates, ownership, validation commands. Keep it at the root; it is not part of any version.
- `release-metadata/app/` (optional) — version-independent, app-level material that is not re-authored per release: for example app compliance and legal metadata, App Review information and release settings, tone/claim reviews, and the TestFlight *Beta App Description* (`app/<locale>/beta-app-description.md`; it is app-level, not per build). Cartenario uses this directory. Ecelyo keeps its shared compliance documents in `iOS/product-page/` instead; follow whichever the project README documents and do not duplicate a document in both places.
- Files that tools require elsewhere stay where the tool expects them, for example Xcode Cloud's repository-root `TestFlight/WhatToTest.<locale>.txt` when the Xcode project references it. Validate that such a file matches its versioned source instead of moving it.

Never put version-specific notes, locale fields, or screenshots in these outside locations, and never recreate legacy root folders (`release-metadata/<locale>/`, `release-metadata/product-page/`, `release-metadata/screenshots/`). A validator should fail if they reappear.

## Preparing a new version

Copy the latest complete package to `versions/<new-version>/`, then edit it; do not rewrite older packages. Scripts should resolve the package from the project's marketing-version source of truth (Cartenario: `scripts/appstore/release_paths.py` reading `MARKETING_VERSION`) rather than hard-coding a version directory.

## Project-specific variations

The tree above is Ecelyo's. A project may legitimately vary it as long as its README documents the variation and validators enforce it. Cartenario, for example, keeps screenshots as `screenshots/<device>/<locale>/` with only composed images committed (raw captures stay in ignored build output), has no `upload-manifest.json` until an upload script exists, and has a macOS package with only What's New notes until the Mac listing is prepared. Record such gaps as explicit pending work, not as empty placeholders.

## Ownership map

| Destination | Audience or role | Platform scope |
| --- | --- | --- |
| `RELEASE_NOTES.md` | Repository-readable public release handoff | One file per platform |
| `<locale>/release-notes.md` | Plain copy for the store's What's New field | One file per supported platform locale; `en-US` is mandatory |
| `<locale>/app-description.md` | Store product description | One file per supported platform locale |
| `<locale>/promotional-text.md` | Store promotional text | One file per supported platform locale |
| `<locale>/keywords.md` | Store keyword field | One file per supported platform locale |
| `TestFlight/WhatToTest.en-US.txt` | English tester guidance for the native TestFlight launch screen | One file per platform (or the repository-root copy a tool requires, kept identical) |
| `release-metadata/app/` | Version-independent app-level documents (compliance, review settings, beta app description) | Shared by both platforms |
| `product-page/` | Store listing creative, evidence, and supporting documents | One directory per platform |
| `screenshots/*/raw/` | Captured source screenshots | One device class per directory |
| `screenshots/*/marketing/` | Composed promotional screenshots | Mirrors the matching raw tree |
| `screenshots/upload-manifest.json` | Explicit upload selection and order | One manifest per platform |

## Platform-specific rules

### Locale matrix

- Derive the locale set from the project's supported languages and App Store listing configuration, not from this reference's example tree.
- Keep `en-US` in every prepared platform package, even when the project supports other languages.
- Add or remove other locale directories only when the project supports or stops supporting those locales. Keep every required store field in parity within each locale directory.
- A platform may have a different supported-locale set from another platform only when the project's store configuration explicitly says so; do not assume iOS and macOS are identical.
- Do not create empty locale directories. If a locale is supported but a required field is not ready, report the incomplete package instead of hiding the gap.

### iOS and iPadOS

- Keep iPhone, iPhone Duo, and iPad screenshot assets in separate directories.
- The approved device class and orientation set come from the repository's screenshot workflow; do not retain historical device captures merely because an old brief mentions them.
- The iOS product-page package owns `header.png`, `search-results-ios-en-US.png`, hero-source inputs, and shared App Store Connect compliance/review evidence.
- Regenerate the search-results canvas when its raw iPhone sources change. It is not a screenshot upload manifest entry unless the store workflow explicitly requires it.

### macOS

- Keep Mac screenshots under `screenshots/macOS/{raw,marketing}/`.
- Keep Mac product-page documents in `macOS/product-page/`. Apple does not use the iOS header/search-results canvas for the Mac listing, so do not copy those iOS assets into the Mac package.
- The Mac README may link to shared evidence stored in `iOS/product-page/`; do not duplicate shared compliance or review documents.

## Structural invariants

- Every manifest path resolves from its own platform screenshot directory and points to a real file.
- Raw and marketing variants use aligned filenames and numeric order.
- Screenshots are generated and validated by the repository's capture/composition scripts; do not hand-edit them to disguise a broken render.
- Versioned files must not be replaced by a shared root asset or a cross-platform symlink.
- A partial preliminary package is not evidence that a release is ready. Missing product-page assets, screenshots, manifests, or platform notes remain explicit work.
- Historical packages can be thinner than the current complete shape. Preserve their historical contents; apply the current structure to new or actively prepared packages unless the project contract says otherwise.
