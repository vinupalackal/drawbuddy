# Proposal

## Why

Draw Buddy's accepted web foundation requires equivalent physical-device evidence before selecting an architecture. The comparison must expose differences in drawing, recoverability, offline updates and accessibility under the same workload.

## What Changes

- Propose a bounded, isolated comparison of React/TypeScript with browser-native Canvas 2D and Flutter Web production configurations.
- Specify shared deterministic fixtures, physical reference-device evidence, repeatable measurement boundaries, implementation parity, and a review protocol.
- Exercise the canonical local project, concurrent editing and offline lifecycle guarantees as benchmark acceptance evidence. Use synthetic data.
- Use the owner-approved [device and browser matrix](../../../docs/testing/architecture-benchmark-plan.md#approved-reference-device-matrix), subject to physical availability. Apply the five owner-approved [comparative targets](../../../docs/testing/architecture-benchmark-plan.md#approved-comparative-targets). Candidate versions, optional configurations, detailed measurement protocol, any evaluation weights and final production thresholds remain subject to separate review. Selection remains a separate owner decision.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `architecture-evaluation` — Extend the physical-device comparison with equivalent behavior, reproducible runs and hard gates for evidence and review.

## Impact

This proposal creates OpenSpec artifacts only. Prototype implementation, dependency installation, production changes, disclosure of real artwork or child data, package selection for production and framework selection are outside the authorization. A later approved execution would isolate its fixtures and artifacts from the production workspace. The [canonical architecture requirement](../../specs/architecture-evaluation/spec.md), [benchmark plan](../../../docs/testing/architecture-benchmark-plan.md) and [browser risk cases](../../../docs/architecture/mvp-risk-mitigation.md) govern the comparison.
