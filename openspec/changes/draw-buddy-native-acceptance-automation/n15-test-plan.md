# N15 background recovery verification plan

Tracking issue [NA-N15, #1](https://github.com/vinupalackal/drawbuddy/issues/1). The canonical mappings are native automation task E.1 and scenario N15, plus cross-platform MVP tasks 3.2 and 6.2 and scenarios DB-AS-032 and DB-AS-040. Apply the existing isolated execution and reproducible evidence requirements from the [native functional acceptance delta](specs/native-functional-acceptance/spec.md).

The [implementation evidence](implementation-evidence.md) records two distinct failures. The later owner run timed out on the Home Studio control before the lifecycle interaction. Older runs reached the foreground but failed to rediscover the canvas. The cause of the missing control or post-resume route is unconfirmed. Start by collecting launch state, attempted locator, visible controls, route evidence and assertion stage. Keep N16 foreground editing evidence separate.

| Planned test ID | Evidence layer and fixture | Expected result and failure condition |
| --- | --- | --- |
| N15-STARTUP | XCTest on a clean isolated build with a synthetic project | Reach a hittable Home Studio control, open it by the correct route, and verify the expected editor and project. Reproduce the observed startup timeout first if feasible. A missing Home control, wrong route or ambiguous locator fails setup. |
| N15-LIFECYCLE | iOS XCTest with real system background and activation and a committed synthetic drawing | Confirm both OS and app lifecycle observations. Resume the same editor and verify project ID, durable revision, original checksum and unchanged ink before any new edit. A missing editor, missing observation or changed identity or checksum fails. |
| N15-LEASE | Native repository contract plus an isolated native lifecycle fixture with a controlled, expired lease | Reacquire the lease against the unchanged head. An independent stale writer must be rejected and must leave the committed bytes unchanged. A conflicting head or refused reacquisition must surface explicitly. |
| N15-REGRESSION | Focused runner tests, native repository checks, and neighboring native scenarios | Verify stage and identity diagnostics on negative paths. Recheck N16 continued editing, N17 termination and N18 predecessor recovery only against their own gates, and retain relevant native regression verdicts. |

The same Apply work package must add or update tests alongside the confirmed correction. Existing startup and lifecycle tests live in `app/tool/native_drivers/ios/NativeAcceptanceUITests.swift`. Runner tests live in `app/tool/native_acceptance_test.mjs`. Repository checks live in `app/tool/native_project_store_check.dart`. Use dedicated test application identities and test storage only. Report observed source and build hashes, scenario ID, test case, expectation, actual result, stage and artifact location. Android and physical input evidence remain separate when required by canonical scope.

From the workspace root, after the correction and tests are ready, execute focused verification on an authorized booted simulator in normal macOS Terminal with the pinned Flutter toolchain on PATH.

```bash
node --test app/tool/native_acceptance_test.mjs
(cd app && dart --packages=.dart_tool/package_config.json tool/native_project_store_check.dart)
node app/tool/native_acceptance.mjs --platform ios --scenario N15
```

The runner may require `--device ID` when more than one target is eligible. This plan records no fresh N15 runtime result. Keep E.1 and issue #1 open pending the applicable runtime and lease evidence.

## Corrective Apply evidence

The latest historical N15 setup failure still precedes navigation and OS lifecycle operations. The available log and XCTest failure summary identify the Home locator timeout. They do not identify what the UI or accessibility tree exposed at that moment. The earlier foreground canvas timeout is a separate failure. Neither artifact establishes that storage recovery caused either runtime failure.

| Case | Change and observed result |
| --- | --- |
| N15-STARTUP | Existing isolated identity, foreground, exact Studio control and canvas checks retained. Reproduction on an actual simulator is blocked locally. |
| N15-LIFECYCLE | XCTest now requires two actual N15 background and foreground transitions with fresh counters on each cycle. The first inactive interval spans the native lease duration. Host validation rejects missing, duplicate or reordered checkpoints, foreign projects, and differences in saved revision, checksum or ink. Swift type-check and the checkpoint regression passed. The runtime verdict is still pending. |
| N15-LEASE | The isolated file-backed reproducer forced an expired lease and injected a read failure. It reproduced a clean editor remaining in failed state after successfully reacquiring the same head. Autosave now clears the stale failure only after verifying the unchanged head and finding no pending save. Clean retry, same-head preservation, repeated expiration and competing-writer rejection passed locally. Runtime owner-attributed lease and independent native fencing evidence remain open. |
| N15-REGRESSION | N16 keeps a separate edited checkpoint and requires exactly one higher saved revision. The fixture tests cover N13 commit, N14 reopen, N16 conflicting revisions and N18 damaged-head preservation at the storage layer. N17, N18 and the other related journeys retain their own runtime verdicts. No native PASS was inferred from storage checks. |

## Runtime evidence review

No revised-build owner simulator or widget artifact was present in the workspace at this review. The latest available owner N15 run, [Q5n1GJ](../../../app/results/native-acceptance-Q5n1GJ/report.json), recorded one XCTest failure before editor navigation. The test targeted the isolated acceptance application and waited for the Home Studio control. It recorded no drawing or lifecycle interaction. The earlier [dDfQOF run](../../../app/results/native-acceptance-dDfQOF/report.json) opened the editor, saved one stroke at revision 1, and observed OS foreground activation. It then failed to find the canvas, so revision, checksum and lease preservation were never observed after recovery. An older [smoke run](../../../app/results/native-acceptance-wghWqU/report.json) passed its single XCTest but remained blocked for full N15 acceptance. These are separate observations, with no evidence of a shared cause.

| Evidence | Result |
| --- | --- |
| Owner Flutter log (local artifact: `app/results/native-batch.c0VD8f/flutter-tests.log`) | Historical 9 PASS on the earlier source. No new owner widget results were available. |
| Native application and runner offline suite | 34 PASS. Isolated storage regression 21 PASS, including the clean-editor retry and lease contract checks. Dart analysis passed. |
| Focused local N15 preflight (local artifact: `app/results/native-acceptance-h83brq/report.json`) | BLOCKED_ENVIRONMENT. CoreSimulator could not be accessed. Studio initialization, two native transitions, resumed project/revision/checksum, counters, native lease ownership, independent writer fencing and cleared save-failure state on the revised build remain unobserved. |
| Related simulator scenarios | No new N13, N14, N16, N17 or N18 run. Historical N13, N14 and N17 remain PASS. Historical N16 and N18 retain their blocked verdicts. |
| Issue synchronization (local artifact: `tools/github/results/apply-uCfmfS/report.json`) | Blocked before GitHub operations by DNS. The public-safe [pending intent](../../../tools/github/pending/NA-N15.json) records verified offline checks and open runtime gates. |

The latest owner N15 verdict remains **FAIL** and the current local attempt is **BLOCKED_ENVIRONMENT**. E.1 and issue #1 must remain open. This evidence review did not change application behavior or runner acceptance assertions.

## Revised owner simulator runs

Both XCTest bundles contain one failed test. Both runs used the iPhone 18 Pro simulator on iOS 27.2 and source SHA-256 `38922637cb9b273f653425a2f9eac3c4c36f77ae99ee0e2374d210c3c450f5cb`. The separate build identities and fixture identities are in the linked reports.

| Owner run | Verified sequence | First failed assertion |
| --- | --- | --- |
| BIrLSk (local artifact: `app/results/native-acceptance-BIrLSk/report.json`) | Isolated launch, hittable Home Studio control, editor, and revision 1 baseline checksum `7909bba0`. OS background and foreground completed for cycle 1. | XCTest could not rediscover the Studio canvas after cycle 1 activation. No resumed checkpoint was recorded. |
| pzUQx1 (local artifact: `app/results/native-acceptance-pzUQx1/report.json`) | Isolated launch, editor, and revision 1 baseline checksum `d049460e`. Cycle 1 produced a new pause and resume count of 1 with unchanged project identity, revision, checksum and drawing hash and Saved state. Cycle 2 reached OS foreground. | XCTest could not rediscover the Studio canvas after cycle 2 activation. No second resumed checkpoint was recorded. |

Both failure screenshots show the Studio, the drawn stroke, and Saved status. Both attached XCTest hierarchies contain the native main window and generic containers but no Flutter controls. This establishes a foreground accessibility observation failure in these runs. The underlying iOS mechanism and direct native owner/fencing evidence are still unverified. The visible drawing alone does not satisfy a missing checkpoint.

The corrective build retains a Flutter semantics request for the isolated debug iOS N15/N16 driver only. It preserves the native selector and all lifecycle, identity and checksum assertions. The added widget regression covers two platform semantics toggles and disposal. The runner now classifies the observed explicit XCTest failure as an assertion. The local widget attempt was blocked at loopback socket creation before executing any assertions. The owner reported two prior Flutter runs with nine passes each and supplied no separate source hashes or logs for those runs.

The owner apply (local artifact: `tools/github/results/apply-EjvzHU/report.json`) and verification (local artifact: `tools/github/results/verify-0vgiAJ/report.json`) establish issue #1 open, Project status Blocked, Acceptance FAIL before these findings. The new [In Progress intent](../../../tools/github/pending/NA-N15.json) recognizes that the owner simulator is available. The local sync attempt (local artifact: `tools/github/results/apply-67IfbQ/report.json`) stopped at DNS before any remote operation. E.1 remains open and automation stays at 2/10.

## Retained-semantics build review

8SBT4V (local artifact: `app/results/native-acceptance-8SBT4V/report.json`) recorded one XCTest failure and no runtime pass. The run used isolated identity `app.drawbuddy.acceptance.r40714d663642` and source SHA-256 `59874af1b79d28f8feb0db0fff093fd79d11ae53d63b2ad01dbed5a8257ce8b4`. The report records separate Runner and Flutter payload hashes. The Xcode build log contains the enabled semantics-retention define. This verifies build configuration, but the run had no app-owned retention or tree trace. The exported failure screenshot shows Studio, a stroke and Saved. The corresponding hierarchy contains a native window and generic views without Flutter controls. XCTest reached foreground and first failed line 136 while waiting for `studio.canvas`; the report correctly classifies the assertion. No resumed checkpoint or host lease probe executed.

| Checkpoint | BIrLSk | pzUQx1 | 8SBT4V |
| --- | --- | --- | --- |
| Isolated startup, Studio, saved baseline | Observed, revision 1 | Observed, revision 1 | Observed, revision 1, checksum `440e4894` |
| Cycle 1 OS background and foreground | Observed | Observed | Observed |
| Cycle 1 resumed native canvas | FAIL | Observed | FAIL |
| Cycle 1 project/revision/checksum/hash/Saved and fresh counters | NOT_RUN | Observed with counters 1/1 | NOT_RUN |
| Cycle 2 OS background and foreground | NOT_RUN | Observed | NOT_RUN |
| Cycle 2 resumed native canvas | NOT_RUN | FAIL | NOT_RUN |
| Cycle 2 project integrity, owner-attributed lease reacquisition, stale-writer rejection | NOT_RUN | NOT_RUN | NOT_RUN |

Semantics retention did not resolve the observed native failure. Earlier and later failures cannot establish an underlying Flutter, iOS bridge or XCTest cause because no failing run independently observed the Flutter tree and the native window at resume. Rendering persisted visually, which is separate from verified logical and lease state.

The next isolated debug run retains all assertions and records semantics-handle activation, platform and framework flags, presence of the Studio identifier in the Dart tree, lifecycle arrival, and the tree after the first naturally scheduled resume frame. The AppDelegate adds native scene/view visibility state and writes bounded JSON lines. The runner collects that evidence independently of XCTest accessibility, including after an assertion failure. It never converts a diagnostic observation to PASS. The widget regression observes the same probe sequence. The parser tests distinguish a present Flutter canvas, missing Flutter canvas, unobserved post-resume frame, and invalid application identity. The probe does not request a Flutter frame or manipulate the accessibility tree.

The owner reported 10/10 Flutter tests on the retained-semantics source before this probe. There is no separate widget build hash or log for those ten passes. The prior owner GitHub verification (local artifact: `tools/github/results/verify-rdeHCa/report.json`) confirms #1 open, Project In Progress and acceptance FAIL.

## Resume-probe build review

The owner reported six widget passes and one failure. The failed test expected
`resumed:after-frame` after pumping an idle test scheduler. Flutter's automated
test binding only draws a frame when one is scheduled. The lifecycle sequence
did not queue a frame and the observational post-frame callback does not
request one. The regression now asserts the before-frame checkpoint survives
an idle pump, explicitly advances a harness-scheduled frame, asserts the
after-frame checkpoint, and verifies observer cleanup after disposal. This
covers callback ordering without providing evidence of natural simulator frame
delivery. The local test process was blocked binding to 127.0.0.1 before
assertions could execute.

u0Gxq4 (local artifact: `app/results/native-acceptance-u0Gxq4/report.json`) reached
isolated startup, Studio, and a durable revision 1 baseline (checksum
`d3dcf638`, lifecycle counters 0/0). Both OS transitions in cycle 1 executed.
Its first failure was line 136 of NativeAcceptanceUITests.swift, waiting for
`studio.canvas` after foreground activation. The XCTest screenshot shows the
drawing and Saved, while its attached hierarchy shows a main window and generic
native containers without Flutter controls. No resumed application integrity
checkpoint, second cycle, lease reacquisition or fencing check executed.
The checkpoint sequence matches 8SBT4V above. BIrLSk also failed at the first
resumed canvas; pzUQx1 passed that checkpoint with counters 1/1 and failed at the
second. These are distinct from the earlier setup assertion and clean storage
retry defect.

The report identifies source
`636d67b703d6d6436f23727f3bdf104e1d15e50c3dc1e0dcba59d76838415cd0`,
isolated app `app.drawbuddy.acceptance.rc86ff114a250`, Runner binary
`071b00e5856b4fab3b3022559e0a8065038e8e28d2eb7ecede995f010bb341db` and Flutter
payload `e31c19fc29884e96d7c37793d2fbcba7a1a309e33c889eacdf4de568033562ad`.
The Xcode log confirms the Dart define and shows empty Swift active compilation
conditions. The recorder was guarded by `#if DEBUG`, so the native recorder was
compiled out. Collection resolved the isolated container but returned ENOENT.
The native classification is **G: diagnostic evidence unavailable**. Neither
resume probe checkpoint, the Dart tree, nor native scene or Flutter-view probe
state was observed. The screenshot and XCTest hierarchy cannot resolve
categories A–F or establish the same cause as the widget failure.

The isolated N15/N16 compiler setting now enables the recorder explicitly.
The collector runs even after XCTest fails and reports the exact failed stage
while preserving the accessibility assertion. The Node regressions cover
scenario-specific configuration and collection after an assertion failure,
including the missing artifact case. Swift type-checking and Dart analysis
passed. Revised native acceptance remains unexecuted.

Local verification recorded 67 Node passes (38 application and runner, 29
GitHub synchronization), 21 native storage passes, and 13 strict OpenSpec
validations. Focused preflight (local artifact: `app/results/native-acceptance-8s5rYs/report.json`)
reported BLOCKED_ENVIRONMENT for N15. N13, N14, N17 and N18 do not use the
changed probe configuration. N16 shares it and has no new runtime verdict.

The owner apply (local artifact: `tools/github/results/apply-FBXwr9/report.json`) and
verify (local artifact: `tools/github/results/verify-bq1jo8/report.json`) recorded #1 open,
In Progress, with acceptance FAIL. The new targeted apply (local artifact: `tools/github/results/apply-iRDkAs/report.json`)
stopped at DNS before mutating GitHub. The updated
[pending intent](../../../tools/github/pending/NA-N15.json) is ready for targeted
synchronization. E.1 remains open and the change remains at 2/10.

## BdDva6 boundary and corrective test plan

The successful recorder narrows the failing boundary to Dart semantics output
through UIKit publication and XCTest observation. Before and after the first
resume frame, Dart contains the Studio identifier. Scene and view flags show an
active key window and a visible FlutterView but do not measure its accessibility
container. The pinned iOS bridge installs its root container in
`view.accessibilityElements` and clears it when its root is absent. A bounded
read of that UIKit container at the existing checkpoints can separate a missing
native root or identifier from a populated container followed by a missing
XCTest snapshot. A sample at frame time cannot rule out later changes.

For N15-02 and N15-03, extend the isolated recorder and parser together.
Expected evidence is native root presence and Studio identifier observation
alongside Dart stages. Historical records remain valid. A truncated traversal
must remain indeterminate. The read must not post accessibility notifications,
schedule frames or change acceptance. Traversal cost is bounded and only the
isolated acceptance build samples it. N16 shares the recorder. The storage,
restart and project fixtures for N13/N14/N17/N18 are unchanged.

BdDva6 (local artifact: `app/results/native-acceptance-BdDva6/report.json`) ran as
`app.drawbuddy.acceptance.r6330bbf575ba`. Its report binds source SHA-256
`a1a2a31598ace89ca22700cbd96e48942779f402b856a61965760f5b1c6200cc`,
Runner SHA-256 `2c4989ca205aa06366402c01518b757a0af04dc3ab4b0025be0173d6a5c5d2ef`,
and Flutter payload SHA-256
`39c8005a6d1ed92fbfe52f38311832384878850772adfe2e927bdd8b01a9f473`.
The build log and collected NDJSON confirm both the Swift recorder and Dart flag.
The launch checkpoints saw Home. At cycle 1 resume, both checkpoints showed
canvas present, Home absent and both semantics flags enabled. The after-frame
sample followed the before-frame sample by about 20 ms. The native scene was
foreground active with a key window and a loaded FlutterView. The view and its
accessibility elements were not flagged hidden. XCTest's independent hierarchy
contains a window and generic containers without Flutter controls. The captured
screenshot shows the saved stroke. The exact first assertion was line 136,
missing foreground Studio canvas for the baseline project, revision 1,
checksum `1ae37685`. Second cycle and lease proof did not execute.

Local verification recorded 68 Node passes, 21 native storage checks, clean Dart
analysis, 13 strict validations, and probe-enabled Swift type-checking. The new
container classification test first failed without parser support. The owner
reported 7/7 focused and 10/10 complete Flutter passes on the probe-recorder
build, with overlapping coverage and no separate widget source hash. The local
widget attempt failed to bind loopback before assertion execution. Local
preflight (local artifact: `app/results/native-acceptance-PwZ9yr/report.json`) blocked
native execution. No revised simulator verdict exists.

## UIKit probe owner regression and remaining E.1 gates

The owner reported 10/10 Flutter tests passing. Both simulator result bundles
record one executed XCTest and zero failures. Each runner report records
BLOCKED_UNSUPPORTED / IMPLEMENTATION_INCOMPLETE. Exit 1 is the aggregate
acceptance result. Neither run has a failed XCTest assertion. The first unmet
gate in each is attribution of the durable lease to the native writer and
rejection of an independent writer. The persisted owner and expiry fields were
observed but do not prove identity or fencing.

| Run | Isolated startup, Studio and baseline | OS cycles and Flutter resume frame/tree | UIKit export and XCTest | Durable integrity and editing | Writer evidence |
| --- | --- | --- | --- | --- | --- |
| N15 BIrLSk (local artifact: `app/results/native-acceptance-BIrLSk/report.json`) | Observed, rev 1 | Cycle 1; frame/tree unmeasured | UIKit unmeasured; canvas lookup FAIL cycle 1 | Resumed integrity NOT_RUN | NOT_RUN |
| N15 pzUQx1 (local artifact: `app/results/native-acceptance-pzUQx1/report.json`) | Observed, rev 1 | Two OS transitions; frame/tree unmeasured | UIKit unmeasured; canvas seen cycle 1, FAIL cycle 2 | Same rev/checksum/hash/Saved, counters 1/1; cycle 2 integrity NOT_RUN | NOT_RUN |
| N15 8SBT4V (local artifact: `app/results/native-acceptance-8SBT4V/report.json`) | Observed, rev 1 | Cycle 1; frame/tree unmeasured | UIKit unmeasured; canvas lookup FAIL cycle 1 | Resumed integrity NOT_RUN | NOT_RUN |
| N15 u0Gxq4 (local artifact: `app/results/native-acceptance-u0Gxq4/report.json`) | Observed, rev 1 | Cycle 1; Swift recorder absent | UIKit unmeasured; canvas lookup FAIL cycle 1 | Resumed integrity NOT_RUN | NOT_RUN |
| N15 BdDva6 (local artifact: `app/results/native-acceptance-BdDva6/report.json`) | Observed, rev 1 | Cycle 1 frame and Dart canvas observed | UIKit unmeasured; canvas lookup FAIL cycle 1 | Resumed integrity NOT_RUN | NOT_RUN |
| N15 sg37jy (local artifact: `app/results/native-acceptance-sg37jy/report.json`) | Observed, rev 1 | Two cycles, before/after frames and Dart canvas observed | UIKit canvas present in both cycles; both XCTest lookups PASS | Identity, rev 1, checksum 680fd5cb, hash 181958177, original ink and Saved preserved; counters 1/1 then 2/2 | Background interval spans TTL; owner/expiry fields present. Attribution, expired-lease replacement and independent fencing incomplete |
| [N16 iRvrbI](../../../app/results/native-acceptance-iRvrbI/report.json) | Reached baseline | OS foreground reached; frame/tree unmeasured | UIKit unmeasured; line 83 foreground canvas FAIL | NOT_RUN | NOT_RUN |
| [N16 Ha7s7m](../../../app/results/native-acceptance-Ha7s7m/report.json) | Observed, rev 1 | One cycle | Runtime lookup and editing completed | Rev 1 retained and rev 2 saved; host checksum proof incomplete in that run | Incomplete |
| N16 SGfcgh (local artifact: `app/results/native-acceptance-SGfcgh/report.json`) | Observed, rev 1 | One cycle, before/after frames and Dart canvas observed | UIKit canvas present and XCTest lookup PASS | Rev 1/checksum 68109999 retained; rev 2/checksum 1c88bda4 durably saved with original stroke and one new stroke; counters 1/1 | Owner/expiry fields present. Attribution and independent fencing incomplete |

Both latest runs are case E. Their distinct isolated identities and Runner and
Flutter payload hashes are in the linked reports, which share source SHA-256
`d405157d7bc0d3cb9b8aa8b1c280733fa17d3bf95780a6662c9138ef1db4f7a9`.
UIKit reported a present root with canvas at the resumed Studio samples. The
initial Home sample had a root and no canvas, as expected. Neither sampled
Studio traversal reported a limit. The resume samples show foreground active,
key window, visible FlutterView and accessibility not flagged hidden. No
failure screenshot or hierarchy attachment was emitted in these passing
XCTest cases. XCTest's successful element lookup and state reads are the
independent observation. The historical intermittent accessibility failure
does not have a verified underlying cause. These latest runs do not isolate a
bridge or XCTest defect, so the conditional minimal reproduction is not
triggered by them.

No application or test-driver correction was justified by the new evidence.
Before the next acceptance run, the E.1 harness needs owner-attributed lease
observations from the same isolated project at baseline and after resume, plus a
real independent writer attempt against its durable head and a readback proving
it was unchanged. N15 needs evidence the expired lease was reacquired. N16 must
independently preserve its existing durable edit and original-stroke assertions.
An identical rerun cannot fill those gaps.

Verification of this evidence update ran 68 Node regressions, 21 native storage
checks and 13 strict OpenSpec validations. The mocked sync regressions preserve
FAIL rendering and verify the transition to a checked lifecycle gate with
scenario acceptance BLOCKED and the lease checklist open. Both targeted
manifests validated. Targeted apply and verify for issues #1 and #3 were blocked
by GitHub DNS. The pending intents retain In Progress and acceptance BLOCKED.
E.1 is open, and native automation stays at 2/10.

## E.1 writer acceptance implementation map

DB-AS-032/040 and N15/N16 use the existing synthetic Studio fixture and genuine
XCTest lifecycle sequence. LEASE-ATTR correlates real repository request tokens
with the persisted owner at baseline, resume and edited checkpoints, exporting
only per-run aliases. LEASE-EXP uses the real clock and background duration;
the expired token's valid write must be fenced before N15 reacquires it.
LEASE-COMPETE submits a different writer's valid next revision through a second
NativeProjectStore in the same app sandbox and lock domain. LEASE-INTEGRITY
compares exact snapshot bytes and reports identity, head and predecessor checksums
and stroke identities. The host validates these records against XCTest and the
independently read final head. No production store behavior or lease timing changes.
A deterministic Dart repository fixture covers valid/expired ownership and both
rejections; Node negative controls check missing, mismatched and mutated evidence.
The simulator cases verify real elapsed expiration, lifecycle and final verdict.

Implementation uses a debug iOS lifecycle build gate and validates the isolated
bundle identifier. Only projects created by that acceptance instance are
probed. The second writer uses a separately instantiated production store
with the same directory, real save operation and advisory lock. Its valid
next revision changes the synthetic project name. The harness checks exact
snapshot bytes before and after rejection and never rewrites a failed result.
The token is the repository fencing identity; there is no separate generation
counter. Reports contain per-run aliases and the acquisition time bracket and
persisted expiry. N15 checks that the actual expired token is rejected before
the ordinary app acquisition. N16 separately verifies successful save of the
next durable revision with the original drawing retained.

The real file-backed fixture ran 12 checks using an injected deterministic
clock. The two captured Dart artifacts independently passed the Node validator.
This does not establish elapsed expiry or iOS execution. The full Node suite
passed 70 tests, existing native storage passed 21, strict OpenSpec validation
passed 13, and native Swift sources parsed successfully. Flutter widget and
unit loading was blocked by local loopback permissions. Native acceptance was
blocked at local CoreSimulator preflight; the next owner runs are the first
opportunity to verify the new evidence against genuine lifecycle transitions.

Both issue intents remain In Progress with acceptance BLOCKED. Targeted apply
and verify for both stopped at api.github.com DNS. No task checkboxes or
historical verdicts changed.

## N15 failure-path evidence traceability

N15 qhozVF failed the native canvas observation after the first activation.
The Dart and UIKit after-frame samples contain the Studio identifier. The
runner returned before copying the app's lease artifact. For E.1 and
DB-AS-032/040, retain a read-only partial lease trace on an N15 XCTest failure,
identity-bound to the single logged baseline, and preserve the original
assertion and FAIL verdict. Test the collection path with isolated synthetic
records and reject missing, oversized or foreign evidence. N16 success-path
validation and the application remain unchanged.

## Independent reproduction for N15 oHXnLH

DB-AS-032/040 and E.1 retain their full Draw Buddy acceptance checks. To
investigate the missing XCTest observation independently, AX-01 requires the
Flutter button, Flutter canvas and UIKit control at launch. AX-02 repeats real
Home/background and foreground activation with first-cycle dwell matching N15,
then quick cycles. AX-03 compares natural Dart frame records, the in-process
UIKit container, and out-of-process XCTest snapshots. AX-04 preserves the first
failure and every reached checkpoint. AX-05 verifies fixture scope and safe
configuration offline, including rejection of physical/invalid device IDs,
invalid cycle bounds and missing runtime prerequisites. The control window is
non-key and the app does not request resume frames or accessibility refreshes.
The comparison has no persistence. A clean result bounds only this fixture
and this run. A reproduction narrows dependencies without proving an engine
defect or satisfying product acceptance.

### AX-02/03 correction after cOIKhK

The first controlled background exposure ended early. Keep the same duration
and the requirement to remain backgrounded. Replace the fixture's nested
test-run-loop pumping with the monotonic blocked wait used by N15. Whether
the nested loop contributed to premature activation remains a hypothesis.
Record the actual OS state and monotonic timestamps before and after dwell,
before explicit activation, and at the foreground assertion. Retain the
hierarchy and screenshot for interrupted dwell. Add a regression against
counting a launch-time frame as a post-background frame, and exercise the
interruption classifier. No production or shared acceptance assertion changes.

### Differential fixture plan after RDHoSB

AX-06 route changes only Home-to-editor navigation and requires a real XCTest
tap plus the existing three identifiers at baseline and after every cycle.
AX-07 paint changes only the surface implementation to a custom painter with
the same semantic ID and requires Dart, UIKit and XCTest publication.
AX-08 recovery adds a separate AppLifecycleListener and synthetic file
checkpoint read on resume; the report must associate successful recovery
with each explicit activation. This tests async lifecycle work without real
repository ownership or writes on resume. AX-09 verifies independent IDs,
variant selection, incomplete evidence and failure aggregation. All tests map
to investigation of N15/E.1 and DB-AS-032/040 and cannot satisfy those product
gates. Defer repository and expired lease variants until earlier comparisons
justify adding them. Keep the already executed reference report.

### AX-06 route baseline after transition

In bftGv9 route passed XCTest and both resume publication checks. Its first
framework sample was recorded during route entry and lacked both identifiers.
The report used that startup snapshot as the only baseline candidate. The
fixture will retain it and take a second sample after the route transition
completes, without requesting a frame. The validator requires identity-bound
Flutter and UIKit publication from that sample before the first background
checkpoint, plus the same independent baseline XCTest observations. A missing
or late sample, missing native identifier or XCTest failure must stay
unsuccessful. Test the historical input and positive/negative controls before
requesting only the corrected route arm. No storage, painter, recovery or
production assertion changes.

### Bounded baseline correction after hTikzO

AX-06/09 retain the actual XCTest baseline. UIKit and Dart can publish later
than route animation completion. Use the observed inactive departure sample
as alternate evidence only if it follows the XCTest baseline and precedes
the first background checkpoint. It must have the same identity, contain both
identifiers, and match the inactive scene. Keep the route-transition sample
and all resume assertions. Replay the preserved trace plus controls that
remove departure evidence, move it outside the interval or remove UIKit
publication. This addresses report validation, not N15 acceptance.

### N15 lookup-time correlation

DB-AS-032/040 and E.1 retain the original XCTest lookup and durable checks.
N15-AX-CORR adds one-way, bundle-scoped Darwin notifications at lookup
start/end and failure hierarchy start/end in the isolated N15 build. On
receipt UIKit snapshots the active scene/window/view/root and asks Dart for
a read-only tree/lifecycle sample; existing natural frames and a repository
completion marker provide ordering. Both processes record monotonic uptime
and cycle/phase keys. The receiver does not acknowledge or delay XCTest.
Missing/late samples are explicitly inconclusive. Reading the container,
dispatching a channel message and writing local diagnostics can perturb
timing, so a bracket is not a single atomic XCTest/UI snapshot.
Test isolation and correlation with positive/missing/foreign/late evidence,
and preserve XCTest FAIL even when UIKit witnesses a canvas. No extra
reliability criterion is introduced. Once corrected, propose three targeted
runs on the same build as a supplementary, owner-reviewed repeatability
check, preserving every outcome.

### N15 cycle 2 publication loss

lIN6lT narrowed N15-AX-CORR to in-process UIKit publication. The reporter
required two active lookup endpoints, so it labeled this failed cycle
inconclusive despite timely, repeated terminal UIKit absence with Dart
present. Add a terminal classification requiring an active, visible root,
a bounded timestamp match to the actual failed lookup, and matching Dart
evidence. Keep the initial inactive sample out of active comparisons.
Replay the real trace and negative missing/stale/foreign controls.
For the next execution, capture public root type, child count and first
child presence on the existing natural resume checkpoints, recovery
completion and lookup samples. This checks whether the visible container
becomes childless, retains a nonempty subtree missing the identifier, or
changes identity. The Flutter iOS engine issue 194541 is a candidate, not a
confirmed root cause. No product behavior or pinned toolchain changes.

### N15 brush-control corrective Apply

Owner capture supplied failing actual Studio deltas (two dangling edges after
two serialized nodes were pruned) and a pushed Material Slider positive
control (one dangling edge). The portal-free comparison had no unknown edges.
All three owner tests failed their handle invariant. For DB-AS-045 and
E.1/DB-AS-040, dispose the extra test-owned handle before framework verification
and restore recorder state in a finally block. Require zero unknown references
in the actual corrected Studio and in separate brush-width/opacity conditions,
and retain the upstream positive control. Match the source's sliders and
capture per-control evidence without assuming stable IDs. Preserve native
Material appearance, drag and key behavior by containing its real indicator
overlay inside the excluded semantics subtree on iOS, and publish an explicit
adjustable node. Test semantics range, current value, .1 normalized iOS step,
focus and disabled behavior. Prove the graph and accessibility behavior on
the owner host before native N15 and N16. Do not infer native causality from
the widget result. Layer sheet is a separate path without reproduced N15
evidence; no production change to that slider.

### Final Flutter verification and supplementary repeatability

The owner reported all corrected graph checks and recorder teardown passed.
The only Flutter file-load failure constructed the semantics finder before
binding initialization. Initialize the test binding at main entry and retain
all action, focus, drag, range and disabled-control assertions. This test-only
change leaves the native build's application and XCTest inputs unchanged.

The separate N15 repeatability mode builds the isolated product and XCTest
once, then executes three test-without-building runs against that artifact.
Before each, remove only the isolated test app, reinstall the same product,
verify empty project storage, and record a different app-data container.
Hash the Runner, Flutter payload, XCTest runner and XCTest bundle at build
and around each execution. Verify the installed application against those
hashes and require distinct synthetic project IDs from the real checkpoints.
The existing canonical scenario is used for every execution. Mock tests
cover hash changes, project/container reuse and failed verdicts. This
supplements canonical acceptance and does not change E.1 closure.

### Finder lifecycle verification

The owner load error `Bad state: Semantics are not enabled` occurred at
registration. Binding initialization alone does not acquire a semantics
handle. Both brush tests now construct the semantics finder inside their
testWidgets callbacks after pumping the widget and assert semantics are
enabled at that point. They use the pinned testWidgets default handle. No
test-owned duplicate handle or delayed teardown is needed. The separate
graph recorder disables the default handle, obtains exactly one inside its
scoped helper, and restores the previous recorder and disposes in finally,
including the existing injected-failure test. All slider behavioral assertions
remain. These checks protect DB-AS-045 and E.1's companion Flutter evidence.

Focused slider, semantics exploration and full Flutter runs all stopped
before assertions at local loopback bind (127.0.0.1, errno 1). Nine file-backed
graph controls, 85 Node tests, Dart analysis and 13 strict OpenSpec validations
passed. The finder fix only touches a host widget test and does not change
the app or XCTest build inputs. Existing N15/N16/N04 PASS artifacts remain
applicable. Same-binary supplementary repeatability remains pending.
