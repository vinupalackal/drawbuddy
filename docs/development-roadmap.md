# Draw Buddy development roadmap

> Historical mobile-canvas draft. For current web planning, see the [corresponding web document](roadmap/development.md). The scope and recommendations below record earlier exploration.

**Proposed sequence.** Milestones depend on approval and evidence. The roadmap makes no calendar or staffing commitments.

| Stage | Work and dependencies | Exit evidence |
| --- | --- | --- |
| Discovery review | Review these deliverables. Resolve product direction, platforms, audience and existing draft disposition. Decide which scope and device assumptions are ready for a technical spike. | Recorded decisions and explicit authorization for the next work. |
| MVP foundation | Plan and run the approved input/rendering comparison. Confirm device envelope and document durability. Then build the vertical slice from first stroke through autosave, restart and export. | Framework decision supported by device results. Slice passes undo, recovery, offline and image parity tests. |
| MVP release | Add brush controls, stylus handling, gallery operations, bundled lessons and coloring, scoped import and gated export. Complete accessibility, content, privacy and store reviews. | Acceptance for M01–M12 on the supported device matrix, including offline cold start and recovery. |
| Phase 2 | Build on the validated document format and compositor. Add layers, persistent history, editable packages and richer activities. Approve entitlement model before adding paid packs. | Old drawings reopen correctly, editable packages round-trip and richer documents meet revised budgets. |
| Phase 3 | Expand local portfolio and curriculum first. Evaluate advanced ink, paper companion activities and any approved connected features in separate changes. | Each approved feature meets its own regression and delivery criteria. Connected features demonstrate consent, access revocation and deletion. |
| Future | Evaluate AI features, web or desktop and interoperability after reviewing product demand and privacy impact. | Separate product review, validation plan and explicit scope approval. |

## OpenSpec handoff

Two existing changes have planning artifacts and zero checked implementation tasks. The [guided core change](../openspec/changes/add-guided-drawing-core/proposal.md) assumes paper drawing, web, accounts and AI. The [skill growth change](../openspec/changes/add-skill-growth/proposal.md) inherits its lessons and check-ins. Neither is an implementation brief for this canvas plan. Use D15 to decide how to carry forward curated guidance, child safeguards, practice and portfolio concepts.

After authorization, translate each approved vertical slice into an OpenSpec proposal, behavior deltas, design and tasks. Candidate slices are canvas and history, local documents and gallery, guided activities, and media transfer. Put persistence and safe document recovery ahead of gallery and lesson resume. Put document compositing ahead of export, coloring and user layers. Link requirements to observable WHEN/THEN scenarios, include safety scenarios for storage or sharing, and pair user-facing work with tests. Keep migration and platform differences in the design. Verify implementation and sync durable specs through the applicable OpenSpec archive workflow after acceptance.
