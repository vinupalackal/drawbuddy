## Why

The owner directed Draw Buddy to deliver macOS Chrome and Safari first, then native iPhone and Android. The accepted web-only platform baseline and benchmark-first architecture gate require a formal amendment before production implementation. Shared Flutter development is a provisional proposal based on the revised platform scope.

## What Changes

- Amend DB-D03 and DB-D06 for web-first delivery and native iPhone and Android. Keep responsive web design and PWA capability. Schedule additional browser and iPad-specific validation later.
- Amend DB-D05, DB-D07 and DB-D19 sequencing to permit scoped development after explicit approval of this change and provisional architecture. Keep definitive architecture selection, Phase 0 acceptance and wider benchmark validation separate.
- Specify a shared application shell, drawing and lesson domain, portable project format and platform adapters. Add native lifecycle, persistence, input and local file requirements.
- Retain guest and offline operation, authored learning, coloring, tracing, Paper Companion, local recovery, accessibility and safe updates. AI, cloud synchronization and social features stay post-MVP.
- Propose core layers in Phase B, bringing DB-FR-115 and the core subset of DB-FR-116 forward from P1. Detailed priority and feature scope are part of review.

## Capabilities

### New Capabilities

- `cross-platform-application`: Delivery scope, shared module navigation, native input and accessibility, and native persistence, offline lifecycle and local file handoff.

### Modified Capabilities

- `architecture-evaluation`: Development sequencing exception with continued evidence and owner gates for definitive architecture selection.
- `web-application`: Initial macOS browser validation scope, with responsive navigation and PWA behavior retained.
- `drawing-workspace`: Shared drawing document semantics and proposed core layer operations.

## Impact

The production workspace is proposed under `app/` and `packages/`. Both benchmark prototypes and all historical evidence remain separate. Benchmark progress stays 1/17, 0/22 cells, zero repetitions, INSUFFICIENT_COMPARABLE_EVIDENCE; both Safari provisional raster verdicts remain FAIL. No benchmark requirement is waived. The accepted product foundation and existing durable specifications remain effective until the amendment follows the approved OpenSpec lifecycle.

The owner direction is recorded now. Production work begins only after the scope amendment and provisional Flutter architecture are explicitly approved. See the [requirements impact and traceability](traceability.md), [test plan](acceptance.md) and [benchmark deferral register](benchmark-deferral.md).
