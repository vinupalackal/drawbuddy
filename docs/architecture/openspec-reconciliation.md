# Phase 0B OpenSpec reconciliation

**Proposed disposition for product-owner review.** The existing OpenSpec changes and configuration remain intact. There are no durable capability specs to modify. This plan maps the draft requirements into potential successor changes and preserves the earlier Phase 0 evidence.

## Conflicts and migration plan

| Existing assumption | Proposed spec difference |
| --- | --- |
| Native iOS and Android plus web, with Expo and native SQLite assumptions | Web-only responsive platform with a browser capability matrix and renderer selection deferred to benchmark evidence. |
| Child-primary paper coach, camera check-ins and family-managed accounts | All-ages digital creation and guided learning, with paper activities as a companion. Carry forward inclusive language, accessibility and relevant child safeguards. |
| Mandatory AI step generation, cloud feedback and sharing | Authored local lessons first. Create separate post-MVP changes for AI, account sync and private sharing after policy review. |
| Offline lesson cache plus server-authoritative progress | Provision shell and starter content, save local editable documents and attempts, validate updates and preserve local recovery. |
| Photo portfolio as creation record and dependence on generated lesson tags | Use stable document IDs, revisions, assets and authored lesson IDs. Skill growth can later consume local attempts without check-in photos. |

After approval, propose `draw-buddy-product-foundation` with the confirmed scope, accepted MVP policies and new behavior scenarios. Review how to reconcile workspace context before applying any successor change. Preserve references to the earlier drafts and require explicit approval for their disposition. Existing draft validation checks syntax. It does not confer acceptance or implementation authority.

RETAIN preserves behavior at a separately approved priority. MODIFY proposes a semantic rewrite. DEFER moves the candidate to a later review. REMOVE omits an incompatible requirement from successor plans while preserving its existing artifact. NEW identifies a missing behavior in the legacy change inventory. Rows in the first inventory match source headings verbatim.

## Existing requirement inventory

Inventory totals are 29 DEFER, 41 MODIFY, 1 REMOVE, 14 RETAIN across 85 existing requirement headings. The candidate list adds seven NEW behavior groups, which are separate from the canonical product requirement count.

### art-styles-and-media

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/art-styles-and-media/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Drawing types catalogue | MODIFY | Curate an authored launch catalog instead of requiring exhaustive coverage. |
| Subject-based drawing types | MODIFY | Keep subject categories and choose starter topics during content review. |
| Style-based drawing types | MODIFY | Keep style labels and scope breadth to validated content. |
| Pattern, lettering and cultural types | DEFER | Schedule expanded cultural, pattern and lettering packs after rights and content review. |
| Coloring and painting media catalogue | MODIFY | Separate digital brushes from optional physical media in the catalog. |
| Medium-specific step order | MODIFY | Author step order per lesson with optional paper notes. |
| Wet media order | DEFER | Carry forward dry-time and wet media guidance for companion content. |
| Dry media order | DEFER | Carry forward dry media sequence for companion lessons. |
| Technique mini-lessons per medium | DEFER | Review technique mini-lessons as authored content packs. |
| Paper and surface guidance | MODIFY | Limit paper and surface guidance to activities using physical materials. |
| Color guidance | MODIFY | Keep named swatches and accessible guidance for digital and paper contexts. |
| Medium safety | RETAIN | Preserve safe age-appropriate handling instructions wherever physical media are offered. |

### child-safety

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/child-safety/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Parent account and consent | DEFER | Reconsider account and verifiable consent with connected features. Guest creation requires neither. |
| Parent gate | MODIFY | Define age-aware boundaries for sensitive online actions and review outbound file controls. Keep ordinary guest settings accessible. |
| No public exposure | RETAIN | Preserve private defaults and prohibition on public exposure for child experiences. |
| Content filtering | MODIFY | Use editorial validation for bundled content and defer server filtering to approved connected paths. |
| Data control and deletion | MODIFY | Offer local project deletion and recovery/export controls. Add account rights and retention when cloud exists. |
| Screen-time friendly | MODIFY | Keep optional pacing and avoid coercive prompts across all age groups. |

### family-sharing

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/family-sharing/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Family circle | DEFER | Family identity and member management depend on approved connected access. |
| Share at any step | DEFER | Private intermediate sharing depends on scoped consent and revocation. |
| Parent approval | DEFER | Approvals apply if connected family sharing is approved. |
| Reactions and suggestions from family | DEFER | Reactions and comments need moderation and access design. |
| Export outside the app | MODIFY | Support explicit browser file export and editable backup. Review age-aware outbound controls separately. |

### grid-drawing

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/grid-drawing/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Square grid overlay | RETAIN | Retain optional square overlay without altering marks or export defaults. |
| Grid size choice | MODIFY | Use viewport-independent document units and preserve physical sizes for paper companions only. |
| Box labels | RETAIN | Preserve optional box labels and accessible identification. |
| Box-by-box mode | DEFER | Review sequential cell zoom as a later learning feature. |
| Draw-the-grid step | DEFER | Offer draw-the-grid instructions only in complementary paper activities. |
| Printable grid sheets | DEFER | Schedule signed-off printable companions after core lessons. |
| Grid display options | RETAIN | Keep reversible display options independent of document artwork. |
| Grid-aware check-in feedback | DEFER | Grid-aware photo analysis depends on a separately approved AI/data milestone. |

### guided-steps

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/guided-steps/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| One step at a time | RETAIN | Keep paced step-by-step emphasis and visible instructions. |
| Animated stroke demo | MODIFY | Provide stroke examples with static reduced-motion equivalents. |
| Finish and advance | MODIFY | Learner controls advancement and can continue without photographs or feedback. |
| Navigation and pausing | MODIFY | Save progress locally against pinned lesson version and document revision. |
| Hands-free and paper-friendly layout | MODIFY | Make paper mode complementary and capability-detect any browser wake or voice features. |
| Accessibility | MODIFY | Keep accessible instructions, non-color cues and keyboard flows. Approve scope of offline audio separately. |

### lesson-generation

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/lesson-generation/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Line-art target | MODIFY | Supply rights-cleared authored line art and defer generation from arbitrary images. |
| Ordered construction steps | MODIFY | Validate authored step order and asset dependencies before provisioning. |
| Kid-friendly instructions | MODIFY | Offer guidance for all ages with clear, age-appropriate language and optional reading supports. |
| Level adaptation | MODIFY | Choose curated difficulty levels instead of mandatory generated personalization. |
| Generation failure handling | DEFER | Analyze generation outage and invalid model responses in a separate AI proposal. |

### materials-guide

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/materials-guide/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Materials checklist before starting | MODIFY | Show tools for the selected activity, with physical materials only for paper companions. |
| Color palette with swatches | RETAIN | Keep named swatches and guidance for choosing colors. |
| My art box and substitutions | DEFER | Defer personal art inventory and substitutions beyond the curated catalog. |
| Material tips | MODIFY | Include authored, medium-specific tips for qualifying companion lessons. |

### platform-support

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/platform-support/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Supported platforms | MODIFY | Require responsive desktop, tablet and mobile browsers. Supersede native app and feature-parity mandates in future drafts. |
| Responsive layouts | RETAIN | Retain responsive layouts and test against web widths and input types. |
| Web photo input | MODIFY | Review scoped local file import first. Camera, paste and drag-drop depend on format and capability decisions. |
| Phone as camera for web and tablet | DEFER | Defer QR camera handoff and network pairing. |
| Keyboard and mouse controls on web | MODIFY | Use accessible keyboard navigation and visible controls. Extensive shortcuts may follow MVP. |
| Cross-device sync | DEFER | Defer sync, accounts and server-authoritative offline queues after MVP. |
| Offline use | MODIFY | Define provisioned offline app shell, creation, lessons, saves and exports with update recovery. |
| Web child safety | MODIFY | Keep web privacy controls. Remove an account sign-in prerequisite from proposed guest scenarios. |

### progress-feedback

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/progress-feedback/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Per-step check-in photo | DEFER | Keep optional photo check-ins for a separately approved privacy and feedback milestone. |
| Compare with target | DEFER | Evaluate comparison quality only with approved processing and authored fallback. |
| Glow and Grow feedback | DEFER | Consider Glow/Grow for later feedback, with age-appropriate advisory language. |
| Feedback is optional and non-blocking | RETAIN | Keep feedback optional and independent of lesson completion. |
| Feedback safety | MODIFY | Validate authored feedback in MVP and carry runtime output checks into future AI. |

### reference-capture

[Source requirements](../../openspec/changes/add-guided-drawing-core/specs/reference-capture/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Photo upload and capture | MODIFY | Scope local browser files and quotas separately from camera and HEIC across devices. |
| Crop and subject focus | DEFER | Review crop and rotate independently from subject inference and background removal. |
| Built-in drawing library | RETAIN | Preserve a browsable offline-ready, rights-cleared lesson catalog. |
| Finished drawing shown first | MODIFY | Show final example, difficulty and session time to learners of any age. |
| Reference photo safety check | DEFER | Defer upload, face handling and moderation until a provider/data policy is approved. |

### art-portfolio

[Source requirements](../../openspec/changes/add-skill-growth/specs/art-portfolio/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Automatic portfolio | MODIFY | Base gallery on local project revisions and optional lesson attempts, avoiding mandatory check-in photos. |
| Before and after | DEFER | Review optional comparisons with local selection first and defer embeddings. |
| Time-lapse and progress book | DEFER | Plan local replay or PDF export without a server or step-photo dependency unless separately approved. |
| Portfolio privacy | MODIFY | Default private within the browser storage context and review any family access separately. |

### creativity-mode

[Source requirements](../../openspec/changes/add-skill-growth/specs/creativity-mode/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Make it your own | RETAIN | Keep authored optional variation prompts at their approved release priority. |
| Finish the doodle and imagination prompts | RETAIN | Keep starter doodles and inclusive imagination activities at their approved priority. |
| Observation drawing | MODIFY | Offer observation exercises without mandatory camera access. Review camera and overlays separately. |
| Comic and story maker | DEFER | Consider comic templates after validating core creative activities. |
| Art appreciation cards | RETAIN | Preserve curated public-domain examples and attribution at the approved priority. |

### daily-practice

[Source requirements](../../openspec/changes/add-skill-growth/specs/daily-practice/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Daily warm-up | MODIFY | Offer authored practice sessions, with weak-skill personalization dependent on a local progress design. |
| Timed quick sketches and memory drawing | RETAIN | Keep optional timed and memory exercises at the approved priority. |
| Gentle streaks | MODIFY | Preserve nonpunitive practice and decide rest-day rules without assuming push notifications. |

### motivation-rewards

[Source requirements](../../openspec/changes/add-skill-growth/specs/motivation-rewards/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Effort badges | MODIFY | Retain effort-based recognition while removing dependence on AI tips or physical media in general. |
| Sticker album | DEFER | Decide sticker rewards after validating the core learning experience. |
| Family artist of the week | DEFER | Family features depend on approved private sharing. Preserve the no-leaderboard principle. |

### parent-insights

[Source requirements](../../openspec/changes/add-skill-growth/specs/parent-insights/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Skill progress report | DEFER | Parent reporting needs profile, access and data retention decisions. |
| Recommendations and assignment | DEFER | Assignments depend on authorized caregiver roles and learner visibility. |
| Printable worksheets | MODIFY | Prefer authored, rights-cleared print companions before generating materials for all skills. |

### skill-path

[Source requirements](../../openspec/changes/add-skill-growth/specs/skill-path/spec.md)

| Existing requirement | Classification | Proposed disposition |
| --- | --- | --- |
| Fundamentals curriculum | MODIFY | Design an all-ages progression with a small authored curriculum before hard-coding the catalog and levels. |
| Skill tags on every lesson | MODIFY | Tag authored lessons and define local practice credit. Generated lesson tagging follows AI approval. |
| Gradual unlocking | REMOVE | Drop the special generated-photo exception and AI difficulty dependency from the proposed progression. Review optional progression separately. |

## New behavior missing from legacy drafts

| Proposed capability | Classification | Proposed spec difference and validation |
| --- | --- | --- |
| Digital canvas, coloring and tracing | NEW | Draw freehand with reversible edits. Protected references and authored tracing and coloring surfaces preserve underlying assets. DB-FR-101–111 and DB-FR-301–303. |
| Guest-first local project lifecycle | NEW | A first-time browser user creates, reopens, edits, renames and deletes without identity. DB-FR-002 and DB-FR-501–504. |
| Editable backup and restore | NEW | Export a self-contained editable backup. Reject invalid backups before writing. Restore as a distinct project. DB-FR-506, DB-AS-029–030. |
| Browser writing and revision integrity | NEW | One writable session per project in a shared storage context. Validate owner and base revision in the same transaction. Preserve the last valid committed revision. DB-NFR-009, DB-NFR-016, DB-AS-031–032. |
| Offline readiness and compatibility | NEW | Mark the release ready after validated provisioning. Keep compatible app and content versions and recover from failed updates. DB-FR-005, DB-NFR-010, DB-AS-033–034. |
| Browser affordances | NEW | Define pen versus pressure support, permission failures, lifecycle and gesture cancellation, aria/focus needs, and capability-based export. DB-FR-001, DB-FR-108, DB-NFR-011/012/015. |
| Versioned authored content validation | NEW | Validate license, accessibility metadata, referenced assets and lesson compatibility. DB-FR-201–206, DB-AS-026 and DB-AS-034. |
