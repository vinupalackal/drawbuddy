# Legacy OpenSpec crosswalk

The source identifier is the original change, capability path and exact requirement heading. Classifications and rationales are preserved from [Phase 0B](../../../../docs/architecture/openspec-reconciliation.md). Each successor link identifies the closest scoped contract. For deferred rows, the scenario verifies only the current boundary or surviving behavior. A future milestone must author its own acceptance cases. No legacy draft is modified.

The REMOVE disposition drops the mandatory generated-photo exception and associated gating rule from the successor. It neither deletes the draft requirement nor pre-approves a later progression strategy. Retained behavior inherits only its approved priority and may require a separate delta where the prior details remain unapproved.

## add-guided-drawing-core / art-styles-and-media

[Original requirement headings](../../add-guided-drawing-core/specs/art-styles-and-media/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Drawing types catalogue | MODIFY. Curate an authored launch catalog instead of requiring exhaustive coverage. | APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | — | Approve catalog breadth, rights, content criteria and schedule |
| Subject-based drawing types | MODIFY. Keep subject categories and choose starter topics during content review. | APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | — | Approve catalog breadth, rights, content criteria and schedule |
| Style-based drawing types | MODIFY. Keep style labels and scope breadth to validated content. | APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | — | Approve catalog breadth, rights, content criteria and schedule |
| Pattern, lettering and cultural types | DEFER. Schedule expanded cultural, pattern and lettering packs after rights and content review. | APPROVAL-05, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | Complementary content expansion | Authorize the later milestone and its requirements |
| Coloring and painting media catalogue | MODIFY. Separate digital brushes from optional physical media in the catalog. | APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Coloring and tracing | DB-AS-015 | — | Review detailed acceptance envelope |
| Medium-specific step order | MODIFY. Author step order per lesson with optional paper notes. | APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | — | Review optional grids, hints, replay and expansion priority beyond guided core |
| Wet media order | DEFER. Carry forward dry-time and wet media guidance for companion content. | APPROVAL-05, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | Complementary content expansion | Authorize the later milestone and its requirements |
| Dry media order | DEFER. Carry forward dry media sequence for companion lessons. | APPROVAL-05, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | Complementary content expansion | Authorize the later milestone and its requirements |
| Technique mini-lessons per medium | DEFER. Review technique mini-lessons as authored content packs. | APPROVAL-05, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | Complementary content expansion | Authorize the later milestone and its requirements |
| Paper and surface guidance | MODIFY. Limit paper and surface guidance to activities using physical materials. | APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | — | Review scope of physical materials, printable content and companion catalog |
| Color guidance | MODIFY. Keep named swatches and accessible guidance for digital and paper contexts. | APPROVAL-05, APPROVAL-07 | [drawing-workspace](specs/drawing-workspace/spec.md) / Tools and viewport | DB-AS-021 | — | Approve tool semantics and scope of proposed P0 details |
| Medium safety | RETAIN. Preserve safe age-appropriate handling instructions wherever physical media are offered. | APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | — | Review scope of physical materials, printable content and companion catalog |

## add-guided-drawing-core / child-safety

[Original requirement headings](../../add-guided-drawing-core/specs/child-safety/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Parent account and consent | DEFER. Reconsider account and verifiable consent with connected features. Guest creation requires neither. | APPROVAL-03, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Connected identity, consent and age policy | Authorize the later milestone and its requirements |
| Parent gate | MODIFY. Define age-aware boundaries for sensitive online actions and review outbound file controls. Keep ordinary guest settings accessible. | APPROVAL-03, APPROVAL-12 | [privacy-and-safety](specs/privacy-and-safety/spec.md) / Guest data and artwork privacy | DB-AS-028 | — | Approve age-aware outbound controls and privacy policy |
| No public exposure | RETAIN. Preserve private defaults and prohibition on public exposure for child experiences. | APPROVAL-03, APPROVAL-12 | [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | — | Separate owner authorization before scheduling connected services |
| Content filtering | MODIFY. Use editorial validation for bundled content and defer server filtering to approved connected paths. | APPROVAL-03, APPROVAL-12 | [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | — | Approve catalog breadth, rights, content criteria and schedule |
| Data control and deletion | MODIFY. Offer local project deletion and recovery/export controls. Add account rights and retention when cloud exists. | APPROVAL-03, APPROVAL-12 | [local-project-management](specs/local-project-management/spec.md) / Editable gallery and local deletion | DB-AS-027 | — | Approve proposed gallery details and project metadata |
| Screen-time friendly | MODIFY. Keep optional pacing and avoid coercive prompts across all age groups. | APPROVAL-03, APPROVAL-12 | [web-application](specs/web-application/spec.md) / Accessible controls | DB-AS-019 | — | Supported assistive technology, offline audio and criteria review |

## add-guided-drawing-core / family-sharing

[Original requirement headings](../../add-guided-drawing-core/specs/family-sharing/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Family circle | DEFER. Family identity and member management depend on approved connected access. | APPROVAL-03, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Private sharing and consent review | Authorize the later milestone and its requirements |
| Share at any step | DEFER. Private intermediate sharing depends on scoped consent and revocation. | APPROVAL-03, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Private sharing and consent review | Authorize the later milestone and its requirements |
| Parent approval | DEFER. Approvals apply if connected family sharing is approved. | APPROVAL-03, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Private sharing and consent review | Authorize the later milestone and its requirements |
| Reactions and suggestions from family | DEFER. Reactions and comments need moderation and access design. | APPROVAL-03, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Private sharing and consent review | Authorize the later milestone and its requirements |
| Export outside the app | MODIFY. Support explicit browser file export and editable backup. Review age-aware outbound controls separately. | APPROVAL-03, APPROVAL-12 | [local-project-management](specs/local-project-management/spec.md) / Flattened image export | DB-AS-010 | — | Approve export policies and age-related outward actions |

## add-guided-drawing-core / grid-drawing

[Original requirement headings](../../add-guided-drawing-core/specs/grid-drawing/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Square grid overlay | RETAIN. Retain optional square overlay without altering marks or export defaults. | APPROVAL-01, APPROVAL-07 | Preserved for a later delta. Related MVP contract in [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | Guided-learning and creative enhancements, priority unchanged | Review optional grids, hints, replay and expansion priority beyond guided core |
| Grid size choice | MODIFY. Use viewport-independent document units and preserve physical sizes for paper companions only. | APPROVAL-01, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | — | Review optional grids, hints, replay and expansion priority beyond guided core |
| Box labels | RETAIN. Preserve optional box labels and accessible identification. | APPROVAL-01, APPROVAL-07 | Preserved for a later delta. Related MVP contract in [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | Guided-learning and creative enhancements, priority unchanged | Review optional grids, hints, replay and expansion priority beyond guided core |
| Box-by-box mode | DEFER. Review sequential cell zoom as a later learning feature. | APPROVAL-01, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | Guided-learning enhancements or approved feedback | Authorize the later milestone and its requirements |
| Draw-the-grid step | DEFER. Offer draw-the-grid instructions only in complementary paper activities. | APPROVAL-01, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | Guided-learning enhancements or approved feedback | Authorize the later milestone and its requirements |
| Printable grid sheets | DEFER. Schedule signed-off printable companions after core lessons. | APPROVAL-01, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | Guided-learning enhancements or approved feedback | Authorize the later milestone and its requirements |
| Grid display options | RETAIN. Keep reversible display options independent of document artwork. | APPROVAL-01, APPROVAL-07 | Preserved for a later delta. Related MVP contract in [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | Guided-learning and creative enhancements, priority unchanged | Review optional grids, hints, replay and expansion priority beyond guided core |
| Grid-aware check-in feedback | DEFER. Grid-aware photo analysis depends on a separately approved AI/data milestone. | APPROVAL-01, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Guided-learning enhancements or approved feedback | Authorize the later milestone and its requirements |

## add-guided-drawing-core / guided-steps

[Original requirement headings](../../add-guided-drawing-core/specs/guided-steps/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| One step at a time | RETAIN. Keep paced step-by-step emphasis and visible instructions. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | — | Review optional grids, hints, replay and expansion priority beyond guided core |
| Animated stroke demo | MODIFY. Provide stroke examples with static reduced-motion equivalents. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | — | Review optional grids, hints, replay and expansion priority beyond guided core |
| Finish and advance | MODIFY. Learner controls advancement and can continue without photographs or feedback. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | — | Review optional grids, hints, replay and expansion priority beyond guided core |
| Navigation and pausing | MODIFY. Save progress locally against pinned lesson version and document revision. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Local learning progress | DB-AS-013 | — | Review practice, progress and rewards detail beyond local resume |
| Hands-free and paper-friendly layout | MODIFY. Make paper mode complementary and capability-detect any browser wake or voice features. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | — | Review scope of physical materials, printable content and companion catalog |
| Accessibility | MODIFY. Keep accessible instructions, non-color cues and keyboard flows. Approve scope of offline audio separately. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | [web-application](specs/web-application/spec.md) / Accessible controls | DB-AS-019 | — | Supported assistive technology, offline audio and criteria review |

## add-guided-drawing-core / lesson-generation

[Original requirement headings](../../add-guided-drawing-core/specs/lesson-generation/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Line-art target | MODIFY. Supply rights-cleared authored line art and defer generation from arbitrary images. | APPROVAL-05, APPROVAL-11 | [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | — | Approve catalog breadth, rights, content criteria and schedule |
| Ordered construction steps | MODIFY. Validate authored step order and asset dependencies before provisioning. | APPROVAL-05, APPROVAL-11 | [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | — | Review optional grids, hints, replay and expansion priority beyond guided core |
| Kid-friendly instructions | MODIFY. Offer guidance for all ages with clear, age-appropriate language and optional reading supports. | APPROVAL-05, APPROVAL-11 | [web-application](specs/web-application/spec.md) / Accessible controls | DB-AS-019 | — | Supported assistive technology, offline audio and criteria review |
| Level adaptation | MODIFY. Choose curated difficulty levels instead of mandatory generated personalization. | APPROVAL-05, APPROVAL-11 | [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | — | Approve catalog breadth, rights, content criteria and schedule |
| Generation failure handling | DEFER. Analyze generation outage and invalid model responses in a separate AI proposal. | APPROVAL-05, APPROVAL-11 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Separate AI milestone | Authorize the later milestone and its requirements |

## add-guided-drawing-core / materials-guide

[Original requirement headings](../../add-guided-drawing-core/specs/materials-guide/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Materials checklist before starting | MODIFY. Show tools for the selected activity, with physical materials only for paper companions. | APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | — | Review scope of physical materials, printable content and companion catalog |
| Color palette with swatches | RETAIN. Keep named swatches and guidance for choosing colors. | APPROVAL-05, APPROVAL-07 | [drawing-workspace](specs/drawing-workspace/spec.md) / Tools and viewport | DB-AS-021 | — | Approve tool semantics and scope of proposed P0 details |
| My art box and substitutions | DEFER. Defer personal art inventory and substitutions beyond the curated catalog. | APPROVAL-05, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | Paper companion content expansion | Authorize the later milestone and its requirements |
| Material tips | MODIFY. Include authored, medium-specific tips for qualifying companion lessons. | APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | — | Review scope of physical materials, printable content and companion catalog |

## add-guided-drawing-core / platform-support

[Original requirement headings](../../add-guided-drawing-core/specs/platform-support/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Supported platforms | MODIFY. Require responsive desktop, tablet and mobile browsers. Supersede native app and feature-parity mandates in future drafts. | APPROVAL-02, APPROVAL-03, APPROVAL-04, APPROVAL-12 | [web-application](specs/web-application/spec.md) / Responsive navigation | DB-AS-022 | — | Approve versions, supported capabilities and accessibility evidence |
| Responsive layouts | RETAIN. Retain responsive layouts and test against web widths and input types. | APPROVAL-02, APPROVAL-03, APPROVAL-04, APPROVAL-12 | [web-application](specs/web-application/spec.md) / Responsive navigation | DB-AS-022 | — | Approve versions, supported capabilities and accessibility evidence |
| Web photo input | MODIFY. Review scoped local file import first. Camera, paste and drag-drop depend on format and capability decisions. | APPROVAL-02, APPROVAL-03, APPROVAL-04, APPROVAL-12 | [local-project-management](specs/local-project-management/spec.md) / Validate imports and schema compatibility | DB-AS-016 | — | Approve file types, limits and capture tools independently of editable backup |
| Phone as camera for web and tablet | DEFER. Defer QR camera handoff and network pairing. | APPROVAL-02, APPROVAL-03, APPROVAL-04, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Connected services or optional browser capture | Authorize the later milestone and its requirements |
| Keyboard and mouse controls on web | MODIFY. Use accessible keyboard navigation and visible controls. Extensive shortcuts may follow MVP. | APPROVAL-02, APPROVAL-03, APPROVAL-04, APPROVAL-12 | [web-application](specs/web-application/spec.md) / Accessible controls | DB-AS-019 | — | Supported assistive technology, offline audio and criteria review |
| Cross-device sync | DEFER. Defer sync, accounts and server-authoritative offline queues after MVP. | APPROVAL-02, APPROVAL-03, APPROVAL-04, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Connected services or optional browser capture | Authorize the later milestone and its requirements |
| Offline use | MODIFY. Define provisioned offline app shell, creation, lessons, saves and exports with update recovery. | APPROVAL-02, APPROVAL-03, APPROVAL-04, APPROVAL-12 | [offline-lifecycle](specs/offline-lifecycle/spec.md) / Provisioned PWA operation | DB-AS-009 | — | Approve offline readiness and browser support envelope |
| Web child safety | MODIFY. Keep web privacy controls. Remove an account sign-in prerequisite from proposed guest scenarios. | APPROVAL-02, APPROVAL-03, APPROVAL-04, APPROVAL-12 | [privacy-and-safety](specs/privacy-and-safety/spec.md) / Guest data and artwork privacy | DB-AS-028 | — | Approve age-aware outbound controls and privacy policy |

## add-guided-drawing-core / progress-feedback

[Original requirement headings](../../add-guided-drawing-core/specs/progress-feedback/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Per-step check-in photo | DEFER. Keep optional photo check-ins for a separately approved privacy and feedback milestone. | APPROVAL-05, APPROVAL-11 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Separate AI and feedback milestone | Authorize the later milestone and its requirements |
| Compare with target | DEFER. Evaluate comparison quality only with approved processing and authored fallback. | APPROVAL-05, APPROVAL-11 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Separate AI and feedback milestone | Authorize the later milestone and its requirements |
| Glow and Grow feedback | DEFER. Consider Glow/Grow for later feedback, with age-appropriate advisory language. | APPROVAL-05, APPROVAL-11 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Separate AI and feedback milestone | Authorize the later milestone and its requirements |
| Feedback is optional and non-blocking | RETAIN. Keep feedback optional and independent of lesson completion. | APPROVAL-05, APPROVAL-11 | [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | — | Review optional grids, hints, replay and expansion priority beyond guided core |
| Feedback safety | MODIFY. Validate authored feedback in MVP and carry runtime output checks into future AI. | APPROVAL-05, APPROVAL-11 | [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | — | Approve catalog breadth, rights, content criteria and schedule |

## add-guided-drawing-core / reference-capture

[Original requirement headings](../../add-guided-drawing-core/specs/reference-capture/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Photo upload and capture | MODIFY. Scope local browser files and quotas separately from camera and HEIC across devices. | APPROVAL-05, APPROVAL-11 | [local-project-management](specs/local-project-management/spec.md) / Validate imports and schema compatibility | DB-AS-016 | — | Approve file types, limits and capture tools independently of editable backup |
| Crop and subject focus | DEFER. Review crop and rotate independently from subject inference and background removal. | APPROVAL-05, APPROVAL-11 | No current requirement for feature. Boundary or related behavior in [local-project-management](specs/local-project-management/spec.md) / Validate imports and schema compatibility | DB-AS-016 | Media tools or separate AI milestone | Authorize the later milestone and its requirements |
| Built-in drawing library | RETAIN. Preserve a browsable offline-ready, rights-cleared lesson catalog. | APPROVAL-05, APPROVAL-11 | [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | — | Approve catalog breadth, rights, content criteria and schedule |
| Finished drawing shown first | MODIFY. Show final example, difficulty and session time to learners of any age. | APPROVAL-05, APPROVAL-11 | [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | — | Review optional grids, hints, replay and expansion priority beyond guided core |
| Reference photo safety check | DEFER. Defer upload, face handling and moderation until a provider/data policy is approved. | APPROVAL-05, APPROVAL-11 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Media tools or separate AI milestone | Authorize the later milestone and its requirements |

## add-skill-growth / art-portfolio

[Original requirement headings](../../add-skill-growth/specs/art-portfolio/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Automatic portfolio | MODIFY. Base gallery on local project revisions and optional lesson attempts, avoiding mandatory check-in photos. | APPROVAL-06, APPROVAL-12 | [local-project-management](specs/local-project-management/spec.md) / Editable gallery and local deletion | DB-AS-027 | — | Approve proposed gallery details and project metadata |
| Before and after | DEFER. Review optional comparisons with local selection first and defer embeddings. | APPROVAL-06, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [local-project-management](specs/local-project-management/spec.md) / Editable gallery and local deletion | DB-AS-027 | Portfolio and export enhancements | Authorize the later milestone and its requirements |
| Time-lapse and progress book | DEFER. Plan local replay or PDF export without a server or step-photo dependency unless separately approved. | APPROVAL-06, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [local-project-management](specs/local-project-management/spec.md) / Editable gallery and local deletion | DB-AS-027 | Portfolio and export enhancements | Authorize the later milestone and its requirements |
| Portfolio privacy | MODIFY. Default private within the browser storage context and review any family access separately. | APPROVAL-06, APPROVAL-12 | [privacy-and-safety](specs/privacy-and-safety/spec.md) / Guest data and artwork privacy | DB-AS-028 | — | Approve age-aware outbound controls and privacy policy |

## add-skill-growth / creativity-mode

[Original requirement headings](../../add-skill-growth/specs/creativity-mode/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Make it your own | RETAIN. Keep authored optional variation prompts at their approved release priority. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | Preserved for a later delta. Related MVP contract in [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | Guided-learning and creative enhancements, priority unchanged | Review optional grids, hints, replay and expansion priority beyond guided core |
| Finish the doodle and imagination prompts | RETAIN. Keep starter doodles and inclusive imagination activities at their approved priority. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | Preserved for a later delta. Related MVP contract in [guided-learning](specs/guided-learning/spec.md) / Coloring and tracing | DB-AS-015 | Guided-learning and creative enhancements, priority unchanged | Review detailed acceptance envelope |
| Observation drawing | MODIFY. Offer observation exercises without mandatory camera access. Review camera and overlays separately. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | — | Review scope of physical materials, printable content and companion catalog |
| Comic and story maker | DEFER. Consider comic templates after validating core creative activities. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Coloring and tracing | DB-AS-015 | Creative content enhancements | Authorize the later milestone and its requirements |
| Art appreciation cards | RETAIN. Preserve curated public-domain examples and attribution at the approved priority. | APPROVAL-01, APPROVAL-05, APPROVAL-07 | Preserved for a later delta. Related MVP contract in [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | Guided-learning and creative enhancements, priority unchanged | Approve catalog breadth, rights, content criteria and schedule |

## add-skill-growth / daily-practice

[Original requirement headings](../../add-skill-growth/specs/daily-practice/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Daily warm-up | MODIFY. Offer authored practice sessions, with weak-skill personalization dependent on a local progress design. | APPROVAL-01, APPROVAL-05 | [guided-learning](specs/guided-learning/spec.md) / Local learning progress | DB-AS-013 | — | Review practice, progress and rewards detail beyond local resume |
| Timed quick sketches and memory drawing | RETAIN. Keep optional timed and memory exercises at the approved priority. | APPROVAL-01, APPROVAL-05 | Preserved for a later delta. Related MVP contract in [guided-learning](specs/guided-learning/spec.md) / Guided digital practice | DB-AS-012 | Guided-learning and creative enhancements, priority unchanged | Review optional grids, hints, replay and expansion priority beyond guided core |
| Gentle streaks | MODIFY. Preserve nonpunitive practice and decide rest-day rules without assuming push notifications. | APPROVAL-01, APPROVAL-05 | [guided-learning](specs/guided-learning/spec.md) / Local learning progress | DB-AS-013 | — | Review practice, progress and rewards detail beyond local resume |

## add-skill-growth / motivation-rewards

[Original requirement headings](../../add-skill-growth/specs/motivation-rewards/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Effort badges | MODIFY. Retain effort-based recognition while removing dependence on AI tips or physical media in general. | APPROVAL-01, APPROVAL-12 | [guided-learning](specs/guided-learning/spec.md) / Local learning progress | DB-AS-013 | — | Review practice, progress and rewards detail beyond local resume |
| Sticker album | DEFER. Decide sticker rewards after validating the core learning experience. | APPROVAL-01, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [guided-learning](specs/guided-learning/spec.md) / Local learning progress | DB-AS-013 | Local rewards or private sharing | Authorize the later milestone and its requirements |
| Family artist of the week | DEFER. Family features depend on approved private sharing. Preserve the no-leaderboard principle. | APPROVAL-01, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Local rewards or private sharing | Authorize the later milestone and its requirements |

## add-skill-growth / parent-insights

[Original requirement headings](../../add-skill-growth/specs/parent-insights/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Skill progress report | DEFER. Parent reporting needs profile, access and data retention decisions. | APPROVAL-03, APPROVAL-07, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Caregiver roles or paper content expansion | Authorize the later milestone and its requirements |
| Recommendations and assignment | DEFER. Assignments depend on authorized caregiver roles and learner visibility. | APPROVAL-03, APPROVAL-07, APPROVAL-12 | No current requirement for feature. Boundary or related behavior in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | Caregiver roles or paper content expansion | Authorize the later milestone and its requirements |
| Printable worksheets | MODIFY. Prefer authored, rights-cleared print companions before generating materials for all skills. | APPROVAL-03, APPROVAL-07, APPROVAL-12 | [guided-learning](specs/guided-learning/spec.md) / Paper companion | DB-AS-035 | — | Review scope of physical materials, printable content and companion catalog |

## add-skill-growth / skill-path

[Original requirement headings](../../add-skill-growth/specs/skill-path/spec.md)

| Original requirement | Disposition and rationale | Related approvals | Successor capability / requirement | Scenario | Deferred milestone | Open review |
| --- | --- | --- | --- | --- | --- | --- |
| Fundamentals curriculum | MODIFY. Design an all-ages progression with a small authored curriculum before hard-coding the catalog and levels. | APPROVAL-05, APPROVAL-11 | [guided-learning](specs/guided-learning/spec.md) / Authored catalog and validation | DB-AS-026 | — | Approve catalog breadth, rights, content criteria and schedule |
| Skill tags on every lesson | MODIFY. Tag authored lessons and define local practice credit. Generated lesson tagging follows AI approval. | APPROVAL-05, APPROVAL-11 | [guided-learning](specs/guided-learning/spec.md) / Local learning progress | DB-AS-013 | — | Review practice, progress and rewards detail beyond local resume |
| Gradual unlocking | REMOVE. Drop the special generated-photo exception and AI difficulty dependency from the proposed progression. Review optional progression separately. | APPROVAL-05, APPROVAL-11 | No successor for generated exception. Boundary in [privacy-and-safety](specs/privacy-and-safety/spec.md) / Deferred service boundary | DB-AS-020 | — | Approve transition and any later local progression policy |

## New behavior groups

| Phase 0B group | Successor capability | Scenarios |
| --- | --- | --- |
| Digital canvas, coloring and tracing | drawing-workspace, guided-learning | DB-AS-002–006, DB-AS-015, DB-AS-021 |
| Guest-first local project lifecycle | web-application, local-project-management | DB-AS-001, DB-AS-008, DB-AS-027 |
| Editable backup and restore | local-project-management | DB-AS-011, DB-AS-016, DB-AS-030 |
| Browser writing and revision integrity | local-project-management, concurrent-editing | DB-AS-007, DB-AS-017, DB-AS-025, DB-AS-029, DB-AS-031, DB-AS-032 |
| Offline readiness and compatibility | offline-lifecycle | DB-AS-009, DB-AS-024, DB-AS-033, DB-AS-034 |
| Browser affordances | web-application, drawing-workspace, local-project-management | DB-AS-003–005, DB-AS-010, DB-AS-019, DB-AS-022 |
| Versioned authored content validation | guided-learning, offline-lifecycle | DB-AS-012, DB-AS-013, DB-AS-026, DB-AS-034 |
