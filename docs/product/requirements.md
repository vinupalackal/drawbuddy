# Software requirements — Draw Buddy

The owner now directs macOS Chrome and Safari first, followed by native iPhone and Android. The [cross-platform requirements amendment](../../openspec/changes/draw-buddy-cross-platform-mvp/traceability.md) proposes native equivalents while retaining canonical IDs. The accepted baseline below remains effective until the amendment is approved and synchronized.

Version 1.0; proposed requirements pending review. Confirmed: hybrid, all ages, web. P0 = MVP, P1 = enhancement, P2 = connected/AI, P3 = future. Responsive browser support does not imply native apps.

| ID | Requirement | Priority |
|---|---|---|
| DB-FR-001 | Responsive desktop/tablet/phone UI | P0 |
| DB-FR-002 | Guest access | P0 |
| DB-FR-003 | Junior/Learner/Creator modes | P0 |
| DB-FR-004 | Light/dark themes | P0 |
| DB-FR-005 | Offline drawing | P0 |
| DB-FR-006 | Local preferences | P0 |
| DB-FR-007 | Keyboard shortcuts | P1 |
| DB-FR-008 | Localization | P2 |
| DB-FR-009 | Optional accounts | P2 |
| DB-FR-010 | Multiple local profiles | P2 |
| DB-FR-101 | Freehand canvas | P0 |
| DB-FR-102 | Pencil/pen/marker/brush | P0 |
| DB-FR-103 | Brush width | P0 |
| DB-FR-104 | Color picker/palettes | P0 |
| DB-FR-105 | Eraser | P0 |
| DB-FR-106 | Undo/redo | P0 |
| DB-FR-107 | Zoom/pan | P0 |
| DB-FR-108 | Mouse/touch/stylus | P0 |
| DB-FR-109 | Canvas dimensions | P0 |
| DB-FR-110 | Stroke smoothing | P0 |
| DB-FR-111 | Autosave | P0 |
| DB-FR-112 | Pressure-sensitive strokes | P1 |
| DB-FR-113 | Fill/gradient | P1 |
| DB-FR-114 | Geometric shapes | P1 |
| DB-FR-115 | Layers | P1 |
| DB-FR-116 | Layer visibility/opacity/reorder | P1 |
| DB-FR-117 | Selection/transforms | P1 |
| DB-FR-118 | Symmetry | P1 |
| DB-FR-119 | Custom brush engine | P2 |
| DB-FR-120 | Advanced blending | P2 |
| DB-FR-121 | Time-lapse playback | P2 |
| DB-FR-122 | Vector tools | P3 |
| DB-FR-123 | Animation | P3 |
| DB-FR-201 | Categorized lessons | P0 |
| DB-FR-202 | Step-by-step visuals | P0 |
| DB-FR-203 | Guided practice canvas | P0 |
| DB-FR-204 | Reference overlay | P0 |
| DB-FR-205 | Reference opacity | P0 |
| DB-FR-206 | Lesson completion tracking | P0 |
| DB-FR-207 | Multiple lesson difficulty levels | P1 |
| DB-FR-208 | Hints | P1 |
| DB-FR-209 | Grid practice | P1 |
| DB-FR-210 | Challenges | P1 |
| DB-FR-211 | Personalized learning paths | P2 |
| DB-FR-212 | Voice guidance | P2 |
| DB-FR-213 | Teacher lesson collections | P3 |
| DB-FR-214 | Classroom assignments | P3 |
| DB-FR-301 | Coloring library | P0 |
| DB-FR-302 | Basic shape tracing | P0 |
| DB-FR-303 | Freehand coloring | P0 |
| DB-FR-304 | Tap-to-fill | P1 |
| DB-FR-305 | Alphabet/number tracing | P1 |
| DB-FR-306 | Adjustable tracing difficulty | P1 |
| DB-FR-307 | Custom template import | P1 |
| DB-FR-308 | Tracing feedback | P2 |
| DB-FR-309 | AI coloring pages | P2 |
| DB-FR-310 | Printable worksheets | P2 |
| DB-FR-401 | Drawing ideas | P2 |
| DB-FR-402 | Step-by-step AI guidance | P2 |
| DB-FR-403 | Palette suggestions | P2 |
| DB-FR-404 | Sketch analysis with authorization | P2 |
| DB-FR-405 | Constructive feedback | P2 |
| DB-FR-406 | Proportion/alignment feedback | P2 |
| DB-FR-407 | Age-appropriate AI | P2 |
| DB-FR-408 | Generated reference images | P3 |
| DB-FR-409 | Photo-to-tracing | P3 |
| DB-FR-410 | Voice AI | P3 |
| DB-FR-411 | Usage/cost limits | P2 |
| DB-FR-412 | Local inference | P3 |
| DB-FR-501 | Save editable projects | P0 |
| DB-FR-502 | Reopen projects | P0 |
| DB-FR-503 | Rename/duplicate/delete | P0 |
| DB-FR-504 | Thumbnails | P0 |
| DB-FR-505 | PNG/JPEG export | P0 |
| DB-FR-506 | Editable project import/export | P0 |
| DB-FR-507 | Search/filter | P1 |
| DB-FR-508 | Folders/collections | P1 |
| DB-FR-509 | SVG/PDF export where supported | P1 |
| DB-FR-510 | Version history | P2 |
| DB-FR-511 | Cloud backup/sync | P2 |
| DB-FR-512 | Private sharing | P2 |
| DB-FR-513 | Collaborative drawing | P3 |
| DB-FR-601 | Personal learning progress | P0 |
| DB-FR-602 | Achievements | P1 |
| DB-FR-603 | Daily challenges | P1 |
| DB-FR-604 | Skill levels | P1 |
| DB-FR-605 | Creative goals | P2 |
| DB-FR-606 | Parent-managed progress | P2 |
| DB-FR-607 | Private classroom challenges | P3 |

## Behavioral constraints
- Drawing coordinates remain stable under zoom, pan and device pixel ratio changes. Pointer cancellation must not leave a stuck tool. Pressure is capability-dependent; graceful fallback required.
- Undo/redo restores document state; new edits invalidate the redo branch. Erasing is a reversible operation.
- Autosave commits atomically; storage failure is visible and export/recovery remains available where possible. Browser storage eviction and private browsing limitations must be disclosed.
- Lessons are versioned, licensed and usable offline; reference overlays are separate from editable artwork and excluded from exports unless explicitly included.
- AI suggestions are advisory and non-destructive. No artwork leaves the device without appropriate authorization. Online features fail independently of drawing.
- Editable project imports validate schema, sizes and assets before committing; reject malformed/unsupported files without damaging existing projects.

See the [testing strategy](../testing/strategy.md) for acceptance scenarios and proposed quantitative targets.
