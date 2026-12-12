# Consolidated prerequisite execution

Run the four workstreams independently. All commands below are owner-run from the workspace root. Preserve original artifacts and record blockers as observed. No run here counts toward the ten measured comparative repetitions. [RP1–RP6 approval](../approval.md#owner-approved-raster-policy-rp1rp6)

## A. Safari color and background

On the MacBook Pro, use the verified v5 builds, installed Safari with authorized SafariDriver, Python with Pillow 12.2.0 and LittleCMS 2.18, and the approved 64 CSS-pixel calibration offset. Confirm 100% zoom, actual display and DPR, controlled network and power mode, thermal state, and fresh isolated browser state. Record values through optional `--conditions PATH_TO_JSON`. Use an unused port if a different server is already running.

```bash
bash benchmarks/run-local-benchmark.sh raster-policy --browser safari
```

This creates a fresh `benchmarks/results/runtime/session-…/` with unchanged v5 identity, profile `safari-offset-v2` and policy extension `rp-v1`. It takes the reference, exact-white and flat snapshots, reopens an independent ink-free guide document twice per candidate, and collects an independent same-position CSS swatch panel including saturated green and near-green neighbors. It skips timing clicks. Each cell stores `blank-1.json`, `blank-2.json`, `css-color.json` and their original viewport, crop and provenance records. The validation directory records RP transforms, digests, qualification statuses and failures. Use `validate --session SESSION_NAME` with the same runner to recheck offline. A failed or missing capture remains visible. The offset is still conditional on both exact-white controls.

Historical RP replay leaves 349,359 React background pixels unexplained and Flutter with zero unexplained, with no background allowance activated. Green (0,255,0,255) is (117,251,76,255) in the original profile and maps to (3,255,0,255). All four LittleCMS intent experiments produced that same result on the existing sample. The independently expected color and direct React readback are exact. This locates the discrepancy downstream of that bitmap. The data do not distinguish screenshot encoding quantization from browser composition. If the independent swatch also fails, retain COLOR_QUALIFICATION_FAILED. The owner can then choose a common validated capture path or commission color-path qualification on another supported configuration. Cropping, palette exclusions, and a three-level allowance are outside the approved procedure. [Archived replay](safari-v5-policy-review/rp-v1-replay.json)

The pipeline pins the observed Apple Display RGB source digest and an sRGB destination profile with SHA-256 `b3bc6eda163be902d126597799e90e53a8ca551b4717d78e01cd69661a63b568`. It requires Pillow 12.2.0 and LittleCMS 2.18. Tagged sRGB can pass through with consistent metadata. Unknown profiles, conflicting chunks and unqualified untagged PNGs are blocked. A future source-specific untagged qualification needs independent evidence. Each derivative records source and destination, intent, original and derived hashes and pixel format. No normalized policy acceptance occurs without full color qualification. For an independently reproduced background variation, a mark that produces the same signed RGBA at the same coordinates can still be indistinguishable at the pixel level. Independent logical and geometry checks remain mandatory.

## B. Seven physical inventories and runtime access

| Host | Exact inventory command | Approved browsers |
| --- | --- | --- |
| MacBook Pro | `bash benchmarks/run-local-benchmark.sh device-preflight --role DB-DEV-02 --out macbook-pro.json` | Chrome and Safari |
| Mac mini M4 Pro | `bash benchmarks/run-local-benchmark.sh device-preflight --role DB-DEV-01 --out mac-mini.json` | Chrome and Safari |
| Ubuntu PC | `bash benchmarks/run-local-benchmark.sh device-preflight --role DB-DEV-03 --out ubuntu.json` | Chrome and Firefox |
| Windows PC, PowerShell | `py -3 benchmarks/harness/runtime_evidence.py device-preflight --role DB-DEV-04 --out windows.json` | Chrome and Edge |
| Physical iPad | Open the HTTPS inventory page in Safari and export DB-DEV-05 | Safari |
| Physical Android | Open the HTTPS inventory page in Chrome and export DB-DEV-06 | Chrome |
| Physical iPhone | Open the HTTPS inventory page in Safari and export DB-DEV-07 | Safari |

The existing [inventory setup, exact mobile commands and import](../README.md#collect-physical-reference-device-preflight) retain `drawbuddy-device-inventory-v1` with observed versus owner-provided fields. Supply new output filenames and optionally report `viewport`, `browserZoomPercent`, `devicePixelRatio` and `networkConditions` in desktop owner-input JSON. Leave unavailable fields absent. Import with `bash benchmarks/run-local-benchmark.sh device-import /path/to/inventory.json`. For manual runtime work, pair the inventory with the executable/browser identity and an actual capture on that host, or record the observed blocker. Inventory or API presence alone does not verify physical access. Apple Pencil availability remains unverified.

Desktop candidates can use `python3 benchmarks/harness/serve.py --port 8765` (Windows `py -3 benchmarks/harness/serve.py --port 8765`) and actual approved browsers at `http://127.0.0.1:8765/a/` and `/b/`. Mobile runtime checks may use the optional private-LAN benchmark TLS endpoint below, separate from the inventory-only mode. The host needs already trusted certificate material covering its RFC 1918 IP. No public forwarding, firewall changes or trust installation are performed. If the owners do not have the authorized network and TLS material, record a secure-context/runtime blocker.

```bash
python3 benchmarks/harness/serve.py --benchmark-lan-host 192.168.1.25 --port 8767 \
  --tls-cert /path/to/lan-cert.pem --tls-key /path/to/lan-key.pem
```

Replace the address and paths with authorized values. Open `https://192.168.1.25:8767/a/` and `/b/` on the required actual mobile browser. Verify `isSecureContext`, record origin and release identity from `/benchmark-identity.json`, and use only a local synthetic drawing. Stop the service after collection. Save inventory, build/asset identity, browser diagnostics and captures beside the physical runtime record. Do not infer supported service-worker behavior until its separate functional check runs.

## C. Renderer evidence and failure behavior

A uses browser Canvas 2D. B1 is the pinned Flutter release JavaScript/CanvasKit profile. The MacBook Pro produced actual Chrome and Safari draw stacks for A Canvas 2D and B1 CanvasKit-linked WebGL 2. Chromium and generic CanvasKit resources are B1 variants, not observed cross-renderer fallback. The core builds configure no alternate renderer. Optional B2 skwasm/Wasm and its JavaScript/CanvasKit fallback would require a separate supported profile and separate evidence if proposed for deployment. No such profile is chosen here.

On each host, use a fresh browser context, verify workspace readiness, draw one synthetic stroke, and save the browser console, relevant resource/network entries, WebAssembly load status, supporting actual drawing stack, graphics context/buffer observations and browser/OS metadata. Use actual installed Chrome or Safari automation where supported. For other browsers use the actual browser inspector; on mobile use owner-authorized platform debugging if available. Without a drawing stack or dedicated observed renderer signal, keep primary identity unverified. Asset requests and generic capability flags are supporting evidence only. Structural B1 graphics buffer reads need separate attribution before they can count as final-surface readback.

Run the B1 asset-failure case on a separate, unprovisioned loopback origin without any service worker/cache from a previous attempt:

```bash
python3 benchmarks/harness/serve.py --port 8768 --renderer-fault b-canvaskit-wasm
```

Navigate the actual browser to `http://127.0.0.1:8768/b/`. Retain the observed 503 request (generic or Chromium Wasm), initialization and readiness status, visible message or absent message, console trace and screenshot. Stop the fault server and repeat on a healthy fresh origin to verify recovery without touching any original project data. A visible failure and safe recovery must be observed before calling it graceful. Flutter's bootstrap currently delegates startup to the engine; application-level visible failure remains unverified. On mobile run the healthy profile independently; the loopback-only failure switch does not establish a mobile failure result.

For A, use a controlled browser developer-tool init script or local override on a fresh synthetic profile to make the required Canvas 2D context unavailable before app startup. In actual Chrome, an isolated DevTools local override of the served HTML can prepend this script before the module. Keep the on-disk release unchanged:

```html
<script>
const originalGetContext = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (type, ...options) {
  return type === '2d' ? null : originalGetContext.call(this, type, ...options);
};
</script>
```

Verify the override actually ran before module initialization. Check both `db-editor-ready` and `db-render-submitted`, since editor-open alone does not establish rendering readiness. Preserve the injected condition, initial UI/console, absence or presence of a diagnostic, and evidence of healthy retry after removing that override. Where the required instrumentation is unavailable record a blocker. A currently returns from rendering when context creation fails, so a visible graceful error cannot be inferred from the source. Do not treat this static finding or the server's offline routing tests as runtime failure verification.

## D. External physical presentation

Use a camera and mount, verified frame-timestamp tool or calibrated timebase, active display refresh evidence, and the actual input accessory. Capture the physical actuation point and corresponding drawing region together. Exclude personal footage. A verified 240 FPS setup gives approximately 4.17 ms per frame under a constant-rate assumption. Validate actual frame timestamps, frame duplication and gaps. Use per-frame timestamps for variable-rate captures. Record resolution, shutter/exposure, lighting, camera position, display refresh, input device, and scanner/rolling-shutter or display-scanout uncertainty. If the camera cannot resolve the actual actuation, mark the sample invalid or blocked.

Use the normal candidate workspace with a clean visible drawing area and one isolated short stroke. For mouse, make the button/switch movement visible with a close side angle and keep the tip of the rendered mark in shot. For trackpad, record physical click or contact depending on the actual configured input, and document if touch sensing cannot be observed within a bound. For touch and Pencil, record first contact and the exposed first-ink region at a shallow angle. Finger/stylus occlusion invalidates a precise first-ink bound. Do not substitute a browser flash for physical contact. A hardware indicator is usable only with separately bounded indicator delay.

Name source files with role, browser, candidate, input and attempt, e.g. `DB-DEV-02-Safari-A-mouse-01.mov`. Copy the [annotation template](physical-presentation-template.json) and fill it with observed values. For each sample annotate frame numbers for last-before/first-actuation and last-before/first-visible-ink, and corresponding presentation timestamps in ms on the verified common timebase. Store the verification method, uncertainty basis and valid or invalid decision. A sample with actuation [100,104] ms and ink [130,134] ms plus 1 ms non-frame uncertainty has a [25,35] ms supported interval. Unclear actuation, dropped frames in a bracket, unrelated ink, rolling-shutter ambiguity without a defensible bound, or unverifiable timebase remains invalid/blocked.

```bash
bash benchmarks/run-local-benchmark.sh physical-import /path/to/annotation.json /path/to/original.mov
```

The importer preserves both sources under `benchmarks/results/physical-presentation/DB-DEV-NN-<UTC>/`, writes hashes and a review record, and cannot independently attest video quality or what events the frames show. The conservative bound is max(0, earliest ink − latest actuation − extra uncertainty) to latest ink − earliest actuation + extra uncertainty. The extra uncertainty must account for exposure, camera phase/scanout and ambiguity beyond the two timestamp brackets. Do not infer P95 from calibration or mix physical timing with receipt-to-paint.

## Prerequisite register

| Task | Requirement | Verdict and evidence | Remaining blocker and next step |
| --- | --- | --- | --- |
| 0.1 | Toolchains, matrix, physical roles | Approved pins and 7/11/22 inventory preserved. MacBook Pro actual-browser history recorded. | Collect six outstanding physical access records or observed blockers. Refresh controlled-condition records for all roles using B. |
| 0.1 | Applicable primary renderer and failure behavior | A/B1 primary observed on MacBook Pro. Optional B2 separate. Static core no-alternate contract recorded. | Capture remaining actual primaries and applicable graceful failure/recovery with C. |
| 0.2 | Offset geometry, white control, isolated Safari timing | Scoped v5 offset and controls qualify; 24 verified timing operations retained. Existing Chrome pass scoped to earlier fixture/configuration. | Required physical calibration is incomplete. |
| 0.2 | Color and background | RP1/RP2 implemented, v5 replay still fails both candidates on green and React on 349,359 unexplained pixels. | Run one targeted A capture. If green still exceeds two levels, retain failure and review a common supported color measurement path. |
| 0.2 | Edges, content and global policy | Prior centered-ring finding preserved, RP3–RP6 gates and tests implemented. | Independent edge review and qualification per configuration, remaining runtime/physical evidence, no global pass. |
| 0.2 | Controlled conditions and presentation | Metadata and verified-timebase recording input prepared. | Confirm zoom, viewport, display/refresh/DPR, stable power/thermal/network, candidate hashes, isolated profile and service-worker/cache state. Preserve interruption records. Run D and review original footage. |
| 1.1 | Shared deterministic reference fixtures | COMPLETE, protected fixture preserved. | None. |

Three warm-ups, ten valid measured repetitions, alternating candidate order, isolation and existing target values and weights stay in the comparison protocol. No comparative workload is authorized in this apply. Progress remains 1/17, 0/22 comparative cells and zero measured comparative repetitions.
