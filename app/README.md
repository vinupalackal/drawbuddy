# Draw Buddy application

The [cross-platform MVP change](../openspec/changes/draw-buddy-cross-platform-mvp/proposal.md) prioritizes macOS Chrome and Safari. This slice includes the drawing studio and browser-local My Projects, with editable backup and recovery. The native iOS and Android adapters use app-private project files. iOS N13–N18 have simulator PASS evidence, while standalone N07 pan and Android execution remain outstanding. See the [user guide](../docs/product/user-guide.md) and [application architecture](../docs/architecture/design.md).

## Build and serve on macOS

Use the approved Flutter 3.47.9 and Dart 3.13.7 toolchain. From the workspace root in normal Terminal:

```bash
cd app
flutter pub get --offline
flutter analyze --no-pub
dart --packages=.dart_tool/package_config.json tool/domain_check.dart
dart --packages=.dart_tool/package_config.json tool/project_check.dart
node tool/project_store_check.mjs
flutter test --no-pub
flutter build web --release --no-pub --no-web-resources-cdn
node tool/build_offline_worker.mjs
python3 -m http.server 8765 --bind 127.0.0.1 --directory build/web
```

Use http://127.0.0.1:8765/ throughout the check. The browser separates storage by origin, profile and browser. Test only with disposable artwork. A different host or port has a different project store.

## Chrome and Safari smoke

Repeat in each installed browser and record browser build, outcome and any errors.

1. Open **My Projects**, choose **New project**, name it, draw a stroke and wait for **Saved**. Add a layer, draw and change its visibility. Zoom or pan and verify the existing strokes stay aligned. Undo and redo, then wait for **Saved**.
2. Refresh the page and reopen that project from **My Projects**. Verify strokes and layer state. Close the browser and return to the same origin and profile. Verify the project reopens again.
3. While the editor is open and visible, open the same saved project in a second tab. The second editor should be **Read only**. Return to the writer, close the editor through its back control and reopen the project in the other tab to take ownership. After an abrupt closure, allow the 30-second ownership lease to expire if necessary.
4. Rename and duplicate the project. Export an editable backup using the download button in the Studio or the Projects menu. Use **Import backup** to create a new copy. Verify layers and strokes. Try importing a small malformed JSON file and verify the list and original are unchanged. Cancel deletion once and confirm deletion only for a disposable copy.
5. To simulate a save failure without filling the browser or changing durable data, open the Studio for a disposable project and set the following temporary DevTools override:

   ```js
   const originalProjectCall = globalThis.drawBuddyProjects;
   globalThis.drawBuddyProjects = request => JSON.parse(request).op === 'save'
     ? Promise.resolve(JSON.stringify({status:'storageFailure',message:'Simulated write failure'}))
     : originalProjectCall(request);
   ```

   Draw and verify **Save failed**, with the stroke still visible. Restore the bridge with `globalThis.drawBuddyProjects = originalProjectCall`, click **Retry save**, wait for **Saved**, and reopen to confirm the stroke. This exercises the UI failure path. The Node check exercises aborted transactions and fencing with mocked IndexedDB.

6. Optionally exercise recovery on the disposable copy. Save two distinct edits, close the editor, and use the browser's storage inspector to replace only the current `text` value in its record under `draw-buddy-projects` → `projects` with invalid JSON. Leave `previous` and the revision metadata intact. Reopen and verify a read-only previous revision. Export or duplicate the recovered revision without replacing the damaged original. If the inspector cannot edit records, retain the offline recovery result and record the runtime case as unrun.

## Native tooling

- iOS development can use `flutter build ios --simulator --debug --no-pub` after resolving local CoreSimulator and Xcode/SwiftPM cache access. This target uses no distribution signing.
- For Android, provision an authorized JDK 17 and Android SDK command-line tools, then set `JAVA_HOME` and `ANDROID_HOME` to those installations. The generated Gradle wrapper is 9.3.1 and AGP is 9.1.0. The pinned Flutter SDK uses API 36 and NDK 28.2.13676358. Install `platform-tools`, `platforms;android-36`, `build-tools;36.0.0` and `ndk;28.2.13676358` with that SDK's `sdkmanager`. Review licenses with `flutter doctor --android-licenses`, verify with `flutter doctor -v`, then from `app/` run `flutter build apk --debug --no-pub`. [AGP compatibility table](https://developer.android.com/build/releases/agp-9-1-0-release-notes)

[Apply evidence and exclusions](../openspec/changes/draw-buddy-cross-platform-mvp/apply-evidence.md)

The version-1 portable envelope contains a canonical JSON payload and CRC-32 corruption check. Drawing coordinates, width and layer opacity are encoded as fixed-point integers in millionths of their logical units. The checksum detects corruption and is not an authenticity mechanism. Imports validate the version and limits before inserting a separate project. Keep portable backups for data that must survive browser storage eviction.

## Automated installed-browser acceptance

With a freshly built release bundle, Node.js, the existing Playwright dependency in the benchmark workspace, installed Chrome, and an authorized SafariDriver, run from the workspace root:

```bash
node app/tool/browser_acceptance.mjs --browser all
```

Use `--browser chrome` or `--browser safari` to run one browser. The runner reserves a fresh loopback port, protects the release with an asset hash inventory, and leaves a run under `app/results/acceptance-…/` with per-browser screenshots, exported image evidence, `report.json` and `report.md`. It uses actual installed Chrome and Safari. It does not use the benchmark fixtures or run its workloads. If SafariDriver is unavailable, record the startup error; Playwright WebKit is not a substitute.

The suite uses actual pointer actions and reads committed project records from the browser. Runtime test diagnostics can capture generated Blob bytes in place of system download dialogs, supply synthetic file-input fixtures in place of OS pickers, and inject failure or corruption only into disposable test projects. Physical input, OS picker/download behavior and browser close/relaunch persistence also need the manual smoke procedure above. The suite records blocked dependent steps as NOT_RUN.

## Raster export and authored activities

In the Studio, choose **Export image** and select PNG or JPEG. Both render the full logical canvas independent of the viewport and exclude guides. PNG retains transparent background and erasure where underlying layers are transparent. JPEG uses opaque white. Editable backup stays a separate operation. `flutter test test/image_export_test.dart` checks PNG size and signature, hidden layers, eraser scope, transparency and sample pixels. The installed-browser suite checks JPEG and PNG delivery dimensions, signatures, and corner alpha/background. `node app/tool/image_delivery_check.mjs` verifies the mocked browser encoding contract.

Starter activities use original geometric illustrations maintained in source, with immutable versioned IDs. A kite lesson, freehand flower coloring, basic shape tracing, and a printable kite worksheet are available in the library. Digital attempts create ordinary local projects and retain their guide ID and guided step. The optional v1 `lessonStep` field defaults to zero for older backups. Guide drawings are rendered separately from editable layers and are omitted from default image exports. The current app can read existing v1 backups. Earlier builds can read the optional field's surrounding document but would omit progress when resaving; coordinated update and rollback verification remains open.

Build inventory for future atomic provisioning can be generated without serving anything:

```bash
node app/tool/prepare_offline_release.mjs /tmp/draw-buddy-offline-inventory.json
```

Use a new output path. The inventory records the verified shell assets and bundled content readiness inputs. The web bootstrap omits Flutter's generic automatic service-worker registration. The production build installs a separately generated worker. A localhost build alone does not establish offline readiness.

For an unsigned simulator build in normal Terminal, check that Xcode can enumerate a usable simulator and then build from `app/`:

```bash
xcrun simctl list devices available
flutter build ios --simulator --debug --no-pub
```

The existing evidence still records sandbox restrictions around CoreSimulator and Xcode/SwiftPM caches. See native setup above for the separate Android SDK and JDK path.

### Diagnose installed-browser startup

Use the existing release if its inventory matches the run under review. From the workspace root in normal macOS Terminal:

```bash
node app/tool/browser_acceptance.mjs --browser chrome --startup-only
node app/tool/browser_acceptance.mjs --browser safari --startup-only
```

Safari requires SafariDriver access and Safari Remote Automation authorization. Follow the local Safari prompts if authorization is missing. The runner records release and HTTP checks separately from browser launch, session creation, navigation, Flutter bootstrap, application readiness, semantic interaction and theme switching. Startup-only runs label the ten remaining functional tests `NOT_RUN`. For full acceptance, omit `--startup-only` and pass `--browser chrome`, `--browser safari` or `--browser all`.

The runner prints the new session directory. To view the newest report, run:

```bash
session=$(ls -dt app/results/acceptance-* | head -n 1)
cat "$session/report.md"
open "$session/report.json"
```

Use the JSON for exception stacks, lifecycle events and SafariDriver protocol details. A failed run exits nonzero even when it writes a report. The historical run remains available for comparison.

Run a focused functional sequence by passing `--through TEST`. The runner checks startup and executes the existing functional prerequisites through the requested test. Focused functional runs omit the independent theme check. For example:

```bash
node app/tool/browser_acceptance.mjs --browser all --through image-exports
node app/tool/browser_acceptance.mjs --browser all --through competing-tab
node app/tool/browser_acceptance.mjs --browser all --through predecessor-recovery
```

Other supported endpoints include `draw-save`, `tools-history-layers`, `reload-reopens`, and `editable-backup-import`. Use `--startup-only` for the theme check alone after startup. Full runs report theme errors and recheck the home screen before continuing with functional tests if the session is healthy. Theme screenshots and semantic inventories are saved in the browser's evidence folder.

To check a prepared offline release inventory against the current bundle, use `node app/tool/prepare_offline_release.mjs --verify PATH_TO_INVENTORY`. This verifies release and asset identities. The release manifest embedded in the worker carries its own verified cache identity.

### Run one remaining browser scenario

Use `--scenario` for a fresh isolated session with only the selected assertion and the setup it needs. Project scenarios create synthetic work through Drawing Studio and wait for a real IndexedDB commit. The focused reload test creates a second layer; predecessor recovery creates a second committed edit.

```bash
node app/tool/browser_acceptance.mjs --browser all --scenario reload-reopens
node app/tool/browser_acceptance.mjs --browser all --scenario competing-tab
node app/tool/browser_acceptance.mjs --browser all --scenario project-management
node app/tool/browser_acceptance.mjs --browser all --scenario editable-backup-import
node app/tool/browser_acceptance.mjs --browser all --scenario predecessor-recovery
node app/tool/browser_acceptance.mjs --browser all --scenario responsive
```

In a reload run, inspect `reload-before`, `reload-after`, `reload-gallery`, and `reload-opened` in each browser’s evidence directory. The records include synthetic committed data, the editor's editable backup, and hashed writer identifiers with lease state. A restored drawing can open read-only while the previous page's lease remains active. The competing-tab scenario separately verifies release, handoff and both stale-base and stale-writer rejection.

The offline candidate helper stages a compatible asset inventory in a separate CacheStorage cache and verifies each response against its SHA-256. Its offline tests cover missing and changed assets and an interrupted fetch while preserving the previous cache. The generated worker now uses the staging helper for registration and offline serving.

### Offline and update acceptance on macOS

Build the web bundle and generate the worker after every Flutter build. Serve both from the same release on HTTPS or loopback. The generator removes the generated Flutter legacy worker from the build output. Deploy the application assets before publishing the new worker script. Keep the worker URL revalidatable and keep the application at a stable origin and path.

From the repository root in normal Terminal:

```bash
(cd app && flutter build web --release --no-pub --no-web-resources-cdn && node tool/build_offline_worker.mjs)
node app/tool/browser_acceptance.mjs --browser all --scenario offline-pwa
node app/tool/browser_acceptance.mjs --browser all --scenario safe-update
```

The offline scenario denies all uncached origin requests, verifies the denial with an uncached probe, reloads under the active worker, and checks drawing, persistence, editable backup and the bundled activity previews. The update scenario serves synthetic rejected and compatible candidates on an isolated test origin. It checks that an unsaved draft remains available, waits for successful save, leaves both old clients and checks the saved revision under the new worker. These scenarios write the usual JSON, Markdown and PNG evidence. They leave the existing eleven functional tests available.

On first setup, save work and close and reopen the page to become controlled. When an update is waiting, save work before closing all Draw Buddy tabs. Draw Buddy never forces a reload. A different existing worker blocks registration and is reported in the status indicator. Resolve old registrations only after saving and exporting any important work. Leave IndexedDB intact. If a verified cache is damaged, it reports incomplete readiness wherever the shell can load. Keep a backup of projects before site-data maintenance.

The default full run executes the eleven online scenarios. Offline PWA and safe update have separate invocations because they deliberately deny the origin and change the worker response. For a full regression from the repository root with the current built release:

```bash
node app/tool/browser_acceptance.mjs --browser all
node app/tool/browser_acceptance.mjs --browser all --scenario offline-pwa
node app/tool/browser_acceptance.mjs --browser all --scenario safe-update
```

For focused editable backup and Safari predecessor verification, use:

```bash
node app/tool/browser_acceptance.mjs --browser all --scenario editable-backup-import
node app/tool/browser_acceptance.mjs --browser safari --scenario predecessor-recovery
```

### Mac web accessibility and recovery evidence

Run from the workspace root:

```bash
node app/tool/browser_acceptance.mjs --browser all --scenario keyboard
node app/tool/browser_acceptance.mjs --browser all --scenario quota-recovery
node app/tool/browser_acceptance.mjs --browser all
```

The keyboard scenario sends actual Tab, Enter and Escape input. It checks theme changes, tools, layer dismissal and focus return, and the gallery rename dialog. Separately check focus visibility and order in both themes, keyboard color and layer controls, undo/redo and export. Check that text editing, Tab, Escape and standard browser shortcuts retain their expected behavior. In Safari, enable keyboard navigation for webpage controls if required for the test setup and record that setting.

For VoiceOver, run VoiceOver with Command-F5 and use its navigation and rotor in actual Chrome and Safari. Using a disposable project, traverse Home and My Projects, open the editor, announce brush selection, color, layer and undo states, and save. Trigger a competing-tab conflict and an injected save failure. Check that each status is announced once with a meaningful name and state. Check Offline ready and the deferred-update message with one old tab open. Open and dismiss Layers, Rename and Export. Check that focus enters the dialog, stays within it, and returns to the originating control. Record macOS and browser versions, keys used, actual spoken text, focus destination, and PASS/FAIL. Record visual focus separately from spoken output.

The quota scenario injects the store's quota error, then checks the durable head, exports the emergency draft and retries the save. For a real quota run, use an isolated disposable profile and origin. Seed and verify a committed drawing, then induce quota exhaustion only in that disposable origin using a bounded separate test store. Record the actual IndexedDB exception. If no real QuotaExceededError occurs within the test storage budget, record BLOCKED. Export the emergency draft, remove only the temporary test-store data, retry and compare the committed project. Leave genuine projects and browser profiles untouched.

See the [platform milestones](../openspec/changes/draw-buddy-cross-platform-mvp/platform-milestones.md) for current evidence. The default browser suite excludes keyboard, quota, offline and safe-update focused checks. For native work, use the existing platform setup above. iOS simulator builds require Xcode and a usable installed simulator. Use an authorized development signing team for a physical iPhone. Android needs an authorized JDK 17 and SDK installation before running the documented debug build. Verify private storage, backup/image handoff, touch, and lifecycle on each physical device.

For integrated recovery retesting, the standard suite now records the recovery fixture before fault injection and after the read-only editor opens. A nonfatal recovery failure still fails the suite while allowing its independent responsive check to run.

```bash
node app/tool/browser_acceptance.mjs --browser all --scenario predecessor-recovery
node app/tool/browser_acceptance.mjs --browser all --scenario responsive
node app/tool/browser_acceptance.mjs --browser all
```

### Native local-project development

The native guest dashboard, gallery and activities now use the experimental local project adapter on iPhone and Android. It stores projects privately and excludes the project directory from system backup. Native file import, export and image sharing require platform adapters before release. Use disposable projects for native development while there is no user-controlled backup path.

Run the standalone transport test from `app/`:

```bash
dart --packages=.dart_tool/package_config.json tool/native_project_store_check.dart
```

Use the existing iOS simulator and Android toolchain commands to confirm the channel on actual targets. Create a project, save edits, background and relaunch the app, then open and compare the project. Record interruption during a save and the previous committed revision separately. The keyboard runtime rerun remains `node app/tool/browser_acceptance.mjs --browser all --scenario keyboard` from the workspace root.

### Native file and lifecycle smoke

Use normal macOS Terminal with Flutter 3.47.9 and Dart 3.13.7. Run the standalone and mocked checks from `app/`:

```bash
dart --packages=.dart_tool/package_config.json tool/native_project_store_check.dart
flutter test --no-pub test/native_file_handoff_test.dart test/widget_test.dart
```

For iPhone simulator verification, install or select an iOS 27.2 runtime in Xcode 27.2. Launch an available simulator with Simulator, then run:

```bash
xcrun simctl list devices booted
flutter build ios --simulator --debug --no-pub
xcrun simctl install booted build/ios/iphonesimulator/Runner.app
xcrun simctl launch booted app.drawbuddy.drawBuddy
```

For Android, provision an authorized JDK 17, Android command-line tools and an SDK location. Set `JAVA_HOME` to the JDK 17 installation and `ANDROID_HOME` to the SDK. The following commands assume Android Studio or the command-line tools put `sdkmanager` at `cmdline-tools/latest/bin`. The pinned Flutter target and compile SDK are API 36, the minimum API is 24, and the NDK pin is 28.2.13676358.

```bash
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
sdkmanager --install platform-tools emulator 'platforms;android-36' 'build-tools;36.0.0' 'ndk;28.2.13676358'
sdkmanager --list
flutter doctor --android-licenses
flutter doctor -v
```

On Apple Silicon, use an available API 36 ARM64 Google APIs image. If `sdkmanager --list` shows `system-images;android-36;google_apis;arm64-v8a`, run:

```bash
image='system-images;android-36;google_apis;arm64-v8a'
sdkmanager --install "$image"
avdmanager create avd -n drawbuddy-api36 -k "$image"
emulator -avd drawbuddy-api36
```

In another Terminal with the same SDK environment, run from `app/`:

```bash
flutter build apk --debug --no-pub
adb install -r build/app/outputs/flutter-apk/app-debug.apk
adb shell am start -n app.drawbuddy.draw_buddy/.MainActivity
```

On each target, use a disposable project, then turn off networking. Draw, erase, save, background the app and reopen. Repeat after force termination with one acknowledged save and a further edit in flight. Compare the last committed drawing and verify the writer can reopen after lease expiry. Pinch and pan with two fingers, lift both, and check that neither gesture created ink. Verify orientation, safe areas, undo, and an authored attempt. Export an editable backup, PNG and JPEG through the system share interface. Cancel a picker and a share, then import the editable backup and verify a distinct project ID and the same editable artwork. Repeat with malformed, oversized and unsupported inputs and verify the original stays unchanged. Record simulated gestures and simulator results separately from physical-device input and lifecycle evidence.

The keyboard scenario uses a single Tab stop for the theme radio group. It exercises arrow selection, Space on the selected radio, Tab exit and Shift+Tab, with per-key focus evidence in the JSON report.

For the owner-reported booted iPhone 18 Pro simulator, run in normal Terminal:

```bash
cd /Users/vinupalackal/Project-Home/drawbuddy/app
sim=6E81BFF0-034D-48E3-A4FE-4F233166C534
xcrun simctl bootstatus "$sim" -b
flutter build ios --simulator --debug --no-pub
xcrun simctl install "$sim" build/ios/iphonesimulator/Runner.app
xcrun simctl launch "$sim" app.drawbuddy.drawBuddy
```

Follow the native file and lifecycle smoke above. Record simulator results separately from physical touch and VoiceOver evidence.

On Xcode 27, open **Xcode → Open Developer Tool → Device Hub** or run:

```bash
open -b com.apple.dt.Devices
```

If Launch Services cannot locate Device Hub by bundle ID, use the active Xcode path. Older Xcode installations can use their bundled Simulator app:

```bash
developer="$(xcode-select -p)"
hub="$(dirname "$developer")/Applications/DeviceHub.app"
legacy="$developer/Applications/Simulator.app"
if [ -d "$hub" ]; then
  open "$hub"
elif [ -d "$legacy" ]; then
  open "$legacy"
else
  printf '%s\n' 'No Device Hub or Simulator app was found under active Xcode.'
fi
```

Capture screenshots from the booted simulator without relying on the GUI to save them:

```bash
sim=6E81BFF0-034D-48E3-A4FE-4F233166C534
evidence="$(mktemp -d "$PWD/results/native-ios-smoke.XXXXXX")"
xcrun simctl io "$sim" screenshot "$evidence/home.png"
```

Run those commands from `app/`. Capture separate screenshots after the drawing, layer, portrait, landscape, Saved, and restored-project checks. Record brief observations for pinch/cancel and subsequent drawing, termination/relaunch, background lease recovery, picker cancellation, editable import including its new ID, PNG/JPEG sharing, and the worksheet. A screenshot of a share sheet does not establish receipt or file integrity. Inspect the actual delivered file and confirm the original project remains readable.

After rebuilding, exercise the native smoke steps above in portrait and landscape. Include Home and Studio navigation, brush/eraser, undo/redo, autosave and reopen, background/foreground and force-terminate/relaunch. Export and import an editable backup, share PNG/JPEG and the worksheet, and check that a simulated two-finger gesture leaves no ink. Record physical-device execution separately.

To test revised web source without replacing the owner-tested bundle, pass an isolated build directory to both the worker generator and the browser runner:

```bash
cd /Users/vinupalackal/Project-Home/drawbuddy
export DRAW_BUDDY_WEB_DIR="$(mktemp -d /tmp/draw-buddy-web.XXXXXX)"
(cd app && flutter build web --release --no-pub --no-web-resources-cdn --output "$DRAW_BUDDY_WEB_DIR")
node app/tool/build_offline_worker.mjs
node app/tool/browser_acceptance.mjs --browser all
node app/tool/browser_acceptance.mjs --browser all --scenario offline-pwa
node app/tool/browser_acceptance.mjs --browser all --scenario safe-update
node app/tool/browser_acceptance.mjs --browser all --scenario quota-recovery
node app/tool/browser_acceptance.mjs --browser all --scenario keyboard
unset DRAW_BUDDY_WEB_DIR
```

### Regress the existing isolated candidate

The candidate was generated in `/tmp/db-first-native-web.Lb9wPb`. From the repository root, use that directory or a retained byte-identical copy. Keep its results separate from the preserved production bundle.

```bash
(
  set -e
  export DRAW_BUDDY_WEB_DIR=/tmp/db-first-native-web.Lb9wPb
  node --input-type=module -e '
    import assert from "node:assert/strict";
    import {webRelease} from "./app/tool/release_inventory.mjs";
    const {release}=await webRelease(process.env.DRAW_BUDDY_WEB_DIR);
    assert.equal(release,"7b4576aec9e0c3f02d425c5b7f14cc7c07592110d3410e9acf465df05f3aa14b");
    console.log(release);
  '
  status=0
  node app/tool/browser_acceptance.mjs --browser all || status=1
  for scenario in offline-pwa safe-update quota-recovery keyboard; do
    node app/tool/browser_acceptance.mjs --browser all --scenario "$scenario" || status=1
  done
  exit "$status"
)
```

Expect 22 online verdicts and two verdicts for each of the four focused invocations. Each invocation prints its evidence directory. If the original candidate directory is gone, use the isolated build procedure above and record the newly measured inventory. A different inventory starts with no inherited passes.

### Collect native functional evidence

Use a disposable guest project and record the simulator ID, OS, bundle ID, and the executable hash with each result. From `app/`, save the run evidence without replacing an earlier session:

```bash
sim=6E81BFF0-034D-48E3-A4FE-4F233166C534
evidence="$(mktemp -d "$PWD/results/native-ios-smoke.XXXXXX")"
shasum -a 256 build/ios/iphonesimulator/Runner.app/Runner > "$evidence/executable.sha256"
xcrun simctl io "$sim" screenshot "$evidence/home.png"
```

| Journey | Record |
| --- | --- |
| Home, Drawing Studio, brush/eraser, layers, undo/redo | Before/after canvas and layer states, and whether erasing and history affect the intended layer only. |
| Pinch, cancel, portrait and landscape | No committed ink from the pinch or abandoned stroke. Draw after rotation and capture both orientations. Repeat touch on physical hardware later. |
| Autosave, reopen, restart and foreground | Record the saved canvas before leaving. Reopen it, then terminate with `xcrun simctl terminate "$sim" app.drawbuddy.drawBuddy` and launch with `xcrun simctl launch "$sim" app.drawbuddy.drawBuddy`. Verify the last committed artwork after relaunch and after backgrounding. Record any unfinished edit separately. |
| Picker, backup and sharing | Cancel a picker and confirm the gallery is unchanged. Export an editable backup and import it as a distinct project. Record editable layer identity from the backup and PNG/JPEG dimensions and alpha handling. Save the worksheet through the share sheet and inspect the delivered file. |
| Offline | Repeat editing, save, and reopen using local assets with network unavailable. Record network conditions. |

Record PASS, FAIL, or NOT_RUN with a screenshot or exact observation for each case in the evidence directory. Keep real artwork out of test artifacts. These are simulator checks. Physical touch, stylus when applicable, lifecycle and VoiceOver/TalkBack remain distinct.

### Remaining Mac web product evidence

- **Keyboard and VoiceOver:** For each installed browser, follow the keyboard and VoiceOver runbook above. Add explicit coverage for color, width and opacity, layer opacity/order, undo/redo, project and export dialogs, press Escape, and capture visible focus in both themes. Record the spoken role, name, state and announcement at each relevant stop.
- **Quota and migration:** Follow the disposable-origin quota procedure and record a real IndexedDB `QuotaExceededError` before claiming quota coverage. For an applicable schema migration, start from a synthetic supported legacy project, interrupt the migration before publish, and verify the last readable revision, editable export and an idempotent retry. If the tested release performs no migration, record the compatibility check and the migration case as not exercised.
- **Geometry, layers and trackpad:** On actual hardware, draw the same synthetic trace at two viewport transforms. Compare document coordinates in the editable backups, then use two overlapping marked layers to check order, opacity, erasing and undo against the exported pixels. Record actual trackpad input and viewport values.
- **Learning and printing:** Start the kite, coloring and tracing activities offline. Save an edit or step, reopen and compare pinned content and progress, then verify an editable backup restore. Print the kite worksheet to PDF locally and record paper size, clipping and guide legibility.

### Diagnose native Studio portrait and gesture input

First capture the failing portrait screen from the current installed app. From `app/` in normal Terminal:

```bash
sim=6E81BFF0-034D-48E3-A4FE-4F233166C534
evidence=$(mktemp -d "$PWD/results/native-layout.XXXXXX")
xcrun simctl io "$sim" screenshot "$evidence/portrait-before.png"
flutter run -d "$sim" --debug --dart-define=DRAW_BUDDY_STUDIO_DIAGNOSTICS=true   2>&1 | tee "$evidence/studio.log"
```

From a second Terminal, use the same evidence directory and simulator ID. Capture `portrait.png` and `landscape.png` with `xcrun simctl io "$sim" screenshot PATH`. Capture both the initial toolbar and the scrolled controls if they differ. Describe which control or canvas area is unusable. If Device Hub needs reopening, use `open -b com.apple.dt.Devices`.

In the debug run, test on-screen Zoom in, Zoom out, pan and Reset view first. Then try Device Hub's simulated two-finger input over the canvas, if available. Start with an unfinished stroke, introduce the second contact, spread and move both contacts, lift both, and draw again. In a separate attempt, try a trackpad pinch and note that input method. Include the `DRAW_BUDDY_STUDIO` lines for layout and input. A two-contact trace and a separate trackpad pan/zoom trace are different evidence. If the simulator never sends a second contact, leave physical touch unverified and repeat on an iPhone. Use synthetic work.

Run the retained and newly added widget assertions with `flutter test --no-pub` from `app/`. Partition simulator, widget and physical-device results.

### Native functional acceptance automation

From the workspace root, use Flutter 3.47.9 and Dart 3.13.7 on PATH. Only booted iOS 27.2 simulators and Android API 36 emulators are eligible. The runner uses a dedicated test identity in a temporary workspace and prints the new local JSON, Markdown and JUnit report directory.

```bash
node app/tool/native_acceptance.mjs --help
node app/tool/native_acceptance.mjs --platform all --scenario layout --preflight
node app/tool/native_acceptance.mjs --platform ios --device 6E81BFF0-034D-48E3-A4FE-4F233166C534 --scenario N08
node app/tool/native_acceptance.mjs --platform ios --scenario gestures
node app/tool/native_acceptance.mjs --platform android --scenario layout
node app/tool/native_acceptance.mjs --platform all
```

The iOS native driver uses the installed CocoaPods Xcode project gem. Android uses platform instrumentation and the JDK and SDK described above. Pinch and rotation paths can collect native smoke evidence, while full acceptance remains blocked until the remaining assertions are implemented. Lifecycle and OS file handoff cases without drivers are also blocked. An unsuccessful run exits nonzero. Preflight never reports a scenario pass.

Run the implemented native scenarios as independent installations with a consolidated report:

```bash
node app/tool/native_acceptance.mjs --platform ios --device 6E81BFF0-034D-48E3-A4FE-4F233166C534 --batch
```

Combine `--batch` with a supported `--scenario` to limit the run. The summary links each child report and verifies its source fingerprint and exit status. A timeout stops reuse of that device. Blocked and failing scenarios make the aggregate exit nonzero.
