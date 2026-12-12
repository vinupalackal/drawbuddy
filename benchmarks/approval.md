# Benchmark authorization and scoring

Source is the owner's **OpenSpec Apply — Draw Buddy Architecture Benchmark** request, sections 3 and 8–11. The nine authorized activities are the equal-candidate comparison, isolated prototypes, equivalent fixtures, controlled measurement, weighted evaluation, benchmark-only dependency installation, local browser automation, physical runs where the approved devices are available, and an evidence-based recommendation. DB-D05 and DB-D07 govern the candidate comparison and DB-D19 governs evaluation. No production architecture is selected. See the [approved device matrix and comparative thresholds](../docs/testing/architecture-benchmark-plan.md).

The 60 FPS, strict P95 under 50 ms, strict cold startup under 3 s and autosave within 2 s values apply to comparison only. Measure 10 valid repetitions per applicable workload and condition, excluding warm-ups and retaining valid failures. Preserve DB-AS-029–034 as mandatory checks. The [canonical evaluator](../openspec/specs/architecture-evaluation/spec.md) governs use of the evidence.

## Approved weights and proposed metric assignment

| Category | Weight | Exclusive evidence for scoring |
| --- | ---: | --- |
| Drawing performance | 20% | Sustained drawing FPS against the approved target |
| Browser reliability and data integrity | 20% | DB-AS-029–032 outcome and successful-path autosave target |
| Input responsiveness | 15% | Physical contact-to-visible-ink P95 target |
| Offline and PWA capabilities | 10% | DB-AS-033–034 outcomes and successful provisioned offline startup |
| Browser compatibility | 10% | Core input, drawing and file workflows on each required browser |
| Accessibility | 10% | Keyboard, screen-reader and responsive applicable journeys |
| Maintainability and testability | 10% | Separate domain/input/render interfaces, isolated tests, reproducible release build and documented inspection criteria |
| Deployment and startup efficiency | 5% | Cold startup target and reproducible static delivery |

Weights total 100%. Before results, propose equal weighting of the listed checks within each category, then equal weighting of applicable required cells for a check. A documented PASS receives 1 and FAIL receives 0. Multiply their mean by the category weight for the weighted contribution. Record frame percentiles, cache sizes and memory as diagnostics so they do not duplicate drawing or deployment metrics. Missing, blocked and unexecuted cases receive no score. Do not calculate a category contribution with incomplete applicable evidence or renormalize the total. Optional renderer profiles are separate comparisons. Any material scoring-policy dispute requires owner review. Sensitivity would shift up to five percentage points between two categories while keeping the total 100%, reported separately only after full primary evidence exists. No weighted total can override a failed or unverified reliability gate.

## Owner-approved matched Safari offset

Source is the owner's **Apply Owner-Approved Matched Safari Offset Calibration** request, decisions A–D. Under DB-D19, measurement protocol v1 now permits Safari-only calibration profile `safari-offset-v2` on both benchmark candidates. The borderless drawing and mandatory exact-white controls use CSS origin (0,64) and 512 × 512 CSS pixels. The collector validates DPR and the full integer-device-pixel crop. The approved placement does not apply to Chrome or the normal workspace.

The one-device-pixel edge mask, two-level provisional interior limit, exact logical equivalence, independent geometry and unexpected-content checks remain in effect. Preserve all historical and fresh originals, readbacks, manifests, failure attempts and derived evidence. ICC normalization for acceptance, a background allowance, final global tolerances, production framework or renderer selection, and comparative timing before prerequisite acceptance remain open. [Supporting diagnostic](results/safari-raster-probe-review/review.md)

## Owner-approved raster policy RP1–RP6

Source is the owner's **Consolidated Architecture Benchmark Prerequisite Apply** request, section 4. Existing DB-D19 governs this compatible `rp-v1` extension to measurement protocol v1 and calibration-v2. DB-D05 and DB-D07 apply it symmetrically to A and B1. Historical sessions retain their original identities, metadata and verdicts.

| Label | Approved scope |
| --- | --- |
| RP1 | Deterministic qualified ICC-to-sRGB conversion with pinned profiles, exact implementation, intent, pixel format, alpha and derivative provenance. Qualification remains separate from transform availability. |
| RP2 | Exact background by default. Permit at most two RGB levels only for repeatable, independently reproduced signed RGBA at the same coordinate, with exact alpha and applicable content gates. |
| RP3 | One-device-pixel maximum edge band plus independent reference position, centroid, coverage, component, displacement and missing/additional ink review. |
| RP4 | At most two RGB levels in eligible opaque reference interiors. Alpha remains exact. |
| RP5 | Exact document and fixture identity, complete capture, independent geometry and mandatory missing/unexpected content checks. Preserve all pixels and evidence. |
| RP6 | Defer global raster acceptance pending full color qualification, all applicable physical calibration and content gates. |

Both actual Safari verdicts remain FAIL. React's blank control does not yet reproduce the background pattern. The shared saturated-green three-level error remains a color qualification failure. Global acceptance, production selection, and comparative timing before prerequisites remain open. [Evidence and replay](results/safari-v5-policy-review/decision-package.md)
