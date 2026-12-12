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
