# Proposal

## Why

Draw Buddy needs a web product baseline that reflects the owner's 13 approvals and makes local artwork, offline learning, and recovery testable. The prior drafts assume a paper-first, connected coaching product and have no durable specs.

## What Changes

- Specify a responsive guest-first PWA with digital drawing, guided practice, coloring, tracing and complementary paper activities.
- Specify editable local projects with transactional revision checks, backup and restore, single-writer editing and compatible offline updates.
- Record which detailed MVP features and targets are still proposed. Preserve canonical identifiers, priorities and the source-by-source legacy disposition.
- Defer AI, generated lessons, cloud accounts and sync, public galleries, public social interaction and cross-device collaboration. Exclude native iOS and Android applications from current scope.
- Gate framework selection on equivalent physical-device benchmark evidence from a separately authorized change.

## Capabilities

### New Capabilities

- `web-application` — Responsive guest access, experience modes, preferences and accessibility.
- `drawing-workspace` — Editable documents, input, tools, navigation and undo/redo.
- `guided-learning` — Versioned authored lessons, digital practice, activities and paper companions.
- `local-project-management` — Gallery, transactional autosave, validation, editable backup and recovery.
- `concurrent-editing` — One writer per project in a shared supported storage context.
- `offline-lifecycle` — Provisioning, compatible releases and recovery from interruptions.
- `privacy-and-safety` — Local data controls, child safety and MVP service boundaries.
- `architecture-evaluation` — Physical-device comparison as a prerequisite to selecting a stack.

### Modified Capabilities

No durable capability exists yet. The two [legacy drafts](legacy-crosswalk.md) are preserved, so all successor deltas use ADDED headings.

## Impact

Planning artifacts and linked decision/acceptance records only. No new app code, dependencies, infrastructure or benchmark prototypes. The proposed MVP would store guest artwork, preferences and lesson progress on the device, including when used by children. It introduces no required child identity, camera capture, AI upload or remote artwork processing. Hosting metadata, market privacy obligations and child-specific outbound controls need review. The active OpenSpec context still reflects the earlier product and requires an explicit owner-reviewed transition. [Approval record](../../../../docs/decisions/register.md)
