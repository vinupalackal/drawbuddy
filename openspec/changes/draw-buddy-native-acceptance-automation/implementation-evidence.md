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
- [9naVh6](../../../app/results/native-acceptance-9naVh6/ios-N08.log) built and reached the isolated Studio. N08 failed at the orientation assertion (expected portrait, observed landscape). Portrait geometry and toolbar assertions were never reached. The revised test requests portrait, waits for it, and records actual viewport data before assertions. A denied orientation is an environment prerequisite failure.
- [1xMoPS](../../../app/results/native-acceptance-1xMoPS/report.json) recorded N07 and N11 FAIL before launch. XCTest logs and both result bundles identify duplicate directory/link output for the unnamed PlugIns/.xctest. The shadow generator now sets the test product name explicitly. Actual rerun remains required.
- The same session recorded N12 PASS on isolated app `app.drawbuddy.acceptance.r9e19ca8b2ba4`, binary SHA-256 `4d3ed291584a0a9324ca039eb17dfba19dd99ad3c4ed56057910946388bc6575`. The test used Flutter-generated input on the simulator. It verified an unchanged drawing document after pointer cancellation, then a second completed stroke. The original binary was ephemeral, so the hash is the runner-recorded identity. The original run had no OS rotation, native injection or physical input. The revised test adds explicit viewport zoom and reset assertions.

iOS N15 and N16 now have Home/background and foreground activation smoke coverage with ink-count preservation and resumed drawing. The durable revision and writer assertions remain open and cannot earn a PASS from that smoke. Android N07 adds an unfinished first contact before the second contact and checks OS-injected cancellation after pinch. Android build and execution remain pending. N18 and system handoff N19–N26 remain open. Automation progress remains 1/10. MVP acceptance remains 2/20.


## Latest owner simulator evidence

The four sessions used the isolated acceptance application on iPhone 18 Pro, iOS 27.2. The earlier duplicate XCTest product build error is resolved in these runs. Each available XCTest result bundle records one executed test and zero test failures. Scenario blockers still apply.

| Scenarios | Latest verdict | Current implementation and remaining gate |
| --- | --- | --- |
| N01–N06 | NOT_RUN | Flutter integration driver. Execute on the installed app. |
| N07 | BLOCKED_UNSUPPORTED | [Native pinch](../../../app/results/native-acceptance-P7vyKj/report.json) executed. New same-process document fingerprint, delivered-contact count, cancellation counter, scale and translation observations. Full pan, focal point, clamp-limit and transformed stroke acceptance remain open. |
| N08 | FAIL | [Portrait log](../../../app/results/native-acceptance-4jjrgx/ios-N08.log) shows 402 × 874 logical pixels at DPR 3 and reported MediaQuery zero insets. Canvas bounds are x 12–390, y 294–751.3. The text-leaf finder failed before tool activation. No PNG was recovered from the test container. The revised test measures actual controls, scrolls them into view and checks Eraser and Brush selected states at the same viewport. Screenshot bytes now travel with the isolated test log, independent of app uninstall. |
| N09, N11 | BLOCKED_UNSUPPORTED | [Layout smoke](../../../app/results/native-acceptance-g3yS3i/report.json) and [drawing smoke](../../../app/results/native-acceptance-P7vyKj/report.json) executed. The revised driver verifies both orientations, app and canvas frames, persistent checksum and revision across native drawing, and captures three app screenshots. Safe area and complete toolbar reachability and logical stroke geometry are still open in the native rotation driver. |
| N10 | NOT_RUN | Typed toolbar hit tests and tool activation available in Flutter integration. |
| N12 | PASS | [Integration log](../../../app/results/native-acceptance-P7vyKj/ios-N12.log) records cancellation, zoom/reset assertions and two committed strokes in the Flutter-generated input harness. Isolated identity `app.drawbuddy.acceptance.rbab8fc38bc91`; recorded binary SHA-256 `b2624f0cbfd0cf44ed09c7044e065a86d8f50ac8f92cd4ba075530ee9c8a2128`. |
| N13–N14 | NOT_RUN | Flutter integration commit and exact reopen assertions available. |
| N15 | BLOCKED_UNSUPPORTED | [Background/foreground smoke](../../../app/results/native-acceptance-wghWqU/report.json) executed. Revised driver compares project ID, saved revision, committed checksum and observed lifecycle callbacks. Independent durable head and forced lease assertions remain open. |
| N16 | NOT_RUN | Separate test additionally checks a newly saved revision after a native stroke. Forced writer fencing remains open. |
| N17 | NOT_RUN | Owned process termination and relaunch driver available. |
| N18 | NOT_RUN | iOS driver now reopens the exact isolated project through My Projects after process termination, checking revision, checksum and ink count. Damaged-head predecessor automation remains open. |
| N19–N26 | NOT_RUN | Isolated native system receivers and picker/share verification remain open. |

The latest automated rollup is **1 PASS, 1 FAIL, 4 BLOCKED, 20 NOT_RUN**. The separate manual baseline remains **6 PASS, 2 FAIL, 18 NOT_RUN**. The owner ran nine passing Flutter tests on the earlier source. The revised tests await runtime execution. Incomplete automation is now tagged `IMPLEMENTATION_INCOMPLETE` in JSON and Markdown while retaining the approved verdict vocabulary.

## Expanded owner iPhone batch

The [batch logs](../../../app/results/native-batch.c0VD8f/) record 9 Flutter passes and 18 executed scenario commands. Aggregate exit was 1. Automated coverage is now **12 PASS, 2 FAIL, 4 BLOCKED, 8 NOT_RUN**. The manual baseline remains separate. The runtime was iPhone 18 Pro, iOS 27.2. Build identifiers below are independently recorded by each run.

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
