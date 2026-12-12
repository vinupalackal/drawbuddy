# Development roadmap

The owner directs Mac web first, then native iPhone and Android. The following proposed sequence requires approval of the [scope and provisional architecture](../../openspec/changes/draw-buddy-cross-platform-mvp/proposal.md).

| Phase | Proposed scope | Exit |
| --- | --- | --- |
| A | Flutter production workspace, three target shells, themes, navigation, domain and adapter contracts | Toolchain, shell and test baseline |
| B | Drawing tools, transforms, core layers, mouse and touch | Deterministic drawing and input checks |
| C | Local storage, portable projects, recovery, import/export | Transactional recovery and editable round-trip |
| D | Authored learning, coloring, tracing, Paper Companion and offline content | Content and offline learning acceptance |
| E | Mac web MVP on actual Chrome and Safari | PWA, accessibility and data-integrity acceptance |
| F | Native iPhone and Android MVP after Mac web | Builds and physical mobile acceptance |
| G | Functional, security, accessibility and performance checks and packaging | Approved release gates and owner review |
| H | Remaining browser/iPad verification and comparative benchmark | Independent evidence and later architecture review |

[Acceptance plan](../../openspec/changes/draw-buddy-cross-platform-mvp/acceptance.md) · [Deferred benchmark register](../../openspec/changes/draw-buddy-cross-platform-mvp/benchmark-deferral.md)

## Earlier web-only roadmap baseline

Proposed sequential changes; dates and effort estimates are not commitments. Web is the only confirmed platform. Native packaging is excluded from this roadmap.

| Phase | OpenSpec change | Scope | Exit gate |
|---|---|---|---|
| 0 | draw-buddy-product-foundation | Requirements, architecture alternatives, decisions, prototype plan, traceability | Product review and approved technical decisions |
| 1 | draw-buddy-application-foundation | Workspace, shell, routing, design system, test harness and CI | Build, navigation and baseline tests pass |
| 2 | draw-buddy-core-drawing-engine | Model, input, brush, eraser, undo/redo, viewport | Functional and device performance gates |
| 3 | draw-buddy-project-persistence | Local storage, recovery, gallery, editable project and image export | Editable round-trip and recovery validated |
| 4 | draw-buddy-guided-learning | Lessons, reference overlays, coloring, tracing, progress | Learning and content acceptance |
| 5 | draw-buddy-web-mvp-acceptance | Offline/PWA, browser matrix, accessibility, security, deployment | All mandatory gates pass |
| 6 | draw-buddy-advanced-creative-tools | Layers, shapes, fill, transforms, symmetry, pressure | Approved feature scenarios pass |
| 7 | draw-buddy-ai-assistant | AI gateway, ideas, palettes, lesson assistance, optional feedback | Safety, privacy, cost and failure isolation validated |
| 8 | draw-buddy-connected-platform | Identity, sync, backups, subscriptions, operational readiness | Production and compliance gates pass |

Initial content candidate: 20 beginner lessons, 10 intermediate lessons, 30 coloring pages, 20 tracing activities, 10 templates (90 total); scope and licensing pending approval. Prioritize a small validated content set before scaling.

For each change: explore, propose, review, apply, verify, archive. Establish dependencies, requirements/scenarios, task ownership, risks, acceptance gates and evidence retention. No silent waiver or automatic acceptance. Keep public social features and native apps out of current scope; revisit only via explicit scope approval.
