# Design

## Context

The accepted [architecture-evaluation spec](../../specs/architecture-evaluation/spec.md) requires comparable workloads on approved physical devices. The [existing benchmark plan](../../../docs/testing/architecture-benchmark-plan.md) describes the pilot, and [browser risk cases](../../../docs/architecture/mvp-risk-mitigation.md) define the recovery oracles. This design adds explicit comparison profiles and evidence contracts. The legacy drafts have no authority over the comparison.

## Goals / Non-Goals

**Goals.** Compare production-representative builds under equivalent product and browser conditions. Produce enough evidence to rule out unsupported claims and make an owner-reviewed recommendation.

**Non-goals.** Choose a production stack, implement prototypes in this proposal, create a backend, alter the MVP scope, collect product data or establish new product limits.

## Decisions

### Candidate configurations

These are the owner-approved benchmark toolchain pins after local compatibility, provenance and lockfile checks. They supersede the earlier React 19.2.7 and Flutter 3.50.0 proposals. [Verification evidence](../../../benchmarks/results/resume-evidence.md#owner-approved-benchmark-toolchain) Record resolved SDK, compiler and engine versions, renderer asset hashes, browser build, toolchain, lockfile and release flags before collecting evidence. Rerun affected comparisons if versions change.

| Profile | Benchmark release configuration |
| --- | --- |
| A | React and React DOM 19.3.1, TypeScript 5.9.3, Vite 8.3.4 and browser-native Canvas 2D. Record bundler, production mode and whether any optional worker path is used. [React versions](https://react.dev/versions), [TypeScript releases](https://github.com/microsoft/TypeScript/releases/tag/v5.9.3) |
| B1 | Flutter 3.47.9 with Dart 3.13.7, release JavaScript with CanvasKit configured. Record actual renderer at runtime. [Flutter SDK archive](https://docs.flutter.dev/install/archive) |
| B2 | Same Flutter SDK, release WebAssembly with skwasm where supported. Record runtime, isolation headers and worker/thread configuration. A JavaScript/CanvasKit fallback is a separate result row. If multithreaded and single-threaded modes are exercised, report each separately. [Flutter WebAssembly support](https://docs.flutter.dev/platform-integration/web/wasm) |

A and B1 are proposed core comparisons. B2 is optional unless proposed for deployment, in which case its actual fallback must also meet the applicable gates. Compare candidate-native paths without mandating identical architecture internals. Record targeted tuning and give both candidates equivalent tuning budget. Use the same HTTPS host policies, hardware refresh mode, compression, fixture asset origin and offline cache readiness definition. Include necessary engine and renderer assets in transferred and installed sizes.

### Isolation and processing

After separate authorization, use an isolated candidate workspace with a proposed `benchmarks/{shared,fixtures,react-canvas,flutter-web,harness,results}` layout. Nothing in that tree becomes a production dependency by default. Keep document, command, renderer, storage and UI boundaries inspectable in both candidates. Processing, persistence, restoration and measurements occur on device. A controlled HTTPS host serves synthetic release assets and can inject provisioning or update failures. No AI, artwork upload, analytics, real user data or cloud sync is required. Phone, tablet and desktop vary in viewport, hardware, browser APIs and input; preserve the same project semantics and record capability fallbacks.

### Workload and parity matrix

| Area | Paired workload and acceptance observation |
| --- | --- |
| Drawing and rendering | Replay deterministic freehand marks and smoothing paths. Render colored brushes and erasures with one protected reference. Draw continuously while pan, zoom and redraw run. Use defined DPR buckets and fixed logical canvas dimensions. Compare geometry and raster appearance. |
| Input | Repeat mouse, touch and pen gestures, pointer cancellation, interrupted movement and pressure-present/absent sequences. Verify transforms, fixed-width fallback and no committed orphan stroke. Measure physical contact-to-ink independently from event-to-paint proxies. |
| Document | Create, serialize, close, deserialize and reopen a fixture with stable IDs and ordered operations. Undo and redo 100 edits, then branch. Back up and restore into a new ID. Compare canonicalized states and visual output. |
| Persistence | Exercise transaction completion, quota failure, interruption before and after commit, and a damaged latest revision. Compare project and asset digests, write status and last readable head. |
| Concurrency | Open two contexts together, transfer ownership, suppress notifications, suspend/resume or terminate the writer, and attempt stale commits. Only an authorized current writer can publish in the same supported storage scope. |
| Offline lifecycle | Provision a complete release and starter content, restart offline, and inject incomplete asset sets, blocked migration, dirty-tab activation and rollback. Preserve usable committed revisions, pending edits through activation and pinned lesson content. |
| Performance | Capture cold, warm, offline, sustained drawing and long-session runs. Report failures, frame timing, input delay, bytes, resource usage and save/restore outcomes. |
| Accessibility | Complete create, select tool, undo, save and resume using keyboard and supported screen readers. Exercise focus restoration, labels/status, responsive reflow, text zoom and gesture alternatives outside the canvas. |
| Maintainability | Compare boundary separation, dependencies and bundle complexity, unit test isolation, reproducible builds, browser debugging, CI runner needs, secure static hosting and PWA rollback. Use recorded inspection evidence rather than a subjective single score. |

### Versioned fixture contract

Propose fixture pack `v1` with a manifest containing schema version, generator and seed, project ID, logical width/height, viewport/DPR, brush definitions, input traces, document revisions, lesson/app versions, referenced asset hashes, expected state hashes and failure script IDs. Use canonical UTF-8 JSON with specified key order, number precision and time units, plus binary assets with a SHA-256 manifest. Record the exact fixture hash per run. Separate shared synthetic pointer replay from physical stimulus.

Use 100, 1,000 and 10,000 stroke tiers and retain the Phase 0 500-stroke pilot for comparison. Include 2048 × 2048 baseline and 4096 × 4096 stress canvases, varied widths, colors, opacity, short and long paths and deterministic pressure samples. Include valid, malformed, oversized and incompatible backups, interrupted revision fixtures and concurrent/offline transitions. The 10,000-stroke and extended-canvas cases are stress profiles subject to review.

Freeze brush coordinate units, sRGB color, alpha, cap/join, smoothing rule, pressure mapping, gesture cancellation and layer/erase compositing. Require exact equality for canonical document bytes or normalized state digests. For raster output propose per-channel tolerance of 2/255 away from antialiased edges, within an edge mask of one device pixel and a reported divergent pixel count. Calibrate and approve tolerances before runs. Assess visibility, geometry and protected layers independently so tolerance cannot hide missing or misplaced strokes.

### Physical matrix and measurement

The product owner approved the seven device categories and eleven browser combinations in the [reference device matrix](../../../docs/testing/architecture-benchmark-plan.md#approved-reference-device-matrix) under DB-D19. It records candidate pairing, workload applicability, required environment metadata and availability handling. No physical availability has been verified. Apply the matrix to both candidates and retain conditional Pencil and optional renderer evidence separately.

### Prerequisite status

Task 0.1 remains open. The owner approved the reference matrix, isolated prototype implementation, benchmark-only dependencies and execution. The [apply authorization](../../../benchmarks/approval.md) records the scope. The owner-approved comparison pins passed local checks. Eligible renderer profiles, active renderer evidence and required-device execution remain unresolved. Cached local toolchains were used for release build checks as reported in the [build evidence](../../../benchmarks/results/build-evidence.md). Record `BLOCKED_UNAVAILABLE` if a required physical device cannot be accessed when execution is required.

Task 0.2 remains open. DB-D19 now records the five approved comparative values in the [benchmark plan](../../../docs/testing/architecture-benchmark-plan.md#approved-comparative-targets). The matrix contains 22 core candidate-device-browser cells. The [controlled protocol v1](../../../docs/testing/architecture-benchmark-plan.md#controlled-protocol-v1) records the six owner methodology approvals, exact logical comparison, three warm-ups, ten runs and local retention. Synthetic calibration passed. Actual browser tolerance and presentation-instrument calibration, verified host conditions and final scoring interpretation still need evidence. Final production release thresholds remain unapproved.

### Measurement methodology

Use the [measurement boundaries and aggregation](../../../docs/testing/architecture-benchmark-plan.md#measurement-boundaries) as the preregistration draft. Collect 10 valid measured repetitions per applicable performance workload and condition, excluding warm-ups. Preserve failures and invalid runs with their reasons. Spread repetitions across sessions, alternate candidate order and report renderer/fallback separately. Use physical contact-to-display evidence for the approved latency target and keep browser instrument estimates separate.

Retain run manifests, raw traces and video-derived timestamps, artifact and fixture hashes, results by cell, accessibility observations, failed runs and instrument limitations. Report PASS, FAIL, BLOCKED or NOT_RUN per cell, with BLOCKED_UNAVAILABLE for inaccessible required devices when execution is required. Product execution remains independent of comparative benchmark outcomes.

## Risks / Trade-offs

RISK-01, RISK-02 and RISK-03 remain unverified. Missing physical hardware, imprecise memory instrumentation, unstable refresh/thermal conditions and undocumented fallback make some comparisons inadmissible. Re-run matched cells after a material protocol change. Require behavior, recovery, accessibility and browser parity gates before ranking performance and maintainability. If neither candidate meets approved gates, preserve both results and return narrowed profiles or alternatives to the owner. Thresholds from DB-NFR and the earlier benchmark plan remain provisional.

## Migration Plan

The benchmark would have an isolated build and results lifecycle. Preserve approved fixture manifests and raw evidence, and remove or retain experimental work according to a later decision. The proposal modifies only the evaluation delta. It creates no production migration or rollout.

## Open Questions

Device access for the approved categories, exact required browser version floors, optional renderer eligibility, budget, host/runner permissions, metrics and tolerance approval remain open. The owner has authorized benchmark-only implementation and dependency installation. Any eventual framework selection still requires separate approval.
