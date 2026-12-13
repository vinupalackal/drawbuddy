# High-level architecture

## Current Flutter application

The owner approved provisional Flutter development with browser delivery first.
The comparative framework and renderer benchmark remains deferred. The
[decision register](../decisions/register.md) governs future choices.

~~~mermaid
flowchart TD
  Home["Flutter Home and Settings"] --> Studio["Studio and viewport input"]
  Home --> Activities["Bundled activity library"]
  Home --> Projects["My Projects and Backup and Recovery"]
  Activities --> Studio
  Studio --> Domain["draw_domain: document, layers, strokes, codec"]
  Studio --> Engine["drawing_engine: history, geometry, viewport transforms"]
  Studio --> Renderer["Flutter CustomPaint and raster export"]
  Studio --> Repo["Project repository and autosave"]
  Projects --> Repo
  Repo --> Web["Web adapter: IndexedDB"]
  Repo --> Native["iOS and Android: app-private project files"]
  Studio --> File["Platform download, picker and share adapters"]
  Projects --> File
~~~

- The [Flutter application](../../app/lib/main.dart) owns routes and theme.
  [Studio](../../app/lib/studio.dart) handles input and drawing. Viewport
  changes alter the display transform. Projects store logical coordinates.
  The shared [domain](../../packages/draw_domain) and
  [engine](../../packages/drawing_engine) have no UI or network dependency.
- [Platform adapters](../../packages/platform_adapters) implement revision
  checks, writer leases and predecessor recovery. Web storage is scoped to
  the current browser origin. [Native storage](../../app/lib/project_platform_native.dart)
  uses app-private files, locking and staged replacement.
- Version 1 editable backups wrap a JSON payload in a CRC-32 envelope.
  PNG and JPEG cover the logical canvas and omit guide overlays. The app
  bundles its authored activities and worksheet. Core native editing is
  local. Web offline use requires a successfully provisioned release.
- The [native acceptance runner](../../app/tool/native_acceptance.mjs)
  builds isolated app variants and keeps scripted, operator-assisted,
  Flutter-generated and physical input evidence separate.

| Target | Implementation and acceptance |
| --- | --- |
| macOS Chrome and Safari | First MVP targets. Historical browser results apply to their recorded bundles. Current candidate, accessibility and release gates remain separate. |
| iOS | Native shell, project storage, lifecycle and file adapters exist. Simulator N13–N18 passed. Standalone N07 pan remains blocked. Physical device and touch acceptance are separate. |
| Android | Native shell and adapters exist. The pinned toolchain, isolated emulator execution and applicable scenario acceptance remain outstanding. |
| Other browsers and devices | Compatibility and release acceptance remain unverified unless recorded separately. |

## Planned AI architecture

The [owner approval record](../decisions/ai-engine-owner-approval.md)
authorizes exploration of an authenticated gateway and provider-independent
adapters. Provider, model, hosting, paid services and production deployment
require separate approval. Consent, retention and other child privacy
arrangements require review before connected features are enabled.

~~~mermaid
flowchart LR
  Local["Implemented local drawing and lessons"] --> Storage["On-device data"]
  Local -. "proposed consent-gated request" .-> Gateway["Planned authenticated AI gateway"]
  Gateway --> Policy["Consent, quotas, retention and output checks"]
  Policy --> Adapters["Provider-independent adapters"]
  Adapters --> Cloud["Planned managed production AI"]
  Adapters -. "optional development" .-> Ollama["Local Mac mini and Ollama"]
~~~

## Historical browser architecture proposal

The following records the earlier web-only design. The candidate
technologies and backend are historical planning context.

Status: proposed. Web-only delivery; no native packaging requirement. Evaluate React/TypeScript + Canvas 2D against Flutter Web and other web rendering approaches using a bounded prototype. Prefer React/Vite, Pointer Events, Zustand for UI state, IndexedDB via Dexie, service worker/PWA, Vitest and Playwright. Versions and dependencies require verification and approval. Future backend: FastAPI, PostgreSQL, S3-compatible object storage, OIDC and provider-independent AI gateway; none required for MVP.

```mermaid
flowchart TD
  UI[Responsive web/PWA] --> APP[Draw / Learn / Color / Gallery]
  APP --> CORE[Independent document and command core]
  APP --> LESSON[Lesson engine]
  CORE --> RENDER[Canvas renderer adapter]
  INPUT[Pointer input adapter] --> CORE
  CORE --> STORE[Storage abstraction]
  STORE --> IDB[IndexedDB]
  CORE --> EXPORT[Import/export adapters]
  APP -. future .-> API[Versioned API gateway]
  API --> DB[PostgreSQL / object storage]
  API --> AI[AI provider adapters]
```

## Component boundaries
- Domain core: deterministic document mutations, geometry, stroke processing, command history; no React, DOM or network dependencies.
- Input controller: pointer capture/cancel, coordinates, pressure fallback, multi-touch gesture arbitration.
- Renderer: incremental Canvas 2D compositing; device pixel ratio and viewport transforms; independent of React render loop.
- Storage: transactional checkpoints, schema migration, quota errors, recovery, thumbnails and asset lifecycle.
- Lesson engine: versioned static lesson definitions, steps, progress, overlays; no hard dependency on AI.
- Import/export: validated bounded archives and raster export; SVG/PDF later where supported.
- UI: responsive shell, accessible toolbar and panels, local preferences.
- Service layer: optional API client, auth, AI, cloud sync; no dependencies from core to service layer.

## Data model and contracts
DrawingDocument: schemaVersion, documentId, title, createdAt, updatedAt, canvas(width,height,backgroundColor), layers, assets, metadata. DrawingLayer: id,name,visible,locked,opacity,objects. DrawingStroke: id,tool,color,width,opacity,points. StrokePoint: x,y,pressure?,timestamp. Establish discriminated object types, coordinate units, revision semantics, serialization invariants and migration fixtures before implementation. Single-layer MVP can use a layer-compatible model without exposing layer controls.

Proposed `.drawbuddy` ZIP container: manifest.json, document.json, thumbnail.png, assets/. Define checksums, limits, path validation, duplicate entries, decompression bounds and unsupported-version handling. Never trust archive paths or execute embedded content. Export/import round-trip must preserve editable content.

## Runtime and performance
Use command-based undo, bounded history/caches, incremental rendering and eventually tiling/workers when measurements justify them. A 2048×2048 RGBA buffer is 16 MiB; 4096×4096 is 64 MiB, excluding GPU copies, history and browser overhead. Avoid full-canvas snapshots on every operation. Measure actual browser/device performance and memory; not just synthetic unit tests.

## Future connected services
Versioned `/api/v1` endpoints for health, profiles, projects, revisions, sync, lessons, progress, assets, AI drawing ideas/feedback/guided lesson/color palette, usage and privacy export/delete. Specify authorization, concurrency, idempotency, conflict handling, retention, error semantics and contracts before implementation. Cloud sync must not overwrite newer local edits silently.

AI flow: explicit request → consent and age policy → gateway validation/rate limits/budget → provider adapter → response schema/safety validation → advisory UI. No provider keys in frontend. Offline and provider-failure paths remain functional.

## Proposed repository layout
```text
apps/web/
apps/backend/                 # future only
packages/drawing-core/
packages/drawing-renderer/
packages/input-controller/
packages/document-model/
packages/command-history/
packages/lesson-engine/
packages/export-engine/
packages/storage/
packages/design-system/
packages/ai-client/           # future only
packages/api-client/          # future only
contracts/{document-schema,lesson-schema,api,fixtures}/
content/{lessons,coloring-pages,tracing,templates}/
docs/
openspec/{specs,changes}/
tests/{integration,e2e,performance,visual-regression,compatibility}/
infrastructure/
tools/
.github/workflows/
```
Create packages only when an approved change needs them; avoid empty scaffolding. Native mobile packages are out of scope.
