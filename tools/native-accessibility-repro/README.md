# Standalone iOS accessibility comparison

This fixture compares Dart semantics, FlutterView's UIKit accessibility
container, and XCTest's independent snapshot. A UIKit button in a non-key
window acts as a comparison control. The extra window is a fixture difference
from Draw Buddy and its observation is recorded. The fixture has no project
store and does not request frames or post accessibility notifications.

From the repository root, use a normal macOS Terminal with Flutter 3.47.9,
Dart 3.13.7, Xcode 27.2, the CocoaPods xcodeproj gem, and an already booted
iOS 27.2 simulator:

```sh
node tools/native-accessibility-repro/run.mjs --device 6E81BFF0-034D-48E3-A4FE-4F233166C534
```

The default six lifecycle cycles include a controlled first 32-second
background exposure matching N15. Later cycles transition as soon as the OS
reports the background state. Use `--cycles 1..12` and
`--first-dwell 0..60` for bounded comparisons. A single run cannot establish
reliability. `--preflight` checks the environment without installing anything.
The runner prints its local evidence directory and cleans up only its randomly
identified fixture app and temporary build. The evidence directory contains
the report, raw probe trace, XCTest log and the result bundle with hierarchy
attachments and a missing-identifier screenshot if reached.

A missing XCTest element with a corresponding UIKit sample narrows the
observation boundary. It cannot establish whether UIKit changed after the
sample or XCTest missed a control that remained available. The XCTest sample
is timestamped separately. Missing initial comparison controls are reported as
a failed comparison, and missing Dart frame records prevent a complete result.
No result changes N15 acceptance.

Offline verification:

```sh
node --test tools/native-accessibility-repro/test/*.mjs
```

## Differential run after RDHoSB

Reuse the six-cycle reference evidence. Run three independent arms with two
cycles each (long first background interval, then a quick cycle):

```sh
node tools/native-accessibility-repro/run.mjs \
  --device 6E81BFF0-034D-48E3-A4FE-4F233166C534 \
  --variants route,paint,recovery --cycles 2 --first-dwell 32
```

Each arm has its own temporary app, bundle ID, build hashes, and result bundle.
The final printed directory contains the combined JSON report with each arm's
evidence directory and first missing identifier. A failed arm does not stop
other arms. Any failure or blocker makes the command unsuccessful.

| Arm | Isolated difference | Evidence |
| --- | --- | --- |
| route | XCTest opens a Studio-like route from Home | The Flutter and UIKit identifiers remain visible in the pushed route through both resumes. |
| paint | CustomPainter replaces the colored box under the same semantics wrapper | The custom-painted surface exports its identifier and remains observable. |
| recovery | A separate lifecycle listener reads an app-private synthetic checkpoint asynchronously | A successful read is timestamped in each resume generation, together with normal semantics publication and XCTest observations. |

The arms do not combine these factors, use the product repository, or exercise
lease expiry. A positive finding directs the next isolated test. Passing
arms do not establish production reliability or change N15 acceptance.

After the bftGv9 comparison, only the route arm needs diagnostic verification.
Its original XCTest passed both cycles, but the first probe sampled during
route entry. Run the corrected route-only arm with the same exposure:

```sh
node tools/native-accessibility-repro/run.mjs \
  --device 6E81BFF0-034D-48E3-A4FE-4F233166C534 \
  --variants route --cycles 2 --first-dwell 32
```

The new `route:after-transition` sample must capture both Dart and UIKit
identifiers before the first background checkpoint. The original XCTest
assertions still apply. The paint and recovery arms already passed.
