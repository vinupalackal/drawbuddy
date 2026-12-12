# Cross-platform testing and acceptance

Product execution is NOT_RUN. The [traceability matrix](traceability.md) maps the scoped journeys.

## Toolchain inventory

| Component | Verified local observation | Before Phase A build |
| --- | --- | --- |
| Flutter and Dart | Installed Flutter cache and isolated benchmark SDK metadata report Flutter 3.47.9 and Dart 3.13.7; Dart executable version matched. | Confirm three-target compatibility, SDK provenance and application dependency pins. |
| Mac web | Installed Chrome 158.0.8127.108 and Safari 26.6.2 bundle metadata. | Verify actual runtime and approve version floors. |
| Xcode and iOS | Xcode 27.2 (27B52); iPhoneOS and simulator SDKs 27.2; CocoaPods executable on PATH. Xcode SDK queries succeeded with cache and filesystem diagnostics. | Verify Flutter/Xcode integration, simulator runtime, required dependency tooling, and signing where applicable. |
| Android | No SDK configuration, SDK at checked locations, adb or sdkmanager on PATH, or usable JDK discovered. | Locate or authorize compatible JDK, SDK, build tools and Gradle, confirm licenses and verify both emulator and physical environments. |

## Test layers and gates

- **Entry:** owner approves the scope amendment and provisional Flutter architecture. Verify tool compatibility before scaffolding. Obtain any needed dependency or signing authorization.
- **A–D:** domain unit and widget tests cover navigation, themes, deterministic geometry, input cancellation, history and layers. Adapter and serialization tests cover stale writers, quotas, interrupted commits, migration, portable backup round-trip and corrupt imports. Authored content fixtures verify offline readiness, progress, pinned versions and licensing.
- **E Mac web:** actual Chrome and Safari on macOS each pass guest drawing, responsive navigation, keyboard and VoiceOver journeys, PWA provisioning and compatible offline updates, multi-tab protection and local recovery. Record per-browser failures and blockers.
- **F native:** after Mac web MVP, verify signed development or release-candidate builds as appropriate for iPhone and Android. Simulators and emulators support development integration tests. Physical acceptance covers touch, backgrounding, process termination, local files, offline restore, VoiceOver and TalkBack. Stylus acceptance applies where actual capability is supported.
- **G release:** verify functional regression, accessible UI, data integrity, bounded import, local artwork privacy, packaging and release documentation. Production performance thresholds and distribution channels require approval; benchmark targets are separate. Use synthetic artwork and rights-cleared activities.
- **H deferred:** collect remaining physical browser and iPad evidence and outstanding comparative work using existing task IDs. Keep physical device, simulator/emulator, and comparative evidence distinct. Final architecture selection and Phase 0 acceptance remain separate owner gates.
