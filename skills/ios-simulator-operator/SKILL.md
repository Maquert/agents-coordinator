---
name: ios-simulator-operator
description: Create, reuse, and remove iOS and iPadOS Simulator devices from a project's current AGENTS.md and validation matrix, keeping shared devices generic and scenario-specific devices temporary.
---

# iOS Simulator Operator

## Choose the required set

- Read the current repository's `AGENTS.md`, `README.md`, and any referenced device matrix or test configuration before changing the simulator inventory.
- Treat the current project's canonical device matrix as the source for model, runtime, and device role. Distinguish operating-system platforms from hardware profiles: iPhone Duo is an iOS device profile, while `My Mac` is the macOS host and is not a simulator.
- Simulator devices are host-wide and can be shared between projects. Prefer one generic Apple device name per required model/runtime (for example, `iPhone 17`) rather than project-prefixed names.
- Reuse an existing device only when its device type and runtime match the required destination. Create only missing required devices, and leave them shutdown unless the user asks to boot them.

## Inspect and change inventory

- Inspect available device instances and runtimes with `xcrun simctl list --json devices available` and `xcrun simctl list runtimes --json`. Confirm exact device type identifiers and runtime identifiers before creation.
- For a project-specific destination check, use `xcodebuild -showdestinations` with that project's scheme. This is discovery, not evidence that builds or tests have passed.
- Delete only the devices included in the user's or project instructions. A clear request to wipe all simulators authorizes deleting all simulator device instances across projects; it does not authorize removing installed runtimes or SDKs. For narrower cleanup, target exact obsolete UDIDs and preserve unrelated devices.
- If adding a compatible simulator requires dropping or replacing an existing device, ask the user before deleting or replacing it. Identify the existing simulator by name, device type, runtime, UDID, and state, and explain the compatible profile that needs to be added. Do not assume a mismatched runtime makes a host-wide simulator disposable.
- Before deleting a narrower set, inspect whether the target is booted and verify its name, device type, and runtime. Do not erase or reset a device as a substitute for deleting it.
- After creation or deletion, re-list devices and compare the inventory with the required matrix. Report any unavailable model or runtime instead of substituting a different device silently.

## Scenario-specific devices

- Use project-prefixed simulator names only when a specific workflow needs isolated state, such as locale-specific App Store screenshot capture. These are temporary workflow instances, not additions to the shared canonical set.
- Give each run a unique name, retain the exact UDID returned by creation, and remove only those created UDIDs on normal completion and on handled failure or interruption. Shutdown before deletion when needed. Never leave a run-specific simulator behind intentionally.
- Do not create `Cartenario App Store ...` devices during ordinary builds or tests. Create them only for the Cartenario App Store screenshot capture workflow, and remove them when that run ends.

## Reporting

- State the canonical device names and runtimes, whether the Mac destination is a host, and the number of devices added or removed.
- Do not claim platform, SDK, build, or test support from an inventory listing alone. Validate through the relevant project scheme and checks when requested.
