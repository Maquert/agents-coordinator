---
name: simulator-cleaner
description: Remove custom-named or stale iOS and iPadOS Simulator device instances that violate the applicable AGENTS.md policies while preserving required shared and active scenario devices.
---

# Simulator Cleaner

Use this skill when the user asks to clean obsolete or nonconforming simulator devices. A discovery of stale devices during unrelated work is not by itself authorization to delete them.

## Determine the allowed inventory

- Read `~/.agents/AGENTS.md` and the target project's root `AGENTS.md`, plus its device matrix, README, test configuration, and simulator scripts when present.
- Treat explicit simulator requirements in the applicable `AGENTS.md` files as policy. Record each permitted device's generic name, CoreSimulator device type identifier, and runtime identifier/version. A matching name alone is not enough.
- For host-wide cleanup, account for the union of required shared profiles across the in-scope projects. For project-scoped cleanup, preserve generic devices required by other known projects; do not assume one project's matrix governs the whole host. If the cleanup scope or another project's dependency is unclear, report candidates and ask before deleting them.
- Keep installed runtimes and SDKs. This skill removes simulator device instances only; it does not uninstall or download runtimes.

## Identify deletion candidates

- Inventory devices and runtimes with `xcrun simctl list devices --json` and `xcrun simctl list runtimes --json`.
- Keep devices whose name, device type, and runtime match an allowed profile. Treat duplicate instances, noncanonical custom names, mismatched device types, and runtimes no longer required by any in-scope `AGENTS.md` as cleanup candidates.
- Custom names are allowed only when the matching project instructions permit them for a specific active workflow. For example, `Cartenario App Store ...` instances belong only to App Store screenshot capture. Check whether that workflow is still running; keep its devices until it completes, and let its exact-UDID cleanup remove them. Remove abandoned scenario devices only after confirming the run is no longer active.
- Inspect every candidate's name, UDID, device type, runtime, and state before deletion. Never delete a shared device still required by another in-scope project.

## Delete and verify

- Delete candidates by exact UDID. If one is booted, shut down that device first, then delete it with `xcrun simctl delete <UDID>`.
- Do not use `simctl delete all` for routine cleanup. Use it only when the user explicitly asks for a full simulator wipe.
- Do not erase or reset a simulator as a substitute for deleting it.
- Re-list devices after cleanup. Confirm every required profile remains available with its exact name, device type, and runtime, and that each intended candidate is gone. Leave retained devices shutdown unless the user requested otherwise.
- Report how many devices were deleted and retained, with names and runtimes; report any runtime or profile mismatch that could not be resolved safely.
