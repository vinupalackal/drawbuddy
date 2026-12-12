# Benchmark resume evidence

The accepted foundation preceded benchmark planning, then the device and performance approvals, then the partial apply that approved the eight weights and built both prototypes. The [approval record](../approval.md) remains authoritative. OpenSpec reported spec-driven apply ready, 0/17 tasks and no lifecycle hooks at resume start. Read-aloud and platform testing guidance does not establish physical or accessibility evidence.

## Preflight

| Check | Observed |
| --- | --- |
| Local host | Apple M5 MacBook Pro, Safari installed. Standard Google Chrome app absent from Applications. The cached automation executable is separate from approved Chrome coverage. |
| Loopback bind | Running the loopback server failed at socket.bind with PermissionError: [Errno 1] Operation not permitted. |
| HTTP | curl returned error 7 connecting to 127.0.0.1:8765. |
| Browser | Playwright Chromium launch failed at Mach port rendezvous bootstrap_check_in with Permission denied (1100). No Safari runtime was exercised. |
| Dependency network | Registry DNS returned curl error 6. Existing lockfiles and isolated cached toolchains remain available. No dependencies were changed. |
| Storage | Temporary volume reported about 107 GiB available. The benchmark workspace and results directory are writable. |

## Comparison pins

| Component | Proposed | Actual local build | Resolution |
| --- | --- | --- | --- |
| React and React DOM | 19.2.7 | 19.3.1 | Existing cached lockfile. Resolve proposed pins when available or explicitly confirm an amended comparison profile. |
| TypeScript and Vite | TypeScript 5.9.3; bundler recorded at execution | 5.9.3 and Vite 8.3.4 | Compiler matches; retain locked build tool across repetitions. |
| Flutter and Dart | Flutter 3.50.0 with Dart 3.14 release line | Flutter 3.47.9 with Dart 3.13.7 | Available isolated SDK; resolve the proposed SDK or confirm amended pins before admitting comparative evidence. Keep the paired Dart and engine versions. |
| Flutter renderer | B1 release JavaScript and CanvasKit; optional B2 separate | B1 configured with self-served CanvasKit | Release build verifies configuration. Browser-active renderer is unobserved; inspect runtime assets before comparison. B2 remains unexecuted. |

The repeated local builds verify the cached configurations, not the proposed comparison pins. Before timing, finalize presentation instrumentation, raster tolerance and divergent-pixel policy, network shaping and startup readiness, and the proposed gate aggregation. Approved targets and category weights stay fixed; production selection and release thresholds remain open.

## Independent fixture check

The generator now emits a deterministic protected-reference fixture and baseline, high-DPR and transformed viewport definitions. The fixture test regenerates the pack twice, verifies its hashes, and checks interior pixel expectations using an independent single-dot reference evaluator. Erasing ink at the guide center exposes the protected band, while nearby ink and outside background remain distinct. Both prototypes use the same viewport-relative reference band. This verifies the fixture oracle under task 1.1. Actual candidate screenshots, brush parity and runtime equivalence remain unverified under tasks 2.1–2.3.

Latest coverage is 0/22 cells, zero measured repetitions, DB-AS-029–034 and accessibility NOT_RUN. There are no weighted contributions. See the [task disposition](report.md#canonical-task-disposition) and [Terminal collection procedure](../README.md).

## Release reproducibility

Two consecutive release builds produced identical output file hashes for React. The initial Flutter repeat exposed one differing file, the generated bootstrap, which embedded a changing service-worker version and configured Flutter's worker alongside the benchmark worker. A custom bootstrap now delegates worker registration solely to the existing benchmark path. After that correction, two consecutive Flutter release builds produced identical output hashes, including the bootstrap and CanvasKit assets. Browser registration behavior still needs runtime verification. The local pin deviations remain open for comparison.

Both fixture/test commands passed. The original and resumed blockages are preserved in the [attempt log](automated-attempts.jsonl). Git metadata remains absent; the resume used a file-level snapshot.

## Runtime recovery recheck

The next runtime recovery attempt retained task 1.1 as the sole completed task. No owner smoke output was found at /tmp/drawbuddy-browser-smoke.log, and no listener or HTTP response was available on port 8765. The existing server entry point again failed at socket.bind with PermissionError [Errno 1], and the existing smoke entry point again failed at Chromium Mach port rendezvous with Permission denied (1100). The [append-only smoke log](smoke-attempts.jsonl) now retains the launch failure without replacing candidate results. Successful future launches will record HTTP readiness, console warnings and errors, request failures and Flutter renderer asset responses. Asset responses are diagnostic and cannot independently prove active renderer choice.

Existing release artifacts and lockfiles were reused. No owner approval for pin deviations was found. No runtime comparison, candidate raster parity, performance, reliability or accessibility result supersedes the earlier blocked record. The fixture regression and three shared unit checks passed. This recheck neither alters the approved measurement targets and category weights nor resolves open calibration choices.

Runtime preflight at 2026-12-03T05:24:18.280Z again found no owner Terminal log or reachable listener on port 8765. Loopback bind returned operation not permitted and Chromium launch returned Mach port permission denied (1100). The attempt is preserved in the existing smoke log. No new browser evidence or pin approval was found; no rebuild or dependency change was needed. Task 1.1 remains the sole completed task.


## Owner-approved benchmark toolchain

The latest owner request approved the existing local versions conditional on verification. This record supersedes earlier notes above about missing approval for the version deviations. No package, lockfile or build artifact was changed.

| Check | Verified evidence |
| --- | --- |
| React 19.3.1, TypeScript 5.9.3 and Vite 8.3.4 | Root manifest matches npm lockfile v3. All 24 installed package versions match their lockfile entries and cached registry archives match declared integrity digests. The lockfile also contains platform-conditional entries beyond the installed packages. The TypeScript no-emit check passed. React DOM is locked at 19.3.1. |
| Flutter 3.47.9 and Dart 3.13.7 | Stable SDK metadata matches local checkout revision c197ca5199e9ee5661e865596c9c07294dfab51c and engine revision 89c39edfdfae2949f6806e4a315c0c08522238b7. The Dart binary reports 3.13.7. The local Pub resolution points at that SDK and the five hosted package versions and cache hash receipts agree with the lockfile. |
| Local release compatibility | Existing React and Flutter outputs match the recorded repeated-build SHA-256 manifests, 2 and 33 files respectively. This verifies local build compatibility and available provenance records. It does not verify runtime renderer identity, browser parity, signatures from a fresh upstream download, or a current online security audit. |

The approved versions supersede the older comparison proposals. Task 0.1 remains open for eligible rendering profiles and physical matrix evidence; the version approval and local verification portion is satisfied. Task 0.2 remains open for calibrated measurement and raster tolerances, final run conditions and evidence-retention protocol. Approved targets, repetitions and category weights are unchanged. No loopback or Chromium retry occurred. Task 1.1 remains complete and was not rerun.


## Independent prerequisite review

The owner approved METHODOLOGY-01 through METHODOLOGY-06 under DB-D19, with DB-D05 and DB-D07 applying the rules to both candidates. [Decision record](../../docs/decisions/register.md#benchmark-methodology-approval) and [protocol v1](../../docs/testing/architecture-benchmark-plan.md#controlled-protocol-v1).

| Task and criterion | Required evidence and source | Status | Remaining dependency | Browser / physical hardware / owner action required |
| --- | --- | --- | --- | --- |
| 0.1 Foundation and authority | [Canonical specs](../../openspec/specs), [archived acceptance](../../openspec/changes/archive/2026-12-02-draw-buddy-product-foundation/apply-evidence.md) | PASS | None | No / no / no |
| 0.1 Execution authorization, device matrix, targets and weights | [Approval and scoring](../approval.md), [approved matrix](../../docs/testing/architecture-benchmark-plan.md#approved-reference-device-matrix) | PASS | None for recorded scope | No / no / no |
| 0.1 Toolchain, provenance, lockfiles and reproducible release artifacts | Approved benchmark toolchain evidence above | PASS | Reverify on artifact change | No / no / no |
| 0.1 Required reference roles | [Coverage inventory](device-coverage.json) records all required roles and blocked cells | PASS for availability bookkeeping | Physical coverage is still blocked | Yes for coverage / yes / no for already approved categories |
| 0.1 Renderer eligibility | [Candidate configurations](../../openspec/changes/draw-buddy-architecture-benchmark/design.md#candidate-configurations) | BLOCKED | Observe actual renderer and fallback in every required browser row; optional Wasm profile remains separate | Yes / yes for required cells / review any new profile |
| 0.2 Paired conditions and repetitions | [Protocol](../../docs/testing/architecture-benchmark-plan.md#controlled-protocol-v1) defines order, fixture/build identity, profiles, conditions and three warm-ups plus ten measurements | PASS for definitions; BLOCKED for final host calibration | Measure and record refresh, power, thermal/memory ranges, shaped network and instrument adequacy | Yes / yes / review material deviations |
| 0.2 Aggregation and logical equivalence | [Measurement boundaries](../../docs/testing/architecture-benchmark-plan.md#measurement-boundaries) and [exact equivalence contract](../../docs/testing/architecture-benchmark-plan.md#exact-logical-equivalence); independent aggregation tests | PASS for definitions and synthetic tests | Candidate logical equivalence NOT_RUN | Yes for candidate runs / yes for required matrix / no for defined semantics |
| 0.2 Parity tolerances | [Synthetic reference results](synthetic-calibration.json) | PASS for 4 positive and 8 negative cases; BLOCKED for final tolerance | Capture actual A and B raster at approved browser/DPR settings; calibrate edge treatment and divergent counts | Yes / yes for required matrix / review evidence before freezing final values |
| 0.2 Retention and traceability | [Retention protocol](../../docs/testing/architecture-benchmark-plan.md#evidence-retention) and dated DB-AS-018, DB-AS-029–034 coverage | PASS | Runtime artifacts NOT_RUN | No for policy / no / no |

For all eleven matrix rows A is expected to use native Canvas 2D and B1 release JavaScript with CanvasKit; record actual browser context and renderer/fallback separately. Static manifests and release artifacts establish configured paths. Runtime must verify the context initialization, loaded renderer, readiness and fallback, while independently verifying actual device access.

Aggregation reports every attempt, per-run median and percentiles, aggregate median/min/max and nearest-rank p95 using ceil(p × n). p99 is diagnostic and reported by the helper only with at least 100 observations. Missing observations in a valid attempt remain visible as failures rather than receiving an imputed value; finite summaries are diagnostic and cannot override missing evidence. Compare full-precision FPS or milliseconds against the existing targets before rounding display values. The helper reports individual violations separately from the run-level or pooled gate interpretation in the protocol. Reliability and accessibility retain individual scenario verdicts.

Both 0.1 and 0.2 remain unchecked. Task 1.1 and the prior fixture hashes were preserved. No browser launch, loopback bind, repeated fixture generation, rebuild or dependency check ran for this prerequisite update.

## Owner runtime collector

The [local runtime collector](../README.md#local-runtime-prerequisite-collector) stages preflight, validated loopback server ownership/reuse, supplementary smoke, actual-browser evidence import, matched raster diagnostics and timing calibration. It preserves timestamped local sessions and SHA-256 manifests. Offline tests cover missing evidence and paired synthetic image differences without modifying original captures. Shell, JavaScript and Python parsing passed. No server, browser, candidate workload or timed comparison was launched here. Task 0.1 still needs observed renderer/fallback and actual device evidence; task 0.2 still needs paired real-browser raster and calibrated timing evidence. Progress remains 1/17.

## Owner smoke handoff diagnosis

The original [owner-run session](runtime/session-20261203T161117730894Z/local-smoke.json) ran supplementary Chromium 156.0.8078.4 on darwin arm64. Its latest manifest verified 24 files. Both candidates reached readiness and the same failing line, formerly `owner.close(); check(await secondary.acquire(), 'handoff');`. The assertion expected true and received false. The preceding owner acquisition, secondary rejection, revision-1 commit and failed-write preservation had succeeded. Both profiles load the same project adapter with identical test data and fresh browser contexts. The cause is asynchronous lock release: close signaled the held callback and returned before the lock manager released ownership. The one-shot ifAvailable request could then return false. CanvasKit HTTP responses and the GPU warning do not explain this shared path.

The corrected close immediately fences the old writer and returns a promise that waits for the Web Locks request to settle. The smoke and controlled release/restore paths await it. The nonwaiting acquisition and revision checks are preserved. A deterministic lock/IndexedDB test reproduces the false return while release is pending, then verifies acquisition, changed ownership, unchanged revision/data, stale writer rejection, stale base rejection and the next successful commit. These are offline tests, not DB-AS-031/032 browser verification.

React rebuilt twice byte-identically with the approved versions. Flutter rebuilt with the approved SDK and its 33 compiled artifacts matched the previously reproducible output byte-for-byte because it serves the shared JavaScript separately. The [release hash inventory](runtime-release-hashes.json) is updated, and the collector verifies hashes of served project/session JavaScript for each candidate. The worker release identifier was advanced to 2026-12-03-v2-handoff rather than reuse the previous cache namespace.

The original failure remains preserved. Rerun from normal Terminal with the smoke stage documented in [the collector guide](../README.md#local-runtime-prerequisite-collector). Corrected browser handoff, actual-browser parity and physical qualification remain unverified. No canonical task was checked.

## Corrected owner smoke and actual-browser collection

The [03:08 session](runtime/session-20261204T030826263636Z/local-smoke.json) and [03:10 session](runtime/session-20261204T031020668931Z/local-smoke.json) were independently verified. Each latest manifest matched 24 files, including the recorded candidate releases, shared JavaScript, fixture inventory and served asset hashes. Both sessions report Chromium 156.0.8078.4 on darwin arm64. Each candidate passed all 14 assertions, including handoff, owner change, stale writer/base rejection, guarded quota and abort, revision and model preservation. Both candidates reported worker registration and offline reload, with no failed requests. The [original failed session](runtime/session-20261203T161117730894Z/local-smoke.json) remains preserved.

These passes satisfy supplementary smoke prerequisites for shared writer transfer and guarded save checks. They do not cover the full cross-tab, browser matrix, renderer/fallback, calibration, reliability or accessibility gates. None of the four actual-browser cells contains the required calibrated evidence yet. OpenSpec progress remains 1/17. Use the [actual-browser capture instructions](../README.md#automate-actual-chrome-and-safari) for a distinct evidence attempt.

## Actual-browser capture acceptance review

The owner-run session 20261204T031020668931Z contains three capture attempts. The combined attempt and separate Chrome attempt both record ENOENT for the installed Chrome executable at /Applications/Google Chrome.app/Contents/MacOS/Google Chrome. The combined attempt and separate Safari attempt both record SafariDriver refusing session creation because Allow Remote Automation is disabled. All four actual-browser cells lack capture.json, runtime.json, raster.png or viewport.png, and renderer-evidence.txt. The failures are launch prerequisites, with no candidate runtime verdict, active renderer or fallback, logical/raster equivalence, bounds/scale or timing calibration result.

All three parent manifests and all three child manifests verified, including their validation reports. The earlier passing Chromium session's two manifests also verified. The reviewed attempts' release inventory, served asset digests, and checked-in reference fixture digest matched. HTTP 200 asset checks are server evidence only. Preserve the synthetic tolerance proposals until matched, original browser captures exist at observed bounds and DPR. Physical presentation still requires synchronized contact/actuation and visible ink evidence with a calibrated frame rate and documented uncertainty.

Task 0.1 remains blocked on actual renderer/fallback and device execution evidence. Task 0.2 remains blocked on paired browser raster, physical presentation and controlled host/network calibration. Progress remains 1/17; comparative timing is not ready. The approved physical matrix remains distinct from these MacBook Pro attempts.

## Actual-browser capture blocker review

The [owner capture](runtime/session-20261204T031020668931Z/capture-20261204T032653422568Z/validation-20261204T032653422568Z/validation.json) matched all 31 recorded manifest entries, both historical release inventories, served asset hashes and the protected fixture hash. Both installed Chrome 158.0.8127.108 candidates reached the workspace and reopened the exact fixture document at revision 1. These are prerequisite checks and contribute zero completed benchmark cells.

| Cell | Verified evidence | Remaining evidence |
| --- | --- | --- |
| Chrome A | Original 1200 × 900 viewport, DPR 1, bounds x 9 to 639 and y 180 to 810, unscaled 630 × 630 raster and three exact protected-reference pixel probes. Canvas 2D drawing calls observed. | The oracle’s region scan flagged 640 pixels, including 630 on the top row and 10 near the dot. Raster acceptance remains open despite the three exact probes. |
| Chrome B | Original 1200 × 900 viewport, DPR 1 and exact fixture document. | No recorded drawing bounds, so raster recovery from the original viewport is unsupported. Active renderer and fallback remain unverified. |
| Safari A and B | SafariDriver reached the collector's browser identity check after navigation. | Both attempts stopped with “Installed browser identity did not match the requested cell.” Historical failures omit the capability and UA fields needed to identify the exact predicate. All four required files are missing per cell. |

Flutter now exports the CSS viewport bounds of its actual drawing RenderBox to the collector. The raster path still requires a square in-bounds crop and matching screenshot scale. The rebuilt Flutter release has a new inventory. Safari identity checks now use the installed Safari product version against the Safari UA, retain the WebDriver capability version separately, and identify the inputs on failure. The owner already enabled SafariDriver. Fresh actual-browser attempts are required to verify both changes. The historical capture and provisional tolerances are preserved.

React recorded 6 pointer observations, 7 submission marks, 63 frame callbacks and 3 autosave marks. Flutter recorded 3 frame callbacks and zero calibration pointer, submission or autosave observations. CanvasKit asset loads do not verify an executing renderer. Frame callbacks and submission marks leave physical presentation and input-to-display latency unverified. Paired raster comparison and final tolerance calibration remain blocked.

Tasks 0.1 and 0.2 remain incomplete. The inventory remains 1/17 with task 1.1 complete, zero measured repetitions and 0/22 benchmark cells. Collect both candidates in a fresh attempt with the updated Flutter build before assessing raster parity. See the [Terminal procedure](../README.md#automate-actual-chrome-and-safari).

The [paired browser calibration review](raster-review-20261204/review.md) records the latest complete prerequisite captures, offline raster diagnostics and remaining timing checks.

## Final calibration infrastructure

The v4 calibration stage removes the fractional border row by aligning both drawing interiors before capture. It adds readback or explicit blockers, preserved screenshot metadata, and same-page monotonic receipt and paint observations while keeping raw input timestamps. Both release inventories reproduced on consecutive builds. See the [owner calibration procedure](../README.md#calibrate-actual-chrome-and-safari).

Task 0.1 remains open for supported-profile runtime verification and physical access evidence or documented blockers. Task 0.2 remains open for actual paired geometry and color calibration, review of background acceptance and final tolerances, verified runtime timing, controlled conditions and DB-AS-018 and DB-AS-029–034 coverage. Physical contact-to-ink calibration remains pending. Task 1.1 and progress of 1/17 are preserved. All 22 comparative cells have zero measured repetitions.


## Owner-indicated reference device availability

All seven DB-D19 host roles now have owner-indicated **AVAILABLE** status. The [device coverage inventory](device-coverage.json) lists each role's required OS, hardware, browser, display and input evidence and preserves all eleven paired browser rows. Apple Pencil availability remains unverified. The MacBook Pro retains its historical actual Chrome and Safari prerequisite evidence. The six other roles await verified runtime access and host metadata.

Task 0.1 passes the owner availability bookkeeping criterion. Verification of actual access or an evidenced blocker per required role and applicable renderer and fallback evidence remain open. Task 0.1 stays unchecked. Task 1.1 remains complete, for 1/17 overall and 0/22 comparable cells.

The [v4 acceptance review](raster-review-v4/review.md) records the scoped Chrome pass, Safari residual masks and timing-window correction.

## Portable physical-device preflight

The [collection procedure](../README.md#collect-physical-reference-device-preflight) covers all seven approved roles and writes versioned DB-D19 records with separate observed and owner-provided fields, explicit gaps and import provenance. Offline probe and import tests do not verify hardware access. The MacBook Pro retains its historical actual-browser evidence. The six other roles need physical access evidence or a documented blocker, and all roles still need run-specific inventory and applicable renderer evidence. The mobile path requires existing trusted LAN HTTPS configuration. Apple Pencil remains unverified. Task 0.1 stays open, task 0.2 requirements are preserved, and task 1.1 remains the only completed task.

The [Safari timing and raster acceptance review](safari-timing-review/review.md) verifies the timing regression across two owner sessions and isolates the top-region discrepancy downstream of React canvas readback.

The [Safari screenshot probe review](safari-raster-probe-review/review.md) confirms the common viewport-relative artifact and proposes an equally offset capture for owner review.

## Approved Safari offset implementation

DB-D19 now records `safari-offset-v2`, with the shared CSS offset (0,64), exact-white controls and unchanged provisional oracle. Both candidate releases reproduced locally with approved toolchains. The [v5 inventory](runtime-release-identity-v5.json) and [archived v4 inventory](runtime-release-identity-v4.json) keep release and shared adapter evidence separate. The [Safari runner](../README.md#run-the-matched-safari-offset-calibration) needs a fresh owner session. The historical scoped Chrome raster pass and twelve Safari timing operations remain valid. Task 0.1 stays open for applicable fallback and required physical-device evidence. Task 0.2 stays open for actual offset qualification, remaining policy decisions, controlled conditions and physical presentation. Task 1.1 remains the sole completed task, with 0/22 comparative cells and no measured comparative repetitions.

The [v5 Safari decision package](safari-v5-policy-review/decision-package.md) records the scoped offset qualification, both actual oracle failures and pending DB-D19 policy decisions.

The [consolidated prerequisite register and owner guide](prerequisite-apply.md) records RP1–RP6 replay, portable inventories, applicable renderer evidence and physical timing collection.
