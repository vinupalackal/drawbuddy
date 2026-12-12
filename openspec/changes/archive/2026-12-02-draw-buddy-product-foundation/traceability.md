# Product foundation traceability

The canonical [product inventory](../../../../docs/product/requirements.md), [nonfunctional baseline](../../../../docs/testing/strategy.md) and [security baseline](../../../../docs/security/privacy.md) retain their IDs and statements. This overlay records decision scope, disposition and proposal-review tasks. A scoped approval confirms only the behavior in the [approval ledger](../../../../docs/decisions/register.md). Numeric targets, detailed P0 features, security mechanisms and later features remain proposed except where explicitly covered. All execution is **NOT_RUN**.

The 120 canonical requirement IDs remain 89 functional, 16 nonfunctional and 15 security. The new OpenSpec clauses group and refine behavior from these IDs and explicit approvals. They add no canonical inventory IDs. PWA, paper companion, exclusive editing and compatible updates refine existing rows as referenced in the approval ledger. The scenario count is 35, comprising the 34 existing IDs plus the paper companion scenario DB-AS-035. Future review cases below are scoped to their requirement and do not extend the canonical acceptance inventory.

| Canonical requirement | Source and priority | Milestone | Approval status | Capability | Acceptance reference | Review tasks | Dependency and reconciliation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DB-FR-001 Responsive desktop/tablet/phone UI | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-01, APPROVAL-02; details open | web-application | DB-AS-019, DB-AS-022 | 1.1 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-002 Guest access | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-03; details open | web-application | DB-AS-001 | 1.1 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-003 Junior/Learner/Creator modes | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | web-application | DB-AS-014, DB-AS-023 | 1.1 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-004 Light/dark themes | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | web-application | DB-AS-022 | 1.1 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-005 Offline drawing | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-02, APPROVAL-04, APPROVAL-10; details open | offline-lifecycle, privacy-and-safety | DB-AS-009, DB-AS-020, DB-AS-024, DB-AS-033, DB-AS-034 | 1.2, 5.1, 5.2 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-006 Local preferences | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | web-application | DB-AS-023 | 1.1 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-007 Keyboard shortcuts | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-007](#review-case-db-fr-007) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-008 Localization | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-008](#review-case-db-fr-008) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-009 Optional accounts | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-12; details open | Out of MVP deltas | [Review case DB-FR-009](#review-case-db-fr-009) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-010 Multiple local profiles | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-010](#review-case-db-fr-010) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-101 Freehand canvas | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-01; details open | drawing-workspace | DB-AS-002 | 1.1 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-102 Pencil/pen/marker/brush | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | drawing-workspace | DB-AS-002, DB-AS-021 | 1.1 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-103 Brush width | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | drawing-workspace | DB-AS-021 | 1.1 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-104 Color picker/palettes | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | drawing-workspace, web-application | DB-AS-019, DB-AS-021 | 1.1 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-105 Eraser | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | drawing-workspace | DB-AS-006, DB-AS-021 | 1.1 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-106 Undo/redo | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | drawing-workspace | DB-AS-006 | 1.1 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-107 Zoom/pan | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | drawing-workspace | DB-AS-003, DB-AS-004, DB-AS-021 | 1.1 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-108 Mouse/touch/stylus | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | drawing-workspace | DB-AS-003, DB-AS-004, DB-AS-005 | 1.1 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-109 Canvas dimensions | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | architecture-evaluation, drawing-workspace | DB-AS-002, DB-AS-018 | 1.1, 8.3 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-110 Stroke smoothing | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | drawing-workspace | DB-AS-021 | 1.1 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-111 Autosave | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-06, APPROVAL-08, APPROVAL-09; details open | concurrent-editing, local-project-management | DB-AS-007, DB-AS-008, DB-AS-017, DB-AS-025, DB-AS-029, DB-AS-031, DB-AS-032 | 3.1, 3.2, 4.1, 4.2 | Mapped to successor behavior. Requires approved editor and browser envelope. |
| DB-FR-112 Pressure-sensitive strokes | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-112](#review-case-db-fr-112) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-113 Fill/gradient | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-113](#review-case-db-fr-113) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-114 Geometric shapes | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-114](#review-case-db-fr-114) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-115 Layers | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-115](#review-case-db-fr-115) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-116 Layer visibility/opacity/reorder | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-116](#review-case-db-fr-116) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-117 Selection/transforms | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-117](#review-case-db-fr-117) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-118 Symmetry | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-118](#review-case-db-fr-118) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-119 Custom brush engine | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-119](#review-case-db-fr-119) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-120 Advanced blending | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-120](#review-case-db-fr-120) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-121 Time-lapse playback | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-121](#review-case-db-fr-121) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-122 Vector tools | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Proposed | Out of MVP deltas | [Review case DB-FR-122](#review-case-db-fr-122) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-123 Animation | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Proposed | Out of MVP deltas | [Review case DB-FR-123](#review-case-db-fr-123) | 1.2 | Deferred, preserved in backlog. Requires approved editor and browser envelope. |
| DB-FR-201 Categorized lessons | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-05, APPROVAL-07; details open | guided-learning | DB-AS-012, DB-AS-026, DB-AS-035 | 2.1, 2.2 | Mapped to successor behavior. Requires approved content, browser and accessibility scope. |
| DB-FR-202 Step-by-step visuals | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-05, APPROVAL-07; details open | guided-learning | DB-AS-012, DB-AS-026 | 2.1 | Mapped to successor behavior. Requires approved content, browser and accessibility scope. |
| DB-FR-203 Guided practice canvas | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-01, APPROVAL-05, APPROVAL-07; details open | guided-learning | DB-AS-012, DB-AS-035 | 2.1, 2.2 | Mapped to successor behavior. Requires approved content, browser and accessibility scope. |
| DB-FR-204 Reference overlay | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-05; details open | guided-learning, local-project-management | DB-AS-010, DB-AS-012 | 2.1, 3.3 | Mapped to successor behavior. Requires approved content, browser and accessibility scope. |
| DB-FR-205 Reference opacity | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-05; details open | guided-learning | DB-AS-012 | 2.1 | Mapped to successor behavior. Requires approved content, browser and accessibility scope. |
| DB-FR-206 Lesson completion tracking | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-05, APPROVAL-10; details open | guided-learning, offline-lifecycle | DB-AS-012, DB-AS-013, DB-AS-034 | 2.1, 5.2 | Mapped to successor behavior. Requires approved content, browser and accessibility scope. |
| DB-FR-207 Multiple lesson difficulty levels | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-207](#review-case-db-fr-207) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-208 Hints | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-208](#review-case-db-fr-208) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-209 Grid practice | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-209](#review-case-db-fr-209) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-210 Challenges | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-210](#review-case-db-fr-210) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-211 Personalized learning paths | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-211](#review-case-db-fr-211) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-212 Voice guidance | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-212](#review-case-db-fr-212) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-213 Teacher lesson collections | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Proposed | Out of MVP deltas | [Review case DB-FR-213](#review-case-db-fr-213) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-214 Classroom assignments | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Proposed | Out of MVP deltas | [Review case DB-FR-214](#review-case-db-fr-214) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-301 Coloring library | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-01, APPROVAL-05; details open | guided-learning | DB-AS-015, DB-AS-026 | 2.1, 2.2 | Mapped to successor behavior. Requires approved content, browser and accessibility scope. |
| DB-FR-302 Basic shape tracing | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-01, APPROVAL-05; details open | guided-learning | DB-AS-015 | 2.2 | Mapped to successor behavior. Requires approved content, browser and accessibility scope. |
| DB-FR-303 Freehand coloring | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-01, APPROVAL-05; details open | drawing-workspace, guided-learning | DB-AS-015, DB-AS-021 | 1.1, 2.2 | Mapped to successor behavior. Requires approved content, browser and accessibility scope. |
| DB-FR-304 Tap-to-fill | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-304](#review-case-db-fr-304) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-305 Alphabet/number tracing | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-305](#review-case-db-fr-305) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-306 Adjustable tracing difficulty | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-306](#review-case-db-fr-306) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-307 Custom template import | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-307](#review-case-db-fr-307) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-308 Tracing feedback | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-308](#review-case-db-fr-308) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-309 AI coloring pages | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-309](#review-case-db-fr-309) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-310 Printable worksheets | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-310](#review-case-db-fr-310) | 1.2 | Deferred, preserved in backlog. Requires approved content, browser and accessibility scope. |
| DB-FR-401 Drawing ideas | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-401](#review-case-db-fr-401) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-402 Step-by-step AI guidance | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-402](#review-case-db-fr-402) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-403 Palette suggestions | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-403](#review-case-db-fr-403) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-404 Sketch analysis with authorization | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-404](#review-case-db-fr-404) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-405 Constructive feedback | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-405](#review-case-db-fr-405) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-406 Proportion/alignment feedback | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-406](#review-case-db-fr-406) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-407 Age-appropriate AI | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-407](#review-case-db-fr-407) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-408 Generated reference images | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-408](#review-case-db-fr-408) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-409 Photo-to-tracing | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-409](#review-case-db-fr-409) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-410 Voice AI | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-410](#review-case-db-fr-410) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-411 Usage/cost limits | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-411](#review-case-db-fr-411) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-412 Local inference | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Scoped APPROVAL-11; details open | Out of MVP deltas | [Review case DB-FR-412](#review-case-db-fr-412) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-501 Save editable projects | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-06, APPROVAL-08, APPROVAL-09; details open | concurrent-editing, local-project-management | DB-AS-007, DB-AS-008, DB-AS-029, DB-AS-031, DB-AS-032 | 3.1, 3.2, 4.1, 4.2 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-502 Reopen projects | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-06, APPROVAL-09, APPROVAL-10; details open | concurrent-editing, local-project-management, offline-lifecycle | DB-AS-008, DB-AS-025, DB-AS-033, DB-AS-034 | 3.1, 4.1, 5.2 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-503 Rename/duplicate/delete | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | local-project-management | DB-AS-027 | 3.1 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-504 Thumbnails | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | local-project-management | DB-AS-027 | 3.1 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-505 PNG/JPEG export | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Proposed | local-project-management | DB-AS-010 | 3.3 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-506 Editable project import/export | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-06; details open | local-project-management | DB-AS-011, DB-AS-016, DB-AS-030 | 3.3 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-507 Search/filter | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-507](#review-case-db-fr-507) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-508 Folders/collections | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-508](#review-case-db-fr-508) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-509 SVG/PDF export where supported | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-509](#review-case-db-fr-509) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-510 Version history | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-510](#review-case-db-fr-510) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-511 Cloud backup/sync | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-12; details open | Out of MVP deltas | [Review case DB-FR-511](#review-case-db-fr-511) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-512 Private sharing | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Scoped APPROVAL-12; details open | Out of MVP deltas | [Review case DB-FR-512](#review-case-db-fr-512) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-513 Collaborative drawing | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Scoped APPROVAL-12; details open | Out of MVP deltas | [Review case DB-FR-513](#review-case-db-fr-513) | 1.2 | Deferred, preserved in backlog. Approved deferral only. Feature requires separate privacy, access and service review. |
| DB-FR-601 Personal learning progress | [FR baseline](../../../../docs/product/requirements.md) · P0 | MVP | Scoped APPROVAL-05; details open | guided-learning | DB-AS-013, DB-AS-026 | 2.1 | Mapped to successor behavior. Requires approved web release and local lifecycle policy. |
| DB-FR-602 Achievements | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-602](#review-case-db-fr-602) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-603 Daily challenges | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-603](#review-case-db-fr-603) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-604 Skill levels | [FR baseline](../../../../docs/product/requirements.md) · P1 | Post-MVP enhancement | Proposed | Out of MVP deltas | [Review case DB-FR-604](#review-case-db-fr-604) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-605 Creative goals | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-605](#review-case-db-fr-605) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-606 Parent-managed progress | [FR baseline](../../../../docs/product/requirements.md) · P2 | Post-MVP connected/advanced | Proposed | Out of MVP deltas | [Review case DB-FR-606](#review-case-db-fr-606) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-FR-607 Private classroom challenges | [FR baseline](../../../../docs/product/requirements.md) · P3 | Future review | Proposed | Out of MVP deltas | [Review case DB-FR-607](#review-case-db-fr-607) | 1.2 | Deferred, preserved in backlog. Requires approved web release and local lifecycle policy. |
| DB-NFR-001 60 FPS on approved reference devices | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation | DB-AS-018 | 8.3 | Mapped to successor behavior. Approved devices, browser matrix, comparable fixture, refresh measurement and owner threshold approval. |
| DB-NFR-002 16.7 ms frame budget at 60 Hz | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation | DB-AS-018 | 8.3 | Mapped to successor behavior. Approved devices and refresh rate, trace and percentile protocol, owner threshold approval. |
| DB-NFR-003 P95 input-to-render under 50 ms | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation | DB-AS-018 | 8.3 | Mapped to successor behavior. Physical device and pen matrix, high-speed contact-to-display protocol and owner threshold approval. |
| DB-NFR-004 2048×2048 default canvas | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation, drawing-workspace | DB-AS-002, DB-AS-018 | 1.1, 8.3 | Mapped to successor behavior. Benchmark fixture dimensions and later product default approval. |
| DB-NFR-005 4096×4096 extended device-dependent canvas | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Future stress tier | Proposed | Out of MVP deltas | [Review case DB-NFR-005](#review-case-db-nfr-005), DB-AS-018 | 7.3 | Deferred, preserved in backlog. Optional stress workload, supported tiers, architecture headroom and owner approval before promotion. |
| DB-NFR-006 Autosave within 2 seconds after completed edits | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation, local-project-management | DB-AS-007, DB-AS-018 | 3.2, 8.3 | Mapped to successor behavior. Commit timing definition, persistence and physical-browser evidence, owner limit approval. |
| DB-NFR-007 At least 100 undo operations under supported limits | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation, drawing-workspace | DB-AS-006, DB-AS-018 | 1.1, 8.3 | Mapped to successor behavior. History workload and byte envelope, architecture measurements and owner threshold approval. |
| DB-NFR-008 Initial load under 3 seconds on defined profile | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation, offline-lifecycle | DB-AS-018, DB-AS-024 | 5.1, 8.3 | Mapped to successor behavior. Cold network profile, cache and readiness definitions, physical measurements and owner approval. |
| DB-NFR-009 Recover last committed state | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Scoped APPROVAL-09, APPROVAL-10; details open | concurrent-editing, local-project-management, offline-lifecycle | DB-AS-008, DB-AS-017, DB-AS-025, DB-AS-029, DB-AS-030, DB-AS-032, DB-AS-034 | 3.1, 3.2, 3.3, 4.1, 4.2, 5.2 | Mapped to successor behavior. Failure injection, supported browser behavior, revision and asset integrity evidence. |
| DB-NFR-010 No backend dependency for offline drawing | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Scoped APPROVAL-04; details open | offline-lifecycle, privacy-and-safety | DB-AS-009, DB-AS-020 | 1.2, 5.1 | Mapped to successor behavior. Provisioning policy and device/browser offline verification. |
| DB-NFR-011 WCAG 2.2 AA target for applicable UI | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | web-application | DB-AS-019, DB-AS-022 | 1.1 | Mapped to successor behavior. Applicable accessibility criteria, approved browser/AT pairs, manual and physical verification. |
| DB-NFR-012 Chrome, Safari, Firefox, Edge on approved versions | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation, web-application | DB-AS-018, DB-AS-022 | 1.1, 8.3 | Mapped to successor behavior. Approved versions and device combinations, real-browser verification before claiming support. |
| DB-NFR-013 Core line coverage ≥90% | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation | DB-AS-018, [Evidence case DB-NFR-013](#evidence-case-db-nfr-013) | 8.3 | Mapped to successor behavior. Tooling selection, coverage exclusions and owner release-gate approval. |
| DB-NFR-014 Frontend line coverage ≥80% | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | architecture-evaluation | DB-AS-018, [Evidence case DB-NFR-014](#evidence-case-db-nfr-014) | 8.3 | Mapped to successor behavior. Tooling selection, coverage exclusions and owner release-gate approval. |
| DB-NFR-015 Mouse, touch and compatible stylus | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Proposed | drawing-workspace | DB-AS-003, DB-AS-004, DB-AS-005 | 1.1 | Mapped to successor behavior. Approved hardware/browser combinations and physical pen, mouse and touch verification. |
| DB-NFR-016 Interrupted saves do not corrupt committed state | [NFR baseline](../../../../docs/testing/strategy.md) · Proposed target | Benchmark/MVP evidence | Scoped APPROVAL-08, APPROVAL-09; details open | concurrent-editing, local-project-management, offline-lifecycle | DB-AS-017, DB-AS-025, DB-AS-029, DB-AS-031, DB-AS-032, DB-AS-034 | 3.2, 4.1, 4.2, 5.2 | Mapped to successor behavior. Atomic commit and restart fixture evidence on approved browsers. |
| DB-SEC-001 Local use without personal data collection | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | MVP safety review | Scoped APPROVAL-03; details open | privacy-and-safety, web-application | DB-AS-001, DB-AS-020, DB-AS-028 | 1.1, 1.2, 6.1 | Mapped to successor behavior. Requires production-like security and launch-market review. |
| DB-SEC-002 No provider secrets in frontend | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | MVP safety review | Proposed | privacy-and-safety | DB-AS-028 | 6.1 | Mapped to successor behavior. Requires production-like security and launch-market review. |
| DB-SEC-003 Validate file types, sizes, schema and archives | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | MVP safety review | Proposed | local-project-management | DB-AS-016, DB-AS-029, DB-AS-030 | 3.2, 3.3 | Mapped to successor behavior. Requires production-like security and launch-market review. |
| DB-SEC-004 Enforce ownership on every cloud operation | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | Connected review | Proposed | Out of MVP deltas | [Review case DB-SEC-004](#review-case-db-sec-004) | 6.1 | Deferred, preserved in backlog. Requires approved identity, AI/cloud policy, retention and security evidence. |
| DB-SEC-005 Encrypted transport | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | MVP safety review | Proposed | privacy-and-safety | DB-AS-028 | 6.1 | Mapped to successor behavior. Requires production-like security and launch-market review. |
| DB-SEC-006 Account/cloud-data deletion | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | Connected review | Proposed | Out of MVP deltas | [Review case DB-SEC-006](#review-case-db-sec-006) | 6.1 | Deferred, preserved in backlog. Requires approved identity, AI/cloud policy, retention and security evidence. |
| DB-SEC-007 Minimize telemetry; exclude artwork by default | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | MVP safety review | Proposed | privacy-and-safety | DB-AS-028 | 6.1 | Mapped to successor behavior. Requires production-like security and launch-market review. |
| DB-SEC-008 Appropriate authorization before AI uploads | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | Connected review | Proposed | Out of MVP deltas | [Review case DB-SEC-008](#review-case-db-sec-008) | 6.1 | Deferred, preserved in backlog. Requires approved identity, AI/cloud policy, retention and security evidence. |
| DB-SEC-009 Age-aware AI and online policy | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | Connected review | Proposed | Out of MVP deltas | [Review case DB-SEC-009](#review-case-db-sec-009) | 6.1 | Deferred, preserved in backlog. Requires approved identity, AI/cloud policy, retention and security evidence. |
| DB-SEC-010 No public communication for children in MVP | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | MVP safety review | Scoped APPROVAL-12; details open | privacy-and-safety, web-application | DB-AS-014, DB-AS-020, DB-AS-028 | 1.1, 1.2, 6.1 | Mapped to successor behavior. Requires production-like security and launch-market review. |
| DB-SEC-011 Versioned consent and privacy records | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | Connected review | Proposed | Out of MVP deltas | [Review case DB-SEC-011](#review-case-db-sec-011) | 6.1 | Deferred, preserved in backlog. Requires approved identity, AI/cloud policy, retention and security evidence. |
| DB-SEC-012 Service-side quotas and spending controls | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | Connected review | Proposed | Out of MVP deltas | [Review case DB-SEC-012](#review-case-db-sec-012) | 6.1 | Deferred, preserved in backlog. Requires approved identity, AI/cloud policy, retention and security evidence. |
| DB-SEC-013 Sanitize or reject unsafe SVG | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | MVP safety review | Proposed | local-project-management | DB-AS-016 | 3.3 | Mapped to successor behavior. Requires production-like security and launch-market review. |
| DB-SEC-014 Dependency and vulnerability review | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | MVP safety review | Proposed | privacy-and-safety | DB-AS-028, [Evidence case DB-SEC-014](#evidence-case-db-sec-014) | 6.1 | Mapped to successor behavior. Requires production-like security and launch-market review. |
| DB-SEC-015 Jurisdiction-specific child privacy assessment before online launch | [SEC baseline](../../../../docs/security/privacy.md) · Proposed control | MVP safety review | Proposed | privacy-and-safety | DB-AS-028, [Evidence case DB-SEC-015](#evidence-case-db-sec-015) | 6.1 | Mapped to successor behavior. Requires production-like security and launch-market review. |

## Canonical acceptance scenario crosswalk

Existing means the proposed OpenSpec scenario preserves the original objective. Modified means the scenario carries additional guarantees or a clarified recovery path. Every row is pending proposal review.

| Scenario | Classification | Successor capability and requirement | Review task | Execution |
| --- | --- | --- | --- | --- |
| DB-AS-001 | Existing | [web-application / Guest access](specs/web-application/spec.md#scenario-db-as-001-launch-as-guest) | 1.1 | NOT_RUN |
| DB-AS-002 | Existing | [drawing-workspace / Editable canvas](specs/drawing-workspace/spec.md#scenario-db-as-002-create-and-edit-a-drawing) | 1.1 | NOT_RUN |
| DB-AS-003 | Existing | [drawing-workspace / Supported drawing input](specs/drawing-workspace/spec.md#scenario-db-as-003-mouse-stroke) | 1.1 | NOT_RUN |
| DB-AS-004 | Existing | [drawing-workspace / Supported drawing input](specs/drawing-workspace/spec.md#scenario-db-as-004-touch-stroke) | 1.1 | NOT_RUN |
| DB-AS-005 | Existing | [drawing-workspace / Supported drawing input](specs/drawing-workspace/spec.md#scenario-db-as-005-supported-stylus) | 1.1 | NOT_RUN |
| DB-AS-006 | Existing | [drawing-workspace / Undo and redo](specs/drawing-workspace/spec.md#scenario-db-as-006-restore-ordered-edits) | 1.1 | NOT_RUN |
| DB-AS-007 | Existing | [local-project-management / Transactional autosave](specs/local-project-management/spec.md#scenario-db-as-007-acknowledge-a-committed-autosave) | 3.2 | NOT_RUN |
| DB-AS-008 | Existing | [local-project-management / Editable gallery and local deletion](specs/local-project-management/spec.md#scenario-db-as-008-reopen-after-restart) | 3.1 | NOT_RUN |
| DB-AS-009 | Modified | [offline-lifecycle / Provisioned PWA operation](specs/offline-lifecycle/spec.md#scenario-db-as-009-run-offline-after-provisioning) | 5.1 | NOT_RUN |
| DB-AS-010 | Existing | [local-project-management / Flattened image export](specs/local-project-management/spec.md#scenario-db-as-010-export-a-flattened-image) | 3.3 | NOT_RUN |
| DB-AS-011 | Modified | [local-project-management / Editable project backup and restore](specs/local-project-management/spec.md#scenario-db-as-011-round-trip-an-editable-backup) | 3.3 | NOT_RUN |
| DB-AS-012 | Modified | [guided-learning / Guided digital practice](specs/guided-learning/spec.md#scenario-db-as-012-complete-a-guided-lesson) | 2.1 | NOT_RUN |
| DB-AS-013 | Existing | [guided-learning / Local learning progress](specs/guided-learning/spec.md#scenario-db-as-013-resume-a-lesson) | 2.1 | NOT_RUN |
| DB-AS-014 | Existing | [web-application / Experience modes and preferences](specs/web-application/spec.md#scenario-db-as-014-junior-mode) | 1.1 | NOT_RUN |
| DB-AS-015 | Existing | [guided-learning / Coloring and tracing](specs/guided-learning/spec.md#scenario-db-as-015-complete-coloring-and-tracing-activities) | 2.2 | NOT_RUN |
| DB-AS-016 | Modified | [local-project-management / Validate imports and schema compatibility](specs/local-project-management/spec.md#scenario-db-as-016-reject-invalid-or-unsupported-imports) | 3.3 | NOT_RUN |
| DB-AS-017 | Existing | [local-project-management / Transactional autosave](specs/local-project-management/spec.md#scenario-db-as-017-report-interrupted-save) | 3.2 | NOT_RUN |
| DB-AS-018 | Modified | [architecture-evaluation / Evidence before framework selection](specs/architecture-evaluation/spec.md#scenario-db-as-018-compare-approved-physical-workloads) | 8.3 | NOT_RUN |
| DB-AS-019 | Existing | [web-application / Accessible controls](specs/web-application/spec.md#scenario-db-as-019-accessible-core-journeys) | 1.1 | NOT_RUN |
| DB-AS-020 | Modified | [privacy-and-safety / Deferred service boundary](specs/privacy-and-safety/spec.md#scenario-db-as-020-operate-with-external-services-disabled) | 1.2 | NOT_RUN |
| DB-AS-021 | Existing | [drawing-workspace / Tools and viewport](specs/drawing-workspace/spec.md#scenario-db-as-021-tools-and-viewport-invariants) | 1.1 | NOT_RUN |
| DB-AS-022 | Existing | [web-application / Responsive navigation](specs/web-application/spec.md#scenario-db-as-022-responsive-navigation) | 1.1 | NOT_RUN |
| DB-AS-023 | Existing | [web-application / Experience modes and preferences](specs/web-application/spec.md#scenario-db-as-023-persist-local-preferences) | 1.1 | NOT_RUN |
| DB-AS-024 | Modified | [offline-lifecycle / Provisioned PWA operation](specs/offline-lifecycle/spec.md#scenario-db-as-024-report-incomplete-provisioning) | 5.1 | NOT_RUN |
| DB-AS-025 | Modified | [concurrent-editing / Reject invalid writers and recover after termination](specs/concurrent-editing/spec.md#scenario-db-as-025-reject-a-stale-base-revision) | 4.1 | NOT_RUN |
| DB-AS-026 | Modified | [guided-learning / Authored catalog and validation](specs/guided-learning/spec.md#scenario-db-as-026-validate-provisioned-content) | 2.1 | NOT_RUN |
| DB-AS-027 | Existing | [local-project-management / Editable gallery and local deletion](specs/local-project-management/spec.md#scenario-db-as-027-manage-gallery-projects) | 3.1 | NOT_RUN |
| DB-AS-028 | Modified | [privacy-and-safety / Guest data and artwork privacy](specs/privacy-and-safety/spec.md#scenario-db-as-028-verify-privacy-and-hosting-boundaries) | 6.1 | NOT_RUN |
| DB-AS-029 | Modified | [local-project-management / Transactional autosave](specs/local-project-management/spec.md#scenario-db-as-029-recover-a-valid-revision-after-storage-failure) | 3.2 | NOT_RUN |
| DB-AS-030 | Modified | [local-project-management / Editable project backup and restore](specs/local-project-management/spec.md#scenario-db-as-030-restore-after-origin-data-loss) | 3.3 | NOT_RUN |
| DB-AS-031 | Modified | [concurrent-editing / One writable session per project](specs/concurrent-editing/spec.md#scenario-db-as-031-arbitrate-two-open-tabs) | 4.1 | NOT_RUN |
| DB-AS-032 | Modified | [concurrent-editing / Reject invalid writers and recover after termination](specs/concurrent-editing/spec.md#scenario-db-as-032-recover-after-writer-termination) | 4.2 | NOT_RUN |
| DB-AS-033 | Modified | [offline-lifecycle / Compatible staged update](specs/offline-lifecycle/spec.md#scenario-db-as-033-recover-from-interrupted-or-mismatched-update) | 5.2 | NOT_RUN |
| DB-AS-034 | Modified | [offline-lifecycle / Preserve active work during updates](specs/offline-lifecycle/spec.md#scenario-db-as-034-preserve-edits-and-pinned-lessons-through-activation-or-rollback) | 5.2 | NOT_RUN |
| DB-AS-035 | Newly proposed | [guided-learning / Paper companion](specs/guided-learning/spec.md#scenario-db-as-035-follow-a-paper-companion) | 2.2 | NOT_RUN |

## Requirement-scoped review cases

These checks preserve backlog and nonfunctional review coverage without adding canonical DB-AS identifiers or committing deferred features to the MVP. Each case is pending review and NOT_RUN.

### Review case DB-FR-007

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Shortcuts work with focus inside the editor and leave text entry and browser navigation usable.

### Review case DB-FR-008

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Switch to an approved locale. Layout, fallback strings and lesson assets remain usable.

### Review case DB-FR-009

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Guest can opt into identity and decline migration without losing projects.

### Review case DB-FR-010

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Switch local profiles. Preferences and intended project visibility follow the approved profile policy.

### Review case DB-FR-112

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Vary pressure on a supported pen. Fixed-width fallback remains available.

### Review case DB-FR-113

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Fill a bounded region or set gradient stops. Undo restores the prior pixels.

### Review case DB-FR-114

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Draw and resize known geometric shapes; export preserves their bounds.

### Review case DB-FR-115

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Create layers and confirm edits target the selected unlocked layer.

### Review case DB-FR-116

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Change layer visibility, opacity and order; preview and export composite consistently.

### Review case DB-FR-117

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Move or scale a selection; unrelated objects stay fixed and undo restores state.

### Review case DB-FR-118

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Draw with symmetry enabled; reflected geometry matches the approved axis.

### Review case DB-FR-119

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Custom serialized brush parameters reopen with their original appearance.

### Review case DB-FR-120

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Blend mode fixtures match expected composite colors on each supported backend.

### Review case DB-FR-121

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Replay retained edits in order and stop without modifying the current revision.

### Review case DB-FR-122

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Edit vector control points and round-trip paths with their geometry preserved.

### Review case DB-FR-123

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Reopen an animation with stable frame order and durations.

### Review case DB-FR-207

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Choose difficulty and see the corresponding authored steps.

### Review case DB-FR-208

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Request and dismiss a hint without changing progress.

### Review case DB-FR-209

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Toggle a practice grid with aligned cells at multiple zoom levels.

### Review case DB-FR-210

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Complete an approved practice challenge without compulsory publication.

### Review case DB-FR-211

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** In a seeded progress profile, recommendations follow the approved learning rules.

### Review case DB-FR-212

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Enable available read-aloud, then pause or replay. Define offline fallback before release.

### Review case DB-FR-213

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** An authorized teacher can curate a collection with approved visibility.

### Review case DB-FR-214

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Issue an assignment to an authorized class and protect other learners’ records.

### Review case DB-FR-304

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Fill a closed area with bounded work. An open area follows the approved feedback behavior.

### Review case DB-FR-305

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Select and complete authored alphabet or number traces.

### Review case DB-FR-306

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Change tolerance or cue detail and verify the accessible feedback.

### Review case DB-FR-307

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Import an approved template locally. An invalid asset leaves the project intact.

### Review case DB-FR-308

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Provide optional neutral tracing feedback without blocking completion.

### Review case DB-FR-309

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** An authorized generated coloring page passes schema and safety checks before use.

### Review case DB-FR-310

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Print a worksheet with approved scale, layout and attribution.

### Review case DB-FR-401

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Request bounded ideas and dismiss or retry after service failure without editing the project.

### Review case DB-FR-402

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Review policy-approved structured suggestions a step at a time.

### Review case DB-FR-403

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Preview a palette. Only accepted colors change the editor palette.

### Review case DB-FR-404

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Deny artwork upload until authorization is satisfied and the payload is confirmed.

### Review case DB-FR-405

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Reject inappropriate or invalid feedback before it reaches the learner.

### Review case DB-FR-406

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Return bounded proportion or alignment advice and a fallback for uncertain output.

### Review case DB-FR-407

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Apply an approved age policy on the service regardless of UI mode.

### Review case DB-FR-408

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Show only approved generated references and require explicit addition to the document.

### Review case DB-FR-409

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Validate consent and accept only an approved tracing conversion of the chosen reference.

### Review case DB-FR-410

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Handle microphone denial and stop audio collection when the user ends the feature.

### Review case DB-FR-411

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Enforce request and budget limits and recover from timeouts without blocking editing.

### Review case DB-FR-412

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Run an approved model locally and verify no artwork or prompts are transmitted.

### Review case DB-FR-507

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Filter and search without mutating stored project data.

### Review case DB-FR-508

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Move or remove collections without unexpected project deletion.

### Review case DB-FR-509

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Export usable SVG/PDF on approved browsers with correct size and no active content.

### Review case DB-FR-510

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Restore a selected version as a new revision and preserve prior work.

### Review case DB-FR-511

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Retry sync after interruption; concurrent versions follow an explicit conflict policy.

### Review case DB-FR-512

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Share with an authorized recipient and revoke access.

### Review case DB-FR-513

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Apply concurrent edits according to documented ordering, access and recovery rules.

### Review case DB-FR-602

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Award an approved achievement once and verify accessible presentation.

### Review case DB-FR-603

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Complete a daily challenge without pressure or loss of prior progress on a missed day.

### Review case DB-FR-604

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Advance through skill levels according to observable practice criteria.

### Review case DB-FR-605

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Set, edit and remove a creative goal with an explicit progress reset path.

### Review case DB-FR-606

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** An authorized caregiver can manage progress; unrelated sessions cannot access it.

### Review case DB-FR-607

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Authorized classroom participants can join an activity; results remain private.

### Review case DB-NFR-005

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Before enabling 4096 × 4096, measure stress workload and exercise limits on approved tiers.

### Review case DB-SEC-004

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** An unrelated or revoked identity is denied reads, writes and sharing on protected resources.

### Review case DB-SEC-006

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Verify account deletion, access revocation and the documented backup expiry path.

### Review case DB-SEC-008

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Absent, denied or withdrawn authorization prevents artwork from reaching a provider.

### Review case DB-SEC-009

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Unknown or restricted age policy gets the approved safe behavior despite UI mode switching.

### Review case DB-SEC-011

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Record consent version, scope and withdrawal, with least-privilege access.

### Review case DB-SEC-012

- **GIVEN** a later milestone has been approved with representative fixtures and policy settings
- **WHEN** the responsible reviewer exercises the requirement or inspects its required evidence
- **THEN** Quota enforcement and spending limits hold after repeated requests and retries.

### Evidence case DB-NFR-013

- **GIVEN** an approved reviewer and evidence protocol
- **WHEN** the reviewer inspects the applicable release evidence
- **THEN** a core line-coverage report identifies its denominator and exclusions and compares the result with the proposed 90% target.

### Evidence case DB-NFR-014

- **GIVEN** an approved reviewer and evidence protocol
- **WHEN** the reviewer inspects the applicable release evidence
- **THEN** a frontend line-coverage report identifies its denominator and exclusions and compares the result with the proposed 80% target.

### Evidence case DB-SEC-014

- **GIVEN** an approved reviewer and evidence protocol
- **WHEN** the reviewer inspects the applicable release evidence
- **THEN** approved dependency versions and outstanding security findings have a documented review before launch.

### Evidence case DB-SEC-015

- **GIVEN** an approved reviewer and evidence protocol
- **WHEN** the reviewer inspects the applicable release evidence
- **THEN** the owner has a review of launch markets, hosting data and child-privacy requirements before enabling connected processing.
