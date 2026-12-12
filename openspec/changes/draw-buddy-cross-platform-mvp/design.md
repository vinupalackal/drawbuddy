## Context

The owner directs macOS Chrome/Safari first, followed by native iPhone and Android. This is a scope and sequencing change to DB-D03, DB-D06 and the architecture work governed by DB-D05, DB-D07 and DB-D19. Production implementation starts after the owner accepts this proposal and the provisional Flutter direction. The accepted [foundation transition](../archive/2026-12-02-draw-buddy-product-foundation/specification-transition.md) and durable specifications provide the behavior baseline.

## Goals / Non-Goals

- Establish a shared, independently testable Flutter application foundation with platform-specific ports.
- Deliver guest drawing, learning and recovery on Mac web, then on both native platforms.
- Preserve project integrity and all benchmark evidence. Native Flutter support is evaluated as a code-sharing opportunity rather than a benchmark result.
- Leave AI, cloud sync, public social functionality, iPad-specific hardening, additional desktop browser acceptance and definitive architecture selection to their separate gates.

## Decisions

### Provisional Flutter

Use Flutter/Dart provisionally, subject to owner approval. Flutter can share the shell, domain and renderer adapter design across delivery targets. React + Canvas 2D with separate native implementations offers tighter browser integration but adds duplicated UI/input work and a second production toolchain. A shared core with separate native and web presentations offers platform control and greater adapter, packaging and parity cost. Flutter's web accessibility, initial load, browser storage and update semantics remain material risks. If Phase A's integration checks or Phase E's product gates fail, record evidence and bring the trade-off back for owner review. Do not select a renderer, persistence library or state-management library from incomplete evidence.

### Repository and responsibilities

- `app/` holds the Flutter entry point, routing, themes, widgets, and web/iOS/Android host shells. Use a responsive dashboard and route map with adaptive navigation and retained edit state.
- `packages/draw_domain/` holds immutable documents, commands, project metadata, revision expectations, lesson schema and adapter interfaces with no Flutter or OS dependency.
- `packages/drawing_engine/` holds pointer normalization, transforms, stroke smoothing, logical brush/eraser semantics, viewport-independent geometry and reversible commands. Flutter drawing and export implement rendering ports.
- `packages/platform_adapters/` holds implementations for local storage, file selection/delivery, input capability, lifecycle and compatible provisioning. Shared contracts remain platform independent.
- `content/` holds authored, versioned assets, provenance and validation fixtures. Unit and widget tests live with their code; cross-target integration suites and failure fixtures may live under `app/`.
- `benchmarks/` and `openspec/` retain their roles. The existing React and Flutter prototypes are benchmark slices. Consider reusing fixture concepts and verified invariants first. Any code reuse requires review for licenses, deterministic behavior, accessibility, performance, transactional guarantees and production error handling.

### Module and drawing boundaries

Home exposes recently opened local projects and available activities. The studio consumes a document plus input intent and emits reversible domain commands. Pointer samples include logical position, input type, time and available capabilities. Invert pan, zoom and display transforms exactly once; a canceled gesture drops the uncommitted preview. Brushes use logical width, color and opacity. Erase affects editable content and preserves protected guides. Render a layer stack in document order and use fixed semantics for selection, visibility and undo/redo. Bound history/cache by an approved resource policy. Propose consistent MVP layer behavior under DB-FR-115/116; avoid implicitly including advanced blending.

Learn, Coloring, Tracing and Paper Companion use a separate authored lesson schema with versioned assets and optional editable digital attempts. Content Library exposes catalog availability and licensing metadata. Settings owns theme, presentation mode and local preferences. My Projects and Backup and Recovery depend on shared project/file ports. Appearance settings have no permission effect. See the [module acceptance mapping](traceability.md).

### Document and persistence

Propose a versioned editable package with manifest, logical dimensions, ordered layer and stroke operations, required asset metadata and integrity hashes. Exact container format, serialization contract and import limits need review. Use deterministic serialization for the same schema and canonical model. Separate logical document state from cached pixels, thumbnails and native file handles. Undo history behavior in-session is required; serialized undo history needs separate review.

The project port accepts an expected revision and writer generation. Commit the next document, manifest and asset references atomically; acknowledge only after durable commit. If interrupted, recover the last valid revision, quarantine corruption and offer recovery/export. Migrate into a separately validated revision before activation. Invalid, unsupported or oversized imports leave existing data unchanged. Cross-platform backup transfer is explicit and cancellable through local picker/export operations. Image exports are separate.

Browser storage must protect cooperating tabs scoped to the same origin/storage partition, with quota and eviction disclosures plus backup. Native storage uses app-private persistent storage and a transactional adapter, not a cache directory. A shared native project store checks ownership/revision across any cooperating process, window or extension that can write. Suspend may schedule a bounded save where supported; termination need not deliver a lifecycle callback, so ongoing autosave and recoverable atomic writes establish durability. These local guards do not imply cross-device coordination. Persistence and lock implementations remain proposals.

### Lifecycle, accessibility and security

Web PWA provisioning and staged updates retain the prior coherent asset set until the compatibility gate passes and active work is safe. Native packages distribute app assets through approved packaging and may bundle starter content. A successful install alone does not activate an incompatible content/schema combination. Preserve pinned lessons and last-readable projects even when OS binary rollback is unavailable. Native file handoff uses user-selected capabilities and app-private staging. Disclose deletion and local-data risks. Deny automatic artwork upload, unnecessary personal data and secrets. Use bounded file decoding and explicit user-controlled sharing. Test both platforms' actual assistive technology and protect keyboard/focus, text scaling, non-color cues, reduced motion and recoverable failure messaging. Preserve child-safe content controls and permissions independent of interface modes.

## Risks / Trade-offs

- Web performance, browser lifecycle and accessibility may diverge from native Flutter capabilities. Keep Phase E as an actual-browser gate and preserve the deferred benchmark for broader evidence.
- Native termination, OS upgrades and platform picker handling can interrupt writes or transfers. Use adapter contract and physical failure tests.
- Lockfile/runtime compatibility remains unproven for native hosts. See [local toolchain inventory](acceptance.md#toolchain-inventory).
- Moving core layers earlier increases document-model and migration scope. Approve it explicitly and keep the first layer model bounded.
- Remaining choices include OS/browser floors, input tiers, signing and packaging, native dependency installation, archive/schema format, persistence and coordination implementation, renderer and production performance thresholds. [Decision and scenario mapping](traceability.md)
