# Official Platform Source Matrix

Use this matrix as the source registry for task planning and execution. Select only the rows
applicable to the task, but do not omit a required platform source because an implementation is
shared across platforms.

## Source rules

1. Prefer first-party platform documentation, official design guidance, and published standards.
   Treat community posts, forums, and vendor-independent articles as supplementary only; they must
   not override an applicable official source.
2. Keep design sources and implementation sources separate. Design work consults the platform's
   human-interface or design guidance first. Implementation work consults the exact framework/API
   documentation, availability notes, migration notes, and official samples used by the change.
3. Record each consulted source as a direct URL with its purpose and the decision or constraint it
   supplied. Record the consultation date when the source is version-sensitive.
4. If a required official source is unavailable, contradictory, or does not cover the decision,
   record the gap and ask the human before treating the decision as settled.

## Main capabilities and source families

| Capability | Required source family | Typical evidence |
| --- | --- | --- |
| UI, interaction, layout, navigation, controls, visual hierarchy | Platform HIG or official design system | Component choice, interaction pattern, layout and behavior decisions |
| Framework and API implementation | Official framework/API reference and platform release notes | API availability, signatures, lifecycle, deprecations, compatibility |
| Accessibility and inclusive interaction | Platform accessibility guidance plus applicable standards | Labels, focus, Dynamic Type/text scaling, contrast, keyboard/assistive input |
| Persistence, networking, privacy, and security | Official platform framework and security/privacy documentation | Storage model, permissions, data handling, threat and failure decisions |
| Performance, concurrency, and resource lifecycle | Official performance/concurrency guidance and API contracts | Main-thread isolation, cancellation, memory, rendering and responsiveness decisions |
| Testing, previews, build, and release | Official testing/build/distribution documentation | Test strategy, simulator/device matrix, build settings and release gates |

## Platform source matrix

| Platform or target | Design source to consult during definition | Implementation sources to consult during execution |
| --- | --- | --- |
| Apple iOS | [Human Interface Guidelines — Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios) | [SwiftUI](https://developer.apple.com/documentation/swiftui), [UIKit](https://developer.apple.com/documentation/uikit), and the exact API pages used |
| Apple iPadOS | [Human Interface Guidelines — Designing for iPadOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ipados) | [SwiftUI](https://developer.apple.com/documentation/swiftui), [UIKit](https://developer.apple.com/documentation/uikit), and the exact iPadOS API pages used |
| Apple macOS | [Human Interface Guidelines — Designing for macOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-macos) | [SwiftUI](https://developer.apple.com/documentation/swiftui), [AppKit](https://developer.apple.com/documentation/appkit), and [Mac Catalyst](https://developer.apple.com/documentation/uikit/mac-catalyst) when applicable |
| Apple watchOS | [Human Interface Guidelines — Designing for watchOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-watchos) | [SwiftUI](https://developer.apple.com/documentation/swiftui), [WatchKit](https://developer.apple.com/documentation/watchkit), and the exact watchOS API pages used |
| Apple tvOS | [Human Interface Guidelines — Designing for tvOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-tvos) | [SwiftUI](https://developer.apple.com/documentation/swiftui), [UIKit](https://developer.apple.com/documentation/uikit), and the exact tvOS API pages used |
| Apple visionOS | [Human Interface Guidelines — Designing for visionOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos) | [SwiftUI](https://developer.apple.com/documentation/swiftui), [RealityKit](https://developer.apple.com/documentation/realitykit), [ARKit](https://developer.apple.com/documentation/arkit), and the exact spatial API pages used |
| Apple widgets, Live Activities, controls, or complications | [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) and the target platform HIG | [WidgetKit](https://developer.apple.com/documentation/widgetkit) and [App Intents](https://developer.apple.com/documentation/appintents) plus the exact feature API pages used |
| Apple accessibility, localization, or internationalization | [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) | [Apple Accessibility](https://developer.apple.com/accessibility/), [SwiftUI accessibility](https://developer.apple.com/documentation/swiftui/accessibility), and the exact localization/accessibility API pages used |
| Apple tests, previews, builds, or distribution | Platform HIG when UI evidence is involved | [XCTest](https://developer.apple.com/documentation/xctest), [Swift Testing](https://developer.apple.com/documentation/testing), [Xcode](https://developer.apple.com/documentation/xcode), and the applicable distribution documentation |
| Android | [Material Design 3](https://m3.material.io/) and the applicable [Android design guidance](https://developer.android.com/design) | [Android Developers](https://developer.android.com/), [Jetpack Compose](https://developer.android.com/develop/ui/compose), and the exact Android API pages used |
| Web | Applicable standards and design guidance for the target experience | [WHATWG HTML Living Standard](https://html.spec.whatwg.org/), [W3C CSS](https://www.w3.org/Style/CSS/), [W3C WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/), and [MDN Web Docs](https://developer.mozilla.org/en-US/) for browser/API compatibility details |
| Windows | [Microsoft Fluent 2](https://fluent2.microsoft.design/) | [Microsoft Learn](https://learn.microsoft.com/windows/apps/), [Windows App SDK](https://learn.microsoft.com/windows/apps/windows-app-sdk/), and the exact Windows API pages used |
| GTK/Linux desktop | [GNOME Human Interface Guidelines](https://developer.gnome.org/hig/) when targeting GNOME | [GTK documentation](https://docs.gtk.org/), the target desktop environment's official documentation, and the exact API pages used |
| Cross-platform framework | Each target platform's design source above | The framework's official documentation plus every target platform's exact API and compatibility documentation |

## Apple universal-app rule

For a shared SwiftUI view or other universal Apple implementation, consult the HIG for every
supported platform during definition. During execution, consult SwiftUI and the exact API pages,
then re-check each platform HIG for platform-specific input, navigation, windowing, sizing,
keyboard, pointer, accessibility, and presentation behavior. Do not treat a shared source file as
evidence that the behavior is identical across platforms.
