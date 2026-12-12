# Draw Buddy repository instructions

Draw Buddy is a hybrid drawing, learning, coloring, tracing, and AI-assisted creativity product for all ages. The owner approved provisional Flutter development through the cross-platform MVP change. Deliver macOS Chrome and Safari first, then native iPhone and Android. Track additional browser and iPad validation and the comparative benchmark separately. The accepted durable specifications follow the OpenSpec synchronization lifecycle.

Read the [requirements](docs/product/requirements.md), [architecture](docs/architecture/design.md), and [decision register](docs/decisions/register.md) before proposing work. Preserve existing work, inspect Git status when available, and avoid destructive changes. Require explicit authorization for implementation, dependencies, external services, scope changes, commits, and pushes. Planning proposals and performance targets require review before use as implementation or release criteria.

## OpenSpec

- Inspect the installed commands and skills, `openspec/config.yaml`, `openspec list --json`, `openspec list --specs --json`, and the relevant change status. Read the proposal, design, specs, and tasks before editing a change.
- Follow exploration, proposal, review, apply, verification, and archive. Link requirements to WHEN/THEN scenarios and implementation tasks. Include failure cases and child-safety scenarios for relevant data flows. Describe processing location and browser-specific behavior.
- Use the owner-approved outcomes and the [product foundation transition record](openspec/changes/archive/2026-12-02-draw-buddy-product-foundation/specification-transition.md) for new planning. The two earlier OpenSpec drafts and legacy assumptions in the configuration are historical context wherever they conflict with the approved scope. The durable [specifications](openspec/specs) and approved decisions govern successor work. Both active legacy drafts are non-authoritative historical references. The configuration still supplies legacy context, and that conflicting context must not be carried into successor changes.
- Check off tasks against observed results and run `openspec validate --all --strict`. Verify the approved change before syncing or archiving its spec deltas. Setup and change inspection commands are in the [README](README.md).

## Architecture and coding

- Keep document state, drawing commands, geometry, and history independent of UI, browser adapters, and network services. Keep renderer, pointer input, persistence, lesson content, and file transfer boundaries explicit. Offline editing must work independently of AI and backend services.
- Use deterministic command behavior, versioned formats, bounded caches and history, and recovery paths for interrupted saves, storage quotas, and unsupported imports. Preserve existing document compatibility and keep code readable.
- Browser libraries, rendering and storage choices, repo layout, and future service technology remain proposals. Create packages and integration scaffolding when an approved change needs them.

## Testing, verification, and CI

- Trace requirements to deterministic tests and observable acceptance criteria. Cover save recovery, migrations, offline behavior, import failures, and rendering parity. Use synthetic artwork and rights-cleared lesson assets.
- Verify supported browsers and device types. Cover mouse, touch, physical stylus, keyboard, and assistive technologies, including VoiceOver and TalkBack on supported browser combinations. Record actual workloads, conditions, and outcomes.
- Report PASS, FAIL, BLOCKED, and NOT_RUN separately. Required acceptance gates need executed evidence. Consult the [testing strategy](docs/testing/strategy.md) for proposed thresholds and evidence requirements.
- Prefer manual CI on approved self-hosted runners if that approach is approved. Keep untrusted code off privileged runners. Change workflows only through approved work. The workspace documentation defines OpenSpec validation commands. Application build, test, and CI commands require an implemented toolchain.

## Security, privacy, and child safety

- Protect artwork by default. Minimize telemetry and exclude artwork from logs. Validate untrusted media and editable packages with bounded decoding and archive validation. Keep provider secrets out of browser code.
- Use age-aware controls for online features and keep UI modes separate from authorization. Review each new data collection, upload, purchase, or sharing path. Require appropriate authorization before sending artwork to a service and assess applicable child-privacy obligations before connected launch.
- Define retention, deletion, access controls, and failure behavior for connected work. Keep AI advisory and preserve user control over edits. See the [security and privacy plan](docs/security/privacy.md).
