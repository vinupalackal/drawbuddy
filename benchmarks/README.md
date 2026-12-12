# Draw Buddy isolated benchmark

This workspace contains benchmark slices only. Read the [authorization and score policy](approval.md), the [active benchmark design](../openspec/changes/draw-buddy-architecture-benchmark/design.md), and the [comparative report](results/report.md).

## Reproduction

Run from an environment allowed to bind loopback and launch a browser. Verify access and log the firmware, screen, input and browser metadata before physical runs. Confirm identical candidate release profiles, instrumentation and network conditions before collecting comparable results. npm and Flutter commands below install only the isolated dependencies. Existing cached variants are for local verification until comparison pins are resolved.

```bash
npm --prefix benchmarks/react-canvas ci
npm --prefix benchmarks/react-canvas run build
(cd benchmarks/flutter-web && flutter pub get && flutter build web --release --no-pub --base-href /b/ --no-web-resources-cdn)
node --test benchmarks/tests/project.test.mjs
python3 benchmarks/tests/test_fixtures.py
python3 benchmarks/shared/generate.py /tmp/drawbuddy-benchmark-fixtures
python3 benchmarks/harness/serve.py --port 8765
```

Use a separate terminal for local supplementary checks. `smoke.mjs` is a narrow browser integration check for writer ownership, forced transaction rejection and offline reload. `measure.mjs` records preliminary readiness-marker observations only; it is not the prerequisite parity gate or the full comparative harness. Headless Chromium and local HTTP timing do not satisfy approved Chrome, Safari, network or physical latency criteria.

```bash
node benchmarks/react-canvas/smoke.mjs
node benchmarks/react-canvas/measure.mjs
```

The loopback URLs are `http://127.0.0.1:8765/a/` and `http://127.0.0.1:8765/b/`. For tests on separate physical devices, build and serve locally on each test host or use a separately authorized controlled HTTPS origin. No external access has been set up. For incomplete-update experiments, restart the local server with a different `--release-version` and `--mismatch index.html`, keeping the prior document tab open. Verify the old release remains active, then remove the mismatch flag and test compatible activation. This is a fixture operation, not a demonstrated complete DB-AS-033/034 test.

Fixture tiers are `ink-2048-100`, `ink-2048-500`, `ink-2048-1000`, and `ink-4096-10000` with digests in [the manifest](fixtures/manifest.json). Load an editable fixture with Restore, verify document identity/geometry and obtain an agreed reference-image oracle before timing. Run DB-AS-029–034 from the [risk matrix](../docs/architecture/mvp-risk-mitigation.md) and capture revision/asset digests, renderer and profile identity, physical input traces, accessibility observations and pass/fail details. After parity review, collect 10 valid measured repetitions per workload and cell using [the measurement protocol](../docs/testing/architecture-benchmark-plan.md#measurement-boundaries). Warm-ups, valid failed attempts and invalidations need distinct records. Never use browser event timing as an external input-to-display measurement.

Both prototypes share an IndexedDB and Web Locks adapter, backup validation and update staging logic. This holds Web API logic constant while comparing UI/rendering integration. The Flutter bridge uses JavaScript for browser storage. Treat the shared adapter as a benchmark trade-off, not a production selection. Browser-specific behavior, accessibility, raster parity and worker migration have not been verified.

## Resume on the approved physical hosts

Begin on the MacBook Pro. From normal Terminal, run the reproduction commands above and leave the loopback server running. In another Terminal, check both endpoints before opening them in the actual Safari and Chrome apps:

```bash
curl -fsS -o /dev/null http://127.0.0.1:8765/a/
curl -fsS -o /dev/null http://127.0.0.1:8765/b/
```

Confirm the editor responds, the console and network traces show no missing assets or runtime error, and Flutter actually loads CanvasKit. Export browser console/network evidence separately for each candidate. Load generated reference-erase.json using Restore. Compare pixel probes to the fixture manifest in a fitted square viewport before exercising pan/zoom or comparing performance. Check reopen, undo/redo, backup round-trip and the six canonical failure cases before collecting timing data.

Use the [approved device matrix](../docs/testing/architecture-benchmark-plan.md#approved-reference-device-matrix) on the remaining physical hosts. Use the same fixture manifest, candidate generations, release flags, browser/cache conditions and [measurement boundaries](../docs/testing/architecture-benchmark-plan.md#measurement-boundaries) on each. Mobile runs require an approved local serving arrangement that is reachable from that device; the loopback server here is local to its own host. Record the actual model, browser, viewport/DPR, refresh, input, thermal and power conditions, fixture SHA-256, and actual renderer before each session. Use physical contact/video where required. Save paired raw records, traces and accessibility observations in separate per-device and per-browser folders under results. For portability, return the raw files with a SHA-256 manifest and verify it before analysis:

```bash
shasum -a 256 -c SHA256SUMS
```

Do not turn local readiness samples into a comparative score. Production release thresholds and framework selection remain open.

### Return runtime evidence

Run the existing smoke command with logging from normal Terminal after the two endpoints respond:

```bash
set -o pipefail
node benchmarks/react-canvas/smoke.mjs 2>&1 | tee /tmp/drawbuddy-browser-smoke.log
```

Retain the Terminal log and results/smoke-attempts.jsonl. If both candidates launched, also retain results/local-smoke.json and note any partial or failed candidate results. For actual Safari and Chrome, retain console and network traces, app readiness observations, runtime renderer identification and protected-reference screenshots separately by browser. Capture the restored logical document and environment details before comparing screenshots. Automation remains supplementary and does not qualify a physical cell by itself.

## Local runtime prerequisite collector

From normal macOS Terminal at the workspace root, with the existing release outputs, Python 3, Node.js and installed benchmark Playwright dependencies, run:

```bash
benchmarks/run-local-benchmark.sh all
```

Stages are also available as `preflight`, `smoke`, `renderer`, `raster`, `timing` and `validate`. Preflight performs local inventory, asset hashing and manifest verification without a server or browser. The runtime stages are owner-run only. Each starts an isolated session under `benchmarks/results/runtime/`. Use `--port` to change the loopback port. A compatible pre-existing benchmark server can be reused; an occupied incompatible port stops the run. The runner stops only the server process it started. `all` runs preflight, HTTP checks and supplementary smoke, then holds the server open for the actual-browser renderer, raster and timing steps below. It does not run timed comparisons. Pillow is needed only for offline raster decoding/comparison; if unavailable, validation records the comparison as blocked.

1. Open the printed **loopback** candidate URLs in actual Chrome and Safari, in dedicated benchmark profiles. For each browser verify the installed app and About version personally, and note exact device role, display/refresh, power and thermal conditions, available input and instruments. Save these manually observed values and how they were obtained in the corresponding cell's `renderer-evidence.txt`. Open or restore only synthetic benchmark data.
2. In each target tab, enable developer tools manually if available and paste that cell's `collect-console.js` into the console. Verify successful navigation, visible workspace, drawing surface and readiness marks. Capture relevant console and network diagnostics, with URLs scoped to the benchmark. For Flutter record a runtime trace or paused stack showing CanvasKit or skwasm executing a draw, or record the renderer as unverified. Loaded assets, user agent and build configuration are supporting metadata. Note any observed fallback explicitly and retain the trace in the cell directory. For React record the Canvas 2D drawing call. Automation smoke is supplementary.
3. Restore the session's `fixtures/reference-erase.json` in each candidate. Wait for autosave. In the console run `await dbEvidence.capture()` and save the downloaded `capture.json` in the cell. This is the committed logical document and revision read from IndexedDB. Take an original square PNG capture of the drawing interior, excluding any border or toolbar, before changing zoom, pan or DPR. Save as `raster.png`; record the capture bounds and scale in `renderer-evidence.txt`. Keep both candidates at the same app viewport, canvas size on screen and DPR. Do not resize the original captures. If the device UI cannot produce matched crops, retain the evidence and record the limitation.
4. In each tab run `dbEvidence.start()`, then make three separated physical marks and wait for the save acknowledgment after each. Run `dbEvidence.finish()` and save `runtime.json` in the same cell. The probe records observed input timestamps, render-submission markers, frame callback intervals, readiness and successful autosave marks. It does not attribute an arbitrary subsequent submission to a physical mark as display latency. Check the raw traces for missing markers, incorrect order and overlapping edits. For presentation calibration, separately record high-speed video of physical contact/actuation and first visible ink in the same clock domain, with known frame rate and uncertainty. If unavailable, record presentation calibration blocked. Keep console logs and video or trace files locally in the cell.
5. Press Return to release the owned server. You can import or add manual evidence later by copying the named files into the printed session cell directories (`chrome-a`, `chrome-b`, `safari-a`, `safari-b`). Never overwrite an earlier capture; create a new session for a retry. Validate or revalidate without a server or browser:

   ```bash
   benchmarks/run-local-benchmark.sh validate --session SESSION_NAME
   ```

Validation produces a new timestamped directory with missing-file findings, paired logical and raster diagnostics where possible, and a SHA-256 manifest of the collected originals. Reference probes, unexpected-pixel counts and raw pair differences are calibration observations. Review edge regions, actual lifecycle failures, and runtime renderer identity before approving any tolerance. The runner does not mark OpenSpec tasks complete, admit a physical comparison cell, or select a framework.

### Automate actual Chrome and Safari

Run from the workspace root in normal macOS Terminal. Install Google Chrome in Applications if needed. The collector calls the installed app executable with an isolated Playwright context. The bundled Chromium is used only by the separate smoke stage.

```bash
bash benchmarks/run-local-benchmark.sh capture --browser chrome
bash benchmarks/run-local-benchmark.sh capture --browser safari
bash benchmarks/run-local-benchmark.sh capture --browser all
```

For a same-release retry, `--session SESSION_NAME` verifies the prior manifest, build, shared assets, lockfiles and reference fixture before starting a new child attempt. It reuses the verified fixture bytes and preserves the prior results. A new session without that option materializes the existing fixture pack for use in the browser. For Safari, open the Developer menu and enable **Allow Remote Automation** yourself if you authorize that setting. If macOS requests SafariDriver authorization, follow its normal prompt or use manual collection. The runner never enables it. SafariDriver uses Safari's isolated automation session; no Playwright WebKit fallback runs.

Each printed attempt path has separate `chrome-a`, `chrome-b`, `safari-a` and `safari-b` directories. The collector opens a new fixture project through the shared transaction adapter, then verifies the document after the app opens it. This measures reopen behavior independently of the file-picker workflow. It saves `capture.json`, the original viewport `viewport.png`, `runtime.json`, `renderer-evidence.txt` and, when exact square canvas bounds and screenshot scale are observable, an unscaled `raster.png` crop with its source hash. It performs at most three short calibration clicks per cell. These are automated input observations. App processing is not separately instrumented, and browser frame callbacks and submission markers cannot establish physical presentation. CanvasKit or WebGL diagnostics remain unverified if no matching executing draw stack was captured. Fallback identity requires separate evidence where applicable.

For a missing raster, open the relevant actual Chrome or Safari tab at `http://127.0.0.1:8765/a/` or `http://127.0.0.1:8765/b/` with the existing server running. Restore the attempt's reference fixture and save an original square canvas PNG as `raster.png` in that attempt's cell directory. For a complete automation failure use the cell's `collect-console.js` and the manual capture procedure above. For unresolved renderer identity, retain a runtime trace as a separate file in the cell and document the observed draw stack or fallback separately. Preserve generated and failed records; use a new attempt for replacement captures. Revalidate an imported child attempt with:

```bash
bash benchmarks/run-local-benchmark.sh validate --session SESSION_NAME --attempt CAPTURE_NAME
```

Check the timestamped validation report and SHA-256 manifest. A nonempty evidence file or accepted browser identity does not establish renderer eligibility, parity, or physical qualification.

### Calibrate actual Chrome and Safari

From the workspace root in normal macOS Terminal, with installed Chrome, SafariDriver available and each browser at 100% zoom, run:

```bash
bash benchmarks/run-local-benchmark.sh calibration --browser all
```

This starts a fresh v4 runtime-evidence session, checks the release and fixture identities, and collects the protected drawing plus the separate `flat-v1` target. It performs three isolated automated clicks per cell and stops after prerequisite validation. Use `--browser chrome` or `--browser safari` for a targeted attempt. Use the printed session name to revalidate offline.

```bash
bash benchmarks/run-local-benchmark.sh validate --session SESSION_NAME
```

Supply `--conditions PATH_TO_JSON` on the calibration command to include your observations. Use keys such as `deviceRole`, `browserZoomPercent`, `thermalState`, `inputAccessory`, `displayRefreshHz` and `backgroundLoad`. Leave unavailable values absent. The collector independently records environment and release data, browser identity, actual viewport and DPR. It compares geometry and viewport within each browser pair. The Visual Viewport scale is separate from owner-recorded browser zoom.

The calibration-only layout puts a borderless 512 × 512 CSS pixel drawing surface at the viewport origin in each candidate. The collector requires integer device coordinates and a square, in-bounds screenshot crop. It records the logical-to-CSS mapping and the raw PNG to crop mapping. React records actual canvas backing dimensions and saves a direct PNG from the visible canvas backing store before CSS compositing. Flutter records its RenderBox and any WebGL drawing-buffer dimensions observed during draw calls. A WebGL buffer cannot automatically be attributed to the drawing surface. Flutter final-surface readback remains blocked pending a supported way to identify and read that surface.

Each cell retains the untouched reference `viewport.png` and flat `flat-viewport.png`, their unscaled crops and provenance, `geometry.json`, `flat-target.json`, and `flat-analysis.json`. The flat analysis samples patch interiors and compares raw screenshot and readback values where both paths are available. It converts tagged inputs experimentally to sRGB using their embedded ICC profile and records the tool versions, profile identities and derived hashes. The original PNGs retain their color metadata. See the [earlier ICC experiment and heatmaps](results/raster-review-20261204/review.md). Exact differences, within-two-level background differences and larger differences are visible separately. The two-level count is diagnostic for backgrounds. Owner review is required before it becomes a background acceptance rule. Unexpected drawing content remains subject to the protected-reference checks.

#### Renderer and physical input evidence

For A and B1 review `renderer-evidence.txt`, `runtime.json` and driver logs for actual draw stacks, initialization errors, loaded renderer variants and observed WebGL buffers. Chromium-specific and generic CanvasKit resource use describes the observed B1 path and does not establish a fallback transition. The core profiles configure no alternate renderer in this runner. Record unsupported or failed initialization and any visible failure message if encountered. B2 and its documented fallback need a separate supported profile and separate evidence if considered for deployment. Do not force unsupported flags. Re-run a supported browser using the targeted calibration command when primary evidence is incomplete.

For an external actuation-to-visible-ink calibration, use a camera that can see the input device or an independently validated actuation indicator and the drawing area in the same recording. Record camera frame rate, timestamp timebase, display refresh rate, input device, power and thermal conditions, and browser and build identity. Record the first frame showing actuation and the first frame showing ink for each stroke, together with uncertainty from camera sampling, display scanout or occlusion. Keep the original recording and frame observations locally. The application's requestAnimationFrame samples and paint hooks establish browser-internal boundaries only. Run the physical calibration separately from automated clicks and attach the observations to the matching session.

### Collect physical reference-device preflight

Use the same benchmark checkout on each desktop. Python 3.10+ is required. The preflight only collects inventory and writes a new local file. Desktop browser versions come from installed application metadata or version-only CLI probes. Missing probes stay null. On Wayland, remote desktop, or multi-display setups, confirm the actual test display and refresh rate manually. GPU API support requires browser-runtime evidence where the OS probe cannot establish it.

| Reference host | Command from workspace root | Output |
| --- | --- | --- |
| Mac mini M4 Pro | `bash benchmarks/run-local-benchmark.sh device-preflight --role DB-DEV-01 --out mac-mini.json` | `mac-mini.json` |
| MacBook Pro | `bash benchmarks/run-local-benchmark.sh device-preflight --role DB-DEV-02 --out macbook-pro.json` | `macbook-pro.json` |
| Ubuntu PC | `bash benchmarks/run-local-benchmark.sh device-preflight --role DB-DEV-03 --out ubuntu.json` | `ubuntu.json` |
| Windows PC, PowerShell | `py -3 benchmarks/harness/runtime_evidence.py device-preflight --role DB-DEV-04 --out windows.json` | `windows.json` |

When known, provide `--owner-input PATH_TO_JSON` to supplement gaps such as input accessories, refresh rate, power mode or thermal conditions. Supported keys include `manufacturer`, `model`, `osVersion`, `browserVersion`, `refreshHz`, `inputAccessories`, `powerMode` and `thermalConditions`. Use descriptive device and accessory models and leave out personal identifiers, serials and credentials. A new collection needs a new output filename.

#### Physical iPad, Android and iPhone

Use a trusted private LAN with no public routing or port forwarding. The benchmark application still uses loopback. For mobile inventory, explicitly enable the server's separate **page-only HTTPS mode** with an owner-authorized certificate and private key already provisioned for the selected LAN address. The certificate must cover that IP in its subject alternative name and its chain must already be trusted on each device. The runner does not install certificates, change firewall rules, or upload evidence. If the network or certificate prerequisites are missing, record that blocker and arrange an authorized local setup before collecting secure-context observations.

On the LAN host, run this example after replacing the IP with that host's actual RFC 1918 interface address and the certificate paths with the authorized files:

```bash
python3 benchmarks/harness/serve.py --device-inventory-host 192.168.1.25 --port 8766 \
  --tls-cert /path/to/lan-cert.pem --tls-key /path/to/lan-key.pem
```

| Device | Open on the physical host | Select and export |
| --- | --- | --- |
| iPad | `https://192.168.1.25:8766/device-inventory` in Safari | DB-DEV-05, `drawbuddy-device-DB-DEV-05.json` |
| Android | Same URL in Chrome | DB-DEV-06, `drawbuddy-device-DB-DEV-06.json` |
| iPhone | Same URL in Safari | DB-DEV-07, `drawbuddy-device-DB-DEV-07.json` |

Fill in the exact hardware model, OS build, browser version where known, display refresh rate and input accessories. Leave Apple Pencil unverified unless its availability is known. Review the displayed inventory and save the download to local Files or Downloads. Stop the HTTPS process with Ctrl+C after collection. The page observes API presence and whether test graphics contexts can be created. Storage functionality, service-worker registration, renderer eligibility and physical input still require separate evidence. Browser user-agent version tokens may be reduced.

#### Import the inventory

Copy the desktop or mobile JSON file to the review machine through a local transfer, then import each file from the workspace root:

```bash
bash benchmarks/run-local-benchmark.sh device-import /path/to/inventory.json
```

PowerShell equivalent:

```powershell
py -3 benchmarks/harness/runtime_evidence.py device-import C:\path\to\inventory.json
```

The importer validates the `drawbuddy-device-inventory-v1` record, DB-D19 role, approved browser keys, source, UTC collection time, missing fields and blocker records. It preserves exact source bytes under `benchmarks/results/device-inventory/<role>/<sha256>.json` and stores a separate provenance record. Re-importing identical bytes preserves the existing files. Review and record proof of physical access separately in the [device coverage inventory](results/device-coverage.json). Imported evidence alone advances neither renderer or calibration status nor comparative coverage.

### Run the matched Safari offset calibration

From `/Users/vinupalackal/Project-Home/drawbuddy` in normal macOS Terminal, use installed Safari with its already authorized SafariDriver, 100% zoom, and the same display and power settings used for the prior probe. Confirm no other Safari automation session is active. The v5 release builds and Pillow are required. Record any changed environment conditions.

```bash
bash benchmarks/run-local-benchmark.sh calibration --browser safari
```

The command creates a fresh `benchmarks/results/runtime/session-<UTC timestamp>/` and reports its path. Under each `safari-a` and `safari-b` cell, look for `white-viewport.png`, `white-raster.png`, `white-capture.json` and `white-raster-source.json`, along with the reference, flat target, geometry, runtime and renderer records. React also records `reference-surface.png` and its CSS background metadata. Flutter final-surface readback remains unavailable.

Inspect `validation-*/validation.json` and its matching manifest. The review includes exact-white qualification, provisional raw reference diagnostics, separate ICC-derived images and historical discrepancy overlap at both viewport and surface coordinates. An exact-white control is required for each candidate. A one-level control difference still leaves qualification unresolved. Preserve any incomplete capture or failed review. Safari-only sessions record Chrome as `NOT_REQUESTED`.

From the session directory, inspect the report and failure records with:

```bash
python3 -m json.tool validation-*/validation.json | less
find . -type f \( -name failure.json -o -name raster-blocker.json -o -name '*driver.log' \) -print
```

If revalidating later, run `bash benchmarks/run-local-benchmark.sh validate --session SESSION_NAME` from the workspace root. Select one timestamped report if the session contains multiple validations. Do not reuse an incompatible historical release for capture. This command runs prerequisite calibration only.
