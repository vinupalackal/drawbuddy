# Paired actual-browser calibration review

All 49 recorded files in the owner session passed manifest verification. The capture and runtime records match the v3 release inventories, served asset hashes and protected fixture hash. All four reopened documents match the fixture at revision 1. The four extracted PNGs are pixel-identical to their recorded viewport crops. The same manifest and release checks remain required for future sessions. [Owner validation](../runtime/session-20261204T033901637462Z/validation-20261204T033901637462Z/validation.json)

Chrome 158.0.8127.108 ran from the installed Google Chrome app. Safari 26.6.2 ran through /usr/bin/safaridriver with matching installed product, capability and user-agent versions. Both Flutter runtime records identify the drawing RenderBox as the crop source and now contain a valid crop and all four required artifacts. Chrome used the chromium CanvasKit assets, while Safari used generic CanvasKit assets. Draw stacks in both browsers show CanvasKit-linked WebGL 2 calls. React draw stacks show Canvas 2D calls in both. Fallback behavior remains unverified. Both Chrome cells logged a resource 404 without a URL in the console record. The expected asset hashes and app readiness were verified.

## Raster evidence

| Pair | Differing pixels | Near guide or brush edges | Away from edges | Maximum channel delta |
| --- | ---: | ---: | ---: | ---: |
| Chrome original | 1,996 | 1,344 | 652 | 87 |
| Safari original | 412,493 | 4,340 | 408,153 | 107 |
| Safari after experimental ICC conversion | 412,493 | 4,340 | 408,153 | 110 |

Chrome React's CSS interior starts at y = 180.375. At DPR 1 the extractor rounds down to viewport row 180. This samples the fractional top boundary where the 1 CSS pixel border is composited with the white interior. All 630 pixels at raster x = 0–629, y = 0 are RGBA (185, 193, 213, 255), against expected (255, 255, 255, 255). The other 10 out-of-region pixels are near the reference dot in rows 319–322. These are localized close to brush transitions, but their cause and permissible edge envelope require finer geometry and matched pixel-phase evidence. An arbitrary row deletion would change the mapping between raster and logical coordinates.

Safari viewports were 1200 × 848 CSS pixels and 2400 × 1696 device pixels. The reported interior CSS sides were 593.59375 and approximately 593.6, which correctly round to the recorded 1187-pixel crop at DPR 2. React bounds started at CSS (9, 174.875), Flutter at (12, 132). React uses the bordered DOM rectangle to compute its backing store, which implies 1191 pixels under the captured conditions. Flutter's internal backing size was not measured. Matching cropped dimensions alone cannot establish matching backing geometry or identical subpixel phase.

Both Safari viewport PNGs include cICP bytes [12, 13, 0, 1] and the same Apple Display ICC profile. The cropped PNGs retain that ICC profile. The tested pixels are opaque throughout. Chrome had no embedded color-space or gamma chunks. Pillow 12.2.0 and LittleCMS 2.18 converted both original crops from the embedded display ICC to sRGB with relative colorimetric intent. The original safari probe deltas A [2, 6, 1] and B [2, 6, 0] became A [0, 1, 1] and B [0, 1, 0]. This explains most of the shared probe offsets. Flutter's exact out-of-region count fell from 138,370 to zero. React's fell from 473,087 to 408,087, with widespread one-level background variation remaining. The capture cannot isolate screenshot/compositing quantization from React's rendered background. The strict exact-color diagnostic flags these differences even where they are one channel level. It remains distinct from the provisional interior tolerance. The pair count did not improve and the largest residual still needs localization to the drawing and guide geometry before threshold approval.

The diagnostic output includes original and experimental heatmaps, connected-region bounding boxes, color distributions, per-pixel maximum-delta histograms and derived SHA-256 digests. The conversion is a diagnostic only. No acceptance tolerance changed. [Machine-readable analysis](derived/analysis.json) · [Chrome heatmap](derived/chrome-original-heatmap.png) · [Safari original heatmap](derived/safari-original-heatmap.png) · [Safari sRGB heatmap](derived/safari-icc-to-srgb-heatmap.png)

## Timing and task disposition

| Cell | Pointer observations | Submissions | Frame callbacks | Persistence completions | Readiness marks |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chrome A | 6 | 6 | 27 | 3 | 1 |
| Chrome B | 6 | 6 | 23 | 3 | 1 |
| Safari A | 6 | 3 | 10 | 3 | 1 |
| Safari B | 6 | 3 | 12 | 3 | 1 |

Each cell observed three automated pointer-down/up pairs and three autosave completion measures. This resolves Flutter's previous absence of calibration events. Chrome event and receipt timestamps are consistent with the same page clock. Safari event timestamps were about 816 billion ms while receipt times were on the page clock, so subtracting them is invalid. The collector now keeps raw readings and flags events outside the calibration clock window. Frame callbacks do not prove rendered frames or presentation. Submission and autosave marks are useful instrumentation observations, but the run does not establish per-event input-to-submit timing, cold startup, or physical display timing.

Task 0.1 remains open. This host now has captured actual Chrome and Safari renderer evidence. Fallback behavior and the remaining approved physical roles still need observations or explicit blocker records. Task 0.2 remains open pending comparable crop geometry and final raster tolerance calibration, Safari clock verification, controlled-condition evidence, and coverage review for DB-AS-018 and DB-AS-029–034. Task 1.1 remains complete. Progress is 1/17, with zero comparative cells and measured repetitions.

Capture the same reference at matched integer-device-pixel interior bounds on both candidates. Record CSS and backing dimensions, actual DPR, screenshot profile, and independent surface pixels where the browser supports them. A flat color target captured both from the surface and via WebDriver would help localize the remaining Safari background variation. Retain complete draw and fallback diagnostics and a Safari trace with event receipt, processing, and submission on a verified common clock. Physical contact-to-ink calibration needs an external capture of the input action and first visible ink on the same timebase, with the camera sampling rate, display refresh, and uncertainty recorded. This evidence is required before timed comparative workloads.
