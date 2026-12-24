# Platform RAG Appendixes

These appendixes are a runtime source registry, not a universal reading list. Select only the
appendix matching the task's actual platform and framework, then consult its linked official
documentation in real time. Do not load or apply unrelated platform appendixes.

## Runtime selection rules

1. Identify the target platform, framework, and capability before selecting an appendix. If the
   task targets more than one supported platform, select every matching appendix.
2. Use official design guidance during definition/design and exact official framework/API pages
   during implementation and validation. Community posts and search-result summaries are not
   implementation evidence.
3. Record each source consulted as a direct URL, phase, access date, and decision or constraint it
   supplied. Expand the selected appendix with narrower official topic pages as the task requires.
4. If the task targets a platform outside these appendixes, or the official sources conflict or do
   not answer a material question, ask the human and record the source gap before proceeding.

## Appendix A — Apple devices and Swift

Use for Swift-based Apple work, including iOS, iPadOS, macOS, visionOS, watchOS, tvOS, widgets,
and other Apple targets.

### Design sources

- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines)
- [Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios)
- [Designing for iPadOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ipados)
- [Designing for macOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-macos)
- [Designing for visionOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos)
- [Designing for watchOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-watchos)
- [Designing for tvOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-tvos)

Consult the platform-specific HIG for every supported target during definition. A shared SwiftUI
view targeting iOS and macOS requires both the iOS and macOS HIG; a shared view targeting visionOS
also requires the visionOS HIG.

### Implementation and validation sources

- [SwiftUI](https://developer.apple.com/documentation/swiftui)
- [UIKit](https://developer.apple.com/documentation/uikit) for iOS, iPadOS, and UIKit-based targets
- [AppKit](https://developer.apple.com/documentation/appkit) for macOS-specific behavior
- [RealityKit](https://developer.apple.com/documentation/realitykit) and [ARKit](https://developer.apple.com/documentation/arkit) for spatial features
- [WatchKit](https://developer.apple.com/documentation/watchkit) for watchOS-specific behavior
- [WidgetKit](https://developer.apple.com/documentation/widgetkit) and [App Intents](https://developer.apple.com/documentation/appintents) for widgets, controls, Live Activities, and intents
- [Apple Accessibility](https://developer.apple.com/accessibility/) and the relevant framework accessibility documentation
- [XCTest](https://developer.apple.com/documentation/xctest), [Swift Testing](https://developer.apple.com/documentation/testing), and [Xcode](https://developer.apple.com/documentation/xcode) for testing and build validation

Add the exact symbol, availability, migration, concurrency, persistence, security, or testing
pages used by the task to its source ledger.

## Appendix B — Android and Kotlin

Use for Android implementation written in Kotlin, including native Views and Jetpack Compose.

### Design sources

- [Material Design 3](https://m3.material.io/)
- [Android design guidance](https://developer.android.com/design)

### Implementation and validation sources

- [Android Developers](https://developer.android.com/)
- [Jetpack Compose documentation](https://developer.android.com/develop/ui/compose/documentation)
- [Kotlin documentation](https://kotlinlang.org/docs/)
- [Android accessibility guidance](https://developer.android.com/guide/topics/ui/accessibility)

Consult the exact Android SDK, Jetpack, Compose, lifecycle, permission, persistence, concurrency,
testing, or Gradle pages required by the task. Do not assume Compose behavior from general Kotlin
documentation, or Kotlin behavior from Material guidance.

## Appendix C — React frontend applications

Use for frontend applications built with React. React does not replace the web platform or the
project's design system; consult each relevant layer.

### Design and accessibility sources

- The repository's official product/design system documentation, when present
- [W3C WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/)
- [WHATWG HTML Living Standard](https://html.spec.whatwg.org/)
- [W3C CSS](https://www.w3.org/Style/CSS/)

### Implementation and validation sources

- [React documentation](https://react.dev/)
- [React API reference](https://react.dev/reference/react)
- The official documentation for the repository's actual framework or build tool, such as Next.js,
  Vite, or Remix, when present
- [TypeScript documentation](https://www.typescriptlang.org/docs/) when the project uses TypeScript
- [MDN Web Docs](https://developer.mozilla.org/en-US/) for browser API and compatibility details

Record the actual React version, framework/build tool, browser targets, and exact API or standards
pages consulted. Do not assume that React documentation covers routing, rendering, CSS, browser
compatibility, accessibility conformance, or framework-specific behavior.
