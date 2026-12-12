# Draw Buddy Phase 0 exploration

**Product-owner review draft.** Confirmed scope is hybrid drawing, learning, coloring, tracing and AI-assisted creativity for all ages on desktop, tablet and mobile browsers. Native iOS and Android apps are outside scope. Priorities, technical choices, supported versions and thresholds in this report are proposed.

## Findings for review

1. Start with guest drawing, authored learning, coloring and tracing, and recoverable local projects. Keep AI on the roadmap as an independently approved milestone. The web baseline assumes this sequence, but the owner has yet to approve it.
2. Benchmark a DOM-based React/TypeScript shell and Canvas 2D editor against Flutter Web. Retain framework-independent document semantics and select the stack after testing physical Safari and Android input, accessibility and recovery.
3. Treat browser storage as recoverable under supported conditions. Editable downloads, clear save status and multi-tab conflict handling matter before encouraging users to build a portfolio.
4. Decide launch browsers, the initial licensed catalog, the meaning of each experience mode, accessible lesson alternatives and the MVP editing envelope before estimating delivery.
5. Reconcile the earlier OpenSpec assumptions before implementation. The suggested next change is `draw-buddy-product-foundation`, pending review.

## Workspace and sources reviewed

Reviewed AGENTS.md, README.md, the eight current planning documents and six historical mobile drafts under docs/, and the active change context. OpenSpec CLI 2.3.0 resolves a local spec-driven project with an empty durable capability inventory. Both active changes have proposal, design, spec and task artifacts. Guided drawing core has 0 of 72 tasks checked and skill growth has 0 of 29. The workspace has no Git metadata, so repository status and tracked diffs are unavailable. The workspace inventory contains planning material and no application source or runnable product test harness.

The active configuration assumes paper drawing, children ages 6–12, native and browser delivery, account sync, cloud AI and read-aloud on every instruction. Guided core adds generated photo lessons, check-ins, grids, material guidance and family sharing. Skill growth inherits those dependencies. Preserve reusable scenarios for paced guidance, effort-based feedback, privacy and progress, then decide whether to rework or supersede the old changes. Prior mobile assumptions and requirement IDs remain historical. This review leaves the existing configuration and spec changes in place. [Current conflict register](../decisions/register.md)

## Requirements gaps and conflicts

| Priority to resolve | Gap or competing assumptions | Proposal and acceptance signal |
| --- | --- | --- |
| Foundation | P0 requirements cover responsive browsers but omit minimum versions, private browsing, installed-web-app parity and phone orientation. | Publish a supported device/browser/input matrix. Declare temporary or unsupported modes and verify recovery and local export there. |
| Foundation | DB-FR-108 promises stylus in P0, DB-FR-112 adds pressure in P1 and DB-NFR-015 groups all input. | Define P0 as usable fixed-width pen strokes where standard events work. Make variable width, tilt and enhanced palm handling separately validated capabilities. |
| Foundation | DB-FR-109 and DB-NFR-004/005 leave canvas dimensions, decoded image limits, pixel ratio and memory behavior ambiguous. | Propose one 2048 × 2048 reference document and separate limits for documents, backing stores and imported files. Confirm 4096 × 4096 only with evidence. |
| Foundation | DB-FR-111 promises autosave and DB-NFR-006/009/016 omit multi-tab semantics, migrations and storage loss. | Add revision checks, transactional saves, status reporting, quota recovery and actionable export. Test closing during a save, denial of storage, concurrent edits and incompatible versions. Distinguish transaction recovery from browser or user clearing the origin. |
| Foundation | DB-FR-005 and DB-AS-009 omit initial load failures, update transitions and cached asset completeness. | Define readiness only after the core shell and starter assets are available. When an update fails or encounters unsaved edits, keep the last coherent release available and preserve the project. |
| MVP | DB-FR-102–110 omit brush semantics, coordinate units, precision, protected surfaces and canceled gestures. DB-NFR-007 gives 100 undo steps while the historical draft gives 50. | Specify taps, brush opacity, partial erasure, stable transforms, pen/finger ownership and edit grouping. Start with bounded session history and validate the 100-edit target. |
| MVP | DB-FR-506 and DB-AS-011 put editable transfer in P0. The mobile draft deferred it and the web format is unapproved. DB-FR-307 defers custom templates, leaving ordinary reference image import unclear. | Keep an editable recovery path in the P0 recommendation, subject to format review. Decide whether minimal raster reference import is P0 or authored-overlay-only. Define stable exports, alpha/background policy, metadata handling and decoded limits. |
| MVP | DB-FR-003 promises three modes without mode switching, defaults or shared-device privacy semantics. DB-FR-212 defers voice, while old OpenSpec expects read-aloud everywhere. | Preserve a shared editor and offer reduced controls, guided entry and full controls as presets. Decide whether starter read-aloud is required, with accessible text and keyboard behavior in every mode. |
| MVP | DB-FR-201–206, 301–303 and 601 omit catalog minimum, licensing metadata, step resume and whether tracing is scored. Roadmap lists 90 candidates. | Pilot 6 short lessons, 6 coloring pages and 4 tracing activities across skill levels. Use learner-controlled progression, authored examples and protected guides. No mandatory scoring is recommended. Record author, source, rights, attribution, permitted offline redistribution and accessibility metadata. |
| MVP | DB-NFR-001/002/003/008 omit fixtures, percentiles and timing boundaries. Coverage targets can pass while critical journeys fail. | Separate frame intervals, main-thread work and contact-to-ink. Require browser, recovery and accessibility artifacts independently of coverage. |
| Connected | AI appears in the concept, but P2 priority determines neither first release timing nor allowed data. Roadmap puts AI before the connected platform, although authorization, consent, quotas and deletion may require part of that foundation. | Define an optional text-only trial and its prerequisites before any artwork submission. Move minimum policy and service controls ahead of the AI change if that change is approved. |
| Future | Public sharing, family insights, subscriptions and classrooms lack access, retention, ownership and removal rules. | Review audience and data flows by feature. Validate revocation, entitlement recovery and private access before enabling any connected pilot. |

## Journeys to test with the intended audience

- **Junior.** Open Color & Trace as a guest, choose an illustrated activity, color with a finger, undo one mark, then reopen the result. Use named colors, large controls and plain instructions. When guided action needs a gesture, provide a control alternative. UI mode selection never grants online permissions.
- **Learner.** Choose a lesson by topic and difficulty, see a finished example, follow one step at a time, and resume after closing the browser offline. Progress is tied to a versioned lesson attempt. Offer readable descriptions and consider an offline read-aloud starter set.
- **Creator.** Start a blank document with mouse or pen, change tools by keyboard, zoom and export an image and an editable copy. Check that keyboard focus can leave the canvas, tool settings remain accessible and reference artwork is excluded unless explicitly selected for export.
- **Caregiver or shared device.** Identify where projects live, remove a project and inspect what would be shared. Explicitly disclose that a shared browser profile may expose local drawings to other device users. Clarify whether child-directed external links and exports need an adult action.

## Safety and privacy review

| Boundary | Risk | Proposed response and evidence |
| --- | --- | --- |
| Browser and hosting | Host/CDN logs can receive request metadata even when artwork stays local. Shared profiles, clearing browser data and quota eviction affect confidentiality and recovery. | Map hosting logs and retention. Serve first-party assets over HTTPS, review CSP and third-party requests, avoid analytics by default, and explain storage limits and deletion. Verify with a network capture and storage inventory. |
| Import/export | Malformed or oversized images and archives, unsafe SVG, imported metadata, temporary download objects and unintended references. | Validate decoded dimensions, structure, byte and entry limits before commit. Prefer raster-only starter imports and reject active content. Preview image output, strip source metadata from flattened exports and clear temporary object URLs. Verify with bounded invalid fixtures. |
| Connected access | Consent bypass, horizontal access, unintended artwork upload, stale access after revocation and recovery of deleted data from backups. | Server-enforced ownership and policy checks, explicit payload preview, auditable consent, defined backup expiry and non-content diagnostics. Scope consent by feature, purpose and duration. Test denied credentials, revocation and deletion. |
| AI gateway | Inappropriate output, provider retention, user prompts or document content influencing unsafe responses, leaked credentials and unexpected spend. | Send only reviewed fields, treat inputs and provider results as untrusted, constrain structured outputs, enforce limits and timeouts, filter results before display and keep AI advisory. Budget per user and service with an operational disable switch. Use approved synthetic evaluation sets before real data. |

All-ages positioning requires launch-market and hosting review, including whether the offering legally qualifies as child-directed or mixed audience and what data is collected before age or consent checks. Junior mode is a presentation preference. No compliance determination is made here. [FTC COPPA rule and guidance](https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa)

## Roadmap dependencies and exit evidence

- **Product foundation.** Review the decision register, agree launch audience journeys and minimum browser/input matrix, reconcile legacy assumptions, then authorize a bounded benchmark. The proposal should document candidate release scope and include testing ownership.
- **App shell and drawing engine.** Confirm contracts for input, document coordinates, render parity, browser accessibility and save integration before building dependent editor UI.
- **Persistence then lessons.** Validate project revisioning, migrations, offline readiness and transfer first. Then connect lesson attempts, protected templates and local progress to the same document lifecycle. Start content licensing and authoring review in parallel.
- **Web MVP acceptance.** Require an approved browser matrix, documented unsuccessful flows and evidence for every required scenario. Offline and save recovery, accessibility and content rights are explicit gates.
- **Later phases.** Advanced tools depend on measured render and history headroom. AI depends on policy and budget controls. Connected sync and subscriptions depend on separate identity, consent, recovery and commercial decisions.

The [architecture recommendations](recommendations.md) specify the comparison workload and fallback triggers. The [traceability matrix](../testing/traceability.md) maps all baseline identifiers and records proposed gap scenarios. The [decision register](../decisions/register.md) records alternatives and review evidence. Product tests and benchmarks remain NOT_RUN. This review creates no OpenSpec implementation proposal.
