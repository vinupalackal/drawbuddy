# Draw Buddy product requirements

> Historical mobile-canvas draft. For current web planning, see the [corresponding web document](product/requirements.md). The scope and recommendations below record earlier exploration.

**Proposed scope.** IDs provide traceability into future OpenSpec scenarios. The numbered limits, supported formats and phase assignments are candidates for review.

## MVP

| ID | Requirement and observable outcome |
| --- | --- |
| M01 | Create an editable blank drawing on iOS and Android phones and tablets. The canvas separates document coordinates from the viewport. Fit-to-screen and explicit zoom controls preserve mark placement when the viewport changes. |
| M02 | Draw continuous finger or pen strokes with pencil and marker presets, size controls, named palette swatches and a custom color picker. Show immediate marks, including a single tap. A stroke eraser clears pixels from editable art and leaves the page background and references intact. |
| M03 | Undo and redo one completed edit at a time, including erasing and reference changes. Keep at least 50 recent operations in the active session within the supported workload. A new edit clears redo. Committed artwork reopens after restart. |
| M04 | Run a short set of bundled human-authored lessons. Show the finished example, highlight the current step, provide short text and offline audio, and offer next, back and replay. Save progress and artwork together. Step advancement is learner-controlled. |
| M05 | Start a drawing from bundled line-art templates. Keep outlines on a protected surface and allow freehand coloring with the same tools. |
| M06 | Support Apple Pencil on compatible iPads and active stylus input on validated Android hardware. Use pressure for width when signaled and a fixed width otherwise. Suppress accidental palm marks while the pen draws on supported devices. Finger drawing works without accessory setup. |
| M07 | Autosave editable drawings and lesson progress to a local gallery. Reopen, rename, duplicate and delete items with thumbnail previews. Show save errors and preserve the last valid revision when possible. |
| M08 | Import a JPEG or PNG reference through a system picker with orientation applied. Keep it separate from editable strokes. Export an image as PNG or JPEG at document size through system UI. Show a preview and clarify whether references appear. A canceled picker or share sheet leaves artwork intact. |
| M09 | Create, draw, learn, save, reopen, import accessible local files and generate export files in airplane mode from the first launch after installation. The receiving app or provider controls its own availability. |
| M10 | Label and announce tools, colors, selections, save errors and lesson position for VoiceOver and TalkBack. Support large text, meaningful non-color cues, reduced motion, large touch targets and button alternatives to pinch or complex gestures. Provide readable lesson descriptions and audio controls. |
| M11 | Use app-private storage and scoped system pickers. Keep accounts, ads, tracking SDKs and remote artwork processing outside the MVP. Gate outbound sharing in the child experience, strip source metadata from new exports, and provide clear local deletion and device-storage explanations. |
| M12 | On the agreed baseline devices, sustain the workload and meet the proposed frame, latency, memory and durability budgets in the [testing strategy](testing-strategy.md). When an import or edit exceeds limits, give a clear recovery path and leave the existing drawing intact. |

## Phase 2

| ID | Requirement and observable outcome |
| --- | --- |
| P21 | Add user-managed layers with order, names, visibility, opacity, locking and deletion. Composite screen and export consistently. Undo layer mutations alongside strokes. |
| P22 | Add bounded persistent undo across reopen and named revision checkpoints. Restore a checkpoint as a new revision and preserve the current artwork. |
| P23 | Expand authored lessons, creativity prompts and coloring packs. Evaluate bounded fill on closed regions, with undo and visible feedback when no fill is possible. Introduce pressure curves and tilt where hardware supports them. |
| P24 | Export and import a versioned editable Draw Buddy package. Validate document version and assets before import. Open it as a separate drawing and handle unsupported versions without modifying originals. |
| P25 | If approved, offer one-time content packs from an adult area, restore purchases, and keep downloaded packs available offline per the approved entitlement policy. |

## Phase 3

| ID | Requirement and observable outcome |
| --- | --- |
| P31 | Offer opt-in local portfolio progression and practice paths. Keep effort-based feedback and let a caregiver clear progress. Evaluate PDF portfolios and local replay of retained edit events. |
| P32 | Evaluate advanced brushes, larger canvases, tiled rendering and platform pen shortcuts against device budgets and compatibility. |
| P33 | If approved, add private backup or family sharing with an adult-controlled account, consent where required, scoped access, deletion and revocation. Define offline conflict behavior before promising sync. |
| P34 | If approved, extend the curriculum with paper-friendly grids, printable sheets and materials guidance. |

## Future enhancements

| ID | Requirement and observable outcome |
| --- | --- |
| F01 | Evaluate opt-in AI assistance for prompts, step suggestions or encouraging feedback. Preserve a fully usable authored path and keep AI outputs out of the editable artwork until explicitly accepted. Gate any processing of child data on approved privacy, safety and quality criteria. |
| F02 | Evaluate web or desktop access, professional interchange formats and school licensing after the core experience is validated. Each expansion requires its own audience, compatibility and distribution review. |
