# Design

## Context

The [proposal](proposal.md) supersedes paper-first planning through additive successor deltas. The [decision ledger](../../../../docs/decisions/register.md) records approved behavior and open mechanisms. The drawing product and benchmark have no implementation evidence. Detailed feature priorities and numerical thresholds retain their prior review status.

## Goals / Non-Goals

**Goals.** Define observable contracts for the local editor, lesson content, revisions, writer ownership and release compatibility. Support recovery and accessibility across responsive browser layouts.

**Non-goals.** Select a framework, renderer, storage engine, state library, coordination primitive, package format, host, CI runner, backend or provider. This change plans product specifications and review only.

## Decisions

- **Separate domain and adapters.** Drawing commands, geometry, revision semantics and undo history have independent contracts. Input normalizes browser coordinates into logical document coordinates. Rendering and export consume document data. UI owns accessible controls, navigation and clear recovery states. Persistence owns atomic revision publication. A monolithic canvas implementation would make format continuity and comparative testing harder.
- **Local revision boundary.** Editing progresses from in-memory dirty state to candidate revision to committed head. Commit validates writer authority, expected base revision, schema and complete asset references atomically. A failed commit leaves the previous head intact and the application allows retry, reload or export as appropriate. Keep prior readable data through migration. Compare snapshots with bounded journaling later. Undo is separate from project recovery and advanced version history.
- **Writer boundary.** An open session begins read-only until it acquires authority within the shared storage scope. Ownership transfer settles pending work and requires a fresh read of the head. A stale, resumed or losing context is fenced at commit even if notifications fail. Consider lock-based ownership or fenced leases after device evidence. Distinct browser profiles, partitions, origins and devices have no coordination guarantee. Browser-installed mode participates only when it shares the relevant storage context.
- **Offline lifecycle.** Progress from unprovisioned to verified ready after the shell and starter assets are complete. Stage updates separately from the working release. Verify app, worker protocol, schema and lesson versions, preserve dirty edits, then activate. If staging or migration fails, preserve the last coherent usable release or recovery path. Activation policy must account for suspended tabs and browser upgrade blocking. Evaluate retention windows and migrate-before-activate alternatives with failure fixtures.
- **Content lifecycle.** Validate source, license, attribution, age-appropriate copy, accessibility metadata and asset references before distributing each authored version. Bind attempts to lesson version and drawing identity, and keep activity overlays separate from edited artwork. Paper companions can use the same catalog and progression without requiring photos. Browser audio is a separate evidence and scope question.
- **Privacy boundary.** Drawing, import validation, project storage, export and progress operate in the browser. A host distributes static assets. Review CDN logs, transport, consent applicability and child-facing outbound policies before release. No artwork, identity or AI processing is needed on a server for MVP. Treat file input as untrusted, bound encoded and decoded resources, and reject active content and unsupported schemas before commit.
- **Responsive support.** Phones prioritize compact controls and touch alternatives. Tablets and desktops can afford persistent tool panels and support compatible input devices. All supported browser form factors share document and recovery semantics. Confirm exact browser floors, installability behavior, physical pen and screen-reader combinations through separate validation.

## Risks / Trade-offs

RISK-01 storage eviction needs a user-held editable backup. Recovery guarantees apply to surviving valid local data and backups. RISK-02 resumed tabs can overwrite data unless ownership and base revision are checked atomically. RISK-03 optional updates can still strand older clients if content retention or schema compatibility is incomplete. Test all three with the [six failure-injection scenarios](../../../../docs/architecture/mvp-risk-mitigation.md).

## Migration Plan

No shipped schema or durable OpenSpec capability requires migration today. After owner review and separate apply authorization, adopt the accepted foundation artifacts, explicitly align the project context and designate the supported successor workstream. Use normal OpenSpec verification and archive to integrate accepted deltas into durable specs only when authorized. Keep both prior drafts as historical evidence unless their disposition is separately authorized. The removed legacy progression exception has no durable requirement to delete.

For the eventual app, stage reversible schema updates against compatibility fixtures. Preserve prior readable revisions and pinned lesson manifests. Roll back a candidate only when the reader can consume the committed schema or provide a safe export/recovery path. Never reset the project store to recover application assets.

## Open Questions

The [approval record](../../../../docs/decisions/register.md) keeps frontend, renderer, state and storage libraries, lock mechanism, editable format, device/browsers and performance targets open. Catalog size, reading support, locale, resource limits, deployment and age-specific outbound policies need scoped owner review. Backend, monetization and provider decisions belong to later milestones. Recommend `draw-buddy-architecture-benchmark` as a separate proposal after review, using the [benchmark protocol](../../../../docs/testing/architecture-benchmark-plan.md). No prototype is part of this change.
