# v4 paired browser calibration

Verified 78 manifest entries, release and shared adapter hashes, HTTP asset hashes, fixture identity, revision 1 documents, and original crop pixels and source hashes. The session records calibration-v1 and measurement protocol v1. Installed Chrome 158.0.8127.108 and Safari 26.6.2 identities were recorded. All crops begin at device origin (0,0). React backing sizes match the 512 and 1024 pixel crops. Flutter RenderBox bounds match the crops, while observed WebGL buffers can include the full viewport and do not establish the drawing backing size. [Owner validation](../runtime/session-20261204T040251447750Z/validation-20261204T040251447750Z/validation.json)

## Raster disposition

Chrome passes the provisional reference calibration for this fixture. Both candidates match the reference exactly outside the one-device-pixel guide and brush edge masks. The historical 630-pixel border row is absent. Of 1,056 differing pixels, 1,024 occupy guide rows 230 and 281. React uses full guide color there while Flutter shows partial guide coverage. Both candidates have the same unambiguous interior and exterior rows. The remaining 32 pixels lie at the inner or outer brush edge. Both measured ink-weighted centroids are (256,256), with effective coverage of approximately 65.81 and 65.99 device pixels. The difference is consistent with edge coverage rather than displaced geometry. Maximum delta is 15 at an edge. All six probes match exactly. This finding applies to the tested fixture, browser and bounds.

| Safari diagnostic | React exact / within two / beyond two | Flutter exact / within two / beyond two | React probe deltas | Flutter probe deltas |
| --- | --- | --- | --- | --- |
| Original | 401,940 / 390,112 / 11,828 | 134,487 / 125,541 / 8,946 | 1 / 6 / 1 | 2 / 6 / 0 |
| ICC-to-sRGB | 372,265 / 360,756 / 11,509 | 32,471 / 23,525 / 8,946 | 1 / 1 / 1 | 0 / 1 / 0 |

These columns use the aggregate out-of-region mask. The independent narrow edge masks also report original beyond-two counts of 12,005 and 9,122 and normalized counts of 11,509 and 8,946. The paired difference remains 353,009 pixels after ICC conversion, including 349,359 away from known edges and 3,650 near them. Maximum delta changes from 28 to 29. The derived artifacts include masks, row and column distributions, connected components, color histograms, expected/observed RGBA counts and integrity hashes. [Machine-readable analysis](derived/analysis.json)

After normalization every aggregate beyond-two Flutter pixel is also present in React's mask. The shared 8,946 pixels are in rows 0–16. React's mask extends to row 29. Flutter's remaining beyond-two values are opaque neutral 251 and 252 where white 255 is expected. Reference guide and brush edges lie far from that top region. ICC conversion explains shared probe and guide shifts but leaves the localized top-region signal. The overlap across renderers points to a common browser or capture influence. The evidence does not isolate a specific compositing effect or establish a drawing defect or permissible background adjustment. Logical documents show no unexpected objects.

React's flat backing-store readbacks match all 12 independent patch expectations in both browsers. Safari screenshots in both candidates show raw profile-space deviations up to 117 on saturated green. The converted values are within one level except saturated green, which differs by 3 in both screenshots. Chrome's opaque patches are exact and Flutter's translucent composite differs by one. The v4 session saved direct flat readback only. The collector now saves the actual React reference backing bitmap and CSS background declaration as separate evidence. Its transparent bitmap precedes CSS guide and background compositing. Flutter final-surface readback remains blocked.

## Timing

Raw timestamps in each cell use the Safari event domain and are retained as observed. Receipt, frame, save and paint records use each document's common page clock. The table shows down/up pairs and the most relevant frame observations. Save end is start plus duration.

| Candidate / operation | Raw down / up ms | Receipt down / up ms | Tagged paint ms | Adjacent frame callbacks ms | Save end ms |
| --- | --- | --- | --- | --- | --- |
| React 1 | 816442538945 / 816442538949 | 321 / 322 | none | 318, 336 | 326 |
| React 2 | 816442538963 / 816442538964 | 336 / 337 | 336 | 336, 351 | 340 |
| React 3 | 816442538979 / 816442538981.0001 | 353 / 355 | 351 | 351 | 357 |
| Flutter 1 | 816442539076 / 816442539078.0001 | 450 / 452 | none | 449, 465 | 455 |
| Flutter 2 | 816442539095 / 816442539097 | 469 / 470.00000000000006 | 466 | 465, 482 | 472 |
| Flutter 3 | 816442539112 / 816442539114 | 486 / 487 | 483 | 482 | 490 |

Page time origins are 1796356975953 ms for React and 1796356977560 ms for Flutter. All six observations have complete gestures and saves. Operation 1 has no tagged paint in either trace. Operations 2 and 3 have only pre-release tagged paints, including paints before the new gesture began. They cannot be credited to either operation retrospectively. The collector advanced on save alone, closing the window before verifying a post-release paint and relabeling callbacks by the next open window. It now waits for save and the application paint hook after release on the same page clock. It records the window disposition and stops further gestures on timeout to prevent carrying a delayed callback into a later window. No candidate rebuild is required. Physical presentation remains unmeasured.

## Task disposition

Both browsers supplied observed React Canvas 2D and Flutter CanvasKit-linked WebGL 2 draws. Alternate fallback remains unverified. Task 0.1 also needs remaining required device evidence or documented blockers. Task 0.2 gains a Chrome provisional fixture pass and valid browser-internal Chrome correlations but still needs Safari calibration, controlled conditions, physical presentation calibration and remaining coverage. ICC normalization, any background allowance and final global tolerances require review. Task 1.1 remains complete, for 1/17 overall and 0/22 comparative cells.

From normal macOS Terminal, collect only Safari again with `bash benchmarks/run-local-benchmark.sh calibration --browser safari`. Use the original supported profile and keep the same viewport and display conditions. Compare the new reference backing bitmap with the screenshot while accounting for the separately composed CSS background. Retain both original and normalized evidence.
