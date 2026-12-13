## Context

Reuse the Mac web runner's session directories, diagnostics and aggregate verdict approach. The shared Flutter application already has synthetic project checks; iOS has a RunnerTests scaffold, with no native UI automation target verified. Android API 36 and NDK 28.2.13676358 are configured but a usable SDK and JDK 17 are missing here. Xcode 27.2 is locally visible, CoreSimulator access is restricted, and prior iOS build and launch evidence comes from the owner.

## Goals / Non-Goals

Exercise real app, OS input and file operations with traceable evidence and disposable synthetic artwork. Keep physical touch, responsiveness, performance and VoiceOver/TalkBack separate. Do not add services, change acceptance criteria, replace web bundles or activate CI in this proposal.

## Decisions

### Layered automation

| Option | Compatible path to verify | Strengths and limits | Cost / disposition |
| --- | --- | --- | --- |
| Flutter integration_test | Bundled in the local Flutter 3.47.9 SDK; its manifest admits Dart 3.13.7. Verify resolution and both builds against pinned SDKs. | Shared deterministic Flutter actions, keys, logical snapshots, layout, app screenshots and pixel assertions. Widget-generated pointers do not prove native injection. OS pickers and share UI require a separate driver. | SDK dev dependency; recommended shared layer. |
| XCUITest | Xcode XCTest toolchain is present. Verify UI-test build and runtime on Xcode/iOS 27.2 and validate physical signing separately. | Native semantic identifiers, pinch, supported orientation controls, terminate/relaunch and screenshots. Arbitrary synchronized contacts, picker/share destination and system view access need a spike. | One iOS team-owned driver; recommended. |
| Android UI Automator | Verify artifact resolution and instrumentation build with JDK 17, AGP 9.1.0 and API 36 before pinning. | Cross-app UI, accessibility properties, gestures, rotation and screenshots; use scoped adb process lifecycle operations. System picker and chooser variants and pinch delivery require target verification. | One Android instrumentation driver and reviewed test-only dependencies; recommended. |
| Patrol | Exact package/CLI and Flutter/Xcode/Gradle compatibility unverified. | Combines Flutter and native UI APIs. It still needs proof of exact gesture delivery and share receivers. | Defer to a bounded spike if narrow drivers are insufficient. |
| Appium | Verify server, drivers, Xcode 27.2 and API 36 support before consideration. | Cross-platform orchestration over native drivers, with possible multi-action gestures. Does not establish that Flutter received simultaneous native touches. | Extra server, driver tooling and signing maintenance. Defer unless selected drivers cannot meet a requirement. |

References: [Flutter testing](https://docs.flutter.dev/testing/overview), [Apple XCUIAutomation](https://developer.apple.com/documentation/xcuiautomation), [Android UiObject gestures](https://developer.android.com/reference/androidx/test/uiautomator/UiObject), [Patrol platform API](https://patrol.leancode.co/native-to-platform-migration), [Appium drivers](https://appium.io/docs/en/latest/ecosystem/drivers/).

### Runner, isolation and evidence

Proposed Node runner selects an explicit device if multiple are eligible and routes scenarios to the declared driver. Preflight checks SDK versions, runtime availability, device type, build/install privileges, test identity, disk space and required driver capabilities. A focused run builds its own minimum fixture. Continue independent scenarios after nonfatal failure, retain a nonzero aggregate for failed or blocked required scenarios and never count stages as scenarios. A dry preflight cannot report scenario PASS.

Use dedicated test bundle/package identities and isolated data directories on allowlisted targets. Confirm the test identity and project ID before any mutation or kill. Never clear owner app data, erase a device, or terminate unrelated processes. Use stable Flutter keys and native accessibility identifiers without replacing user-facing labels. Derive drawing coordinates from measured canvas bounds. Test-only observation may read synthetic snapshots and viewport metrics but cannot perform the interaction under test. Keep diagnostics and test setup unavailable to release builds. A share sheet opening does not prove delivery. Use a private test receiver or local system destination and inspect resulting bytes. Avoid iCloud, external sharing, real artwork, and unnecessary identifiers in reports.

Write a unique local evidence directory with Markdown, JSON, JUnit, environment/toolchain, executable/test variant hash, timestamps, logs, screenshot and geometry metadata, synthetic committed document snapshots and validated file results. Separate verdict, harness type, actual target type and input source. Classify permission/toolchain failures as BLOCKED_ENVIRONMENT, unsupported injection or observable handoff as BLOCKED_UNSUPPORTED, missing devices as BLOCKED_UNAVAILABLE, and unattempted checks as NOT_RUN. A native gesture verdict requires evidence that the expected contacts or OS events reached the app. Widget input is not physical touch.

### First evidence and CI

Prioritize N08 and N07. Collect the failing portrait screenshot, actual viewport/DPR/safe area, toolbar and canvas bounds and input trace first. Compare button zoom with genuine two-contact events and a separately recorded trackpad attempt. No reported failure is explained by an earlier compact widget pass. Require no overflow and scroll reachability using geometric assertions. Defer new numeric usability limits until reviewed.

Propose independent manual-dispatch jobs for an allowlisted macOS simulator host and a compatible Android emulator host, with pinned tools, confirmed device readiness, local results and JUnit. No automatic triggers, untrusted changes on privileged hosts, remote provisioning, pushes or artifact uploads. Keep signing on its approved local device path and physical evidence distinct.

## Risks / Trade-offs

OS chooser UIs and app semantics vary by OS, locale and target. Use known local destinations and stable identities and block unsupported surfaces rather than substituting mocks. Multiple drivers cost maintenance but keep native coverage independent and avoid additional wrappers. Device runtime and timing validation remains an execution gate. Test-app variants establish evidence about those variants.

## Owner decisions before apply

1. Approve this change, SDK test dependency and staged XCUITest/UI Automator approach. Approve exact new Android pins only after compatibility checks. Patrol/Appium would require separate review.
2. Approve dedicated test app identifiers, disposable destinations, permitted simulator/emulator and physical devices, and any physical signing changes. Agree on handling portrait usability thresholds if new numeric limits become necessary.
3. Approve operator access before physical runs and separately approve any self-hosted workflow enablement. Keep evidence local unless separately authorized.

### D.1 operator-assisted iOS pan decision

On 2026-12-13 the owner approved operator-assisted OS-delivered iOS
simulator touch for standalone two-finger N07 pan with automated capture
and verdict. This exception changes the input delivery mechanism only.
Use a dedicated isolated app and project. Bind the contact and viewport
evidence to the selected device, session, source and build. Leave the
scripted XCTest pan limitation in its own record. Flutter-generated,
trackpad, Android and physical input remain independently classified.
This decision authorizes no private API, dependency, purchase or signing.
