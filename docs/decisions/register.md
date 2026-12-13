# Product and architecture decisions

The confirmed scope and explicitly approved product behaviors are recorded below. Remaining portions of partially approved decisions require review. Record alternatives, trade-offs, evidence, owner and approval date for each proposed decision.

| ID | Decision | Status |
|---|---|---|
| DB-D01 | Hybrid product scope and digital MVP with paper companion | APPROVED |
| DB-D02 | All age groups | CONFIRMED |
| DB-D03 | Responsive web with PWA capability | APPROVED |
| DB-D04 | Offline guest MVP, authored learning and connected milestone sequencing | PARTIAL |
| DB-D05 | React with TypeScript and Canvas 2D and Flutter Web benchmark candidates | PARTIAL |
| DB-D06 | Native iOS and Android outside current scope | CONFIRMED (follows DB-D03) |
| DB-D07 | Renderer selection follows benchmark evidence | PARTIAL |
| DB-D08 | Modular monorepo, pnpm candidate | PROPOSED |
| DB-D09 | Offline-first after provisioning and compatible updates | APPROVED |
| DB-D10 | Editable project backup and restore; package format open | PARTIAL |
| DB-D11 | Single writer and transactional revisions; storage and coordination mechanism open | PARTIAL |
| DB-D12 | FastAPI future backend | PROPOSED |
| DB-D13 | PostgreSQL future database | PROPOSED |
| DB-D14 | Guest-first MVP; later identity model open | PARTIAL |
| DB-D15 | Provider-independent AI gateway | PROPOSED |
| DB-D16 | Local artwork by default for guest MVP | APPROVED |
| DB-D17 | Separate age-aware policy and UI modes | PROPOSED |
| DB-D18 | Manual self-hosted CI; local reports where appropriate | PROPOSED |
| DB-D19 | Physical-device evaluation before architecture selection; other gates open | PARTIAL |
| DB-D20 | Free core and optional premium services | PROPOSED |
| DB-D21 | Defer public galleries and social features beyond MVP | APPROVED |
| DB-D22 | Defer live collaboration across devices; future scope open | PARTIAL |

Architecture exploration must additionally resolve supported browser/device matrix, brush semantics, storage eviction handling, import limits, content licensing, PWA update policy, test profiles, accessibility scope and online child-safety review. Do not infer approval from inclusion in a document.

## Documentation merge conflicts

The nested documents indexed in the [README](../../README.md) are the current planning baseline. The flat planning drafts in `docs/` retain earlier rationale and requirement IDs for reference. The entries below identify conflicts and decisions still needed before an affected change can be applied.

| Topic | Earlier material and web baseline | Disposition |
| --- | --- | --- |
| Audience and workflow | Paper-first coaching for ages 6–12 in OpenSpec, child-primary digital creation in the flat drafts, and hybrid creation for all ages in the web baseline | User confirmed the hybrid, all-ages direction. Review paper activities, age-aware controls, and which existing scenarios carry forward. |
| Platform and setup | OpenSpec plans mobile and browser delivery, the flat drafts propose native mobile, and the web package describes itself as an uninitialized planning baseline | Web-only scope is confirmed and this workspace already has OpenSpec. Existing change/configuration reconciliation remains pending. |
| Technology | Existing OpenSpec favors Expo/React Native Web and cloud services, the flat drafts favor mobile Flutter, and the web proposal favors React/Canvas 2D with a Flutter Web comparison | DB-D05 and DB-D07 stay proposed. Benchmark candidates and confirm approval. |
| AI and accounts | Existing guided core assumes cloud AI, accounts and sync. The web proposal places them after a guest MVP | AI belongs to the confirmed concept. MVP sequencing, providers, account model, and consent design remain open. |
| Persistence and offline | Mobile private files versus IndexedDB, first launch offline versus after web provisioning, and conflicting editable transfer milestones | Resolve DB-D09–DB-D11 with browser storage and migration evidence, including quota and eviction behavior. |
| Content and controls | Earlier catalog and audio proposals differ from the web catalog and voice-guidance priority. Pressure sensitivity, editable packages, and undo limits differ by draft | Review catalog size, offline audio, tracing, stylus tiers, format milestones, and test targets. The 50 and 100 undo targets are proposals from different baselines. |
| Automation and release | OpenSpec validation exists and the web package proposes manual CI and runner conventions | Retain validation commands. Runner model, application build/test commands, and quantitative acceptance gates depend on future approval. |

## Phase 0 review queue

This queue records the pre-authorization review. See the approval ledger below for current outcomes. The product owner owns scope and approval. Reviewer roles below identify who should supply evidence and remain unassigned.

| Decisions | Recommended for review | Alternatives and trade-offs | Evidence and suggested reviewer |
| --- | --- | --- | --- |
| DB-D04, DB-D09 | Provision an offline guest MVP with authored content. Define cold first-visit and update behavior separately. | Online-first simplifies packaging but reduces availability. Cache-on-demand reduces initial transfer but makes offline readiness conditional. | Offline/update fixtures, payload budget and usage research. Product and web platform. |
| DB-D05, DB-D07 | Compare React/TypeScript + Canvas 2D with Flutter Web and keep renderer adapters replaceable. | Flutter offers Dart-rendered consistency with a different web semantics and runtime profile. SVG fits authored diagrams, and worker/GPU paths add complexity. | Matched benchmark, device input, accessibility and memory results. Web platform and QA. |
| DB-D08 | Start with a single web workspace and clear internal module boundaries. Introduce a monorepo and select a package manager when a second consumer needs it. | A monorepo up front makes sharing explicit and increases setup and release coupling. | Dependency map, anticipated consumers and CI footprint. Engineering. |
| DB-D10, DB-D11 | Prototype transactional browser storage and a bounded editable backup format before freezing the contract. | ZIP handles multiple binary assets but increases validation. Single-file serialization is easier to inspect and can inflate asset payloads. Filesystem-backed storage needs target-browser and worker-path evidence. | Low-storage, upgrade, corrupt file and multi-tab tests. Data and QA. |
| DB-D12, DB-D13 | Defer backend/database selection to the connected requirements. | FastAPI/PostgreSQL may fit ownership and relational data, while a managed service or smaller service stack changes operating cost and portability. | Data/query model, operational staffing, retention and vendor evaluation. Backend and privacy. |
| DB-D14, DB-D16 | Guest access and artwork local by default. Add identity only for approved connected capabilities. | Mandatory identity simplifies sync and ownership but introduces onboarding, consent and service dependencies. | Shared-browser study, export recovery and identity consent data flow. Product and privacy. |
| DB-D15, DB-D17 | Gate optional AI behind a provider-independent server policy. Separate experience presets from online authorization. | Authored guidance gives stable outcomes. Limited local inference changes device load. A cloud provider adds data and cost considerations. | Launch-market review, output-quality and safety protocol, quotas, deletion and telemetry review. Privacy and service engineering. |
| DB-D18, DB-D19 | Use reviewed CI with reproducible evidence, approved runner access and a real-browser acceptance matrix. | Hosted validation reduces runner maintenance. Controlled physical or self-hosted devices improve Safari and pen coverage with additional isolation requirements. | Runner ownership, retention and threat review, reproducible logs and manual device evidence. QA and infrastructure. |
| DB-D20 | Evaluate free core with optional purchases after early usage research. | One-time content has simple value framing. Subscriptions need ongoing value and billing support. School plans need additional administration and privacy reviews. | Willingness-to-pay, costs and purchase/entitlement requirements. Product and privacy. |
| DB-D21, DB-D22 | Defer public social and live collaboration. | Private share and asynchronous export support feedback with fewer access and conflict mechanisms. Live collaboration adds concurrency and moderation. | Moderation, ownership, revocation and offline conflict plan. Product and security. |

Additional open decisions span browser/version floors, installed-web parity, supported languages, experience-mode defaults, launch catalog and rights, read-aloud priority, brush and eraser semantics, import scope, session history budget, local retention and recovery, update and rollback policy, quantitative acceptance thresholds, launch jurisdictions, and when AI enters the release train. Review these against the [exploration findings](../architecture/exploration-report.md) before drafting an implementation brief. Detailed recommendations beyond the approved outcomes remain open.

## Phase 0A owner review

The [product review](phase-0-product-review.md) maps the recommended MVP policies to the canonical IDs above. DB-D04 covers authored lessons and post-MVP sequencing for AI and sync. DB-D09 covers provisioned offline use and update compatibility. DB-D10 covers editable file backup and restore. DB-D11 covers single-writer policy, atomic persistence and revision validation. The owner subsequently approved paper learning as a companion activity under DB-D01 and DB-D04. The ledger records the applicable approval scope. DB-D05 and DB-D07 await benchmark evidence. [Phase 0 exit gates](../roadmap/phase-0-exit-gates.md)


## Product foundation approval ledger

Source for each row is the product-owner authorization in the current Draw Buddy Product Foundation proposal request, section 5, identified by its APPROVAL label. The authorization gives no separate signature or dated approval record. Existing canonical IDs remain the decision keys. APPROVED settles the stated product outcome, PARTIAL leaves the unapproved portions open, and PROPOSED conveys no approval. DB-D02 and DB-D06 retain confirmed scope. DB-D15 stays proposed because milestone approval does not settle the provider or gateway decision. Feature details and quantitative targets retain their review status.

| Approval source | Canonical decisions | Approved outcome and scope | Affected requirements | Scenarios | Dependencies | Remaining decisions |
| --- | --- | --- | --- | --- | --- | --- |
| APPROVAL-01 | DB-D01 | Digital drawing, guided learning, coloring and tracing are MVP scope | DB-FR-101, DB-FR-203, DB-FR-301–303 | DB-AS-002, DB-AS-012, DB-AS-015 | Content and supported input envelope | Brush scope, catalog, layout |
| APPROVAL-02 | DB-D03, DB-D06 | Responsive desktop, tablet and mobile web with PWA capability. Native apps outside scope | DB-FR-001, DB-FR-005, DB-NFR-012 | DB-AS-009, DB-AS-022, DB-AS-024 | Supported browser matrix | Browser floors, installation affordances |
| APPROVAL-03 | DB-D14, DB-D16 | Core MVP requires no account, registration or authentication | DB-FR-002, DB-SEC-001 | DB-AS-001, DB-AS-020, DB-AS-028 | Local data and hosting review | Future identity and age-related policy |
| APPROVAL-04 | DB-D04, DB-D09 | Core works offline after complete application and content provisioning | DB-FR-005, DB-NFR-010 | DB-AS-009, DB-AS-020, DB-AS-024 | Complete compatible shell and starter content | Cache strategy and storage persistence |
| APPROVAL-05 | DB-D04, DB-D01 | Authored, validated, versioned lessons and activities. Generated lessons outside MVP | DB-FR-201–206, DB-FR-301–303, DB-FR-402, DB-FR-601 | DB-AS-012, DB-AS-013, DB-AS-015, DB-AS-026 | Rights, editorial and asset review | Catalog size and offline read-aloud scope |
| APPROVAL-06 | DB-D10, DB-D11, DB-D16 | Editable local projects, autosave, native project backup, import and restore | DB-FR-111, DB-FR-501–506, DB-SEC-003 | DB-AS-007, DB-AS-008, DB-AS-011, DB-AS-016, DB-AS-027, DB-AS-029, DB-AS-030 | Project lifecycle and browser downloads | Format, schema, validation limits and store type |
| APPROVAL-07 | DB-D01, DB-D04 | Paper learning is complementary to digital drawing | DB-FR-201–203; paper crosswalk | DB-AS-012, DB-AS-035 | Authored companion content | Catalog size and printable worksheets priority |
| APPROVAL-08 | DB-D11 | One writer per project within cooperating shared local contexts. No silent overwrite | DB-FR-111, DB-FR-501, DB-NFR-016 | DB-AS-025, DB-AS-031, DB-AS-032 | Supported storage scope and recoverable handoff | Browser arbitration and fallback |
| APPROVAL-09 | DB-D11, DB-D19 | Atomic persistence with revision checks and failure recovery | DB-FR-111, DB-FR-501–502, DB-NFR-009, DB-NFR-016 | DB-AS-007, DB-AS-017, DB-AS-025, DB-AS-029, DB-AS-032 | Asset and revision integrity | Durability behavior, retention, storage mechanism |
| APPROVAL-10 | DB-D09, DB-D10, DB-D11 | Compatible app and content updates preserve unsaved edits and prevent incompatible activation | DB-FR-005, DB-FR-206, DB-FR-502, DB-NFR-009, DB-NFR-016 | DB-AS-024, DB-AS-025, DB-AS-033, DB-AS-034 | Schema, worker protocol and content compatibility | Update timing, migration and retention mechanics |
| APPROVAL-11 | DB-D04, DB-D15 | AI assistance requires its own milestone after MVP acceptance | DB-FR-309, DB-FR-401–412, DB-SEC-008–009 | DB-AS-012, DB-AS-020, DB-AS-026, DB-AS-028 | MVP acceptance, safety and privacy approval for service | Gateway, provider, quotas and exact sequencing |
| APPROVAL-12 | DB-D04, DB-D21, DB-D22 | Cloud sync, public galleries and social features deferred beyond MVP | DB-FR-009, DB-FR-511–513, DB-SEC-010 | DB-AS-020, DB-AS-028, DB-AS-031 | Identity, access, consent and moderation review for later scope | Cloud design and social/collaboration roadmap |
| APPROVAL-13 | DB-D05, DB-D07, DB-D19 | Keep React/TypeScript/Canvas 2D and Flutter Web as candidates until equivalent approved physical workloads are evaluated | DB-NFR-001–008, DB-NFR-011–015 | DB-AS-018, DB-AS-019 | Separate benchmark authorization and approved devices | Framework, renderer, test budgets and CI |


## Reference device approval

The product owner's Architecture Benchmark Reference Device Approval request approves the [reference matrix](../testing/architecture-benchmark-plan.md#approved-reference-device-matrix) under **DB-D19**, subject to physical availability. Apply all eleven device-browser pairings to both candidates under **DB-D05** and **DB-D07**. The approval covers reference categories and browser coverage, not prototype execution, hardware access, release-support floors, performance thresholds, weighted evaluation or framework selection. DB-D05, DB-D07 and DB-D19 retain their partial status.

The owner's **Record Reference Device Availability** request records all seven hosts as owner-indicated **AVAILABLE** under DB-D19. The eleven browser pairings and 22 comparison cells are unchanged. Physical runtime access and host evidence are tracked separately. Apple Pencil availability remains **UNVERIFIED**. [Device coverage and evidence inventory](../../benchmarks/results/device-coverage.json)

DB-D19 portable inventory uses the existing approved roles and separates reported browser capability and observed hardware from verified runtime access. Imported evidence retains source bytes and provenance. [Desktop and mobile collection procedure](../../benchmarks/README.md#collect-physical-reference-device-preflight)

## Comparative benchmark target approval

The owner's **Architecture Benchmark Device and Performance Approval** request, sections 1–2, reaffirms the [11 physical device/browser pairings](../testing/architecture-benchmark-plan.md#approved-reference-device-matrix) and approves the values below under DB-D19. Both candidates under DB-D05 and DB-D07 must use the same applicable workload and device pairings (22 core cells). All three decisions remain partial. Hardware access and exact environment details remain unverified. [Measurement protocol and aggregation](../testing/architecture-benchmark-plan.md#measurement-boundaries)

| Approved comparative value | Existing IDs | Measurement scope |
| --- | --- | --- |
| 60 FPS | DB-D19, DB-NFR-001, DB-AS-018 | Sustained standard drawing fixture on each paired cell |
| P95 strictly < 50 ms | DB-D19, DB-NFR-003, DB-AS-018 | Physical input contact/actuation to first visible ink, separately by applicable input type |
| Cold startup strictly < 3 s | DB-D19, DB-NFR-008, DB-AS-018 | Fresh navigation to usable editor under a matched cold network/cache profile |
| Autosave within 2 s | DB-D19, DB-NFR-006, DB-AS-007, DB-AS-018 | Completed edit to successful transaction and saved acknowledgment |
| 10 measured repetitions | DB-D19, DB-AS-018 | Each applicable performance workload and condition, excluding warm-up and retaining valid failed runs |

This approval governs comparative evaluation only. Production release thresholds, weighted evaluation, preregistered implementation details, toolchain/renderer pins, implementation authorization and framework selection remain open. No independent percentile frame-time gate is approved under DB-NFR-002.

## Architecture benchmark apply authorization

The product owner's **OpenSpec Apply — Draw Buddy Architecture Benchmark** request, sections 3 and 8–11, authorizes the two-candidate comparison, isolated prototypes, equivalent fixtures, controlled measurements, weighted evaluation, benchmark-only dependencies, local automation, physical runs where available, and a recommendation for separate selection. DB-D05, DB-D07 and DB-D19 retain PARTIAL status. The seven reference categories and 11 browser pairs apply to both candidates. The five comparative targets remain 60 FPS, physical P95 under 50 ms, cold startup under 3 s, autosave within 2 s and 10 measured repetitions per applicable performance workload. [Applied benchmark authorization and score policy](../../benchmarks/approval.md)


## Benchmark toolchain approval

The owner’s **Record Draw Buddy Benchmark Toolchain Approval** request approves React 19.3.1, TypeScript 5.9.3, Vite 8.3.4, Flutter 3.47.9 and Dart 3.13.7 for the benchmark, conditional on compatibility, provenance and lockfile verification. The local checks passed for the existing release builds. These versions supersede the proposed React 19.2.7 and Flutter 3.50.0 pins for comparison. The matched React DOM 19.3.1 dependency is recorded from the lockfile. [Verification evidence](../../benchmarks/results/resume-evidence.md#owner-approved-benchmark-toolchain)

This records candidate toolchains under DB-D05, preserves renderer evaluation under DB-D07, and fixes build inputs for reproducible evidence under DB-D19. All three decisions remain PARTIAL. Browser compatibility, active renderer identity and optional renderer eligibility still require evidence. No production framework or renderer is selected.


## Benchmark methodology approval

Source: owner's Architecture Benchmark Prerequisite Completion request, section 5. DB-D19 governs methodology; DB-D05 and DB-D07 apply it to both candidates and renderer profiles. Their PARTIAL states remain.

| Approval | Recorded scope |
| --- | --- |
| METHODOLOGY-01 | Three warm-ups, ten measured runs, paired alternation, isolated profiles and controlled conditions |
| METHODOLOGY-02 | Documented median/percentiles, retention of individual results, failures, invalidations and target violations |
| METHODOLOGY-03 | Exact logical drawing, edit, undo/redo, serialization and restore equivalence |
| METHODOLOGY-04 | Independent positive and negative calibration from proposed raster starting values, with final values contingent on evidence |
| METHODOLOGY-05 | Local retention of required benchmark and decision evidence without automatic deletion |
| METHODOLOGY-06 | Complete independent prerequisite checks while preserving prior fixture evidence and runtime blocks |

See [protocol v1](../testing/architecture-benchmark-plan.md#controlled-protocol-v1). Final renderer calibration, architecture selection and production thresholds remain open.

### Matched Safari offset approval

DB-D19 remains partial. The owner approved matched Safari calibration at CSS (0,64) with 512 × 512 drawing geometry, exact-white controls, existing provisional criteria, and preservation of historical evidence. This approval covers `safari-offset-v2` prerequisite capture only. Normative ICC conversion, background allowance, final tolerance and production framework and renderer decisions remain open. [Approval and scope](../../benchmarks/approval.md#owner-approved-matched-safari-offset)

The two v5 Safari sessions qualify the approved offset for the tested MacBook Pro and Safari configuration. The actual provisional raster verdict remains FAIL for both candidates. The [DB-D19 raster policy decision package](../../benchmarks/results/safari-v5-policy-review/decision-package.md) records evidence and proposed dispositions for ICC, background, edge, interior and global acceptance. These policy decisions remain pending.

### Owner-approved RP1–RP6

DB-D19 records the six approved raster rules as `rp-v1`, a compatible measurement protocol v1 extension. DB-D05 and DB-D07 remain partial and apply the rules equally to both candidates. Current Safari FAIL verdicts, scoped Chrome pass, and outstanding full color and physical calibration remain unchanged. [RP1–RP6 approval](../../benchmarks/approval.md#owner-approved-raster-policy-rp1rp6)


## Web-first and native scope amendment

The owner directs macOS Chrome/Safari first, followed by native iPhone and Android. DB-D03/DB-D06 amendment and the DB-D05/DB-D07/DB-D19 sequencing exception are recorded in the [cross-platform proposal](../../openspec/changes/draw-buddy-cross-platform-mvp/proposal.md). Flutter is proposed provisionally based on cross-target code sharing. Explicit approval gates Phase A. Definitive framework and renderer selection and Phase 0 acceptance remain open. Prior approvals and evidence retain their historical scope.

The owner's subsequent **opsx:apply draw-buddy-cross-platform-mvp** invocation authorizes proceeding under the reviewed scope and provisional Flutter direction. DB-D03/DB-D06 govern web-first and native delivery, while DB-D05/DB-D07/DB-D19 retain the definitive selection and comparison gates. The architecture benchmark remains deferred for scoped application development. [Apply record](../../openspec/changes/draw-buddy-cross-platform-mvp/apply-evidence.md)

## AI engine architecture direction

The owner approved AI-D01–AI-D10 as planning constraints and authorized exploration. The proposal and production implementation gates remain open. [AI engine owner approval](ai-engine-owner-approval.md)
