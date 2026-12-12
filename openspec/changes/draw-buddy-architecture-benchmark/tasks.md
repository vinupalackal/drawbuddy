# Tasks

Benchmark work requires separate authorization. Each checkbox is an unchecked verification unit scoped to one session of at most two hours. Repeat execution units per candidate/profile and required device cell using the approved run manifest.

## 0. Authorization and preregistration

- [ ] 0.1 Obtain approval for benchmark execution, dependency/toolchain pins, eligible rendering profiles and the physical matrix. Verify each required role has an actual device or a BLOCKED record.
- [ ] 0.2 Freeze paired workload, thresholds or exploratory metrics, parity tolerances, run counts, power/thermal conditions and artifact retention. Verify dated protocol and coverage for DB-AS-018 and DB-AS-029–034.

## 1. Shared fixtures and isolation

- [x] 1.1 Create versioned synthetic stroke, viewport and brush fixtures for the baseline and stress tiers. Verify manifest hashes, deterministic replay and a protected-reference raster oracle.
- [ ] 1.2 Prepare equivalent editable project, backup, quota, revision, stale-writer and app/content-update fixtures. Verify expected success and failure states with document and asset digests.
- [ ] 1.3 Establish the isolated benchmark workspace and production build profiles. Verify pinned toolchains, renderer logging, paired host settings and no production dependency.

## 2. Candidate behavior

- [ ] 2.1 Prepare one isolated Candidate A drawing and accessible workspace slice. Verify freehand, smoothing, tools, erasing, pending input, pan, zoom and keyboard/AT oracles.
- [ ] 2.2 Prepare the equivalent Candidate B slice for the approved required profile. Verify the same oracles and instrument renderer/fallback identity.
- [ ] 2.3 Verify matched serialization, restore and undo/redo traces per candidate. Record normalized document and image comparisons before performance timing.
- [ ] 2.4 Verify the paired browser lifecycle fixtures for atomic save, quota, owner handoff, lost owner, offline provisioning and compatible update. Capture results per scenario and record any parity discrepancy.

## 3. Physical execution and collection

- [ ] 3.1 Run a paired calibration session and verify physical contact-to-ink instrumentation and event-timing separation before measurements.
- [ ] 3.2 Run a paired physical input and frame session for each approved required cell. Verify the recording contains device conditions, renderer, sample counts, raw traces and failure classifications.
- [ ] 3.3 Run a paired cold/warm/offline startup and document/save/restore timing session per approved cell. Verify cache state, readiness markers and transferred/installed byte accounting.
- [ ] 3.4 Run paired sustained drawing and memory/stability sessions. Verify peak and settled figures identify their measurement scope and any unavailable metric.
- [ ] 3.5 Complete required physical keyboard, screen-reader and responsive journeys. Verify documented controls, focus, accessible status and failure recovery. Keep automation evidence separate.

## 4. Comparative review

- [ ] 4.1 Compare gate outcomes, median/tail measures, failure rates and reproducibility by configuration. Verify no fallback measurements were pooled and record deviations and required reruns.
- [ ] 4.2 Assess domain boundaries, dependencies, debugging, build reproduction, CI and hosting/PWA constraints using recorded evidence. Verify unresolved trade-offs and limitations appear in the review.
- [ ] 4.3 Present decision evidence, including unsupported cells and unverified risks, for owner review. Verify the report records selection as pending until the owner separately authorizes it.
