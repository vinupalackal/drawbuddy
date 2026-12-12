# Safari timing and raster acceptance review

Both new Safari-only sessions passed integrity checks for all 52 manifest entries each. The release inventory, shared adapters, served hashes, fixture, original crop pixels, flat derivatives, installed Safari 26.6.2 identity and calibration-v1 / protocol v1 agree. New operation-window and reference-readback fields identify the corrected collector behavior. The session format does not include an independent collector source digest. Chrome was intentionally outside both sessions, and the earlier scoped Chrome provisional pass remains valid. [First validation](../runtime/session-20261204T041107536772Z/validation-20261204T041107536772Z/validation.json) · [Second validation](../runtime/session-20261204T041237448561Z/validation-20261204T041237448561Z/validation.json)

| Session UTC | Candidate | Operations 1 / 2 / 3 receipt-to-paint ms | Verdict by operation |
| --- | --- | --- | --- |
| 04:11:07 | React | 13 / 14 / 14 | PASS / PASS / PASS |
| 04:11:07 | Flutter | 15 / 15 / 15 | PASS / PASS / PASS |
| 04:12:37 | React | 15 / 15 / 13 | PASS / PASS / PASS |
| 04:12:37 | Flutter | 15 / 16 / 15 | PASS / PASS / PASS |

Every operation had unique down/up IDs, nondecreasing receipt times, a matching same-page-clock post-release paint and a completed save before its window closed. Each next gesture began after the prior window closed and all tagged paints fell in their own windows. Raw Safari timestamps remain preserved in their original clock domain. The previously invalid save-only sequencing is runtime verified as corrected for these runs. Physical actuation-to-visible-ink remains unmeasured. [Raw verification details](derived/review.json)

Both Safari screenshots reproduced exact candidate bytes across the original v4 run and both new runs. React's direct backing bitmap also reproduced exact bytes across the two new sessions. Recorded conditions agree on the Apple M5 MacBook Pro, macOS build, display, and AC power for the new runs. This does not establish identical browser, thermal or ambient conditions across all three runs.

React's reference readback is the actual visible canvas bitmap exported with toDataURL before CSS composition. It is 1024 × 1024 RGBA, tagged sRGB with EXIF metadata, and contains 320 nontransparent pixels. All alpha values in rows 0–29 are zero. The backing SHA-256 is `586d006b2a9536d8348f57005812bdad8af68c3f444f6effa8c07bc7a52e3abd`. An independent diagnostic applies the recorded 45% and 55% CSS stops at device-pixel centers, then composites the captured straight-alpha bitmap over that background in sRGB. It reproduces all three protected probes and yields zero unexpected pixels and zero deviations outside the one-pixel edge mask. This reconstruction excludes browser screenshot compositing. [Derived composite](derived/react-backing-css-composite.png)

The Safari screenshot path retains 11,509 React beyond-two-level pixels after normalization, all in rows 0–29. Flutter's 8,946 beyond-two-level pixels all fall within that same mask, in rows 0–16. This establishes that React's unexplained top-region pixels emerge downstream of the canvas bitmap. The CSS declaration is uniform white there, and even the normalized flat target exhibits 878 beyond-two-level pixels per candidate in its top-left white patch within the first 30 rows. ICC conversion affects the probes but leaves these spatial discrepancies. The evidence does not isolate viewport-relative composition, browser screenshot extraction or another downstream stage. Flutter's actual final backing surface remains unavailable.

To distinguish these stages, one isolated Safari diagnostic is warranted. Run from normal macOS Terminal with the same Safari zoom, display and automation configuration, using a new output directory:

```bash
node benchmarks/react-canvas/safari-raster-probe.mjs benchmarks/results/safari-raster-probe-01
```

The diagnostic collects fixed 512 CSS-pixel white CSS, opaque Canvas 2D, transparent Canvas 2D over CSS, and WebGL surfaces at the viewport origin, then moves the CSS target down by 64 CSS pixels. It retains original WebDriver screenshots, available readback, crop geometry and hashes, and uses the preserved reference session for comparison. Compare raw and ICC-to-sRGB top-region masks in viewport and surface coordinates. A defect that stays at the viewport top across surface types points to a viewport or capture stage. A defect that moves with or appears only on one surface bounds the affected composition path. This diagnostic is prepared and has not run.

Safari raster acceptance stays open. ICC normalization, a background allowance and any final global tolerance remain owner decisions. Task 0.1 remains open for applicable renderer fallback and remaining physical-device evidence. Task 0.2 gains a runtime verified Safari operation-window criterion but retains its raster, controlled-condition and physical timing requirements. Task 1.1 remains complete. Progress is 1/17, with 0/22 comparative cells and zero measured comparative repetitions.
