# Proposed requirements and acceptance traceability

The owner directs initial macOS Chrome/Safari and subsequent native iPhone/Android delivery. Proposal and provisional architecture approval remain pending. The [accepted requirements](../../../docs/product/requirements.md) and [existing scenarios](../../../docs/testing/traceability.md) retain their IDs and status. The deltas propose ten new scenarios DB-AS-036–045.

| Existing decisions and requirements | Proposed amendment | Scenarios and task groups |
| --- | --- | --- |
| DB-D03, DB-D06, DB-FR-001, DB-NFR-012 | Add native delivery and sequence actual macOS Chrome/Safari first. Keep responsive PWA. Broader browser and iPad validation moves to H. | DB-AS-022, 037–038; 0, 1, 5, 6, 8 |
| DB-D05, DB-D07, DB-D19, DB-NFR-001–008, 011–015 | Add a provisional Flutter development path after owner approval. Retain comparative gates and separate production thresholds. | DB-AS-018, 036; 0, 1, 7, 8 |
| DB-D04, DB-D14, DB-FR-002–006, 201–206, 301–303, 601 | Extend guest access, preferences, learning and offline behavior to native. | DB-AS-001, 009, 012–014, 023–024, 026, 035, 039, 041; 1, 4–6 |
| DB-FR-101–110, 115–116, DB-NFR-004–005, 007, 015 | Share drawing and input transforms. Propose Phase B core layers, visibility, opacity and ordering, previously P1. Advanced tools and pressure dynamics retain prior priorities. | DB-AS-002–006, 021, 043–045; 2 |
| DB-D09–11, DB-FR-005, 111, 501–506, DB-NFR-009–010, 016 | Keep web tab protection. Add native private durable storage, lifecycle protection, and portable backups. | DB-AS-007–009, 011, 016–017, 025, 027, 029–034, 040–042; 3, 5, 6 |
| DB-NFR-011, 015, DB-SEC-001–003, 005, 007, 010, 013–015 | Extend accessibility, safe file handling, minimal data handling and child-safe policy to native. | DB-AS-014, 016, 019, 022, 028, 042, 045; 2, 3, 5–7 |

| Module | Proposed acceptance | Scenario / phase |
| --- | --- | --- |
| Home dashboard | Fresh guest can open recent local work or start an authored activity. | DB-AS-001, 039 / A, E |
| Free Drawing Studio | Strokes, tools, transforms, reversible edits and layers follow the shared document. | DB-AS-043–044 / B |
| Learn to Draw | Versioned authored lessons open offline and progress survives restart. | DB-AS-012–013, 041 / D, F |
| Coloring Studio | Provisioned coloring can be saved as an editable attempt. | DB-AS-010, 039 / D |
| Tracing Studio | Reference stays protected while editable marks and progress persist. | DB-AS-010, 039 / D |
| My Projects | Reopen, rename, duplicate and delete locally with visible outcomes and stale-write protection. | DB-AS-011, 025, 040 / C, F |
| Paper Companion | Open authored paper activities and return without losing digital work. | DB-AS-035, 039 / D |
| Content Library | Distinguish offline availability and validate content versions and rights. | DB-AS-024, 026, 041 / D, F |
| Settings | Theme and presentation mode persist without changing artwork or permissions. | DB-AS-014, 023 / A, E |
| Backup and Recovery | Editable restore crosses targets, invalid inputs cause no durable changes, interrupted writes recover. | DB-AS-040, 042 / C, F |
| Accessibility | Actual keyboard, VoiceOver and TalkBack journeys verify labels, focus, alternatives and recovery status. | DB-AS-019, 045 / E, F |
| Responsive navigation | Browser breakpoints and native layouts retain reachable controls and safe editor exit. | DB-AS-022, 037–039 / A, E, F |
