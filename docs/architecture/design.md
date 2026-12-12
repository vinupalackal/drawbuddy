# High-level architecture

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
