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

## Ownership map

| Destination | Audience or role | Platform scope |
| --- | --- | --- |
| `RELEASE_NOTES.md` | Repository-readable public release handoff | One file per platform |
| `<locale>/release-notes.md` | Plain copy for the store's What's New field | One file per supported platform locale; `en-US` is mandatory |
| `<locale>/app-description.md` | Store product description | One file per supported platform locale |
| `<locale>/promotional-text.md` | Store promotional text | One file per supported platform locale |
| `<locale>/keywords.md` | Store keyword field | One file per supported platform locale |
| `TestFlight/WhatToTest.en-US.txt` | English tester guidance for the native TestFlight launch screen | One file per platform |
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
