# Draw Buddy

The owner has directed a macOS Chrome/Safari MVP followed by native iPhone and Android. The [cross-platform amendment](openspec/changes/draw-buddy-cross-platform-mvp/proposal.md) proposes the scope and provisional architecture. The owner invoked apply for provisional Flutter development. See the [production workspace and verification commands](app/README.md).

Draw Buddy is a web drawing workspace for all ages. It combines freehand drawing, step-by-step learning, coloring, tracing, and optional AI-assisted creativity. It targets desktop, tablet, and mobile browsers. Native iOS and Android apps are outside the current scope.

The approved MVP scope includes guest digital drawing, authored lessons, coloring, tracing, paper companions, and editable local projects with backup and restore. Core workflows operate offline after successful provisioning. AI assistance follows MVP acceptance in a separate milestone. The [archived product foundation](openspec/changes/archive/2026-12-02-draw-buddy-product-foundation/proposal.md) records these decisions. The durable [OpenSpec specifications](openspec/specs) govern successor work.

## Architecture under review

The web design proposes a drawing document and command model independent of UI, browser storage, rendering, and network services. Browser adapters handle input, rendering, autosave, and file transfers. React and TypeScript with Canvas 2D and IndexedDB are candidates. Compare them with Flutter Web and other rendering options before settling the stack. Connected services have a separate approval path. See the [architecture design](docs/architecture/design.md) and [decision register](docs/decisions/register.md).

## Documentation

| Document | Contents |
| --- | --- |
| [Product vision](docs/product/vision.md) | Audiences and creative experiences |
| [Requirements](docs/product/requirements.md) | Prioritized features and behavior |
| [Architecture](docs/architecture/design.md) | Proposed boundaries, document model, and browser adapters |
| [Phase 0 exploration](docs/architecture/exploration-report.md) | Requirements gaps, risks, and review priorities |
| [Phase 0A product review](docs/decisions/phase-0-product-review.md) | Approval table and benchmark dependencies |
| [Phase 0B OpenSpec reconciliation](docs/architecture/openspec-reconciliation.md) | Legacy requirement dispositions and proposed spec changes |
| [MVP browser risks](docs/architecture/mvp-risk-mitigation.md) | Storage recovery, concurrent editing, and offline updates |
| [Architecture benchmark plan](docs/testing/architecture-benchmark-plan.md) | Comparison fixtures, device matrix, and candidate thresholds |
| [Phase 0 exit gates](docs/roadmap/phase-0-exit-gates.md) | Approval sequence and recommended next OpenSpec change |
| [Web architecture recommendations](docs/architecture/recommendations.md) | Stack comparison, contracts, and benchmark plan |
| [Decision register](docs/decisions/register.md) | Confirmed scope, open decisions, and planning conflicts |
| [Security and privacy](docs/security/privacy.md) | Threat model and child-safety controls |
| [Testing and acceptance](docs/testing/strategy.md) | Browser coverage, proposed targets, and evidence |
| [Acceptance traceability](docs/testing/traceability.md) | Functional, nonfunctional, and security verification matrix |
| [Development roadmap](docs/roadmap/development.md) | Candidate OpenSpec changes and phase gates |
| [Exploration prompt](docs/roadmap/codex-exploration-prompt.md) | Phase 0 investigation brief |
| [Repository instructions](AGENTS.md) | Development and review conventions |

## OpenSpec setup and workflow

This workspace already has an [OpenSpec configuration](openspec/config.yaml). Install the CLI when needed. The init command is retained for setup in a fresh workspace or when explicitly configuring the Claude integration. Check the installed tooling before choosing an integration.

```bash
npm install -g @fission-ai/openspec@latest
openspec init --tools claude
openspec list
openspec list --specs
openspec show add-guided-drawing-core
openspec validate --all --strict
```

Explore the problem, create a proposal with spec deltas, design, and tasks, then review it before applying. Apply an approved change, update its task checklist, verify its acceptance scenarios, and archive it through OpenSpec so accepted deltas become durable specs. Where the installed integration provides them, the corresponding commands are `/opsx:explore`, `/opsx:propose <idea>`, `/opsx:apply <approved-change>`, and `/opsx:archive <verified-change>`.

Existing change drafts preserve the earlier paper-coach feature plans.

- [Guided drawing core](openspec/changes/add-guided-drawing-core/proposal.md) covers photo or library references, finished examples, drawing styles and color media, materials, step playback, grids, Glow/Grow photo feedback, family sharing, and child safety.
- [Skill growth](openspec/changes/add-skill-growth/proposal.md) builds on that proposal with skill paths, daily practice, portfolio and time-lapse, creativity activities, effort badges, and parent insights.

The original sequence put guided core before skill growth. Both drafts and the OpenSpec context still carry paper-first, child-primary, native-platform, or cloud assumptions. Both drafts are preserved as non-authoritative historical references. Successor work uses the accepted durable specifications.

## Development roadmap

The proposed sequence starts with product review and browser architecture evaluation, then moves through the web shell, drawing engine, local persistence, and guided activities. Release acceptance covers offline behavior, browser compatibility, accessibility, and security. Advanced tools, AI assistance, and connected features follow separate review gates. [Development roadmap](docs/roadmap/development.md)
