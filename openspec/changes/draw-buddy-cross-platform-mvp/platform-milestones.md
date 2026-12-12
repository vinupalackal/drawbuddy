# Draw Buddy platform milestones

Current web bundle inventory is `53ef2edf4fe48fa0ba74e9ee5461fd03f48c423cd769263172ba2170352a1993`. Canonical acceptance is 2/20. Milestones track platform evidence within the existing tasks.

| Platform | Implementation | Offline verification | Actual runtime | Outstanding acceptance | Status |
| --- | --- | --- | --- | --- | --- |
| Mac web | Drawing, local projects, backup, export, bundled activities and staged PWA updates implemented | Static, domain and v1 fixture checks, mocked IndexedDB and worker checks | 30/30 unique current-release scenario/browser pairs passed across the full and focused runs. Latest integrated online run was 22 PASS. | Full keyboard and visible focus, VoiceOver, real quota and applicable migration interruption, authored attempt lifecycle and printing, exact drawing geometry and trackpad checks | OPEN |
| Native iPhone | Flutter and Xcode host with native storage, picker/sharing, lifecycle and touch implemented | Shared domain checks apply. Xcode 27.2 visible; deployment target iOS 15.0 | Owner verified corrected simulator build, install and launch. Functional simulator journeys and physical runtime NOT_RUN | On-device persistence/lifecycle, file picker/share, native offline and touch/VoiceOver acceptance | BLOCKED / NOT_RUN |
| Native Android | Flutter and Gradle host with native storage, picker/sharing, lifecycle and touch implemented | Shared domain checks apply. Gradle 9.3.1, AGP 9.1.0, JDK 17 configuration | Usable SDK/JDK unavailable in checked environment. Emulator and physical runtime NOT_RUN | Toolchain, private transactional storage, lifecycle, file picker/share, native offline and touch/TalkBack acceptance | BLOCKED / NOT_RUN |

## Earlier current-release evidence and follow-up

- [Targeted offline](../../../app/results/acceptance-20261212031747762/report.json) and [latest offline rerun](../../../app/results/acceptance-20261212050643009/report.json) passed in Chrome and Safari. Verified origin denial, revisions 1 to 2, offline PNG/JPEG dimensions and ink, editable backup export and authored previews.
- [Editable backup](../../../app/results/acceptance-20261212031826782/report.json) passed in both. The restored copy moved from revision 0 to 1 and the original remained unchanged. This uses an injected file-picker selection through the real importer.
- [Safari predecessor](../../../app/results/acceptance-20261212031858011/report.json) and [Chrome predecessor](../../../app/results/acceptance-20261212030952164/report.json) passed independently.
- [Earlier integrated](../../../app/results/acceptance-20261212032047862/report.json) and [subsequent integrated](../../../app/results/acceptance-20261212050413989/report.json) showed the same failure pattern. The original was corrupted as intended, then the runner selected its same-name imported copy at revision 1. It now selects the original by revision. Responsive was not reached in either run on this release.
- [Latest safe update](../../../app/results/acceptance-20261212050722027/report.json) passed in both. Both rejected incompatible and damaged candidates, deferred a verified candidate with two old clients, protected the draft until a successful save, then preserved the committed revision through activation and origin denial. [Competing-tab evidence](../../../app/results/acceptance-20261212030904984/report.json) verifies stale-base and released-token rejection in both.
- Four owner Flutter tests passed. These include pixel export, session drawing retention, effective theme radios and deterministic transform/history. These earlier checks predate the current 30/30 milestone below.

## Canonical disposition

| Tasks | Evidence and remaining gates |
| --- | --- |
| 0.1, 1.2 | COMPLETE. Owner approval and platform scaffolding already accepted. |
| 1.1, 1.3 | OPEN. Native tooling/runtime, complete shell-route and current-release responsive verification remain. |
| 2.1–2.3 | OPEN. Domain tests cover inverse mapping, smoothing, order/opacity/visibility and undo/redo. Exact end-to-end tool geometry, layer composition after export/reopen, keyboard/AT and physical input remain. |
| 3.1–3.3 | OPEN. Both web browsers verified durable restoration, revision fencing, backups and image export. The fixed v1 fixture confirms compatible decoding without rewriting. Real quota, any applicable interrupted migration, native storage and cross-platform transfer remain. |
| 4.1–4.2 | OPEN. Bundled kite lesson, flower coloring, shape tracing and worksheet previews passed offline. Learner step and pinned activity ID have standalone serialization coverage. Real attempt creation/save/reopen and backup per activity, compatible content updates, accessible instructions and printing remain. |
| 5.1–5.2 | OPEN. Offline and safe update passed on current Chrome and Safari. Integrated completion, keyboard/VoiceOver and real quota/migration recovery evidence remain. |
| 6.1–6.2 | OPEN. Native platform adapters, builds, device acceptance and assistive technology remain. |
| 7.1–7.2 | OPEN. Release security, accessibility, performance, packaging, signing and owner acceptance remain. |
| 8.1–8.2 | DEFERRED. Additional browsers, iPad and the comparative benchmark remain separately tracked. |

## Integrated recovery retest gate

No newer owner execution was present after the latest integrated report. Its online, offline and update results total 22 PASS, 2 FAIL and 2 NOT_RUN. Focused predecessor passes are separate evidence and bring current-release coverage to 24/26 unique scenario/browser pairs with at least one pass. They do not resolve the integrated failure.

The integrated suite's editable import leaves two valid gallery summaries named Untitled web. The original was revision 11 and the separately restored copy advanced to revision 1. Both browsers selected the latter after the fault targeted the original ID, and the final inventories and screenshots show a writable Saved editor. The old runs do not expose the fault transaction snapshot or the active writer identity at that step. The focused predecessor sessions had just one project and passed on the same release.

The runner now checks the original ID and revision, envelope checksums and adjacent predecessor, uniquely identifies the gallery target by title and revision, and waits for that project's writer lease to clear. The IndexedDB fault transaction rechecks the captured head before writing. It changes only the current payload. Runtime assertions compare the entire stored row before and after attempting a draw in the read-only editor, compare the editor's export to the predecessor, and verify other project rows are unchanged. The responsive check starts from its own navigation if recovery has a nonfatal assertion failure. That failure still determines the aggregate verdict. New runner checks and standalone repository tests passed. Fresh actual browser evidence for the corrected sequence is pending. The release hash and canonical progress remain unchanged.

## Keyboard and native development follow-up

The [latest integrated suite](../../../app/results/acceptance-20261212051808370/report.json) passed all 22 online executions on web inventory `53ef2edf4fe48fa0ba74e9ee5461fd03f48c423cd769263172ba2170352a1993`. The same-release offline and safe-update passes remain valid. Both [injected quota tests](../../../app/results/acceptance-20261212052010589/report.json) passed. The [keyboard run](../../../app/results/acceptance-20261212052004735/report.json) passed in Safari and failed in Chrome, for 29/30 unique current-release browser/scenario passes. Chrome's failure screenshot shows Settings still on screen after Back. The prior report lacks per-key active-element traces. The runner now waits for Settings to exit and a rendering opportunity after Tab, and records each observed focus target. Actual Chrome closure still requires an owner run. VoiceOver and real browser quota exhaustion remain separate gates.

Initial native persistence is wired through the existing repository and autosave. Android uses the private no-backup files directory. iPhone uses app-private Application Support excluded from system backups. Native project snapshots retain the head, predecessor and writer lease and commit by replacing a flushed temporary file. The standalone file-backed test passed concurrent writer, stale lease/revision, interrupted staging, pinned lesson progress and predecessor recovery assertions. These checks exercised the Dart transport on macOS. Native bridge integration, simulator and device builds, lifecycle interruption on devices, touch and assistive technology, and the system file-picker and image sharing adapters remain open. The native gallery hides file actions until an adapter exists. The verified web bundle was preserved unchanged.

## Native handoff, lifecycle and input follow-up

| Platform | Implementation | Evidence and acceptance |
| --- | --- | --- |
| Mac web | Owner-tested release preserved at `53ef2edf4fe48fa0ba74e9ee5461fd03f48c423cd769263172ba2170352a1993` | 29/30 unique historical current-release passes, with no newer owner reports located. Chrome keyboard retest, VoiceOver, real quota, authored attempt/print, geometry and physical trackpad work remain open. |
| iPhone | App-private snapshots, system document picker, editable/PNG/JPEG/worksheet sharing, lifecycle save/lease recovery and native two-finger viewport controls wired | Swift bridge type-checked against the simulator SDK. Xcode 27.2 and iOS simulator SDK 27.2 discovered. Full simulator build blocked by CoreSimulator connection refusal plus DerivedData and SwiftPM/Clang cache permission errors. Simulator runtime listing, installation and actual operation remain unverified. |
| Android | Same shared workflows, with an Android system picker and chooser and a private read-only export provider with exact URI grants | API 36 / min API 24, JDK 17, NDK 28.2.13676358, Gradle 9.3.1 and AGP 9.1.0. SDK/JDK missing in checked environment. Build and device/emulator execution NOT_RUN. |

Accepted backup v1 format is unchanged. Reads are bounded before decoding. Imports are validated and stored as new project IDs. Android ages out temporary exports on app start. iOS removes canceled or failed handoffs and ages out completed files. The native SQLite-free store flushes a same-directory temporary snapshot before replacement, serializes calls and applies writer fencing. Desktop file-backed tests passed head preservation after interrupted staging, restart, predecessor integrity, backup round-trip and lease recovery on resume. They do not establish target-filesystem durability under power loss or preservation of an in-memory draft after forced termination. On resume, an editor can reacquire a lease only if its head revision remains current. A conflicting edit remains available in memory for explicit export.

The new Flutter channel and touch tests could not start because the test runner could not bind loopback. Static analysis, 15 native storage assertions, standalone Dart checks, 15 mocked web storage assertions, 19 Node checks, isolated web compilation and 12 strict validations passed. No further canonical task met all criteria. See the [iPhone and Android owner commands](../../../app/README.md#native-file-and-lifecycle-smoke).

## Radio-group keyboard retest

The [latest owner keyboard report](../../../app/results/acceptance-20261212053254011/report.json) fails in both browsers at Light theme. The screenshots show Dark selected and applied. The traces show the runner repeatedly tabbing to Dark and Back after choosing Dark. The pinned Flutter RadioGroup policy skips unselected radios in sequential traversal and uses arrows to move focus and selection. The browser runner now exercises Tab entry and exit, arrows, Space and Shift+Tab, and checks all radio checked states and the effective appearance. It then checks Settings Back focus restoration, toolbar navigation and layer/rename dismissal. Each delivered key records before and after DOM focus, role and checked state. No production widget or bundle changed. At the latest-verdict level the release has 28 PASS and 2 FAIL. The three new offline key tests and the existing 19 regressions passed. A corrected browser run is still required.

The owner reported a booted iPhone 18 Pro iOS 27.2 simulator with ID `6E81BFF0-034D-48E3-A4FE-4F233166C534` and CocoaPods 1.17.0. This session could confirm the CocoaPods version but CoreSimulator denied access to its device set, so app build/install/launch on that simulator remains owner-side. Existing Swift type-check evidence stands. Android remains blocked by unavailable SDK and usable Java. Canonical acceptance remains 2/20.

## Native runtime and durable draft review

No later owner Flutter transcript, simulator build log, or Runner.app was present in the inspected workspace. The owner-reported booted simulator still could not be accessed from the restricted session. The earlier iOS type-check remains valid for the bridge, and actual build, launch, drawing, lifecycle and file-handoff execution are still unverified. Android still has no usable SDK/JDK. The Mac web release and latest keyboard verdict remain unchanged at 28 PASS / 2 FAIL pending a corrected runner execution.

Native viewport metric changes now cancel an unfinished stroke and clear stale pinch contacts. A focused widget test covers preserving committed ink, dropping an in-progress stroke during a viewport change, explicit touch cancellation and resuming one-finger drawing. This is source-level verification pending normal-Terminal widget execution and actual hardware gesture checks. Static analysis, 15 native file-backed assertions, 22 Node regressions and 12 strict OpenSpec validations passed. No production bundle was replaced and canonical acceptance remains 2/20.

The [durable draft recovery proposal](native-draft-recovery.md) distinguishes acknowledged commits, in-memory edits and successfully checkpointed drafts. Durable checkpoint recovery after termination is proposed and has not been activated.

## First iPhone simulator launch and targeted corrections

The owner verified debug build, install, launch, interactive Flutter run, Dart VM service and Impeller Metal on the iPhone 18 Pro iOS 27.2 simulator. The workspace contains `Runner.app` with bundle ID `app.drawbuddy.drawBuddy`. The locally measured SHA-256 of its Runner executable is `4802d8639695b8230658f497622b944ba5a003a3a3ef7939309a7b1b2c0e7df1`. This is a launch baseline. Drawing, persistence, lifecycle and native file handoff still require simulator verification. Physical-device and Android acceptance remain open.

The [owner Flutter test transcript](../../../app/results/native-ios.x8zLoj/flutter-test.log) records 6 PASS and 2 FAIL. The test's platform override survived until Flutter's invariant check because normal teardown ran later. The tests now restore it in a finally block inside the test callback. The compact test produced a 200 × 210.7 logical-pixel Studio body after the app bar at DPR 3. The fixed-height toolbar column overflowed by 81 pixels and left no usable drawing area for the second stroke. Native controls now scroll within a bounded part of the body and reserve space for the canvas. The compact test retains the same DPR and physical resize, and checks for a usable surface before asserting the second committed stroke. There is no evidence of stale pointer ownership after explicit cancellation. These corrections still need a Flutter runtime rerun.

The [latest keyboard session](../../../app/results/acceptance-20261212054217476/report.json) shows the first Tab after Settings opens leaving focus on Back in both browsers. It fails before arrows, so neither a wrong arrow direction nor an incorrect radio focus name is established. The script now verifies initial checked and appearance state, then follows up to eight actual Tab events to enter the group. It continues to require checked states, appearance and focus evidence. The old Safari pass remains historical and latest coverage remains 28/30.

Static analysis, standalone native storage and serialization checks, 22 Node regressions and 12 strict OpenSpec validations passed. Isolated candidate web inventory `7b4576aec9e0c3f02d425c5b7f14cc7c07592110d3410e9acf465df05f3aa14b` has no installed-browser acceptance. The preserved web inventory remains `53ef2edf4fe48fa0ba74e9ee5461fd03f48c423cd769263172ba2170352a1993`. The durable draft journal remains a proposal. Canonical acceptance remains 2/20.

## Corrected native build and radio-group exit

The owner reported **8 PASS, 0 FAIL** for the corrected Flutter suite. The platform override cleanup, two-finger cancellation, viewport and pointer cancellation, committed ink preservation and subsequent drawing checks passed. The corrected iPhone debug app built, installed and launched with Impeller Metal and a Dart VM service connection. This is build and launch plus widget evidence. Simulator drawing, lifecycle, storage and file transfer journeys still need recorded execution. Physical-device and Android acceptance remain open.

The [latest keyboard report](../../../app/results/acceptance-20261212060118155/report.json) shows both browsers passed theme selection through System, Light, Dark, Space on Dark, back to Light and back to System. The final forward Tab moved DOM focus from the checked System radio to the unchecked Light radio, both as `flt-semantics` elements with document focus. No key followed. The trace establishes an intermediate focus stop and an immediate-exit assumption in the runner. It does not establish a trap or reveal a separate Flutter logical focus node. The corrected runner allows bounded real traversal, requires the named Back button inside the focused document for forward and reverse exits, and verifies System selection and appearance remain intact. New offline coverage rejects anonymous focus, lost document focus and persistent radio focus. Twenty-three offline regressions and all twelve strict OpenSpec validations passed. Actual Chrome and Safari closure remains pending.

The active Xcode installation contains `/Applications/Xcode.app/Contents/Applications/DeviceHub.app` with bundle ID `com.apple.dt.Devices`. The runbook documents opening Device Hub and retaining the older Simulator fallback. The web release remains `53ef2edf4fe48fa0ba74e9ee5461fd03f48c423cd769263172ba2170352a1993` at 28 PASS / 2 FAIL. The isolated candidate `7b4576aec9e0c3f02d425c5b7f14cc7c07592110d3410e9acf465df05f3aa14b` remains unaccepted.

## Owner web automated regression milestone

All verdicts below are from inventory `53ef2edf4fe48fa0ba74e9ee5461fd03f48c423cd769263172ba2170352a1993`. Each row contributes one verdict per browser. Infrastructure checks and reruns contribute none. Latest keyboard exit status 0 was reported by the owner.

| Scenario | Chrome | Safari | Evidence |
| --- | --- | --- | --- |
| startup-theme | PASS | PASS | [Integrated](../../../app/results/acceptance-20261212051808370/report.json) |
| draw-save | PASS | PASS | Integrated |
| tools-history-layers | PASS | PASS | Integrated |
| save-failure-retry | PASS | PASS | Integrated |
| image-exports | PASS | PASS | Integrated |
| reload-reopens | PASS | PASS | Integrated |
| competing-tab | PASS | PASS | Integrated |
| project-management | PASS | PASS | Integrated |
| editable-backup-import | PASS | PASS | Integrated |
| predecessor-recovery | PASS | PASS | Integrated |
| responsive | PASS | PASS | Integrated |
| offline-pwa | PASS | PASS | [Offline](../../../app/results/acceptance-20261212050643009/report.json) |
| safe-update | PASS | PASS | [Updates](../../../app/results/acceptance-20261212050722027/report.json) |
| quota-recovery | PASS | PASS | [Injected quota](../../../app/results/acceptance-20261212052010589/report.json) |
| keyboard | PASS | PASS | [Keyboard](../../../app/results/acceptance-20261212061147619/report.json) |

**30/30 automated browser scenarios passed.** Keyboard smoke covers the theme group and recorded toolbar/dialog workflow. It leaves full control enumeration, visible focus and VoiceOver open. Quota recovery exercised an injected app-store error. Real IndexedDB exhaustion and applicable migration interruption remain open. See the [additional owner journeys](../../../app/README.md#remaining-mac-web-product-evidence). Candidate `7b4576aec9e0c3f02d425c5b7f14cc7c07592110d3410e9acf465df05f3aa14b` matched its local manifest and still has zero browser reports. Its evidence must be collected separately.

The owner verified Device Hub, a 4.4-second Xcode build, installation and launch of `app.drawbuddy.drawBuddy`, interactive Flutter execution, Impeller Metal and the VM service/DevTools connection on iPhone 18 Pro iOS 27.2 simulator `6E81BFF0-034D-48E3-A4FE-4F233166C534`. No newer simulator functional results were present. The latest owner status remains **launch verified, functional NOT_RUN**. This session could not independently access CoreSimulator. The [native evidence checklist](../../../app/README.md#collect-native-functional-evidence) keeps simulator and physical checks separate. Android toolchain prerequisites remain unmet. All 20 canonical tasks were reviewed against their existing gates. Only 0.1 and 1.2 have complete evidence. Canonical progress remains 2/20.

## iPhone simulator functional follow-up

Owner-reported functional baseline is **6 PASS, 2 FAIL, 18 NOT_RUN**. Passed Home navigation, Free Drawing Studio, drawing/erasing, brush size/color, undo/redo and layers. Simulated pan/zoom and portrait remain failed and undiagnosed. No corresponding simulator screenshots, delivery trace or actual logical viewport had been supplied in the workspace. The restricted session could not access CoreSimulator.

Studio's gesture math is independently tested for focal anchor preservation and clamped zoom. The native debug trace records viewport and safe-area metrics, event kind, contact count and gesture termination without recording drawing samples. The layout test covers representative portrait and landscape with safe areas and retains the earlier compact and gesture tests. These new widget assertions await runtime execution. The [mobile Studio layout proposal](mobile-studio-layout-proposal.md) retains the desktop layout and needs review ahead of any redesign. The owner-verified web bundle and isolated candidate retain their respective evidence. No canonical task closed. The durable draft and comparative benchmark dispositions are unchanged.
