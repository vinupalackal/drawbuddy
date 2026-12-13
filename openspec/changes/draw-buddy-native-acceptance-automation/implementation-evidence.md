# Native acceptance implementation evidence

NA-D01 through NA-D07 were approved for this apply. NA-D08 through NA-D10 remain unauthorized. Physical signing, CI activation, Patrol, Appium, redesign and draft journal work remain outside this implementation.

| Scenarios | Implemented evidence path | Outstanding |
| --- | --- | --- |
| N01–N05 | Flutter integration on isolated installed app, repository identity guard, route/tool actions, ink geometry, sample pixels, brush and history assertions | Installed-app execution |
| N06 | Integration verifies layer addition, hiding on raster alpha, ordering and opacity | Runtime and overlapping-layer pixel coverage |
| N07 | XCUITest pinch smoke and Android two-contact touchscreen injection with scale and stroke-count observations | Full native contact, cancellation and logical-artwork matrix. Successful smoke cannot pass the full scenario |
| N08 | Actual portrait geometry, viewport, DPR, safe area, canvas, scrollability, text scale and Flutter error checks | Simulator evidence and owner-reported portrait defect diagnosis |
| N09, N11 | Native iOS/Android orientation smoke, canvas checks, preserved count and subsequent drawing | Logical coordinates and complete viewport/pixel evidence. Successful smoke cannot pass the full scenario |
| N10 | Integration toolbar reachability and hit tests | Runtime and complete accessible roles/states |
| N12 | Flutter-generated cancellation, unchanged document and resumed drawing | Native cancellation and physical input are separate |
| N13–N14 | Repository commit, revision and encoded document, app route reopen and exact equality | Installed-app execution |
| N15–N16, N18 | Existing standalone store/recovery evidence | Automated background, foreground, committed artwork restoration and integrated writer checks |
| N17 | Native iOS and Android process termination and relaunch for the isolated test identity | Runtime verification |
| N19–N26 | Existing native product file handoff | Actual system picker/share receivers, delivered file validation and restore/cancel drivers |

The runner uses temporary source copies, dedicated package identities and a runtime identity guard. Cleanup is scoped to the temporary directory and dedicated test packages on selected virtual targets. Report artifacts include Markdown, JSON, JUnit, environment inventory, logs, observed build hashes, app-owned layout screenshots when available and Xcode result bundles. Native driver output may describe a successful smoke without a full-scenario PASS. Full lifecycle, system file handoff and CI remain open.

SDK integration_test and pinned transitive dependencies resolved offline. The shadow XCUITest target generator ran locally and the Swift driver type-checked against iOS 27.2. Android source build awaits its JDK and SDK. The [actual two-platform preflight](../../../app/results/native-acceptance-d7jTYp/report.md) exited nonzero because CoreSimulator was inaccessible and Android lacked JDK, SDK and adb. That restricted preflight executed zero scenarios. The historical manual baseline of 6 PASS, 2 FAIL and 18 NOT_RUN is separate.


## First owner runtime sessions

- [DKAzs0](../../../app/results/native-acceptance-DKAzs0/report.json) selected the booted iPhone 18 Pro on iOS 27.2. Preflight ran no functional scenario.
- 9naVh6 (local artifact: `app/results/native-acceptance-9naVh6/ios-N08.log`) built and reached the isolated Studio. N08 failed at the orientation assertion (expected portrait, observed landscape). Portrait geometry and toolbar assertions were never reached. The revised test requests portrait, waits for it, and records actual viewport data before assertions. A denied orientation is an environment prerequisite failure.
- [1xMoPS](../../../app/results/native-acceptance-1xMoPS/report.json) recorded N07 and N11 FAIL before launch. XCTest logs and both result bundles identify duplicate directory/link output for the unnamed PlugIns/.xctest. The shadow generator now sets the test product name explicitly. Actual rerun remains required.
- The same session recorded N12 PASS on isolated app `app.drawbuddy.acceptance.r9e19ca8b2ba4`, binary SHA-256 `4d3ed291584a0a9324ca039eb17dfba19dd99ad3c4ed56057910946388bc6575`. The test used Flutter-generated input on the simulator. It verified an unchanged drawing document after pointer cancellation, then a second completed stroke. The original binary was ephemeral, so the hash is the runner-recorded identity. The original run had no OS rotation, native injection or physical input. The revised test adds explicit viewport zoom and reset assertions.

iOS N15 and N16 now have Home/background and foreground activation smoke coverage with ink-count preservation and resumed drawing. The durable revision and writer assertions remain open and cannot earn a PASS from that smoke. Android N07 adds an unfinished first contact before the second contact and checks OS-injected cancellation after pinch. Android build and execution remain pending. N18 and system handoff N19–N26 remain open. Automation progress remains 1/10. MVP acceptance remains 2/20.


## Latest owner simulator evidence

The four sessions used the isolated acceptance application on iPhone 18 Pro, iOS 27.2. The earlier duplicate XCTest product build error is resolved in these runs. Each available XCTest result bundle records one executed test and zero test failures. Scenario blockers still apply.

| Scenarios | Latest verdict | Current implementation and remaining gate |
| --- | --- | --- |
| N01–N06 | NOT_RUN | Flutter integration driver. Execute on the installed app. |
| N07 | BLOCKED_UNSUPPORTED | [Native pinch](../../../app/results/native-acceptance-P7vyKj/report.json) executed. New same-process document fingerprint, delivered-contact count, cancellation counter, scale and translation observations. Full pan, focal point, clamp-limit and transformed stroke acceptance remain open. |
| N08 | FAIL | Portrait log (local artifact: `app/results/native-acceptance-4jjrgx/ios-N08.log`) shows 402 × 874 logical pixels at DPR 3 and reported MediaQuery zero insets. Canvas bounds are x 12–390, y 294–751.3. The text-leaf finder failed before tool activation. No PNG was recovered from the test container. The revised test measures actual controls, scrolls them into view and checks Eraser and Brush selected states at the same viewport. Screenshot bytes now travel with the isolated test log, independent of app uninstall. |
| N09, N11 | BLOCKED_UNSUPPORTED | [Layout smoke](../../../app/results/native-acceptance-g3yS3i/report.json) and [drawing smoke](../../../app/results/native-acceptance-P7vyKj/report.json) executed. The revised driver verifies both orientations, app and canvas frames, persistent checksum and revision across native drawing, and captures three app screenshots. Safe area and complete toolbar reachability and logical stroke geometry are still open in the native rotation driver. |
| N10 | NOT_RUN | Typed toolbar hit tests and tool activation available in Flutter integration. |
| N12 | PASS | Integration log (local artifact: `app/results/native-acceptance-P7vyKj/ios-N12.log`) records cancellation, zoom/reset assertions and two committed strokes in the Flutter-generated input harness. Isolated identity `app.drawbuddy.acceptance.rbab8fc38bc91`; recorded binary SHA-256 `b2624f0cbfd0cf44ed09c7044e065a86d8f50ac8f92cd4ba075530ee9c8a2128`. |
| N13–N14 | NOT_RUN | Flutter integration commit and exact reopen assertions available. |
| N15 | BLOCKED_UNSUPPORTED | [Background/foreground smoke](../../../app/results/native-acceptance-wghWqU/report.json) executed. Revised driver compares project ID, saved revision, committed checksum and observed lifecycle callbacks. Independent durable head and forced lease assertions remain open. |
| N16 | NOT_RUN | Separate test additionally checks a newly saved revision after a native stroke. Forced writer fencing remains open. |
| N17 | NOT_RUN | Owned process termination and relaunch driver available. |
| N18 | NOT_RUN | iOS driver now reopens the exact isolated project through My Projects after process termination, checking revision, checksum and ink count. Damaged-head predecessor automation remains open. |
| N19–N26 | NOT_RUN | Isolated native system receivers and picker/share verification remain open. |

The latest automated rollup is **1 PASS, 1 FAIL, 4 BLOCKED, 20 NOT_RUN**. The separate manual baseline remains **6 PASS, 2 FAIL, 18 NOT_RUN**. The owner ran nine passing Flutter tests on the earlier source. The revised tests await runtime execution. Incomplete automation is now tagged `IMPLEMENTATION_INCOMPLETE` in JSON and Markdown while retaining the approved verdict vocabulary.

## Expanded owner iPhone batch

The batch logs (local artifact: `app/results/native-batch.c0VD8f`) record 9 Flutter passes and 18 executed scenario commands. Aggregate exit was 1. Automated coverage is now **12 PASS, 2 FAIL, 4 BLOCKED, 8 NOT_RUN**. The manual baseline remains separate. The runtime was iPhone 18 Pro, iOS 27.2. Build identifiers below are independently recorded by each run.

| Scenario | Session | Verdict | App identity | Recorded binary SHA-256 |
| --- | --- | --- | --- | --- |
| N01 | [LNJBbm](../../../app/results/native-acceptance-LNJBbm/report.json) | PASS | `app.drawbuddy.acceptance.rf4bf216f6dbd` | `ac276a0b77e6e55ea725ff34e7faf4d9d53fd6b21aae984eaae8e4fbafb6ce89` |
| N02 | [XXMF9T](../../../app/results/native-acceptance-XXMF9T/report.json) | PASS | `app.drawbuddy.acceptance.r8f8d70552ca4` | `0b250c9791b9e765909d20d47ac04c51535266f3aca762f631870fbf0f850bad` |
| N03 | [E5i2mL](../../../app/results/native-acceptance-E5i2mL/report.json) | PASS | `app.drawbuddy.acceptance.rf8668e007519` | `21fa007b0aa619bc25711bd2ceb725bae209bff40c65ace37e6f8f07ad94bd76` |
| N04 | [NbJcQo](../../../app/results/native-acceptance-NbJcQo/report.json) | PASS | `app.drawbuddy.acceptance.r17f21b644581` | `dbf762918f8f2c067b3fd53bb6a482a2ddd4b1bcd1c82da12169f7429ff3a481` |
| N05 | [ydnfmd](../../../app/results/native-acceptance-ydnfmd/report.json) | PASS | `app.drawbuddy.acceptance.rcab9318e8a0f` | `2683a255533a0133d1755ff81cc8ff6dee439123b27aea39965aafac3206d970` |
| N06 | [KEnJGZ](../../../app/results/native-acceptance-KEnJGZ/report.json) | PASS | `app.drawbuddy.acceptance.r22485b377fca` | `2ce98e69db8ece9851425b37b64f05ef00c8fd6d82243be97a50de195a1cc326` |
| N07 | [qBLajj](../../../app/results/native-acceptance-qBLajj/report.json) | BLOCKED_UNSUPPORTED | `app.drawbuddy.acceptance.rf2e61eeea590` | `unrecorded` |
| N08 | [zSbohI](../../../app/results/native-acceptance-zSbohI/report.json) | PASS | `app.drawbuddy.acceptance.ra6d31d4c9703` | `2034989bff0ac9d904aa6c53a304159bb24421f8e23759d8ac4ce4b090470305` |
| N09 | [XQI51H](../../../app/results/native-acceptance-XQI51H/report.json) | BLOCKED_UNSUPPORTED | `app.drawbuddy.acceptance.r236da089f042` | `unrecorded` |
| N10 | [JMTZu9](../../../app/results/native-acceptance-JMTZu9/report.json) | PASS | `app.drawbuddy.acceptance.r34f0a6880634` | `5d750527cb48540884f83caa49b89cb6c6fdf6db36407f3f3f68fb3f8dfadf31` |
| N11 | [Tg0KJL](../../../app/results/native-acceptance-Tg0KJL/report.json) | BLOCKED_UNSUPPORTED | `app.drawbuddy.acceptance.r6648e2a1f2c0` | `unrecorded` |
| N12 | [CiGMQ2](../../../app/results/native-acceptance-CiGMQ2/report.json) | PASS | `app.drawbuddy.acceptance.r5c3b829456b8` | `6a26886002eed2c9899a318e7287429fe7d7523a5f7be7d8eeb6e81e1309802e` |
| N13 | [BzuCOj](../../../app/results/native-acceptance-BzuCOj/report.json) | PASS | `app.drawbuddy.acceptance.r7cf413ffc087` | `f2c7e0621aa5a785689ca14cb2c8a7439c799db032fa2619cc598b69d65292b4` |
| N14 | [SpXaqX](../../../app/results/native-acceptance-SpXaqX/report.json) | PASS | `app.drawbuddy.acceptance.r8e8edc37eb7e` | `f4e65b383f69dd785005637697d1e80515ffa1ffc224f064320d1c4e2d008054` |
| N15 | [dDfQOF](../../../app/results/native-acceptance-dDfQOF/report.json) | FAIL | `app.drawbuddy.acceptance.r87dc66f1fc13` | `unrecorded` |
| N16 | [iRvrbI](../../../app/results/native-acceptance-iRvrbI/report.json) | FAIL | `app.drawbuddy.acceptance.rf730fe9ad652` | `unrecorded` |
| N17 | [Q3ZR98](../../../app/results/native-acceptance-Q3ZR98/report.json) | PASS | `app.drawbuddy.acceptance.r2dd3510b5c14` | `8a531083d3fc83a80ad4dcf078a42cf6d449b931497b1d282315d3540fcf3fb8` |
| N18 | [yZxdsp](../../../app/results/native-acceptance-yZxdsp/report.json) | BLOCKED_UNSUPPORTED | `app.drawbuddy.acceptance.r04df7a17ccdf` | `unrecorded` |
| N19–N26 | No execution | NOT_RUN | — | — |

N08 and N10 use Flutter-generated input, as do N01–N06 and N12–N14. N17 uses XCTest process control. N08 at 402 × 874 logical points and DPR 3 passed genuine Brush and Eraser selection and scroll-to-control assertions. The captured 1206 × 2622 PNG matches its SHA-256. The screenshot shows Brush initially selected and the first portion of the horizontally scrolling toolbar. The app reported zero effective inset at the sampled context. The old text-leaf selector failure is resolved. Subjective mobile usability and full device-safe-area acceptance remain separate.

N15 and N16 both passed the OS background and foreground state waits. The first assertion failure in both was line 83, missing the Studio canvas accessibility element after activation. The tests never read a post-resume revision or lease. Logs and result bundles cannot distinguish a missing route from an unavailable accessibility tree. The revised driver preserves a failure screenshot, accessibility hierarchy, Home-control presence and the expected project, revision and checksum.

N18 now validates both stored envelopes and identity in the terminated isolated app before changing only the head CRC. A second XCTest checks recovered ID, revision, checksum, read-only state and rejected drawing, and the host compares the damaged head and neighboring project file hashes after the run. Delivered recovery export is still open. N26 now opens the real iOS picker on fresh isolated storage, dismisses it with Cancel and verifies the list stays empty. The host also verifies no committed or pending projects exist afterward. N19–N25 remain open. Neither new path has runtime evidence yet.

C.1 is complete on the owner portrait evidence. Canonical automation progress is **2/10**. Canonical MVP acceptance remains **2/20**. The new native gesture and rotation code records physical view insets and compares a synthesized center stroke against inverse-mapped logical coordinates with one platform input point of rounding budget. The owner has yet to execute those assertions. The `--batch` runner is independently exercised through blocked preflight. Its report links per-scenario isolated runs and records source, launcher and Flutter payload hashes where available.

## VIN0Q6 owner batch and current implementation

[VIN0Q6](../../../app/results/native-acceptance-VIN0Q6/report.json) links 19 independent child runs and records the source fingerprint and available app and binary identities. The seven omitted rows, N19–N25, are NOT_RUN. Runtime totals remain 13 PASS, 1 FAIL, 4 BLOCKED_UNSUPPORTED, 1 BLOCKED_ENVIRONMENT and 7 NOT_RUN. The revised batch includes all 26 rows.

| Scenarios | Latest iOS verdict | Current code and remaining evidence |
| --- | --- | --- |
| N01–N06, N08, N10, N12–N14 | PASS | Flutter-generated input on the installed isolated test apps |
| N17, N26 | PASS | Native process restart and system picker cancellation respectively |
| N07, N09, N11 | BLOCKED_UNSUPPORTED | Native pinch and rotation assertions ran. Native two-finger pan/focal/clamp and full rotation toolbar coverage remain incomplete |
| N15 | FAIL | Foreground launch reached setup, but waiting for the Home Studio identifier failed before navigation. The test now requires a hittable exact button label or identifier and records screenshot and hierarchy on failure |
| N16 | BLOCKED_UNSUPPORTED | Revision 1 survived foregrounding, then revision 2 committed with two strokes. New host verification checks both durable envelopes and original ink. Forced lease expiry and independent fencing remain open |
| N18 | BLOCKED_ENVIRONMENT | Recovery opened revision 1 with the correct predecessor checksum. The accessible-text assertion failed, then a read from the earlier container path masked it. Current code checks controller read-only state and rejected drawing, re-resolves the container, and verifies the delivered predecessor bytes using the local share receiver |
| N19–N21, N25 | NOT_RUN | New iOS system share flows with a custom local receiver installed only in the isolated test build. Native image decode checks dimensions and representative pixels. Host verifies signatures or the worksheet identity and validates backup checksum and identity. Runtime and temporary-file lifecycle evidence remain open |
| N22–N24 | NOT_RUN | System file selection, import and independent restored-project editing remain incomplete |

The historical N18 artifacts prove the project existed and was opened after fault injection. They do not contain the post-recovery container mapping, so the reason CoreSimulator's earlier absolute path became unavailable is unconfirmed. The reworked runner preserves the XCTest assertion as primary even if post-test storage inspection also fails. Physical-device and Android verdicts remain separate. Automation is 2/10 and MVP acceptance is 2/20.

### E.1 scenario acceptance on the writer-fencing build

| Scenario | Latest verdict | Accepted evidence and remaining gates |
| --- | --- | --- |
| N15 | FAIL | qhozVF (local artifact: `app/results/native-acceptance-qhozVF/report.json`). Baseline revision 1 and checksum `8798c392` saved. First OS background/foreground observed. Dart and UIKit saw the canvas at resume. XCTest line 136 failed its first resumed canvas lookup. Cycle 2, resumed counters and full lease validation did not execute. No host lease artifact was retained. |
| N16 | PASS | 4uWEv4 (local artifact: `app/results/native-acceptance-4uWEv4/report.json`). One XCTest and all 13 lease assertions passed. Isolated project `aa1ad79d07ce7994a60885e58cb15044` retained revision 1/checksum `1f777c35` at counters 1/1, then saved revision 2/checksum `8aad2f0e` with both strokes and revision 1 as predecessor. Persisted owner matched `writer-1`; writers 2, 3 and 4 each received the production ownership conflict and left snapshot bytes identical. Final host readback passed. |

Both reports bind source SHA-256
`1596a1f8e68d79833bfeaa790aa8c5457147d912df54d1412a3f52f932dec0b1`
to distinct isolated application and Runner/Flutter binary identities.
N16 independently satisfies its iOS scenario criteria. E.1 stays open and
automation remains 2/10. Ticket #3 remains subject to the shared E.1 closure
gate, so the pending board state is In Review with acceptance PASS.

### N15 partial lease and independent accessibility investigation

oHXnLH (local artifact: `app/results/native-acceptance-oHXnLH/report.json`) is FAIL.
XCTest line 136 again missed the canvas after the first OS foreground
transition. The Dart and UIKit resume samples both show the canvas; the
foreground scene has a key window and visible FlutterView. The later XCTest
snapshot failed to expose the identifier. The partial lease trace (local artifact: `app/results/native-acceptance-oHXnLH/ios-N15-failed-lifecycle-lease.log`)
records the old expiry and the subsequent expired-owner conflict, normal
`writer-1` reacquisition, and independent `writer-3` conflict. Both rejected
writes left exact snapshot bytes unchanged. Revision 1, checksum `e71c476f`,
stroke identity and predecessor checksum were retained through reacquisition.
Cycle 2 and final host readback did not execute.

The report records isolated app `app.drawbuddy.acceptance.reb66a33c019f`,
source SHA-256 `40f5596c86012e09f36e2233d2dc00d692064e607c66b02b07f6fe8c24f7e1bf`,
Runner SHA-256 `5c23a9db58b32525c5dd93d51b21cf09a182e027fc037f909a2ee7f109894459`
and Flutter payload SHA-256
`e58f62b62bf375134fea6879233b53ac8c51435533fa53e09e1f34839307c1c8`.

The [standalone fixture](../../../tools/native-accessibility-repro/README.md)
implements AX-01 through AX-05 without Draw Buddy application changes.
Two offline fixture regressions passed within 73 Node passes. Generated-fixture
Dart analysis and simulator-target Swift type-checking passed. The fixture
widget test was blocked at loopback bind before assertions, and the native
preflight was blocked at `simctl list devices booted --json`. No comparison
runtime verdict is available. N16 remains accepted, E.1 remains open and
automation remains 2/10.

### Standalone comparison cOIKhK

cOIKhK (local artifact: `app/results/accessibility-repro-cOIKhK/report.json`) built,
installed and launched on the pinned simulator as
`app.drawbuddy.acceptance.rabd8c8336acf`. XCTest baseline and its attached
hierarchy show all three identifiers, including the UIKit button from the
non-key control window. The fixture recorded no completed lifecycle cycle.
It failed XCTest line 21 at the post-dwell background-state assertion,
before explicit activation and before any resumed XCTest lookup. There was
a baseline hierarchy and a screen recording, but no missing-identifier
screenshot. The original runner did not record source and binary hashes.

Dart paused at uptime 1916466.495 and resumed at 1916476.223, about 9.73 s
later and before the 32-second dwell ended. The natural resume frame followed
about 11 ms later. Both Flutter identifiers were present in Dart and UIKit.
The scene was active, FlutterView visible, and a key window reported. UIKit
traversal was complete. The non-key control was visible in-process, but
XCTest did not sample it after the unsolicited return. This is a fixture
lifecycle precondition failure, not evidence of reproducing N15 outside
Draw Buddy.

By contrast, oHXnLH and BdDva6 reached deliberate foreground activation after
the long first background interval and then failed native lookup. oHXnLH
saw the canvas in Dart and UIKit; BdDva6 saw it in Dart but did not sample the
UIKit container. sg37jy passed both native lookups with Dart and UIKit canvas
present and remained blocked on incomplete lease evidence in that run.

Only the standalone fixture changed. It now uses N15's style of bounded
synchronous first-cycle dwell and records timed OS state before/after dwell
and around explicit activation. Interrupted dwell retains a screenshot and
hierarchy. Reports correlate only a post-request frame to each XCTest cycle
and record source and binary hashes. The cause of unsolicited foregrounding
remains unconfirmed. The new experiment tests whether the matched dwell
completes and, if so, whether each control remains observable. Local
CoreSimulator preflight blocked evaluation. The Node suite passed 74 tests
including the launched-frame and unsolicited-resume negative control. Strict
OpenSpec validation passed 13 checks. N16's app and acceptance dependencies
were unchanged.

### Differential investigation after RDHoSB

RDHoSB (local artifact: `app/results/accessibility-repro-RDHoSB/report.json`) passed
one XCTest with six observed cycles. Raw logs were revalidated. The initial
background checkpoint to explicit activation request was 32.005 s. Later
requests followed the confirmed background checkpoint immediately (under 5 ms).
All six activation-request checkpoints still show background. Each cycle has
an active foreground checkpoint, a new associated resume frame, complete
UIKit traversal, and three successful identifier lookups. The foreground
FlutterView remained visible with a key window and the comparison window was
non-key. Source and both build SHA-256 values are in the preserved report.

| Dimension | Fixture evidence | Draw Buddy evidence and remaining distinction |
| --- | --- | --- |
| Toolchain and build | Flutter 3.47.9, Dart 3.13.7, engine 89c39edfdfae2949f6806e4a315c0c08522238b7, Xcode 27.2 27B52, iOS 27.2, debug simulator | Same pinned toolchain and mode. Draw Buddy uses test-driver defines and an explicitly compiled Swift probe. Distinct bundle IDs and binaries. |
| Native windows and semantics | Retained semantics and a visible FlutterView; standalone non-key UIKit comparison window. | Same visible FlutterView/key window properties at sampled resume in oHXnLH and sg37jy. No separate comparison window in N15. |
| Navigation and rendering | Reference starts at a single route with short semantics tree and colored box. | Draw Buddy pushes Studio; the custom painter and canvas semantics include dynamic geometry, lifecycle and storage values. |
| Lifecycle and persistence | One probe observer; no repository, autosave or writer. | Studio adds asynchronous resume recovery, heartbeat and saved-state updates. oHXnLH observed successful reacquisition and fencing before failure, so the committed head itself was not the failed checkpoint. |
| Timestamp and XCTest | Baseline plus six successful comparisons after explicit activation. | oHXnLH and BdDva6 missed Studio after a deliberate long first resume. oHXnLH had Dart and UIKit identifiers at resume; BdDva6 had Dart but no UIKit container sample. sg37jy passed both lookups with both frame sources. |
| Earlier fixture | cOIKhK passed all baseline lookups but returned unexpectedly during dwell; zero complete cycles. | Its interrupted dwell is a different observed failure. RDHoSB did not repeat it. |

Investigation order is route and semantics structure, then custom-painted
surface publication, then asynchronous lifecycle ordering. The first two are
direct differences in what XCTest queries. The third remains relevant because
a successful lease operation does not establish the accessibility snapshot
ordering. An intermittent bridge or XCTest issue remains possible. The
successful fixture does not establish a permanent fix or a production defect.

Three independent fixture arms now isolate these differences. The reference
and N15/N16 implementations were not changed for product acceptance. Actual
variant execution remains blocked locally at CoreSimulator preflight. No
repository or expired lease arm is needed until the earlier arms establish
whether those factors need to be added.

### Controlled comparison bftGv9

The aggregate report (local artifact: `app/results/accessibility-comparison-bftGv9/report.json`)
and three original result directories are preserved. Reports supply each
variant's source and binary hashes, isolated identity and monotonic timestamps.
All built and launched, and all result bundles record 1 XCTest passed, zero
failures, and hierarchy attachments for cycles 0, 1 and 2. No
missing-identifier failure screenshot was triggered.

| Run | First background checkpoint to activation | Completed native cycles | Dart and UIKit at resume | XCTest canvas and comparison controls | Overall |
| --- | --- | --- | --- | --- | --- |
| RDHoSB reference (local artifact: `app/results/accessibility-repro-RDHoSB/report.json`) | 32.005 s | 6/6 | PASS | PASS | PASS |
| gEddAS route (local artifact: `app/results/accessibility-evidence-gEddAS/report.json`) | 32.005 s | 2/2 | PASS | PASS, all three at baseline and after each resume | FAIL, route baseline probe sampled too early |
| cawNqf paint (local artifact: `app/results/accessibility-evidence-cawNqf/report.json`) | 32.005 s | 2/2 | PASS | PASS | PASS |
| 76JqD7 recovery (local artifact: `app/results/accessibility-evidence-76JqD7/report.json`) | 32.005 s | 2/2 | PASS, with recovery completion in each generation | PASS | PASS |
| oHXnLH N15 (local artifact: `app/results/native-acceptance-oHXnLH/report.json`) | Long first dwell, deliberate OS activation | First resume sampled; cycle 2 NOT_RUN | Canvas present | FAIL at first resumed canvas lookup; UIKit control not part of product | FAIL |

The route's early sample at 1917342.201 s contained the root, but neither
Flutter identifier. XCTest baseline at 1917343.502 s found all three
identifiers. The next fixture sample, recorded during OS inactive at
1917343.809 s, already contained both Flutter and UIKit identifiers.
Both explicit activation requests were made while backgrounded and the active
resume frames contained both identifiers with an untruncated UIKit traversal,
key window and visible FlutterView. There is no failed XCTest assertion.
The runner's only failed gate was initial publication evidence. This does not
reproduce N15's later native observation failure.

The corrected route fixture samples after navigation animation completion on
the existing frame. The classifier requires this publication evidence before
the first background checkpoint and maintains the baseline and resume XCTest
assertions. Missing, late or incompletely published samples and failed native
lookups remain unsuccessful. No product behavior changed. Paint and recovery
results stand; neither needs another run to verify this route-only change.

### Bounded investigation disposition

**INTERMITTENT_FAILURE_UNRESOLVED.**
hTikzO (local artifact: `app/results/accessibility-evidence-hTikzO/report.json`) built
and launched as `app.drawbuddy.acceptance.rc9e04192c8da`. Its report contains
the fixture source hashes and Runner and Flutter payload hashes. XCTest 1/1
passed, all three controls were observed at baseline and in both completed
cycles, and the associated UIKit/Dart resume samples passed. First dwell was
32.005 s from background to the explicit activation request. Native results
contain three hierarchy attachments and no missing-control screenshot.
The historical aggregate (local artifact: `app/results/accessibility-comparison-nMjkh6/report.json`)
remains INCOMPLETE and the historical route verdict remains FAIL.

There is no failed XCTest assertion. The first evidence failure was
“Missing published route baseline before first background transition.”
The intended transition-complete sample was emitted at uptime 1918023.747841
with an active scene and key window but neither editor identifier in Dart or
UIKit. All three XCTest identifiers were present at 1918025.056291. The
inactive departure sample at 1918025.367318 contains both editor identifiers
in Dart and UIKit, before the first background checkpoint at 1918026.088697.
The ordering confirms that the route-transition callback was present but
premature as the sole baseline source. The corrected validator accepts that
identity-bound departure sample without discarding the original transition
sample or relaxing any native assertion. Offline replay succeeds and
preserves the source result. Negative controls reject out-of-window or missing
UIKit evidence. Another route execution is unnecessary.

Reference RDHoSB passed all six cycles. Route, paint and synthetic recovery
passed all native comparisons. The earlier cOIKhK failure was unsolicited
foreground activation. These observations exclude failed startup, missing
elapsed first dwell, absence of a resume frame, missing Dart identifier and
missing UIKit identifier *at the recorded sample* as causes of the oHXnLH
canvas assertion. The individual comparison factors were not sufficient to
reproduce it in their recorded runs. No evidence rules out later publication
invalidation, XCTest snapshot freshness, or an interaction of production
route/semantics topology and state-driven updates following native recovery.
The partial oHXnLH trace confirms expired-token rejection, actual writer
reacquisition and independent fencing through the first resume, while
the full second cycle and final durable validation remain unexecuted.

Pause fixture expansion. A combined arm would mix already successful factors
without locating what changes between resume and the failed snapshot. Do not
add repository or expired-lease variants or rerun unchanged N15. Resume when
a narrowly scoped observer can pair a UIKit sample with the failing XCTest
snapshot timestamp without altering lifecycle or accessibility, or when new
runtime evidence identifies a differentiating condition. A true product fix
must then pass both native lifecycle cycles, accessibility, fresh counters,
committed identity/drawing preservation, ownership, fencing and final
durable readback. E.1 and the shared ticket-closure gate remain open, as does
native release acceptance for N15. N16 remains accepted.

Independent approved P0 work can proceed on #2 N18 damaged-head recovery
(shared E.1 completion, independent execution), #4 N07 native pan/zoom, and
#31 N09 landscape and #32 N11 rotation drawing under #5. No work on those
tickets was started here. Regression verification passed 77 Node tests and
13 strict OpenSpec checks. The route correction is confined to the offline
diagnostic classifier and was exercised against actual evidence.

### Active N15 lookup-boundary investigation

N15 remains FAIL on oHXnLH. That log shows the existing app-descendants
identifier query made repeated existence observations and later requested
the accessibility hierarchy. The same project recovered the prior revision,
reacquired the lease, rejected the expired token and rejected the independent
writer. Its sample at resume established UIKit visibility then, not during
the later failing query. The successful historical standalone experiments
were preserved and not repeated.

The pinned engine's
`shell/platform/darwin/ios/framework/Source/accessibility_bridge.mm`
installs the root in the Flutter view's accessibilityElements at line 162,
clears it if no root is published at line 196 and clears it on bridge reset
at line 380. The existing query resolves app descendants by identifier on
each use; no cached XCUIElement is retained across activation. Apple exposes
the wait result and debug hierarchy, but the debug hierarchy is diagnostic
and its content depends on capture time. None of these facts identifies
which mechanism produced the historical miss.

N15 only now emits a bounded trace at lookup start/end and hierarchy
start/end, with the same query and timeout. The isolated app responds to a
bundle-scoped one-way notification with a timestamped native sample.
Scene activation, key window, FlutterView and root tags, bounded identifiers,
visibility and Studio canvas presence are recorded. A separate asynchronous,
read-only Dart reply records semantics identifiers, lifecycle generation and
the most recent natural resume frame generation. Studio emits an advisory
marker after repository recovery returns. The host binds these records by
isolated identity, cycle and phase. No notification acknowledgement gates
XCTest and no frame or accessibility refresh is requested. A missed or
delayed notification is diagnostic loss, never a successful lookup. Endpoint
samples cannot prove continuous availability. In-process traversal,
notification handling, channel delivery and local artifact writes can
affect timing and their effects remain unmeasured.

Node controls cover failed XCTest with UIKit present, canvas loss, object
identity changes, foreign/duplicate and late or missing records. The search
assertion, natural frame handling and durable checks remain intact. Local
CoreSimulator preflight blocked the revised N15 run. N16 retains its accepted
historical result. Its Swift build-flag branch, local store and lease checks
were verified independently; no new N16 simulator result exists.

### Correlated cycle 2 publication failure

lIN6lT (local artifact: `app/results/native-acceptance-lIN6lT/report.json`) is FAIL.
The earliest failed assertion is NativeAcceptanceUITests.swift line 143:
foreground Studio canvas missing after cycle 2 for project
`7251deca4d687d24c42574368e863058`, revision 1, checksum `5c6c1ad2`.
Cycle 1 passed lookup and saved-state/counter checks. The result binds app
`app.drawbuddy.acceptance.raa6cb1c1d230`, source
`b5d15902614fca992406352a401529cba7b2bfe88f32347ea1d2a50ef24ea083`, Runner
`b26db9f9df96f86f7b28b5214ce4e5e9779bf6f0046fdb29f3d74be7fb14f3e5` and Flutter
payload `5322e69bd4d1372daf2f26802b6dc06da7c6e58389191c89f2270483369f0ee4`.
The build flags and bound notification traces confirm instrumentation.

The table uses same-simulator ProcessInfo system uptime, seconds. Notification
requests and receipts have matching app/cycle/phase keys, increasing timestamps,
and native receipt lag 0.055–0.167 ms; corresponding Dart replies follow
native samples by 0.348–1.655 ms. XCTest's relative log timestamps corroborate
ordering only. They are not subtracted from app uptime. Exact OS activation
time was not emitted in this domain; the foreground wait passed before lookup,
while the app's scene and Dart were still catching up.

| Cycle 2 event | Uptime | Observed evidence |
| --- | ---: | --- |
| Lookup starts after OS foreground wait | 1919240.611839 | UIKit receipt 1919240.611921 selects no active scene. It cannot describe root absence in an active window. Dart reply 1919240.612459 has canvas, generation 12 inactive, last frame generation 7. |
| Dart resume reaches existing probe | 1919240.864667 | Active scene, key window, visible FlutterView and canvas in Dart/UIKit. Resume sampler did not log object IDs on this build. |
| Natural resume frame sample | 1919240.882516 | Dart and UIKit canvas still present. This is an observed published state, not the exact engine publication timestamp. |
| Repository recovery marker | 1919240.885153 | Cycle 2 recovery completed. |
| Lookup expires | 1919250.652248 | Duration 10.040408 s. UIKit at 1919250.652386 reports root count 1, visible FlutterView, active scene, no canvas. Dart reply 1919250.653299 contains canvas, resumed generation and frame generation 13. |
| Failure hierarchy begins | 1919250.725118 | UIKit at 1919250.725200 still lacks canvas; Dart at 1919250.725778 still contains it. |
| Failure hierarchy ends | 1919250.736907 | UIKit at 1919250.736962 still lacks canvas; Dart at 1919250.737309 still contains it. |

Terminal UIKit samples retain the same window, view and root tags as cycle
1's successful lookup end. No exact engine mutation or continuous state in
the interval was recorded. The screenshot shows the drawing and Saved;
the failure hierarchy contains the main window and generic containers.
Boundary A is demonstrated: the canvas is missing from observable UIKit
publication at failure despite the Dart semantics node. The original
classifier called the bracket inconclusive because the first endpoint was
inactive. Offline replay now reports the terminal boundary without treating
the inactive sample as an active root or changing XCTest truth.

The partial lease trace shows expired-token rejection and writer-1
reacquisition on cycle 1. Cycle 2 renewed through normal acquisition with
writer-1. Both competing saves received the expected ownership conflict,
with unchanged bytes. Both snapshots retain revision 1 and CRC 5c6c1ad2.
Second resumed XCTest counters and final independent durable readback
remain unexecuted.

Pinned engine `accessibility_bridge.mm` lines 155–164 retain a published
container if one is already attached; lines 199–203 prune objects;
`GetOrCreateObject` lines 291–296 still uses updates[uid]. The pinned
SemanticsObjectContainer refers weakly to its object (SemanticsObject.h
line 235) and exposes children through SemanticsObject.mm lines 909–925.
A retained container can therefore be observed even if its exposed subtree
is gone. Upstream Flutter issue 194541 documents one way to lose the
subtree via unknown child IDs; framework PR 193372 is not an ancestor of
this pinned SDK. Draw Buddy uses Slider on a pushed route, but no semantics
delta has demonstrated a dangling child in this run. Root-object
replacement/pruning and child-publication loss remain hypotheses.
No engine change, widget replacement or accessibility refresh is justified
yet.

The N15-only structural probe now records root type, child count, whether
the first child resolves, object tags and lifecycle generation at existing
resume, recovery and failure checkpoints. This distinguishes an exposed
childless container from a populated container missing the canvas, without
requesting frames or changing native acceptance. Replay of the historical
trace and missing/late/truncated controls passed. No shared N16 behavior or
accepted evidence changed; its Swift configuration type-checked. Owner
reported Flutter 10/10 on the preceding build. Local CoreSimulator blocked
the revised native run.

### N15 brush slider correction and verification gates

The owner supplied these observations from the original widget capture:
Studio 9 updates, 2 unknown references and 2 unreachable nodes. Update 1
sent nodes 28 and 29 without root reachability. Update 2 pointed from 46
to 28 and from 48 to 29. The canvas was node 51. The pushed bare Material
comparison had 9 updates and one unknown edge (8 to 6), with one
unreachable node. The portal-free comparison had 7 updates and no
unknown edges or unreachable nodes. The owner reported all three
tests failed the final handle invariant; the observations are retained
separately. The supplied edge summary does not associate individual
numeric IDs with individual controls.

Studio's persistent candidate pair is the Material brush-width and
brush-opacity sliders. The opacity slider inside the separate Layers
sheet was not open during N15. Per-control pushed-route diagnostics
preserve the previous width/opacity structure and compare it with the
corrected controls independently. Real Studio tests assert no unknown
references, exercise both sliders, and preserve the bare pinned
upstream-shaped positive control. The graph replay of a reduced owner
edge fixture is not a replacement for the real captured stream.

The former recorder used addTearDown to dispose an extra handle, after
the binding's end-of-test verification. It now opts out of the default
handle for the capture cases, owns exactly one, restores the previous
recorder and disposes synchronously in finally. A widget regression
checks restoration when the body throws.

The targeted iOS correction uses the pinned Overlay.wrap support to keep
the Material value indicator and its portal within the same excluded
semantics subtree. The outer adjustable element maintains range, label,
value, focus and the pinned iOS normalized 10% accessibility increment.
The real Material Slider still handles rendering, touch and keyboard.
Its existing brush-width key remains on that Slider for N04. Non-iOS
uses the original Material semantics. The Layers slider is unchanged.
The tests cover adjustable actions, boundaries, focus, keys, drag,
disabled actions, non-iOS behavior and diagnostic graph validity.

Revised verification passed 82 Node tests, 9 graph controls, 12 native
lease checks, 21 native storage checks, 13 strict OpenSpec validations,
Dart analysis and XCTest Swift type-checking. The complete Flutter suite
was attempted locally but all five files were blocked at loopback bind
before assertions. No corrected graph or handle-cleanup runtime result
has been observed. Simulator preflight blocked N15/N16 locally;
Android preflight lacked JDK 17, SDK and adb. No Web runtime was exercised.
No native causal or acceptance claim follows from the source change.

After the owner widget suite verifies the corrected graph and control
behavior, run end-to-end N15 and the shared iOS N16 regression, plus N04
for the existing brush interaction path. Preserve historical N16 evidence.
Only after canonical N15 passes, prepare three repeatability executions
against the exact verified binary. The current runner normally rebuilds
and assigns a fresh identity per invocation, so repeated invocations
alone would not verify same-binary repeatability. E.1 remains open,
automation remains 2/10 and the latest product N15 verdict remains FAIL.

### Owner simulator results after the brush slider correction

The result artifacts bind the three focused runs to source SHA-256
`1bfe1f6029dad01625e3eeb7ba56a1cb577444b0663619535f94a4a5edf924ab`
and separate isolated applications and binary hashes.

- N15 hw6FkT (local artifact: `app/results/native-acceptance-hw6FkT/report.json`): native
  scenario PASS, XCTest PASS, all 14 lease checks PASS. Both resumed native
  canvas lookups succeeded, counters advanced from 0/0 to 1/1 to 2/2,
  revision 1 and checksum `c60aa4e7` were preserved, and independent final
  durable readback passed.
- N16 OXx00N (local artifact: `app/results/native-acceptance-OXx00N/report.json`): native
  regression PASS, XCTest PASS, all 13 lease checks PASS. Continued editing
  persisted revision 2 and preserved the first stroke.
- N04 9DV4sd (local artifact: `app/results/native-acceptance-9DV4sd/report.json`):
  Flutter integration PASS on the simulator. The brush-width and color
  journey produced the expected stroke.

No separate corrected widget graph or teardown output was found in the
workspace evidence. Native scenario PASS is recorded independently of that
remaining verification gate. Same-binary supplementary repeatability has
not run. E.1 remains open and issue #1 remains open for review. The three
different binary identities do not constitute same-binary repetition.

### Corrected Flutter graph and final verification gate

The owner execution summary records 18 Flutter tests passed, with one test
file failing to load. Corrected Studio produced nine updates, zero unknown
references, and zero unreachable nodes. Each legacy brush control produced
one unknown reference, and both corrected brush controls produced zero.
The upstream positive control still reproduced the dangling reference.
The SemanticsHandle teardown failure did not recur. The separate
studio_brush_slider_test.dart file failed during finder construction
before test binding initialization. Adding ensureInitialized at main entry
retains all assertions and changes neither application nor XCTest inputs.

The native PASS reports hw6FkT, OXx00N and 9DV4sd remain applicable to the
application behavior. Local focused and complete Flutter executions after
the test fix were blocked before assertions by loopback permissions.
Dart analysis and the nine graph controls passed. Thus the reviewed
native N15 scenario and corrected graph pass, while full Flutter slider
behavioral verification remains open. E.1 remains open; N18 and other
mandatory gates are not closed by these results.

Supplementary `--repeat-n15` mode is separate evidence. It becomes useful
after the final widget gate passes. It builds once, checks the two
application and two XCTest binary hashes around each execution, checks
the installed app binaries, and verifies separate empty app-data stores
and project IDs. It uses test-without-building. The existing owner build
artifacts were cleaned up; this verifies sameness within the new group,
not equality to the historical hw6FkT executable. No repeatability
simulator runs were started in this work package.

### Final widget finder lifecycle

The owner-reported test registration error was “Bad state: Semantics are
not enabled.” The prior binding initialization did not activate semantics
before the eager identifier finder. The slider tests now use the
framework-owned semantics handle and create their finders after pumping,
with an explicit assertion that semantics are enabled. Recorder ownership
and failure cleanup were audited. Local focused slider, semantics
exploration and complete Flutter execution were blocked at loopback
before assertions. Nine graph controls, 85 Node tests, Dart analysis and
13 strict OpenSpec validations passed. The N15 native PASS and N16/N04
regression passes remain applicable because this is a host test-only change.
No native reruns were made. E.1 and the final Flutter gate remain open.

### Final Flutter verification and first supplementary repeatability attempt

| Gate | Verdict | Evidence |
| --- | --- | --- |
| Focused Flutter verification | PASS | Owner reported 10/10, including the slider tests and semantics coverage. |
| Complete Flutter regression | PASS | Owner reported 20/20. The earlier widget gate is cleared. No separate Flutter build identity was supplied with these counts. |
| Corrected Studio graph | PASS | Owner reported zero unknown references and zero unreachable nodes. Both corrected brush controls emitted zero unknown references. The legacy and upstream positive controls reproduced the expected defect. |
| Canonical N15 | PASS | hw6FkT (local artifact: `app/results/native-acceptance-hw6FkT/report.json`). |
| N16 and N04 regressions | PASS | N16 (local artifact: `app/results/native-acceptance-OXx00N/report.json`) and N04 (local artifact: `app/results/native-acceptance-9DV4sd/report.json`). |
| Supplementary N15, execution 1 | Native PASS, wrapper BLOCKED_ENVIRONMENT | hKbeWg (local artifact: `app/results/native-acceptance-hKbeWg/report.json`) records two observed canvas lookups. Both lookup endpoints had the canvas in active UIKit and resumed Dart with a fresh frame. All 14 lease checks passed, including final repository readback. Project `dd1bfcf96933c2fbf830f4f76bf15d46` retained revision 1 and checksum `7498914d`. |
| Supplementary N15, executions 2 and 3 | NOT_RUN | The wrapper stopped at “Application data container changed during execution.” Aggregate FAIL, exit 1. |

The initial isolated store was empty. The authoritative native readback and
post-test query agreed on the executed data container, which differed from
the preinstall path. All four recorded build hashes matched before and after
execution 1. The installed app hash checks also preceded and passed the
failing assertion. One execution cannot demonstrate cross-execution binary
or project independence. The reports preserve the full hashes and paths.

The wrapper now reconciles disjoint preinstall and executed containers.
It verifies the executed container against the authoritative lifecycle
readback, rejects reuse of either container across executions, and
requires the executed store to hold exactly the identified test project
plus the repository advisory lock if present. The existing binary,
durable-state and distinct-project gates still apply. Tests cover the
observed path change, a foreign readback, reuse, unexpected store files,
binary drift, preservation of a native failure and the three-pass
aggregate requirement. The replacement regression failed on the old
wrapper and passed with the correction. The focused suite passed 4/4 and
the broader Node regression suite passed 86/86. Only the supplementary
host harness and its tests changed. Fresh simulator verification of the
corrected wrapper remains pending. E.1 remains open and progress is 2/10.

### Second supplementary attempt and complete wrapper audit

phGzAZ (local artifact: `app/results/native-acceptance-phGzAZ/report.json`) entered
two execution slots but ran one XCTest. Execution 1 passed both lifecycle
cycles and both canvas lookups, with Dart and UIKit showing the canvas at
both lookup endpoints. All 14 lease gates passed including final host
readback. The empty preinstall store was in container `238D64D7…`. The
executed container `F4CF2B31…` matched authoritative readback and held
project `aee81f031ff2d2a63d8c52eaa857b47b` at revision 1, checksum
`edbbc5b0`. The final inventory gate passed, although that build of the
wrapper did not serialize the raw directory entries. Both built app and
XCTest executable pairs matched their initial inventory, and installed
app binaries matched before and after the test. The two supplementary
reports came from separate builds with different hashes. Neither
establishes three-execution binary or project independence.

Execution 2 stopped before installation or XCTest at “Prior isolated
installation still present.” Execution 3 was not reached. Decoding
the captured simulator inventory with plutil confirms that the target app
was absent and its separate `.uitests.xctrunner` bundle remained. The
old substring check matched the runner as the app. The prior hKbeWg run
stopped earlier, at the legitimate data-container replacement.

The audit covers fresh installation, Xcode reinstallation, native
evidence collection, verification and cleanup as one cycle. The wrapper
now decodes simulator inventory using plutil, matches exact bundle IDs,
checks the installed XCTest executable pair, records initial and final
storage inventories, and verifies scoped removal of the application and
runner after each attempted installation. It preserves native verdicts
and completed rows when later wrapper checks fail. Unrelated installed
applications and historical artifacts are retained. The new synthetic
tests cover all three cycles, replacement, isolation, build and installed
binary drift, native failures at each cycle, malformed inventory, missing
readback, cleanup failures and aggregate verdicts. Focused tests passed
6/6, the broader Node suite 88/88 and strict OpenSpec validation 13/13.
No Flutter or native application source changed. Canonical N15, N16,
N04 and Flutter 20/20 remain applicable. Supplementary simulator
verification is pending. E.1 remains open at 2/10 automation progress.

### Third supplementary attempt and orchestration replay

| Owner report | Native executions | First failure and aggregate |
| --- | --- | --- |
| hKbeWg (local artifact: `app/results/native-acceptance-hKbeWg/report.json`) | 1/3. XCTest PASS, both canvas checks and all 14 lease gates passed. | Host rejected the legitimate data-container change after XCTest. Aggregate FAIL. |
| phGzAZ (local artifact: `app/results/native-acceptance-phGzAZ/report.json`) | 1/3. XCTest PASS, both canvas checks and all 14 lease gates passed. | Target uninstall succeeded and the distinct XCTest runner remained listed. Substring matching falsely blocked slot 2. Aggregate FAIL. |
| Z1Cp6E (local artifact: `app/results/native-acceptance-Z1Cp6E/report.json`) | 0/3. Build started. No XCTest verdict, executable hashes, installed identities, project or readback. | Runner marked the supplementary build as timed out under the shared 600-second command budget. Output ends in SDK module precompilation without a compiler error or success marker. Aggregate BLOCKED_ENVIRONMENT, exit 1. |

The two completed executions have different build inventories. Their
preinstall and executed data containers differ, and the authoritative
readback in each case used the executed container. Their project IDs and
revision-1 checksums are preserved in the reports and sanitized replay
fixture. The latest report does not record a raw child exit code or signal.
It establishes a timed-out build, with no evidence of a product failure
or of an attempted simulator cleanup.

#### State transitions

| Stage and precondition | Command or check and authoritative evidence | Legitimate changes, failure and cleanup |
| --- | --- | --- |
| Preflight with pinned Flutter and selected simulator | Flutter and Xcode version probes, then `xcrun simctl list devices booted --json` | Missing or unready device blocks all execution. No installation to clean. |
| Shadow configured with isolated bundle ID | Offline dependencies, Flutter config-only build and scoped UI test target generation | Configuration failure blocks the build; remove the temporary shadow. |
| Build with configured scheme | `xcrun xcodebuild … build-for-testing` once. Capture log, normalized exit code, signal, elapsed time and host deadline. | Cold SDK module compilation can outlast the normal XCTest deadline. Supplementary builds have a bounded 20-minute budget; XCTest retains 10 minutes. A failed or timed-out build blocks every simulator slot. |
| Built artifacts ready | Hash both app executables and both runner/test executables | Missing binaries or drift fail the wrapper. Never substitute binaries from another build. |
| Prepare an independent slot | `simctl listapps` decoded by `plutil` verifies both exact owned IDs absent. Then `simctl install` loads the fixed app. | An unrelated runner or an ID with a shared prefix is allowed. An actual residual owned installation or malformed inventory blocks the slot. |
| Discover preinstall storage | `simctl get_app_container … app/data`, installed app hashes and empty project inventory | Paths must be authoritative and new to the sequence. |
| Execute XCTest from the fixed build | `xcodebuild … test-without-building` installs/launches the XCTest runner and can reinstall the target app | Preserve the raw native verdict and result bundle. A background/resume or relaunch can change the target's container; the new one must pass independent checks. |
| Collect evidence before removal | XCTest lifecycle and identifier observations, then `get_app_container … data` and direct final project/lease readback | Required readback and integrity are PASS gates. Preserve collected observations on later failure. |
| Verify what ran | `get_app_container … app` for target and runner, compare installed executable hashes to the build, then `get_app_container … data` for the executed store | Executed and readback containers must agree, be independent of prior slots, and contain exactly the identified synthetic project plus the optional lock. |
| End app/runner lifetime and clean | Xcode ends the XCTest session; `simctl uninstall` removes each listed owned bundle. No separate terminate command is issued by the wrapper. Verify cleanup through a fresh structured `listapps`. | Target and test runner can remain registered independently. Cleanup failure leaves aggregate non-PASS and preserves earlier results. No other bundle is touched. |
| Initialize next slot and aggregate | Require clean verified removal, recheck fixed build hashes and record each slot | Success requires three independent completed PASS rows. Failed native assertions or harness checks remain visible. |

The recorded fixtures retain the replacement and authoritative readback
paths, executable inventories, repository summaries, the actual OpenStep
runner inventory stanza, and the timeout marker and build tail. The replay
uses macOS plutil for inventory decoding. Commands, file contents outside
the captured summaries, and future executions are simulated. The
recorded cold-build regression failed with the original 600-second build
budget and passed with the new budget. A build beyond the new deadline
still blocks before installation. Both earlier artifacts replay through
three host slots. Existing negative controls cover changed or malformed
inventories, binary drift, conflicting storage and projects, native
failures, failed evidence collection and cleanup. Focused replay and
orchestration tests passed 8/8, Node regressions 90/90, and strict
OpenSpec validation 13/13.

The longer budget is a host-only choice. The next owner run must still
verify whether a clean Xcode build completes within that budget, whether
the installed runner hashes and cleanup checks hold on the actual
simulator, and whether all three native executions pass from that build.
Canonical N15, N16 and N04 PASS and Flutter 20/20 remain applicable.
E.1 is open and native automation remains 2/10.

### Final N15 acceptance and supplementary repeatability

| Owner sequence | XCTest and N15 verdicts by execution | Both-resume canvas checks | Lease and durable integrity |
| --- | --- | --- | --- |
| i7B4f5 (local artifact: `app/results/native-acceptance-i7B4f5/report.json`) | 1 PASS, 2 PASS, 3 PASS | 6/6 | 42/42, final revision 1 checksums `a296abf1`, `a7f6e348`, `1c9c78f5` |
| twaMq5 (local artifact: `app/results/native-acceptance-twaMq5/report.json`) | 1 PASS, 2 PASS, 3 PASS | 6/6 | 42/42, final revision 1 checksums `d2193063`, `64014a27`, `e1ab050e` |

Both supplementary sequences passed. The audit cross-checked the JSON
reports against the XCTest logs, lifecycle checkpoints, final repository
readbacks and decoded simulator cleanup inventories. Each started from
an empty project store. All six project IDs and all twelve observed
preinstall and executed data containers were distinct. Every final store
contained its exact synthetic project and the advisory lock. The
executed container agreed with the independent readback. The app and
XCTest executable pairs matched their respective built, installed and
post-run identities within each sequence. Each sequence built separately
and its hashes differed from the other sequence. All six cleanup
inventories excluded both owned bundle IDs.

Across six native executions the evidence verifies twelve complete
lifecycle cycles, twelve resumed native canvas observations with counters
advancing from baseline 0/0 to 1/1 and 2/2, eighty-four passing lease and
integrity checks, and six final durable repository readbacks. The
supplementary result is separate from the earlier canonical N15 PASS.

The earlier UIKit publication loss and native failures are preserved.
The legacy Studio and upstream positive controls reproduced dangling
semantics references at the framework update boundary. The historical
iOS engine mutation was inferred from the correlated observations and
engine source. The failing native run did not capture the particular
incremental update that triggered publication loss. The corrected iOS
brush width and opacity controls eliminated the reproduced references.
Studio reported zero unknown references and unreachable nodes. Focused
Flutter 10/10, complete Flutter 20/20, Node 90/90 and strict OpenSpec
13/13 remain recorded. The N16 and N04 regressions remain PASS. N04
used Flutter integration-generated input and is recorded under
NA-REGRESSION without closing its broader catalog gate.

E.1 maps N13–N18 to owned launch, lifecycle, termination/relaunch,
identity, revision, writer fencing and predecessor recovery. The iOS
evidence records PASS for N13, N14, N15, N16 and N17. N18 still needs
accepted damaged-head predecessor recovery, read-only retry protection,
neighbor isolation, a validated delivered predecessor export and final
durable readback. Android execution evidence remains separately
outstanding where required. E.1 remains open and native automation
remains 2/10. The next P0 work package is the existing
[N18 Apply plan](n18-exploration.md#apply-work-package-and-test-mapping).

### N18 damaged-head recovery Apply

The historical w5DdKh XCTest log (local artifact: `app/results/native-acceptance-w5DdKh/ios-N18-recover-predecessor.log`)
shows that the target was located, both revisions were committed, the
head was damaged, and revision 1 opened with the expected predecessor
checksum. The first proven failure was the legacy read-only XCTest
assertion at line 177. Secondary ENOENT masked it. Comparing entire
files across acquisition could also reject a legitimate lease change,
and the old neighbor comparison could pass with two empty maps.

| Case | Implementation and executable evidence |
| --- | --- |
| N18-DISC, E.1 / DB-AS-040 | The isolated probe records the actual repository returned by the app storage channel. The host resolves the selected bundle through simctl before fault and after recovery, rejects unsafe or stale paths, and accepts a replacement only when the new app snapshots and host readback agree. Node runs this sequence on independent temporary stores. |
| N18-FAULT, E.1 / DB-AS-029 / DB-AS-040 | XCTest saves a neighbor, restarts, and makes a distinct target with two saves. The host validates exact IDs, revision envelopes, CRCs, and stroke differences before atomic target-only corruption. Node rejects empty and foreign neighbors and invalid target checksums. |
| N18-RECOVER, DB-AS-029 / DB-AS-040 | XCTest reopens the target through My Projects, requires the recovery notice and controller read-only state, and compares the expected identity, revision and checksum. An attempted native draw must preserve the checksum, drawing hash and stroke count. |
| N18-DURABLE, DB-AS-029 / DB-AS-040 | The shadow-only probe snapshots the actual files after open, after the attempted draw and after export. Host checks allow only the existing 30-second lease transition at acquisition. Later stages and final readback must preserve the acquired store byte-for-byte. File-backed Dart asserts permitted acquisition and active-writer rejection against the actual store contract. |
| N18-DELIVER, DB-AS-040 / DB-AS-042 | XCTest uses the iOS share workflow with the isolated receiver. Host requires a single completed editable backup, exact predecessor envelope and payload, and unchanged source files. Node covers missing completion and head-only or extra delivery content. |
| N18-RESULT, E.1 | The caller retains the original XCTest verdict when secondary collection fails. The Node host replay reproduces the secondary ENOENT path and verifies the preceding assertion remains primary. |

Seven focused Node checks and 97 total Node regressions passed. The
Dart file-backed suite passed 24 storage checks and 12 lease checks.
Dart analysis, the XCTest source and isolated probe Swift type checks,
and 13 strict OpenSpec validations passed. Flutter test execution was
blocked before assertions because the runner could not bind loopback.
The owner Flutter 20/20 and accepted N15, N16 and N04 evidence remain
applicable. No production persistence, app behavior or shared writer
contract changed. Other native scenarios were not rerun.

The focused N18 attempt (local artifact: `app/results/native-acceptance-mrUajP/report.json`)
was BLOCKED_ENVIRONMENT at preflight. Local CoreSimulator access was
unavailable and the local Flutter/Dart selection did not meet the pinned
runner check. No revised native predecessor, read-only, export or
durable readback acceptance is claimed. Run only N18 on the owner
simulator next. N18 keeps E.1 open at 2/10. Applicable Android owned
execution and recovery evidence remain outstanding.

### N18 recovery explanation verification

The owner reported Flutter **20/20 PASS** for the build before the
recovery-explanation change, clearing the earlier Flutter verification
blocker for that build. Owner harness checks passed 7/7 focused, 97/97
Node, 24/24 file-backed storage, 12/12 lease and 13/13 strict OpenSpec.

85xyoY (local artifact: `app/results/native-acceptance-85xyoY/report.json`)
built and launched the isolated app and XCTest driver. Fixture preparation
passed. The target had revision 1 CRC `3cf92656` and revision 2 CRC
`ae47d9eb`. The separate neighbor had CRC `576869ad`. The host
validated both target envelopes, the stroke difference and the neighbor
before damaging only the target head. The report records the application
executable hashes. The stage logs identify the XCTest runner and plug-in
built and executed; they do not give separate XCTest binary hashes.

Recovery XCTest opened the exact project and observed `studio.canvas`.
The first failure was line 266, “Expected user-visible predecessor
recovery notice.” The exported failure hierarchy shows Studio, the
native canvas, the editable backup button, “Layer 1 · Read only,” and
disabled drawing controls. It does not contain the recovery explanation.
The hierarchy does not establish whether the SnackBar appeared briefly
before the failure. The explicit controller, revision and checksum
assertions did not execute because the notice assertion preceded them.
The app moved to a different data container on relaunch. Authoritative
post-failure readback found both files in the replacement container and
matched the injected target hash and original neighbor hash. Missing
`acquired.json` is secondary and did not mask the original assertion.
The draw, lease snapshot comparison, export and final post-export
readback were not reached.

N18-RECOVER now presents the existing explanation in the recovered
Studio route, with a stable accessibility identifier, instead of
queueing it as a transient SnackBar before navigation. Ordinary Studio
does not show it. XCTest checks the controller and expected predecessor
first and records the acquisition snapshot. It then requires the notice
identifier, exact explanation and an onscreen frame before attempting
a draw. Storage and export contracts are unchanged.

The recorded N18-RESULT replay checks the canvas and read-only
observations, absent notice, replacement container, unchanged hashes
and preservation of the primary failure. The Flutter regression opens
a damaged row through the real repository decoder and checks that the
notice persists past the old SnackBar lifetime. An intact-row negative
control checks that ordinary Studio has no notice. These two widget
cases were blocked locally before assertions by loopback permissions.
Eight focused Node and 98 total Node regressions passed. Dart analysis,
Swift XCTest type-checking and 13 strict OpenSpec validations passed.
The revised iOS preflight was blocked locally. Owner Flutter 20/20 is
retained for the previous build; the recovered-route UI needs focused
widget and N18 verification on the revised build. Accepted N15, N16
and N04 evidence remains preserved. E.1 stays open at 2/10.

### N18 persistent notice accepted, share selection correction

Owner verification on the recovered-route build passed the focused
recovery notice tests 2/2 and the complete Flutter suite 22/22. The
corrected Studio graph contained zero unknown references and unreachable
nodes. Node 98/98 and strict OpenSpec 13/13 passed before the host and
XCTest correction below. The pending Flutter verification is cleared.

| Stage | AHIT4d (local artifact: `app/results/native-acceptance-AHIT4d/report.json`) result |
| --- | --- |
| Storage discovery, fixture setup and fault | PASS. The host validated the isolated target, separate neighbor, revision 1 CRC `53d17269` and revision 2 CRC `ab276733`, then corrupted only the target head. Neighbor CRC `c98a73f7`. Recovery used a replacement data container. |
| Recovery, controller and warning | PASS. XCTest opened the exact revision 1 with expected checksum, one stroke and `readOnly=1`. The persistent recovery explanation passed the native label and onscreen frame assertions. |
| Acquisition and rejected draw | Both app snapshot handshakes completed. Native input did not change revision, CRC, stroke count or drawing hash `268812562`. The independent post-failure readback found both the injected target and the neighbor byte-identical to their baselines. The old host collector did not complete the structured lease and post-draw comparison because it opened the missing export snapshot first. |
| Native export | Studio opened the system share sheet. Line 362 failed with “Isolated receiver missing from native share sheet.” The exported XCTest hierarchy shows the receiver as a `Cell` with identifier `actionGroupCell` and label “Acceptance local receiver.” The Button-only query could not match this element. |
| Delivery, content and final readback | NOT_RUN. XCTest did not tap the receiver. No completed delivery, exact backup validation or final post-export comparison was recorded. Missing `exported.json` is secondary and did not replace the original assertion. |

The N18-DELIVER correction selects the exact labeled action cell or a
matching button when presented in that form. The query requires a
hittable control and cannot select the cell's text label or a neighboring
action. It retains the native tap, dismissal check and independent file
validation. N18-DURABLE now validates and records the acquired and drawn
stages before loading the exported snapshot. N18-RESULT retains the
primary XCTest assertion even when later evidence is absent.

Two regressions failed with the previous selector and collection order
and passed after correction. The sanitized exported hierarchy fixture
contains the actual action cell, its child label and neighboring actions.
The host replay preserves the original export failure while recording
early validated snapshots. Focused Node 10/10, complete Node 100/100,
Swift XCTest type-checking and strict OpenSpec 13/13 passed. No
application or Flutter test inputs changed. The owner Flutter 22/22 and
prior N15, N16 and N04 acceptance remain applicable. Revised iOS
preflight P2Rk5d (local artifact: `app/results/native-acceptance-P2Rk5d/report.json`)
was blocked locally. Owner N18 verification must now confirm the native
receiver tap, actual predecessor delivery and final durable comparison.
N18 remains FAIL on the latest owner runtime. E.1 remains open and
automation progress is 2/10. Applicable Android acceptance is outstanding.

### Final iOS N18 acceptance

iEIYO3 (local artifact: `app/results/native-acceptance-iEIYO3/report.json`) is
**PASS**, with exit 0. The two XCTest result bundles each report one
passing case and zero failures. The executed source paths account for
12 explicit XCTest assertions in preparation and 39 in recovery
(51 total, including invoked helpers and the six logged canvas state
reads). This source-based count excludes unwraps and guard conditions.
XCTest reports case counts and does not emit an assertion total. All
six mapped N18 evidence gates passed.

| Gate | Verified result |
| --- | --- |
| N18-DISC | Isolated app `app.drawbuddy.acceptance.rf74238bcee55`. Source SHA-256 `78164bcd93d5998f9389b3a2526c69054b661dbe6e695d26e390d67199706a94`. Runner SHA-256 `9cb8572eaf1d78c07ee000cfb0e864eea1410948381b5ca193080b862ae695b9`, Flutter App SHA-256 `67fa180c92de52c9e012c60ffd206d262fae7debb914d335fb71397a4d9fcab8`. Logs and distinct result bundles identify the built XCTest runner and its two executions; XCTest executable hashes were not recorded. The two pre-fault lookups agreed and the recovery snapshots and final independent readback agreed on the replacement repository. |
| N18-FAULT | Target `7387d1e5c2059487d15dec154b7c348b` and neighbor `e1cb9532d6add3359958ed907ca565af` were distinct. Target revision 1 checksum `a11127b8`, target revision 2 checksum `d31af631`, neighbor checksum `44c2adce`. Only the validated target head checksum was damaged. |
| N18-RECOVER | Exact revision 1, checksum `a11127b8`, one original stroke `75789a410dded2a8c01e9f0659e8139e`, drawing hash `186106171`. Controller `readOnly=1` and persistent native notice passed. Actual drawing input left all these values unchanged. |
| N18-DURABLE | The `existing-owner-protected` branch passed. The pre-existing valid lease remained in force and no lease metadata changed. Acquisition, post-draw, post-export and final readback hashes matched the injected target and original neighbor. Both damaged-head and predecessor envelopes remained intact. |
| N18-DELIVER | XCTest tapped the labeled native action cell and observed dismissal. Host validated the completed isolated delivery and exact predecessor envelope. The retained backup (local artifact: `app/results/native-acceptance-iEIYO3/ios-N18-recovered.drawbuddy`) independently hashes to `fb50ca5adc1831a5b0bd9d4515a5a503b65b4f84c888cd66278f91161fbf7cc8`, matching the predecessor. CRC recomputation, schema, project ID, revision and the original stroke matched. The revision 2-only stroke is absent. |
| N18-RESULT | Both native cases and the aggregate passed. No outstanding iOS N18 defect was found. The old read-only assertion and masked ENOENT, missing visible warning, and Button-only share query remain historical failures, superseded by this run's corresponding successful assertions and independent readback. |

No application or harness edits were needed. Evidence validation
independently checked the XML and XCTest result verdicts, artifact hash
and CRC, recovery observations, snapshot ordering and hash equality.
Focused Flutter 2/2, full Flutter 22/22, focused Node 10/10, Node 100/100,
file-backed storage 24/24 and lease 12/12 remain recorded. N15, N16 and
N04 remain accepted.

| E.1 platform | Scenario reconciliation |
| --- | --- |
| iOS simulator | N13 project/autosave, N14 exact reopen, N15 background recovery, N16 foreground editing/fencing, N17 real process restart and N18 damaged-head recovery all have qualifying PASS evidence. No remaining iOS E.1 scenario gate identified. |
| Android emulator | Provision pinned JDK and Android SDK/NDK, adb and an authorized booted emulator, then build and launch an isolated target. Execute N13/N14 owned project persistence and exact reopen, N17 owned termination/relaunch, implement and execute N15/N16 lifecycle, durable revision and writer fencing, and implement and execute N18 damaged-head predecessor recovery, isolation and validated native export. Existing iOS evidence cannot satisfy these Android gates. |

E.1 remains unchecked and native automation remains 2/10. Keep N15,
N16 and N18 in review pending shared closure. The broader candidate
regression and Android tracking entries remain open.

Next independent P0 is NA-N07 (#4), task D.1. Start from the existing
[qBLajj trace](../../../app/results/native-acceptance-qBLajj/report.json)
and retained native pinch driver. Build focused tests around OS contact
delivery and actual viewport measurements for pinch in/out, two-finger
pan, focal preservation and clamps. Verify unfinished-ink cancellation,
committed document invariance and transformed drawing afterward. Keep
explicit zoom controls and trackpad inputs separately classified, and
retain an honest blocker where a contact path is unsupported. Android
execution still depends on the isolated toolchain and emulator. N07
implementation and native execution were not started in this work package.

Final reconciliation also passed all 100 Node tests, all 13 strict
OpenSpec checks and GitHub manifest validation. The tracking manifest
and pending intents now agree on iOS PASS. Synchronization test fixtures
were updated to keep the historical failure setup independent of the
live acceptance fields. The last owner-backed readbacks show #1 and #3
open, In Review / PASS, and #2 open, In Progress / FAIL. The requested
#2 In Review / PASS update and the reconciled shared tracking intents
remain pending because targeted apply and verify could not resolve
api.github.com.

### N07 native pan and zoom Apply

[qBLajj](../../../app/results/native-acceptance-qBLajj/report.json)
records actual XCUITest pinch input. Zoom moved from 1 to approximately
3.76 and then 2.48, two contacts were observed, and the cancellation
counter advanced twice while the original drawing hash and ink count
held. The baseline was revision 0 with saved=0; the trace subsequently
observed the autosave. The evidence did not establish a durable baseline
before navigation, explicit focal coordinates, both reached clamps,
standalone pan, or post-transform document geometry.

| D.1 / N07 case | Executable check and provenance |
| --- | --- |
| DB-AS-043/045, pinch out/in and viewport combination | XCTest delivers pinch in both directions. N07-only acceptance diagnostics emit the first and last actual two-contact midpoints, scale, translation and origin. The host compares the inverse-mapped focal document points with the existing one-input-point drawing tolerance and requires both directions to be observed. |
| DB-AS-043/045, clamps and explicit zoom | XCTest requires observed .5 and 4, using the existing product limits. The bounded gesture loop is an execution safeguard. A separate explicit Zoom in tap must change zoom without touch-gesture observations or durable drawing changes. Dart checks both clamp anchors. |
| DB-AS-043/045, two-finger pan | Dart verifies exact translation at constant spacing. The Android driver has an equal-spacing OS injection, checks translation within one native input pixel and compares scale and drawing integrity. The iOS 27.2 public XCTest interfaces expose pinch, rotation, multi-touch taps and single-coordinate drag. They do not expose arbitrary simultaneous coordinate drags. Pinch/trackpad/synthetic input cannot substitute for that iOS pan evidence. |
| DB-AS-043, interrupted ink and lifecycle | Native acceptance requires a two-contact transition and unfinished-ink cancellation on the first pinch, no new stroke during any transform and no contacts left active. The Flutter-generated widget case holds and moves the remaining pointer after one finger lifts and checks the existing stroke stays intact. |
| DB-AS-043, post-transform drawing and committed contents | Native waits for a committed revision before the first gesture and a new saved revision after a single-finger stroke. The host checks document-coordinate mapping, exact original stroke IDs and retained layer/stroke hash. The widget test checks inverse mapping and existing layer identity, visibility, opacity and original stroke. |
| Evidence and negative controls | Sanitized replay of qBLajj retains the observed native pinch/cancellations without accepting missing gates. Node rejects invalid direction/boundary, focal, contacts, cancellation, viewport, stroke identity and integrity evidence. The complete synthetic pinch trace can only yield a partial result with native pan and trackpad separately outstanding. |

The gesture math, touch controller behavior and persistence contract
were unchanged. The additional Studio fields and repaint on contact
completion are gated by the N07 debug acceptance flag. Three focused
Node cases passed, including recorded replay and grouped negative controls.
Fifteen Dart domain checks, 103 Node regressions, Dart analysis, Swift
XCTest type-checking and thirteen strict OpenSpec checks passed.
The Flutter widget suite could not start assertions because the local
test process could not bind loopback. Previously accepted scenarios
were not rerun. The focused iOS run (local artifact: `app/results/native-acceptance-7MDR9E/report.json`)
was blocked at preflight by CoreSimulator and the toolchain check. The
Android preflight (local artifact: `app/results/native-acceptance-URzh8k/report.json`)
also lacked JDK 17, SDK/adb and a usable isolated emulator. Android
instrumentation was not compiled or executed. Its full focal, clamp,
durable and geometry acceptance still requires verification.

N07 remains open. Revised native pinch evidence is unexecuted, and no
new native pan, trackpad or physical-device PASS is claimed. D.1 stays
open, native automation remains 2/10, and N15/N16/N18/N04 acceptance
remains applicable.

### N07 revised owner execution and standalone iOS pan decision

The owner focused Flutter gesture test passed 1/1 using Flutter-generated
input. iB1nwF (local artifact: `app/results/native-acceptance-iB1nwF/report.json`)
records one iPhone 18 Pro simulator XCTest PASS, zero failures. The
executed source paths contain 77 explicit XCTest assertions (19 state
reads with three assertions each, 11 checkpoint project-ID assertions
and nine other explicit assertions). This is a source-based count,
excluding unwraps and guards; XCTest reports the case count. Host replay
independently validates the recorded gesture checkpoints. The sole
blocking iOS N07 gesture assertion in the aggregate is standalone pan.
XCTest passed, and the runner intentionally exited 1 with
BLOCKED_UNSUPPORTED / PLATFORM_CAPABILITY. Trackpad and physical touch
were not attempted and remain separately classified for D.1 / H.2.

| iOS N07 gate | Owner evidence |
| --- | --- |
| Saved baseline | PASS, revision 1, one stroke, checksum `a4861fbd`, drawing fingerprint `54723242`. |
| Pinch out/in and clamps | PASS, 1 → 3.759631825 → 2.480353798 → 4 → 2.598754180 → 1.714484317 → 1.131102162 → 0.746225608 → 0.5. |
| Contact, focal and translation | PASS for all eight pinch gestures. The app saw two contacts and recorded the delivered midpoints near canvas-local (189, 228.666667). The maximum inverse-mapped focal drift was 2.274e-13 document units. Each pan X delta was zero and the maximum absolute pan Y delta was 7.863e-14 logical points. This is centered pinch evidence. Individual contact endpoints and contact spacing were not logged. |
| Ink cancellation and release | PASS, six unfinished-ink cancellations including the first second-finger transition, zero active contacts after each of eight gestures, original hash, stroke IDs and durable checksum unchanged. |
| Subsequent drawing and layers | PASS, revision 2, checksum `c955aaf1`, exactly one additional stroke and unchanged original stroke and layer fingerprint. Expected document start (1024, 1024.0000000000002), observed (1024, 1023.9999999999997). |
| Explicit control | PASS, Zoom in moved 0.5 → 0.625 and preserved the revision 2 document and stroke IDs. |
| Standalone two-finger pan | NOT_RUN, aggregate BLOCKED_UNSUPPORTED. Centered pinch and an unmoving focal point do not establish equal translation with constant contact spacing. |

Source SHA-256 `1bea7ab23c34bc8bed375ecde4fa93ea211db93096a0666e6224a95b3cd81d93`.
Isolated app `app.drawbuddy.acceptance.rcd8948ede93c`, Runner SHA-256
`0b801422651c76e02d86fc36fde46b42c2c201fb4e107f13d793aadb5cef00fc`,
Flutter App SHA-256
`0d06c88155bd35289f630c4c7017dde32fb84c2f666810fe82d7fc4ed0aaa4a7`.
The built XCTest target and result bundle identify the execution.
Separate XCTest executable hashes were not recorded.

#### Supported pan paths and proposed scope

- **Xcode 27.2 Device Hub with Sidecar or a supported touch-equipped
  MacBook.** Apple documents touch forwarding from a touch surface.
  This is the supported operator-assisted candidate. Confirm first that
  the actual host and isolated simulator receive two distinct touch
  pointers when both are moved together. An ordinary scrolling or
  transform event does not meet this check.
  [Xcode 27.2 release notes](https://developer.apple.com/documentation/xcode-release-notes/xcode-27_2-release-notes#Device-Hub)
- **Archived Simulator modifier gesture.** Option and Shift drag was
  documented by Apple for the retired Simulator guide. Current Device
  Hub instructions do not document an equivalent iPhone gesture.
  Treat this as version-specific history until actual delivered contacts
  prove it on the pinned host.
  [Archived Simulator guide](https://developer.apple.com/library/archive/documentation/IDEs/Conceptual/iOS_Simulator_Guide/InteractingwithiOSandwatchOS/InteractingwithiOSandwatchOS.html)
  [Current Device Hub guide](https://developer.apple.com/documentation/xcode/interacting-with-your-app-in-device-hub)
- **Public XCTest and trackpad.** The pinned XCTest headers expose
  pinch, rotation and multi-touch taps. The supported drag path moves
  one coordinate. Neither these calls nor a host trackpad event prove
  two independently translated touch contacts. Android UiAutomation
  remains the separate OS injection route after toolchain provisioning.
- **Physical device.** An authorized direct two-finger touch can
  provide separately classified physical evidence with an equivalent
  capture and oracle. Physical execution and signing require their
  existing approvals and leave the simulator automation result blocked.

The proposal preserves manual product evidence separately from automated
passes. The task D.1 driver requirement cannot be closed by a manual
gesture under the current wording. Proposed amendment for owner approval:

> For the iOS standalone N07 pan gate, allow operator-assisted,
> OS-delivered simulator contacts via supported Device Hub touch
> forwarding, with automated capture and validation on the isolated app.
> Record this input as operator-assisted simulator touch. Retain the
> scripted XCTest pan limitation and keep Android, trackpad and physical
> evidence separate. This exception applies only to this contact gesture.

After approval and confirmation of touch hardware, implement a
capture-only isolated session keyed to source, app/build, target and
project. Record both stable touch IDs and position samples at the start
and end of the concurrent interval, the matching viewport transforms
and final release. Compare both translation vectors and contact spacing
using the existing one-input-point quantization. Check matching nonzero
viewport translation and scale preservation at that spacing, unchanged
durable checksum and original stroke IDs during the gesture, and
exactly one subsequent stroke at the inverse-mapped coordinates.
Negative controls must reject one contact, changed IDs, moving midpoint
with changed spacing, indirect input, extra ink and invalid final
coordinates. If the hardware does not deliver both contacts, retain
BLOCKED_UNSUPPORTED. No approval amendment or capture mode has been
applied.

The recorded iB1nwF replay and altered-focal negative control passed,
with 4/4 focused Node cases, 104/104 Node regressions and 13/13 strict
OpenSpec checks. No app or harness code was changed. The successful
Flutter and native executions were not repeated. D.1 stays open and
native automation remains 2/10. Android toolchain and emulator evidence
remain outstanding.

### Approved operator-assisted N07 pan capture

Owner approval dated 2026-12-13 is recorded in the design decision
ledger and applied to D.1, N07 and the native evidence requirement.
The scripted iB1nwF PASS assertions and standalone scripted pan
BLOCKED_UNSUPPORTED / PLATFORM_CAPABILITY remain historical evidence.
The prior XCTest executable hashes were unavailable.

| N07 acceptance requirement | Implementation and verification |
| --- | --- |
| DB-AS-045 isolation and input provenance | The focused `--operator-pan` mode uses pinned runner preflight, a booted authorized iPhone simulator and a new isolated shadow app identity. XCTest completes its scripted pinch comparisons on the same build and project before arming. The session is derived from the unique isolated identity. The collector compares the built and installed app and XCTest executable pairs and records their hashes. The replay includes build drift and stale identity failures. |
| DB-AS-045 overlapping direct contacts and pan | A shadow-only, passive UIKit window recognizer observes direct touch IDs, phases, monotonic timestamps, screen coordinates, release and paired motion samples. It does not generate input or cancel, delay or prevent app touches. Host validation requires distinct overlapping contacts, in-canvas samples, nonzero common translation, preserved spacing throughout paired samples, expected viewport movement, scale preservation and both releases. Negative controls cover missing, duplicate, stationary, opposing, indirect and nonoverlapping contacts and pinch-like spacing changes. |
| DB-AS-043 committed content and cancellation | The saved revision 2 from the same-run scripted check is the baseline. Native viewport and active touch observations, original stroke IDs, document/layer fingerprint, checksum and cancellation counter must agree with the pan outcome. Host validation rejects new ink or changed durable state during navigation. |
| DB-AS-043 post-pan geometry and durability | XCTest draws a single subsequent stroke at the measured center and waits for revision 3 to save. The host inverse-maps the point, checks the exact observed and persisted coordinates within the existing input-point tolerance, validates both stored CRC envelopes, and verifies that removing the new stroke leaves the previous logical layers and drawing intact. |
| D.1 bounded operation and reporting | XCTest emits readiness after a probe handshake and waits at most 60 seconds for release and trace completion. Ctrl-C cancels the run and preserves any preceding native assertion failure. The host emits raw touch, validation, JSON, Markdown and JUnit evidence, and validates exact-bundle cleanup of the isolated app and its XCTest runner. Replays cover unavailable input, failed evidence collection, timeout, cancellation, failed assertions, cleanup and untouched related bundle IDs. |

Measurements use the existing one logical input point quantization
from N07. Compare contact displacement and spacing in UIKit screen
points, and compare scale through its effect on observed contact
spacing in those same points. Require a displacement that exceeds the
quantization to exclude zero motion. Calibrate on the owner host by
observing DPR/canvas geometry and comparing the two-contact screen
midpoint with the in-app transform. These checks introduce no new
product threshold. If actual input cannot meet the existing measurement
resolution, retain the trace and request approval before changing the
tolerance.

Apple documents touch forwarding with Sidecar or a supported
touch-equipped MacBook in Xcode 27.2 Device Hub. Hardware availability
and actual direct-contact delivery are still unverified on the owner
host. Trackpad or mouse activity cannot satisfy the direct-contact
oracle. [Apple Xcode 27.2 release notes](https://developer.apple.com/documentation/xcode-release-notes/xcode-27_2-release-notes#Device-Hub)

#### Owner procedure

Use the pinned Flutter 3.47.9 and Dart 3.13.7 on PATH and Xcode 27.2.
Open the already authorized booted iPhone simulator in Device Hub.
When available, use the existing Sidecar or supported touch-equipped
configuration and put Device Hub on that touch surface. Leave the
isolated app launch to the runner.

```bash
cd /Users/vinupalackal/Project-Home/drawbuddy
flutter --version
xcodebuild -version
xcrun simctl list devices booted
open "$(xcode-select -p)/../Applications/DeviceHub.app"
node app/tool/native_acceptance.mjs --platform ios \
  --device 6E81BFF0-034D-48E3-A4FE-4F233166C534 --scenario N07 --operator-pan
```

Wait for `N07_PAN_READY`. Place both fingers close to the center of the
canvas, slide both a short distance in the same direction at the same
spacing, then lift both. Do not touch the app afterward; XCTest records
the result and performs the post-pan drawing. No operator confirmation
or separate validation command is required. Ctrl-C cancels and the
runner attempts isolated cleanup. The output directory under
`app/results/native-acceptance-*` contains the report and raw logs.
Exit 0 means the combined iOS evidence passed on the same isolated
build and cleanup was verified. Exit 1 retains the named failure,
blocker or cancelled NOT_RUN. Exit 2 means invalid arguments.

Eleven focused N07 checks (seven operator, four scripted replay), 111
Node regressions, fifteen Dart domain checks, clean Dart analysis,
Swift XCTest and probe type-checking, and thirteen strict OpenSpec
validations passed locally. The owner focused Flutter 1/1 remains
applicable; the local retry was blocked by loopback permissions.
msnXiU (local artifact: `app/results/native-acceptance-msnXiU/report.json`)
stopped at local toolchain/CoreSimulator preflight. The offline replay
does not establish an actual pan PASS. Android still needs pinned
JDK/SDK/NDK, adb and an isolated emulator plus its independent N07
execution. D.1 remains open at 2/10 native automation. N15, N16, N18
and N04 were not rerun.

### Operator capture jnBpWl timeout and evidence retention

jnBpWl (local artifact: `app/results/native-acceptance-jnBpWl/report.json`)
confirms Flutter 3.47.9, Dart 3.13.7, Xcode 27.2 (27B52) and the
authorized booted iPhone 18 Pro. Both scripted and assisted checkpoints
belonged to isolated app `app.drawbuddy.acceptance.r67520afd7b2c`.
The report binds source and both app executable hashes. The final
installed XCTest binary and repository checks were not reached.
The XCTest result bundle reports 1 PASS, 0 failures. This includes
successful scripted pinch, cancellation, transformed drawing and
explicit zoom predicates. The operator timeout is classified separately.

| Operator stage | Observed evidence |
| --- | --- |
| Saved baseline | PASS for the saved Studio observation. Revision 2, checksum `02d24a82`, two strokes, drawing and layer fingerprint `310524714`, zero active contacts. Viewport zoom .625, scale .1153564453125, pan approximately (0, 0), canvas frame (12, 294, 378, 457.3333) UIKit points at DPR 3. |
| Native observer readiness | Acknowledged around +23.04 seconds in the XCTest log. No exact app-side uptime for readiness was recorded. |
| First outstanding gate | No completed capture notification within 60 seconds. `N07_PAN_OUTCOME timeout` preceded teardown at +83.08 seconds. Aggregate BLOCKED_UNAVAILABLE, exit 1. No XCTest assertion failed. |
| Contacts and pan measurements | Unknown. The old probe wrote its raw trace only on a terminal capture callback and the old collector returned early on timeout. No event count, types, contact IDs, phases, overlap, coordinates, displacements, spacing, midpoint, final viewport or scale change can be inferred. |
| Post-pan drawing and storage | No post-pan checkpoint, subsequent stroke or final durable readback executed. The before checkpoint and the scripted integrity and coordinate checks remain accepted. |
| Cleanup | PASS. Exact app and XCTest runner were absent after owned uninstalls. |

The confirmed defect is missing timeout observability. It does not
establish why Device Hub did not complete contact delivery. The
probe now handles an explicit timeout flush request and writes a
session-bound snapshot even when no contacts started. It includes
monotonic arm and end times, phases, contact IDs, coordinates and still
active IDs. XCTest collects an optional post-timeout viewport
observation and does not try a subsequent stroke on timeout. The host
retrieves the artifact before cleanup, distinguishes a recorded empty
trace from unavailable evidence, and retains timeout as the primary
verdict if collection fails. Timeout never establishes pan PASS, even
with two partial contacts. No gesture or product code and no tolerance
changed.

The sanitized jnBpWl transcript reproduces the old missing-artifact
path. Added tests verify collection is attempted without turning ENOENT
into zero contacts and replay zero, one and two partial-contact traces.
The full native host replay exercises a saved empty trace and scoped
cleanup. Both new regressions failed before correction. Focused
operator plus scripted replay 13/13, broader Node 113/113, Swift probe
and XCTest type-checking, and strict OpenSpec 13/13 passed. No Flutter
or simulator assertions were rerun. Existing Flutter and accepted iOS
evidence remain applicable. Local preflight (local artifact: `app/results/native-acceptance-WlfQuI/report.json`)
again blocked simulator access.

For the next attempt use the revised capture after placing Device Hub
on an existing supported touch surface and confirming both fingers
touch that surface directly. The meaningful change is the timeout
flush and independent count of delivered contacts. Wait for readiness,
keep both fingers inside the center of the canvas, move both in the
same direction at fixed spacing, and lift both. Do not try a mouse or
ordinary trackpad gesture. If suitable hardware is unavailable, preserve
the blocker without rerunning the same interaction. D.1 is open,
automation remains 2/10 and Android remains outstanding.
