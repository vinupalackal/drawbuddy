# Draw Buddy architecture options

> Historical mobile-canvas draft. For current web planning, see the [corresponding web document](architecture/design.md). The scope and recommendations below record earlier exploration.

**Recommendation for review.** Use Flutter for the mobile UI and a shared Dart document and renderer, with thin native input adapters only where device measurements justify them. The recommendation assumes a digital-canvas-first, offline mobile product. The existing paper-first OpenSpec design selected Expo with React Native Web under different assumptions.

| Option | Strengths | Costs and decision trigger |
| --- | --- | --- |
| Flutter with CustomPaint and Impeller | Shared editor UI, input model and compositing with a built-in canvas API | Custom ink, erasing and semantics need product code. Validate long strokes, GPU memory and stylus event delivery across Android backends. [CustomPainter](https://api.flutter.dev/flutter/rendering/CustomPainter-class.html), [Impeller](https://docs.flutter.dev/perf/impeller) |
| Expo/React Native with React Native Skia | Reuses the ecosystem proposed by the existing drafts. Shared TypeScript and a GPU canvas, with a plausible web path | Canvas input scheduling, pen data, web rendering and accessibility need validation. Keep high-frequency drawing off the JS application state path. Use this as the comparison candidate if web or team experience becomes decisive. [React Native Skia documentation](https://wcandillon.github.io/react-native-skia/) |
| Kotlin Multiplatform with Compose or native UI | Share document logic while retaining access to native APIs. Attractive if the team is strongest in Kotlin | Shared Compose still requires input and graphics validation. Native UI raises parity and testing costs. [Kotlin Multiplatform comparison](https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-react-native.html) |
| Native Swift and Kotlin | Direct access to PencilKit or UIKit pen events and Android stylus and low-latency graphics APIs | Two editor integrations and potential brush/compositing differences. Apple PencilKit's drawing model needs a parity and interchange plan if chosen. Favor native if shared rendering or adapters cannot meet the ink budget. [PencilKit](https://developer.apple.com/documentation/pencilkit), [Android stylus APIs](https://developer.android.com/develop/ui/compose/touch-input/stylus-input/advanced-stylus-features) |

## Proposed boundaries and data flow

```text
Touch or pen --> Input normalization --> Live stroke preview --> Canvas
                        |                                       ^
                        v                                       |
                Completed edit --> Document and undo --> Compositor
                                        |
                              Autosave and gallery index
                                        |
                              Import and export services
```

- **Editor and input.** A pointer controller transforms samples into document coordinates. Preserve timestamps, device kind and normalized pressure where available. Retain tilt optionally. Define gesture ownership on pointer down, suppress incidental touch during pen strokes and handle cancellation cleanly. Start with Flutter pointer events and measure sample availability. If needed, evaluate native coalesced or historical samples and low-latency preview behind the same input contract. Predicted samples belong only to the preview. [Flutter PointerEvent](https://api.flutter.dev/flutter/gestures/PointerEvent-class.html), [Android stylus APIs](https://developer.android.com/develop/ui/compose/touch-input/stylus-input/advanced-stylus-features)
- **Document and history.** Store canvas dimensions, an ordered set of stable layer IDs, referenced assets, versioned brush parameters and replayable stroke and erase operations. MVP can expose one editable layer and separate protected reference or template surfaces. Commit one command per edit. Keep bounded session undo and redo. A reproducible render model lets Phase 2 add persistence and checkpoints without exposing temporary GPU caches in the file format.
- **Rendering.** Paint hot preview and committed content separately, invalidate only affected regions where practical and cache committed work within a measured memory budget. Apply partial erasure inside the editable compositing surface so the background remains visible. Version smoothing and brush semantics so older files retain their appearance. Evaluate tiled caches after measuring full-surface costs. One 2048 × 2048 RGBA buffer alone is 16 MiB before GPU copies, decoded imports or export buffers.
- **Storage.** Propose app-private document snapshots and asset files keyed by stable ID, with a SQLite index for titles, thumbnail metadata and updated times. Serialize saves per document, write revisions through temporary files and atomically replace the manifest after all assets are durable. Rebuild stale index entries from the committed manifests. Generate thumbnails after commit, clean orphaned temps on recovery and test migration with older files. Define backup behavior before release.
- **Import and export.** Inspect signatures and bounds before full decode, downsample oversized inputs within an agreed limit, normalize orientation and strip source metadata. Render exports from the document compositor with explicit background and reference visibility. Keep decoding and encoding away from interaction-critical work where APIs permit. Limit concurrent exports and clean temporary outputs.
- **Lessons and extensions.** Bundle versioned lesson manifests, localized instructions and audio, and references to illustration assets. Keep lesson state in the document and allow deterministic resume. MVP runs without a backend. A future sync or AI service would consume explicit user-approved copies through separate interfaces, with data handling rules reviewed before integration.

## Evidence required before stack selection

After planning review and authorization, compare the same scripted long continuous stroke, short pen strokes, eraser passes, zoomed rendering and concurrent autosave on an older supported iPad, an Android pen tablet and a lower-tier Android phone. Use the [performance protocol](testing-strategy.md). If Flutter misses ink or resource budgets, isolate preview, compositing and event delivery costs. Try a thin native adapter if sampling is the bottleneck. Compare Skia or a native renderer if paint or memory remains the bottleneck. Keep the portable document format in either case.
