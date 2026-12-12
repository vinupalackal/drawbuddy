# Safari raster probe acceptance review

The owner-run diagnostic preserves five viewport PNGs, two direct Canvas 2D bitmaps and the probe record. All seven PNG hashes match the record. The repeated invocation reported EEXIST when creating the already populated evidence directory. This is an output-path collision before browser startup. [Original probe record](../safari-raster-probe-01/probe.json)

Safari 26.6.2 ran through /usr/bin/safaridriver in a WebKit automation session. All viewport reports agree at 1200 × 848 CSS pixels and DPR 2. The corresponding PNGs are 2400 × 1696 RGBA pixels with fully opaque alpha. Every target is 512 × 512 CSS pixels. Four start at the viewport origin; the offset CSS target starts at CSS y = 64. The probe specifies opaque white for the visible ground in all cases. Hardware and display identity, refresh, browser zoom, power, thermal conditions, execution timestamp and collector source digest are absent from the probe record. The report therefore applies to the recorded captures and settings, not all Safari environments.

The original viewport PNGs carry the same Apple Display ICC profile and cICP bytes [12, 13, 0, 1], plus EXIF. No gAMA chunk is present. The direct Canvas 2D PNGs carry an sRGB chunk and EXIF. The derived screenshot uses Pillow and LittleCMS with relative colorimetric intent from the embedded ICC to sRGB. Original and derived statistics are retained separately. [Counts, row distributions, components, histograms and derived hashes](derived/analysis.json)

| Screenshot surface | Original exact / within two / beyond two / max | sRGB exact / within two / beyond two / max |
| --- | --- | --- |
| CSS white | 32,471 / 23,525 / 8,946 / 4 | 32,471 / 23,525 / 8,946 / 4 |
| Opaque Canvas 2D | 32,471 / 23,525 / 8,946 / 4 | 32,471 / 23,525 / 8,946 / 4 |
| Transparent Canvas 2D over CSS white | 32,471 / 23,525 / 8,946 / 4 | 32,471 / 23,525 / 8,946 / 4 |
| WebGL white | 32,471 / 23,525 / 8,946 / 4 | 32,471 / 23,525 / 8,946 / 4 |
| CSS white at y = 64 CSS px | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |

All five full viewport PNGs are byte-identical. The shared beyond-two-level pixels in the origin crop form three four-connected regions bounded by x = 190–1023 and y = 0–16 inclusive. Of these, 6,228 are opaque neutral gray (252,252,252,255), and 2,718 are (251,251,251,255) against white. Shifting the CSS surface down by 128 device pixels leaves the same anomaly at the same absolute viewport coordinates. The complete offset target crop has zero deviations. [Origin mask](derived/css-srgb-beyond-two.png) · [Offset mask](derived/css-offset-srgb-beyond-two.png)

The opaque Canvas 2D bitmap is uniformly opaque white. The transparent bitmap is uniformly transparent black. Source-over composition of the latter on white is exactly white. The matching screenshot crops each introduce the same 32,471 deviations relative to these composed bitmaps, including 8,946 beyond two levels. WebGL reports an exact white top-left readback pixel. No full WebGL readback was recorded, and this small probe does not establish Flutter's final-surface pixels.

## Conclusion and policy review

The shared block is a **viewport-relative browser or screenshot-path artifact** under the recorded conditions. It reproduces without drawing code and across CSS, both Canvas 2D alpha modes and WebGL. It is downstream of Canvas 2D readback. The evidence does not separate viewport composition from screenshot extraction. The diagnostic mask is identical to the historical Flutter mask and overlaps exactly 8,946 of the 11,509 historical React pixels. The remaining 2,563 React pixels require separate verification before acceptance. The shared block survives ICC conversion.

Recommend owner approval to try an equally placed, borderless, integer-device-pixel offset for both candidates. The tested CSS origin at y = 64 is a candidate. Include a white control in the same geometry and require a clean control and full-surface evaluation on both actual Safari candidate screenshots. Preserve originals and use equal screenshot evidence for both candidates. Direct readbacks can support localization. Use ICC-to-sRGB diagnostics symmetrically if separately approved for acceptance. Preserve the one-device-pixel edge mask, provisional two-level interior limit and unexpected-content detection. Reject or investigate residuals at the offset. Do not crop out rows, raise the tolerance or adopt a background allowance to compensate.

No further capture is needed to classify the common artifact. One matched Safari candidate calibration at the proposed offset is needed to qualify that placement for the drawing fixture and revisit the residual React pixels. No browser or benchmark ran in this review. Task 0.1 still needs applicable fallback and physical-device evidence. Task 0.2 keeps its raster, controlled-condition and physical presentation requirements. Chrome's scoped provisional pass and all 12 verified Safari timing operations remain valid. Progress is 1/17 with only task 1.1 complete, 0/22 comparative cells and zero measured comparative repetitions.
