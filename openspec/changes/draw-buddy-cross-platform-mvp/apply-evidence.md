# Initial application apply evidence

The owner's explicit `opsx:apply draw-buddy-cross-platform-mvp` following review authorizes the scoped amendment, provisional Flutter path and Phase A. The deferred benchmark does not gate scoped scaffolding. Definitive architecture and renderer selection, benchmark completion, release acceptance and Phase 0 acceptance remain open. The archived product foundation, durable specifications, benchmark code, tasks and evidence have been preserved.

| Task | Disposition | Evidence |
| --- | --- | --- |
| 0.1 | PASS | Owner apply invocation recorded here and in the decision register. |
| 1.1 | BLOCKED | Flutter 3.47.9 and Dart 3.13.7 usable for web. Xcode 27.2 and iOS 27.2 SDK visible. Simulator build blocked by CoreSimulator and Xcode/SwiftPM cache permission failures. Android SDK and JDK unavailable at checked locations. |
| 1.2 | PASS | Flutter web, iOS and Android scaffolds in the production workspace, guest home routing, theme controls, shared Dart models and graphics/history helpers, and local storage/file contracts. Hosts are scaffolds rather than platform acceptance evidence. |
| 1.3 | BLOCKED | Static analysis and release web build pass. Six standalone Dart checks pass. Widget runner could not bind to 127.0.0.1 in this environment, so widget assertions remain unexecuted. Actual Chrome/Safari and native checks remain open. |
| 2.1–2.3 | PARTIAL | Session-only studio includes brush color, width and opacity, eraser, layers, undo/redo, inverse viewport mapping and pan/zoom controls. Deterministic and actual supported input acceptance remain open. |
| 3–8 | OPEN | Transactional persistence, portable backup/export, authored learning, PWA compatibility, platform acceptance, release and deferred benchmarking remain. |

Dependencies resolved from the existing cache with no registry fetch. The first attempt could not write the user pub cache. A separate writable cache root with links to the existing package and checksum caches completed offline resolution. Application dependencies are isolated from both benchmarks. No prototype code is reused in the app.

[Production workspace commands](../../../app/README.md)

Continuation requires ordinary Terminal access to the Flutter widget runner and Chrome/Safari. On a machine with usable CoreSimulator and Xcode package/cache access, repeat `flutter build ios --simulator --debug --no-pub` from the app folder. Resolve Android SDK/JDK availability and any dependency or signing authorization before Android build verification. No Git metadata is present.

## Web drawing and durable project continuation

The web production workspace now uses a version-1 editable JSON backup envelope with CRC-32 corruption detection, deterministic fixed-point brush and coordinate values, stable project/layer/stroke IDs, UTC metadata and revision numbers. Pure-Dart validation checks the version, ID uniqueness, size, shape, bounds and timestamps before storing a portable import as a new project. Native persistence is still a contract rather than an adapter.

IndexedDB stores project and writer records in one transactional scope, fencing both writer token/lease and expected revision. Save status waits for transaction completion. The previous committed revision is validated on recovery and opens read-only; users can export or duplicate it without modifying the damaged head. The lease expires after 30 seconds and renews while editing. An expired or superseded writer cannot write. Autosave debounces completed changes, drains rapid edits serially, retries storage failures explicitly, and preserves a conflicted draft for backup. Studio navigation flushes outstanding changes and prompts before discarding an unsaved draft. Close warnings supplement autosave where browser behavior permits.

My Projects uses live local storage for create, list recently modified, open, rename, duplicate, confirmed delete, backup export and validated restore. Raw animation and viewport state remain transient. Layer selection follows stable identity, pointer coordinates are fixed to the gesture's viewport transform, and smoothing geometry is renderer independent.

| Task | Current disposition |
| --- | --- |
| 1.1, 1.3 | Open. Actual Chrome/Safari and widget evidence remain unrun due to existing loopback restrictions. Native simulator and Android toolchain blockers remain. |
| 2.1–2.3 | Partial. Drawing-domain fixtures pass standalone. Actual mouse, trackpad, touch, stylus and rendering/accessible journeys remain open. |
| 3.1 | Partial. Shared schema, revisions, autosave and previous-revision recovery implemented. Production browser behavior and future schema migration acceptance remain open. |
| 3.2 | Partial. Web adapter, lease and revision fencing implemented. Actual-browser multi-tab evidence and native adapters remain open. |
| 3.3 | Partial. Editable backup and gallery implemented. Actual-browser round trips and PNG/JPEG export remain open. |

Task checkboxes stay at 2/20. Deferred benchmark tasks, raster dispositions, comparative coverage and recommendation remain unchanged. [Browser smoke, simulated failure and native setup](../../../app/README.md)

## Web export, starter activities and functional acceptance runner

- **1.3, 2.1–2.3 and 3.1–3.3:** Actual Chrome and Safari product acceptance runner prepared on top of the existing installed-browser drivers. It serves a hash-checked production release on a fresh loopback port and separates real UI/IndexedDB checks from synthetic faults and picker/download injection. It remains unexecuted in this environment. PNG export shares the Studio layer compositor and renders the logical canvas independently of the viewport. JPEG uses the browser's encoder over a white-backed raster. Flutter pixel tests are ready but their widget runtime remains blocked. Mocked JPEG delivery and static verification passed.
- **4.1–4.2:** Added original authored starter content covering ordered kite practice, freehand coloring, basic tracing and a printable worksheet. Attempts use the existing repository and stable content IDs, with an optional v1 guided-step field. A standalone compatibility check passed. Content review and actual offline, progress/reopen and update acceptance remain open.
- **5.1–5.2:** Added offline release inventory preparation. The production bootstrap omits Flutter's generic automatic service-worker registration. Real compatible provisioning and offline readiness remain open.
- **6.1–6.2:** Native scaffolds remain intact. Application JPEG/download and local project adapters in this slice target web. Unsigned iOS verification remains blocked by existing CoreSimulator and Xcode/SwiftPM permission restrictions. Android SDK/JDK and actual device verification remain pending.

Independent verification includes static analysis, standalone Dart drawing/project/activity checks, mocked IndexedDB and JPEG delivery, and a production web build. The Chrome and Safari runner does not run a comparative workload. Canonical progress stays 2/20; no device or runtime acceptance was claimed. [Browser acceptance, image export, and native procedures](../../../app/README.md#automated-installed-browser-acceptance)

### Installed-browser acceptance correction

The [first owner run](../../../app/results/acceptance-20261208044850855/report.json) used web inventory `5f7bd1c7892a0267d9183f3e4a36e7999e926252fbd48974921b9357f946f26a`. Chrome and Safari each recorded one startup failure and ten dependent tests as NOT_RUN. The report could not establish the cause of Chrome's closed target or Safari's generic protocol error. The corrected runner records release and HTTP prerequisites, separates browser startup stages and preserves the original failure independently of cleanup. Flutter's offscreen semantics activation control is invoked directly for test setup. Drawing and functional interactions still use browser pointer actions.

The widget test now locates Undo and Redo by matching the public IconButton tooltip property and retains the navigation and history assertions. A normal-Terminal widget rerun and actual-browser reruns remain required. See the [application runner instructions](../../../app/README.md#diagnose-installed-browser-startup). Task 1.3 and tasks 2.1–2.3 and 3.1–3.3 remain open. No release files were changed for this correction.

### Installed-browser lifecycle follow-up

Owner reported three Flutter tests passed and the corrected widget test passed twice. The [combined browser run](../../../app/results/acceptance-20261208045847322/report.json) recorded Chrome startup and themes, drawing and saving, tools/history/layers, and injected save failure with retry as PASS. The page closed during image-export menu interaction, before format or pixel assertions. Safari reached the initial semantic interaction before losing its window while looking for Dark theme. Combined functional results were 4 PASS, 2 FAIL and 16 NOT_RUN.

The [latest Chrome startup-only run](../../../app/results/acceptance-20261208045931503/report.json) passed. Its page closed after cleanup started. In both failed Chrome runs the page closed before cleanup, with browser disconnection recorded after cleanup began. The [latest Safari startup-only run](../../../app/results/acceptance-20261208045933617/report.json) reproduced `no such window` before cleanup and `invalid session id` during cleanup. These records do not identify the trigger for either browser's closure. The runner now records semantic action boundaries and Safari window observations, bounds evaluation and driver teardown, and preserves the first failure. A fresh owner run is needed to verify the lifecycle changes. The release identity and 2/20 accepted task count are unchanged.

### Theme interaction and startup separation

All four owner sessions used inventory `5f7bd1c7892a0267d9183f3e4a36e7999e926252fbd48974921b9357f946f26a`. The [first Safari run](../../../app/results/acceptance-20261209012912046/report.json) lost its window before the Dark theme match. The [first Chrome run](../../../app/results/acceptance-20261209012922472/report.json) found and clicked both theme options before the page closed during Back discovery. The [latest Safari](../../../app/results/acceptance-20261209012940632/report.json) and [latest Chrome](../../../app/results/acceptance-20261209013000607/report.json) runs timed out at Dark theme. Both screenshots show the closed Settings dropdown spanning approximately x=20–148 CSS pixels. The recorded selector clicks were x=444 and x=1184 respectively. The evidence establishes a missed hit in those runs. The earlier session closures remain unexplained.

Settings now exposes native Flutter radio controls named System theme, Light theme and Dark theme, with a current-appearance label derived from the applied Material theme. Browser automation collects semantic bounds and rejection reasons, verifies changes through pointer interactions and can run the functional prerequisite chain separately. The replacement release inventory is `492c2d394ab63ca67328f9ade1f154424ef1111bdcc005e4f093759f8aed9cc3`. Actual-browser and new widget evidence for this release are pending. Prior browser and widget evidence applies to its recorded configuration. Task acceptance remains 2/20. The offline inventory tool can now reject mismatched release manifests. Service worker and safe-update activation still require implementation and runtime evidence.

### Reload and restoration follow-up

The owner reported four Flutter tests passed on release inventory `492c2d394ab63ca67328f9ade1f154424ef1111bdcc005e4f093759f8aed9cc3`. The [startup run](../../../app/results/acceptance-20261209015707420/report.json) passed in both browsers. The [full run](../../../app/results/acceptance-20261209015732875/report.json) recorded 10 PASS, 2 FAIL and 10 NOT_RUN. The [focused export run](../../../app/results/acceptance-20261209015852748/report.json) repeated eight passing functional executions without increasing coverage. Each full-run browser produced 2048 × 2048 PNG and JPEG artifacts.

Both browsers completed full navigation, semantic reactivation, initial project open, stored payload equality and two-layer assertions before the failure lines. Safari's screenshot shows restored marks and a read-only editor. Its Back search matched an unrelated toolbar target at (316,28). Chrome reached the second open attempt, where a substring search for Untitled hit the management control at (1141,180). The final inventory lists the project menu. The historical traces do not contain writer identity or the editor's serialized backup. They support scoped storage restoration, with the complete journey still failed.

The runner now uses actual browser reload commands, requires a new document time origin, verifies the URL and readiness, records stored rows and lease observations before and after reload, and compares the opened editor's backup to the committed document. It selects the title-and-revision row separately from its management menu and verifies route arrival after Back. Focused scenarios establish their own isolated project state. The competing-tab assertions require successful acquisition before testing the stale base and separately reject an expired or released token at the current revision.

| Task | Evidence | Remaining acceptance |
| --- | --- | --- |
| 1.3 | Four widget/domain/pixel tests reported PASS. Both actual Mac browsers passed startup and theme switching. | Reachable shell journeys beyond tested routes, responsive runtime and native-development checks. |
| 2.1 | Standalone mapping, smoothing and history checks passed. Both browsers exercised drawing, brush/color/size, eraser and viewport controls. | Full command and geometry fixtures across supported inputs and zoom, including exact coordinate and opacity assertions. |
| 2.2 | Both browsers passed undo/redo, add-layer and visibility assertions. The widget pixel test covered export visibility and erase. | DB-AS-044 ordering, opacity and layer-history composition across reopen remain unverified. |
| 2.3 | Both browsers exercised automated mouse interactions. | Trackpad, physical touch, cancellation and applicable stylus journeys against shared fixtures. |
| 3.1 | Serialization and mocked transaction checks passed. Both browsers committed saves and recovered from injected save failure. Stored document matched after first reopen. | Completed reload and editor comparison, interrupted recovery and migration evidence. |
| 3.2 | IndexedDB browser saves and mocked writer fencing passed. The Safari historical reload opened read-only. | Actual competing-tab ownership and handoff assertions, native adapters and lifecycle. |
| 3.3 | Both browsers verified production PNG/JPEG encoding, dimensions and background/alpha. | Browser project management and validated editable backup/recovery paths, including cross-target portability. |

The offline staging helper verifies the versioned asset manifest and candidate bytes in isolation. Simulated interruptions remove the candidate cache and preserve the prior cache. Worker registration, safe activation, offline startup and edit/update/recovery journeys remain open. No production release files changed. Canonical acceptance remains 2/20.

### Offline provisioning and safe update implementation

Reviewed the seven additional owner runs on web inventory `492c2d394ab63ca67328f9ade1f154424ef1111bdcc005e4f093759f8aed9cc3`. Reload and reopen, project management and responsive smoke passed on both installed browsers. Chrome passed competing tabs in the combined run, while Safari still timed out returning to Recent projects. Safari passed predecessor recovery in its focused run, while Chrome timed out capturing the backup. Both browsers timed out on editable backup capture. The traces place several backup clicks over the toolbar group rather than its trailing action. The runner now constrains those toolbar interactions. The focused competing-tab setup also now opens the original editor through the gallery. Its previous setup opened from Home, and both inventories correctly showed Home after Back. The remaining toolbar and competing-tab fixes need a fresh run.

Web inventory `53ef2edf4fe48fa0ba74e9ee5461fd03f48c423cd769263172ba2170352a1993` embeds a worker inventory of 42 assets. The worker stages and verifies shell, Flutter, font, icon and application-bundled learning files before installation succeeds. Installed clients receive assets only from their release cache. The compatibility gate checks the inventory protocol, project schema and bundled content contract. Activation relies on the browser's waiting lifecycle so active clients keep their current release until they leave. It retains the previous verified cache, does not force reload, and does not write or migrate project data. Content contract version 1 requires compatible future builds to retain the existing pinned lesson IDs. Broader schema or content migrations remain outside this implementation.

Offline checks covered complete staging, missing or altered bytes, interrupted fetches, interrupted cache repair, incompatible schema, invalid paths, cached startup and the readiness check. The production web build, static analysis, standalone Dart checks, mocked IndexedDB and export checks, 14 Node regressions and 12 strict validations passed. Owner runs for offline behavior and update activation on the new release are pending. DB-AS-009, DB-AS-024, DB-AS-033 and DB-AS-034 remain open as complete runtime journeys. Tasks 4.2, 5.1 and 5.2 remain open. Canonical progress remains 2/20. See the [owner runtime commands](../../../app/README.md#offline-and-update-acceptance-on-macos).

### Offline export and editable backup closure review

The five owner sessions used release `53ef2edf4fe48fa0ba74e9ee5461fd03f48c423cd769263172ba2170352a1993`. The owner reported 4/4 Flutter tests passed. The browser results are 6 PASS and 3 FAIL across nine executed scenarios.

| Evidence | Chrome | Safari |
| --- | --- | --- |
| [Offline PWA](../../../app/results/acceptance-20261212030808753/report.json) | FAIL at Export PNG | FAIL at Export PNG |
| [Safe update](../../../app/results/acceptance-20261212030852638/report.json) | PASS | PASS |
| [Competing tabs](../../../app/results/acceptance-20261212030904984/report.json) | PASS | PASS |
| [Editable backup](../../../app/results/acceptance-20261212030918478/report.json) | FAIL returning to gallery | PASS |
| [Predecessor recovery](../../../app/results/acceptance-20261212030952164/report.json) | PASS | NOT_RUN on this release |

Both offline runs denied the origin, reloaded under the worker, drew and committed, and reopened the project. Failure screenshots show the drawing, Saved and Offline ready; the export menu is closed. The pointer chose the role-less compound toolbar element at x=744. The actual export button remained in the semantic inventory. No offline PNG or JPEG was produced. Chrome's backup run compared captured bytes against the committed payload before returning. Its recorded Back hit target spanned x≈37–77, but the runner replaced its center with x=28. The final inventory and screenshot are still on the editor. The exact contribution of route animation versus semantic geometry to either browser's bounds is unverified.

The runner now samples exact button roles and stable in-viewport bounds before clicking. Offline acceptance seeds a committed project online, verifies restoration after origin denial, commits a new offline stroke and reloads again, and records image hashes, dimensions, background and representative ink pixels. Editable backup acceptance verifies the same-title restored copy by revision, commits a distinct edit to that copy, and confirms the original row stays unchanged. Unsupported and malformed input checks and simulated picker provenance remain. No production assets changed.

| Canonical scope | Verified evidence | Impediment to closure |
| --- | --- | --- |
| 1.3 and 5.1 shell, drawing, responsive, accessibility and offline | Owner widget passes; earlier installed-browser startup, themes and responsive smoke; controlled offline launch and local save reached on both current browsers | Remaining complete offline export/activity flow and keyboard, VoiceOver, other applicable shell and native-development checks |
| 2.1–2.3 drawing tools, layers and input | Deterministic domain checks and previous Chrome/Safari drawing, erasing, history and layer visibility | Complete exact geometry, opacity/order/history and physical trackpad, touch, cancellation and applicable stylus evidence |
| 3.1–3.2 restoration, revisions and single writer | Both current browsers handed off ownership and committed revision 2; tests separate stale base and released token; earlier reload passes and current Chrome predecessor recovery | Real quota/interrupted migration cases, current Safari predecessor and native storage/lifecycle |
| 3.3 project management, image and editable transfer | Historical PNG/JPEG and gallery passes on both; current Safari validated editable import and invalid inputs | Corrected Chrome route, continued editing of imported copies in both, and cross-target portability |
| 4.1–4.2 authored and provisioned content | Bundled catalog/preview code and versioned progress checks | Actual offline activities, attempt progress/restart, content update and content acceptance evidence |
| 5.2 safe update and recovery | Both current browsers rejected incompatible and altered candidates, deferred with old clients and a dirty draft, retried the save, retained the old cache, activated the candidate and reopened at revision 2 under origin denial | Complete Mac web backup and recovery, real quota/migration and broader pinned-content update evidence |

Tasks 0.1 and 1.2 remain the only closed items. Toolchain, native delivery, release readiness and separately deferred work retain their existing gates. No benchmark runs. The standard full suite continues to execute eleven online scenarios. Offline PWA and safe update remain separate focused invocations. See the [runner instructions](../../../app/README.md#offline-and-update-acceptance-on-macos).

The [platform milestones](platform-milestones.md) record the latest integrated regression, current-release coverage and per-platform acceptance gates.
