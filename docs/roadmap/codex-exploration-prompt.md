# Codex prompt — Phase 0 exploration

Use the installed OpenSpec exploration skill if present. Work in the existing Draw Buddy repository. Read AGENTS.md and all documents in docs/. Confirm the repository and git status before edits; preserve existing work.

Confirmed product: hybrid drawing, learning, coloring/tracing and optional AI assistance; all ages; web only (responsive desktop/tablet/phone browsers). Native iOS/Android packaging is not part of the current scope.

Operate in exploration and requirements engineering mode only. Do not implement application code, install dependencies, provision services, create credentials, commit or push. Do not initiate an implementation proposal until the exploration review is complete.

1. Inventory current files, OpenSpec configuration and installed skill commands. Identify missing or conflicting documents and distinguish confirmed scope, proposed decisions and assumptions.
2. Review all DB-FR, DB-NFR, DB-SEC, DB-AS and DB-D identifiers; identify gaps, conflicts, dependencies, testability and priority issues. Preserve IDs or record migrations explicitly.
3. Evaluate React/TypeScript/Canvas 2D against Flutter Web and other credible web options. Compare latency, pressure input, touch, accessibility, offline, browser compatibility, memory, testability and deployment. Recommend a bounded benchmark prototype with measurable workloads and reference devices; do not implement it yet.
4. Define independent domain, rendering, input, command history, storage, import/export, lesson, UI and future service boundaries. Explore versioned document and lesson formats, migrations, error handling, offline recovery and security.
5. Define UX journeys for Junior/Learner/Creator, accessible controls and age-aware online restrictions. Review content licensing and proposed lesson scope.
6. Define threat model, privacy/consent requirements, provider abstraction and AI cost/safety gates; keep connected features independent of MVP.
7. Develop requirement-to-acceptance traceability, test matrix, measurable performance targets, CI evidence policy and phase dependencies. Identify blockers rather than marking unexecuted checks PASS.
8. Produce a decision register with options, trade-offs, evidence needed, recommendation and approval status; do not approve decisions on behalf of the owner.

Deliver/update docs/product/vision.md, docs/product/requirements.md, docs/architecture/design.md, docs/architecture/exploration-report.md, docs/decisions/register.md, docs/security/privacy.md, docs/testing/strategy.md, docs/testing/traceability.md, docs/roadmap/development.md and AGENTS.md as warranted. Summarize changes, open decisions, risks, blockers and the next proposed OpenSpec change (`draw-buddy-product-foundation`). Stop for review before implementation.
