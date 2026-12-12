# Comparative benchmark execution report

**ARCHITECTURE_BENCHMARK_APPLY_PARTIAL. INSUFFICIENT_COMPARABLE_EVIDENCE.** Both isolated release builds succeeded on locally available configurations. The subsequent owner run reached the shared handoff assertion and failed for both candidates. Two subsequent owner-run supplementary Chromium sessions passed the corrected handoff. No timed or physical comparison ran. Neither candidate has a recommendation or production selection. No application implementation has started, and Phase 0 remains unaccepted.

See [resume evidence](resume-evidence.md) for the latest preflight, pin reconciliation and independent fixture verification.

## Candidates and coverage

| Candidate | Local build | Unit results | Runtime integration and parity |
| --- | --- | --- | --- |
| A | React 19.3.1, TypeScript 5.9.3, Vite 8.3.4, Canvas 2D. Release build PASS. | Shared model/input validation checks PASS | Owner smoke reached editor readiness and initial persistence checks; Corrected handoff passed in both subsequent smoke sessions. Actual-browser canvas parity pending. |
| B1 | Flutter 3.47.9, Dart 3.13.7, release dart2js with CanvasKit configured. Release build PASS. | Same JS storage adapter unit checks PASS. Dart compilation passed. | Owner smoke reached editor readiness with CanvasKit assets requested; Corrected handoff passed in both subsequent smoke sessions. Active renderer, accessibility and raster parity remain unverified. |

See [build and execution evidence](build-evidence.md), [device coverage](device-coverage.json) and [raw automated attempt](automated-attempts.jsonl). Eight desktop and three mobile browser pairings remain in scope for each candidate. Owner-run prerequisite captures identified actual Chrome and Safari on the MacBook Pro. Comparative workloads remain pending. Other physical devices were not verified or accessible to this session. The supplementary owner-run Chromium smoke does not qualify any of the 22 physical comparison cells. Headless Chromium launch and loopback HTTP serving were blocked by sandbox restrictions. Do not read build artifacts, clocks from test execution or Chrome automation tooling as benchmark metrics.

## Performance, reliability and accessibility

Both candidates have zero measured repetitions. FPS, frame distribution, physical input delay, cold startup, autosave, memory and secondary timing results are absent. No target compliance is claimed. The result record preserves the launch blocker.

| Canonical failure injection | A / B1 | Remaining verification |
| --- | --- | --- |
| DB-AS-029 | NOT_RUN / NOT_RUN | Browser quota/abort and complete prior revision recovery |
| DB-AS-030 | NOT_RUN / NOT_RUN | Actual origin clearing, file export and editable restore |
| DB-AS-031 | NOT_RUN / NOT_RUN | Two cooperating tabs and controlled handoff |
| DB-AS-032 | NOT_RUN / NOT_RUN | Writer termination and stale writer resumption |
| DB-AS-033 | NOT_RUN / NOT_RUN | Deliberate incomplete update, old worker and offline shell |
| DB-AS-034 | NOT_RUN / NOT_RUN | Dirty edits and failed migration through update/rollback |

The local smoke harness, when runnable, covers only some shared-adapter operations, including simulated fault rejection and an offline reload. It does not satisfy all six canonical scenarios. No manual accessibility or verified physical browser outcomes exist. All three product risks remain open.

## Scorecard and recommendation

The [scorecard](scorecard.json) carries the approved weights and null contributions for all eight categories. There is no weighted total. A sensitivity ranking would only be meaningful after comparable results and mandatory reliability evidence exist. Local inspection shows the candidates share a format and persistence adapter, separating browser storage behavior from UI and rendering. This limits any maintainability inference about independent storage stacks. Candidate B1 adds a Dart/JavaScript bridge; Candidate A calls the adapter directly. Both observations are implementation facts from the benchmark slices, not scores.

## Canonical task disposition

Task 1.1 passed the independent fixture and raster-oracle checks on resume. The remaining 16 checkboxes are unchecked. PASS is reserved for the full task acceptance criteria, not individual build or fixture checks.

| Task | Evidence status | Remaining requirement |
| --- | --- | --- |
| 0.1 | BLOCKED | Scoped owner authorization recorded. Toolchain pins are approved and locally verified. Matrix bookkeeping is complete. Actual renderer eligibility and physical execution remain blocked. |
| 0.2 | BLOCKED | Methodology and retention recorded; aggregation and synthetic calibration passed. Final actual-renderer tolerance and host/instrument calibration remain blocked. |
| 1.1 | PASS | Versioned brush, stroke and viewport fixtures regenerate byte-identically. The protected-reference oracle passes independent evaluation. Candidate screenshot parity remains in 2.3. |
| 1.2 | BLOCKED | Backup variants and scenario contracts exist. Verify actual failure fixtures, asset digests and recovery across both runtimes. |
| 1.3 | BLOCKED | Local isolated release builds and lockfiles exist. Verify paired host conditions and renderer identity using approved versions. |
| 2.1 | BLOCKED | A builds. Verify pointer interactions, accessible controls and rendering in the browser. |
| 2.2 | BLOCKED | B1 builds. Verify Flutter runtime behavior, active renderer and accessibility. |
| 2.3 | NOT_RUN | Compare matched backup, restore, undo/redo and normalized rendering traces. |
| 2.4 | NOT_RUN | Execute the full paired lifecycle and six reliability cases. |
| 3.1 | BLOCKED | Obtain calibrated physical contact-to-ink instrumentation. |
| 3.2 | BLOCKED | Run approved physical pen/touch/mouse and frame workloads. |
| 3.3 | BLOCKED | Run paired physical startup, save and restore workloads and record asset accounting. |
| 3.4 | BLOCKED | Run paired sustained drawing and memory sessions using compatible scopes. |
| 3.5 | BLOCKED | Collect physical keyboard, screen-reader and responsive evidence. |
| 4.1 | NOT_RUN | Compare complete approved measurements and disclose failures and deviations. |
| 4.2 | BLOCKED | Local inspection recorded; runtime, reproducibility and deployment evidence incomplete. |
| 4.3 | BLOCKED | Revisit recommendation when mandatory gates and comparable evidence exist. |

Resume with the [commands and collection procedure](../README.md), using an environment with loopback/browser execution permission and physical access. Verify browser renderer identity and complete parity, then execute the 10-repetition protocol and the mandatory cases. This report provides no authority to provision external services or select a framework.
