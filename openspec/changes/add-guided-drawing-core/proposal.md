# Proposal: Guided drawing core (MVP)

## Why

Kids want to draw the things they love — a pet, a car, a cartoon from a photo — but a
finished picture is overwhelming. They don't know where to start, which tools to pick up,
or whether they're "doing it right". Video tutorials go too fast and can't see the child's
paper. DrawBuddy breaks any picture into small, doable steps, tells the child what
materials to grab, checks each step from a photo of the paper, and cheers them on.

## What Changes

- **Pick what to draw**: upload/take a photo, or choose from a built-in library of
  ready-made drawings. The finished target drawing is always shown first.
- **Generate a lesson**: the picture is turned into a line-art target and broken into
  ordered steps (big shapes → outline → details → shading → color), at the child's level.
- **Every drawing type and color medium**: line art, sketch, cartoon, realistic, portraits,
  landscapes, perspective, patterns/mandalas, rangoli & folk art, lettering, comics and more;
  crayons, colored pencils, markers, oil/soft pastels, watercolor, poster, acrylic, gouache,
  charcoal, ink and mixed media — each with its own step order, techniques and safety notes.
- **Materials checklist**: before starting, the app lists exactly what to take
  (pencil grade, eraser, paper, crayons / colored pencils / markers / watercolors) and
  offers swaps for what the family has at home.
- **Step player**: one step at a time with highlighted new lines, read-aloud
  instructions and a tip. The child taps "I'm done" to move on; can go back or replay.
- **Draw in boxes (grid method)**: optional square grid over the finished drawing and every
  step, with labelled boxes (A1, B2…), box-by-box zoom, grid size by count or by paper box
  size, a "draw your boxes" step, printable grid sheets and feedback that points to boxes.
- **Check-in & feedback**: at any step the child can snap a photo of their paper;
  the app compares it with the step target and gives 1 praise + 1 gentle suggestion.
- **Share progress**: intermediate and final photos can be shared with approved family
  members only (parent-approved), who can react and leave kind notes.
- **Phones, tablets and web**: one app for iPhone/Android phones, iPad/Android tablets
  and web browsers (installable PWA), with responsive layouts, web upload/webcam,
  phone-as-camera QR handoff, keyboard shortcuts and cross-device sync.
- **Child safety & parent controls** baked in from day one.

Out of scope for this change: on-screen digital drawing, skill curriculum, daily
practice, portfolio, badges, painting-technique lessons (see `add-skill-growth`),
classroom/teacher mode, public galleries of any kind.

## Capabilities

### New Capabilities
- `reference-capture`: getting a source picture (camera, photo library, built-in library) and showing the finished target first
- `lesson-generation`: turning a reference into a line-art target and ordered, level-appropriate steps
- `art-styles-and-media`: all drawing types and coloring/painting media, with medium-specific step order, techniques, surfaces and color mixing
- `grid-drawing`: square grid overlay, box labels, box-by-box mode, paper-sized grids, printable grid sheets, grid-aware feedback
- `materials-guide`: per-lesson checklist of tools/colors with home substitutions
- `guided-steps`: the step-by-step player, navigation and completion flow
- `progress-feedback`: per-step photo check-ins, comparison and encouraging suggestions
- `family-sharing`: sharing intermediate/final results with approved family members
- `platform-support`: phone, tablet and web apps, responsive layouts, web input, cross-device sync and offline/PWA
- `child-safety`: parental gate, consent, content filtering and data handling

### Modified Capabilities
<!-- none — first change -->

## Impact

- New app for iOS, Android and web (one Expo/React Native codebase, React Native Web), backend API, AI vision/language pipeline, object storage.
- **New child data collected**: drawing photos, nickname, age band, avatar. No real name,
  location, contacts or face images of the child are required; parent email only.
- Requires verifiable parental consent flow before any photo upload leaves the device.
