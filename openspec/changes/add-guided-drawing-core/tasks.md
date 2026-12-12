# Tasks

## 1. Foundations

- [ ] 1.1 Scaffold Expo (React Native, TypeScript) app with React Native Web; iOS, Android and web builds in CI
- [ ] 1.2 Scaffold FastAPI backend, Postgres schema (D6), encrypted object storage
- [ ] 1.3 Parent account, verifiable consent flow, child profiles (nickname, age band, handedness)
- [ ] 1.4 Parent gate component; put settings, sharing settings and exports behind it
- [ ] 1.5 Tests: consent required before upload; parent gate blocks settings

## 1b. Phone, tablet and web support

- [ ] 1b.1 Responsive layout system with phone/tablet/desktop breakpoints and 48-pt touch targets
- [ ] 1b.2 Web photo input: file picker, drag-and-drop, paste, webcam capture
- [ ] 1b.3 In-browser page detection (WASM OpenCV) for web check-ins
- [ ] 1b.4 Phone-as-camera QR handoff (pairing token + WebSocket push)
- [ ] 1b.5 Web keyboard shortcuts and full keyboard navigation
- [ ] 1b.6 Cross-device sync with offline queue; resume on any device
- [ ] 1b.7 PWA: manifest, service worker, IndexedDB lesson cache, Wake Lock
- [ ] 1b.8 Web child sign-in (avatar + picture password); no third-party cookies or scripts (CSP)
- [ ] 1b.9 Tests: same lesson on phone/tablet/web; QR handoff; offline PWA lesson; keyboard next; resume across devices

## 2. Safety layer

- [ ] 2.1 SafetyGate service: image moderation, text moderation, reading-level + tone check
- [ ] 2.2 Face detection → stylized reference; original deletion job after generation
- [ ] 2.3 Parent safety log (events only, no content)
- [ ] 2.4 Tests: unsafe image rejected; blocked note held; no tracker domains in network audit

## 3. Reference capture

- [ ] 3.1 Camera capture + photo library picker (JPEG/PNG/HEIC ≤ 20 MB) with friendly errors
- [ ] 3.2 Crop/rotate screen and "tap the main thing" subject selection
- [ ] 3.3 Built-in library browser (categories, difficulty filter, offline packs)
- [ ] 3.4 Preview screen: finished line art + colored version, step count, time, difficulty
- [ ] 3.5 Tests: capture, pick, crop, offline library lesson, oversized file

## 4. Lesson generation pipeline

- [ ] 4.1 Segmentation + background removal endpoint
- [ ] 4.2 Line-art extraction, vectorization to SVG, difficulty simplification
- [ ] 4.3 Guide-shape fitting for step 1
- [ ] 4.4 Step planner prompt + JSON schema; validation and rule-based fallback
- [ ] 4.5 Instruction TTS (device) and "make it easier/harder" regeneration
- [ ] 4.6 Tests: golden set of 30 photos — ordering rules, 4–15 steps, every path assigned once

## 4b. Drawing types and media

- [ ] 4b.1 Style profiles for each drawing type (simplification rules, step-1 construction method: shapes, horizon/vanishing points, dot grid, proportion grid)
- [ ] 4b.2 Medium profiles: materials, surface, step-order template, dry-time timers, safety notes
- [ ] 4b.3 Technique card library (hatching → wet-on-wet, ~30 cards) with short demos
- [ ] 4b.4 Palette extraction + "mix it" recipes from the art box
- [ ] 4b.5 Style + medium pickers on preview screen; regenerate on change
- [ ] 4b.6 Tests: cartoon vs realistic targets differ; watercolor dry timer; marker outline last; perspective starts with horizon; rangoli symmetric

## 4c. Draw in boxes (grid)

- [ ] 4c.1 Square-cell canvas fitting with padding (no stretching) for any picture shape
- [ ] 4c.2 Grid overlay layer: presets, paper-size/box-size mode, color, thickness, transparency, diagonals
- [ ] 4c.3 Row/column labels (A1…) with tap-to-highlight and read-aloud
- [ ] 4c.4 Path-to-cell mapping per step; box-by-box zoom mode with next/previous and empty-box skip
- [ ] 4c.5 Auto "Draw your boxes" step 0, ruler in materials, grid clean-up step adapted by medium
- [ ] 4c.6 Printable grid sheet PDF (empty grid + gridded reference) for Letter and A4
- [ ] 4c.7 Paper-grid detection for check-ins and per-box Grow tips
- [ ] 4c.8 Tests: cells square on phone/tablet/web; tall photo padded; Letter 1-inch = 7×9; empty box skipped; feedback names correct box

## 5. Materials guide

- [ ] 5.1 Materials checklist screen with tick-off and "I have everything!"
- [ ] 5.2 Color swatches linked to coloring steps
- [ ] 5.3 "My art box" settings and substitution rules (missing color, medium swap)
- [ ] 5.4 Material tip cards with short animations
- [ ] 5.5 Tests: watercolor → colored pencil swap; missing-color suggestion

## 6. Step player

- [ ] 6.1 Cumulative SVG renderer: grey previous steps, highlighted new lines (color-blind-safe)
- [ ] 6.2 "Show me" stroke animation with pause and slow motion
- [ ] 6.3 "I'm done!" flow, celebration, final "You drew it!" screen
- [ ] 6.4 Back/replay, save and resume, keep-awake, stand mode
- [ ] 6.5 Voice commands (next/back/repeat), left-handed layout, large text, captions
- [ ] 6.6 Tests: advance, resume after restart, voice "next", left-handed layout

## 7. Check-ins and feedback

- [ ] 7.1 On-device page detection + perspective correction
- [ ] 7.2 Side-by-side and overlay-slider compare view
- [ ] 7.3 Alignment + structural signals service (size, position, missing parts, color coverage)
- [ ] 7.4 Glow/Grow generator with tone filter and generic fallback
- [ ] 7.5 Tests: proportion suggestion, creative addition praised, dark photo fallback, never blocks progress

## 8. Family sharing

- [ ] 8.1 Family circle invites and membership
- [ ] 8.2 Share from any step/final with sticker + voice note and step label
- [ ] 8.3 Parent approval queue + auto-approve setting, push notifications
- [ ] 8.4 Reactions, filtered notes, preset-only mode; parent-only export
- [ ] 8.5 Tests: pending approval, child cannot export, filtered note held

## 9. Data control and wellbeing

- [ ] 9.1 Parent data view/download/delete (30-day completion incl. backups)
- [ ] 9.2 Daily limit, quiet hours, 30-minute break card
- [ ] 9.3 Tests: full delete removes all records and files

## 10. Verify

- [ ] 10.0 Device matrix pass: small phone, large phone, iPad, Android tablet, Chrome, Safari, Edge, Firefox, Chromebook
- [ ] 10.1 Usability test with 5 kids (ages 6–12) on 3 library + 3 photo lessons; record where they get stuck
- [ ] 10.2 Accessibility pass (read-aloud, large text, high contrast) on every child screen
- [ ] 10.3 Privacy/COPPA review before beta
- [ ] 10.4 `openspec validate add-guided-drawing-core --strict` passes
