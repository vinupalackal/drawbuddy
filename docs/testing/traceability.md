# Requirement-to-acceptance traceability

The [cross-platform amendment mapping](../../openspec/changes/draw-buddy-cross-platform-mvp/traceability.md) preserves existing IDs and proposes DB-AS-036–045. These scenarios are NOT_RUN and pending scope approval.

**Review draft. All product acceptance and benchmarks are NOT_RUN.** Priorities follow the current [requirements](../product/requirements.md). This matrix augments the baseline [scenarios and NFRs](strategy.md) and [security controls](../security/privacy.md). P1 and Later rows include candidate outcomes for future dedicated scenarios. Evidence denotes a review or CI artifact. Existing IDs retain their meaning. New scenario IDs below are proposed.

## Functional requirements

| Requirement | Priority | Acceptance mapping | Expected observation |
| --- | --- | --- | --- |
| DB-FR-001 Responsive desktop/tablet/phone UI | P0 | DB-AS-019, DB-AS-022 | Toolbar and canvas stay usable on desktop, tablet and phone at approved zoom and orientation. |
| DB-FR-002 Guest access | P0 | DB-AS-001 | Fresh browser profile can create and save without sign-in. |
| DB-FR-003 Junior/Learner/Creator modes | P0 | DB-AS-014, DB-AS-023 | Switch Junior, Learner and Creator while editing. Document and permissions stay consistent. |
| DB-FR-004 Light/dark themes | P0 | DB-AS-022 | Light and dark themes retain tool labels, contrast and visible focus. |
| DB-FR-005 Offline drawing | P0 | DB-AS-009, DB-AS-020, DB-AS-024 | After provisioning, block the network and draw, save, reopen and export. |
| DB-FR-006 Local preferences | P0 | DB-AS-023 | Change a local preference, reload and reset it. |
| DB-FR-007 Keyboard shortcuts | P1 | P1 | Shortcuts work with focus inside the editor and leave text entry and browser navigation usable. |
| DB-FR-008 Localization | P2 | Later | Switch to an approved locale. Layout, fallback strings and lesson assets remain usable. |
| DB-FR-009 Optional accounts | P2 | Later | Guest can opt into identity and decline migration without losing projects. |
| DB-FR-010 Multiple local profiles | P2 | Later | Switch local profiles. Preferences and intended project visibility follow the approved profile policy. |
| DB-FR-101 Freehand canvas | P0 | DB-AS-002 | A tap and a continuous gesture each produce editable marks. |
| DB-FR-102 Pencil/pen/marker/brush | P0 | DB-AS-002, DB-AS-021 | Each preset renders its agreed width and opacity across approved fixtures. |
| DB-FR-103 Brush width | P0 | DB-AS-021 | Width controls clamp at approved limits and announce the selected value. |
| DB-FR-104 Color picker/palettes | P0 | DB-AS-021, DB-AS-019 | Select a named swatch and custom value. Preserve the exact color after reopen. |
| DB-FR-105 Eraser | P0 | DB-AS-006, DB-AS-021 | Erase an editable region while preserving guides and background, then undo. |
| DB-FR-106 Undo/redo | P0 | DB-AS-006 | Undo and redo completed edits in order; a new edit discards redo. |
| DB-FR-107 Zoom/pan | P0 | DB-AS-003, DB-AS-004, DB-AS-021 | Zoom or pan, then draw at a known coordinate. Buttons provide an alternative to gestures. |
| DB-FR-108 Mouse/touch/stylus | P0 | DB-AS-003, DB-AS-004, DB-AS-005 | Draw with mouse, touch and supported stylus. Cancellation releases capture and ends the preview. |
| DB-FR-109 Canvas dimensions | P0 | DB-AS-002, DB-AS-018 | New and reopened documents keep their approved logical width and height at different view sizes. |
| DB-FR-110 Stroke smoothing | P0 | DB-AS-021 | A fixed sample stream yields stable smoothed geometry at different viewport scales. |
| DB-FR-111 Autosave | P0 | DB-AS-007, DB-AS-008, DB-AS-017, DB-AS-025 | Autosave an edit, interrupt a subsequent save and reopen the last acknowledged revision. |
| DB-FR-112 Pressure-sensitive strokes | P1 | P1 | Vary pressure on a supported pen. Fixed-width fallback remains available. |
| DB-FR-113 Fill/gradient | P1 | P1 | Fill a bounded region or set gradient stops. Undo restores the prior pixels. |
| DB-FR-114 Geometric shapes | P1 | P1 | Draw and resize known geometric shapes; export preserves their bounds. |
| DB-FR-115 Layers | P1 | P1 | Create layers and confirm edits target the selected unlocked layer. |
| DB-FR-116 Layer visibility/opacity/reorder | P1 | P1 | Change layer visibility, opacity and order; preview and export composite consistently. |
| DB-FR-117 Selection/transforms | P1 | P1 | Move or scale a selection; unrelated objects stay fixed and undo restores state. |
| DB-FR-118 Symmetry | P1 | P1 | Draw with symmetry enabled; reflected geometry matches the approved axis. |
| DB-FR-119 Custom brush engine | P2 | Later | Custom serialized brush parameters reopen with their original appearance. |
| DB-FR-120 Advanced blending | P2 | Later | Blend mode fixtures match expected composite colors on each supported backend. |
| DB-FR-121 Time-lapse playback | P2 | Later | Replay retained edits in order and stop without modifying the current revision. |
| DB-FR-122 Vector tools | P3 | Later | Edit vector control points and round-trip paths with their geometry preserved. |
| DB-FR-123 Animation | P3 | Later | Reopen an animation with stable frame order and durations. |
| DB-FR-201 Categorized lessons | P0 | DB-AS-012, DB-AS-026 | Filter the provisioned lesson catalog and open an activity without a network. |
| DB-FR-202 Step-by-step visuals | P0 | DB-AS-012, DB-AS-026 | Advance, return and replay step visuals with meaningful textual equivalents. |
| DB-FR-203 Guided practice canvas | P0 | DB-AS-012 | Draw within a guided session without altering the authored lesson. |
| DB-FR-204 Reference overlay | P0 | DB-AS-012, DB-AS-010 | Toggle the overlay. Export excludes it by default. |
| DB-FR-205 Reference opacity | P0 | DB-AS-012 | Change reference opacity without changing artwork opacity. |
| DB-FR-206 Lesson completion tracking | P0 | DB-AS-012, DB-AS-013 | Finish a lesson, reopen and observe its completed state. |
| DB-FR-207 Multiple lesson difficulty levels | P1 | P1 | Choose difficulty and see the corresponding authored steps. |
| DB-FR-208 Hints | P1 | P1 | Request and dismiss a hint without changing progress. |
| DB-FR-209 Grid practice | P1 | P1 | Toggle a practice grid with aligned cells at multiple zoom levels. |
| DB-FR-210 Challenges | P1 | P1 | Complete an approved practice challenge without compulsory publication. |
| DB-FR-211 Personalized learning paths | P2 | Later | In a seeded progress profile, recommendations follow the approved learning rules. |
| DB-FR-212 Voice guidance | P2 | Later | Enable available read-aloud, then pause or replay. Define offline fallback before release. |
| DB-FR-213 Teacher lesson collections | P3 | Later | An authorized teacher can curate a collection with approved visibility. |
| DB-FR-214 Classroom assignments | P3 | Later | Issue an assignment to an authorized class and protect other learners’ records. |
| DB-FR-301 Coloring library | P0 | DB-AS-015, DB-AS-026 | Open and filter provisioned coloring activities and verify content rights. |
| DB-FR-302 Basic shape tracing | P0 | DB-AS-015 | Complete a basic tracing activity using a protected guide. |
| DB-FR-303 Freehand coloring | P0 | DB-AS-015, DB-AS-021 | Color freely and undo without altering template outlines. |
| DB-FR-304 Tap-to-fill | P1 | P1 | Fill a closed area with bounded work. An open area follows the approved feedback behavior. |
| DB-FR-305 Alphabet/number tracing | P1 | P1 | Select and complete authored alphabet or number traces. |
| DB-FR-306 Adjustable tracing difficulty | P1 | P1 | Change tolerance or cue detail and verify the accessible feedback. |
| DB-FR-307 Custom template import | P1 | P1 | Import an approved template locally. An invalid asset leaves the project intact. |
| DB-FR-308 Tracing feedback | P2 | Later | Provide optional neutral tracing feedback without blocking completion. |
| DB-FR-309 AI coloring pages | P2 | Later | An authorized generated coloring page passes schema and safety checks before use. |
| DB-FR-310 Printable worksheets | P2 | Later | Print a worksheet with approved scale, layout and attribution. |
| DB-FR-401 Drawing ideas | P2 | Later | Request bounded ideas and dismiss or retry after service failure without editing the project. |
| DB-FR-402 Step-by-step AI guidance | P2 | Later | Review policy-approved structured suggestions a step at a time. |
| DB-FR-403 Palette suggestions | P2 | Later | Preview a palette. Only accepted colors change the editor palette. |
| DB-FR-404 Sketch analysis with authorization | P2 | Later | Deny artwork upload until authorization is satisfied and the payload is confirmed. |
| DB-FR-405 Constructive feedback | P2 | Later | Reject inappropriate or invalid feedback before it reaches the learner. |
| DB-FR-406 Proportion/alignment feedback | P2 | Later | Return bounded proportion or alignment advice and a fallback for uncertain output. |
| DB-FR-407 Age-appropriate AI | P2 | Later | Apply an approved age policy on the service regardless of UI mode. |
| DB-FR-408 Generated reference images | P3 | Later | Show only approved generated references and require explicit addition to the document. |
| DB-FR-409 Photo-to-tracing | P3 | Later | Validate consent and accept only an approved tracing conversion of the chosen reference. |
| DB-FR-410 Voice AI | P3 | Later | Handle microphone denial and stop audio collection when the user ends the feature. |
| DB-FR-411 Usage/cost limits | P2 | Later | Enforce request and budget limits and recover from timeouts without blocking editing. |
| DB-FR-412 Local inference | P3 | Later | Run an approved model locally and verify no artwork or prompts are transmitted. |
| DB-FR-501 Save editable projects | P0 | DB-AS-007, DB-AS-008 | Save edits, references and logical dimensions as a versioned project. |
| DB-FR-502 Reopen projects | P0 | DB-AS-008, DB-AS-025 | Reopen the committed project after reload, restart and a compatible migration. |
| DB-FR-503 Rename/duplicate/delete | P0 | DB-AS-027 | Rename, duplicate and delete with distinct IDs, correct titles and predictable cleanup. |
| DB-FR-504 Thumbnails | P0 | DB-AS-027 | Thumbnail tracks the committed revision and can be regenerated. |
| DB-FR-505 PNG/JPEG export | P0 | DB-AS-010 | Download valid PNG and JPEG at document dimensions with expected alpha/background and reference handling. |
| DB-FR-506 Editable project import/export | P0 | DB-AS-011, DB-AS-016 | Import an editable copy with equivalent content and a distinct ID; reject invalid input without modifying projects. |
| DB-FR-507 Search/filter | P1 | P1 | Filter and search without mutating stored project data. |
| DB-FR-508 Folders/collections | P1 | P1 | Move or remove collections without unexpected project deletion. |
| DB-FR-509 SVG/PDF export where supported | P1 | P1 | Export usable SVG/PDF on approved browsers with correct size and no active content. |
| DB-FR-510 Version history | P2 | Later | Restore a selected version as a new revision and preserve prior work. |
| DB-FR-511 Cloud backup/sync | P2 | Later | Retry sync after interruption; concurrent versions follow an explicit conflict policy. |
| DB-FR-512 Private sharing | P2 | Later | Share with an authorized recipient and revoke access. |
| DB-FR-513 Collaborative drawing | P3 | Later | Apply concurrent edits according to documented ordering, access and recovery rules. |
| DB-FR-601 Personal learning progress | P0 | DB-AS-013, DB-AS-026 | Complete a lesson and verify local progress is retained after offline restart. |
| DB-FR-602 Achievements | P1 | P1 | Award an approved achievement once and verify accessible presentation. |
| DB-FR-603 Daily challenges | P1 | P1 | Complete a daily challenge without pressure or loss of prior progress on a missed day. |
| DB-FR-604 Skill levels | P1 | P1 | Advance through skill levels according to observable practice criteria. |
| DB-FR-605 Creative goals | P2 | Later | Set, edit and remove a creative goal with an explicit progress reset path. |
| DB-FR-606 Parent-managed progress | P2 | Later | An authorized caregiver can manage progress; unrelated sessions cannot access it. |
| DB-FR-607 Private classroom challenges | P3 | Later | Authorized classroom participants can join an activity; results remain private. |

## Nonfunctional requirements

| Requirement | Verification mapping | Expected observation |
| --- | --- | --- |
| DB-NFR-001 60 FPS on approved reference devices | DB-AS-018 | Measure sustained frame pacing and dropped frames under the agreed 60 Hz workload. |
| DB-NFR-002 16.7 ms frame budget at 60 Hz | DB-AS-018 | Report p95 frame intervals and UI workload against the proposed 16.7 ms budget and agreed timing tolerance. |
| DB-NFR-003 P95 input-to-render under 50 ms | DB-AS-018 | Capture high-speed contact-to-visible-ink samples against the proposed p95 under 50 ms. |
| DB-NFR-004 2048×2048 default canvas | DB-AS-002, DB-AS-018 | Assert default logical canvas is 2048 × 2048 in the candidate profile. |
| DB-NFR-005 4096×4096 extended device-dependent canvas | DB-AS-018 | Before enabling 4096 × 4096, measure stress workload and exercise limits on approved tiers. |
| DB-NFR-006 Autosave within 2 seconds after completed edits | DB-AS-007, DB-AS-018 | Measure completed idle edit to committed revision acknowledgment against 2 seconds. |
| DB-NFR-007 At least 100 undo operations under supported limits | DB-AS-006, DB-AS-018 | Apply, undo and redo 100 candidate edits within the agreed byte cap. |
| DB-NFR-008 Initial load under 3 seconds on defined profile | DB-AS-018, DB-AS-024 | Measure cold navigation to usable editor against 3 seconds under a fixed profile. |
| DB-NFR-009 Recover last committed state | DB-AS-008, DB-AS-017, DB-AS-025 | Restart from a known revision after interruption and compare document and assets. |
| DB-NFR-010 No backend dependency for offline drawing | DB-AS-009, DB-AS-020 | Disable all network and verify provisioned guest core without external services. |
| DB-NFR-011 WCAG 2.2 AA target for applicable UI | DB-AS-019, DB-AS-022 | Audit applicable WCAG 2.2 AA criteria with manual keyboard, zoom and screen-reader evidence. |
| DB-NFR-012 Chrome, Safari, Firefox, Edge on approved versions | DB-AS-018, DB-AS-022 | Run named flows on approved Chrome, Safari, Firefox and Edge versions and form factors. |
| DB-NFR-013 Core line coverage ≥90% | Evidence | Report core line coverage against proposed 90% with agreed coverage exclusions. |
| DB-NFR-014 Frontend line coverage ≥80% | Evidence | Report frontend line coverage against proposed 80% with agreed coverage exclusions. |
| DB-NFR-015 Mouse, touch and compatible stylus | DB-AS-003, DB-AS-004, DB-AS-005 | Validate mouse, touch and physical compatible stylus with capability fallback. |
| DB-NFR-016 Interrupted saves do not corrupt committed state | DB-AS-017, DB-AS-025 | Inject failure during writes and confirm no partial committed document or dangling asset. |

## Security and privacy requirements

| Requirement | Verification mapping | Expected observation |
| --- | --- | --- |
| DB-SEC-001 Local use without personal data collection | DB-AS-001, DB-AS-020, DB-AS-028 | Guest workflow sends no artwork or identifying app telemetry; document hosting log fields. |
| DB-SEC-002 No provider secrets in frontend | DB-AS-028 | Inspect production bundles, asset requests and build environment for exposed provider credentials. |
| DB-SEC-003 Validate file types, sizes, schema and archives | DB-AS-016 | Reject malformed or oversized fixture packages before changing durable state. |
| DB-SEC-004 Enforce ownership on every cloud operation | Later | An unrelated or revoked identity is denied reads, writes and sharing on protected resources. |
| DB-SEC-005 Encrypted transport | DB-AS-028 | Verify HTTPS for hosted assets and approved connected APIs; detect insecure subresources. |
| DB-SEC-006 Account/cloud-data deletion | Later | Verify account deletion, access revocation and the documented backup expiry path. |
| DB-SEC-007 Minimize telemetry; exclude artwork by default | DB-AS-028 | Inspect outbound events and operational logs for artwork or other disallowed fields. |
| DB-SEC-008 Appropriate authorization before AI uploads | Later | Absent, denied or withdrawn authorization prevents artwork from reaching a provider. |
| DB-SEC-009 Age-aware AI and online policy | Later | Unknown or restricted age policy gets the approved safe behavior despite UI mode switching. |
| DB-SEC-010 No public communication for children in MVP | DB-AS-014, DB-AS-028 | Junior session provides no public messaging or community routes in the MVP candidate. |
| DB-SEC-011 Versioned consent and privacy records | Later | Record consent version, scope and withdrawal, with least-privilege access. |
| DB-SEC-012 Service-side quotas and spending controls | Later | Quota enforcement and spending limits hold after repeated requests and retries. |
| DB-SEC-013 Sanitize or reject unsafe SVG | DB-AS-016 | Reject unsafe SVG at the import boundary or verify the approved safe representation. |
| DB-SEC-014 Dependency and vulnerability review | Evidence | Inventory approved dependency versions and review security findings before release. |
| DB-SEC-015 Jurisdiction-specific child privacy assessment before online launch | Evidence | Record launch-market privacy, logging and child-safety review with owner sign-off. |

## Proposed scenarios closing MVP gaps

| Scenario | When | Then | Evidence |
| --- | --- | --- | --- |
| DB-AS-021 Tools and viewport | A user draws, erases, cancels a pointer and edits at several zoom levels and pixel ratios | Coordinates and tool settings are stable, a canceled gesture clears preview and protected content survives | Geometry and command tests, browser interaction traces, tolerant image comparisons |
| DB-AS-022 Responsive and accessible shell | A user opens the editor at approved phone, tablet and desktop sizes with keyboard, screen reader, zoom and reduced motion | Tool controls, dialogs, lesson descriptions and save state remain navigable, focus is visible and alternative controls expose zoom and pan | Physical assistive technology sessions and criterion-level audit |
| DB-AS-023 Modes and preferences | A user switches modes during an edit and then restarts | Artwork remains unchanged, approved preferences persist and mode changes grant no online permissions | Browser E2E |
| DB-AS-024 Provisioning and updates | First provisioning fails or a new release is available with unsaved work and the browser goes offline | Readiness is accurate, the last complete release still works where installed, and update activation preserves saved state and runs compatible assets | Real HTTP deployment transition and offline browser E2E |
| DB-AS-025 Revisions and migrations | Two tabs edit the same base revision while a write or migration fails | Older or competing edits cannot silently overwrite. The last valid revision is recoverable and the UI offers a safe recovery path | Storage integration, multi-tab and physical-browser restart |
| DB-AS-026 Content and lesson versions | The catalog is provisioned, used offline and updated while an attempt exists | Starter assets have rights and accessibility metadata. Attempts remain pinned or migrate according to a documented mapping | Content inventory, offline E2E and version fixtures |
| DB-AS-027 Gallery lifecycle | A saved project is renamed, duplicated or deleted while a thumbnail is stale | Index and project agree, duplicates are independent, and the thumbnail updates or regenerates | Storage and browser E2E |
| DB-AS-028 Hosted privacy and release safety | A tester inspects production-like requests, bundles, data deletion and online entry points | Logs match disclosures, no disallowed transfer or secret appears, and disabled online capabilities are inaccessible | Network capture, build and configuration review, manual deletion check |

## Evidence and release gates

- Unit and property tests cover geometry, smoothing, deterministic commands, history and serialization. Integration tests cover the compositor, storage transactions, migrations, import/export and versioned lesson packs. Browser E2E covers complete workflows, failures and responsive behavior. Use visual comparisons with documented tolerances.
- Run browser automation on approved versions and supplement it with actual Safari, physical pen and touch hardware, and assistive technology. Record browser/OS/device, viewport, input, release identifier, fixture revision, logs, timing traces and relevant accessibility evidence. Use synthetic data. Keep research evidence only under an approved retention plan.
- Keep performance budgets, coverage exclusions, required device combinations, evidence retention and runner choice pending review. Baseline metrics come from the [benchmark plan](../architecture/recommendations.md). Separate a diagnostic measurement from a required gate.
- Release evidence distinguishes PASS, FAIL, BLOCKED and NOT_RUN. Report any waived gate with its approver, scope and expiry. Documentation checks and OpenSpec syntax validation provide no product acceptance evidence.

## Phase 0B risk extensions and count reconciliation

The canonical inventories contain 89 functional, 16 nonfunctional and 15 security requirements, for 120 distinct requirement IDs. The earlier Phase 0 totals match those inventories. The 20 baseline acceptance scenarios and eight Phase 0 additions are scenario IDs rather than requirements. Phase 0B proposes six further scenarios for 34 in total, with no new canonical requirements. The 85 headings in legacy OpenSpec drafts are separate source requirements. They are classified in the [reconciliation inventory](../architecture/openspec-reconciliation.md) and do not add to the canonical product totals.

| Proposed scenarios | Existing requirement linkage | Verification |
| --- | --- | --- |
| DB-AS-029, DB-AS-030 | DB-FR-111, DB-FR-501, DB-FR-502, DB-FR-506, DB-NFR-009, DB-NFR-016, DB-SEC-003 | Failed save, damaged latest revision and origin loss with/without a backup. Assert readable revision and asset integrity. |
| DB-AS-031, DB-AS-032 | DB-FR-111, DB-FR-501, DB-NFR-009, DB-NFR-016 | Multiple tabs, stale writers, suspension and fallback. Assert one accepted writer and no revision overwrite. |
| DB-AS-033, DB-AS-034 | DB-FR-005, DB-FR-206, DB-FR-502, DB-FR-601, DB-NFR-009, DB-NFR-010, DB-NFR-016 | Interrupted rollout and migration, stale clients and pinned lesson versions. Assert coherent release and recoverable documents. |

See [risk mitigation](../architecture/mvp-risk-mitigation.md) for the normative candidate setup, injections and expected recovery for each proposed scenario. All six are NOT_RUN. The [architecture benchmark plan](architecture-benchmark-plan.md) specifies how to evaluate existing metrics with comparable fixtures.

## Product foundation proposal

The [proposal overlay](../../openspec/changes/archive/2026-12-02-draw-buddy-product-foundation/traceability.md) preserves the 120 requirements and refines their mappings to successor capabilities and review tasks. DB-AS-035 is proposed for offline, camera-free paper companion learning, raising the proposal inventory from 34 to 35 scenarios. The earlier counts describe the Phase 0B baseline. All product execution remains NOT_RUN.
