# Specification acceptance fixtures

These are review artifacts for future execution. They define outcomes and synthetic inputs without choosing file, persistence, renderer or coordination formats. Execution is NOT_RUN.

## Viewport and input

For DB-AS-001–006, DB-AS-014, DB-AS-019 and DB-AS-021–023, use candidate small phone, tablet and desktop viewport roles with reflow, orientation, text zoom and keyboard focus cases. Send a tap and two joined strokes through identity and pan/zoom transforms and compare the same logical points. Exercise mouse, touch, pen with and without optional pressure, canceled input, protected guides and settings reset. Confirm a guest can return to the gallery without registration and a mode change cannot grant online privileges. Candidate devices and exact versions await approval.

## Lesson manifest and version resume

For DB-AS-012, DB-AS-013 and DB-AS-026, use synthetic lesson `shapes-demo` version 1 with two ordered steps, a finished reference, a protected overlay asset, accessible instruction text, provenance and attribution fields, and an explicit approved offline asset list. Bind project `D1`, attempt `A1`, content version 1 and step 2. Supply version 2 with changed step identifiers and a candidate with missing overlay or provenance. After provisioning and disabling connectivity, reopen A1 at the pinned step and verify D1 is still editable. Disallow silent remapping. Reject the incomplete pack from ready status. DB-AS-015 and DB-AS-035 add a protected coloring outline, a basic trace guide, and a paper activity with authored materials and safe instructions. No camera, sign-in or scoring is required to complete them.

## Project lifecycle and recovery oracle

For DB-AS-008 and DB-AS-027, reopen D1 with stable project identity and editable strokes. Duplicate to D2 with a new ID and equivalent content. Rename or delete D1 and verify D2 and its required assets remain. Compare thumbnail revision identifiers or a deterministic rendered observation and verify stale thumbnails regenerate.

For DB-AS-007, DB-AS-017 and DB-AS-029, start from committed R1 with known project and referenced-asset digests. Schedule R2 and interrupt independently before publish, after acknowledged publish, on quota exhaustion and after damaging the latest fixture. A reopen selects only a complete readable valid revision, R1 before publish or R2 after successful commit unless that revision has become invalid or storage was externally erased. The digest set must match the selected head, with no mixed assets or ghost success indicator. On failure, show retry or download when unsaved work survives in memory.

For DB-AS-010, DB-AS-011, DB-AS-016 and DB-AS-030, preserve a good external editable export and expected project data, PNG and JPEG dimensions and protected-reference exclusion. Exercise malformed, incompatible-schema, missing-asset, excessive declared or decoded resource usage and quota-exhausted imports. Build fixtures at, below and above the eventually approved resource limits. Reject before publishing a new project, preserve existing digests and expose the reason. Reprovision after origin clearing and restore to a different project ID. No recovery claim applies to erased origin data without a surviving backup.

## Browser state and lifecycle evidence

For DB-AS-025, DB-AS-031 and DB-AS-032, open R1 in two cooperating contexts sharing the same local storage partition. Transfer control after settling or preserving dirty work, commit R2, then resume the suspended former writer and attempt an R1-based commit. Expected head and asset digests stay at R2. Read-only access, distinct-copy or download recovery remains possible as appropriate. Repeat with a terminated writer and delayed notifications. Separately exercise incompatible coordination support and isolated profiles. Only a verified safe fallback may grant write authority. The browser may suspend or terminate memory-only edits, so verify that the last committed state survives without promising recovery of vanished memory.

For DB-AS-009, DB-AS-024, DB-AS-033 and DB-AS-034, seed coherent release A and a pinned attempt, then interrupt B asset staging, dirty-tab handoff and migration independently. Verify readiness tracks complete provisioning and that incompatible combinations never activate. Inspect release, lesson and document identifiers on retry or rollback. Verify dirty edits survive the update action, old writers cannot publish, and the last readable state or recovery export remains available.

For DB-AS-020 and DB-AS-028, inspect a production-like guest session with all connected routes disabled. Review logging, hosting metadata, deletion disclosure and outbound artifacts. Limits, browser coverage, market privacy and child-specific outbound policy require separate approval and evidence.
