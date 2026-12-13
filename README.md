# Draw Buddy

Draw Buddy is an offline-capable drawing and learning workspace. The approved delivery order is macOS Chrome and Safari, then native iPhone and Android. Provisional Flutter development shares the drawing engine, activities and project workflows across these targets. See the [OpenSpec MVP change](openspec/changes/draw-buddy-cross-platform-mvp/proposal.md) and [application build and verification guide](app/README.md).

The current app includes guest drawing, authored lessons, coloring, tracing, printable paper companions and editable local projects. The [application architecture](docs/architecture/design.md) describes the implementation and planned AI direction. The [user guide](docs/product/user-guide.md) explains the workflows, and the [interaction diagrams](docs/product/user-interactions.md) provide editable Mermaid views.

iOS simulator N13–N18 have accepted evidence. Operator-assisted iOS N07 pan remains blocked, and required Android execution is outstanding. The [native acceptance record](openspec/changes/draw-buddy-native-acceptance-automation/implementation-evidence.md) and [MVP evidence](openspec/changes/draw-buddy-cross-platform-mvp/apply-evidence.md) track these separately from implementation. AI exploration is approved under a separate [owner decision](docs/decisions/ai-engine-owner-approval.md). Production AI remains planned.

## Documentation

| Document | Contents |
| --- | --- |
| [Product vision](docs/product/vision.md) | Audiences and creative experiences |
| [Requirements](docs/product/requirements.md) | Prioritized features and behavior |
| [Application architecture](docs/architecture/design.md) | Implemented Flutter components, platform adapters and planned AI |
| [User guide](docs/product/user-guide.md) | Drawing, activities, local projects, backup and recovery |
| [Interaction diagrams](docs/product/user-interactions.md) | Editable Mermaid workflows |
| [Durable native evidence index](docs/testing/native-evidence-index.md) | Selected native build identities, verdicts and blockers |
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
