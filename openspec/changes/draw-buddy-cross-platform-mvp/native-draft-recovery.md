# Native durable draft recovery proposal

**Status:** Design for owner review. The preserved committed-project contract remains authoritative.

[Transactional autosave](../../specs/local-project-management/spec.md) requires the last valid committed revision to survive a failed edit. DB-AS-029 explicitly covers retry or export of remaining **in-memory** edits. [DB-AS-040](specs/cross-platform-application/spec.md) adds native interruption, suspension and termination recovery for committed data and surviving work. Neither establishes a promise that every uncommitted edit survives process termination. A durable journal would add that capability for successfully checkpointed edits and needs an explicit recovery and retention decision.

## Proposed write and recovery behavior

- Checkpoint completed logical edits, including undo, layer changes and authored progress. Never checkpoint active strokes, pointer samples, viewport state, or canceled previews. Coalesce outstanding work per editor and measure checkpoint delay, duplicate write overhead and drawing responsiveness on actual devices before promising a durability window.
- Store a versioned journal in the app-private, backup-excluded project store. Record project ID, base revision and head checksum, writer/session ID, monotonic edit sequence and a checked v1 editable payload. Treat a writer ID in a journal as evidence of origin only. It grants no write authority.
- Use the same per-project synchronization as committed saves. Write and flush a same-directory temporary file before replacement. A partial temp file is ineligible for recovery. Target filesystem behavior under power interruption still needs verification. Existing project and backup schemas can stay unchanged because the journal is a separate envelope.
- Under the project lock on reopen, independently validate the committed head, journal checksum and payload identity. If the base still matches, offer **Restore**, **Export editable backup** or **Discard**. Explicit restore acquires a fresh writer lease and publishes a normal new revision using the base and writer checks. Opening a project does not apply a draft.
- If the current head is newer, missing or damaged, keep the existing readable revision. Offer recovery into a new project or explicit editable export. Do not replace the current or recovered head. Reject ambiguous or invalid journals and explain the available committed recovery.
- Clear exactly the checkpoint that the commit consumed, after the commit succeeds. A stale completion may not delete a newer checkpoint. A crash between commit and cleanup can leave a stale journal, so compare payload and commit identity on startup and suppress an already committed copy. Project deletion must also remove its journal under the same lock.
- A quota or filesystem failure leaves the last good committed revision and any previous good journal intact. Show a separate recovery-checkpoint status. Keep the latest in-memory draft exportable and do not describe it as recoverable after restart unless a checkpoint succeeded.

## Decisions and evidence

Recommend one latest readable checkpoint per active or recoverable project, bounded by the existing editable-document size limit, with an overall storage budget and visible recovery status. Keep unresolved drafts until the user restores, exports and discards, explicitly discards, or deletes their project. Decide the overall budget, treatment of unviewed stale drafts, and required checkpoint latency before implementing. Store artwork only locally, exclude journals from platform backup, and keep payloads and writer IDs out of diagnostics.

Add device acceptance cases for process kill before and after checkpoint replacement, restore/discard, an intervening writer advancing the head, stale checkpoint cleanup, corrupt/incompatible journal, quota failure and emergency backup. Record what was checkpointed before termination and compare the actual document afterward. Standalone transaction tests can verify ordering, fencing and format rules. Simulator and physical devices must provide separate evidence for real interruption and storage behavior.
