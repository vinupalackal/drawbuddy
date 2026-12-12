# Design

## Context

Greenfield app. The child draws on paper; the phone/tablet is a coach propped next to
the page. The hard parts are (1) turning an arbitrary photo into sensible drawing steps
and (2) giving useful, kind feedback from a phone photo of a pencil drawing.

## Goals / Non-Goals

**Goals:**
- Lesson ready within ~20 s of choosing a photo; library lessons instant and offline.
- Step ordering that matches how art teachers teach (shapes → outline → details → shade → color).
- Feedback that is specific and encouraging, never a score.
- Privacy by default: minimal cloud processing of child photos.

**Non-Goals:**
- Pixel-perfect accuracy scoring.
- On-screen digital drawing (later change).
- Public community features.

## Architecture

```
┌──── App: Expo + React Native (iOS, Android) + React Native Web (PWA) ─┐
│ Reference picker → Crop/subject tap → Preview → Materials → Step player│
│ On-device: page detection & perspective fix, image downscale,          │
│ TTS (OS voices), lesson cache (SQLite), library packs                  │
└──────────────┬───────────────────────────────────────────────────────┘
               │ HTTPS (parent-consented profiles only)
┌──────────────▼──────────────── Backend (FastAPI / Python) ───────────┐
│ Safety gate → Lesson pipeline → Feedback service → Family sharing API │
│ Postgres (profiles, lessons, steps)  · Object storage (encrypted)      │
└──────────────┬───────────────────────────────────────────────────────┘
               │
        Vision-language model + image models (via provider API)
```

## Decisions

### D1. Lesson pipeline = classic vision + LLM, not LLM alone
1. Subject segmentation (background removal) on the tapped subject.
2. Line-art extraction: edge detection (e.g. Canny / learned line-art model) → vectorize
   to SVG paths (potrace) → simplify by difficulty (Douglas–Peucker tolerance + drop
   short paths).
3. Shape fitting: fit circles/ellipses/rectangles to major regions to create the
   step-1 guide shapes.
4. Step planning: a vision-language model receives the reference, the SVG path list
   (with IDs, bounding boxes) and the ordering rules, and returns JSON:
   `[{step, title, path_ids[], instruction, tip, colors[]}]`.
5. Validation: every path assigned exactly once; 4–15 steps; text passes the reading-level
   and tone checks; otherwise retry once, then fall back to a rule-based order
   (largest-area paths first).
*Alternative considered:* image-generation model drawing each step image — rejected:
inconsistent between steps and hard to highlight "what's new".

### D1b. Style profiles and medium profiles are data, not code
Each drawing type is a `StyleProfile` (simplification tolerance, proportion rules,
construction method, prompt fragment). Each medium is a `MediumProfile` (materials,
surface, ordered coloring stages, dry times, technique cards, safety notes). The step
planner composes: construction steps from the StyleProfile + coloring stages from the
MediumProfile. Adding a new style or medium = adding a JSON profile and test lesson.

### D1c. One codebase for phone, tablet and web
Expo + React Native with React Native Web gives iOS, Android and a web PWA from one
TypeScript codebase. Layout uses three breakpoints (phone < 600 dp, tablet 600–1024,
desktop > 1024). Step pictures are SVG, so they render crisply on every screen.
Platform differences:
| Feature | Phone | Tablet | Web |
|---|---|---|---|
| Photo input | Camera, library | Camera, library | File, drag-drop, paste, webcam, phone QR handoff |
| Page detection | On-device (native) | On-device (native) | In-browser (WASM OpenCV) |
| Read-aloud | OS voices | OS voices | Web Speech API, cloud TTS fallback |
| Voice commands | OS speech | OS speech | Web Speech API where supported |
| Offline | SQLite lesson cache | SQLite lesson cache | Service worker + IndexedDB |
| Keep awake | Native API | Native API | Screen Wake Lock API |
| Notifications | Push | Push | Web push (parent only) |
| Child sign-in | Device profile | Device profile | Avatar + picture password |
Sync: all state is server-authoritative with an offline queue; QR handoff pairs a phone
to a web/tablet lesson over a short-lived, family-scoped session token and pushes
check-ins over WebSocket.
*Alternative considered:* Flutter (also targets web) — rejected because SVG/text
accessibility and SEO-free PWA install are smoother with React Native Web.

### D1d. Grid is a view layer over the lesson SVG
The lesson SVG is placed on a square-celled canvas: choose rows×cols from the preset or
from paper size ÷ box size (minus margins), scale the drawing to fit, pad the rest with
blank margin — never stretch. The grid is a separate SVG layer (lines, optional diagonals,
A–Z / 1–n labels), so it works on every step, every device and in printed PDFs. For each
step, path bounding boxes are intersected with cells to know which boxes contain new lines
(used by box-by-box mode and to skip empty boxes). Box-by-box mode = SVG viewBox zoomed to
one cell plus a dimmed neighbour ring. For grid-aware feedback, the child's paper grid lines
are detected (Hough lines) to align the photo cell-to-cell, then differences are reported
per cell.

### D2. Steps are cumulative SVG layers
Each step references path IDs; the player renders earlier steps grey and current
step colored, and animates strokes from path data. Same format for library lessons
(authored by artists in a simple editor and shipped as packs).

### D3. Feedback compares structure, not pixels
Child photo → on-device page detection & deskew → cloud: align to step target
(feature matching / similarity transform) → compute coarse signals (relative size and
position of main shapes, missing major parts, coverage of colored regions) → the
language model writes one Glow + one Grow from those signals and the step's skill.
Fallback when alignment fails: generic step tip.

### D4. On-device vs cloud
| Work | Where | Why |
|---|---|---|
| Page detection, deskew, downscale | Device | Speed; less data sent |
| TTS read-aloud | Device (OS voices) | Offline, free |
| Library lessons | Device (packs) | Offline use |
| Segmentation, line art, step planning | Cloud | Model size |
| Feedback analysis | Cloud | Needs vision model |
Originals are deleted after processing unless the parent opts in (child-safety spec).

### D5. Safety layer
One shared `SafetyGate` service: image moderation on upload, text moderation +
reading-level check on all AI and family text, face detection → stylize. All child-visible
content passes it; failures are logged for the parent without storing the content.

### D6. Data model (core)
`Family` 1–n `ChildProfile` (nickname, ageBand, handedness, artBox[]) ·
`Lesson` (source: upload|library, difficulty, svg, materials[]) 1–n `Step`
(order, pathIds[], instruction, tip, colors[], audioUrl) ·
`Attempt` (child, lesson, currentStep, status) 1–n `CheckIn` (step, photoUrl, glow, grow) ·
`Share` (checkIn, status: pending|approved, reactions[], notes[]).

## Risks / Trade-offs

- **Bad step plans for unusual photos** → difficulty regen, "make it easier", library fallback.
- **Feedback misreads faint pencil** → tips for lighting, contrast boost, generic fallback.
- **AI cost per lesson** → cache by image hash, downscale, batch library generation.
- **Over-reliance on copying** → creativity features in `add-skill-growth`.
- **COPPA scope** → legal review before launch; no third-party SDKs that collect data.
