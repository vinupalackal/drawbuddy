# Testing and acceptance strategy

Proposed targets; establish reference hardware, browsers, workload, measurement method and pass/fail thresholds during discovery. No test has been executed by this documentation package.

| ID | Target |
|---|---|
| DB-NFR-001 | 60 FPS on approved reference devices |
| DB-NFR-002 | 16.7 ms frame budget at 60 Hz |
| DB-NFR-003 | P95 input-to-render under 50 ms |
| DB-NFR-004 | 2048×2048 default canvas |
| DB-NFR-005 | 4096×4096 extended device-dependent canvas |
| DB-NFR-006 | Autosave within 2 seconds after completed edits |
| DB-NFR-007 | At least 100 undo operations under supported limits |
| DB-NFR-008 | Initial load under 3 seconds on defined profile |
| DB-NFR-009 | Recover last committed state |
| DB-NFR-010 | No backend dependency for offline drawing |
| DB-NFR-011 | WCAG 2.2 AA target for applicable UI |
| DB-NFR-012 | Chrome, Safari, Firefox, Edge on approved versions |
| DB-NFR-013 | Core line coverage ≥90% |
| DB-NFR-014 | Frontend line coverage ≥80% |
| DB-NFR-015 | Mouse, touch and compatible stylus |
| DB-NFR-016 | Interrupted saves do not corrupt committed state |

## MVP acceptance scenarios
| ID | Scenario | Expected result |
|---|---|---|
| DB-AS-001 | Launch as guest | No registration required |
| DB-AS-002 | Create/edit drawing | Correct editable state |
| DB-AS-003 | Mouse stroke | Correct coordinates |
| DB-AS-004 | Touch stroke | Correct coordinates and gesture handling |
| DB-AS-005 | Supported stylus | Correct input and fallback |
| DB-AS-006 | Undo/redo | Correct states, redo branch invalidation |
| DB-AS-007 | Autosave | Committed state within approved bound |
| DB-AS-008 | Restart browser | Saved artwork reopens |
| DB-AS-009 | Offline after provisioning | Core features work |
| DB-AS-010 | PNG/JPEG export | Valid image, correct dimensions |
| DB-AS-011 | Editable project export/import | Editable round-trip |
| DB-AS-012 | Guided lesson | Steps and completion work |
| DB-AS-013 | Restart lesson | Progress retained |
| DB-AS-014 | Junior mode | Simplified controls |
| DB-AS-015 | Coloring/tracing | Activity completion works |
| DB-AS-016 | Malformed imports | Safe rejection, existing data intact |
| DB-AS-017 | Quota/interrupted save | Visible error and recoverable committed state |
| DB-AS-018 | Performance workload | Approved thresholds met |
| DB-AS-019 | Accessibility | Approved checks pass |
| DB-AS-020 | Disable network/AI | MVP features remain usable |

Unit and property tests: geometry, smoothing, history, serialization. Integration: renderer, storage, migrations, lesson state. Browser E2E: complete user journeys, offline and errors. Visual regression: brush fixtures, layouts. Actual Safari and physical touch/stylus testing supplement Playwright emulation. Include content licensing and age-appropriateness checks. Map each P0 requirement to at least one scenario before acceptance; above scenarios are baseline, not exhaustive coverage.

## CI and evidence
Proposed manual workflows: web-ci, drawing-engine-ci, browser-e2e, macos-safari-ci, security-validation, release. Ubuntu for web/core/browser; macOS for real Safari. No native mobile jobs. Add backend CI only when backend exists. Pin toolchain and dependencies, use lockfiles, capture commit/workflow/runner identity, logs, JUnit, browser versions and test outcomes. Local reports may be default for development; required release evidence needs durable approved storage. Never run untrusted PR code on privileged self-hosted runners. Required gates cannot pass on skipped or blocked tests; report PASS/FAIL/BLOCKED/NOT_RUN separately.

## Feature delivery and acceptance

1. Before coding, map each applicable approved requirement and acceptance criterion to existing or planned test cases. Record fixture and environment needs, expected results, failure conditions, and regression coverage. Use the applicable OpenSpec tasks and scenario IDs.
2. Build automated tests with the feature or fix. Reproduce confirmed defects in a failing regression first when practical. Cover positive, negative, boundary, and recovery behavior at the appropriate layers. Preserve canonical assertions and use deterministic, isolated fixtures that protect owner artwork and production data.
3. Run focused tests during implementation. Investigate introduced failures, then run the complete applicable feature and regression suites. Execute applicable Web, iOS, Android, security, accessibility, reliability, and performance checks. Reuse valid evidence and avoid unnecessary reruns.
4. Record evidence by execution layer. Distinguish source implementation, static analysis, unit tests, mocked integration, actual application integration, simulator or emulator runtime, and physical-device acceptance. When an environment blocks a test, run independent checks, record the exact blocker and affected cases as BLOCKED or NOT_RUN, and provide the exact owner command.
5. Use existing machine-readable and human-readable reports. Include feature and issue identifiers, OpenSpec change and task, requirements, acceptance and test case IDs, test source locations, environment, platform, app and build identities where applicable, expected and observed results, verdict, diagnostics, and artifact locations. Record unavailable identifiers explicitly.
6. Record acceptance only after implementation and automated coverage are complete, applicable tests and regressions have passed, required runtime evidence is present, and traceability is complete. Update OpenSpec and GitHub tracking to reflect verified evidence. Leave blocked or unverified features open. In the delivery report, list features changed, tests added or modified, executed outcomes, blocked and unexecuted cases, regression results, requirement and platform coverage, blockers, and the acceptance verdict.

### OpenSpec plans and implementation reports

Every implementation plan must contain the test mapping and the execution work for each delivery package. Use existing acceptance criteria and identify evidence obligations by layer and platform. Track regressions alongside their feature. Exploration produces a test design and executes authorized independent investigations. Research, approvals and documentation use the checks appropriate to their deliverable.

Every implementation report must identify features and tests added or modified, the tests executed, counts or lists for PASS, FAIL, BLOCKED and NOT_RUN, regression results, requirement and platform coverage, and the final acceptance verdict. Add exact commands for blocked executions and link the recorded artifacts. A checked issue checklist does not establish acceptance without supporting evidence.

### GitHub ticket status and acceptance

Every development, defect, verification and acceptance work package must identify the existing issue in `vinupalackal/drawbuddy`, its tracking ID, its OpenSpec task and the item on [Draw Buddy Project #2](https://github.com/users/vinupalackal/projects/2) before work. Set **In Progress** when authorized work starts. Update the ticket with meaningful progress, automated test results, platform coverage and blockers as evidence arrives. Continue developing and executing feature tests with the implementation.

Set **In Review** when implementation is complete and applicable acceptance is pending. Set **Blocked** when a required prerequisite prevents progress. Keep historical verdicts distinguishable from current verification. When all applicable acceptance criteria pass, update the canonical task and verdict, reconcile the managed checklist, publish a single public-safe implementation and acceptance summary, set the board item to **Done**, and close the issue with GitHub's **Completed** reason. The summary includes implementation, files or components, requirements, test cases, executed tests and PASS, FAIL, BLOCKED and NOT_RUN counts, regressions, platforms, verdict, evidence and remaining limitations.

Reconcile parent progress from verified accepted children. Close a parent only after all mandatory children and its own acceptance criteria pass. Review milestone progress independently and preserve incomplete milestones. Verify the remote issue URL, issue state, Project status and acceptance evidence after each synchronization and record them in the verified tracking index.

If GitHub is unavailable, preserve local implementation and evidence and save the exact intended status or acceptance update in the [pending sync directory](../../tools/github/pending). Keep local acceptance and remote status distinct. Provide the verified owner command for a safe retry. Use the [targeted synchronizer](../../tools/github/README.md#synchronize-a-single-ticket) so repeat attempts keep the same comment marker and reconcile ambiguous writes before continuing.
