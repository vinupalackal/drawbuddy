# Draw Buddy testing strategy

> Historical mobile-canvas draft. For current web planning, see the [corresponding web document](testing/strategy.md). The scope and recommendations below record earlier exploration.

**Proposed release criteria.** Freeze the device matrix, benchmark inputs and limits after D02 and D13. Test with synthetic drawings and fixtures.

## Coverage

| Scope | Verification |
| --- | --- |
| M01–M03 canvas, tools and history | Unit test transforms, tap dots, smoothing, stroke/erase replay and undo branch truncation. Check input cancellation and zoom anchoring. Use compositor image comparisons with tolerance for antialiasing, including partial erasure over a transparent surface. |
| M04–M05 lessons and templates | Airplane-mode integration from fresh install through lesson launch, replay, back, pause and process restart. Verify next-step emphasis, localized assets/audio, template isolation, saved progress and independent editing. |
| M06 pen | Use physical Apple Pencil and an Android active pen for pressure, pen-up, palm contact, rotation and pen/finger handoff. Repeat the flow on a phone with touch and basic single-pointer input. |
| M07 gallery and consistency | Test create, rename, duplicate, delete and stale thumbnail regeneration. Inject full-disk, kill during save, corrupt revision, old format and index/manifest disagreement. Reopen the last valid revision. Verify overlapping saves cannot restore stale state. |
| M08–M09 media and offline | Test valid PNG/JPEG, alpha, orientation, hostile dimensions, truncated data, mismatched type, canceled picker and failed destination. Compare exports with the canvas, verify metadata stripping and repeat end-to-end flows with connectivity disabled. |
| M10 accessibility and usability | Complete creation, tool switching, undo, lesson navigation and gallery actions with VoiceOver and TalkBack. At largest supported text and reduced motion, verify labels, focus order, contrast and single-pointer alternatives. Include one-handed and early-reader sessions. |
| M11 security and privacy | Review dependencies, entitlements and platform backup settings. Monitor network and logs during launch and all core flows. Assert no unexpected traffic or artwork/metadata in diagnostics. Probe gate bypass via share shortcuts, lifecycle resets and navigation. Verify local delete, temporary file cleanup and export boundaries. |
| P21–P25 | Check layer ordering and opacity parity, history compaction, edit package round-trip and migration. For purchases, validate restore, canceled purchase, offline use and preserved access to existing drawings. |
| P31–P34, F01–F02 | Validate portfolio reset and replay, advanced canvas limits, any sync conflicts and access revocation. If AI is approved, test consent, output quality and safety, connectivity failures and the authored fallback. Validate any added platform independently. |

## Performance protocol

Use physical devices with release or profile builds, including an older supported iPhone and iPad with compatible Apple Pencil, a lower-tier Android phone and an Android active-pen tablet. Include current OS coverage and the minimum approved versions. Record device model, OS, refresh rate and renderer. Reset to a comparable thermal state and run each workload at least three times.

| Metric | Candidate budget and fixture |
| --- | --- |
| Canvas and frames | 2048 × 2048 document, 500 strokes with 60 points each, one editable surface and one protected reference. During 60 seconds of pan, zoom and drawing with autosave, target p95 frame time ≤ 16.7 ms at 60 Hz. Record UI and raster timing and missed frames separately. |
| Ink latency | Use high-speed video on fixed 60 Hz configurations. Target p95 ≤ 50 ms from contact to visible ink across at least 100 short marks per supported input/device combination. Record drops and visible palm marks separately. |
| Memory | Target ≤ 256 MiB peak process memory on the baseline during benchmark editing and a single full-size export. Record iOS physical footprint and Android PSS with matching per-platform baselines. Inspect graphics allocations and check for growth across repeated opens and exports. |
| Startup and saves | Target p95 ≤ 2 s to usable gallery on cold start. Target p95 ≤ 2 s from an idle completed edit to durable autosave, with no interaction stall. Confirm reopening the last acknowledged revision after forced termination. |
| Import and storage pressure | Proposed intake limit of 20 MiB encoded and 24 megapixels decoded before normalization. Confirm friendly rejection for over-limit or malformed inputs and verify drawing remains usable after temporary-file or disk pressure failures. |

## Release evidence

Run unit and widget checks on changes. Run core integration flows and format fixtures on both OS families in CI once available. Require physical hardware results for stylus, performance and assistive technology. For the first moderated round, propose six caregiver-consented child sessions across the two age bands. Aim for five of six children to make a first mark within 30 seconds and undo it without prompting. Observe independent lesson resume and confirm caregivers can explain local storage and outbound sharing. Record observed barriers and expected fixes. Test accounts and artwork should be synthetic except for expressly consented research artifacts, which need a deletion schedule.
