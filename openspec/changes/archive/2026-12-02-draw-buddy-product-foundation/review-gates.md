# Product foundation review gates

Statuses describe planning evidence. Product scenarios, physical devices and benchmarks are NOT_RUN.

| Gate | Existing Phase 0 gate | Acceptance condition | Apply evidence and state |
| --- | --- | --- | --- |
| G-PF-01 Product approval mapping | G1 | All 13 source labels map to existing IDs with scope, scenarios, dependencies and open details. Unselected decisions retain their status. | Approval ledger reverified against the owner authorization. |
| G-PF-02 Canonical requirement integrity | G0, G5 | 120 unique IDs match the baseline, retain priorities and map to review tasks and scenarios or scoped future cases. Explain all inventory changes. | Counts and mappings verified. |
| G-PF-03 Legacy reconciliation | G2 | Every source heading has a disposition and destination or deferral. The earlier artifacts remain intact and owner authorizes context transition. | Crosswalk and transition documented. Canonical sync and configuration transition pending. |
| G-PF-04 MVP and deferred scope | G1, G5 | MVP implements only accepted scope, with proposed detail reviewed separately, no native delivery and no connected or generated AI prerequisite. | Approved scope and deferred boundaries verified for specification apply. |
| G-PF-05 Browser behavioral guarantees | G3, G5 | Specifications cover frozen writers, atomic revisions, unsupported schemas, asset compatibility, recovery and external backup. Browser behavior will be tested on an agreed matrix. | Behavioral scenarios written. Product execution NOT_RUN. |
| G-PF-06 Acceptance scenario coverage | G0, G5 | Baseline 34 scenarios appear once in normative deltas, paper companion has its own ID, and the six failure cases are traceable without duplicate IDs. | 35 scenario mappings verified. Product execution NOT_RUN. |
| G-PF-07 Architecture neutrality | G3, G4 | Product requirements remain stack-independent. Equivalent physical workloads and owner approval precede a selection. Separate proposal authorizes any prototypes. | Neutral deltas complete. Benchmark NOT_RUN and architecture selection pending. |
| G-PF-08 Strict validation | G5 | New and legacy drafts all pass strict OpenSpec validation and file-level checks. | 3 of 3 passed. |
| G-PF-09 Owner review | G1, G2, G5 | Owner reviews deltas, amendments, unresolved decisions and transition plan, then authorizes any apply separately. | PASS. The product owner explicitly accepted the completed foundation, all 22 specification tasks and their verification evidence in section 3 of the closure request. |

Recommended next step is owner review of the applied specification package and separate authorization for canonical sync. After explicit authorization, prepare a separate `draw-buddy-architecture-benchmark` change. Phase 0 architecture acceptance remains blocked until approved device evidence and technology selection are complete.
